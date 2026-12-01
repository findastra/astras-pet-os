# APC64 Light Player, a new Light Hive tool (2026-12-01)

Astra, 2026-12-01: "add another tool entirely on here called APC64 Light Player, and we're gonna hook up a different
effect to each one of these buttons on the grid that makes sense in a way".

- apps/rgbee-apc64-light-player-tool-20261201.html: an on/off switch and the APC64's 8 x 8 grid. Columns are her
  colours (red, orange, yellow, green, blue, purple, pink, white), rows are effects (solid, strobe 8 / 30 / 120 Hz,
  pulse, sparkle, ramp up, ramp down). Clicking a pad plays it for 0.6 s; the pad held on the APC64 lights up here.
- system-map.json: the tool, under Light Hive, after guest-sleeper-tool.
- Server side: light-hive-server 1.73.0 (findastra/rgbee#29) reads the pads over the APC64's MIDI in and plays each
  held pad on every light until it is let go.

Claude Opus 5.5 (claude-opus-5-5), 2026-12-01.
