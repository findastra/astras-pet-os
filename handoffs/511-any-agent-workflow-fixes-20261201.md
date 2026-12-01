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
- P1 started: read-only triage of every open hub card and every open PR in the account (153), and a File Master
  disk survey. Nothing closed, merged or deleted yet beyond ai-doghouse#10.

## Done when

Every finding on the list is fixed, answered by Astra, or closed with a reason, and the checks that measure them pass.

## Return

Progress goes into the findings JSON (status per finding) and the `## What I did` section here. If this chat ends
first, the next chat picks up from the list's first open finding in phase order.
