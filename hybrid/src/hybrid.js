// hybrid.js — Firebase AI Logic hybrid inference for the Refraktor side panel.
//
// Bundled by esbuild (with the Firebase SDK) into ../dist/hybrid.bundle.js, because MV3
// extension pages can't load code from the network. sidepanel.js imports the bundle.
//
// Two small structured-output steps, both PREFER_ON_DEVICE (Gemini Nano first, Gemini in
// the cloud through App Check when Nano isn't available):
//   1. pickTool:  the page's tool names become an enum, so the answer can only be one of them.
//   2. fillArgs:  the chosen tool's inputSchema becomes the response constraint.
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

function modelFor(signature, onDeviceConstraint, cloudGenerationConfig) {
  if (!ai) throw new Error('Hybrid setup is not saved yet.');
  let m = models.get(signature);
  if (!m) {
    m = getGenerativeModel(ai, {
      mode: InferenceMode.PREFER_ON_DEVICE,
      onDeviceParams: { promptOptions: { responseConstraint: onDeviceConstraint } },
      inCloudParams: { model: CLOUD_MODEL, generationConfig: cloudGenerationConfig },
    });
    models.set(signature, m);
  }
  return m;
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
    const m = modelFor('__download__', { type: 'string' }, {});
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
    const model = modelFor(
      'pick:' + JSON.stringify(names),
      { type: 'string', enum: names },
      { responseMimeType: 'text/x.enum', responseSchema: Schema.enumString({ enum: names }) },
    );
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
    const model = modelFor(
      'args:' + tool.name + ':' + JSON.stringify(constraint),
      constraint,
      { responseMimeType: 'application/json', responseJsonSchema: constraint },
    );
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
