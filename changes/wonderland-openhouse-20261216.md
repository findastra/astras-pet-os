# openhouse, a launch option in Wonderland Launchpad (2026-12-16)

Astra, 2026-12-16: "put it in Rift Rabbit's Wonderland Launchpad as another launch option, show me the program".
openhouse ([YusufOzmen01/openhouse](https://github.com/YusufOzmen01/openhouse), MIT) is an open-source replacement for
SteamVR's Lighthouse tracking driver (the standard term: an ***OpenVR driver***, here a ***drop-in replacement*** for
SteamVR's `driver_lighthouse.dll`).

- **A tick, not a sixth mode.** openhouse changes how the Lighthouse devices are tracked, not how the head is lined up,
  so it works under every mode (1.0 to 1.4, 2.0 to 2.4). Each headset gets one tick, **openhouse (Lighthouse Driver)**,
  off until she ticks it (`scripts/vrchat-launch-panel-20261023.mjs`). Ticked, every mode's start list shows "openhouse,
  in place of SteamVR's Lighthouse driver" under SteamVR, since a driver runs inside SteamVR rather than opening on its own.
- **The Launch button sends it** as `openhouse: true/false` (`apps/pet-programs/vrchat-launcher-20261024.js`), never a
  name or a path.
- **The launcher only reads** which driver SteamVR has, and stops a launch whose tick does not match before anything
  opens, saying which button to press in openhouse's installer (findastra/rift-rabbit, branch
  `claude/wonderland-openhouse-20261216`). Installing and uninstalling stay in openhouse's own installer. Its writes
  outside its folders are unchanged; the one new grant is a read of SteamVR's Lighthouse driver file.
- **System Map:** openhouse is a planned program (layer 6, SteamVR driver), with Rift Rabbit managing it and the
  launcher reading its status (`system-map.json`), and an optional need in Rift Rabbit's entry (`pets.json`).
  Generated: `system-map-20261012.html`, `TOOLS-AND-TRICKS.md`, `apps/pet-programs/rift-rabbit-20261018.html`,
  `status/page-dates-20261208.json`.
- **Test:** `test/vrchat-launcher-test-20261024.mjs`, one tick per headset, a line in every mode, sent as true or false,
  still five modes per headset.

Not done: openhouse is not installed on Astra's PC; the Windows build of the launcher and a real launch are not verified
here. Ratings stay per mode, so a try with openhouse is told apart only by its note.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-16.
