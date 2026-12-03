# Agent workflow fixes, second day · 2026-12-02

By Claude Opus 5.5 (`claude-opus-5-5`) for Astra, card 511.

Astra, 2026-12-01: "Make sure you get every single thing corrected that you found." On 2026-12-02 she asked for a
fresh chat to carry card 511 on; this record covers what that chat changed in the hub. The list itself, with every
finding's status, is AI Dashund's agent workflow audit (findastra/ai-doghouse,
`tools/agent-workflow-audit-tool/`).

- **Card 511 changed hands** (#517): the first chat released it at Astra's request; the receipt is on the card.
- **A stray `C:\c` folder (finding D17).** Two chats ran `git worktree add` from Git Bash with a path like
  `/c/Users/.../Astra's PetOS Data/worktrees/...`. Git Bash translates such paths for Windows programs only when they
  have no apostrophe, so git made the worktree under `C:\c\Users\...`. `docs/developer-workflow-20261201.md` gets a
  line in its Never list (#518; #520 rewrote it so the personal-path scan passes). File Master moved the empty
  `C:\c` into its holding folder (plan row 915, with its undo log).
- **Hub tests on every pull request (finding A11).** Only CodeQL ran on pull requests, so #518 reached `main` with 2
  failing tests. `.github/workflows/hub-tests-20261202.yml` runs `npm test` on ubuntu-latest for every pull request
  and every push to `main` (#522). Tests that need Windows, Edge or Astra's PC skip themselves there.
- Pull requests rebuilt on today's `main` by this chat's helpers are listed on card 511 under "What I did".
