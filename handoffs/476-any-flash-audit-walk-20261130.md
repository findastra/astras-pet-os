status: open (READY_FOR_REVIEW in #476; waits on Astra's merge, then the PC steps below)
for: any (the Flash Audit B chat built it; after the merge, whichever chat is on Astra's PC does the PC steps)
from: Claude Opus 5.5 (claude-opus-5-5), 2026-11-30
needs: findastra/astras-pet-os#476 (this card's pull request); card 372 ("Two chats"); card 451 (placement); #473 (helpers placement)
---
## Task
Astra, 2026-11-30: "I want the farmer to always be moving through the flash audit, I think he will never take a
break really", laid out "the way that Ghost Protocol is set up with tasks"; her pick "Flash Audit walk". The Friendly
Farmer walks the Flash Audit over every pet program, one every 3 minutes, all day, inside the Flash Audit helper, and
his page shows it like Ghost Protocol's checklist.

## Ownership and state
- **Hub part:** READY_FOR_REVIEW in #476. Implementer: the Flash Audit B chat (Claude Opus 5.5), 2026-11-30.
  - Files: `scripts/flash-audit-walk-20261130.mjs`, `scripts/flash-audit-helper-20261108.mjs`,
    `apps/astras-pet-os-flash-audit-walk-20261130.html` and `.js`, `test/flash-audit-walk-test-20261130.mjs`,
    `test/public-safety-test-20261014.mjs` (one fixture line), `system-map.json` (node `flash-audit-walk-tool` and two
    job texts), `scheduled-tasks/farm-flash-audit-weekly/SKILL.md`, `INTELLIGENCE-LEVELS.md` (The Farm's row),
    `changes/flash-audit-walk-20261130.md`, this card, and the rebuilt generated files.
  - Ownership is released on merge. Reviewer: a read-only agent (nine findings, all fixed). Astra merges.
- **Split with the other chats (card 372, "Two chats"):**
  - Flash Audit A keeps A72, card 372's status line and the A72 sheet.
  - Flash Audit A does The Farm's join (the helper into `the-farm-server`) after this merges; the walk moves with the
    helper.
  - The Geekom chat's #473 places the helper (`helpers["flash-audit"].host`). The walk reads that placement once it
    is on main.

## What I did
- **The walk:** `createWalk` in `scripts/flash-audit-walk-20261130.mjs`.
  - **Order:** pet programs 3 and up in `pet-programs.json` order, one at a time, with the read-only auditor. The
    whole-list card (1) rides with the first pet of each lap, because the auditor writes nothing for 1 alone.
  - **Pace:** one pet every 3 minutes (measured: 35 s and 47 GitHub requests per pet, about 940 an hour). He rests
    while fewer than 1,000 of GitHub's hourly allowance are left.
  - **Failures:** a pet the auditor can't finish is noted and passed over; so is one past 10 minutes. A half-read pet
    (no commit) is not kept, and an older result whose new try failed is marked.
  - **Never stopped:** a file another program holds never stops the helper.
  - **Restarts:** a restart does the pet in hand again, in the same lap.
- **Saving, on Astra's PC only:** `Astra's PetOS Data\astras-pet-os\flash-audit`, in `flash-audit-walk-20261130.json`
  and `flash-audit-walk-page-data-20261130.js`. The Farm's flash-audit checks get each new result
  (`ledger-latest.json` and `flash-audit-page-data.js`, dated by the oldest result).
- **Where he walks** (`walkPlace`): only on findastra's farm (the auditor checks only her repos), and only on the device
  he is placed on (#473's `helpers["flash-audit"].host`, else windows-pc). The device is decided as Startup Star's
  `HostFrom` does.
- **The helper:**
  - With `--background` (how Startup Star starts it) or `--walk`, it walks once it has its port.
  - `GET /walk` says where he is. `POST /walk {"on":…}` pauses or restarts him, and only a page this PC serves can call
    it.
  - A full Run joins the walk.
- **The page:** The Farm's tool box `flash-audit-walk-tool`, in tiers by stage:
  - each pet's walked checks are steps (✓ ✗ ?);
  - progress bars for each pet, tier and the farm, and a "checking now" marker;
  - the pause switch, and a late or resting line.
  - It reads only the PC's page data (textContent only), and on the live site says the results stay on her PC.
- **The weekly task's master** reads the walk's results with Read and Write only, keeps
  `flash-audit-week-YYYYMMDD.json` to compare, and starts no run.
- **Checks:**
  - walk tests 16/16;
  - `npm test` 569 pass, 16 skipped, 4 fail (Mine Mole's Windows path bug, the same on a clean main);
  - a real two-pet walk into a scratch folder;
  - the page at desktop and phone width and in the tool box.

## Not done / next
1. **After Astra merges #476, on her PC (not while she sleeps):**
   1. Restart the Flash Audit helper so the star's copy runs the new code: stop the helper's node process (its parent
      is the star, its command line runs `flash-audit-helper-20261108.mjs --background`), then start a copy through a
      temp .lnk and `explorer.exe`. The star adopts it within 2 minutes (every-pet-its-own-server recipe). No star
      rebuild is needed.
   2. Check `flash-audit-helper.log` says nothing like "the walk stays home", and that
      `flash-audit-walk-page-data-20261130.js` appears in the Flash Audit data folder.
   3. Reinstall the weekly task with Luna's Log's skill-install-tool (`farm-flash-audit-weekly`).
2. **Tell Flash Audit A** the walk is on main, so it can start The Farm's join.
3. **Done here:** #473 merged first (d02d68cc). This branch merged main, took main's generated The Farm page,
   rebuilt it, and wrote the helper's job in `pets.json` `helpers["flash-audit"]` as "Walks the Flash Audit over every
   pet program, one every 3 minutes, and runs it again when you press Run." The walk reads `host` (windows-pc) there.
4. **Later:**
   - the walk's pause item in Startup Star's menu;
   - the daily AI round (the by-hand checks for the next few pets, one PR of fixes);
   - moving to the home server once it joins `hosts` (card 451, steps 3 and 4).
