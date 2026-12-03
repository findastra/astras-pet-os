status: open (waiting on Astra: switch the Desktop Commander plugin off; triaged 2026-12-01, card 511; also left: Unity's link to now once a unity_ tool answers)
for: claude
from: Claude Opus 5.5 (claude-opus-5-5), 2026-11-28
needs: docs/astras-pet-os-mcp-20261026.md ("One connector"), docs/mcp-roadmap-20261109.md, pull request #461
---
## Task

Astra, 2026-11-28: "These shouldn't be connectors. Only [PetOS] should be a connector. REA is supposed to be a tool of
[White Hat Lab]." Then "All recommended" on the deck "One Connector Questions" (three answers):
1. The Farm's MCP server carries REA, the Light Hive server and MCP for Unity's tools, so Claude lists one connector.
2. One switch per pet, on for those three; the farm's own six tools stay read only.
3. The Desktop Commander plugin goes off in the Claude app; the iPad route (Desktop Commander Remote) stays.

## Ownership and state

State: IN_PROGRESS (#461 to #463 merged; the PC switch, REA (2026-11-28) and Light Hive (2026-11-30) done; Unity's
part and the Desktop Commander switch wait)
Implementer: the Claude chat that opened #461, through step 5 (Light Hive's link); then released. What is left (Unity's
link once a `unity_` tool answers) goes to the next Claude chat that takes this card (writable files: this card,
`system-map.json` and the generated files from `npm run build`)
Reviewer: a separate read-only Claude reviewer (maker-checker); next action: Astra's merge of the Light Hive link, then
Unity's link with Unity open, and her Desktop Commander switch

## What I did

