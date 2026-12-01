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

## Our own drivers (later the same day)

Astra, 2026-12-01: "we were going to make our own drivers for all of this stuff if it wasn't available ... the microphone
and the mouse pad are not [synced] ... the drum pad ... the keyboard, or the mirror, or the squiggle, or the light
strip. If I need those drivers ... do it all for me, please." light-hive-with-openrgb-server 1.2.0 (findastra/rgbee#34)
switches Light Hive's own drivers back on where OpenRGB has none: Razer's Chroma library while Synapse runs (headset,
Seiren mic, mouse pad; OpenRGB then leaves the Razers alone, since Synapse undid its writes to the mouse pad), iCUE's SDK
(K65 PLUS), Govee on the home network, Bluetooth and cloud, the APC64 in DAW mode. The page follows: every tool works
again (guest-sleeper, APC64 light player, colour corrector back to "works today"), every device link names its route,
the hookup tool ticks each light from its own driver's live status, and the DBD page lists every device again. MSI's
board is held: it ignores OpenRGB, so MSI Center keeps it.

Tested on Astra's PC with 1.2.0 installed: a DBD Test moment (`gen`) and one dim red. The keyboard read back `#190000`
on all 81 keys; Chroma `ok` with its session open; Govee 2 lights on the home network, 3 by Bluetooth, the cloud `ok`
for all three; the APC64 `showing`. Nothing was checked by eye.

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

- 1.2.0 is installed and running on Astra's PC (`rgbee\server\light-hive-with-openrgb-server-20261201.exe`), from
  rgbee#34's branch, ahead of its merge. iCUE doesn't start at sign-in yet (the keyboard needs it): Astra's call.
- No light was checked by eye; the Razer and Govee results are the drivers' own answers.
- The OpenRGB version's own work (preserved from the uncommitted branch `claude/dbd-sync-openrgb-20261201`, first
  commit here) was never reviewed by a second assistant.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-01.
