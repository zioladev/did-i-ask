# Refraktor (Free) — hybrid AI edition

Refraktor is a Chrome extension (Manifest V3) that discovers the
[WebMCP](https://github.com/webmachinelearning/webmcp) tools a web page registers and
lets you drive them from a chat in the side panel. Point it at any WebMCP-enabled
page; it reads whatever tools that page exposes. Nothing is hard-coded to one site.

## Status of this repository

**The first commit, tagged `pre-hackathon-baseline`, is the pre-hackathon baseline of
Refraktor Free**, the version published on the Chrome Web Store before the Firebase
#BuildHybridAI submission period opened. It is included so the work done during the
hackathon is clearly visible as the diff on top of it.

To make the baseline stand alone in this repository, two experimental code paths were
removed from it. Neither is part of the Free feature set: one only activated on specific
internal test pages, the other sat behind a setting that was off by default. Everything
else (discovery, the side panel, the Gemini loop, tool execution) is unchanged. The icons
also moved into `icons/`, which is where `manifest.json` already pointed.

Everything after that tag is new work for the hackathon.

## How it works

```
page (MAIN world)        extension
  bridge.js  ──postMessage──▶ content.js ──chrome.runtime──▶ background.js ──▶ side panel
  reads modelContext           (isolated relay)                (message hub)      (chat + Gemini loop)
```

- **bridge.js** runs in the page's JS context and reads the WebMCP consumer surface. It
  feature-detects across surfaces, so it works with either Chrome flag:
  - `document.modelContext.getTools()` / `executeTool()`, the production imperative API
  - `navigator.modelContextTesting.listTools()` / `executeTool()`, the testing variant
  - `navigator.modelContext`, an older fallback

  It parses `inputSchema` (the surfaces return it as a JSON string) so tool parameters
  reach the model. Tool results come back as `{ content: [{ type: "text", text }] }`.
- **content.js** is the isolated-world relay (it has `chrome.*`; the bridge doesn't).
- **background.js** is the message hub: per-tab tool cache, badge count, panel routing.
  It injects `content.js` and `bridge.js` on demand, only into the tab whose toolbar icon
  you click (which grants `activeTab` for that tab). There are no static content scripts
  and no `<all_urls>` host permission by default.
- **Automatic scanning (opt-in).** The panel's ◎ toggle requests the optional
  `<all_urls>` host permission at runtime. Once granted, the service worker registers
  dynamic content scripts so tools appear on every page. Revocable from the same toggle.
- **sidepanel.js** runs the agent loop (max 8 tool calls per turn) against Gemini with
  your own API key. It keeps conversation history across messages, reconciles
  model-invented argument keys against each tool's schema (e.g. `css` → `code`), executes
  each tool on the page through `executeToolOnPage`, and feeds the result back.

## Install (unpacked)

1. **Enable WebMCP in Chrome (146+).** Either flag works:
   - `chrome://flags/#enable-experimental-web-platform-features`, or
   - `chrome://flags/#enable-webmcp-testing`
2. Get the code: on GitHub, **Code → Download ZIP**, then unzip it.
3. `chrome://extensions` → turn on **Developer mode** → **Load unpacked** → pick the
   unzipped folder (the one that contains `manifest.json`).
4. Click the toolbar icon to open the side panel. Clicking the icon also scans the
   current page. Paste a **Gemini API key** (stored locally with `chrome.storage`, sent
   only to Google) and pick a model in the footer. **⧉** copies the full transcript.

## Regenerate icons

```bash
python3 icons/make_icons.py
```

## License

Apache License 2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
