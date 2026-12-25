# The mini PC has one name in the hub · 2026-12-25

By Claude Opus 5.6 (`claude-opus-5-6`) for Astra.

Astra's rules: pages, docs, reports and pull requests call this device "the mini PC" (2026-12-12), and the public hub
names every device by its kind only, never a make, model or computer name (2026-12-06, known gap 12). Some files still
used other words for it. They now all say "the mini PC". Words only: nothing runs differently.

- **Source files:** `system-map.json`, `pets.json`, `skills/new-pet-or-tool/SKILL.md`, `docs/migration/PLAN.md`, cards
  451 and 476, nine `changes/` notes, and two comment lines in `scripts/flash-audit-walk-20261130.mjs`.
- **Tests:** the made-up second device in the Flash Audit walk's tests, Server Hearth's tests and Startup Star's own
  self-test is now `mini-pc`. Startup Star needs no rebuild for this: only words in its self-test change.
- **Built from them** (`npm run build`): PROTECTION-RINGS.md, the System Map, the pet program pages, `markdown-pets/`
  and the page dates.
- **Not changed:** the general lines about any farm's servers, such as Server Salamander's job. Whether they stay is
  Astra's call (asked 2026-12-25).
- **Open pull requests with the same lines:** #384, #635, #700 and #703. Whoever merges one keeps "the mini PC".
- **Checked:** `npm test` on Windows, every test file; and a search of every file for the older words.
- **After the merge:** install `new-pet-or-tool` again with Luna's Log's `skill-install-tool`.

Claude Opus 5.6 (`claude-opus-5-6`), 2026-12-25.
