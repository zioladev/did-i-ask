// Refraktor hybrid spike — one page, a few buttons, one question:
// can a Chrome MV3 extension page run Firebase AI Logic hybrid inference, getting
// ON_DEVICE from Gemini Nano and IN_CLOUD through an App Check debug token?
//
// Everything here is bundled by esbuild into dist/spike.bundle.js, because MV3
// extension pages cannot load code from the network.

import { initializeApp } from 'firebase/app';
import { initializeAppCheck, CustomProvider } from 'firebase/app-check';
import { getAI, getGenerativeModel, GoogleAIBackend, InferenceMode, Schema } from 'firebase/ai';

// Three fake WebMCP tool names. In the real feature these come from state.tools.
const TOOLS = ['list_palettes', 'recommend_palette', 'check_design_drift'];
const TOOL_DESCRIPTIONS = {
  list_palettes: 'List every palette the site offers.',
  recommend_palette: 'Recommend a palette for a described product or mood.',
  check_design_drift: 'Check a piece of CSS against a palette and report anything off-brand.',
};

// The SDK's own default cloud model for hybrid mode (DEFAULT_HYBRID_IN_CLOUD_MODEL in
// firebase 13.x). Named explicitly because passing inCloudParams requires a model.
const CLOUD_MODEL = 'gemini-3.5-flash-lite';

const $ = (id) => document.getElementById(id);
const log = (msg, isErr = false) => {
  const line = document.createElement('div');
  line.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
  if (isErr) line.className = 'err';
  $('log').prepend(line);
};

let ai = null;         // AI instance, created once config is saved
let hybridModel = null; // PREFER_ON_DEVICE
let cloudModel = null;  // ONLY_IN_CLOUD

// ── config ───────────────────────────────────────────────────────────────────
// Accepts JSON or the JS object literal the Firebase console shows
// (`const firebaseConfig = { apiKey: "..." };`). No eval: MV3 CSP forbids it.
function parseConfig(text) {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('No { … } block found in the config.');
  let body = text.slice(start, end + 1);
  body = body.replace(/^\s*\/\/.*$/gm, '');                            // whole-line comments
  body = body.replace(/([{,]\s*)([A-Za-z_$][\w$]*)\s*:/g, '$1"$2":');   // quote bare keys
  body = body.replace(/'([^'\\]*)'/g, '"$1"');                          // single → double quotes
  body = body.replace(/,\s*}/g, '}');                                   // trailing comma
  const cfg = JSON.parse(body);
  for (const k of ['apiKey', 'projectId', 'appId']) {
    if (!cfg[k]) throw new Error(`Config is missing "${k}".`);
  }
  return cfg;
}

async function loadSaved() {
  const { spikeConfig, spikeDebugToken } = await chrome.storage.local.get(['spikeConfig', 'spikeDebugToken']);
  if (spikeConfig) $('cfg').value = JSON.stringify(spikeConfig, null, 2);
  if (spikeDebugToken) $('dbg').value = spikeDebugToken;
  if (spikeConfig && spikeDebugToken) boot(spikeConfig, spikeDebugToken);
}

$('save').addEventListener('click', async () => {
  try {
    const cfg = parseConfig($('cfg').value);
    const token = $('dbg').value.trim();
    if (!token) throw new Error('Paste the App Check debug token too.');
    await chrome.storage.local.set({ spikeConfig: cfg, spikeDebugToken: token });
    if (ai) {
      log('Saved. Reload this page to use the new config (Firebase initializes once per page).');
    } else {
      boot(cfg, token);
    }
  } catch (e) {
    log('Setup: ' + e.message, true);
  }
});

$('clear').addEventListener('click', async () => {
  await chrome.storage.local.remove(['spikeConfig', 'spikeDebugToken']);
  $('cfg').value = '';
  $('dbg').value = '';
  log('Cleared saved config and token. Reload the page.');
});

