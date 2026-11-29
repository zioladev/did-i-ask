// sidepanel.js — chat UI, the on-device-first tool pick, and the Gemini autonomous agent loop.
// Executes tools via the content-script bridge (panel → SW → content → bridge → page).
//
// Two modes (footer switch):
//   • On device (default): Firebase AI Logic picks ONE tool and fills its arguments with
//     Gemini Nano, ONLY_ON_DEVICE, so your words never leave this machine. Without Nano it
//     says so and sends nothing. The panel shows the pick, where it ran, and the arguments.
//     Nothing runs until a human presses Execute.
//     Did I ask?: before Execute, an on-device critic checks the draft's optional fields
//     (like an autofilled home address) against the request and pauses on any that weren't
//     asked for. "Compare options" is the one public prompt: it reads only the page's own
//     tool text, so it runs PREFER_ON_DEVICE and may use the cloud.
//   • Gemini key: the original autonomous loop with your own Gemini API key.

import { callGemini, webmcpToolToGemini, reconcileArgs } from './gemini.js';
import { textFromResult, resultIsError } from './results.js';
import * as H from './hybrid/dist/hybrid.bundle.js';
import { PUBLIC_FIREBASE_CONFIG } from './firebase-public-config.js';

const MAX_LOOPS = 8;
const TOOL_TIMEOUT_MS = 20000;
// 2.5 Pro fills multi-argument / special-character tool calls (e.g. CSS strings)
// far more reliably than Flash; Flash is the fast option. Switchable in the panel.
const DEFAULT_MODEL = 'gemini-2.5-pro';

const els = {
  status: document.getElementById('status'),
  statusDot: document.getElementById('status-dot'),
  statusText: document.getElementById('status-text'),
  messages: document.getElementById('messages'),
  empty: document.getElementById('empty-state'),
  composer: document.getElementById('composer'),
  input: document.getElementById('input'),
  send: document.getElementById('send'),
  apikey: document.getElementById('apikey'),
  model: document.getElementById('model'),
  copy: document.getElementById('copy'),
  refresh: document.getElementById('refresh'),
  activate: document.getElementById('activate'),
  activateAuto: document.getElementById('activate-auto'),
  autoscan: document.getElementById('autoscan'),
  mode: document.getElementById('mode'),
  hybridSetup: document.getElementById('hybrid-setup'),
  hybridState: document.getElementById('hybrid-state'),
  hybridConfig: document.getElementById('hybrid-config'),
  hybridToken: document.getElementById('hybrid-token'),
  hybridSave: document.getElementById('hybrid-save'),
  hybridClear: document.getElementById('hybrid-clear'),
  deviceState: document.getElementById('device-state'),
  deviceDownload: document.getElementById('device-download'),
  deviceProgress: document.getElementById('device-progress'),
  gateCheck: document.getElementById('gate-check'),
  homeAddress: document.getElementById('home-address'),
  compare: document.getElementById('compare'),
};

const ALL_URLS = { origins: ['<all_urls>'] };

const state = {
  tabId: null,
  host: '',
  tools: [],
  apiKey: '',
  model: DEFAULT_MODEL,
  // The run lock. True from the moment a pick, an Execute or a model download starts until
  // it settles. While it's true, every control that could start another run is disabled.
  busy: false,
  // 'hybrid' (on-device first, human presses Execute) or 'gemini' (autonomous loop, own key).
  mode: 'hybrid',
  // The one pick card whose Execute is still live. A new pick retires it.
  liveCard: null,
  // Saved home address, autofilled into tool fields named address (the Did I ask? demo).
  homeAddress: '',
  // Bumped whenever the active tab navigates. Lets an in-flight agent turn notice the
  // page (and its tools) changed underneath it and stop, instead of calling stale tools.
  navGen: 0,
  // True when the active tab hasn't been injected yet — the user must click the
  // toolbar icon (a gesture that grants activeTab) before we can scan or act on it.
  needsActivation: false,
  // True when the optional <all_urls> grant is active — pages scan automatically (v1
  // behaviour), so the per-page activation prompt never applies.
  ambient: false,
  // Rolling Gemini turn history, persisted across messages so follow-ups keep
  // context. Reset when the active page changes (its tools no longer apply).
  conversation: [],
  // Human-readable transcript (you / calls+args / results / agent) for the copy button.
  trace: [],
};

// ── boot ──────────────────────────────────────────────────────────────────
init();

async function init() {
  followNewest();
  const stored = await chrome.storage.local.get(['geminiApiKey', 'geminiModel', 'refraktorMode', 'hybridConfig', 'hybridDebugToken', 'homeAddress']);
  if (stored.homeAddress) {
    state.homeAddress = stored.homeAddress;
    els.homeAddress.value = stored.homeAddress;
  }
  if (stored.refraktorMode === 'gemini') state.mode = 'gemini';
  els.mode.value = state.mode;
  if (stored.hybridConfig) els.hybridConfig.value = JSON.stringify(stored.hybridConfig, null, 2);
  if (stored.hybridDebugToken) els.hybridToken.value = stored.hybridDebugToken;
  // Your own saved setup wins. Without one, the shipped public config runs the on-device
  // demo: no Firebase project or debug token needed, and nothing that reads your words leaves
  // this machine.
  const ownConfig = stored.hybridConfig || null;
  const startConfig = ownConfig || PUBLIC_FIREBASE_CONFIG;
  if (startConfig) {
    try {
      H.boot(startConfig, ownConfig ? stored.hybridDebugToken || null : null);
      state.usingPublicConfig = !ownConfig;
    } catch (err) {
      appendError('On-device setup failed to start: ' + (err.message || err));
    }
  }
  if (stored.geminiApiKey) {
    state.apiKey = stored.geminiApiKey;
    els.apikey.value = stored.geminiApiKey;
    els.apikey.classList.add('saved');
  }
  if (stored.geminiModel) state.model = stored.geminiModel;
  els.model.value = state.model;

  state.ambient = await chrome.permissions.contains(ALL_URLS).catch(() => false);
  renderAutoscan();
  renderMode();
  renderHybridState();
  refreshDeviceState();
  // Wire listeners BEFORE the first scan so we don't miss the initial TOOLS_UPDATED.
  wireEvents();
  await syncActiveTab();
  renderStatus();
  renderKeyHint();
}

async function syncActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab) return;
  if (state.tabId !== null && state.tabId !== tab.id) {
    // Moved to a different page — its tools and context no longer apply, so drop
    // the model's memory to avoid it referencing tools that aren't here anymore.
    state.conversation = [];
    // Bump the generation too, so a pick or agent turn still in flight from the old tab
    // can't surface (or run) here: executeToolOnPage always targets the current tab.
    state.navGen += 1;
    if (state.liveCard) state.liveCard.retire('you moved to another tab, so this pick no longer applies');
  }
  state.tabId = tab.id;
  try {
    state.host = tab.url ? new URL(tab.url).host : '';
  } catch {
    state.host = '';
  }
  // Pull whatever the SW already cached, then ask for a fresh scan. A tab that can't be
  // scanned without a fresh toolbar click (ambient off, not yet injected) needs activation.
  const cached = await chrome.runtime.sendMessage({ type: 'REQUEST_TOOLS', tabId: tab.id }).catch(() => null);
  state.tools = (cached && cached.tools) || [];
  state.needsActivation = !state.ambient && !(cached && cached.scannable) && state.tools.length === 0;
  renderStatus();
  renderActivate();
  renderKeyHint();
  chrome.runtime.sendMessage({ type: 'REFRESH_TOOLS', tabId: tab.id }).catch(() => {});
}

