# Handoffs

Task cards for whichever assistant picks them up. Format and rules:
[skills/handoff/SKILL.md](../skills/handoff/SKILL.md). Every card has a `## What I did` section
that lists explicitly what was changed, where, and what is not done.

To start (since 2026-12-06): take an open issue on findastra/astras-pet-os, as [WORKFLOW.md](../WORKFLOW.md) says.

## Where each card stands

**The board is GitHub Issues now** (2026-12-06, card 511, phase P4): open work is an
[issue on this repo](https://github.com/findastra/astras-pet-os/issues), and [WORKFLOW.md](../WORKFLOW.md) is the
process. Every card that was open became an issue, and its status line says `done (moved to #N)`. Cards 372 and 451
keep their old status line until the open pull requests that change it (#515, #554) merge; their issues are listed
in card 511. These cards are history: don't add new cards here.

Each card's own first lines (`status:`, `for:`) hold its status; this file keeps none. The status table that stood
here, frozen since 2026-10-21 (card 069), was taken out on 2026-12-01 (card 511).

Cards 001 to 012, 033 and 065 are linked here, because "Card numbers" below does not name them one by one:
[001](001-farmer-register-claude-bot.md), [002](002-any-build-claude-bot.md), [003](003-goldfish-audit-claude-bot.md),
[004](004-farmer-register-rgbee.md), [005](005-goldfish-audit-rgbee-and-pet-words.md),
[006](006-farmer-register-fuzzboi-friend.md), [007](007-farmer-register-mail-snail.md),
[008](008-any-voicemeeter-bug-github-and-detection.md), [009](009-farmer-register-spoonfed-sugarcube-20261011.md),
[010](010-farmer-register-platform-platypus-20261011.md), [011](011-any-claude-session-012RaHVD-wrapup-20261012.md),
[012](012-farmer-pet-first-list-and-missing-pets-20261016.md), [033](033-any-intelligent-app-credit-line-20261018.md)
and [065](065-any-chat-rat-head-chat-end-20261020.md). Newer cards are numbered by their pull request and are found in
this folder ("Card numbers", below).

## Merge order

Not kept in a file: a shared list here made every pull request conflict with the others. Each chat works the order out
from GitHub's open pull requests when it answers, and puts its number in its title
([skills/merge-order](../skills/merge-order/SKILL.md)). Astra, 2026-10-18.

## Card numbers

**A new card's number is its pull request's number** (Astra, 2026-10-21, card 069). Open the pull request first, then
name the card `handoffs/<that number>-<for>-<name>-YYYYMMDD.md` in its next commit: the pull request that added card
069 was #196, so under this rule it would have been card 196. GitHub hands out the number, so two chats can never take
the same one, and nothing in this file is edited for a new card. The card's own first lines (`status:`, `for:`) say
where it stands.

**Cards numbered before 2026-10-22 keep their numbers.** The table below lists them as they stood that day (cards 001 to
012, 033 and 065 are linked under "Where each card stands"), and it is no longer updated. Where two of them share a
number, the card that reaches `main` first keeps it, and the
other takes its pull request's number. Card 071 is #204's redline rerun card, numbered on 2026-10-21, the last one the
old counter gave. Card 064 is #178's shared handoff workflow card, so #179's merge-pass card, which also used 064,
becomes card 179 when it merges. The counter line below is the last one, as #204 left it (next free number 072): it is
a record and is not changed again.

`test/handoff-numbers-test-20261017.mjs` fails on a card numbered before 2026-10-22 that is missing from this file,
on a new card that takes the old counter's next numbers instead of its pull request's, and when two
cards share a number, or when a card uses a number this table gives to another card.

**Next free number: 072.** 071 is the redline rerun card on `claude/redline-rerun-20261021` (#204) (Claude Opus 5.5, 2026-10-21). 070 is the hub-public card on `claude/hub-public-answers-20261021`; 069 is the shared-lines proposal on `claude/shared-lines-proposal-20261021` (#196) (Claude Opus 5.5, 2026-10-21). 063 is the Damsel archive launcher card on `codex/damsel-archive-launcher-20261020` (Codex; carried with main merged in on `claude/damsel-archive-launcher-merged-20261021`, 2026-10-21). 068 is GitHub Aquarium's error-checkers card (#136), renumbered from 057, then from 067: click-check and Kernel Grove reached `main` first (Claude Opus 5.5, 2026-10-21). 067 is the Kernel Grove card on `claude/kernel-grove-pipeline-20261021` (Claude Opus 5.5, 2026-10-21). 066 is the Unity Stable page notes and tray card on `claude/page-notes-unity-stable-20261021` (Claude Opus 5.5, 2026-10-21). Checked on 2026-10-20 across every branch by OpenAI Codex (GPT-6); 061 is the RGBee and Desktop Commander panel handoff on `codex/end-chat-handoff-20261020`. The earlier reservations remain: 060 is the developer mode card on `claude/developer-mode-20261019` (#155), renumbered from 058; 059 is the "By Astra." credit card on `claude/by-astra-credit-20261020`; 058 is the farm-owner card, merged with #157; 057 is the click-check card on `claude/click-check-20261019`; 056 is the key requests card on `claude/key-requests-20261019`; 055 is the Astral Plane records card on `claude/astral-plane-records-20261019`; 054 is the cyberhome card on `claude/cyberhome-chat-20261019`; 053 is the Mirror Pool tools card on `claude/mirror-pool-tools-20261019`; 052 is the Farmer's round credit-line card on `claude/farmer-round-credit-line-20261019`; 051 is the beginner guide card on `claude/beginner-guide-20261019`; 050 is the Markdown pets card on `claude/markdown-pets-20261019`; 049 is the Unity Stable asset tools card on `claude/unity-stable-asset-tools-20261019`; 048 is the how-the-agents-work card on `claude/how-agents-work-20261019`; 047 is the panels card on `claude/programmer-words-20261019`; 043 is the Unity Unicorn page-modules card; 044 is the pet program spawner card; 045 is the crash-watch card on `claude/crash-watch-pets-20261018`; 046 is the desktop clicker card on `claude/clicker-rule-20261018`; 041 is the Linux readiness card on `claude/linux-readiness-20261018`, PR #95; 036 and 037 are the desktop PC's for the overnight run, card 036; 038 is the chat-order card for Skill Scout; 031 and 032 are taken on branches; 033 is the credit-line card; 034 is the System Map card; Workflow Whale moved from 038 to 040, preserving the chat-order card on main; 039 is the installer card. When numbers clashed, the
card that reached `main` first kept its number, then the oldest card on a branch.

| No. | Card | Where it is now |
| --- | --- | --- |
| 001–012 | The cards linked under "Where each card stands" | `main` |
| 013 | `013-goldfish-flash-audit-20261014.md` | Codex branches (PRs #23, #26) |
| 014 | `014-any-rebuild-desktop-for-discord-damsel-20261014.md` | `claude/damsel-starts-presence-20261014` |
| 015 | `015-flash-audit-checkpoint-20261015.md` | Codex branches (PRs #23, #26) |
| 016 | `016-world-caretakers-and-l3-activity-20261016.md` | `codex/world-caretakers-20261016` (PR #26) |
| 017 | `017-any-api-fairy-desktop-verify-20261017.md` | `main` |
| 018 | `018-any-curious-faces-and-hummy-beak-20261017.md` | `claude/chat-reconcile-20261017` (PR #37) |
| 019 | `019-any-portfolio-puffer-and-the-portfolio-20261017.md` | `claude/chat-reconcile-20261017` (PR #37) |
| 020 | `020-any-chat-sync-and-folder-rename-20261017.md` | `main` |
| 021 | `021-codex-startup-star-api-fairy-bubbles-20261017.md` | `main` (was a second 020) |
| 022 | `022-security-enforcement-and-pet-catalog-20261014.md` | Codex branches (PRs #23, #26), still named `012-…`: rename it to 022 when it is merged |
| 023 | `023-halo-list-vscode-angel-program-20261017.md` | `claude/halo-list-program-20261017`, still named `013-…`: rename it to 023 when it is merged |
| 024 | `024-any-pole-puff-repo-20261012.md` | `main` (rewritten from PR #8 on 2026-10-18; was 010, then 018) |
| 025 | `025-any-security-follow-ups-20261017.md` | `main` |
| 026 | `026-any-pictures-astra-takes-20261017.md` | `main` |
| 027 | `027-any-skill-sheet-audit-and-fixes-20261017.md` | `claude/skill-scout-audit-20261017` (PR #50) |
| 028 | `028-any-idle-flash-audit-20261017.md` | `claude/idle-flash-audit-20261017` |
| 029 | `029-codex-hub-folder-back-on-main-20261017.md` | `claude/star-hub-on-main-20261017` |
| 030 | `030-codex-redraw-giraffe-unicorn-group-1-20261017.md` | `claude/pet-art-redesign-20261017` |
| 031 | `031-codex-rebuild-desktop-girls-same-size-20261017.md` | `claude/girls-same-size-20261017` |
| 032 | `032-any-desktop-reads-only-the-hub-20261018.md` | `claude/one-art-source-20261017` |
| 034 | `034-any-system-map-rings-and-grants-20261018.md` | `claude/system-map-redo-20261017` (PR #64; was 032, renumbered on 2026-10-18 because the desktop card took 032) |
| 035 | `035-codex-framework-pull-requests-20261018.md` | `claude/flash-audit-answers-20261018` |
| 036 | `036-any-overnight-two-pcs-20261018.md` | `claude/idle-flash-audit-20261018` |
| 037 | kept for the desktop PC's overnight run (card 036) | `claude/idle-flash-audit-20261018` |
| 038 | `038-skill-scout-record-chat-order-20261018.md` | `claude/chat-order-skill-20261018` |
| 039 | `039-any-farm-setup-installer-20261018.md` | `main` (merged with #88) |
| 040 | `040-farmer-register-workflow-whirlpool-20261018.md` | `main` (merged with #85) |
| 041 | `041-any-linux-readiness-20261018.md` | `main` (PR #95); step (a) on `claude/linux-package-20261019` |
| 042 | `042-any-installer-zip-20261018.md` | `main` (merged with #96) |
| 043 | `043-any-unity-unicorn-page-modules-doc-20261018.md` | `claude/unity-unicorn-modules-doc-20261018` (PR #98) |
| 044 | `044-any-pet-program-spawner-20261018.md` | `main` (merged with #100; task 2 with #106) |
| 045 | `045-any-crash-watch-pets-20261018.md` | `main` (merged with #105); the sign-in start on `claude/crash-watch-sign-in-20261019` |
| 046 | `046-codex-desktop-clicker-rule-20261018.md` | `main` (merged with #107) |
| 047 | `047-any-panels-in-pet-repos-20261019.md` | `main` (merged with #111) |
| 048 | `048-any-how-agents-work-and-rwx-in-code-20261019.md` | `main` (merged with #112) |
| 049 | `049-any-unity-stable-asset-tools-20261019.md` | `main` (merged with #119) |
| 050 | `050-any-markdown-pets-locked-down-20261019.md` | `main` (merged with #120) |
| 051 | `051-any-beginner-guide-20261019.md` | `claude/beginner-guide-20261019` |
| 052 | `052-any-farmer-round-credit-line-20261019.md` | `main` (merged with #128) |
| 053 | `053-any-mirror-pool-fit-tools-20261019.md` | `main` (merged with #131) |
| 054 | `054-any-cyberhome-link-20261019.md` | `main` (merged with #137) |
| 055 | `055-any-astral-plane-records-20261019.md` | `claude/astral-plane-records-20261019` |
| 056 | `056-any-key-requests-for-api-fairy-20261019.md` | `claude/key-requests-20261019` |
| 057 | `057-any-click-check-20261019.md` | `main` (merged with #158); `claude/aquarium-error-checkers-20261019` (#136) also used 057 and is now 068 |
| 058 | `058-any-farm-owner-and-single-pets-20261019.md` | `main` (merged with #157) |
| 059 | `059-any-by-astra-credit-20261020.md` | `claude/by-astra-credit-20261020` |
| 060 | `060-any-developer-mode-20261019.md` | `claude/developer-mode-20261019` (#155) |
| 061 | `061-any-rgbee-and-desktop-commander-panels-20261020.md` | `codex/end-chat-handoff-20261020` |
| 063 | `063-any-damsel-archive-launcher-20261020.md` | `codex/damsel-archive-launcher-20261020` |
| 064 | `064-any-shared-handoff-workflow-20261020.md` | `codex/handoff-workflow-20261020` |
| 066 | `066-any-page-notes-and-tray-20261021.md` | `claude/page-notes-unity-stable-20261021` |
| 067 | `067-any-kernel-grove-process-sweep-20261021.md` | `main` (merged with #187) |
| 068 | `068-any-aquarium-error-checkers-20261019.md` | `main` (merged with #136; was 057, then 067) |
| 069 | `069-any-shared-lines-proposal-20261021.md` | `claude/shared-lines-proposal-20261021` |
| 070 | `070-any-hub-public-again-20261021.md` | `claude/hub-public-answers-20261021` |
| 071 | `071-any-redline-rerun-20261021.md` | `claude/redline-rerun-20261021` |


Old drafts on dropped branches have no number: `001`–`005` on `pets-roam-life-20261009` (the "claude mini pet"
before it was named Claude Bot, and a new-pet lineup) and `008-farmer-register-new-placeholders.md` on
`claude/card-008-new-placeholders` and `add-backup-beaver-candidate`. If one is ever brought to `main`, it takes its
pull request's number.
