# No "Open it full screen" button · 2026-11-30

By Claude Opus 5.5 (`claude-opus-5-5`) for Astra, in the Deck Duck chat.

Astra, 2026-11-30, looking at Deck Pond: "get rid of the open it full screen option".

**What it was.** Since 2026-11-02 ("On the page first, no breakouts"), a tool that works inside its own tool box in L1
(`in_pill` with a page to embed) also had an "Open it full screen" button under it. The button opened the tool's own
page, the live GitHub Pages copy, in a new tab: a second copy of a tool that already works right there. On Deck Pond
it opened the Stream Deck + tool again.

**The change.** `scripts/pet-program-pages-20261018.mjs` leaves the button out whenever the tool is embedded in its
box. Every other button is unchanged: "Use it below" for a tool panel, "Open it" for a pill whose tool is not embedded
(a folder, a site, a device's page).

**Pages that lose the button:** every pet program page with a tool in its own tool box, rebuilt by `npm run build`.

**Also changed:**
- `PET-PROGRAM-FRAMEWORK.md`: the tool box rule no longer promises the button.
- The Model Pet Program's working tool: its line no longer mentions the button.
- `pets.json`: Portfolio Puffer's star check note (2026-11-11) no longer says the button opens its page; what it
  checked, the star and its editor in the tool box, stays.
- Tests: no pet program page and not the Model Pet Program has the button.