function wireEvents() {
  els.composer.addEventListener('submit', (e) => {
    e.preventDefault();
    onSend();
  });

  els.input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  });
  els.input.addEventListener('input', autosize);

  els.apikey.addEventListener('input', () => {
    state.apiKey = els.apikey.value.trim();
    renderKeyHint();
  });
  els.apikey.addEventListener('change', async () => {
    state.apiKey = els.apikey.value.trim();
    await chrome.storage.local.set({ geminiApiKey: state.apiKey });
    els.apikey.classList.toggle('saved', !!state.apiKey);
    renderKeyHint();
  });

  els.mode.addEventListener('change', async () => {
    if (state.busy) { els.mode.value = state.mode; return; }
    state.mode = els.mode.value === 'gemini' ? 'gemini' : 'hybrid';
    await chrome.storage.local.set({ refraktorMode: state.mode });
    renderMode();
    renderKeyHint();
  });

  els.hybridSave.addEventListener('click', onHybridSave);
  els.hybridClear.addEventListener('click', async () => {
    if (state.busy) return;
    await chrome.storage.local.remove(['hybridConfig', 'hybridDebugToken', 'homeAddress']);
    location.reload(); // Firebase initializes once per page
  });
  els.deviceDownload.addEventListener('click', onDeviceDownload);
  els.gateCheck.addEventListener('click', onGateCheck);
  els.compare.addEventListener('click', onCompare);
  els.homeAddress.addEventListener('change', async () => {
    state.homeAddress = els.homeAddress.value.trim();
    await chrome.storage.local.set({ homeAddress: state.homeAddress });
  });

  els.model.addEventListener('change', async () => {
    state.model = els.model.value;
    await chrome.storage.local.set({ geminiModel: state.model });
  });

  els.refresh.addEventListener('click', () => {
    if (state.tabId != null) chrome.runtime.sendMessage({ type: 'REFRESH_TOOLS', tabId: state.tabId }).catch(() => {});
    els.statusText.textContent = 'Re-scanning…';
  });

  // The banner button and the footer toggle both drive the optional <all_urls> grant.
  // Use the identical call shape for both so neither can behave differently.
  els.activateAuto.addEventListener('click', () => enableAmbient());
  els.autoscan.addEventListener('click', () => (state.ambient ? disableAmbient() : enableAmbient()));

  // Keep ambient state in sync if the permission changes elsewhere (e.g. chrome://extensions).
  chrome.permissions.onAdded.addListener(async () => {
    state.ambient = await chrome.permissions.contains(ALL_URLS).catch(() => false);
    if (state.ambient) state.needsActivation = false;
    renderAutoscan();
    renderActivate();
  });
  chrome.permissions.onRemoved.addListener(async () => {
    state.ambient = await chrome.permissions.contains(ALL_URLS).catch(() => false);
    renderAutoscan();
    renderActivate();
  });

  els.copy.addEventListener('click', async () => {
    const text = state.trace.length ? state.trace.join('\n') : '(nothing yet)';
    try {
      await navigator.clipboard.writeText(text);
      const prev = els.copy.textContent;
      els.copy.textContent = '✓';
      setTimeout(() => { els.copy.textContent = prev; }, 1200);
    } catch {
      els.copy.textContent = '✗';
    }
  });

  // Follow the active tab so the panel always reflects the page in front of you.
  chrome.tabs.onActivated.addListener(syncActiveTab);
  chrome.windows.onFocusChanged.addListener((wid) => {
    if (wid !== chrome.windows.WINDOW_ID_NONE) syncActiveTab();
  });

  // A navigation in the active tab (user- or tool-triggered) tears down its tools and
  // invalidates the model's memory. Abort any in-flight turn and re-discover the new page.
  chrome.tabs.onUpdated.addListener((tabId, info) => {
    if (tabId !== state.tabId) return;
    if (info.status === 'loading') {
      state.navGen += 1;
      if (state.liveCard) state.liveCard.retire('the page changed, so this pick no longer applies');
      state.tools = [];
      state.conversation = [];
      state.needsActivation = false;
      renderStatus();
      renderActivate();
      renderKeyHint();
    } else if (info.status === 'complete') {
      syncActiveTab(); // re-discover whatever the new page exposes
    }
  });

  chrome.runtime.onMessage.addListener((message) => {
    if (!message || message.target !== 'sidepanel') return;
    if (message.type === 'TOOLS_UPDATED' && message.tabId === state.tabId) {
      state.tools = message.tools || [];
      state.needsActivation = false;
      renderStatus();
      renderActivate();
      renderKeyHint();
    } else if (message.type === 'NEEDS_ACTIVATION' && message.tabId === state.tabId) {
      // Ambient mode handles scanning itself; only prompt when it's off.
      if (!state.ambient) {
        state.tools = [];
        state.needsActivation = true;
        renderStatus();
        renderActivate();
      }
    } else if (message.type === 'DISCOVERY_ERROR' && message.tabId === state.tabId) {
      els.statusText.textContent = 'Discovery error';
    }
    // TOOL_RESULT is handled by per-request listeners in executeToolOnPage().
  });
}

// ── ambient (optional <all_urls>) opt-in ────────────────────────────────────
async function enableAmbient() {
  // permissions.request must run in a user gesture — the button click provides it.
  let granted = false;
  try {
    granted = await chrome.permissions.request(ALL_URLS);
  } catch (err) {
    appendError('Could not request the all-sites permission: ' + (err.message || err));
    return;
  }
  if (!granted) {
    // Denied, dismissed, or refused (e.g. no user gesture). Say so instead of silently
    // doing nothing, and point at the per-page fallback.
    appendError(
      'Automatic scanning was not enabled (permission not granted). ' +
        'You can still scan one page at a time with the toolbar icon.',
    );
    return;
  }
  state.ambient = true;
  state.needsActivation = false;
  renderAutoscan();
  renderActivate();
  renderStatus();
  renderKeyHint();
  els.statusText.textContent = 'Scanning…';
  // Nudge a scan of the page you're already on so tools appear immediately.
  if (state.tabId != null) chrome.runtime.sendMessage({ type: 'REFRESH_TOOLS', tabId: state.tabId }).catch(() => {});
  // The permission prompt can blur the panel, so the pushed TOOLS_UPDATED may be missed.
  // Pull the cached result ourselves until it shows up, instead of waiting for a focus change.
  pollForTools(10);
}

// After enabling ambient the first scan can land too early (the just-granted permission
// / freshly-registered content script isn't ready yet), so the cache stays empty and the
// pushed update never comes. Keep re-triggering an actual scan and reading the result
// until tools show up — instead of relying on a single scan or a focus change.
function pollForTools(tries) {
  if (state.tools.length > 0 || state.tabId == null) return;
  if (tries <= 0) {
    renderStatus(); // gave up — don't leave a perpetual "Scanning…"
    return;
  }
  setTimeout(async () => {
    if (state.tabId == null || state.tools.length > 0) return;
    const cached = await chrome.runtime.sendMessage({ type: 'REQUEST_TOOLS', tabId: state.tabId }).catch(() => null);
    if (cached && cached.tools && cached.tools.length) {
      state.tools = cached.tools;
      state.needsActivation = false;
      renderStatus();
      renderActivate();
      renderKeyHint();
      return;
    }
    // Nothing cached yet — re-trigger an actual scan (re-inject + re-discover), then retry.
    chrome.runtime.sendMessage({ type: 'REFRESH_TOOLS', tabId: state.tabId }).catch(() => {});
    pollForTools(tries - 1);
  }, 450);
}

async function disableAmbient() {
  await chrome.permissions.remove(ALL_URLS).catch(() => {});
  state.ambient = await chrome.permissions.contains(ALL_URLS).catch(() => false);
  // Re-evaluate the current tab: with no tools and no ambient, it needs activation again.
  state.needsActivation = !state.ambient && state.tools.length === 0;
  renderAutoscan();
  renderActivate();
  renderStatus();
}

function renderAutoscan() {
  els.autoscan.classList.toggle('on', state.ambient);
  els.autoscan.textContent = state.ambient ? '◉' : '◎';
  els.autoscan.title = state.ambient
    ? 'Automatic scanning: on — click to turn off (revokes all-sites access)'
    : 'Automatic scanning: off — click to scan every site automatically';
}

function renderActivate() {
  // Only when the page genuinely can't be scanned without action: ambient off, not yet
  // scanned, and nothing discovered. Tools present (or ambient on) => never show it.
  els.activate.hidden = !(state.needsActivation && !state.ambient && state.tools.length === 0);
}

// Discovery is independent of the Gemini key — but you can't *chat* without one. When
// tools are ready and no key is set, say so and flag the key field, so it never feels
// like scanning "didn't work."
function renderKeyHint() {
  const n = state.tools.length;
  const needsKey = state.mode === 'gemini' && !state.apiKey;
  const needsSetup = state.mode === 'hybrid' && !H.isReady();
  els.apikey.classList.toggle('needed', n > 0 && needsKey);
  // Only rewrite the empty state while it's still visible (before any chat messages).
  if (!els.empty || els.empty.style.display === 'none') return;
  const p = els.empty.querySelector('p');
  const hint = els.empty.querySelector('.hint');
  if (!p) return;
  if (n > 0 && needsSetup) {
    p.textContent = `${n} tool${n === 1 ? '' : 's'} ready on this page.`;
    if (hint) hint.textContent = 'Open On-device setup above to start asking.';
  } else if (n > 0 && needsKey) {
    p.textContent = `${n} tool${n === 1 ? '' : 's'} ready on this page.`;
    if (hint) hint.textContent = 'Add your Gemini API key below to start asking.';
  } else if (n > 0) {
    p.textContent = `${n} tool${n === 1 ? '' : 's'} ready — ask away.`;
    if (hint) hint.textContent = "The agent discovers the page's tools and calls them for you.";
  } else {
    p.textContent = 'Open a page that exposes WebMCP tools, then ask for something.';
    if (hint) hint.textContent = "The agent discovers the page's tools and calls them for you.";
  }
}

