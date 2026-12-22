# ShadowBroker on White Hat Lab's page, and White Hat Lab's L1 in Astra's order (2026-12-22)

**Astra, 2026-12-22:** "not working, I wanted to see it on the Pet Program too" (ShadowBroker), then, looking at the
page: "MacAttack should be under Devices, and the 3rd party programs section comes before the native tools, and
technically all devices I have, this thing looks over..."

## Why it was not working

ShadowBroker runs in Docker Desktop, and Docker Desktop had stopped (nothing in its logs said why; they only go back to
today). Docker Desktop was started again on her PC; ShadowBroker's two containers restart with it by themselves
(`restart: unless-stopped`), and its map answered again. Nothing in this repo starts Docker Desktop.

## What changed

- **ShadowBroker is installed, not planned** (`system-map.json`): its node is `now`, with `opens: "local:shadowbroker"`
  and a new `local_start` (how to start it when it is off), and its link from White Hat Lab is `now`. Its words no
  longer name its ports. `pets.json`: White Hat Lab's `needs` says it is installed, and a check records that it works
  (2026-12-22).
- **Its light and Open it** (`apps/pet-programs/local-services-20261222.js`, new): on any pet program page but Discord
  Tower's (which has its own), a 3rd party program with `opens: "local:<name>"` gets an ON/OFF light that is green
  while its address answers (a look on load and every 30 s, and on a press), and an Open it that opens it in a tab of
  its own, or says it is not running and how to start it. The address comes only from the page's gitignored
  `apps/<repo>-local-services-20261014.js` and must be `127.0.0.1` or `localhost` (docs/local-services-20261014.md).
  ShadowBroker's own page refuses to be shown inside another page (X-Frame-Options DENY, frame-ancestors 'none'), so
  the map itself cannot sit in the pill.
- `scripts/pet-program-pages-20261018.mjs`: `lights()` takes `local`, items carry `localStart`, the Open it button
  carries `data-start`, and the page loads the new script only where such a pill exists.
  `apps/pet-programs/pet-program-page-20261018.js` leaves these lights to it.
- **3rd party programs before native tools on White Hat Lab:** `TOOLS_FIRST` is empty. It held White Hat Lab since
  Astra's 2026-11-17 "port assessment must be first"; her newer word puts the programs first.
- **Every device she has is under Devices:** White Hat Lab has a `findings` link to every device on the System Map
  that is hers now (29 new links; groups show as their members, 42 devices on the page), leaving out accounts, the
  parts inside the Desktop PC and planned devices. The mini PC has no device node on main yet (hub #384 adds it).
- **MacAttack is under Devices:** the White Hat Lab → MacAttack 3rd party link (an idea) became its link to the MacBook
  MacAttack runs on, now named "Old MacBook Pro (MacAttack)"; its words moved with it, and the `third-party:macattack`
  check went with the link.
- `.pill-body` breaks long words, so `MESH_INFONET_FLEET_JOIN=false` stays inside its pill.
- `test/local-services-pills-test-20261222.mjs` (new); `test/pet-program-pages-test-20261018.mjs` knows the new
  script; INTELLIGENCE-LEVELS.md's White Hat Lab row and docs/local-services-20261014.md say what changed.

## Not done

- Nothing starts Docker Desktop from the page: when it is off, ShadowBroker's light is red and Open it says to start
  Docker Desktop.
- The new devices' second lights stay orange ("not checked yet") until each one is checked.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-22.
