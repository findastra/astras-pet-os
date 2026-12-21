# WORKFLOW.md: one page from issue to merge · 2026-12-03

By Claude Opus 5.5 (`claude-opus-5-5`) for Astra, card 511, phase P4 ("One board").

Phase P4 of the agent workflow audit moves the farm's to-do board from handoff cards to this repo's GitHub Issues. The
new board has to exist before the cards retire, so this change writes the process down first and moves no card.

- **`WORKFLOW.md`** (new, at the hub's root): pick an issue; claim it with the assignee and a one-line comment saying
  which chat has it (every assistant works through the same GitHub account, so the assignee alone can't say who);
  work in a worktree under `%USERPROFILE%\Documents\Astra's PetOS Worktrees\<branch>` (Astra, 2026-12-03, finding C2);
  finish with a pull request that says `Closes #N`, the required `test` check and the merge tiers (Astra, 2026-12-03,
  finding F1); hand off in a comment on the issue, not in a status paragraph (finding A2). Also small pull requests
  that don't wait on each other (A7), one task per chat (G4), claims every chat sees (A8), and only Astra's own account
  files tasks on the public hub. The detail stays in `docs/developer-workflow-20261201.md`, linked, not repeated (I1).
- **Its name** is the plan's, `WORKFLOW.md`: capitals and no date, like `README.md` and `SECURITY.md` beside it. That
  is an exception to the lowercase `-YYYYMMDD` rule, named in the pull request.
- **One reading of F1 to confirm:** the assistants' own rules (`AGENTS.md`, `CLAUDE.md`, `skills/`) count as security,
  so they keep Astra's OK even though they are Markdown.
- **Until the open cards move**, they are still the board and `skills/handoff` still applies; WORKFLOW.md says so.
- **Not changed:** `AGENTS.md`, `CLAUDE.md` and `skills/` (phase P5), the cards, `handoffs/README.md` and the developer
  workflow. No issue, label or milestone was made: the move of the open cards was planned as a dry run for card 511's
  chat, and it waits on Astra, because the hub's issues are public.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-03.
