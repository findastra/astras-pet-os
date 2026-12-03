# ShadowBroker: a third-party program of White Hat Lab (2026-11-20)

**Astra, 2026-11-20:** "https://github.com/BigBodyCobain/Shadowbroker Make this a third-party application on my White
Hat Weasel and download it."

## What changed

- `system-map.json`: a new third-party program node, `shadowbroker` (state `planned`: not installed on Astra's PC), and
  the link White Hat Lab → ShadowBroker. TOOLS-AND-TRICKS.md, the System Map and White Hat Lab's pet program page rebuilt.
- `pets.json`: White Hat Lab's `needs` lists it as optional.

## What ShadowBroker is (read from the quarantined copy, commit 3f786b1, never run)

A self-hosted OSINT map (AGPL-3.0, Next.js and FastAPI in Docker): aircraft, ships, satellites, outages, CISA KEV and
malware C2 feeds, a recon toolkit (DNS, WHOIS, BGP, CVE) and an optional Shodan connector. Its compose file binds ports
3000 and 8000 to 127.0.0.1 and refuses to start without an `ADMIN_KEY`. By default it joins a public peer-to-peer testnet
(`MESH_INFONET_FLEET_JOIN=true`), so it is set up with **`MESH_INFONET_FLEET_JOIN=false`** before the first run and never
joins it (Astra, 2026-12-03). Its agent command channel gives an agent read and write access to every layer; keep it off
until Iron Gates has a grant for it.

## Not done

- Not installed or run on Astra's PC (no computer was attached to this session). It is installed later, with Astra
  there (Astra, 2026-12-03); installing it needs Docker Desktop.
- No grant for it yet; its recon and Shodan tools follow White Hat Weasel's rule: Astra's own devices and network only.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-11-20.

## Rebuilt on 2026-12-02

Hub #402 held three changes; card 511 P1 (agent workflow fixes) split it in three pull requests on today's `main`, and
this is the second, ShadowBroker only, with the same node, link and `needs` entry. Not merged: adding a third-party
program waits on Astra's OK, and installing it needs Docker Desktop.

Rebuilt by Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-02.

## Merged on 2026-12-03

**Astra, 2026-12-03** (deck answer 12, "All recommended"): ShadowBroker is listed with `MESH_INFONET_FLEET_JOIN=false`,
and installed later, with Astra there. Every place that says how it is set up says both: its System Map node and its
link from White Hat Lab (`system-map.json`), White Hat Lab's `needs` (`pets.json`) and this file; White Hat Lab's page
and the System Map were rebuilt from them. Nothing was installed or run.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-03, card 511.
