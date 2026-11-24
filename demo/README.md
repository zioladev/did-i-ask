# Ziola Stage (demo page)

A speaker's deck viewer for the backstage demo: the conference wifi dies, you ask Refraktor
to "pull up my swatchdog talk", and Gemini Nano picks `open_deck` on device.

- **Works offline.** `sw.js` caches every file on first visit and serves them cache-first.
  The decks are written to IndexedDB (`ziola-stage` → `decks`) on first load and read from
  there after that. The header pills show online/offline, how many decks are stored, and
  whether the WebMCP tools registered.
- **WebMCP tools:** `list_decks`, `open_deck` (`deck_id`, an enum of the stored deck ids),
  `next_slide`, `previous_slide`. They register on `document.modelContext` (or
  `navigator.modelContext`) with `registerTool`, falling back to `provideContext`.
- **Static files only.** No build step. Serve the folder over HTTPS (service workers need a
  secure origin), e.g. a Vercel project with Root Directory set to `demo`.

The first visit must be online so the service worker can cache the files. After that,
reload with the wifi off to check.

Deck content is fictional and lives in `decks.js`. If you change any file, bump `CACHE` in
`sw.js` so returning visitors get the new version.
