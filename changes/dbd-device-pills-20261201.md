# DBD Survivor LED Sync in Light Hive: both + pills, yellow (2026-12-01)

Astra, 2026-12-01: "request another device and then add your own device should be there and in yellow".
DBD Survivor LED Sync's own page (findastra/dbd-survivor-led-sync) got **+ Add your own device** and yellow + pills after
Light Hive's copy, `apps/rgbee-dbd-sync-20261129.html`, was last changed. This brings them over:

- **+ Add your own device** (yellow) opens a panel: brand (Govee, Razer Chroma, Corsair iCUE, Akai APC64 or Custom),
  exact model and what it is, with plain setup steps for that brand. **Add to my list** puts it after the devices Light
  Hive already lights, kept in this browser; hover it and press × to take it off.
- **+ Request another device** is yellow too and still emails Astra with the questions filled in.
- The effects paragraph's last sentences say so.

The devices Light Hive already lights stay as they were (her real models). The standalone page's own copy had a bug that
hid every pill (`PROGRAM_FOLDER` never defined); fixed there in findastra/dbd-survivor-led-sync#1. Here the Corsair step
points at Light Hive's server folder.

Checked in the browser pane on Light Hive's own address: both pills yellow, the panel opens with five Govee steps, a
device is added and taken off again, no console errors.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-01.
