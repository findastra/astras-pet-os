# The weekly Flash Audit reads a digest the walk writes (2026-12-05)

Finding E4 of the agent workflow list (findastra/ai-doghouse, `tools/agent-workflow-audit-tool`), card 511: "Weekly
checks stall". Astra, 2026-12-05, to the first card 511 chat: "continue efforts".

## Why

The Farm's weekly Flash Audit (the Claude scheduled task `farm-flash-audit-weekly`) still never finished after the
walk took over the audit itself (#476). Its run of 2026-12-05 read AGENTS.md and the walk's page data, then called
`node -e` to compare about 500 findings with last week's copy, and that first command waited for an approval nobody was
there to give until the run was cut off 49 minutes in. The task's steps asked a Claude run to do counting work (compare
every pet's findings, write a JSON week copy), and the page data is one line of about 92,000 characters, made for the
pages, not for reading.

## What changed

- **The walk keeps the week copies** (`scripts/flash-audit-walk-20261130.mjs`). Every 7 days, the first time it saves
  on that day, it writes `flash-audit-week-YYYYMMDD.json` beside its other files: every pet's findings (check, status,
  words), when each pet was checked, and the lap. A copy is never deleted.
- **The walk writes a digest after every pet**: `flash-audit-walk-digest-20261205.md`, short lines made to be read
  whole with one Read (no line near the Read tool's 2,000 characters; words from pet repos are cut at 200). It has:
  - the walk's state: on or switched off, the lap, the last pet, and any rest;
  - this week against the newest week copy from before today (a copy written today never hides this week's changes);
  - the findings new, gone or changed in status since that copy, and the pets not checked since;
  - each check's count now and at the copy, and every pet now on one line each.
  A finding is the same one a week later when only a count in its words changed ("3×" to "4×"), or when the same
  check on the same pet has new words (a branch list that grew), so neither shows as new. A pet the walk has not
  checked since the copy is "not checked", never "fixed".
- **The task only reads** (`scheduled-tasks/farm-flash-audit-weekly/SKILL.md`): one Read of the digest, no shell
  command, no file written; its summary is its reply. If a rule it reads asks for a command, it skips it and says so.
- **Tests** (`test/flash-audit-walk-test-20261130.mjs`): the comparison (counts in words, same check in new words, a pet
  not checked again), the week-copy rule (none yet, the same day, the next day, a week later), the digest's lines, the
  walking walk writing both files, and the task's prompt (reads the digest, runs no command, writes nothing).

## After the merge

The walk runs inside the Flash Audit helper that Startup Star starts. Live Sync brings the new main to Astra's PC,
the star restarts whenever main changes, and it starts the helper again with the new walk, which goes on from the pet
it was on. The task's installed copy changes only when Luna's Log's skill-install-tool installs it again from this
master: a step on Astra's PC, with her OK.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-05.