// ── Firebase boot ────────────────────────────────────────────────────────────
function boot(cfg, debugToken) {
  // Must be set before initializeAppCheck. A string means "use this registered token"
  // (true would generate a new one and print it to the console instead).
  self.FIREBASE_APPCHECK_DEBUG_TOKEN = debugToken;

  const app = initializeApp(cfg);

  // App Check calls provider.initialize() even in debug mode, and the reCAPTCHA providers
  // would then inject Google's script tag, which MV3 blocks. CustomProvider loads nothing.
  // In debug mode its getToken is never reached; the SDK exchanges the debug token instead.
  initializeAppCheck(app, {
    provider: new CustomProvider({
      getToken: () => Promise.reject(new Error('Spike runs on the App Check debug token only.')),
    }),
    isTokenAutoRefreshEnabled: false,
  });

  ai = getAI(app, { backend: new GoogleAIBackend() });

  // Structured output, enum only. Cloud uses Firebase's Schema + text/x.enum; on-device
  // uses a plain JSON Schema as the Prompt API's responseConstraint.
  const cloudConfig = {
    model: CLOUD_MODEL,
    generationConfig: {
      responseMimeType: 'text/x.enum',
      responseSchema: Schema.enumString({ enum: TOOLS }),
    },
  };
  hybridModel = getGenerativeModel(ai, {
    mode: InferenceMode.PREFER_ON_DEVICE,
    onDeviceParams: { promptOptions: { responseConstraint: { type: 'string', enum: TOOLS } } },
    inCloudParams: cloudConfig,
  });
  cloudModel = getGenerativeModel(ai, {
    mode: InferenceMode.ONLY_IN_CLOUD,
    inCloudParams: cloudConfig,
  });

  $('setup-state').textContent = 'ready';
  $('setup-state').classList.add('ok');
  log(`Firebase ready for project "${cfg.projectId}". App Check is in debug-token mode.`);
}

// ── device ───────────────────────────────────────────────────────────────────
$('avail').addEventListener('click', async () => {
  if (typeof self.LanguageModel === 'undefined') {
    log('LanguageModel is not defined here: the Prompt API is not exposed to this page. On-device cannot work.', true);
    return;
  }
  try {
    const a = await self.LanguageModel.availability();
    log(`LanguageModel.availability() → "${a}"  (want "available"; "downloadable"/"downloading" means press initializeDeviceModel and wait)`);
  } catch (e) {
    log('availability() threw: ' + e.message, true);
  }
});

$('init').addEventListener('click', async () => {
  if (!hybridModel) return log('Save the setup first.', true);
  const bar = $('dl');
  bar.hidden = false;
  log('initializeDeviceModel() started (this click is the user gesture it needs).');
  try {
    await hybridModel.initializeDeviceModel((p) => { bar.value = p; });
    bar.value = 1;
    log('initializeDeviceModel() resolved. Check availability again.');
  } catch (e) {
    log('initializeDeviceModel() failed: ' + e.message, true);
  }
});

// ── pick ─────────────────────────────────────────────────────────────────────
function buildPrompt(userText) {
  const list = TOOLS.map((t) => `- ${t}: ${TOOL_DESCRIPTIONS[t]}`).join('\n');
  return (
    `You choose which tool a web page agent should call.\n` +
    `Tools:\n${list}\n\n` +
    `User request: ${userText}\n\n` +
    `Answer with exactly one tool name from the list.`
  );
}

// Nano with a JSON Schema constraint returns a JSON string ("\"list_palettes\""), the
// cloud enum mode returns the bare value. Normalize, then validate against the list.
function normalizePick(text) {
  let t = (text || '').trim();
  try { const v = JSON.parse(t); if (typeof v === 'string') t = v; } catch { /* bare value */ }
  return t.replace(/^["'`]+|["'`]+$/g, '').trim();
}

async function run(model, label) {
  if (!model) return log('Save the setup first.', true);
  const prompt = buildPrompt($('prompt').value.trim());
  const t0 = performance.now();
  try {
    const result = await model.generateContent(prompt);
    const ms = Math.round(performance.now() - t0);
    const source = result.response.inferenceSource; // 'on_device' | 'in_cloud'
    const raw = result.response.text();
    const pick = normalizePick(raw);
    const valid = TOOLS.includes(pick);
    log(`${label}: inferenceSource=${source}  pick=${pick}  ${valid ? 'valid tool id' : 'NOT A VALID TOOL ID'}  (${ms} ms, raw=${JSON.stringify(raw)})`, !valid);
    if (source === 'on_device') { $('seen-device').textContent = 'yes'; $('seen-device').className = 'ok'; }
    if (source === 'in_cloud') { $('seen-cloud').textContent = 'yes'; $('seen-cloud').className = 'ok'; }
  } catch (e) {
    log(`${label} failed: ${e.message}`, true);
  }
}

$('run-hybrid').addEventListener('click', () => run(hybridModel, 'PREFER_ON_DEVICE'));
$('run-cloud').addEventListener('click', () => run(cloudModel, 'ONLY_IN_CLOUD'));

loadSaved();
