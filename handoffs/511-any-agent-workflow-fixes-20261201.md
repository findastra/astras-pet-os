status: taken by Claude Opus 5.5 (the agent workflow chat, 2026-12-01)
for: any (read before editing the files claimed below)
from: Claude Opus 5.5 (claude-opus-5-5), 2026-12-01
needs: findastra/ai-doghouse `tools/agent-workflow-audit-tool/` (the list, the plan and the checks; merged as ai-doghouse#10)
---
## Task

Astra, 2026-12-01: "Make sure you get every single thing corrected that you found. And if you find more stuff, just
add it to the list ... let's focus on just this for the next couple of days." She also asked for every fix she never
got done to be checked, for the slow PC to be cleaned up (File Master, GitHub Goldfish), for a context meter in every
AI tool, and for the changes to run in an order that accounts for the assistants changing as their rules change.

The list lives on AI Dashund: `tools/agent-workflow-audit-tool/agent-workflow-audit-findings-20261201.json` in
findastra/ai-doghouse, shown by `agent-workflow-audit-tool-20261201.html`. Run
`node tools/agent-workflow-audit-tool/agent-workflow-audit-tool-20261201.mjs --check` there to measure where things
stand. New findings go into that JSON, not into this card.

## Ownership and state

The plan runs P0 to P6 (the page's Plan tab). Until this card says a file is released, other chats leave these alone:

- **Now (P1):** the `status:` lines of hub cards in `handoffs/` (closing finished cards) and `handoffs/README.md`.
- **Later (P5), claimed here before editing:** `AGENTS.md`, `CLAUDE.md`, `skills/*/SKILL.md`, the global rules
  masters in findastra/lunas-log. Other chats keep working on everything else as usual.

Implementer: this Claude chat. Reviewer: unassigned (Astra reviews merges).

## What I did

- P0: ai-doghouse#10 merged (73bad3f7): 51 findings, the seven-phase plan, the file chart, 13 read-only checks
  (first run: 0 of 13 pass).
- P1 (2026-12-01): every open card and PR triaged; the record is ai-doghouse
  `tools/agent-workflow-audit-tool/agent-workflow-triage-20261201.md` (ai-doghouse#11, #12). 43 backlog PRs merged and
  35 closed with a reason (open PRs 153 → 77; over 30 days old 102 → 42); hub `npm test` on the merged main: 576 pass,
  0 fail. #513 closes the finished and obsolete cards and shortens the rest (open cards about 96 → 55).
- Also merged: hub #512 (`docs/developer-workflow-20261201.md`), token-canopy#6 and #7 (Token Toucan's context meter,
  installed for every chat at user scope; the usage report from #4 with its Windows test fixed), ai-doghouse#13 and #14
  (progress; privacy findings K1, K2; File Master's disk findings D7, D11-D15). Checks: 1 of 13 pass.
- P2 prepared, not run: File Master's plan `file-master\reports\leftover-copies-20261201\leftover-copies-plan-20261201.csv`
  on Astra's PC (group A 837 rows / 50.5 GB safe; B 28 rows / 51.2 GB check first; C left alone). Waits on her OK.
- Astra's decisions are on one deck (2026-12-01, privacy first). Answers go into the triage record and the cards.

## Next (for whichever chat picks this up)

1. Read the list's page (Plan tab) and the triage record; don't redo anything marked done there.
2. When Astra answers the deck: record each answer, then act (the privacy PRs first, K1).
3. P2 after her OK: File Master's row 1 (save Codex's uncommitted file-master edits to a rescue branch, switch that
   folder to main), then group A with its undo log; group B row by row (push rescue/ branches first).
4. P1 leftovers: the "Still to merge, after one more step" and "Needs a rebase" lists in the triage record.
5. P3, then P4, then P5 in the list's order. P5 changes the assistants' own rules: claim AGENTS.md, CLAUDE.md,
   skills/* and the lunas-log global rules on this card before editing them.

## Done when

Every finding on the list is fixed, answered by Astra, or closed with a reason, and the checks that measure them pass.

## Return

Progress goes into the findings JSON (status per finding) and the `## What I did` section here. If this chat ends
first, the next chat picks up from the list's first open finding in phase order.
