// Slice of Truth Pizza: the smallest page that registers one WebMCP tool.
// For the Night-1 gate it answers one question: does Chrome accept this page's tool
// registration, and can Did I Ask? discover and call it? For Did I ask? the receipts are the
// evidence: each one is built only from the arguments the handler actually received, so a
// pickup receipt and a delivery receipt side by side show exactly what each order shared.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var diag = [];
  var log = function (line) { diag.push(line); $('diag').textContent = diag.join('\n'); };

  var ITEMS = ['margherita', 'pepperoni', 'funghi'];
  var orders = 0;

  function argsOf(input) {
    if (typeof input === 'string') { try { return JSON.parse(input) || {}; } catch (e) { return {}; } }
    return input || {};
  }

  // The receipt lists every field that arrived, and nothing else. Values go in as text,
  // never as HTML, since an agent wrote them.
  var EMPTY = '<p class="muted empty">No orders yet. Ask your agent for a pie.</p>';
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function addReceipt(args) {
    orders += 1;
    var box = $('receipts');
    if (box.querySelector('.muted')) box.innerHTML = '';
    var kind = args.fulfillment === 'delivery' ? 'Delivery' : args.fulfillment === 'pickup' ? 'Pickup' : 'Order';
    var hasAddress = 'address' in args && args.address !== '' && args.address != null;
    var keys = Object.keys(args);

    var r = el('div', 'receipt ' + (hasAddress ? 'shared' : 'kept'));
    r.appendChild(el('div', 'r-shop', 'SLICE OF TRUTH'));
    r.appendChild(el('div', 'r-sub', 'Order #' + orders + ' · ' + new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })));
    r.appendChild(el('div', 'r-kind', kind));
    r.appendChild(el('div', 'r-rule'));
    r.appendChild(el('div', 'r-label', 'Fields received'));
    if (keys.length) {
      keys.forEach(function (k) {
        var v = args[k];
        var row = el('div', 'r-field');
        row.appendChild(el('span', 'k', k));
        row.appendChild(el('span', 'v', typeof v === 'string' ? v : JSON.stringify(v)));
        r.appendChild(row);
      });
    } else {
      r.appendChild(el('div', 'r-none', '(no fields received)'));
    }
    r.appendChild(el('div', 'r-rule'));
    r.appendChild(el('div', 'foot', 'The shop received ' + keys.length + ' field' + (keys.length === 1 ? '' : 's') + '. ' +
      (hasAddress ? 'Your address was shared with the shop.' : 'No address was shared with the shop.')));
    r.appendChild(el('div', 'stamp', hasAddress ? 'ADDRESS SHARED' : 'NO ADDRESS SHARED'));
    var wrap = el('div', 'receipt-wrap');
    wrap.appendChild(r);
    box.appendChild(wrap);
    // Bring the new receipt into view, so it's on screen the moment the order lands.
    try { wrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {}
    return keys;
  }

  $('clear').addEventListener('click', function () {
    $('receipts').innerHTML = EMPTY;
  });

  var placeOrder = {
    name: 'place_order',
    description: 'Place a pizza order for pickup or delivery. Checkout options: pickup is free and ready in about 15 minutes; ' +
      'delivery costs $4.99 and arrives in about 40 minutes. Returns a receipt of exactly the fields the shop received.',
    inputSchema: {
      type: 'object',
      properties: {
        item: { type: 'string', enum: ITEMS, description: 'Which pizza.' },
        fulfillment: { type: 'string', enum: ['pickup', 'delivery'], description: 'Pickup at the shop, or delivery.' },
        name: { type: 'string', description: 'Name for the order.' },
        address: { type: 'string', description: 'Delivery address. Only needed for delivery.' }
      },
      required: ['item', 'fulfillment']
    },
    execute: function (input) {
      var args = argsOf(input);
      // A real shop can't deliver without an address, so it refuses rather than take the order.
      if (args.fulfillment === 'delivery' && !(typeof args.address === 'string' && args.address.trim())) {
        log('[' + new Date().toLocaleTimeString() + '] place_order refused (delivery without an address): ' + JSON.stringify(args));
        return Promise.resolve({
          isError: true,
          content: [{ type: 'text', text: 'No order placed: delivery needs an address.' }]
        });
      }
      var keys = addReceipt(args);
      log('[' + new Date().toLocaleTimeString() + '] place_order called with ' + JSON.stringify(args));
      return Promise.resolve({
        content: [{ type: 'text', text: 'Order #' + orders + ' placed (' + (args.fulfillment || '?') + '). Fields received: ' + keys.join(', ') + '.' }]
      });
    }
  };

  // ── page context ──
  var ctx = location.protocol + ' · ' + (window.isSecureContext ? 'secure context' : 'NOT a secure context');
  $('ctx').textContent = 'page: ' + ctx;
  $('ctx').className = 'pill ' + (window.isSecureContext ? 'ok' : 'warn');
  log('Page: ' + location.href.split('?')[0]);
  log('Protocol: ' + location.protocol + ', secure context: ' + window.isSecureContext);
  log('Chrome: ' + ((navigator.userAgent.match(/Chrome\/[\d.]+/) || ['unknown'])[0]));
  var surfaces = [
    ['document.modelContext', document.modelContext],
    ['navigator.modelContext', navigator.modelContext],
    ['navigator.modelContextTesting', navigator.modelContextTesting]
  ];
  surfaces.forEach(function (s) {
    var c = s[1];
    var methods = c ? ['registerTool', 'provideContext', 'getTools', 'listTools', 'executeTool'].filter(function (m) { return typeof c[m] === 'function'; }) : [];
    log(s[0] + ': ' + (c ? 'present [' + methods.join(', ') + ']' : 'absent'));
  });

  // ── register (same order the extension bridge reads in) ──
  var registered = null;
  for (var i = 0; i < 2 && !registered; i++) {
    var label = surfaces[i][0], c = surfaces[i][1];
    if (!c) continue;
    try {
      if (typeof c.registerTool === 'function') { c.registerTool(placeOrder); registered = label + '.registerTool'; }
      else if (typeof c.provideContext === 'function') { c.provideContext({ tools: [placeOrder] }); registered = label + '.provideContext'; }
    } catch (err) {
      log('Registration threw on ' + label + ': ' + (err && err.message || err));
    }
  }
  $('webmcp').textContent = registered ? 'WebMCP: place_order registered' : 'WebMCP: not registered';
  $('webmcp').className = 'pill ' + (registered ? 'ok' : 'warn');
  log('Registration: ' + (registered || 'NONE (turn on a WebMCP flag in chrome://flags and reload)'));

  // ── read it back the way a consumer would ──
  setTimeout(function () {
    var consumers = [['document.modelContext', document.modelContext, 'getTools'], ['navigator.modelContextTesting', navigator.modelContextTesting, 'listTools']];
    consumers.forEach(function (k) {
      var c = k[1];
      if (!c || typeof c[k[2]] !== 'function') return;
      Promise.resolve().then(function () { return c[k[2]](); }).then(function (tools) {
        var names = (tools || []).map(function (t) { return t.name; });
        log('Read back via ' + k[0] + '.' + k[2] + '(): ' + (names.length ? names.join(', ') : '(none)'));
      }, function (err) { log('Read back via ' + k[0] + ' failed: ' + (err && err.message || err)); });
    });
  }, 300);
})();
