# Light Hive's summaries match what it does (2026-12-01)

Astra, 2026-12-01: "do a flash audit of the Lighthive program ... a critical analysis of if summaries are really
reflecting what that app is doing. And a perfect example is like literally the description in the Lighthive. It says
Govee next when we already have Govee hooked up."

Every Light Hive description was checked against light-hive-server's code and what the running server (1.87.0)
answered on `GET /lights` on 2026-12-01. Fixed at the source; the pages were rebuilt.

- **Quick summary** (`pet-programs.json` mini-descriptor and `pets.json` job): "the Razer mic and headset today, Govee
  next" becomes the lights it really reaches: Govee, Corsair, the Razer mic, headset and mouse pad, the APC64's pads;
  MSI not yet.
- **Weekly audit's need** (`pets.json`): "the brand and model of each light" is known; the open question is how to
  reach MSI's board lights (rgbee card 002). The L4 approvals box and the curious mood still show the old need until
  the Friendly Farmer's next merged round rewrites `status/pets-status.json` (last 2026-10-20).
- **API Fairy:** Govee's cloud key came through an API Fairy key request (2026-11-20) and works, so the link and the
  need say so ("planned" became "now").
- **Logitech G HUB:** "planned" said Light Hive would light Logitech gear; the only Logitech device is the BRIO webcam,
  with no lights. Now an idea, saying why.
- **light-hive-server** (`system-map.json`): 16 ms hardware floor, not 40 ms; lists DBD, rgb-experimenter, the APC64
  light player, the guest sleeper and phone audio; its link opened `main/server`, which does not exist (the server is
  only on rgbee's working branch), now the branch.
- **New device:** the Razer Goliathus Chroma mouse pad, Light Hive's own light since server 1.9.0, was missing.
- **APC64, Razer Chroma App, guest-sleeper-tool:** the APC64 link names the light player and rgb-experimenter; the
  Chroma link names the mouse pad; the guest sleeper's job names the Light Strip's guest-room sections.
- **Drum Dog's link:** "(RGBee v3)" removed, an old plan's version.
- **INTELLIGENCE-LEVELS.md:** RGBee's row said "today only the RGBee web app", "sending scenes to the real lights is
  planned" and "PC folder is not connected to its GitHub repo"; now the server, the eight tools, start at sign-in,
  and the real error: the server is on rgbee's working branch, not main.
- **Tool pages:** sync-my-lights said the server doesn't start at sign-in; spotify-sync said 40 ms and
  "findastra/rgbee#17, not merged yet".

Not changed here: `apps/rgbee-dbd-sync-20261129.html` (#506 open on it) and rgbee's server source (rgbee#32).

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-01.