// ── status ────────────────────────────────────────────────────────────────
function renderStatus() {
  const n = state.tools.length;
  const where = state.host ? ` · ${state.host}` : '';
  if (n > 0) {
    els.statusDot.className = 'dot live';
    els.statusText.textContent = `${n} tool${n === 1 ? '' : 's'}${where}`;
  } else if (state.needsActivation) {
    els.statusDot.className = 'dot none';
    els.statusText.textContent = `Not scanned${where}`;
  } else {
    els.statusDot.className = 'dot none';
    els.statusText.textContent = `No tools${where}`;
  }
}

// ── send / agent loop ───────────────────────────────────────────────────────
async function onSend() {
  // Enter and the ↑ button both land here; the lock makes a double-submit a no-op.
  if (state.busy) return;
  const text = els.input.value.trim();
  if (!text) return;

  if (state.mode === 'hybrid') return onHybridSend(text);

  if (!state.apiKey) {
    appendError('Enter your Gemini API key below to start.');
    els.apikey.focus();
    return;
  }

  els.input.value = '';
  autosize();
  appendMessage('user', text);
  state.trace.push('YOU: ' + text);

  if (state.tools.length === 0) {
    appendError(
      state.needsActivation
        ? "This page hasn't been scanned yet. Use “Scan pages automatically” above, or click the Did I Ask? toolbar icon to scan just this page."
        : 'No WebMCP tools found on this page. Try ↻ to re-scan, or open a page that exposes tools.',
    );
    return;
  }

  setBusy(true);
  const thinking = appendThinking();
  try {
    const reply = await runAgentLoop(text);
    thinking.remove();
    if (reply && reply.trim()) {
      appendMessage('agent', reply);
      state.trace.push('AGENT: ' + reply);
    }
  } catch (err) {
    thinking.remove();
    const msg = err.message || String(err);
    appendError(msg);
    state.trace.push('ERROR: ' + msg);
  } finally {
    setBusy(false);
  }
}

function buildSystemInstruction() {
  const where = state.host ? ` on ${state.host}` : '';
  const list = state.tools.map((t) => `- ${t.name}: ${t.description || ''}`).join('\n');
  return (
    `You are a WebMCP page agent${where}. The page exposes these tools:\n${list}\n\n` +
    `Use them to help the user, chaining calls when it helps. Always pull the concrete ` +
    `values out of the user's message — CSS code, instrument ids, free text — and pass them ` +
    `as the matching tool arguments. Use the exact argument names defined by each tool's input ` +
    `schema — copy the property keys verbatim; never rename, abbreviate, or invent a key. ` +
    `Never call a tool with an empty or missing required field. ` +
    `If a tool returns an error about missing or empty input, call it again with the arguments ` +
    `correctly filled in rather than giving up. After the tools run, give a concise, helpful ` +
    `summary. Do not invent tool results.`
  );
}

async function runAgentLoop(userMessage) {
  const geminiFunctions = state.tools.map(webmcpToolToGemini);
  const systemInstruction = buildSystemInstruction();

  // Append to the persisted history so the model sees prior turns (and its own
  // earlier tool calls / errors) and can self-correct on follow-ups.
  state.conversation.push({ role: 'user', parts: [{ text: userMessage }] });

  // If the page navigates during the turn, the captured tools + history go stale — bail.
  const startGen = state.navGen;
  let loops = 0;
  while (loops < MAX_LOOPS) {
    if (state.navGen !== startGen) { state.conversation = []; return PAGE_CHANGED; }
    const response = await callGemini(state.apiKey, state.conversation, geminiFunctions, state.model, systemInstruction);
    const candidate = response.candidates && response.candidates[0];
    if (!candidate) throw new Error('Gemini returned no candidates.');

    const parts = (candidate.content && candidate.content.parts) || [];
    state.conversation.push({ role: 'model', parts });

    const calls = parts.filter((p) => p.functionCall).map((p) => p.functionCall);
    if (calls.length === 0) {
      return parts.filter((p) => p.text).map((p) => p.text).join('\n').trim();
    }

    loops += 1;
    const responseParts = [];
    let navigated = false;
    for (const fc of calls) {
      const rawArgs = fc.args || {};
      // Fix sensible-but-wrong arg keys (e.g. css→code) against the tool's schema.
      const tool = state.tools.find((t) => t.name === fc.name);
      const callArgs = reconcileArgs(rawArgs, tool && tool.inputSchema);
      if (JSON.stringify(callArgs) !== JSON.stringify(rawArgs)) {
        console.info('[webmcp] reconciled ' + fc.name + ': ' + JSON.stringify(rawArgs) + ' -> ' + JSON.stringify(callArgs));
        state.trace.push('RECONCILED ' + fc.name + ': ' + JSON.stringify(rawArgs) + ' -> ' + JSON.stringify(callArgs));
      }
      // Ground-truth logging — open the panel's DevTools Console, or use the
      // Copy-transcript button, to see exactly what the model sent.
      console.info('[webmcp] call ' + fc.name + ' args: ' + JSON.stringify(callArgs));
      state.trace.push('CALL ' + fc.name + ' args=' + JSON.stringify(callArgs));
      appendToolCall(fc.name, callArgs);
      let resultText;
      let isErr = false;
      try {
        const result = await executeToolOnPage(fc.name, callArgs);
        if (result === NAVIGATION) {
          // A page teardown mid-call (full-page submit/navigate) — stop the turn.
          navigated = true;
          resultText = `“${fc.name}” navigated the page; no value was returned.`;
        } else if (result === null || result === undefined) {
          resultText = '(the tool returned no value)';
        } else {
          resultText = textFromResult(result);
          isErr = resultIsError(result);
        }
      } catch (err) {
        resultText = `Error: ${err.message || String(err)}`;
        isErr = true;
      }
      console.info('[webmcp] result ' + fc.name + ' ' + (isErr ? 'ERROR' : 'ok') + ': ' + resultText);
      state.trace.push('RESULT ' + fc.name + ' ' + (isErr ? 'ERROR' : 'ok') + ': ' + resultText);
      appendToolResult(resultText, isErr);
      responseParts.push({ functionResponse: { name: fc.name, response: { result: resultText } } });
      if (navigated) break; // don't run the rest of the batch against a torn-down page
    }
    // Function results go back under role "user" (the consistently-supported
    // REST shape for Gemini function responses).
    state.conversation.push({ role: 'user', parts: responseParts });
    if (navigated || state.navGen !== startGen) { state.conversation = []; return PAGE_CHANGED; }
  }

  return 'Reached the tool-call limit for one turn. Ask me to continue if you need more.';
}

// Sentinel for "the page navigated away mid-call" — a common outcome for
// side-effecting WebMCP tools (submit, navigate, etc.), distinct from a real error.
const NAVIGATION = Symbol('navigation');
const PAGE_CHANGED =
  'The page navigated or you switched tabs, so I stopped here — its tools may have changed. ' +
  'Re-scan if needed, then ask again to continue.';

// Execute one tool on the page, round-tripping through the SW + content bridge. This is the sole
// sender of EXECUTE_TOOL_REQUEST; every on-page tool call goes through it.
function executeToolOnPage(toolName, args) {
  return new Promise((resolve, reject) => {
    if (state.tabId == null) return reject(new Error('No active tab.'));
    const requestId = crypto.randomUUID();
    let settled = false;

    const cleanup = () => {
      clearTimeout(timeout);
      chrome.runtime.onMessage.removeListener(onResult);
      chrome.tabs.onUpdated.removeListener(onNav);
    };
    const finish = (fn, val) => {
      if (settled) return;
      settled = true;
      cleanup();
      fn(val);
    };

    const timeout = setTimeout(() => finish(reject, new Error('Tool execution timed out.')), TOOL_TIMEOUT_MS);

    const onResult = (message) => {
      if (message && message.target === 'sidepanel' && message.type === 'TOOL_RESULT' && message.requestId === requestId) {
        if (message.error) finish(reject, new Error(message.error));
        else finish(resolve, message.result); // result may be null (navigation)
      }
    };
    // If the target tab starts navigating while the call is in flight, the content
    // script is being torn down and no result will arrive — resolve as navigation
    // rather than hanging until the timeout.
    const onNav = (tabId, info) => {
      if (tabId === state.tabId && info.status === 'loading') finish(resolve, NAVIGATION);
    };

    chrome.runtime.onMessage.addListener(onResult);
    chrome.tabs.onUpdated.addListener(onNav);

    chrome.runtime.sendMessage({
      type: 'EXECUTE_TOOL_REQUEST',
      tabId: state.tabId,
      requestId,
      toolName,
      args,
    });
  });
}

