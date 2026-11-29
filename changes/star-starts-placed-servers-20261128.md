# Startup Star starts only the servers placed on its own device · 2026-11-28

Astra, 2026-11-28, "Yes, start step 2": step 2 of card 451 (one farm across all your devices, every pet once). Step 1
(#455) recorded which device runs each pet's server; Startup Star now follows that record.

- **Startup Star (`scripts/desktop-pets-20261011.cs`):**
  - It reads `host` next to each `server` in `pets.json`, and the devices in `hosts`.
  - It learns which device it is on from `farm-host-20261128.json` in the farm's own folder (schema
    `astras-pet-os-farm-host-v1`, one key, `host`, which must be one of `hosts`).
  - With no such file, a farm with one device is on that device, as every farm was until now. With two or more
    devices, the star starts no placed server. A file that names no device in `hosts` joins nothing.
  - Only the servers placed on this device are started at sign-in and taken over by the take-over pass. The Bug's
    start (Audio Rescue's server) and the pets' menu entries follow the same rule.
  - A server with no `host` (a farm whose `pets.json` is older than `hosts`) starts as before. So does every helper
    with no `server` line.
  - The star's menu has a new line above the background pets saying which device this computer is, or why no pet
    server starts here.
  - `pets.json` is read once per change into one piece, so the take-over pass (another thread) never sees half of it.
- **The star's `--self-test`** checks:
  - the device comes from the file, and only a one-device farm goes without one;
  - a wrong schema, a device not in `hosts`, a device name with different capitals or a broken file joins nothing;
  - a placed server starts only on its device, and one with no `host` starts anywhere;
  - every server in this `pets.json` names its host and the star reads it;
  - a computer that is not a server's device never starts it, while the helpers with no server still do.

  Three deliberate breaks of the code (sign-in ignoring placement, no file meaning any farm, device names
  compared loosely) each made the self-test fail.
- **test/pet-hosts-test-20261127.mjs:** a new test that the star reads `host` and its farm-host file from the farm's
  folder (never the pictures copy), and that sign-in, take-over, the Bug and the menu go through placement. It also
  checks that the star names no device outside its self-test, that `.gitignore` lists the file, and that the
  installer never copies it into a new farm.
- **.gitignore and the installer:** `farm-host-20261128.json` is this computer's own, like the farm lock. It is never
  committed, and the installer's copy (`/XF`) leaves it out, so a farm installed from Astra's hub folder can never
  claim her PC's device.
- **Wording:** the `hosts.about` line in `pets.json`, the amendment in `ASTRAS_PET_OS.md`, `AGENTS.md`,
  farm-security (the status is now "enforced" on Windows for the servers, "planned" for Linux and the lease),
  `MAKE-IT-YOURS.md` and the dev-mindset glossary (Host and Placement rows).
- **Card 451:** status, step 2 struck through, and what is left from it. That includes the rebuild on Astra's PC,
  which also brings card 460's Light Hive start, and the helpers that are not placed yet.

Still open:
- No lease (step 4): two computers whose files name the same device both start its servers.
- The Linux package does not read `host` (step 3).
- In the star's code, `Entry.Host` still means the pet whose program runs another's watch, not a device. It now
  says so in a comment.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-11-28. Card 451, pull request #PRNUMBER.
