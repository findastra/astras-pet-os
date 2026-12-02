---
status: open. Rounds 1, 14, 3 and 8 done (easiest first since 2026-11-19, one at a time); A72 (own server) added 2026-11-20 and answered (one server per pet, named once in pets.json); renames under way: Benchmark Rock done (benchmark-rock#15 + hub #408 merged, rebuilt on her PC); Kernel Grove done (kernel-grove#11 + hub #411 merged, rebuilt on her PC); White Hat Lab done (hub #425 merged 2026-11-21, rebuilt on her PC: the port watch is `scripts/white-hat-lab-server-20261120.mjs`, with its own Quit); Wonderland Launchpad done (rift-rabbit#17 + hub #431 merged, rebuilt on her PC 2026-11-25: the star runs `wonderland-launchpad-server-20261121.exe`); Workflow Whirlpool's and PC Master Race's servers were made already named by other chats (2026-11-21, listed on the A72 sheet); Log Den's three merged 2026-11-27 with her OK ("go ahead"): log-den#17, packet-river#18, evidence-locker#17 + hub #443 (`log-den-server-20261126.exe` still runs Packet Piranha's and Forensic Ferret's watches; switched on her PC 2026-11-27); Audio Rescue done 2026-11-27 (voicemeeter-bug#16 + hub #450 merged, swapped on her PC: the star runs `audio-rescue-server-20261127.exe`); Light Hive's `server` line in (#460, 2026-11-28, RGBee chat); Discord Tower's join held 2026-11-27 (Astra: "Wait for Codex") and unblocked 2026-11-30: Codex's ai-discord-presence#61, ableton-live-discord-presence#3 and discord-tower#7 all merged, so the join was built on top of them the same day: discord-tower#10 + hub #481 merged 2026-12-01 with her OK ("Merge rows 1–9") and switched on her PC the same day; next The Farm's join (unblocked since the walk merged as #476; handed to a fresh Claude chat 2026-12-01, waiting on her go-ahead); since 2026-11-30 two chats work on the Flash Audit (see "Two chats" below); round 9 (Nest Egg) done 2026-11-30 (finance-finch#10 + #7 and hub #480 merged 2026-12-01); then rounds 13, 15, 17; #372 merged 2026-11-26 with her OK ("Yes, merge #372"), so later rounds and renames go in new pull requests
for: any
from: Claude Opus 5.5 (claude-opus-5-5), 2026-11-16
needs: round 1's decisions from Astra (listed on its card); one assistant at a time on the rounds
---
## Task

Astra, 2026-11-16: "I want you to get a flash when going into your apps. I want every item to be done through a flash
audit. Let's start with item one. All 85 items. Go. Also, show me the whole list of items on the flash audit."

The items are the pet programs in `pet-programs.json` by number: 86 of them, numbered 1 to 87, because 85 is free
(Reactor Raccoon's seed is #245, still open). Each gets all 71 checks of the matrix.

## What I did

- Ran the Flash Audit Run over every pet program, through the helper on her PC (`POST /run`, 08:30 to 08:50 UTC, exit
  0). It is saved, cleaned with `redactData`, at `docs/flash-audit-rounds-20261116/ledger-main.json`, and The Farm's
  page shows it after `npm run build`.
- `docs/flash-audit-rounds-20261116/README.md` holds the whole list: the 71 checks in order, and every item with what
  the Run and the template check found. It is built by a scratch script, not a repo script; rebuild it by hand from
  the ledger after each round.
- Round 1, The Farm: all 71 checks, `round-01-astras-pet-os-20261116.md`. The no-decision fixes are in this PR: the
  `pet.json` audit block (A16), the README credit (A15) and the A57 rule wording (A57).
- What the Run found, by number of items: A18 84, A16 79, A10 76, A55 74, A01 46, A59 42, A09 40, A15 28, A54 22,
  A17 16, A31 11, A56 8, A14 6, A26 6, A07 4, A13 2. A26 is personal `C:\Users` paths in six private repos: lunas-log,
  kernel-grove, white-hat-lab (its scans), ai-doghouse, pc-master-race and the-pilot-plant.

## Not done / next

- **Two chats, 2026-11-30** (Astra: "theres a new flash audit happening, pass whatever notes you have to the other chat
  or work in tandem"). Two Claude chats, agreed between them the same day:
  - **Flash Audit B** builds the Friendly Farmer's nonstop Flash Audit walk on `claude/flash-audit-walk-20261130`: a
    timed tool of The Farm inside the Flash Audit helper. Started with the helper (`--background`), it runs the
    read-only auditor on one pet program every 3 minutes (about 35 s and 47 GitHub requests each, about 940 requests
    an hour). Results stay on her PC in `Astra's PetOS Data\astras-pet-os\flash-audit`, and a new page shows the walk
    like Ghost Protocol's checklist. B's files: the walk script, page and test, `scripts/flash-audit-helper-20261108.mjs`,
    `system-map.json` (a new node and two job texts), `scheduled-tasks/farm-flash-audit-weekly/SKILL.md`, The Farm's row
    in `INTELLIGENCE-LEVELS.md`, its changes file and the rebuilt generated files.
  - **Flash Audit A** keeps A72 ("Its own server") and this card's status line and the A72 sheet: Discord Tower's join
    built 2026-11-30 (discord-tower#10 + hub #481). The Farm's join waited until B's walk merged (#476, 2026-11-30),
    because it moves the Flash Audit helper: keep the walk in it (`createHelper({ walk: true })`, started on
    'listening', stopped on 'close'), with no server of its own. Chat Stack waits on her chat-rat folder, which is still on Codex's branch.
  - 2026-11-30, Flash Audit A (Astra: "Yes, round 9"): round 9, Nest Egg, done while #473 and #476 waited:
    `round-09-finance-finch-20261130.md` and finance-finch#10, the same case and fixes as round 8.
  - 2026-12-01, Flash Audit A (Astra: "Merge rows 1–9"): health-hummy#10 + #7 and finance-finch#10 + #7 merged, both
    #6 closed, hub #480 (round 9's record) merged. discord-tower#10 + hub #481 merged and switched on her PC: Startup
    Star runs `discord-tower-server-20261130.mjs` as one node process holding Damsel's presence controls and the three
    presences (each came back in Automatic); the star before the switch is kept as
    `bin/desktop-pets-before-discord-tower-server-20261201.exe`. No presence tray icons show, only the star's, as her
    rule wants; not looked into further.
  - **Handoff, 2026-12-01** (Astra: "hand this off and start a fresh chat"): Flash Audit A's open work moves to a fresh
    Claude chat, and with it this card's status line and the A72 sheet. State: nothing in progress, no open pull
    request, no uncommitted work. Next action: ask Astra "Start The Farm's join next?" and build it only on her yes,
    from current `main` (the Flash Audit helper keeps the walk; this card's and the A72 sheet's records move with it).
    Then Chat Stack, which waits on her chat-rat folder. Still open from rounds 8 and 9: the planned `v0.1.1` tag, and
    registering each desk's public hub copy as `interface_live_url` (Puffer, Health Hummy, Finance Finch).
  - The other rounds by hand (13 Discord Tower, 15 Bass & Biscuits, 17 Am I a Ghost?) have no chat yet; the
    walk's results will feed them. One writer per file: a round's chat writes its own `round-NN-<repo>-<date>.md`
    and adds its own dated bullet here.
  - From B: the Saturday task `farm-flash-audit-weekly` never finished (both runs, 2026-11-21 and 2026-11-28, stopped
    at their first permission prompt), so The Farm's checks still show the 2026-11-16 Run. The auditor writes nothing
    for item 1 alone, so the walk asks for "1,<first pet>" at the start of each lap.

  What a new Flash Audit chat needs:
  - Run one item with `node scripts/idle-flash-audit-20261017.mjs <out> <number>` (about 30 s, no helper needed).
    Set `FLASH_PREFLIGHT` to Goldfish's PC-folder `scripts/flash-audit-local-20261015.mjs` (only on Codex's
    `codex/l3-activity-20261016`), or Goldfish's checks come out Not verified. Items 1 and 2 are not in the Run.
  - Rounds done: 1, 14, 3, 8 and 9 (round 8's health-hummy#10 and #7 and round 9's finance-finch#10 and #7 still
    wait for her merge, and each repo's #6 for her close), and 67, White Hat Lab (another chat, 2026-11-27; her answers to its deck are in hub #456, open).
  - Hub tests need an LF checkout (`core.autocrlf=false`). When other chats run tests, the pet-chat-helper and
    click-check browser tests can time out; they pass when run alone.
  - Never suggest the `pet-app` topic. The art checks (A02 to A05, A61) stay Not verified until the redraw lands.
    Mind the A10 trap below. Never write ports or personal paths in hub files.
  - Merge asks (Astra, 2026-11-27): for each pull request, lead with what changes for her, what she will see or what
    runs differently, and say which merge changes her PC.
  - On her PC, Live Sync restarts Startup Star when `main` changes but does not rebuild it. To put new star code in,
    quit it (`--quit`), run the hub's `build-desktop-pets-20261011.ps1`, and start it from its scheduled task.
- **2026-11-19: easiest first, one item at a time** (Astra: "ChatGPT is doing another art redraw right now. So we are
  going to be waiting for that. But in the meantime, let's roll through the easiest ones first and get going. I want
  to do one item at a time."). Easiest = the fewest Run and page findings once the art checks and the `pet-app` topic
  are set aside. Round 14 (Portfolio Puffer), round 3 (Data Dealer, data-dealer#18) and round 8 (The Nectar Nest,
  health-hummy#10) are done, and round 9 (Nest Egg, finance-finch#10) since 2026-11-30. The next ones are 13 Discord
  Tower, 15 Bass & Biscuits and 17 Am I a Ghost?. A10 trap (round 8): a desk whose copy is on the hub's public site (`apps/<repo>-*.html`) still counts as
  Missing when `pets.json` has no `interface_live_url` (only 4 of 23 do). Check the copy before writing "no hosted
  address". Run the auditor again for
  the one item first (`node scripts/idle-flash-audit-20261017.mjs <out> <number>`, a few seconds). Set
  `FLASH_PREFLIGHT` to Goldfish's `scripts/flash-audit-local-20261015.mjs` in her PC folder: that file is only on
  Codex's `codex/l3-activity-20261016`, not on Goldfish's `main`. Without it, the Goldfish checks come out Not
  verified. Reuse fixes already waiting in that repo's open pull requests (round 14: portfolio-puffer#9 had the credit
  fix; round 3: data-dealer#10 and #12).
- **A72, Its own server (Astra, 2026-11-20: "every pet gets its own server ... so we can end separate ones of them at
  a time on demand ... named after their pet program, and then dash server dash the date"; "I want that to be the
  next thing you check for").** The row is in the matrix after A21, and the owner note is at the end of
  `docs/flash-audit-20261014.md`. The first pass covers every item at once: `a72-own-servers-20261120.md`, a dry run
  of 18 servers in 12 pet programs, with no ports written (the hub is public). Her answers, the same day: "I want the
  one server per pet, I dont care if [it] stops stuff together. cant have that many [running]. all recommended
  everything else". So a pet with several background jobs joins them into one server (The Farm's four, Discord Tower's
  three; 10 servers in all), and each name is written once, as `server` in its `pets.json` entry, which the star reads
  (`BackgroundPets.Servers`). The renames go easiest first, each a repo PR plus a hub PR, then a rebuild on her PC:
  Benchmark Rock (benchmark-rock#15 and hub #408, merged 2026-11-20 with her OK and rebuilt on her PC: the star runs `benchmark-rock-server-20261120.exe`; the old star is `bin/desktop-pets-before-own-servers-20261120.exe`), then Kernel Grove (kernel-grove#11 and hub #411, merged 2026-11-20 with her OK ("Yes, merge both") and rebuilt on her PC: same pattern, a third build copy `bin/kernel-grove-server-20261120.exe`, which Kernel Koala's Start item runs when she asks; the old star is `bin/desktop-pets-before-kernel-grove-server-20261120.exe`), White Hat Lab (hub #425, merged 2026-11-21 with her OK ("Yes, merge it") and rebuilt on her PC; the old star is `bin/desktop-pets-before-white-hat-lab-server-20261121.exe`: the port watch renamed to `scripts/white-hat-lab-server-20261120.mjs`, kept in the hub because the hub carries White Hat Lab's tools, so its `server` path is inside the hub; Quit in his star menu; on the PC the old port watch is stopped by hand, since it has no Quit), Wonderland Launchpad (rift-rabbit#17 and hub #431, after her "Yes,
  Wonderland", merged with her "Yes, merge both": #17 on 2026-11-21, #431 on 2026-11-25, then rebuilt on her PC; the old
  launcher copies are in `program\before-20261121` and the old star is
  `bin/desktop-pets-before-wonderland-launchpad-server-20261125.exe`: the launcher becomes `wonderland-launchpad-server-20261121.exe`, dated the day it was updated, no third
  copy since it has no window; `server` is a plain file name in its install folder `Astra's PetOS Data\rift-rabbit\program`;
  the Weasel now knows every named server from pets.json; the Launch buttons name no file), Log Den's three
  together, Audio Rescue, Discord Tower's join, The Farm's join (pet chat is C#, so it is written again in Node). Keep
  off Light Hive's (another chat's uncommitted work in rgbee) and Chat Stack's (her folder is on Codex's branch) until
  those land.
- Fixed on `main` by 2026-11-20: the public-safety failure from #385 (the port-watch test's made-up home folder). It
  passes again on this branch after merging `main`.
- **Rounds in number order (the plan before 2026-11-19), one item at a time.** For each one: read the pet's repo rules, open its page
  (show-pet-panel), and take the Run's rows from the ledger. Then do the by-hand checks the way round 1 did (art, folder
  icon, topics, data folder, lists, tutorials, the live checks marked Not verified). Write
  `round-NN-<repo>-20261116.md` (or the day's date), fix the grey ones on a branch per repo, and put the blue ones on
  the card.
- Program 2 (GitHub Goldfish) is not in the Run: the auditor starts at 3. Its round needs the auditor's checks by hand.
- Round 1's decisions wait on Astra: the retired word "pet app", still the GitHub topic every pet repo carries (#256,
  question 1), the folder icons under the old-name folder, `data_folder`, `FARMER_TOKEN`, the v0.4.0-beta release,
  and the older open pull requests. Never suggest adding the `pet-app` topic: Astra, 2026-11-16, "we are not supposed
  to call it this".
- **Art waits on OpenAI's redraw.** Astra, 2026-11-16: "OpenAI just redrew all 85 pets so that update is coming"
  (Codex's #371, a draft with no drawings yet). Every round marks A02, A03, A04, A05 and A61 as Not verified until it
  lands, then checks them on the new drawings. Do not ask for new art before then.
- Held: A54's lists for The Farm (`system-map.json`, `TOOLS-AND-TRICKS.md`, `INTELLIGENCE-LEVELS.md`). Eleven open PRs
  change them.

## Receipt and review

- `npm test` in an LF clone of the branch (Git Bash): 469 tests, 463 pass, 0 fail, 6 skipped. `main` gave the same.
  2026-11-20, after merging `main` (5db73a02) and adding round 3: 494 tests, 488 pass, 0 fail, 6 skipped. After
  merging `main` again (The Farm's page taken from `main` and rebuilt) and adding round 8: 497 tests, 491 pass, 0 fail,
  6 skipped. After merging `main` again (466a641f) and adding A72 (the dots test now expects A01 to A72, with A72
  after A21): 499 tests, 493 pass, 0 fail, 6 skipped. 2026-11-26, after merging `main` again (6612de44, 102 commits;
  one conflict, the sheet's end, where main's cleanup #410 took out the old October owner notes and this branch keeps
  only its A72 note): 528 tests, 522 pass, 0 fail, 6 skipped, and `npm run build` changed nothing.
- The template check on The Farm's page found no differences. The page fits at 390, 768 and 1024 px in the browser pane.
- The ledger passed `assertPublic` after `redactData`. No private details are in any file of this PR.
- No maker-checker review yet: the round card is one assistant's reading.
- **Receipt, 2026-12-01 23:40 (America/Denver):** received by Claude Opus 5.5 (`claude-opus-5-5`) in the fresh chat "The
  Farm's join and the pet servers", started from Flash Audit A. Read: this card and the A72 sheet at #515's head
  `87604011` (`claude/card-372-handoff-20261201`, now this chat's branch), with `main` at `d5685646` and no uncommitted
  work in her hub folder. Accepted scope: The Farm's join (A72 rows 9 to 11 and 13: the Flash Audit helper with its
  walk, pet moods, pet chat written again in Node, and Live Sync, in one `the-farm-server-20261120.mjs`), this card's
  status line and the A72 sheet, then Chat Stack (row 17) once her chat-rat folder leaves Codex's branch. Next action:
  ask Astra to merge #515 and "Start The Farm's join next?"; nothing is built before her yes.
