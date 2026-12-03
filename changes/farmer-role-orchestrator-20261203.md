# The Friendly Farmer's role is "orchestrator", not "host" · 2026-12-03

Astra's answer 13 to the 2026-12-01 question deck (2026-12-03, all recommended), card 451: the Farmer's role is renamed
"orchestrator", in its own pull request. Since card 451 a host is a device of the farm (`pets.json` `hosts`, a
`host` beside each `server`), so the Farmer's `role: "host"` said two things at once. Developer mode already calls him
the Orchestrator Agent.

- **Registry:** his `pets.json` entry says `"role": "orchestrator"`; `scripts/lib.mjs` `ROLES` and its check ("exactly
  one orchestrator") follow, and so do the README table and ROSTER.md.
- **Every script that finds him by role:** the build of the Farmer's desk, farm setup, the daily round, make-it-yours,
  pet packs, the pet program pages, relations and the installer (`Core` pets).
- **The System Map's node type** `host` is `orchestrator` too: `system-map.json` (types, rings, layers and the four
  grants that name `type:host`), the map builder and its template, and the Flash Audit's list of map pets.
- **Startup Star** (`scripts/desktop-pets-20261011.cs`) finds the Farmer by either name, so a pets.json from before
  still works. The star running on Astra's PC was built from the old code and knows only "host": this merges together
  with a star rebuild (`build-desktop-pets-20261011.ps1`, its self-test) and restart, in one sitting with Astra.
- **Words:** PET-WORDS.md's "Who lives at The Farm" row; `docs/migration/GAP-ANALYSIS.md`. AGENTS.md and
  `skills/dev-mindset/SKILL.md` still say host: they are phase P5's (card 511).
- Tests that check the role or the map type follow. `npm run build`; the Farmer's desk rebuilt with
  `scripts/build-interfaces-20261008.mjs`.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-03, card 511.
