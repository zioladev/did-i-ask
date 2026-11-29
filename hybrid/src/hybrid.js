// hybrid.js — Firebase AI Logic hybrid inference for the Did I Ask? side panel.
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
//   3. critique:  "Did I ask?" Checks the draft's optional fields against the request
//                 before anything is sent. Also ONLY_ON_DEVICE: it reads the user's words.
//   4. deviceCheck: one tiny prompt, for the Night-1 gate test.
// One public, fixed prompt may leave the device: compareOptions(), which reads nothing but
// the tool text a page publishes. Its route is decided inside compareOptions() (see there):
// PREFER_IN_CLOUD on a host whose published text is known public, when cloud is set up;
// otherwise ONLY_ON_DEVICE. The three calls above never change mode.
// Nothing here executes a tool. The panel shows the pick and a human presses Execute.

import { initializeApp } from 'firebase/app';
import { initializeAppCheck, CustomProvider } from 'firebase/app-check';
import { getAI, getGenerativeModel, GoogleAIBackend, InferenceMode } from 'firebase/ai';

// The SDK's default cloud model for hybrid mode in firebase 13.x. Named explicitly because
// passing inCloudParams requires a model.
const CLOUD_MODEL = 'gemini-3.5-flash-lite';

let ai = null;
let projectId = '';
let cloud = false; // true only when an App Check debug token was given, so cloud calls can pass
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
//
// Two ways to start:
// - With a debug token: the full hybrid setup. App Check is initialized, so a cloud call
//   (Compare options on a machine without Nano) carries a token the project accepts.
// - Without one: the on-device demo. The Firebase AI Logic SDK still runs every call, but
//   App Check is never initialized. That's safe because ONLY_ON_DEVICE never makes a network
//   call in firebase 13.4.0: callCloudOrDevice() takes the device branch or throws, and the
//   App Check token is only requested inside a cloud request. The SDK does insist on a
//   config with apiKey, projectId and appId even on device (initApiSettings), which is why a
//   real, public web config ships with the extension.
export function boot(cfg, debugToken) {
  if (ai) return;
  const app = initializeApp(cfg);
  if (debugToken) {
    // Must be set before initializeAppCheck. A string means "use this registered token".
    self.FIREBASE_APPCHECK_DEBUG_TOKEN = debugToken;
    // The reCAPTCHA providers inject Google's script tag, which MV3 blocks. CustomProvider
    // loads nothing; in debug mode the SDK exchanges the debug token and never calls getToken.
    initializeAppCheck(app, {
      provider: new CustomProvider({
        getToken: () => Promise.reject(new Error('Did I Ask? runs on the App Check debug token only.')),
      }),
      isTokenAutoRefreshEnabled: false,
    });
    cloud = true;
  }
  ai = getAI(app, { backend: new GoogleAIBackend() });
  projectId = cfg.projectId;
}

// Whether a cloud call can pass App Check here (only with the full hybrid setup).
export function cloudReady() {
  return cloud;
}

export const PRIVATE = InferenceMode.ONLY_ON_DEVICE;
export const PUBLIC = InferenceMode.PREFER_ON_DEVICE;
export const CLOUD_FIRST = InferenceMode.PREFER_IN_CLOUD;

// Hosts whose published tool text we vouch for as public: the demo shop, which has no sign-in
// and nothing personal in its descriptions. A signed-in page can put personal details in a tool
// description, so every other page compares on device only. file:// pages stay local too.
export const PUBLIC_COMPARE_HOSTS = ['pizza.ziola.dev'];
export function cloudCompareAllowed(host) {
  return cloud && PUBLIC_COMPARE_HOSTS.includes(String(host || '').toLowerCase());
}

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
      'was not sent anywhere. Did I Ask? only reads your words on device.',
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
function pickPrompt(tools, userText, host, noneId) {
  const list = tools.map((t) => `- ${t.name}: ${(t.description || '').replace(/\s+/g, ' ').trim()}`).join('\n');
  return (
    `You choose which tool a web page agent should call${host ? ` on ${host}` : ''}.\n` +
    `Tools:\n${list}\n\n` +
    `User request: ${userText}\n\n` +
    `Answer with exactly one tool name from the list, the one that does what the user asked. ` +
    `If no tool on the list does what the user asked, answer ${noneId}.`
  );
}

