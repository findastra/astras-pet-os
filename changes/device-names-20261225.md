# The mini PC has one name in the hub · 2026-12-25

By Claude Opus 5.6 (`claude-opus-5-6`) for Astra.

Astra's rules: pages, docs, reports and pull requests call this device "the mini PC" (2026-12-12), and the public hub
names every device by its kind only, never a make, model or computer name (2026-12-06, known gap 12). Some files still
used other words for it. They now say "the mini PC". Lines that say where Wisp runs name no device at all, the same as
Wisp's items on the map since #712. Words only: nothing runs differently.

- **Source files:** `system-map.json`, `pets.json`, `skills/new-pet-or-tool/SKILL.md`, `docs/migration/PLAN.md`, cards
  451 and 476, eight `changes/` notes, and two comment lines in `scripts/flash-audit-walk-20261130.mjs`.
- **Wisp's own place** is "Wisp's own sandbox" in `changes/wisp-grants-on-the-map-20261203.md` and
  `changes/agent-workflow-fixes-20261206.md` too: the name and the id (`wisp-sandbox`) its card has since #712.
- **Tests:** the made-up second device in the Flash Audit walk's tests, Server Hearth's tests and Startup Star's own
  self-test is now `mini-pc`. Startup Star needs no rebuild for this: only words in its self-test change.
- **Built from them** (`npm run build`): the System Map, the pet program pages, `markdown-pets/` and the page dates.
- **Not changed:** the general lines about any farm's servers, such as Server Salamander's job. Astra, 2026-12-31:
  they stay.
- **Open pull requests with other words for it:** #384, #635, #700 and #703. Whoever merges one keeps "the mini PC", and
  names no device for Wisp.
- **Checked:** `npm test` on Windows, every test file; and a search of every file for the older words.
- **After the merge:** install `new-pet-or-tool` again with Luna's Log's `skill-install-tool`.

Claude Opus 5.6 (`claude-opus-5-6`), 2026-12-25 and 31.