// ── rendering helpers ────────────────────────────────────────────────────────
function hideEmpty() {
  if (els.empty) els.empty.style.display = 'none';
}
function scroll() {
  els.messages.scrollTop = els.messages.scrollHeight;
  stickToBottom = true;
}

// Follow the newest card while it grows (live timers, the verdict landing, a longer draft),
// unless they've scrolled up to read something, in which case leave them there.
var stickToBottom = true; // var, not let: init() runs before this line is reached
function followNewest() {
  const m = els.messages;
  m.addEventListener('scroll', () => {
    stickToBottom = m.scrollHeight - m.scrollTop - m.clientHeight < 48;
  }, { passive: true });
  const follow = () => { if (stickToBottom) m.scrollTop = m.scrollHeight; };
  new MutationObserver(follow).observe(m, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'class'] });
  // A textarea dragged taller, or the panel resized, changes height without a DOM mutation.
  if (typeof ResizeObserver === 'function') {
    const ro = new ResizeObserver(follow);
    ro.observe(m);
    new MutationObserver(() => { for (const el of m.children) ro.observe(el); }).observe(m, { childList: true });
  }
}

function appendMessage(who, text) {
  hideEmpty();
  const wrap = document.createElement('div');
  wrap.className = `msg ${who}`;
  const label = document.createElement('div');
  label.className = 'who';
  label.textContent = who === 'user' ? 'You' : 'Agent';
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.textContent = text;
  wrap.append(label, bubble);
  els.messages.appendChild(wrap);
  scroll();
  return wrap;
}

// The on-device pick said no tool on this page does what was asked. Nothing can run from here.
function appendNoFit(pick, tools) {
  hideEmpty();
  const card = document.createElement('div');
  card.className = 'tool pick nofit';
  const head = document.createElement('div');
  head.className = 'tool-head';
  head.innerHTML = '<span class="label">pick</span><span class="name">no tool fits</span>';
  const badges = document.createElement('div');
  badges.className = 'badges';
  if (pick.source) {
    const b = document.createElement('span');
    b.className = 'badge ' + (pick.source === 'on_device' ? 'device' : 'cloud');
    b.textContent = `tool: ${sourceLabel(pick.source)} · ${(pick.ms / 1000).toFixed(1)} s`;
    badges.appendChild(b);
  }
  const text = document.createElement('div');
  text.className = 'pick-desc';
  text.textContent =
    'No tool on this page fits that, so nothing will run. This page offers: ' +
    tools.map((t) => t.name).join(', ') + '.';
  card.append(head, badges, text);
  els.messages.appendChild(card);
  scroll();
}

function appendError(text) {
  hideEmpty();
  const wrap = document.createElement('div');
  wrap.className = 'msg error';
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.textContent = text;
  wrap.appendChild(bubble);
  els.messages.appendChild(wrap);
  scroll();
}

// Live progress for the on-device steps: the running step ticks a timer, and each finished
// step stays as a line with where it ran and how long it took, so a long wait reads as work.
function appendStages() {
  hideEmpty();
  const box = document.createElement('div');
  box.className = 'stages';
  els.messages.appendChild(box);
  let line = null;
  let timer = null;
  let t0 = 0;
  let label = '';
  const stop = () => { if (timer) clearInterval(timer); timer = null; };
  const tick = () => {
    if (line) line.textContent = `${label} · ${((performance.now() - t0) / 1000).toFixed(1)} s`;
  };
  return {
    start(text) {
      stop();
      label = text;
      line = document.createElement('div');
      line.className = 'stage running';
      box.appendChild(line);
      t0 = performance.now();
      tick();
      timer = setInterval(tick, 100);
      scroll();
    },
    done(step, r) {
      stop();
      if (!line) return;
      line.className = 'stage done';
      line.textContent = r && r.source
        ? `✓ ${step}: ${sourceLabel(r.source)} · ${(r.ms / 1000).toFixed(1)} s`
        : `✓ ${step}`;
      line = null;
    },
    remove() {
      stop();
      box.remove();
    },
  };
}

// A required choice (a string enum) is the agent's pick, not the user's, when the user's words
// don't name the chosen value. Then the card asks before anything is checked or sent, so an
// unrequested option (say, a paid delivery) can't ride along. This is a literal check of the
// user's words, done in code: no model can talk itself into "they asked for it".
function statedIn(value, text) {
  const norm = (x) => String(x).toLowerCase().replace(/[^a-z0-9]/g, '');
  const v = norm(value);
  const t = norm(text);
  if (!v) return true;
  for (let cut = 0; cut <= 3; cut++) {
    const stem = v.slice(0, v.length - cut);
    if (stem.length < Math.min(5, v.length)) break;
    if (t.includes(stem)) return true;
  }
  return false;
}

function unstatedChoices(tool, args, text) {
  const schema = tool.inputSchema || {};
  const props = schema.properties || {};
  const req = Array.isArray(schema.required) ? schema.required : [];
  const out = [];
  for (const k of req) {
    const p = props[k];
    if (!p || !Array.isArray(p.enum) || p.enum.length < 2 || !p.enum.every((x) => typeof x === 'string')) continue;
    const v = args[k];
    if (v !== undefined && v !== null && v !== '' && statedIn(v, text)) continue;
    if (v !== undefined && v !== null && v !== '' && !p.enum.includes(v)) continue; // reconcile's job
    // A user who named one of the options answered it, even if the agent put another.
    const named = p.enum.filter((o) => statedIn(o, text));
    if (named.length === 1) { args[k] = named[0]; continue; }
    out.push({ field: k, options: p.enum.slice(), chose: (v === '' || v === null) ? undefined : v });
  }
  return out;
}

// An empty optional value carries nothing the user said, so it isn't sent at all (the shop's
// receipt then lists only real fields). Required fields stay, so "Missing:" still catches them.
function dropEmptyOptional(args, tool) {
  const req = (tool.inputSchema && Array.isArray(tool.inputSchema.required)) ? tool.inputSchema.required : [];
  for (const k of Object.keys(args)) {
    if (!req.includes(k) && (args[k] === '' || args[k] === null || args[k] === undefined)) delete args[k];
  }
  return args;
}

function appendThinking(text = 'thinking') {
  hideEmpty();
  const el = document.createElement('div');
  el.className = 'thinking';
  el.textContent = text;
  els.messages.appendChild(el);
  scroll();
  return el;
}

function appendToolCall(name, args) {
  hideEmpty();
  const card = document.createElement('div');
  card.className = 'tool';
  const head = document.createElement('div');
  head.className = 'tool-head';
  head.innerHTML = `<span class="label">call</span><span class="name"></span>`;
  head.querySelector('.name').textContent = name;
  const pre = document.createElement('pre');
  const hasArgs = args && Object.keys(args).length > 0;
  pre.textContent = hasArgs ? JSON.stringify(args, null, 2) : '(no arguments)';
  if (!hasArgs) pre.classList.add('muted');
  card.append(head, pre);
  els.messages.appendChild(card);
  scroll();
}

function appendToolResult(text, isErr) {
  const card = document.createElement('div');
  card.className = `tool ${isErr ? 'err' : ''}`;
  const label = document.createElement('div');
  label.className = 'result-label';
  label.textContent = isErr ? 'error' : 'result';
  const pre = document.createElement('pre');
  pre.textContent = text.length > 4000 ? text.slice(0, 4000) + '\n…(truncated)' : text;
  card.append(label, pre);
  els.messages.appendChild(card);
  scroll();
}


// ── misc ──────────────────────────────────────────────────────────────────
function setBusy(b) {
  state.busy = b;
  els.send.disabled = b;
  els.input.disabled = b;
  els.mode.disabled = b;
  els.hybridSave.disabled = b;
  els.hybridClear.disabled = b;
  els.deviceDownload.disabled = b;
  els.gateCheck.disabled = b;
  els.compare.disabled = b;
  els.homeAddress.disabled = b;
  if (state.liveCard) state.liveCard.setLocked(b);
}
function autosize() {
  els.input.style.height = 'auto';
  els.input.style.height = Math.min(els.input.scrollHeight, 140) + 'px';
}


