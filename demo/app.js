// Ziola Stage: a speaker's deck viewer that works offline and exposes WebMCP tools.
//
// Offline: sw.js caches the app; the decks live in IndexedDB (seeded once from decks.js).
// WebMCP: list_decks, open_deck, next_slide, previous_slide, registered on the page's
// model context so an agent (Refraktor) can discover and call them.

import { SEED_DECKS } from './decks.js';

const $ = (id) => document.getElementById(id);

// ── IndexedDB ───────────────────────────────────────────────────────────────
const DB_NAME = 'ziola-stage';
const STORE = 'decks';

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id' });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function tx(db, mode, fn) {
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const out = fn(t.objectStore(STORE));
    t.oncomplete = () => resolve(out && 'result' in out ? out.result : undefined);
    t.onerror = () => reject(t.error);
  });
}

async function loadDecks() {
  const db = await openDb();
  let decks = await tx(db, 'readonly', (s) => s.getAll());
  if (!decks || decks.length === 0) {
    await tx(db, 'readwrite', (s) => { for (const d of SEED_DECKS) s.put(d); });
    decks = await tx(db, 'readonly', (s) => s.getAll());
  }
  db.close();
  // Keep a stable order: the seed order, then anything added later.
  const order = SEED_DECKS.map((d) => d.id);
  return decks.sort((a, b) => (order.indexOf(a.id) + 1 || 99) - (order.indexOf(b.id) + 1 || 99));
}

// ── state + rendering ───────────────────────────────────────────────────────
const state = { decks: [], deck: null, slide: 0 };

function renderLibrary() {
  const list = $('deck-list');
  list.innerHTML = '';
  for (const d of state.decks) {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = d.title;
    const meta = document.createElement('span');
    meta.className = 'meta';
    meta.textContent = `${d.slides.length} slides · ${d.id}`;
    b.appendChild(meta);
    b.addEventListener('click', () => openDeck(d.id));
    li.appendChild(b);
    list.appendChild(li);
  }
  $('store').textContent = `decks: ${state.decks.length} on this device`;
  $('store').className = 'pill ok';
}

function renderSlide() {
  const d = state.deck;
  if (!d) {
    $('stage').hidden = true;
    $('library').hidden = false;
    return;
  }
  const s = d.slides[state.slide];
  $('library').hidden = true;
  $('stage').hidden = false;
  $('slide-deck').textContent = d.title;
  $('slide-heading').textContent = s.heading;
  $('slide-body').textContent = s.body;
  $('slide-count').textContent = `${state.slide + 1} / ${d.slides.length}`;
}

function openDeck(id) {
  const d = state.decks.find((x) => x.id === id);
  if (!d) return null;
  state.deck = d;
  state.slide = 0;
  renderSlide();
  return d;
}

function step(delta) {
  if (!state.deck) return false;
  const next = Math.max(0, Math.min(state.deck.slides.length - 1, state.slide + delta));
  const moved = next !== state.slide;
  state.slide = next;
  renderSlide();
  return moved;
}

function renderNet() {
  const on = navigator.onLine;
  $('net').textContent = on ? 'online' : 'offline';
  $('net').className = 'pill ' + (on ? '' : 'warn');
}

// ── WebMCP tools ────────────────────────────────────────────────────────────
const text = (t) => ({ content: [{ type: 'text', text: t }] });
const fail = (t) => ({ content: [{ type: 'text', text: t }], isError: true });

// Some surfaces hand execute() a parsed object, some a JSON string.
function argsOf(input) {
  if (typeof input === 'string') {
    try { return JSON.parse(input) || {}; } catch { return {}; }
  }
  return input || {};
}

function buildTools() {
  const ids = state.decks.map((d) => d.id);
  const menu = state.decks.map((d) => `${d.id} = "${d.title}"`).join('; ');
  return [
    {
      name: 'list_decks',
      description: 'List the presentation decks stored on this device.',
      inputSchema: { type: 'object', properties: {} },
      annotations: { readOnlyHint: true },
      execute: async () => text(state.decks.map((d) => `${d.id}: ${d.title} (${d.slides.length} slides)`).join('\n')),
    },
    {
      name: 'open_deck',
      description: 'Open one of the stored presentation decks on its first slide, ready to present.',
      inputSchema: {
        type: 'object',
        properties: {
          deck_id: { type: 'string', enum: ids, description: `Which deck to open. ${menu}` },
        },
        required: ['deck_id'],
      },
      execute: async (input) => {
        const { deck_id } = argsOf(input);
        const d = openDeck(deck_id);
        return d ? text(`Opened "${d.title}" on slide 1 of ${d.slides.length}.`) : fail(`No deck "${deck_id}". Decks: ${ids.join(', ')}`);
      },
    },
    {
      name: 'next_slide',
      description: 'Go to the next slide of the open deck.',
      inputSchema: { type: 'object', properties: {} },
      execute: async () => {
        if (!state.deck) return fail('No deck is open.');
        step(1);
        return text(`Slide ${state.slide + 1} of ${state.deck.slides.length}: ${state.deck.slides[state.slide].heading}`);
      },
    },
    {
      name: 'previous_slide',
      description: 'Go back to the previous slide of the open deck.',
      inputSchema: { type: 'object', properties: {} },
      execute: async () => {
        if (!state.deck) return fail('No deck is open.');
        step(-1);
        return text(`Slide ${state.slide + 1} of ${state.deck.slides.length}: ${state.deck.slides[state.slide].heading}`);
      },
    },
  ];
}

// Feature-detect the provider surface. Same order Refraktor's bridge reads in.
function registerTools() {
  const tools = buildTools();
  const surfaces = [
    ['document.modelContext', typeof document !== 'undefined' ? document.modelContext : null],
    ['navigator.modelContext', typeof navigator !== 'undefined' ? navigator.modelContext : null],
  ];
  for (const [label, ctx] of surfaces) {
    if (!ctx) continue;
    try {
      if (typeof ctx.registerTool === 'function') {
        for (const t of tools) ctx.registerTool(t);
        return `${tools.length} tools on ${label}`;
      }
      if (typeof ctx.provideContext === 'function') {
        ctx.provideContext({ tools });
        return `${tools.length} tools on ${label} (provideContext)`;
      }
    } catch (err) {
      return `failed on ${label}: ${err.message || err}`;
    }
  }
  return null;
}

// ── boot ────────────────────────────────────────────────────────────────────
async function boot() {
  renderNet();
  addEventListener('online', renderNet);
  addEventListener('offline', renderNet);

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch((err) => console.warn('[stage] service worker:', err));
  }

  try {
    state.decks = await loadDecks();
  } catch (err) {
    $('store').textContent = 'decks: storage failed';
    $('store').className = 'pill warn';
    console.error('[stage] IndexedDB:', err);
    state.decks = SEED_DECKS.slice();
  }
  renderLibrary();

  const reg = registerTools();
  $('webmcp').textContent = reg ? `WebMCP: ${reg}` : 'WebMCP: not available (turn on the flag)';
  $('webmcp').className = 'pill ' + (reg && !reg.startsWith('failed') ? 'ok' : 'warn');

  $('prev').addEventListener('click', () => step(-1));
  $('next').addEventListener('click', () => step(1));
  $('close').addEventListener('click', () => { state.deck = null; renderSlide(); });
  addEventListener('keydown', (e) => {
    if (!state.deck) return;
    if (e.key === 'ArrowRight' || e.key === ' ') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'Escape') { state.deck = null; renderSlide(); }
  });
}

boot();
