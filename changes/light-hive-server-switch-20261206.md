# Light Hive's two servers switch from their lights (2026-12-06)

Astra, 2026-12-06, looking at Light Hive's "Native programs": "what is going on with the light hive servers, I cant turn
the original on. make sure these buttons turn it on/off, and you cant operate both at once, so if you turn one on and
the other is on, the other automatically switches off".

What was wrong: Light Hive with OpenRGB stopped light-hive-server every 10 s, so the original could not stay on; and both
ON/OFF lights only kept a choice in the browser ("Nothing on the PC switches yet"), with the original's link still
`planned`, so its light said "off, not built yet" and the running OpenRGB server could show off.

- `system-map.json`: `server_switch` on the two server nodes (`original`, `openrgb`); rgbee → light-hive-server is `now`;
  both say one at a time.
- `scripts/pet-program-pages-20261018.mjs`: a node's `server_switch` becomes `data-server-switch` on its ON/OFF light,
  with its own title; `server-switch-20261206.js` loads only on a page that has one (Light Hive's).
- `apps/pet-programs/server-switch-20261206.js` (new): asks only the server that served the page (`GET /switch` says which
  is on; `POST /switch` turns the other on, which switches this one off as it starts; `POST /quit`, after a yes, turns it
  off) and follows to the other server's copy of the page, only if it is a Light Hive page on 127.0.0.1. Served any other
  way (a file, the website, a preview), both lights are off and a press says why. `pet-program-page-20261018.js` leaves
  these lights to it; its one-request rule stays.
- `test/server-switch-test-20261206.mjs` (new): the two nodes, the page's lights and script, and the script's only
  requests and only way out.

The servers' side is findastra/rgbee `claude/light-hive-server-switch-20261206` (light-hive-server 1.89.0, Light Hive
with OpenRGB 1.4.0). Checked on Astra's PC with both installed: pressing light-hive-server's light on the page the OpenRGB
server served started the original, stopped the OpenRGB server and OpenRGB, and opened the original's page; pressing
Light Hive with OpenRGB's light there switched back, and Razer (Chroma) and the K65 (iCUE) came back within about 10 s.
That test ran this branch's script on the live page by hand, since the servers serve the hub's main copy.

Claude Opus 5.5 (claude-opus-5-5), 2026-12-06.