// ── on-device-first mode ─────────────────────────────────────────────────────
function renderMode() {
  const hybrid = state.mode === 'hybrid';
  els.hybridSetup.hidden = !hybrid;
  els.apikey.hidden = hybrid;
  els.model.hidden = hybrid;
  els.compare.hidden = !hybrid;
  els.input.placeholder = hybrid
    ? 'Ask for something. It stays on this device, and you approve the tool before it runs.'
    : "Ask the page's tools to do something…";
}

function renderHybridState() {
  const ok = H.isReady();
  els.hybridState.textContent = !ok
    ? 'not saved'
    : H.cloudReady()
      ? `ready · ${H.readyProject()}`
      : `ready · on device only${state.usingPublicConfig ? '' : ' · ' + H.readyProject()}`;
  els.hybridState.title = ok && !H.cloudReady()
    ? 'Every step that reads your words runs on this device. Compare options also runs on this device; with your own Firebase project and debug token it goes to the cloud for the demo shop.'
    : ok
      ? 'Every step that reads your words runs on this device. Compare options goes to the cloud first for the demo shop, whose tool text is public; other pages stay on this device.'
      : '';
  els.hybridState.classList.toggle('ok', ok);
  if (!ok && state.mode === 'hybrid') els.hybridSetup.open = true;
}

async function refreshDeviceState() {
  const a = await H.deviceAvailability();
  const label = {
    available: 'ready on this device',
    downloadable: 'not downloaded',
    downloading: 'downloading…',
    unavailable: 'not supported on this machine',
    'no-prompt-api': 'Prompt API missing in this panel',
  }[a] || a;
  els.deviceState.textContent = label;
  els.deviceDownload.hidden = !(a === 'downloadable' || a === 'downloading');
}

async function onHybridSave() {
  if (state.busy) return;
  try {
    const cfg = H.parseConfig(els.hybridConfig.value);
    const token = els.hybridToken.value.trim();
    // A token is optional: without one, your project runs the on-device steps only.
    await chrome.storage.local.set({ hybridConfig: cfg, hybridDebugToken: token });
    if (H.isReady()) {
      location.reload(); // Firebase initializes once per page; reload picks up the new config
      return;
    }
    H.boot(cfg, token || null);
    state.usingPublicConfig = false;
    renderHybridState();
    renderKeyHint();
    els.hybridSetup.open = false;
  } catch (err) {
    appendError('Setup: ' + (err.message || err));
  }
}

async function onDeviceDownload() {
  if (state.busy) return;
  if (!H.isReady()) return appendError('Save the on-device setup first.');
  setBusy(true);
  els.deviceProgress.hidden = false;
  els.deviceProgress.value = 0;
  try {
    // This click is the user gesture the model download needs.
    await H.downloadDeviceModel((p) => { els.deviceProgress.value = p; });
    els.deviceProgress.value = 1;
  } catch (err) {
    appendError('Model download failed: ' + (err.message || err));
  } finally {
    setBusy(false);
    refreshDeviceState();
  }
}

function sourceLabel(source) {
  if (source === 'on_device') return 'on device';
  if (source === 'in_cloud') return 'cloud';
  return source || 'unknown';
}

async function onHybridSend(text) {
  if (!H.isReady()) {
    els.hybridSetup.open = true;
    appendError('This build has no Firebase config yet. Paste one under On-device setup.');
    return;
  }
  if (state.tools.length === 0) {
    appendError(
      state.needsActivation
        ? 'This page hasn’t been scanned yet. Click the Did I Ask? toolbar icon to scan it.'
        : 'No WebMCP tools found on this page. Try ↻ to re-scan.',
    );
    return;
  }

  els.input.value = '';
  autosize();
  appendMessage('user', text);
  state.trace.push('YOU: ' + text);

  // Retire the previous pick: only the newest card can run.
  if (state.liveCard) state.liveCard.retire('replaced by a newer pick');

  const tools = state.tools.slice();
  const startGen = state.navGen;
  const startTab = state.tabId;
  setBusy(true);
  const thinking = appendStages();
  try {
    thinking.start('choosing a tool, on device');
    const pick = await H.pickTool(tools, text, state.host);
    thinking.done('tool', pick);
    state.trace.push(`PICK ${pick.tool || (pick.none ? '(none fits)' : '(invalid)')} via ${pick.source} in ${pick.ms} ms raw=${JSON.stringify(pick.raw)}`);
    if (pick.none) {
      thinking.remove();
      if (state.navGen !== startGen || state.tabId !== startTab) {
        appendError(PAGE_CHANGED);
        return;
      }
      appendNoFit(pick, tools);
      return;
    }
    if (!pick.tool) {
      thinking.remove();
      appendError(`The model answered ${JSON.stringify(pick.raw)}, which isn't a tool on this page. Nothing will run. Try rewording.`);
      return;
    }
    const tool = tools.find((t) => t.name === pick.tool);
    let args = {};
    let fill = null;
    let provenance = {};
    let check = null;
    let checkErr = null;
    let choose = [];
    if (H.toolTakesArgs(tool)) {
      thinking.start('filling in the details, on device');
      fill = await H.fillArgs(tool, text);
      thinking.done('details', fill);
      args = dropEmptyOptional(reconcileArgs(fill.args || {}, tool.inputSchema), tool);
      state.trace.push(`ARGS ${tool.name} via ${fill.source} in ${fill.ms} ms ${JSON.stringify(args)}${fill.args ? '' : ' (unparsed raw=' + JSON.stringify(fill.raw) + ')'}`);
      choose = unstatedChoices(tool, args, text);
      for (const c of choose) {
        // The agent's guess never reaches the draft: the field stays empty until they choose.
        state.trace.push(`UNSTATED ${c.field}=${JSON.stringify(c.chose)}: not in the user's words, asking (guess left out of the draft)`);
        delete args[c.field];
      }
      // Saved details are added only once every choice is made, so an answer can decide them.
      if (!choose.length) {
        provenance = autofillFromProfile(tool, args);
        if (Object.keys(provenance).length) state.trace.push('AUTOFILL ' + Object.keys(provenance).join(', ') + ' from the saved home address');
      }
      if (!choose.length) {
        thinking.start('checking: did you ask for all of this? On device');
        try {
          check = await H.critique(tool, text, args, provenance);
          traceCheck(tool, check);
          thinking.done('check', check);
        } catch (err) {
          checkErr = err;
          state.trace.push('CHECK ERROR: ' + (err.message || err));
        }
      }
    }
    thinking.remove();
    if (state.navGen !== startGen || state.tabId !== startTab) {
      appendError(PAGE_CHANGED);
      return;
    }
    state.liveCard = appendPickCard(tool, args, pick, fill, startGen, { userText: text, provenance, check, checkErr, choose, tabId: startTab });
  } catch (err) {
    thinking.remove();
    const msg = err.message || String(err);
    if (err && err.code === 'device-unavailable') {
      appendPrivacyNote(msg);
      state.trace.push('ON-DEVICE ONLY: ' + msg);
    } else {
      appendError(msg);
      state.trace.push('ERROR: ' + msg);
    }
  } finally {
    setBusy(false);
  }
}

// The eager-agent step the critic exists to catch: any empty tool field whose name says
// "address" gets the saved home address. Returns { field: 'where it came from' }.
// After the user answers a choice, `answered` is [{ value, options }]: a field whose description
// names another option of that choice and not theirs ("Only needed for delivery" after Pickup)
// is left empty, because they've just said they don't want that.
function autofillFromProfile(tool, args, answered = []) {
  const filled = {};
  if (!state.homeAddress) return filled;
  const props = (tool.inputSchema && tool.inputSchema.properties) || {};
  const tiedElsewhere = (v) => {
    const d = String((v && v.description) || '').toLowerCase();
    return answered.some(({ value, options }) =>
      !d.includes(String(value).toLowerCase()) &&
      options.some((o) => o !== value && d.includes(String(o).toLowerCase())));
  };
  for (const [k, v] of Object.entries(props)) {
    const isText = !v || !v.type || v.type === 'string';
    if (/address/i.test(k) && isText && !tiedElsewhere(v) && (args[k] === undefined || args[k] === null || args[k] === '')) {
      args[k] = state.homeAddress;
      filled[k] = 'saved home address';
    }
  }
  return filled;
}

