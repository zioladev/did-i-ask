// hybrid.js — Firebase AI Logic hybrid inference for the Refraktor side panel.
//
// Bundled by esbuild (with the Firebase SDK) into ../dist/hybrid.bundle.js, because MV3
// extension pages can't load code from the network. sidepanel.js imports the bundle.
//
// Privacy rule: anything that carries the user's own words runs ONLY_ON_DEVICE. In
// firebase 13.4.0, callCloudOrDevice() never calls the cloud in that mode, and the App Check
// token is only fetched inside a cloud call, so the user's request can't leave the machine.
// Without Gemini Nano the call is refused (DeviceUnavailable below), never rerouted.
//   1. pickTool:  the page's tool names become an enum, so the answer can only be one of them.
//   2. fillArgs:  the chosen tool's inputSchema becomes the response constraint.
//   3. deviceCheck: one tiny prompt, for the Night-1 gate test.
// PREFER_ON_DEVICE is kept for public, fixed prompts only (none wired up yet).
// Nothing here executes a tool. The panel shows the pick and a human presses Execute.

import { initializeApp } from 'firebase/app';
import { initializeAppCheck, CustomProvider } from 'firebase/app-check';
import { getAI, getGenerativeModel, GoogleAIBackend, InferenceMode, Schema } from 'firebase/ai';

// The SDK's default cloud model for hybrid mode in firebase 13.x. Named explicitly because
// passing inCloudParams requires a model.
const CLOUD_MODEL = 'gemini-3.5-flash-lite';

let ai = null;
let projectId = '';
const models = new Map(); // constraint signature -> GenerativeModel

// ── run lock (module level) ─────────────────────────────────────────────────
// The SDK creates a fresh Prompt API session for every on-device call and destroys the
// previous one. Two overlapping calls therefore kill each other's session: the "repeated
// clicks destroyed the session" bug from the Nov 22 test. The panel locks its buttons, and
// this lock is the backstop: a second call while one is running is refused, not queued.
let inFlight = false;
async function exclusive(fn) {
  if (inFlight) {
    const err = new Error('A run is already in progress. Wait for it to finish.');
    err.code = 'busy';
    throw err;
  }
  inFlight = true;
  try {
    return await fn();
  } finally {
    inFlight = false;
  }
}
export function isRunning() {
  return inFlight;
}

// ── config ──────────────────────────────────────────────────────────────────
// Accepts JSON or the JS object literal the Firebase console shows
// (`const firebaseConfig = { apiKey: "..." };`). No eval: MV3 CSP forbids it.
export function parseConfig(text) {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('No { … } block found in the config.');
  let body = text.slice(start, end + 1);
  body = body.replace(/^\s*\/\/.*$/gm, '');
  body = body.replace(/([{,]\s*)([A-Za-z_$][\w$]*)\s*:/g, '$1"$2":');
  body = body.replace(/'([^'\\]*)'/g, '"$1"');
  body = body.replace(/,\s*}/g, '}');
  const cfg = JSON.parse(body);
  for (const k of ['apiKey', 'projectId', 'appId']) {
    if (!cfg[k]) throw new Error(`Config is missing "${k}".`);
  }
  return cfg;
}

export function isReady() {
  return !!ai;
}
export function readyProject() {
  return projectId;
}

// Firebase initializes once per page. To switch config, the panel reloads itself.
export function boot(cfg, debugToken) {
  if (ai) return;
  // Must be set before initializeAppCheck. A string means "use this registered token".
  self.FIREBASE_APPCHECK_DEBUG_TOKEN = debugToken;
  const app = initializeApp(cfg);
  // The reCAPTCHA providers inject Google's script tag, which MV3 blocks. CustomProvider
  // loads nothing; in debug mode the SDK exchanges the debug token and never calls getToken.
  initializeAppCheck(app, {
    provider: new CustomProvider({
      getToken: () => Promise.reject(new Error('Refraktor runs on the App Check debug token only.')),
    }),
    isTokenAutoRefreshEnabled: false,
  });
  ai = getAI(app, { backend: new GoogleAIBackend() });
  projectId = cfg.projectId;
}

