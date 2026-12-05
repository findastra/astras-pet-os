# 451: One farm across all your devices, every pet once

status: open (the rename to "orchestrator" is built, Astra's answer 13, 2026-12-03: it merges with a Startup Star rebuild, in one sitting with Astra; also left: step 3, a Linux package joins a farm, and step 4, leases and heartbeats)
for: any
implementer: Claude Opus 5.5 (`claude-opus-5-5`), 2026-11-27
reviewer: Astra

Astra, 2026-11-27, with a home server next to her desktop PC: "We dont want duplicate pets right? This Pet OS is
being designed so pets can live across devices in a unified group of devices right? That only makes sense." Then
"Yes, start step 1" (the words-first pull request), "Yes, merge #451", "Yes, start it" (step 1 below), "yes" to
"Merge #455?", on 2026-11-28 "Yes, start step 2", and on 2026-11-30 "im ready lets do this" (merge #465 and roll it
out) and "I need visibility somehow of where helpers are" (she chose The Farm's page).

Devices in this hub are named by their kind only ("Desktop PC", "Home server"), never a model, computer name or
address (PROTECTION-RINGS.md, known gap 12); the details are in White Hat Weasel's private `devices.md`.

## What I did

- Hub #451 (`claude/one-farm-many-devices-20261127`), docs only, **merged 2026-11-27** as `039db1e7`: the 2026-11-27
  amendment at the top of `ASTRAS_PET_OS.md`, glossary rows in `skills/dev-mindset/SKILL.md`, section 3 of
  `skills/farm-security/SKILL.md`, `AGENTS.md`, `MAKE-IT-YOURS.md` and `docs/migration/PLAN.md`. Details:
  [changes/one-farm-many-devices-20261127.md](../changes/one-farm-many-devices-20261127.md). `npm test` on the
  branch: 536 tests, 530 pass, 0 fail, 6 skipped. dev-mindset and farm-security installed in both seats with Luna's
  Log's `skill-install-tool` right after the merge.
- Hub #455 (`claude/pet-hosts-20261127`), step 1: `hosts` in `pets.json` (only `windows-pc`, the System Map's
  "Desktop PC", for now) and `"host": "windows-pc"` next to all 10 `server` lines; `test/pet-hosts-test-20261127.mjs`.
  Details: [changes/pet-hosts-20261127.md](../changes/pet-hosts-20261127.md). **Merged 2026-11-27** as `1f21d926`;
  dev-mindset and farm-security installed again (check 4/4).
- Hub #465 (`claude/star-starts-placed-servers-20261128`), step 2: Startup Star starts only the servers placed on
  its own device. It reads `host` next to each `server`, and its own device from `farm-host-20261128.json` in the
  farm's folder (never committed, never copied into a new install); with no such file, a farm with one device is
  on it, and with two or more devices the star starts no placed server. The sign-in starts, the take-over pass,
  the Bug's start and the menu all follow it, and the menu says which device this is. Helpers with no `server`
  line start everywhere, as before. Details: [changes/star-starts-placed-servers-20261128.md](../changes/star-starts-placed-servers-20261128.md).
- **#465 merged 2026-11-30** as `8d45f9f1` and rolled out that night (00:15 to 00:18, Denver):
  - `farm-host-20261128.json` naming `windows-pc` written in the hub folder;
  - the old star kept as `bin\desktop-pets-before-placed-servers-20261130.exe`, then the star rebuilt, its
    self-test passing on the hub, and restarted from its scheduled task;
  - all 10 servers and helpers taken over by the new star; Light Hive's server not stopped, and it answered;
  - dev-mindset and farm-security installed again (check 4/4).

  Card 460's rebuild had already been done on 2026-11-29.
- Hub #473 (`claude/where-it-runs-20261130`): every other program the star starts is placed in `pets.json`
  `helpers` (Live Sync on every device, the rest on `windows-pc`). The star follows it, and The Farm's page has a
  where-it-runs box (one square per device, its pet servers and helpers, then every device). Details:
  [changes/where-it-runs-20261130.md](../changes/where-it-runs-20261130.md).
- Ownership of the star's file: `docs/migration/PLAN.md`'s table (2026-10-11) still names Codex for
  `scripts/desktop-pets-*.cs`, but 38 of the file's last 40 commits are Claude chats', card 460 released it on
  2026-11-28, and no open pull request or Codex branch has touched it since 2026-10-17 (`codex/yellow-phone-20261015`).
- Found while checking (origin/main `8321cca9`), the parts that still treat one computer as one farm:
  - `linux/astras-pet-os-20261019.sh` makes a new farm in `~/.local/share/astras-pet-os` on any Linux computer.
  - Startup Star (`scripts/desktop-pets-20261011.cs`) starts every `server` in `pets.json` on the PC it runs on (fixed by
    step 2).
  - `pets.json` had `needs.os` (where a pet can run) but nothing for where it runs (fixed by step 1).
  - The farm lock lives in one install folder.
  - The Friendly Farmer's `role: "host"` (`pets.json` and 10 other files) now collides with real hosts.

## Not done (in this order, one pull request each)

1. ~~**Hosts in the registry.**~~ Hub #455. Left from it: Astra's answer on whether `role: "host"` becomes
   `orchestrator` (proposed, not decided; its own pull request if yes). The home server joins `hosts` when it has a
   System Map node (draft #384 adds a "Home server" node) and something is placed on it.
2. ~~**Startup Star starts only what is placed on its own PC.**~~ Hub #465. Left from it:
   - ~~On Astra's PC after the merge: the farm-host file, then rebuild and restart the star.~~ Done 2026-11-30.
   - ~~The helpers with no `server` line yet still start on every computer's star.~~ Placed in `helpers`, hub
     #473. A helper that gets its own server (Flash Audit A72) moves to its `server` line.
3. **The Linux package joins a farm instead of making one:** a host agent that runs only the servers placed on that
   host. This comes before any part of Astra's PetOS goes on the home server.
4. **Phase 8 proper:** leases (one copy at a time), heartbeats, "runs on" on the Farm's cards, the farm lock listing
   hosts, and PLAN decision 6 (where the Farm itself runs), best decided after the home server's Ubuntu install.
5. ~~**After #451 merges:** install dev-mindset and farm-security.~~ Done 2026-11-27, again after #455, and after
   #465 (2026-11-30). After #473 merges, install them again (both change in it).

## Rule until then

Never install the Linux package on the home server or on any other of Astra's devices. Startup Star goes on another
Windows device only after that device has joined `hosts` (Astra's OK) and has its own `farm-host-20261128.json`;
with no lease yet (step 4), never copy one computer's farm-host file to another. Working on the home server over
SSH (the Astra Wisp setup) installs no pets.

## 2026-12-03: the role "host" becomes "orchestrator" (built, not merged)

Astra's answer 13 to the 2026-12-01 deck (2026-12-03, all recommended): the Farmer's role is renamed "orchestrator" in
its own pull request. Built by Claude Opus 5.5 (`claude-opus-5-5`), a helper of the card 511 chat, on
`claude/farmer-role-orchestrator-20261203`: `pets.json`, the registry check (`scripts/lib.mjs` `ROLES`), every script
that finds the Farmer by his role, the System Map's node type (`system-map.json` types, rings, layers and the four
`type:host` grants; the map template and builder), the installer, the Farmer's desk, PET-WORDS.md, the gap analysis
and the tests. Record: `changes/farmer-role-orchestrator-20261203.md`.

**Why it is not merged yet:** Startup Star finds the Farmer by `role` when it starts (`LoadPets` in
`scripts/desktop-pets-20261011.cs`). The star running now was built from the old code, which looks for "host" only, so
after this merges it would stop at its next start ("The desktop pets need their Farmer"). The new star code reads both
names. So it merges in one sitting with Astra: merge, rebuild the star (`build-desktop-pets-20261011.ps1`, its
self-test) and restart it, as #465 was rolled out on 2026-11-30.

**Left for phase P5 (card 511):** AGENTS.md ("The Farmer is the only `role: "host"`", "Today that is the host, the
Friendly Farmer") and `skills/dev-mindset/SKILL.md` still say host; those files are P5's.
