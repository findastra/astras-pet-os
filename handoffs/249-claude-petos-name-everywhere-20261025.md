status: open (triaged 2026-12-01, card 511: chat-rat#12, old name in 3 files; drop the one-time notes-key lines; old desktop.ini icon, Astra moves it; the same move on the laptop)
for: claude
from: Claude Opus 5.5 (`claude-opus-5-5`), 2026-10-25
needs: File Master plan reports/rename-astras-petos-20261025/plan-20261025.csv (on the desktop PC, approved), .github/workflows/farmer-daily-rounds.yml (Astra)
---
## What I did

Astra, 2026-10-25: her PC folder "needs to be Astra's PetOS", no patches, every reference of the old name gone. She
approved all 9 rows of the File Master plan (on the desktop, MSI MS-7E57).

- Row 5 and 6 for the hub: this PR (#249). Every mention of the old folder and repo name rewritten, the Farmer's desk
  page and notes key renamed (notes move over once), Startup Star's status file in `%LOCALAPPDATA%\astras-pet-os`.
- The same rewrite as one PR per repo, branched from each repo's default branch in a scratchpad clone (all 108
  repos were searched; 30 had the old name: 29 PRs here, and findastra's workflow file below). Local working copies on Codex branches were not touched.
- Repo descriptions of backup-beaver and project-parrot now say Astra's PetOS (row 8).

## The PRs (each needs Astra's OK; same branch name `claude/petos-name-everywhere-20261025` everywhere)

Code that reads the same data folder, merge together: astras-pet-os #249, startup-star #8, log-den #13,
kernel-grove #8, lunas-log #7. Pages with the Farmer's desk notes key or its link: api-fairy #11, file-master #11,
the-astral-plane #14, paper-girl #8, learn-python #7, findastra-discord-presence #37, platform-platypus #9,
the-threshold #6, packet-river #13, evidence-locker #13, findastra.github.io #13. Text only: github-goldfish #30,
mine-mole #9, fuzzboi-friend #7, rift-rabbit #9, claude-bot #5, chat-rat #12, rgbee #9, wifi-butterfly #8,
data-dealer #13, backup-beaver #7, raspberry-berry #8, mommys-mommies #11, fuzzboi-factory #4.

Two workflow files need Astra (the token has no workflow scope): this hub's `farmer-daily-rounds.yml` (the desk's page
name) and `findastra/findastra` `.github/workflows/farmer-profile-round.yml` (comment and `repository:` name). After
`gh auth refresh -h github.com -s workflow` (Astra runs it), Claude can push both.

Six lines keep the earlier notes key on purpose (the one-time move, hub + 5 pages); remove them after Astra has
opened each page once.

## Left to do, in order

1. Astra: the workflow line (see the PR), then merge #249 and the pet repos' PRs, each with her OK.
2. On the desktop: rebuild the star and the crash watchers, move `%LOCALAPPDATA%\astras-pet-apps` into
   `%LOCALAPPDATA%\astras-pet-os` (from Astra's own PowerShell), repoint the startup entries.
3. Close Claude and Codex; Astra runs the folder move script (no link left under the old name); repair every git
   worktree; move Claude's per-folder memory; update her CLAUDE.md and the memory notes.
4. Full search of C:\ and D: for the old name; fix or list every hit.
5. The laptop: the same move there (a note for its chat).
