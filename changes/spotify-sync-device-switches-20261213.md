# spotify-sync: Devices, with an On/Off switch on each · 2026-12-13

Astra, 2026-12-13, with the light show on and the keyboard dropping off USB now and then: "Change "Which device follows
which part of the song" to "Devices" and give an obvious "On/Off" switch next to each one."

`apps/rgbee-spotify-sync-20261127.html`:

- the section is called **Devices**;
- each device's box (Light Strip, Mirror, Squiggle, Keyboard, Razer mic and headset, Mouse pad, APC64) has a big ON/OFF
  switch at its top right: green and glowing when on, gray when off. Off dims the box, gives it a dashed edge and says
  in amber what Off does for that device:
  - Keyboard, Razer mic and headset, Mouse pad: it holds one steady color (the first Palette color, at Brightness) and
    Light Hive sends it nothing more;
  - Light Strip, Mirror, Squiggle: Light Hive sends it nothing and lets go of it, Bluetooth too, so the Govee app can
    reach it;
  - APC64: back to Ableton;
- Off counts in every light show, DBD's too, until the switch is turned back on;
- the switches go to Light Hive as `light_on` (each device `true` or `false`, every device on to start). Light Hive with
  OpenRGB 1.12.0 (findastra/rgbee, branch `claude/light-hive-device-switches-20261213`, on top of rgbee#44) saves and
  honors them. With an older Light Hive the switches show but can't be moved, and an amber line under the intro says
  they start working once 1.12.0 is installed;
- Reset to default leaves the switches as they are, like every brightness.

`test/rgbee-spotify-sync-device-switches-test-20261213.mjs` checks the heading, that every device and the APC64 get a
switch, what a click sends, that every device starts on, that the switches wait for a Light Hive with `light_on`, and
that Reset keeps them.

Stacked on hub #654 (the mouse pad's Follows menu, the same page): merge #654 first.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-13.
