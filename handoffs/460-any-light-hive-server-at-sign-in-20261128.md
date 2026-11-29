status: open (questions answered 2026-11-28; hub part waits on Astra's merge, rgbee part not started)
for: any (the Light Hive server chat: rgbee's one writer)
from: Claude Opus 5.5 (claude-opus-5-5), 2026-11-28
needs: findastra/astras-pet-os#460 (this card's pull request); findastra/rgbee card 002 (`handoffs/002-any-pc-lights-and-sign-in.md`); findastra/rgbee#16 and #17
---
## Task
Light Hive's server comes back by itself, as it was, after a sign-in or a Startup Star restart, without turning
Astra's lights up while she sleeps (she sleeps with them at brightness 1). The hub part is this pull request; the
rgbee part is below, for the chat that owns `Documents\Astra's PetOS\rgbee`.

## Ownership and state
- **Hub part:** READY_FOR_REVIEW in #460 (commit 5056727a and this card). Implementer: the "light server at sign-in" side session
  (Claude Opus 5.5), 2026-11-28; files: `pets.json` (RGBee's `server` and `host`), `scripts/desktop-pets-20261011.cs`,
  `test/pet-servers-test-20261120.mjs`, `docs/flash-audit-rounds-20261116/a72-own-servers-20261120.md`,
  `changes/light-hive-server-at-sign-in-20261128.md` and this card; ownership released. Reviewer: unassigned. Astra
  merges.
- **rgbee part:** not started. Writer: the Light Hive server chat (the only writer in rgbee's PC folder). On
  2026-11-28 that folder is on `claude/light-hive-corsair-20261126` with four 1.21.1 commits not pushed yet; nothing
  here touched it.

## What I did
- `pets.json`: RGBee gets `"server": "light-hive-server-20261127.exe"` and `"host": "windows-pc"`: the program that
  ran on her PC on 2026-11-28, in `Documents\Astra's PetOS Data\rgbee\server` (rgbee's build script installs it there).
- Startup Star: a background pet entry for RGBee, its program read from that line (`ServerIn("rgbee", <that folder>,
  null)`), started at sign-in and whenever the star starts and finds it not running, with `--startup` (the server
  ignores arguments today). Its menu shows "Start RGBee" while it is not running.
- **`HoldsTheLights`:** the star's take-over pass (since 2026-11-19 it stops every helper an older star left and
  starts it again) leaves Light Hive's server alone. Stopping it hands the Razer and Corsair lights back to Synapse's
  and iCUE's own full-brightness looks, and Live Sync restarts the star whenever `main` changes, at night too.
- The star's `--self-test` checks the entry, its start at sign-in, that an old star's copy is still found as a
  leftover, and that it is never taken over; with `rgbee` taken out of `HoldsTheLights` it fails ("Light Hive's server
  is never stopped to be taken over"). `npm test` in an LF clone at 5056727a: 552 tests, 542 pass, 6 skipped, 4 fail;
  the 4 are `test/mine-mole-mining-tools-test-20261121.mjs`, which fail on `main` on Windows too (not touched here).
- Read the server's code (rgbee, `server/light-hive-server-20261120.cs`, 1.21.1): starting it sends nothing to the
  lights. Razer (and Synapse's start) and Corsair open only on the first colour; spotify-sync's saved settings load
  without starting the show. It keeps no colour, theme or show across a restart.
- Not done here: the deck could not be published from that session (the app's permission check refused an outward
  publish); its file is in the side sessions' shared notes. She answered the two questions in chat instead.

## Astra's answers (2026-11-28, in chat: "All recommended")
1. **The light server keeps running when the star restarts:** yes. The star never stops it to take it over (this pull
   request, `HoldsTheLights`). After a star restart it sits in its own Task Manager row until the next sign-in: the one
   exception to her 2026-11-19 "only the star in Task Manager", for this server only.
2. **The light server starts iCUE the way it starts Synapse:** yes (rgbee work, step 2 below).

## For the Light Hive server chat (rgbee)
1. **Remember the last look** (Astra, 2026-11-27: "keep it on"). Save on every change, to a file next to the other
   settings in `Documents\Astra's PetOS Data\rgbee` (dated name): the still colour and brightness (`/color`,
   `set_color`), the theme with its music flag and D&B colours (`/theme`, `set_theme`), spotify-sync on or off
   (`/sync`), lights off (`lights_off`). Not flashes, `/find` or corrector previews. On start, put it back once. Razer
   needs Synapse (`Razer.Open` starts it and waits) and answers "not asked yet" for about 10 s, so the first colour
   lands late on Razer; that is fine.
2. **iCUE** (Astra said yes, 2026-11-28): start iCUE the way `Razer.Open` starts
   Synapse, when there is a colour for the Corsair keyboard and iCUE is not running
   (`C:\Program Files\Corsair\Corsair iCUE5 Software\iCUE.exe`).
3. **A new build date** changes the program's file name: change RGBee's `server` line in the hub's `pets.json` in the
   same round (one line), or the star keeps starting the old file.
4. Optional: a menu of its own for the star (`menu-20261021.json` in `%LOCALAPPDATA%\astras-pet-os\rgbee`, items that
   are the server's own commands, for example a `--quit` that does what `POST /quit` does), like Workflow Whirlpool's.
5. When #457 lands (or right after), its pages' "doesn't start by itself at sign-in" lines go.

## After the merge, on her PC (not while she sleeps)
1. Rebuild the star: copy `bin\desktop-pets-20261008.exe` to `bin\desktop-pets-before-light-hive-server-20261128.exe`,
   then `bin\desktop-pets-20261008.exe "<hub>" --quit`, `build-desktop-pets-20261011.ps1`, and
   `Start-ScheduledTask "Astras PetOS Startup Star"`. A merge alone never rebuilds the star.
2. The light server she started by hand keeps running (the new star finds it running and leaves it). Check that the
   star's menu shows RGBee, and at the next sign-in that `light-hive-server` runs with the star as its parent.

## Done when
After a sign-in and after a star restart, `light-hive-server` is running and the light-hive connector answers; no
star restart stops it; Astra's two answers are recorded here (done, 2026-11-28); and the server puts her last look
back when it starts and starts iCUE when the keyboard needs it (rgbee part).

## Return
Record receipt, review and Astra's answers in this card's pull request; the rgbee part in rgbee's card 002 or its own
pull request.

## Receipt and review
Pending.