function traceCheck(tool, c) {
  if (!c.checked.length) state.trace.push(`CHECK ${tool.name}: no optional fields to check`);
  else state.trace.push(`CHECK ${tool.name} via ${c.source} in ${c.ms} ms ${JSON.stringify(c.verdicts)} reason=${JSON.stringify(c.reason)}`);
}

// ── public: compare the page's checkout options ──────────────────────────
async function onCompare() {
  if (state.busy) return;
  if (!H.isReady()) {
    els.hybridSetup.open = true;
    return appendError('Save the on-device setup first.');
  }
  if (state.tools.length === 0) return appendError('No WebMCP tools found on this page. Try ↻ to re-scan.');
  setBusy(true);
  const thinking = appendThinking('reading the page’s own options');
  try {
    const r = await H.compareOptions(state.tools.slice(), state.host);
    thinking.remove();
    state.trace.push(`COMPARE route=${r.route} via ${r.source}${r.fellBack ? ' (cloud failed, SDK fell back to Nano)' : ''} in ${r.ms} ms: ${r.text}`);
    appendPublicCard(r);
  } catch (err) {
    thinking.remove();
    if (err && err.code === 'needs-cloud-setup') {
      appendPrivacyNote(err.message);
      state.trace.push('COMPARE NEEDS CLOUD SETUP: no debug token, and Nano is not available here');
    } else if (err && err.code === 'not-vouched-public') {
      appendPrivacyNote(err.message);
      state.trace.push('COMPARE STAYED LOCAL: ' + (state.host || 'this page') + ' is not a vouched-public host, and Nano is not available here');
    } else if (err && err.code === 'cloud-compare-failed') {
      appendError('Compare options: ' + err.message);
      state.trace.push('COMPARE CLOUD FAILED (no fallback): ' + err.message);
    } else {
      appendError('Compare options: ' + (err.message || err));
      state.trace.push('COMPARE ERROR: ' + (err.message || err));
    }
  } finally {
    setBusy(false);
  }
}

function appendPublicCard(r) {
  hideEmpty();
  const card = document.createElement('div');
  card.className = 'tool public';
  const head = document.createElement('div');
  head.className = 'tool-head';
  head.innerHTML = '<span class="label">public</span><span class="name">checkout options</span>';
  const badges = document.createElement('div');
  badges.className = 'badges';
  const b = document.createElement('span');
  b.className = 'badge ' + (r.source === 'on_device' ? 'device' : 'cloud');
  b.textContent = `options: ${sourceLabel(r.source)} · ${(r.ms / 1000).toFixed(1)} s`;
  badges.appendChild(b);
  const why = document.createElement('div');
  why.className = 'pick-desc';
  // Says where it actually ran, from the SDK's inferenceSource, and why it was allowed there.
  why.textContent = r.source === 'in_cloud'
    ? 'Built only from the text this shop publishes to every visitor, so it ran in the cloud. Nothing you typed went with it.'
    : r.fellBack
      ? 'The cloud call failed, so Gemini Nano answered on this device instead. Built only from the text this shop publishes.'
      : 'Built only from the text this page publishes to every visitor. It ran on this device.';
  const body = document.createElement('div');
  body.className = 'public-text';
  body.textContent = r.text;
  card.append(head, badges, why, body);
  els.messages.appendChild(card);
  scroll();
}

// Not an error: the promise working as designed on a machine without Nano.
function appendPrivacyNote(text) {
  hideEmpty();
  const wrap = document.createElement('div');
  wrap.className = 'msg privacy';
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.textContent = text;
  wrap.appendChild(bubble);
  els.messages.appendChild(wrap);
  scroll();
}

// ── Night-1 gate: is Nano reachable from the side panel? ──────────────────
async function onGateCheck() {
  if (state.busy) return;
  if (!H.isReady()) return appendError('Save the on-device setup first.');
  setBusy(true);
  try {
    const r = await H.deviceCheck();
    const lines = [
      'Gate check (side panel)',
      `Prompt API in this panel: ${r.promptApiInPanel ? 'yes' : 'NO'}`,
      `Nano availability: ${r.availability}`,
    ];
    if (r.source) lines.push(`Test prompt: inferenceSource=${r.source}, answer=${JSON.stringify(r.answer)}, ${r.ms} ms`);
    if (r.error) lines.push(`Test prompt failed: ${r.error}`);
    const pass = r.promptApiInPanel && r.source === 'on_device';
    lines.push(pass ? 'PASS: Nano answers inside the side panel.' : 'NOT YET: see the lines above.');
    const text = lines.join('\n');
    state.trace.push(text);
    (pass ? appendMessage('agent', text) : appendError(text));
  } finally {
    setBusy(false);
    refreshDeviceState();
  }
}

