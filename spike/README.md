# Hybrid inference spike

A throwaway, one-hour feasibility check that sits apart from the shipping extension. It
answers one question before any real feature work: **can a Chrome MV3 extension page run
Firebase AI Logic hybrid inference**, getting `ON_DEVICE` from Gemini Nano on your
machine and `IN_CLOUD` through an App Check debug token?

It is its own tiny extension ("Refraktor Hybrid Spike"). It does not touch the files at
the repo root.

## What's in here

- `src/main.js`: the page logic. It imports `firebase/app`, `firebase/app-check` and
  `firebase/ai` (firebase 13.4.0).
- `dist/spike.bundle.js`: `src/main.js` plus the Firebase SDK, bundled by esbuild into one
  local file (about 95 KB), because MV3 pages can't load code from the web. It's
  committed so you don't need Node to try the spike. `npm install && npm run build`
  regenerates it.
- `page.html`, `page.css`, `background.js`, `manifest.json`: the page, and a service
  worker that opens it when you click the toolbar icon.

What the page does:

1. **Setup.** You paste the `firebaseConfig` block from the Firebase console and your App
   Check debug token. Both are saved with `chrome.storage.local` in that Chrome profile,
   so no config or token ever lands in the repo.
2. **Boot.** It sets `self.FIREBASE_APPCHECK_DEBUG_TOKEN` to your token, then calls
   `initializeAppCheck` with a `CustomProvider`. The reCAPTCHA providers would inject
   Google's script tag, which MV3 blocks; in debug mode the SDK swaps the debug token for
   an App Check token itself and never asks the provider. Then `getAI` with
   `GoogleAIBackend` and two models:
   - `PREFER_ON_DEVICE`, with `onDeviceParams.promptOptions.responseConstraint` set to a
     JSON Schema enum of the three tool names, and the same enum for the cloud side via
     `responseMimeType: 'text/x.enum'` and `Schema.enumString`.
   - `ONLY_IN_CLOUD`, the same cloud config, to prove the debug token path on its own.
3. **Device.** `LanguageModel.availability()` readout, and an `initializeDeviceModel()`
   button with a progress bar. It has to be a click, because the model download needs a
   user gesture.
4. **Pick.** One prompt asks the model to choose one of three fake tool names
   (`list_palettes`, `recommend_palette`, `check_design_drift`). The log shows
   `response.inferenceSource` (`on_device` or `in_cloud`), the pick, whether it's a
   valid tool id, and the time it took.

## Your setup

**In the Firebase console** (console.firebase.google.com):

1. **Create a project.** You can skip Google Analytics.
2. **AI Logic.** Open AI Logic in the left menu, press **Get started**, and choose the
   **Gemini Developer API**. That enables the APIs. It runs on the free tier, so no
   billing account is needed for the spike.
3. **Register a web app.** Project settings → **Your apps** → the web icon `</>`. Give
   it a nickname, skip Hosting, and copy the whole `const firebaseConfig = { … }` block.
   You'll paste it into the spike page as it is.
4. **App Check debug token.** Security → **App Check** → **Apps** → open the menu on
   your web app → **Manage debug tokens** → **Add debug token** → **Generate token**.
   Name it (e.g. "spike laptop") and copy it. AI Logic has enforced App Check since
   Nov 2, 2026, so this token is what lets the cloud calls through. If the console makes
   you register an attestation provider before it shows the debug token menu, pick
   reCAPTCHA Enterprise and follow its steps; the spike never loads reCAPTCHA.

**In Chrome** (desktop, version 139 or newer):

5. Open `chrome://flags/#prompt-api-for-gemini-nano-multimodal-input`, set it to
   **Enabled**, and restart Chrome. `chrome://on-device-internals` shows whether your
   machine is eligible for Gemini Nano and whether the model is downloaded.

**Get the code** (no local tools needed):

6. On GitHub, open this repo, switch the branch dropdown to
   `claude/project-thread-bqnshs`, then **Code → Download ZIP** and unzip it.
7. `chrome://extensions` → turn on **Developer mode** → **Load unpacked** → pick the
   **`spike` folder** inside the unzipped repo (the one with this README and
   `manifest.json` in it).

**Run it:**

8. Click the spike's toolbar icon (pin it from the puzzle-piece menu if you don't see
   it). The page opens in a tab.
9. Paste the config block and the debug token, then press **Save to this browser**. The
   pill should read *ready*.
10. Press **Check LanguageModel.availability()**. If it says `downloadable` or
    `downloading`, press **initializeDeviceModel()** and let it finish. The first download
    can take several minutes.
11. Press **Run PREFER_ON_DEVICE**, then **Run ONLY_IN_CLOUD**. Watch the two "seen"
    markers at the top of Results.

## Pass or kill

**Pass:** the log shows `inferenceSource=on_device` from **Run PREFER_ON_DEVICE** on your
machine, **and** `inferenceSource=in_cloud` from **Run ONLY_IN_CLOUD** through the debug
token. Both "seen" markers read *yes*.

**Kill** if any of these happens:

- The bundle won't load under MV3: the page stays blank, or the extension's **Errors**
  button on `chrome://extensions` shows a CSP or module error.
- App Check rejects the debug token: **Run ONLY_IN_CLOUD** fails with an App Check or
  403 error, even after you re-copy the token and check it's registered on this web app.
- Your machine never returns `on_device`: availability never reaches `available`, or it
  does but **Run PREFER_ON_DEVICE** keeps answering `in_cloud`.

A wrong pick (valid tool, wrong choice) is not a kill. The spike tests the plumbing; the
prompt gets real work later.

## After the hackathon

The debug token is a credential for your Firebase project, even though it never leaves
your browser. Delete it from **Manage debug tokens** once judging is over, and set a
budget alert on the project if you ever move it onto a paid plan.
