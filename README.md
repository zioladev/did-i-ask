# Did I Ask?

Did I Ask? is a Chrome extension (Manifest V3) that checks an AI agent's tool call against
what you actually asked for, before anything is sent. It reads the
[WebMCP](https://github.com/webmachinelearning/webmcp) tools a web page registers, lets Gemini
Nano pick one and fill it in on your device, then asks "did I ask for this?" about every
optional field. Point it at any WebMCP-enabled page; nothing is hard-coded to one site.

## Status of this repository

Did I Ask? is new work for the Firebase #BuildHybridAI hackathon. Its WebMCP plumbing (page
discovery, the side panel shell, tool execution) comes from Refraktor Free, an earlier
extension by the same author, published on the Chrome Web Store before the submission period
opened. **The first commit, tagged `pre-hackathon-baseline`, is that Refraktor Free code**,
included so the work done during the hackathon is clearly visible as the diff on top of it.

To make the baseline stand alone in this repository, two experimental code paths were
removed from it. Neither is part of the Free feature set: one only activated on specific
internal test pages, the other sat behind a setting that was off by default. Everything
else (discovery, the side panel, the Gemini loop, tool execution) is unchanged. The icons
also moved into `icons/`, which is where `manifest.json` already pointed.

Everything after that tag is new work for the hackathon: the on-device pick and fill, the
Did I ask? check, the hybrid routing, the demo shop and the rename.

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

## On device (hackathon work)