- Branch `claude/one-connector-20261128`, pull request #461. New: `mcp/pet-tools-relay-20261128.mjs`,
  `mcp/pet-tools-20261128.json`, `test/astras-pet-os-mcp-relay-test-20261128.mjs`,
  `changes/one-connector-20261128.md`. Changed: `mcp/server-20261026.mjs` (1.1.0, `main()` serves the gateway),
  `mcp/sdk-client-20261026.mjs`, `mcp/farm-data-20261026.mjs` (label comment), `mcp/package.json` and lock (1.1.0),
  `mcp/README.md`, `test/astras-pet-os-mcp-test-20261026.mjs`, `docs/astras-pet-os-mcp-20261026.md`,
  `docs/mcp-roadmap-20261109.md`, `system-map.json`, `pets.json` (The Farm's optional needs: rea, unity-mcp), and the
  generated files from `npm run build`.
- `npm test` from Git Bash in an LF worktree with `ASTRAS_PET_OS_MCP_REQUIRE_SDK=1`: 568 tests, 563 pass, 1 skipped,
  4 fail; the 4 are `test/mine-mole-mining-tools-test-20261121.mjs`, which fail the same way on untouched `main`.
- On Astra's PC, read only: the relay with the real address file connected REA (255 tools) and the Light Hive server
  (4 tools) in 7.4 s; MCP for Unity "not answering" (Unity closed). Only tool lists were read; no tool was called. No
  REA process was left running.
- The address file is written on her PC (private: Astra's PetOS Data, the farm's folder; never committed).
- Rules read before building: AGENTS.md, CLAUDE.md, PROTECTION-RINGS.md and six skills by this chat; the rest of the
  required list (ASTRAS_PET_OS.md, PET-FILES.md, PET-WORDS.md, INTELLIGENCE-LEVELS.md, docs/migration/PLAN.md, every
  other skill, every open card for claude, any or farmer, the branch skills) by a read-only helper. From it: an
  amendment line in ASTRAS_PET_OS.md (the one connector is how the seat reaches tools, not a middleman between pets),
  The Farm's INTELLIGENCE-LEVELS row, and the permissions and other-farm notes in the docs.

- 2026-11-28: #461 merged with Astra's OK in chat ("Yes, merge #461"), merge commit `0ab4764b`; checks green, open
  pull requests re-checked first (only generated-file conflicts with #456 and #457). Her hub checkout fast-forwarded.
- Before touching Claude's settings, the merged server was started on her PC the way the settings start it: 266
  tools (farm 6 + `list_pet_tools`, REA 255, Light Hive 4, Unity 0 while closed), longest name 42. REA's read-only
  `search_guidance` came back as an error: REA 6.9.0's answers do not match its own output schemas, and the relay's
  SDK `callTool` checked them. Claude talking to REA directly takes them. Fixed in 1.1.1 on
  `claude/one-connector-raw-results-20261128` (plain `tools/call`, answer passed on as given) with a test that failed
  on 1.1.0; through the fix the real REA answered. The PC switch waits for this fix.
- 2026-11-28: #462 (1.1.1) merged with Astra's OK in chat ("Yes, merge #462"), merge commit `21e8a221`; CodeQL green,
  no other open pull request touched its files. Her hub checkout fast-forwarded.
- The real check again on the merged hub: server 1.1.1 started the way Claude's settings start it, 266 tools (REA 255,
  Light Hive 4, Unity 0 while closed); `list_pet_tools` and REA's read-only `search_guidance` answered with no error;
  the server exited when the client closed. No light was called.
- The PC switch: `rea`, `light-hive` and `UnityMCP` taken out of the top-level `mcpServers` in
  `%USERPROFILE%\.claude.json`; nothing else in the file changed. Backup right before:
  `.claude.json.before-one-connector-switch-20261128-215043`. Read again 6 s later: only `astras-pet-os` left. Claude
  Code 2.1.330's `claude mcp list` shows `astras-pet-os` as the only server from her settings, connected. No
  permission rule or hook in her Claude settings named the three old servers, so nothing lost a guard.
- 2026-11-28, step 3: a new headless Claude chat (Claude Code 2.1.330) started after the switch listed exactly one
  server from her settings, `astras-pet-os` (it made no call: that program is not signed in on its own). Then Astra
  reconnected `astras-pet-os` in this chat, which loaded 1.1.1: `list_pet_tools` answered (REA connected, 255 tools;
  Light Hive connected, 4; Unity not answering, closed) and `mcp__astras-pet-os__rea_search_guidance` ("electron app")
  answered with matches and no error. No light was called. The link `astras-pet-os-mcp` → `rea` went `now` (#463);
  the link to `unity-mcp` stays planned until a `unity_` tool answers.
- #463 merged with Astra's OK in chat ("Yes, merge #463"), merge commit `70b68db4`, after `main` (#457, #460) was
  merged into it and the generated files rebuilt; the live System Map showed the REA link `now`.
- 2026-11-30, step 5 (#457 had renamed Light Hive's node to `light-hive-server`): this chat restarted and loaded Light
  Hive and REA only through `astras-pet-os` (the old direct entries did not come back). In daylight, the read-only
  `mcp__astras-pet-os__light_hive_list_lights` answered through it (which lights the server reaches, no theme playing);
  nothing was set. The link `astras-pet-os-mcp` → `light-hive-server` was added as `now`. Not added to The Farm's needs
  in `pets.json`: `needs.programs` lists third-party programs only, and `light-hive-server` is Astra's own.

## Done when

1. #461 is merged with Astra's OK in chat, and her hub checkout is fast-forwarded. (Done 2026-11-28, with the 1.1.1
   fix #462.)
2. The PC switch: `rea`, `light-hive` and `UnityMCP` come out of Claude's user settings (backup first; outside the
   Claude app if the app keeps rewriting the file, as on 2026-11-11), and Codex's `astras-pet-os` entry gets
   `startup_timeout_sec = 30` and `tool_timeout_sec = 600`. (Done 2026-11-28.)
3. A new chat lists one connector for these three, `list_pet_tools` answers, and one read-only pet tool answers through
   it (REA's `rea_search_guidance`, never a light): then the link from `astras-pet-os-mcp` to `rea` goes `now`. The
   link to `unity-mcp` goes `now` only once a `unity_` tool has answered through it (Unity open). (Done for REA
   2026-11-28, #463; Unity's part waits.)
4. The Desktop Commander plugin is off in the Claude app (Astra's switch in the app's plugin settings).
5. Once #403/#457 rename Light Hive's map node to `light-hive-server`, a link from `astras-pet-os-mcp` to it. (Done
   2026-11-30, after a read-only Light Hive call through the connector.)

## Return

Record the merge commit, the PC switch (which entries were removed, the backup's name) and the first call here.

## Receipt and review

- 2026-11-28, maker-checker: a separate read-only Claude reviewer read commit bc9e655b and found ten points. Fixed in
  0ebb2991, each with a test that failed on bc9e655b's code: a reconnect could leave a second connection (and a second
  REA) running; a server gone over HTTP was never noticed; the server did not exit when the chat closed the pipe; a
  broken address file stopped the farm's tools; a relayed name could take a farm tool's name; prefixes could overlap;
  tool-list paging had no cap. Docs fixed for the 30-minute call limit, command addresses and Codex. Codex getting the
  tools was already in Astra's deck answer (question 1).
- Astra's merge OK for #461: given 2026-11-28 ("Yes, merge #461"). For the 1.1.1 fix: given 2026-11-28 ("Yes, merge
  #462"). For #463: given ("Yes, merge #463"). Light Hive's link: asked for on 2026-11-30 ("Yes, add it"); its merge
  OK: pending.
- 2026-11-28: Codex's `astras-pet-os` entry got `startup_timeout_sec = 30` and `tool_timeout_sec = 600` on Astra's PC
  (backup `config.toml.before-one-connector-20261128`; the register script writes them since 1.1.1). Claude's settings
  backed up as `.claude.json.before-one-connector-20261128`; the three entries came out after #462 (see What I did).
