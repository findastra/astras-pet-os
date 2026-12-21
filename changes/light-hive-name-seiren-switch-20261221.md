# Light Hive's plain name and the Seiren mic's switch (2026-12-21)

Astra, 2026-12-21: "theres not a button for the razor sieren mic on the Light Hive. Also chagne the name to just plain
Light Hive."

- **Name:** RGBee's program is "Light Hive" in `pet-programs.json` (was "Light Hive with OpenRGB"), and in every page,
  test, script comment and generated file (`npm run build`). `changes/` and `handoffs/` keep the old name as history.
- **The server's file keeps its name,** `light-hive-with-openrgb-server-20261201.exe`: `light-hive-server-` is the
  first server's own name, which rgbee's one-at-a-time switch uses to tell the two apart. `test/pet-servers-test-20261120.mjs`
  names that one exception. Renaming the file waits on Astra.
- **Seiren mic switch:** the Spotify Sync page's Razer box gets a "Seiren mic" row with its own On/Off
  (`light_on.seiren`). It works with Light Hive 1.16.0 (findastra/rgbee, the drum-pad fix PR); an older Light Hive
  ignores the key.
- Checks: `npm test`, 802 pass, 0 fail.

Claude Opus 5.5 (claude-opus-5-5).
