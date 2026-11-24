// Seed decks for the demo. On first load they're written into IndexedDB; after that the
// page reads them from IndexedDB only, so they're there with the wifi off.
// Fictional content for a fictional Ziola speaker. Edit freely.
export const SEED_DECKS = [
  {
    id: 'swatchdog-talk',
    title: 'swatchdog: design drift is a bug',
    speaker: 'Ziola',
    slides: [
      { heading: 'swatchdog', body: 'Design drift is a bug. Treat it like one.' },
      { heading: 'The problem', body: 'AI builds ship fast and slide off-brand a little at a time.' },
      { heading: 'The loop', body: 'Generate. Check against the design system. Fix. Check again.' },
      { heading: 'What it catches', body: 'Wrong tokens, rogue colors, spacing that wandered off the grid.' },
      { heading: 'Thank you', body: 'swatchdog.dev' },
    ],
  },
  {
    id: 'webmcp-field-notes',
    title: 'WebMCP field notes',
    speaker: 'Ziola',
    slides: [
      { heading: 'WebMCP field notes', body: 'What pages look like when agents are a first-class visitor.' },
      { heading: 'Tools, not scraping', body: 'The page says what it can do. The agent asks.' },
      { heading: 'Humans stay in the loop', body: 'The agent proposes. A person presses the button.' },
      { heading: 'Questions?', body: '' },
    ],
  },
  {
    id: 'keynote-opener',
    title: 'Keynote opener: building in public',
    speaker: 'Ziola',
    slides: [
      { heading: 'Building in public', body: 'Small builds, shipped often, out loud.' },
      { heading: 'Why demos', body: 'A working demo answers questions a slide deck can’t.' },
      { heading: 'Let’s go', body: '' },
    ],
  },
];
