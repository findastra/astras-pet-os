# File Kingdom's weekly file scan joins The Farm's timed tools · 2026-12-07

By Claude Opus 5.5 (`claude-opus-5-5`) for Astra, card 511 (#609), phase P3, finding E4. Astra, 2026-12-07: "merge, and
do everything else for me", then "All right, do whatever else you were gonna do."

File Master's weekly check-in (the Claude task `file-master-weekly`, Sundays 19:00) has not finished a scan since
2026-10-06: its first step was a PowerShell command, and a scheduled run has nobody there to approve one. #617 gave the
click test and the branch sweep timed tools. This adds File Kingdom's scan, the last of the three E4 named after the
Flash Audit.

- **The third timed tool** (`scripts/timed-tools-20261207.mjs`): `file-master`, Sundays at 17:00, two hours before the
  task reads.
  - It runs File Master's own digest tool from the file-master folder beside the hub: file-master
    `scripts/file-master-weekly-20261207.mjs --scan` (findastra/file-master#18).
  - That tool runs the read-only scan with git's optional locks off, so no repo's index is rewritten, D: included.
  - The scan's report stays in file-master's `reports\` folder. The digest, and a dated copy of each week's, go in
    `Astra's PetOS Data\file-master`, where the task reads it.
  - It moves, renames and deletes nothing: the plan waits for Astra's yes in chat.
- **A tool from another pet's folder** (`home`) runs in that folder. Where the folder is not on the PC, the tool is
  skipped and nothing is noted. `GET /timed` shows each tool's `here`.
- **After the first review round** (OpenAI Codex, read only, on `cc28875f`; both findings fixed):
  - **A stopped run stops everything it started.** On Windows, `child.kill()` stops only the node process, not the
    PowerShell, Edge or git it started. A run past its two hours, or one going when the helper closes, is now stopped
    as a whole tree, found by parent process numbers with start-time checks, because Windows reuses process numbers.
  - The run is released only once none of it is left. Until then it stays "running", nothing else starts, and each
    look tries again.
  - A run a stopped helper left going is stopped the same way at the next look, before anything else starts. Startup
    Star restarts helpers without the programs they started, as it did on 2026-12-07 at 10:30 UTC. The state now keeps
    each run's process number and spawn time for this.
  - **A missing script is a failure, not a skip.** Only a pet folder that is not on the PC is skipped. A tool whose
    folder is here but whose script is not fails like any run: noted, its digest says so, and it is tried again an
    hour later. `GET /timed` also shows each tool's `place` (`here`, `absent` or `missing`).
- **Words:**
  - The System Map's `file-scan` tool has its time.
  - A new `file-scan-digest` tool sits under File Kingdom.
  - The `weekly-organizing-proposal` trick says it reads only the digest.
  - The helper's line in `pets.json` names three weekly tools.
  - `farm-own-tools` names the new reach.
  - The pages and `PROTECTION-RINGS.md` are rebuilt.
- **Security (farm-security):**
  - No key, and no new kind of reach: the weekly task ran the same scan before, with Astra's own rights. Now no model is
    in the loop.
  - The Farm's helper running File Kingdom's code is a reach outside The Farm's grant. It is written into
    `farm-own-tools`' "how", beside the branch sweep and the auditor running GitHub Goldfish's preflight, until it gets
    its own grant with Astra's OK.
  - Stopping a run reads the PC's process list (Win32_Process through PowerShell, no administrator) and stops only the
    processes of the helper's own runs. A process counts as the run's when it began no earlier than its parent, and
    before whatever holds the parent's number now. The first process also needs the tool's script and a start within a
    minute of the spawn, unless this helper started it and has not seen it end.
- **Checked:**
  - `test/timed-tools-test-20261207.mjs`, 20 tests:
    - 2 new with the third tool: File Kingdom's tool (its time, folder, arguments and finish), and a tool from another
      pet's folder that runs there or is skipped.
    - After the review, the time-limit test's run starts a long-running process of its own, and 6 tests are new. With
      real processes: a run cut by stop(), a run whose processes will not stop, and a run a stopped helper left going,
      beside a program that only has its old number. On made-up process lists: the tree rules, and stopping with a
      look afterwards. And a missing script.
  - On this PC, the process list takes about a second (433 processes), and stopping a run about two.
  - One real scan through File Master's tool, written to a scratch folder: 1 minute 38 seconds over 130 repos. Its
    digest: 218 lines.
- **Astra's step:** the task's folder no longer exists, so on 2026-12-06 it did not start (`folder_missing`). On the
  task's page in the Claude app, Edit, and set its folder to her Documents folder. That folder holds both
  `Astra's PetOS` and `Astra's PetOS Data`, so the Read needs no permission.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-07.