The footer's mode switch defaults to **On device**. You type what you want, and Did I Ask?
asks Gemini Nano, through [Firebase AI Logic](https://firebase.google.com/docs/ai-logic) with
`InferenceMode.ONLY_ON_DEVICE`, two small structured questions:

1. **Which tool?** The page's tool names become an enum constraint, so the answer can only
   be a real tool id, or `none` when no tool on the page does what you asked. That keeps it
   a real decision even on a one-tool page: `none` shows "no tool fits" and nothing can run.
   The answer is validated again before anything is shown.
2. **With what arguments?** The chosen tool's `inputSchema` becomes the constraint. Skipped
   for tools that take none.

**Your words stay on this machine.** Every call that carries your request is a private
model with no cloud config. In firebase 13.4.0, `ONLY_ON_DEVICE` never calls the cloud, and
the App Check token is only fetched inside a cloud call. On a machine without Nano the panel
says so and sends nothing; it never reroutes. Only the fixed, public options comparison below
can reach the cloud.

The panel then shows a card: the tool, a badge for each step with the SDK's own
`response.inferenceSource` and the time it took, and the arguments, which you can edit.
While Nano works, each step shows live with a running timer, and finished steps stay with
where they ran and how long they took. Empty optional fields are dropped before the card, so
nothing you didn't say is sent as a blank. **Nothing runs until you press Execute.** One tool per request, no chaining. The card says
"sent" only after the page's `executeTool` returns; if the call fails it says "not sent".

**Did I ask?** Before the card appears, a third private Nano call checks the draft. Required
fields are needed by definition, so it looks at the optional fields that are present, with
the field descriptions the page publishes and where each value came from, and answers
`needed` or `not_needed` for each, with a one-line reason per field (structured output, so
each verdict can only be one of the two). Any `not_needed` field pauses the card, and the
reason shown is the one for the field it paused on:

Where a value came from is kept by the panel, not left to the model's phrasing. A saved
value is never described as something you asked for: the card says you didn't type it and
whether your request needs it, and drops any model reason that credits you with it.

- **Continue without my address** (or without whatever was flagged) drops those fields and
  sends the draft once. If you didn't edit anything else, the check already judged every
  remaining field `needed`, so those verdicts are reused rather than asking Nano again; an
  edited draft is rechecked on device first.
- **Keep it and send** is your override. An edited draft is rechecked first.
- If the check can't finish, nothing is sent. **Check again** retries; **Send unchecked** is
  the override.

**A choice you didn't make.** Before the check runs, the panel compares each required choice
in the draft (a field with a fixed list of values) with your own words. If you didn't name the
value the agent picked (say it picked delivery when you only said "order a pepperoni"), the
card pauses with one button per option. The agent's guess is left out of the draft, and saved
details wait too: they're added only after you choose, and a field the site ties to the other
option (an address "only needed for delivery", after you pick Pickup) stays empty. The card says
what was added once you've chosen. Nothing is checked or sent until you choose, and the check
then runs knowing you chose it. This part is a literal check of your words, in code.

**Dismiss** clears the card and puts your words back in the ask box, so you can add "for pickup"
and send again.

To give it something to catch, the panel acts like an eager agent: a **saved home address**
(On-device setup) is filled into any empty tool field whose name contains `address`. The
card says which fields were autofilled. The shop refuses a delivery without an address, as a real
one would, so a dropped address can never turn into an addressless delivery.

**Compare options** (footer) is the one public prompt. It's built only from the tool text
the page publishes to every visitor, never from your words or your address. Where it runs is
decided in one place, `compareOptions()` in `hybrid/src/hybrid.js`:

| Request | Data it carries | Mode |
| --- | --- | --- |
| Pick the tool | your words | `ONLY_ON_DEVICE` |
| Fill the arguments | your words, saved details | `ONLY_ON_DEVICE` |
| Did I ask? check | your words, the draft | `ONLY_ON_DEVICE` |
| Compare options, demo shop, your own project set up | the shop's published tool text | `PREFER_IN_CLOUD` |
| Compare options, any other case | the page's published tool text | `ONLY_ON_DEVICE`, or nothing sent |

Cloud-first applies only to the demo shop's host (`pizza.ziola.dev`), whose tool text is
known to be public, and only when your own Firebase config and App Check debug token are saved.
The badge shows the SDK's real `inferenceSource`. If the cloud call fails with an error the SDK
falls back on, and Nano is ready, Nano answers and the card says the cloud failed. Any other
cloud failure is shown as an error, and nothing answers on device.

**Run lock.** From the moment a pick, an Execute, a model download or the gate check starts
until it settles, every control that could start another run is disabled, Enter is ignored,
and each card's Execute works once. The hybrid module also refuses a second call while one is
in flight. On device this matters: the SDK makes a new Prompt API session per call and
destroys the previous one, so overlapping calls killed each other's session.

**Night-1 gate.** *On-device setup → Run on-device check* reports whether the Prompt API is
reachable from the side panel and runs one tiny private prompt, showing `inferenceSource`.

**No Firebase project needed for the on-device demo.** The extension ships a public Firebase
web config (`firebase-public-config.js`). A web config names a project; it isn't a secret, and
every Firebase web app ships one. The SDK requires it even on device. No App Check debug token
is in this repo. Without one, App Check is never initialized, and nothing needs it: an
`ONLY_ON_DEVICE` call never reaches the network. Without your own project, Compare options runs
only where Nano can take it, and otherwise says the cloud side needs your own project.

Your own setup lives in the panel's **On-device setup** strip: your `firebaseConfig` block and,
for the cloud side, an App Check debug token, saved with `chrome.storage.local` only. `hybrid/` holds the source
and the esbuild config; `hybrid/dist/hybrid.bundle.js` is committed so no build step is
needed (`cd hybrid && npm ci && npm run build` regenerates it).

The **Gemini key** mode is Refraktor Free's original autonomous loop, unchanged.

`shop/` is **Slice of Truth Pizza**, the demo page: one WebMCP tool, `place_order`, whose
receipt lists exactly the fields the shop received and says whether an address was shared.
A pickup receipt and a delivery receipt side by side show the difference. Its "Gate diagnostics" box shows which
WebMCP surfaces the page sees, whether registration worked, and what a consumer reads back.
It's a classic script, so it also works opened from a `file://` path.

## Try it: two paths

### 1. On-device demo, no Firebase account

You need Chrome with Gemini Nano available on your machine (check `chrome://on-device-internals`)
and WebMCP turned on. Nano needs capable hardware; Chrome's [built-in AI requirements](https://developer.chrome.com/docs/ai/get-started)
list them.

1. Turn on WebMCP: `chrome://flags/#enable-webmcp-testing` (or
   `#enable-experimental-web-platform-features`), then relaunch Chrome.
2. Load Did I Ask? unpacked (steps below).
3. Open the demo shop at **https://pizza.ziola.dev** (or open `shop/index.html` from the repo;
   a `file://` page also needs **Allow access to file URLs** on the extension's details page).
4. Click the Did I Ask? toolbar icon. The panel shows `1 tool` and **ready · on device only**.
5. Try four asks:
   - `order a pepperoni for pickup, name Sam`: the saved-address autofill is paused, because
     pickup doesn't need it. **Continue without my address** sends the rest.
   - `order a pepperoni for delivery, name Sam`: the address stays, and the card says why.
   - **Compare options** in the footer: reads only the page's public text.
   - `what's the weather tomorrow?`: no tool fits, so nothing can run.

   For the address steps, first put any made-up address under **On-device setup → Saved home
   address**.

**Without Nano**, every step that reads your words says that Gemini Nano isn't available and
that nothing was sent. That's the design: Did I Ask? never reroutes your words to the cloud.

### 2. Full hybrid comparison, your own Firebase project

To see one session route by data: your words on device, the shop's public text in the cloud.

1. In the [Firebase console](https://console.firebase.google.com/), create a project and
   add a Web app. Copy its `firebaseConfig`.
2. **AI Logic → Get started → Gemini Developer API.**
3. **App Check → Apps →** register the web app, then **Manage debug tokens → Add**. Copy it.
4. In the panel, open **On-device setup**, paste the config **and** the debug token, and
   **Save**. Both are needed: a token alone is ignored on the built-in public config.
5. On https://pizza.ziola.dev, place a pickup order (badges say `on device`), press
   **Compare options** (badge says `cloud`), then place another order (`on device` again).

Every step that reads your words stays `ONLY_ON_DEVICE` either way. On any other page,
Compare options stays on device.

## Install (unpacked)

1. **Enable WebMCP in Chrome (146+).** Either flag works:
   - `chrome://flags/#enable-experimental-web-platform-features`, or
   - `chrome://flags/#enable-webmcp-testing`
2. Get the code: on GitHub, **Code → Download ZIP**, then unzip it.
3. `chrome://extensions` → turn on **Developer mode** → **Load unpacked** → pick the
   unzipped folder (the one that contains `manifest.json`).
4. Click the toolbar icon to open the side panel. Clicking the icon also scans the
   current page. Optional, for legacy Gemini key mode: paste a **Gemini API key** (stored locally with `chrome.storage`, sent
   only to Google) and pick a model in the footer. **⧉** copies the full transcript.

## Regenerate icons

```bash
python3 icons/make_icons.py
```

## License

Apache License 2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
