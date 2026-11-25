// Slice of Truth Pizza: the smallest page that registers one WebMCP tool.
// For the Night-1 gate it answers one question: does Chrome accept this page's tool
// registration, and can Refraktor discover and call it? The receipt is built only from the
// arguments the handler received, which is what the Did I Ask? demo builds on.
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

  // The receipt lists every field that arrived, and nothing else.
  function addReceipt(args) {
    orders += 1;
    var box = $('receipts');
    if (orders === 1) box.innerHTML = '';
    var r = document.createElement('div');
    r.className = 'receipt';
    var h = document.createElement('h3');
    h.textContent = 'Order #' + orders + ' · ' + (args.fulfillment || 'unspecified');
    var pre = document.createElement('div');
    var keys = Object.keys(args);
    pre.textContent = keys.length
      ? keys.map(function (k) { return k + ': ' + JSON.stringify(args[k]); }).join('\n')
      : '(no fields received)';
    pre.style.whiteSpace = 'pre-wrap';
    var foot = document.createElement('div');
    foot.style.marginTop = '8px';
    foot.textContent = 'Fields received: ' + keys.length + (('address' in args) ? ' (includes an address)' : ' (no address)');
    r.appendChild(h); r.appendChild(pre); r.appendChild(foot);
    box.appendChild(r);
    return keys;
  }

  var placeOrder = {
    name: 'place_order',
    description: 'Place a pizza order for pickup or delivery. Returns a receipt of exactly the fields the shop received.',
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

  // ── register (same order Refraktor's bridge reads in) ──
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
