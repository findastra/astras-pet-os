# Light Hive: the corrector's Automatic / On / Off, one DBD sync tool, one server (2026-12-07)

Astra, 2026-12-07:

- "I think the RGB color corrector is working but only sort of, when I click the Use My Guess, the thing gets fixed, but
  it goes back quick. can you make the Automatic/On/Off buttons for this one too and default it for automatic? Make sure
  this one overrides all of the other RGB light tools (similar to the guest sleeping tool)"
- "mke sure you get rid of the non-OpenRGB DBD sync tool"
- "can you get rid of the old program without OpenRGB ... Make sure all open ports are closed, all old projects are
  deleted, and its off of github"
- "the buttons dont work on the artifact. what even is Use My Guess? I think you need to get rid of that entirely. You
  are supposed to be figuring it out."
- "get rid of the Under the desk to Corner by the mirror boxes entirely too. can you map out every single individual LED
  instead? FIND should make it flash so I know what segment it is."
- "i dont know if it lost those three, I can only tell you if it doesnt match the rest, you are the one guessing how to
  fix"

## rgbee-color-corrector

- `apps/rgbee-color-corrector-20261120.html`: the tick box became Automatic / On / Off on the title row, like DBD
  Survivor LED Sync with Open RGB's page (`POST /corrections {"mode"}`). Automatic is first and the default. An older
  server (no `mode` in its reply) still works as On and Off, with Automatic grayed out. One line under the buttons says
  what the pressed one does. The Automatic line says what really happens: the broken LEDs can't make the lost color, so
  each marked section takes the color its broken spot can still show, and a section is left alone when that would leave
  almost nothing lit. "Use my guess" and the two spot boxes are gone. Each of the 15 sections keeps its drop-down and
  gets Find (blinks it) (`POST /find {"section": n}`; the server blinks that section). More details: the corrector sits
  on top of every Light Hive tool, and only the guest sleeper's dark guest-room end wins over it; it works over the home
  network and Bluetooth, not Govee's cloud; it comes from Light Hive with OpenRGB's server. A map of every single LED is
  under Not built yet.
- `test/rgbee-color-corrector-test-20261207.mjs` (new): runs the page's own script against a pretend page and a pretend
  server at a made-up address: the buttons, the drop-downs, Find, an older server, no server, and the tool box height.
- `system-map.json`: the corrector's `job` and `does`.
- The section rows are next: Astra's last words above say the Lost red / green / blue drop-downs go. They are left as
  they were here, for the new design once a strip test shows whether pieces smaller than a section can light.

## The first DBD sync tool is gone

- `apps/rgbee-dbd-sync-20261129.html` deleted, and its System Map node (`dbd-sync-tool`) removed. spotify-sync's two links
  now go to DBD Survivor LED Sync with Open RGB's tool box (`#dbd-sync-openrgb-tool`). That tool stays, and its page is
  unchanged (open pull request #562 edits it).

## One Light Hive server

- `system-map.json`: the `light-hive-server` node and its links are gone; The Farm's MCP link now goes to
  `light-hive-with-openrgb-server`, whose job now says it is Light Hive's only server, with no port and no switching.
  The driver whys say what is true since 2026-12-07: every Razer light but the mic, the K65 PLUS, MAKIMA's board and both
  memory sticks go through OpenRGB (through the Windows task "OpenRGB for Light Hive"); the Seiren mic goes through Light
  Hive's own driver; Razer Synapse, the Chroma App and iCUE are never used. No program node was added or removed, and no
  link state changed.
- `pets.json`: RGBee's `job` and its `needs.programs` whys, the same facts. The `server` line is unchanged.
- `INTELLIGENCE-LEVELS.md`: RGBee's row names the one server and the nine tools.
- The ON/OFF light: `SERVER_SWITCH` in `scripts/pet-program-pages-20261018.mjs` and the check in
  `apps/pet-programs/server-switch-20261206.js` know only `openrgb` now; the light is green while that server runs and
  turns it off after a yes. `test/server-switch-test-20261206.mjs` checks the one switch and that the retired server's
  node, links and light are gone.
- Pages that named the old server as the one running: openrgb-hookup's "Start here" (no ports; the OpenRGB task;
  Synapse, the Chroma App and iCUE stay closed; the only server), rainforest-storm, rgb-experimenter, sync-my-lights and
  spotify-sync ("Where it comes from", and the old MSI and Startup Star lines).
- `scripts/white-hat-lab-server-20261120.mjs`: a `light-hive-server` process the port watch finds is named as a leftover
  of the retired server.

## Checked

- `npm run build`, then `npm test`: 670 tests, 654 pass, 0 fail, 16 skipped (15 MCP tests skip because `mcp/` has no
  installed packages in this worktree, and one waits on a workflow file that isn't added yet).
- Live, in a hidden Edge window, on this worktree's page against Light Hive with OpenRGB 1.8.1: Automatic, On and Off
  each changed `GET /corrections` and lit their button within about 60 to 150 ms; all 15 drop-downs were set and put
  back, with the server and the page agreeing; all 15 Finds sent `{"section": n}` and the page showed the server's
  answer; inside RGBee's program page the tool box grew to fit and the three buttons worked. No page errors in the
  console. The server was left at Automatic, with sections 4 (red) and 11 (green) marked, as it was found.
- Not checked live: the new Automatic words and Light Hive with OpenRGB 1.9.0 (installed later that evening, with Find
  over the home network), because a strip test was running on the real lights.

## Left as is

- RGBee's `audit.needs` still asks about iCUE and MSI Center.
- The System Map links to Razer Synapse, the Chroma App and iCUE keep their state; only their whys changed.
- spotify-sync's "While it runs" still says each light goes back to Synapse or iCUE.
- openrgb-hookup's per-light cards still describe Synapse, the iCUE SDK and MSI Center.
- Version notes in page comments that name light-hive-server's versions (history).
- The Startup Star's self-test in `scripts/desktop-pets-20261011.cs` expects a `light-hive-server-<date>.exe` server,
  but RGBee's `server` line names Light Hive with OpenRGB's on main already (draft #554 also edits that file).

Claude Opus 5.5 (claude-opus-5-5), 2026-12-07.
