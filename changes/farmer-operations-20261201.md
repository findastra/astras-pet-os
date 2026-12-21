# The Farmer's operations spec, built out — 2026-12-01
Astra, 2026-12-01: ChatGPT's revamp of the Farmer's spec (`codex/farmer-agent-operations-20261121`) is the one to go with; build what depends on it, starting with the Flash Audit.

- Brought the spec, its change record and `scripts/farm-dependency-impact-20261121.mjs` onto current main.
- Fixed the dependency report: it skipped every seed (`seeds.pets`), and now counts entries with no repo yet.
- Wrote the three tools the spec said existed but were never pushed: `scripts/flash-audit-priority-20261121.mjs` (derived risk-first Flash Audit view, five sections, risk / quick / canonical modes, never changes the matrix), `scripts/farm-pulse-20261121.mjs`, `scripts/farm-reliability-lab-20261121.mjs`.
- `docs/flash-audit-sections-20261201.json`: the five sections (a draft for Astra) and her ratings (empty: every check unassessed).
- `test/farmer-agent-operations-20261121.test.mjs`: 13 tests, all pass.
- Not done: The Farm page panels, Astra's ratings, checking farm-pulse against Log Den's real export.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-01.
