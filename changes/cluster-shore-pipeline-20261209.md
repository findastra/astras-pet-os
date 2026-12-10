# Cluster Crab moves from the roadmap to the pipeline: Cluster Shore's failure-map · 2026-12-09

Astra, 2026-12-08, on the Cluster Shore deck: "all recommended" (question 8: once the first tool merges, a hub pull
request moves Cluster Shore to the pipeline); "yes" to the tide-pool teal page and to building the tool; 2026-12-09:
"yes merge it" (findastra/cluster-shore#4, merged as `bd7bedf`) and "yes do both". Done the way Benchmark Rock moved
(changes/benchmark-rock-pipeline-20261023.md):

- `pet-programs.json`: #65 Cluster Shore, stage pipeline.
- `pets.json`: its pipeline entry (hatching, v0.1.0; needs Node.js). No `server` and no `host`: failure-map runs by
  hand, on the desktop PC (Astra, question 3), and starts nothing at sign-in.
- `system-map.json`: the roadmap node gives way to the pipeline pet (it had no links); one tool of program-65,
  `cluster-shore-v0.1-failure-map-v0.1`. No new grant: failure-map reads only the `pets.json` it is given and prints.
- `apps/pet-programs/pet-program-page-20261018.css`: Cluster Crab's own colours, tide-pool teal #0e5a63 (every text
  colour 4.6:1 or more), from findastra/cluster-shore `drafts/cluster-shore-page-colours-20261208.css`.
- `INTELLIGENCE-LEVELS.md`: its row (L1 🟡: one tool).
- `system-map.json` `code.repos`: its measured languages (HTML 78.5%, JavaScript 20.4%, CSS 1.1%), each with why.
- `pets.json`: Startup Star as an optional need (it has a desktop pet drawing).
- The roadmap icon `art/icons/cluster-crab-20261012.png` gives way to `art/icons/cluster-shore-20261012.png` (the same
  drawing, named after its repo by the build), so `art/latest/icons/cluster-crab.png` is gone; nothing linked it.
- `npm run build`: its pet program page, Markdown pet and the generated docs.

What failure-map says about the farm today: one device, `windows-pc`, holds all 12 pet servers and 6 helpers (a single
point of failure), and Mommy's Mommies works less well without Discord Tower. No pet art registered yet (a draft
desktop pet drawing is in `desktop-art/cluster-crab/`).

By Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-09.

Checks: `npm run build`, then `npm test`: 704 tests, 669 pass, 1 fails, 34 skipped. The one failure,
`test/timed-tools-test-20261207.mjs` ("one tool at a time, never during a full Flash Audit Run": "no sign-in: it runs
without a token"), fails the same way on main without this change, in this cloud session. The new page has no
differences from the Model Pet Program (the Flash Audit's template check), and fits a 390 px phone with no script errors.
