# 451: One farm across all your devices, every pet once

status: open. #451 merged 2026-11-27 (039db1e7); step 1, #455, merged 2026-11-27 (1f21d926), and the two skills installed after each; step 2 is hub #465, waiting on Astra's merge; steps 3 and 4 next, one pull request each, each with her OK
for: any
implementer: Claude Opus 5.5 (`claude-opus-5-5`), 2026-11-27
reviewer: Astra

Astra, 2026-11-27, with a home server next to her desktop PC: "We dont want duplicate pets right? This Pet OS is
being designed so pets can live across devices in a unified group of devices right? That only makes sense." Then
"Yes, start step 1" (the words-first pull request), "Yes, merge #451", "Yes, start it" (step 1 below), "yes" to
"Merge #455?", and on 2026-11-28 "Yes, start step 2".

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
   - On Astra's PC after the merge (not while she sleeps): write `farm-host-20261128.json` in the hub folder naming
     `windows-pc`, then rebuild and restart the star. That rebuild also brings card 460's Light Hive start (its own
     "After the merge" steps are not done yet), so follow card 460's steps once for both.
   - The helpers with no `server` line yet (Live Sync, the pet chat helper, the three Discord presences, Desktop
     Commander, the Flash Audit helper, pet-moods, Chat Rat's server and Flowsheet Flamingo's look) still start on
     every computer's star. Each is placed when it gets its server (Flash Audit A72) or is marked as one per device.
3. **The Linux package joins a farm instead of making one:** a host agent that runs only the servers placed on that
   host. This comes before any part of Astra's PetOS goes on the home server.
4. **Phase 8 proper:** leases (one copy at a time), heartbeats, "runs on" on the Farm's cards, the farm lock listing
   hosts, and PLAN decision 6 (where the Farm itself runs), best decided after the home server's Ubuntu install.
5. ~~**After #451 merges:** install dev-mindset and farm-security.~~ Done 2026-11-27, and again after #455. After
   #465 merges, install them again (both change in it).

## Rule until then

Never install the Linux package on the home server or on any other of Astra's devices. Startup Star goes on another
Windows device only after that device has joined `hosts` (Astra's OK) and has its own `farm-host-20261128.json`;
with no lease yet (step 4), never copy one computer's farm-host file to another. Working on the home server over
SSH (the Astra Wisp setup) installs no pets.
