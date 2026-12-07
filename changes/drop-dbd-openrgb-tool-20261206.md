# Light Hive: the DBD Survivor LED Sync with Open RGB tool is gone (2026-12-06)

Astra, 2026-12-06: "we need to get rid of the DBD with OpenRGB tools since the whole page is geared toward OpenRGB."

- `system-map.json`: the `dbd-sync-openrgb-tool` node (`dbd-survivor-led-sync-with-open-rgb`) is removed. The remaining
  DBD tool, `dbd-survivor-led-sync`, no longer points to it; it talks to whichever Light Hive server runs, so it reaches
  Light Hive with OpenRGB.
- `apps/rgbee-dbd-sync-openrgb-20261201.html` is deleted (nothing linked to it after that; git keeps it).
- Rebuilt: Light Hive's page, the System Map, `TOOLS-AND-TRICKS.md`, the markdown pets. `npm test`: 625 pass, 0 fail.

Claude Opus 5.5 (claude-opus-5-5), 2026-12-06.