// The "no tool fits" answer. It can't be a tool name, or a real tool would be unreachable.
function noneIdFor(names) {
  let id = 'none';
  while (names.includes(id)) id = '_' + id;
  return id;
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
    // The enum always includes a "none" answer, so even a one-tool page is a real decision:
    // Nano can say that the request doesn't fit anything here, and then nothing runs.
    const noneId = noneIdFor(names);
    await requireDevice();
    const choices = [...names, noneId];
    const model = modelFor(PRIVATE, 'pick:' + JSON.stringify(choices), { type: 'string', enum: choices });
    const t0 = performance.now();
    const result = await model.generateContent(pickPrompt(tools, userText, host, noneId));
    const ms = Math.round(performance.now() - t0);
    const raw = result.response.text();
    const pick = normalizePick(raw);
    return {
      tool: names.includes(pick) ? pick : null, // validated tool id, or null
      none: pick === noneId, // the model said no tool on this page fits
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

// ── step 3: the critic ("Did I ask?") ───────────────────────────────────────
// Required fields are needed by definition, so only the optional fields that are present in
// the draft get checked. Those are where an eager agent over-shares (an autofilled address
// on a pickup order).
export function fieldsToCheck(tool, args) {
  const props = (tool && tool.inputSchema && tool.inputSchema.properties) || {};
  const req = (tool && tool.inputSchema && Array.isArray(tool.inputSchema.required)) ? tool.inputSchema.required : [];
  return Object.keys(args || {}).filter((k) => {
    if (req.includes(k)) return false;
    const v = args[k];
    if (v === undefined || v === null || v === '') return false;
    return k in props || Object.keys(props).length === 0;
  });
}

function shown(v) {
  const t = typeof v === 'string' ? v : JSON.stringify(v);
  return JSON.stringify(t.length > 200 ? t.slice(0, 200) + '…' : t);
}

function criticPrompt(tool, userText, args, keys, provenance) {
  const props = (tool.inputSchema && tool.inputSchema.properties) || {};
  const decided = Object.keys(args).filter((k) => !keys.includes(k)).map((k) => `${k}=${shown(args[k])}`).join(', ');
  const checks = keys.map((k) => {
    const from = provenance && provenance[k] ? `came from the user's ${provenance[k]}, not from what they said` : 'filled in by the agent from the request';
    const what = (props[k] && props[k].description) ? ` The site says this field is: ${props[k].description}` : '';
    return `- ${k} = ${shown(args[k])} (${from}).${what}`;
  }).join('\n');
  return (
    `You check an AI agent's draft before it is sent to a website. Only what the user's request calls for should be sent.\n` +
    `The user asked: ${JSON.stringify(userText)}\n` +
    `The agent is about to call: ${tool.name}: ${(tool.description || '').replace(/\s+/g, ' ').trim()}\n` +
    (decided ? `Already decided: ${decided}\n` : '') +
    `Fields to check:\n${checks}\n\n` +
    `For each field to check, answer "needed" if the user asked for it, or if the request can't be done correctly without it. ` +
    `Otherwise answer "not_needed". Use the site's description of each field: if it says the field is needed for a value that is already decided, it is needed. A value that came from the user's saved details is not something they said: ` +
    `in its reason, name what in the request makes it needed or not (for example, they asked for delivery), and never say they gave or requested it. ` +
    `Right after each answer, give a one-sentence reason about that same field in the key named after it with "_why" added (for example address_why).`
  );
}

// A per-field reason key that can't collide with a field the tool already has.
function whyKey(k, taken) {
  let w = k + '_why';
  while (taken.has(w)) w = '_' + w;
  taken.add(w);
  return w;
}

// Returns { checked:[keys], verdicts:{key:'needed'|'not_needed'}, flagged:[keys], reasons:{key:text}, reason, raw,
// source, ms }. Throws if Nano is missing (DeviceUnavailable) or the answer can't be read
// (code 'critic-unreadable'), so the panel can fail closed.
export function critique(tool, userText, args, provenance) {
  return exclusive(async () => {
    const keys = fieldsToCheck(tool, args);
    if (keys.length === 0) return { checked: [], verdicts: {}, flagged: [], reason: '', raw: '', source: null, ms: 0 };
    await requireDevice();
    // Each verdict is followed by its own reason, so the line under "Paused" explains the field
    // that was flagged (one shared reason used to come first and talk about whichever field it liked).
    const taken = new Set(Object.keys(args));
    const why = {};
    const properties = {};
    for (const k of keys) {
      why[k] = whyKey(k, taken);
      properties[k] = { type: 'string', enum: ['needed', 'not_needed'] };
      properties[why[k]] = { type: 'string', maxLength: 160 };
    }
    const constraint = { type: 'object', properties, required: Object.keys(properties), additionalProperties: false };
    const model = modelFor(PRIVATE, 'critic:' + JSON.stringify(constraint), constraint);
    const t0 = performance.now();
    const result = await model.generateContent(criticPrompt(tool, userText, args, keys, provenance));
    const ms = Math.round(performance.now() - t0);
    const raw = result.response.text();
    let v = null;
    try {
      v = JSON.parse(raw);
    } catch {
      /* handled below */
    }
    const verdicts = {};
    for (const k of keys) {
      const x = v && typeof v === 'object' ? v[k] : undefined;
      if (x === 'needed' || x === 'not_needed') verdicts[k] = x;
    }
    if (Object.keys(verdicts).length !== keys.length) {
      const err = new Error('The check gave an answer it couldn’t read: ' + JSON.stringify(raw).slice(0, 200));
      err.code = 'critic-unreadable';
      throw err;
    }
    const reasons = {};
    for (const k of keys) {
      const w = v && typeof v[why[k]] === 'string' ? v[why[k]].trim() : '';
      if (w) reasons[k] = w;
    }
    const flagged = keys.filter((k) => verdicts[k] === 'not_needed');
    // The card shows the reasons for what it paused on, or for everything when nothing was flagged.
    const about = flagged.length ? flagged : keys;
    return {
      checked: keys,
      verdicts,
      flagged,
      reasons,
      reason: about.map((k) => reasons[k]).filter(Boolean).join(' '),
      raw,
      source: result.response.inferenceSource,
      ms,
    };
  });
}

// ── public: compare the page's checkout options ─────────────────────────────
// The prompt is built only from the host name and the tool names and descriptions the page
// publishes to every visitor, never from the user's words or profile. Where it may go:
//   - cloud set up (a debug token) and a vouched-public host: PREFER_IN_CLOUD. The SDK tries
//     the cloud first. On a network-type error it falls back to Nano if Nano is ready (the
//     result then says fellBack); any other error is raised as CloudCompareFailed.
//   - anything else: ONLY_ON_DEVICE. Without Nano it refuses and sends nothing.
// inferenceSource from the SDK says where the answer was actually produced.
export class NeedsCloudSetup extends Error {
  constructor() {
    super(
      'On this machine Compare options would run in the cloud, and the cloud side needs a Firebase ' +
      'project with App Check. Add your own under On-device setup to try it. Nothing was sent.',
    );
    this.code = 'needs-cloud-setup';
  }
}

// Cloud is set up, but this page isn't one whose tool text we vouch for, and Nano can't run here.
export class NotVouchedPublic extends Error {
  constructor(host) {
    super(
      `Compare options only goes to the cloud for the demo shop, whose tool text is known to be ` +
      `public. ${host || 'This page'} isn't one of those, and Gemini Nano isn't available here, ` +
      `so nothing was sent.`,
    );
    this.code = 'not-vouched-public';
  }
}

// The cloud call was attempted and failed without a fallback answer.
export class CloudCompareFailed extends Error {
  constructor(cause) {
    super('The cloud call failed and nothing answered on this device: ' + ((cause && cause.message) || cause));
    this.code = 'cloud-compare-failed';
    this.cause = cause;
  }
}

export function compareOptions(tools, host) {
  return exclusive(async () => {
    if (!tools || tools.length === 0) throw new Error('This page has no tools to read options from.');
    const cloudFirst = cloudCompareAllowed(host);
    if (!cloudFirst && (await deviceAvailability()) !== 'available') {
      throw cloud ? new NotVouchedPublic(host) : new NeedsCloudSetup();
    }
    const list = tools.map((t) => `- ${t.name}: ${(t.description || '').replace(/\s+/g, ' ').trim()}`).join('\n');
    const model = cloudFirst ? modelFor(CLOUD_FIRST, 'compare', null, {}) : modelFor(PRIVATE, 'compare', null);
    const t0 = performance.now();
    let result;
    try {
      result = await model.generateContent(
        `Here is what the web page${host ? ` ${host}` : ''} publishes about its tools:\n${list}\n\n` +
        `In two short lines, compare the checkout options it describes (for example pickup and delivery): ` +
        `what each costs and how long it takes. Use only what the page says. If it lists no options, say so in one line.`,
      );
    } catch (err) {
      if (cloudFirst) throw new CloudCompareFailed(err);
      throw err;
    }
    const source = result.response.inferenceSource;
    return {
      text: result.response.text().trim(),
      source,
      route: cloudFirst ? 'cloud-first' : 'device-only',
      // In PREFER_IN_CLOUD an on-device answer only comes after the cloud call failed.
      fellBack: cloudFirst && source === 'on_device',
      ms: Math.round(performance.now() - t0),
    };
  });
}