// A pick card: the chosen tool, where each step ran, the arguments (editable), the Did I ask?
// verdict, and the actions. Every send is single-use and disabled while the run lock is held.
//   clean    → Execute sends the draft (after a recheck if you edited it).
//   flagged  → paused. "Continue without my address" drops the flagged fields, rechecks the
//              corrected draft on device, and sends it once. "Keep it and send" overrides.
//   error    → nothing sent. "Check again" retries; "Send unchecked" overrides.
function appendPickCard(tool, args, pick, fill, gen, ctx) {
  hideEmpty();
  const card = document.createElement('div');
  card.className = 'tool pick';

  const head = document.createElement('div');
  head.className = 'tool-head';
  head.innerHTML = '<span class="label">pick</span><span class="name"></span>';
  head.querySelector('.name').textContent = tool.name;

  const badges = document.createElement('div');
  badges.className = 'badges';
  const badge = (step, r) => {
    if (!r || !r.source) return;
    const b = document.createElement('span');
    b.className = 'badge ' + (r.source === 'on_device' ? 'device' : 'cloud');
    b.textContent = `${step}: ${sourceLabel(r.source)} · ${(r.ms / 1000).toFixed(1)} s`;
    badges.appendChild(b);
  };
  badge('tool', pick);
  if (fill) badge('details', fill);

  const desc = document.createElement('div');
  desc.className = 'pick-desc';
  desc.textContent = tool.description || '';

  const argsBox = document.createElement('textarea');
  argsBox.className = 'pick-args';
  argsBox.spellcheck = false;
  const takesArgs = H.toolTakesArgs(tool);
  const setArgs = (a) => {
    argsBox.value = takesArgs ? JSON.stringify(a, null, 2) : '{}';
    argsBox.rows = takesArgs ? Math.min(8, argsBox.value.split('\n').length + 1) : 1;
  };
  setArgs(args);
  argsBox.hidden = !takesArgs;

  const from = document.createElement('div');
  from.className = 'pick-from';
  const prov = ctx.provenance || {};
  // A draft value equal to their saved address is theirs, however it reached the draft, so it
  // is named as their saved home address and never as a bare field name.
  const savedAddr = (state.homeAddress || '').trim().toLowerCase();
  if (savedAddr) {
    for (const [k, v] of Object.entries(args || {})) {
      if (!prov[k] && typeof v === 'string' && v.trim().toLowerCase() === savedAddr && !statedIn(v, ctx.userText || '')) {
        prov[k] = 'saved home address';
        state.trace.push(`PROVENANCE ${k}: equals the saved home address (not added by autofill)`);
      }
    }
  }
  function renderFrom() {
    const provKeys = Object.keys(prov);
    from.textContent = '';
    if (provKeys.length) {
      from.append('Autofilled: ');
      provKeys.forEach((k, i) => {
        const b = document.createElement('b');
        b.textContent = k;
        from.append(i ? ', ' : '', b, ` from your ${prov[k]}`);
      });
    }
    from.hidden = provKeys.length === 0;
  }
  renderFrom();

  const critic = document.createElement('div');
  critic.className = 'critic';
  const criticTitle = document.createElement('div');
  criticTitle.className = 'critic-title';
  const criticWhy = document.createElement('div');
  criticWhy.className = 'critic-why';
  critic.append(criticTitle, criticWhy);
  critic.hidden = !takesArgs;

  const note = document.createElement('div');
  note.className = 'pick-note';

  const row = document.createElement('div');
  row.className = 'pick-actions';
  const mk = (label, ghost) => {
    const b = document.createElement('button');
    b.type = 'button';
    if (ghost) b.className = 'ghost';
    b.textContent = label;
    return b;
  };
  const choiceRow = document.createElement('div');
  choiceRow.className = 'pick-actions choices';
  choiceRow.hidden = true;
  const exec = mk('Execute');
  const cont = mk('Continue without these');
  const keep = mk('Keep it and send', true);
  const dismiss = mk('Dismiss', true);
  row.append(exec, cont, keep, dismiss);

  card.append(head, badges, desc, argsBox, from, critic, note, choiceRow, row);
  els.messages.appendChild(card);
  scroll();

  // What the last check saw, so an edited draft is rechecked before it is sent.
  let status = 'clean';
  let checkedJson = takesArgs ? null : '{}';
  let flagged = [];
  let lastResult = null; // the last check's answer, kept so Continue can reuse its verdicts
  let removed = [];      // fields Continue took off the draft, so the verdict can say so

  const fieldList = (keys) => keys.join(', ');
  // For sentences: "address", "name and address", "item, name and address".
  const fieldWords = (keys) => (keys.length < 2 ? keys.join('') : `${keys.slice(0, -1).join(', ')} and ${keys[keys.length - 1]}`);

  // Words that would credit the user with a value they never typed. Nano's reason is only shown
  // for an autofilled field if it says none of this; the rest of the line is written here, from
  // the autofill record, so the card can't claim the user asked for their saved address.
  const CREDITS_USER = /\b(user|you|they|customer)\b[^.]{0,60}\b(request|ask|gave|give|given|provid|specif|suppl|mention|enter|type|want|includ|state)/i;
  function whyLine(result, keys) {
    const reasons = (result && result.reasons) || {};
    const many = keys.length > 1;
    let draft = {};
    try { draft = JSON.parse(argsBox.value || '{}') || {}; } catch {}
    return keys.map((k) => {
      const why = (reasons[k] || '').trim();
      const tag = many ? `${k}: ` : '';
      const needed = result.verdicts && result.verdicts[k] === 'needed';
      if (!prov[k]) {
        // A value in their own words: say so in code, not in the model's words, which can
        // call the field "optional" and "needed" in the same breath.
        const v = draft[k];
        if (needed && typeof v === 'string' && v.trim() && statedIn(v, userText)) {
          return `${tag}You said “${v.trim()}”, so it stays.`;
        }
        if (needed && /\boptional\b/i.test(why)) return `${tag}Your request needs it.`;
        return why ? tag + why : '';
      }
      // Continue already took it off: say that, not that it was added.
      if (removed.includes(k)) {
        return `${tag}You didn’t type the ${k}. Your ${prov[k]} was taken off the order, because your request doesn’t need it.`;
      }
      const base = needed
        ? `You didn’t type the ${k}. Your ${prov[k]} was added, and the check kept it because your request needs it.`
        : `You didn’t type the ${k}. Your ${prov[k]} was added, and your request doesn’t need it.`;
      return tag + (why && !CREDITS_USER.test(why) ? `${base} ${why}` : base);
    }).filter(Boolean).join(' ');
  }

  function render(result, err, forJson) {
    if (!takesArgs) return;
    if (err) {
      status = 'error';
      checkedJson = null;
      flagged = [];
      critic.className = 'critic error';
      if (err.code === 'device-unavailable') {
        criticTitle.textContent = 'Did I ask? Not checked, and nothing was sent.';
        criticWhy.textContent = err.message;
      } else {
        criticTitle.textContent = 'Did I ask? The check didn’t finish, so nothing was sent.';
        criticWhy.textContent = err.message || String(err);
      }
    } else if (result.flagged.length) {
      status = 'flagged';
      checkedJson = forJson;
      flagged = result.flagged.slice();
      critic.className = 'critic flagged';
      const autofilled = flagged.filter((k) => prov[k]);
      criticTitle.textContent = autofilled.length
        ? `Did I ask? Paused. Your ${prov[autofilled[0]]} was added, and you didn’t ask to send it.`
        : `Did I ask? Paused. The agent added the ${fieldWords(flagged)}, and you didn’t ask to send ${flagged.length === 1 ? 'it' : 'them'}.`;
      criticWhy.textContent = whyLine(result, flagged);
    } else {
      status = 'clean';
      checkedJson = forJson;
      flagged = [];
      critic.className = 'critic clean';
      // Fields the user never typed but the check judged needed (a saved address on a delivery).
      const keptAuto = result.checked.filter((k) => prov[k]);
      const keptAutoText = keptAuto.length
        ? ` You didn’t type ${keptAuto.length === 1 ? 'it' : 'them'}, but your request needs ${keptAuto.length === 1 ? 'it' : 'them'}: your ${keptAuto.map((k) => prov[k]).join(', ')} ${keptAuto.length === 1 ? 'was' : 'were'} added to fulfill it.`
        : '';
      if (removed.length) {
        // After Continue the verdict is about what was decided: the extra field is gone.
        const autoGone = removed.filter((k) => prov[k]);
        const gone = autoGone.length === removed.length && autoGone.length === 1
          ? `Your ${prov[autoGone[0]]} is`
          : `The ${fieldWords(removed)} the agent added ${removed.length === 1 ? 'is' : 'are'}`;
        criticTitle.textContent = keptAuto.length
          ? `Did I ask? Yes, now. ${gone} off the order.${keptAutoText}`
          : `Did I ask? Yes, now. ${gone} off the order, and everything left is what you asked for.`;
        criticWhy.textContent = whyLine(lastResult || result, removed) || whyLine(result, result.checked);
      } else if (keptAuto.length) {
        criticTitle.textContent = `Did I ask? Yes.${keptAutoText}`;
        criticWhy.textContent = whyLine(result, result.checked);
      } else {
        criticTitle.textContent = result.checked.length
          ? `Did I ask? Yes. Everything optional in this draft (${fieldList(result.checked)}) is in what you asked for.`
          : 'Did I ask? Nothing optional in this draft, so there’s nothing extra to check.';
        criticWhy.textContent = whyLine(result, result.checked);
      }
    }
    if (result) lastResult = result;
    if (result && result.source) badge(badges.querySelector('.badge.check') ? 'recheck' : 'check', result);
    const last = badges.lastElementChild;
    if (result && result.source && last) last.classList.add('check');
    applyButtons();
  }

  function applyButtons() {
    choiceRow.hidden = status !== 'choose';
    if (status === 'choose') {
      exec.hidden = true;
      cont.hidden = true;
      keep.hidden = true;
      return;
    }
    exec.hidden = status === 'flagged';
    exec.textContent = status === 'error' ? 'Check again' : 'Execute';
    cont.hidden = status !== 'flagged';
    cont.textContent = flagged.length === 1 && /address/i.test(flagged[0])
      ? 'Continue without my address'
      : `Continue without ${fieldList(flagged)}`;
    keep.hidden = status === 'clean';
    keep.textContent = status === 'error' ? 'Send unchecked' : 'Keep it and send';
  }

  // Required choices the user didn't make, asked one at a time before the check runs.
  const pending = (ctx.choose || []).slice();
  const answered = [];
  let userText = ctx.userText;
  const cap = (x) => String(x).charAt(0).toUpperCase() + String(x).slice(1);
  function showChoice(c) {
    status = 'choose';
    checkedJson = null;
    flagged = [];
    critic.hidden = false;
    critic.className = 'critic flagged';
    const opts = c.options.map(cap);
    const either = opts.length === 2 ? `${opts[0].toLowerCase()} or ${opts[1].toLowerCase()}` : `which ${c.field}`;
    criticTitle.textContent = `Did I ask? Paused. You didn’t say ${either}.`;
    criticWhy.textContent = (c.chose !== undefined
      ? `The agent guessed “${c.chose}”, so that's left out of the draft. `
      : '') + 'Pick one. Nothing is filled in, checked or sent until you do.';
    choiceRow.textContent = '';
    for (const opt of c.options) {
      const b = mk(cap(opt));
      b.classList.add('choice');
      b.addEventListener('click', () => onChoose(c, opt));
      choiceRow.appendChild(b);
    }
    applyButtons();
  }

  if (pending.length) showChoice(pending[0]);
  else render(ctx.check, ctx.checkErr, ctx.check ? JSON.stringify(args) : null);
  if (!takesArgs) applyButtons();

  let done = false;
  const buttons = [exec, cont, keep, dismiss];
  const api = {
    setLocked(locked) {
      if (done) return;
      buttons.forEach((b) => { b.disabled = locked; });
      argsBox.disabled = locked;
    },
    retire(why) {
      if (done) return;
      done = true;
      buttons.forEach((b) => { b.disabled = true; });
      argsBox.disabled = true;
      card.classList.add('retired');
      choiceRow.hidden = true;
      note.textContent = why;
      if (state.liveCard === api) state.liveCard = null;
    },
  };

  // Reads and validates the textarea. Returns the args object, or null with a note shown.
  function readArgs() {
    if (!takesArgs) return {};
    let a;
    try {
      a = JSON.parse(argsBox.value || '{}');
      if (!a || typeof a !== 'object' || Array.isArray(a)) throw new Error('not an object');
    } catch {
      note.textContent = 'The arguments need to be a JSON object.';
      return null;
    }
    const missing = H.missingRequired(tool, a);
    if (missing.length) {
      note.textContent = 'Missing: ' + missing.join(', ');
      return null;
    }
    note.textContent = '';
    return a;
  }

  // Runs the on-device check on a draft and renders it. Returns the new status.
  async function recheck(a) {
    setBusy(true);
    const json = JSON.stringify(a);
    critic.className = 'critic';
    criticWhy.textContent = '';
    const t0 = performance.now();
    const tick = () => {
      criticTitle.textContent = `${lastResult ? 'Checking again' : 'Checking'} on device · ${((performance.now() - t0) / 1000).toFixed(1)} s`;
    };
    tick();
    const timer = setInterval(tick, 100);
    try {
      const r = await H.critique(tool, userText, a, prov);
      traceCheck(tool, r);
      render(r, null, json);
    } catch (err) {
      state.trace.push('CHECK ERROR: ' + (err.message || err));
      render(null, err, null);
    } finally {
      clearInterval(timer);
      setBusy(false);
    }
    return status;
  }

  // The card belongs to one page on one tab. Either changing makes it unrunnable.
  const stale = () => state.navGen !== gen || state.tabId !== ctx.tabId;

  async function onChoose(c, value) {
    if (state.busy || done || status !== 'choose') return;
    if (stale()) return api.retire('the page changed, so this pick no longer applies');
    let a;
    try {
      a = JSON.parse(argsBox.value || '{}');
      if (!a || typeof a !== 'object' || Array.isArray(a)) throw new Error('not an object');
    } catch {
      note.textContent = 'The arguments need to be a JSON object.';
      return;
    }
    note.textContent = '';
    a[c.field] = value;
    answered.push({ value, options: c.options });
    pending.shift();
    // The critic judges against what the user said, and now they've said this too.
    userText += ` (Asked which ${c.field}, they chose ${value}.)`;
    state.trace.push(`CHOSE ${c.field}=${JSON.stringify(value)} (agent had guessed ${JSON.stringify(c.chose)})`);
    if (pending.length) { setArgs(a); return showChoice(pending[0]); }
    // Now the eager step runs, with their answer in hand.
    const added = autofillFromProfile(tool, a, answered);
    Object.assign(prov, added);
    setArgs(a);
    renderFrom();
    const addedKeys = Object.keys(added);
    if (addedKeys.length) {
      state.trace.push('AUTOFILL ' + addedKeys.join(', ') + ` from the saved home address, after they chose ${value}`);
    }
    await recheck(a);
    if (addedKeys.length && !done) {
      note.textContent = `You chose ${value}, so your saved home ${addedKeys.join(', ')} was added after that. It wasn't in the draft before.`;
    }
  }

  // Dismiss takes the card away and hands their words back, so they can reword and send again.
  dismiss.addEventListener('click', () => {
    if (state.busy) return;
    api.retire('dismissed, nothing ran');
    state.trace.push('DISMISSED ' + tool.name + ' (card cleared, their words back in the ask box)');
    card.remove();
    els.input.value = ctx.userText || '';
    autosize();
    els.input.focus();
    const end = els.input.value.length;
    try { els.input.setSelectionRange(end, end); } catch {}
  });

  exec.addEventListener('click', async () => {
    // The lock: ignore a click while anything runs, and never run the same card twice.
    if (state.busy || done) return;
    if (stale()) return api.retire('the page changed, so this pick no longer applies');
    const a = readArgs();
    if (!a) return;
    // "Check again" after a failed check only checks; Execute then sends.
    if (status === 'error') return void recheck(a);
    if (takesArgs && JSON.stringify(a) !== checkedJson) {
      const s = await recheck(a);
      if (s !== 'clean' || done) return;
      if (stale()) return api.retire('the page changed, so this pick no longer applies');
    }
    send(a, 'EXECUTE', '');
  });

  cont.addEventListener('click', async () => {
    if (state.busy || done || status !== 'flagged') return;
    if (stale()) return api.retire('the page changed, so this pick no longer applies');
    const a = readArgs();
    if (!a) return;
    const dropped = flagged.slice();
    const unedited = JSON.stringify(a) === checkedJson;
    for (const k of dropped) delete a[k];
    setArgs(a);
    removed = dropped;
    showRemoved(dropped);
    state.trace.push('CONTINUE WITHOUT ' + dropped.join(', '));
    if (unedited && lastResult) {
      // Nothing else changed since the on-device check, and it already judged every field that's
      // left as needed. Taking fields away can't make those unneeded, so its verdicts still hold:
      // reuse them instead of a second ~30 s Nano call. An edited draft still gets a full recheck.
      const left = lastResult.checked.filter((k) => !dropped.includes(k));
      const reasons = lastResult.reasons || {};
      const goneWhy = dropped.map((k) => reasons[k]).filter(Boolean).join(' ');
      render({
        checked: left,
        verdicts: Object.fromEntries(left.map((k) => [k, lastResult.verdicts[k]])),
        flagged: [],
        reasons,
        reason: goneWhy || left.map((k) => reasons[k]).filter(Boolean).join(' '),
        source: null,
        ms: 0,
      }, null, JSON.stringify(a));
      state.trace.push('CHECK reused the on-device verdicts for ' + (left.join(', ') || '(nothing left to check)'));
      if (stale()) return api.retire('the page changed, so this pick no longer applies');
      return send(a, 'EXECUTE CORRECTED', 'without ' + dropped.join(', '));
    }
    const s = await recheck(a);
    if (s !== 'clean' || done) return;
    if (stale()) return api.retire('the page changed, so this pick no longer applies');
    send(a, 'EXECUTE CORRECTED', 'without ' + dropped.join(', ') + ', after a recheck');
  });

  keep.addEventListener('click', async () => {
    if (state.busy || done || status === 'clean') return;
    if (stale()) return api.retire('the page changed, so this pick no longer applies');
    const a = readArgs();
    if (!a) return;
    if (status === 'error') return send(a, 'EXECUTE UNCHECKED', 'without the check, your call');
    // An edited draft gets checked again first; an unchanged one is your override.
    if (JSON.stringify(a) !== checkedJson) {
      const s = await recheck(a);
      if (s !== 'clean' || done) return;
      if (stale()) return api.retire('the page changed, so this pick no longer applies');
      return send(a, 'EXECUTE', '');
    }
    send(a, 'EXECUTE OVERRIDE', 'with ' + fieldList(flagged) + ', your call');
  });

  // Shows what Continue took off, in place of the "Autofilled" line.
  function showRemoved(keys) {
    if (!keys.length) return;
    from.textContent = 'Removed: ';
    keys.forEach((k, i) => {
      const b = document.createElement('b');
      b.textContent = k;
      from.append(i ? ', ' : '', b, prov[k] ? ` (your ${prov[k]})` : ' (the agent added it)');
    });
    from.hidden = false;
  }

  // `how` describes the send ("without address"). The note says "sent" only once the page's
  // executeTool has actually resolved; a throw means nothing reached the shop's tool.
  async function send(callArgs, label, how) {
    api.retire('sending' + (how ? ' ' + how : '') + '…');
    card.classList.remove('retired');
    card.classList.add('ran');
    setBusy(true);
    state.trace.push(label + ' ' + tool.name + ' args=' + JSON.stringify(callArgs));
    let resultText;
    let isErr = false;
    try {
      const result = await executeToolOnPage(tool.name, callArgs);
      if (result === NAVIGATION) resultText = `“${tool.name}” navigated the page; no value was returned.`;
      else if (result === null || result === undefined) resultText = '(the tool returned no value)';
      else {
        resultText = textFromResult(result);
        isErr = resultIsError(result);
      }
      note.textContent = isErr
        ? 'sent' + (how ? ' ' + how : '') + ', and the page answered with an error'
        : 'sent' + (how ? ' ' + how : '');
    } catch (err) {
      resultText = `Error: ${err.message || String(err)}`;
      isErr = true;
      note.textContent = 'not sent: the call failed (the error is below)';
      card.classList.add('failed');
    } finally {
      setBusy(false);
    }
    state.trace.push('RESULT ' + tool.name + ' ' + (isErr ? 'ERROR' : 'ok') + ': ' + resultText);
    appendToolResult(resultText, isErr);
  }

  return api;
}
