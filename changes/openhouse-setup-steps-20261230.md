# openhouse: setup steps under its tick (2026-12-30)

Astra, 2026-12-30: "add this option out as a launch option", with
[Improving your Lighthouse Devices](https://gist.github.com/RozenixVR/5db98138fc3b05a35fd44e93782d6ee4) by RozenixVR.

- The guide's launchable part is openhouse, already a tick on this branch (`changes/wonderland-openhouse-20261216.md`).
  Each headset now has **Set up openhouse** under its switches: install, tick, launch, and Fix after a SteamVR update.
- Doorman and Borealis / Aurora are ***firmware***: flashed once onto dongles, trackers and controllers, with nothing to
  start at launch. They are explained and linked there, with their main warnings, and are not switches.
- Main merged in; the generated pages were rebuilt, not merged by hand.
- Test: `test/vrchat-launcher-test-20261024.mjs`, one more.

Not done: openhouse is not installed on Astra's PC by this change, and a real launch with it is not verified.

Claude Opus 5.6 (`claude-opus-5-6`), 2026-12-30.
