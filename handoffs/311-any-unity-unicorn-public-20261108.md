status: open (left: rename about 20 unity-assets-library links and dead element ids; the tool count left Unity Unicorn's job on 2026-12-03, Astra's answer 13 to the 2026-12-01 deck)
for: any
from: Claude Opus 5.5 (claude-opus-5-5), 2026-11-08
needs: Astra's per-PR OK
---
## Task

Astra, 2026-11-08, looking at Unity Unicorn's page: "Do an audit of this page and look for errors and fix them."

## What I did

- Here: pets.json says Unity Unicorn is public (GitHub does; unity-unicorn handoff 008 asked for it). Pages rebuilt;
  390 tests pass.
- findastra/unity-unicorn#40: Pet ID link, MCP for Unity in the notes list, program lights find the watch from a pet
  repo's page, and 11 out-of-date tests read the hub frame (77 pass).

## What is left

1. The three links to `unity-assets-library` (now private `unity-unicorn-private`): rename after unity-unicorn #33 and
   #32 merge (handoff 008 there).
2. About 20 element ids in the page's main script belong to panels the hub frame replaced: cleanup.
3. Unity Unicorn's `job` says "26 dated tools"; the page lists 85. Astra's words to change.

## 2026-12-03: item 3 done

Astra's answer 13 to the 2026-12-01 deck (2026-12-03, all recommended): the job drops the tool count. "26 dated tools"
became "dated tools" in the hub's `pets.json` and in findastra/unity-unicorn#54 (his own `pet.json`). Items 1 and 2 are
left. Claude Opus 5.5 (`claude-opus-5-5`), a helper of the card 511 chat.
