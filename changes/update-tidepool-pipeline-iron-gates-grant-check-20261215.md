# Update Urchin moves to the pipeline, and Iron Gates' grant-check joins the map · 2026-12-15

Astra, 2026-12-15, asked whether one hub pull request should hold the hub changes that the Iron Gates, Update Tidepool
and Triage Desk chats left open: "yes do it". Done the way Cluster Crab moved
(changes/cluster-shore-pipeline-20261209.md).

## Update Tidepool (#57, Update Urchin): roadmap to pipeline

Astra, 2026-12-08: "all recommended" on the Update Tidepool deck (answer 1: updates split by kind with Patch Cat;
answer 8: weekly by Startup Star's timed tools once the tool runs winget itself). Then she said yes and "merge" to
findastra/update-tidepool #4 (design and plan), #5 (update-list v0.1) and #6 (v0.2, merged 2026-12-15, 54 tests).

- `pet-programs.json`: #57 Update Tidepool, stage pipeline.
- `pets.json`: its pipeline entry (hatching, v0.2, private repo). Node.js and winget are required, and Startup Star is
  optional. Its tools list holds update-list exactly as its `pet.json` gives it.
- `system-map.json`: the `update-urchin` roadmap node gives way to the tool `update-list`
  (`update-tidepool-v0.1-update-list-v0.2`, of `program-57`). Its one link (to GitHub Goldfish: dependency updates vs
  release monitoring) and its colour now name `update-tidepool`. `code.repos` gets its measured language (JavaScript).
- `skills/new-pet-or-tool`: the decision row for answer 1. Patch Cat keeps Windows Update, drivers and security fixes.
  Update Urchin keeps app and package versions and the way back for every update.
- `INTELLIGENCE-LEVELS.md`: its row (L1 🟡: one tool).
- The roadmap icon `art/icons/update-urchin-20261012.png` gives way to `art/icons/update-tidepool-20261012.png` (the
  same drawing, named after its repo by the build). Nothing else linked it.
- `npm run build`: its pet program page, Markdown pet and the generated docs.

**Not done here: the weekly schedule (answer 8).** Startup Star's timed tools (`scripts/timed-tools-20261207.mjs`)
run hub scripts today. Running update-list there needs code that finds the private Update Tidepool checkout on the
desktop PC. update-list has also not run on a real Windows PC yet. So the schedule waits for its first real run, and
then gets its own pull request.

## Iron Gates (#46, Gatekeeper Goddess): grant-check

Astra, 2026-12-15: "all recommended" on the Iron Gates deck, yes to stage 3, then "merge":
findastra/iron-gates #8 (design and plan) and #9 (grant-check, 22 tests).

- `system-map.json`: a `tool` node of Iron Gates (`program-46`), `iron-gates-v0.1.0-grant-check-v0.1.0`, next to the
  Wisp gate. `code.repos`: its measured language (JavaScript).
- `pets.json`: grant-check in Iron Gates' tools list, as its `pet.json` gives it.
- No new grant: grant-check reads the grant files it is given and writes nothing.

## The Triage Desk (#77, Triage Tapir): no hub change

Its chat asked the hub only for Halo List's Git and gh, Regex and Docker learning tools. All three are already in the
coding language learning tool (pull request #626). The desk stays a seed. Its own design says it becomes an animal only
once L4 lets it in, so moving it to the pipeline is Astra's call, in a later pull request.

## Checks

`npm run build`, then `npm test`: 781 tests, 745 pass, 2 fail, 34 skipped.

- `test/click-check-test-20261019.mjs` failed once under the full run and passes alone (13 of 13).
- `test/timed-tools-test-20261207.mjs` ("one tool at a time, never during a full Flash Audit Run") fails the same way
  on main in this cloud session (changes/cluster-shore-pipeline-20261209.md).

By Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-15.