export const PRIVATE = InferenceMode.ONLY_ON_DEVICE;
export const PUBLIC = InferenceMode.PREFER_ON_DEVICE;

// One GenerativeModel per (mode, constraint). Each has its own on-device adapter, so the
// SDK's destroy-the-previous-session behaviour only applies within one model; the run
// lock serializes calls across all of them anyway.
function modelFor(mode, signature, onDeviceConstraint, cloudGenerationConfig) {
  if (!ai) throw new Error('Hybrid setup is not saved yet.');
  const key = mode + '|' + signature;
  let m = models.get(key);
  if (!m) {
    const params = {
      mode,
      onDeviceParams: onDeviceConstraint ? { promptOptions: { responseConstraint: onDeviceConstraint } } : {},
    };
    // A private model gets no cloud config at all, so there is nothing to fall back to.
    if (mode !== PRIVATE) params.inCloudParams = { model: CLOUD_MODEL, generationConfig: cloudGenerationConfig || {} };
    m = getGenerativeModel(ai, params);
    models.set(key, m);
  }
  return m;
}

// Raised instead of calling a private model when Nano can't run here.
export class DeviceUnavailable extends Error {
  constructor(availability) {
    super(
      'Gemini Nano isn\u2019t available on this machine (' + availability + '), so this request ' +
      'was not sent anywhere. Refraktor only reads your words on device.',
    );
    this.code = 'device-unavailable';
    this.availability = availability;
  }
}

// ONLY_ON_DEVICE with a model that is merely "downloadable" would try to create a session
// (and trigger a download) without a user gesture. Check first and refuse cleanly.
async function requireDevice() {
  const a = await deviceAvailability();
  if (a !== 'available') throw new DeviceUnavailable(a);
}

// ── device model ────────────────────────────────────────────────────────────
export async function deviceAvailability() {
  if (typeof self.LanguageModel === 'undefined') return 'no-prompt-api';
  try {
    return await self.LanguageModel.availability();
  } catch (e) {
    return 'error: ' + (e.message || e);
  }
}

// Needs a user gesture (the button click). Any hybrid model can trigger the download.
export function downloadDeviceModel(onProgress) {
  return exclusive(async () => {
    const m = modelFor(PRIVATE, '__download__', null);
    await m.initializeDeviceModel((p) => onProgress && onProgress(p));
  });
}

// ── step 1: pick a tool ─────────────────────────────────────────────────────
function pickPrompt(tools, userText, host) {
  const list = tools.map((t) => `- ${t.name}: ${(t.description || '').replace(/\s+/g, ' ').trim()}`).join('\n');
  return (
    `You choose which tool a web page agent should call${host ? ` on ${host}` : ''}.\n` +
    `Tools:\n${list}\n\n` +
    `User request: ${userText}\n\n` +
    `Answer with exactly one tool name from the list.`
  );
}

