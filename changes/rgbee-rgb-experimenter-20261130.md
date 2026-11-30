# rgb-experimenter: Light Hive's pattern lab (2026-11-30)

Astra, 2026-11-30: "make another tool called rgb-experimenter and its just like the list of lights we made for the
DBD tool, but its organized per device and lists stuff below, I want to try to make new patterns. Can you pre load it
with patterns you get from govee, or corsair for keyboard, etc."

## What changed

- New tool page `apps/rgbee-rgb-experimenter-20261130.html`, in Light Hive's tool box after dbd-sync, made to look like dbd-sync: one chart row per light. Each light
  Light Hive reaches has its own row, and Edit opens under it:
  - an editor: the kind of pattern, its colours, its speed and its brightness;
  - a moving preview of the pattern;
  - Play, Stop and Save as mine;
  - below the editor, ready-made patterns for that device. They are modelled on iCUE's effects for the keyboard,
    Synapse's for the Razer lights and Govee's for the Govee lights. On the Govee lights, Govee's own effects are also
    listed by name, read live from Govee.
- MAKIMA has a card that says it is not connected yet.
- Needs light-hive-server 1.49.0 (findastra/rgbee, branch `claude/light-hive-corsair-20261126`):
  - GET and POST `/experiment`, and the theme `rgb-experimenter`.
  - 15 pattern kinds.
  - The keyboard is drawn by key position, the Strip and Squiggle by their 15 Bluetooth sections, and the APC64 by
    pad.
- Registered in `system-map.json`; the generated pages were rebuilt.

## Checked live (2026-11-30)

- light-hive-server 1.49.1 installed. It turns rgb-experimenter back on after a restart, and it re-sends a steady
  picture every 3 s (every 30 s through Govee's cloud), so iCUE or Synapse get it back after they restart.
- Every light set to "Same on every light", dim purple #1a0033. The keyboard, the Strip and the Mirror reported it
  back; Astra confirmed by eye the Razer mic, headset, mousepad and the APC64 pads.

## Not done yet

- Stacked on findastra/astras-pet-os#470 (dbd-sync), which merges first.
- MAKIMA's MSI lights: Mystic Light SDK lists no LEDs for its board; the OpenRGB test (rgbee card 002) is next.

Claude Opus 5.5 (claude-opus-5-5).
