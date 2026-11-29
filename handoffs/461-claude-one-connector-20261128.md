status: open (waiting on Astra: merge #461)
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

State: READY_FOR_REVIEW (merge waits on Astra's OK in chat)
Implementer: the Claude chat that opened #461; writable files: the files in #461; ownership: held until the PC switch
Reviewer: a separate read-only Claude reviewer (maker-checker); next action: Astra's merge, then the PC switch below

## What I did

- Branch `claude/one-connector-20261128`, pull request #461. New: `mcp/pet-tools-relay-20261128.mjs`,
  `mcp/pet-tools-20261128.json`, `test/astras-pet-os-mcp-relay-test-20261128.mjs`,
  `changes/one-connector-20261128.md`. Changed: `mcp/server-20261026.mjs` (1.1.0, `main()` serves the gateway),
  `mcp/sdk-client-20261026.mjs`, `mcp/farm-data-20261026.mjs` (label comment), `mcp/package.json` and lock (1.1.0),
  `mcp/README.md`, `test/astras-pet-os-mcp-test-20261026.mjs`, `docs/astras-pet-os-mcp-20261026.md`,
  `docs/mcp-roadmap-20261109.md`, `system-map.json`, `pets.json` (The Farm's optional needs: rea, unity-mcp), and the
  generated files from `npm run build`.
- `npm test` from Git Bash in an LF worktree with `ASTRAS_PET_OS_MCP_REQUIRE_SDK=1`: 563 tests, 558 pass, 1 skipped,
  4 fail; the 4 are `test/mine-mole-mining-tools-test-20261121.mjs`, which fail the same way on untouched `main`.
- On Astra's PC, read only: the relay with the real address file connected REA (255 tools) and the Light Hive server
  (4 tools) in 7.4 s; MCP for Unity "not answering" (Unity closed). Only tool lists were read; no tool was called. No
  REA process was left running.
- The address file is written on her PC (private: Astra's PetOS Data, the farm's folder; never committed).

## Done when

1. #461 is merged with Astra's OK in chat, and her hub checkout is fast-forwarded.
2. The PC switch: `rea`, `light-hive` and `UnityMCP` come out of Claude's user settings (backup first; outside the
   Claude app if the app keeps rewriting the file, as on 2026-11-11), and Codex's `astras-pet-os` entry gets
   `startup_timeout_sec = 30` and `tool_timeout_sec = 600`.
3. A new chat lists one connector for these three, `list_pet_tools` answers, and one read-only pet tool answers through
   it (REA's `rea_search_guidance`, never a light): then the two map links from `astras-pet-os-mcp` go `now`.
4. The Desktop Commander plugin is off in the Claude app (Astra's switch in the app's plugin settings).
5. Once #403/#457 rename Light Hive's map node to `light-hive-server`, a link from `astras-pet-os-mcp` to it.

## Return

Record the merge commit, the PC switch (which entries were removed, the backup's name) and the first call here.

## Receipt and review

Pending.