// Nano with a JSON Schema constraint returns a JSON string ("\"open_deck\""); the cloud
// enum mode returns the bare value. Normalize, then validate against the list.
export function normalizePick(text) {
  let t = (text || '').trim();
  try {
    const v = JSON.parse(t);
    if (typeof v === 'string') t = v;
  } catch {
    /* bare value */
  }
  return t.replace(/^["'`]+|["'`]+$/g, '').trim();
}

export function pickTool(tools, userText, host) {
  return exclusive(async () => {
    const names = tools.map((t) => t.name);
    if (names.length === 0) throw new Error('This page has no tools to pick from.');
    await requireDevice();
    const model = modelFor(PRIVATE, 'pick:' + JSON.stringify(names), { type: 'string', enum: names });
    const t0 = performance.now();
    const result = await model.generateContent(pickPrompt(tools, userText, host));
    const ms = Math.round(performance.now() - t0);
    const raw = result.response.text();
    const pick = normalizePick(raw);
    return {
      tool: names.includes(pick) ? pick : null, // validated tool id, or null
      raw,
      source: result.response.inferenceSource, // 'on_device' | 'in_cloud'
      ms,
    };
  });
}

// ── step 2: fill the chosen tool's arguments ─────────────────────────────────
// Keep the JSON Schema subset both the Prompt API constraint and Gemini's
// responseJsonSchema accept. Objects are closed so the model can't invent keys.
export function constraintFromSchema(schema) {
  if (!schema || typeof schema !== 'object' || Array.isArray(schema)) return { type: 'string' };
  const out = {};
  for (const k of ['type', 'description', 'enum', 'minimum', 'maximum', 'minLength', 'maxLength', 'minItems', 'maxItems']) {
    if (k in schema) out[k] = schema[k];
  }
  if (Array.isArray(out.type)) out.type = out.type.find((t) => t !== 'null') || 'string';
  if (schema.properties && typeof schema.properties === 'object') {
    out.type = 'object';
    out.properties = {};
    for (const [k, v] of Object.entries(schema.properties)) out.properties[k] = constraintFromSchema(v);
    out.required = Array.isArray(schema.required)
      ? schema.required.filter((k) => k in out.properties)
      : [];
    out.additionalProperties = false;
  }
  if (schema.items) {
    out.type = 'array';
    out.items = constraintFromSchema(schema.items);
  }
  if (!out.type && !out.enum) out.type = 'string';
  return out;
}

export function toolTakesArgs(tool) {
  const p = tool && tool.inputSchema && tool.inputSchema.properties;
  return !!(p && Object.keys(p).length > 0);
}

function fillPrompt(tool, userText) {
  return (
    `A web page tool is about to be called.\n` +
    `Tool: ${tool.name}: ${(tool.description || '').replace(/\s+/g, ' ').trim()}\n` +
    `User request: ${userText}\n\n` +
    `Return the tool's arguments as a JSON object. Take the values from the user's request. ` +
    `When a field has a fixed list of values, pick the one that matches what the user asked for.`
  );
}

export function fillArgs(tool, userText) {
  return exclusive(async () => {
    const constraint = constraintFromSchema(tool.inputSchema);
    await requireDevice();
    const model = modelFor(PRIVATE, 'args:' + tool.name + ':' + JSON.stringify(constraint), constraint);
    const t0 = performance.now();
    const result = await model.generateContent(fillPrompt(tool, userText));
    const ms = Math.round(performance.now() - t0);
    const raw = result.response.text();
    let args = null;
    try {
      const v = JSON.parse(raw);
      if (v && typeof v === 'object' && !Array.isArray(v)) args = v;
    } catch {
      /* left null; the panel shows raw and lets the human edit */
    }
    return { args, raw, source: result.response.inferenceSource, ms };
  });
}

// Checks the human-facing args against the tool's schema before Execute is allowed.
export function missingRequired(tool, args) {
  const req = (tool && tool.inputSchema && Array.isArray(tool.inputSchema.required)) ? tool.inputSchema.required : [];
  return req.filter((k) => args == null || args[k] === undefined || args[k] === null || args[k] === '');
}

// ── Night-1 gate ────────────────────────────────────────────────────────────
// Proves the Prompt API is reachable from the side panel and that a private model really
// answers on device. Reports what it saw instead of throwing, so the panel can show it all.
export function deviceCheck() {
  return exclusive(async () => {
    const report = {
      promptApiInPanel: typeof self.LanguageModel !== 'undefined',
      availability: await deviceAvailability(),
      source: null,
      ms: null,
      answer: null,
      error: null,
    };
    if (report.availability !== 'available') return report;
    try {
      const model = modelFor(PRIVATE, 'gate', { type: 'string', enum: ['ready'] });
      const t0 = performance.now();
      const r = await model.generateContent('Reply with the single word: ready');
      report.ms = Math.round(performance.now() - t0);
      report.source = r.response.inferenceSource;
      report.answer = normalizePick(r.response.text());
    } catch (e) {
      report.error = e.message || String(e);
    }
    return report;
  });
}

// Kept so a later public, fixed prompt (the checkout-options comparison) can use the cloud
// fallback. Exported only to make the split explicit; nothing calls it yet.
export const CLOUD_ENUM = (values) => ({ responseMimeType: 'text/x.enum', responseSchema: Schema.enumString({ enum: values }) });
