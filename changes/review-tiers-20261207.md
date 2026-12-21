# Review tiers before merging (2026-12-07)

Astra, 2026-12-07, after a friend shared his review-gate diagram: "ok lets add those!"

- `WORKFLOW.md`, section 4: a new "Review before merging" rule. Review follows the same tiers as who merges: docs get
  the author's self-check and a one-line risk note; code gets one reviewer from a different provider than the builder;
  security, public and AI-server changes get two such reviewers, then Astra's OK. At most three rounds, rounds 2 and 3
  only on what changed, stop on nits, and anything still failing after round 3 goes to Astra.
- `docs/developer-workflow-20261201.md`, section 5: a short pointer to that rule.
- Taken from the diagram: the cross-provider reviewer, the round cap, diff-only later rounds, stopping on nits and the
  risk note. Left out: a separate findings ledger (findings go in the pull request's comments) and a three-model
  council on every high-risk change.
- Not changed: `AGENTS.md`, `CLAUDE.md` and `skills/` (phase P5, #609). `skills/handoff` still says "if no reviewer is
  assigned or available, leave it ready for review"; P5 is asked on #609 to point it at this rule.

Issue #619. Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-07.
