# Light Hive with OpenRGB · 2026-12-01

Astra, 2026-12-01, after trying Light Hive in a Dead by Daylight match and finding it unreliable: shut Light Hive's own
server down and go with its OpenRGB copy. Then: "Give me the instructions for how to hook everything up with the
OpenRGB. And I want to see LightHive with OpenRGB as the title of this pet program. And the whole page needs to be
redone. So when you do this, look for systemic errors and things that you can fix."

## What changed

- **The name.** RGBee's pet program (#22) is **Light Hive with OpenRGB** in `pet-programs.json` (the one list of
  names), with a new summary that says what OpenRGB really reaches. Labels keep their `light-hive-v1.0-` prefix: they
  are ids, and the backlog and notes are keyed on them.
- **The page, redone from its data.** `system-map.json`:
  - Native programs: **light-hive-openrgb-server** (new, works today) and light-hive-server, now described as switched
    off on 2026-12-01; its link is `planned`.
  - Third-party programs: **OpenRGB** (new) with its link; iCUE, Synapse, Razer Chroma and MSI Center each say what they
    keep while Light Hive with OpenRGB runs.
  - Tools: each one says what it does through OpenRGB. guest-sleeper-tool, apc64-light-player-tool and
    rgbee-color-corrector need Govee Bluetooth, the APC64 or the strip's sections, which the OpenRGB version doesn't
    have, so they are `planned` with the reason. New **openrgb-hookup-tool**
    (`apps/rgbee-openrgb-hookup-20261201.html`): one card per light with the steps onto OpenRGB, or what keeps it, and
    a live tick for what OpenRGB reaches right now.
  - Devices: Razer Kraken Ultimate and Goliathus through OpenRGB; Govee lights through OpenRGB's Govee controller once
    LAN Control is on and their addresses are in OpenRGB (one colour each for the H61A0 and H619E); Corsair K65 PLUS,
    Razer Seiren V3 and APC64 not through OpenRGB; MSI board and memory stay with MSI Center.
- **Systemic fixes found on the way:**
  - DBD paused without saying so. The server plays DBD only while a Light Hive page is open (Astra, 2026-11-30), but
    the DBD pages asked only while on screen, so once the game covered them DBD stopped after 90 s. Both DBD pages now
    hold `/sync/watch` open (as spotify-sync's page does) and say "Paused: …" when it happens.
  - DBD Survivor LED Sync with Open RGB looked for itself under `/light-hive-openrgb/`, but the server serves
    `/light-hive/`, so served by the server it found no server. Fixed. Its "Hand back to Light Hive" button is gone (it
    restarted the server Astra shut down).
  - guest-sleeper-tool, served by the server itself, looked for the address file instead of using its own address.
  - Text that no longer matched the code: Light Hive's summary listed Govee, Corsair, the mic and the APC64 as reached;
    the DBD page's "Where it comes from" described the hand-back.
- Server-side fixes are in findastra/rgbee (light-hive-openrgb-server 1.1.0) and the Stream Deck key in
  findastra/deck-duck, each in its own pull request.

## Checked against

OpenRGB's source (gitlab.com/CalcProgrammer1/OpenRGB master, `Controllers/`, 2026-12-01), its 1.1 release
(2026-10-16) and the local build (`Astra's PetOS Data\rgbee\openrgb-build-20261127`), not memory; OpenRGB's devices
page still shows the 1.0rc3 list. The running server's `/lights` (OpenRGB reaches the Kraken Ultimate and the
Goliathus Extended).

- **Which server Startup Star starts (its own commit, so Astra can see it):** `pets.json` rgbee `server` is now
  `light-hive-with-openrgb-server-20261201.exe`. The hub's server rule (Astra, 2026-11-20; `test/pet-servers-test`)
  names a pet's server after its pet program, so the new name and the old server can't both stand. Merging this means
  the star starts Light Hive with OpenRGB at sign-in instead of Light Hive's own server. The file is installed by
  rgbee's `openrgb-server/build-light-hive-openrgb-server-20261201.ps1` into `Astra's PetOS Data\rgbee\server`.
- `pets.json` RGBee's job, audit question, needs (OpenRGB added; iCUE, Synapse, Razer Chroma and API Fairy say what
  they do now) and `INTELLIGENCE-LEVELS.md`'s row name.

## Not done

- The OpenRGB server 1.1.0 is built and tested but not installed on Astra's PC (the running one is 1.0.0, from
  `openrgb-dbd\light-hive-openrgb-server-20261201.exe`); after this merges, the star looks for the new file, so it
  has to be installed first.
- The OpenRGB version's own work (preserved from the uncommitted branch `claude/dbd-sync-openrgb-20261201`, first
  commit here) was never reviewed by a second assistant.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-01.
