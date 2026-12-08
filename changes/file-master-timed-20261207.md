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
  skipped and nothing is noted. `GET /timed` shows each tool's `here` and `place` (`here`, `absent` or `missing`).
- **A missing script is a failure, not a skip** (review round 1). A tool whose folder is here but whose script is not
  fails like any run: noted, its digest says so, and it is tried again an hour later.
- **Stopping a run, kept simple** (review rounds 1 to 3, then Astra's answer).
  - Rounds 1 and 2 (OpenAI Codex, read only) asked that a stopped run stop everything it started, without guessing
    from process numbers. Round 2's answer put each run in a job object held by a PowerShell keeper; round 3 found six
    more points in it. Astra, asked about it: "Isnt that already a thing, I mean the programs that go with each pet are
    supposed to do it right? This seems redundant, what do you think?", then "Just make sure this makes sense". So
    the keeper, the gate and the job object are gone, and the timed tools watch only their own run's first process
    (its root).
  - **Stopping** (past two hours, or when the helper stops): `taskkill /pid <root> /t /f`, the way Pet Chat's helper
    stops its agent (`scripts/pet-chat-helper-20261103.cs`, `Run.Kill`). It stops the root and every process below it
    that is still running. If taskkill did not end the root, Node stops it. On Linux (only GitHub's tests) the root has
    a process group of its own, and the group is stopped.
  - **The run is over only once its root has ended.** Until then it stays "running", is stopped again every 15
    seconds, and nothing else starts.
  - **After a helper restart,** only the saved root is checked: its number, its start time (within a minute of when
    the run started it) and the tool's script on its command line. Still running, or the process list cannot be read:
    the run stays "running", nothing starts, and the tool's digest says "waiting on the last run". Gone: the run is
    over, it counts as a try, and its digest says it did not finish. Nothing is stopped then. On Windows a root ends
    with its helper anyway: Node starts it inside the helper's own job object.
  - **A run noted by a helper from before #618** has no process number. It is let go at once, and its note says why:
    that helper started its tool inside its own job object, so Windows ended the tool with it.
  - **Known gap,** written in the code: when a root ends, by itself or with its helper, a program it started (or one
    that program started) can keep running, and the timed tools do not track it. Kernel Grove's leftover watch and PC
    Master Race's Process Explorer (the process tree tool, in `C:\Program Files\Sysinternals`, on the farm since 11-03)
    show it, and Kernel Grove's Stop button stops it.
  - **taskkill's own limit:** it finds a process's children by the parent number each one keeps, so an older process
    whose parent once had the root's number could be stopped with it. Pet Chat's helper has the same limit.
  - Startup Star is not changed.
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
  - Stopping a run uses Windows' own `taskkill.exe` from `System32`, on the run's own root, while the helper still holds
    that root. The check after a restart only reads one process from Windows' own process list (Windows PowerShell's
    `Get-CimInstance Win32_Process`, no administrator) and stops nothing.
- **Checked:**
  - `test/timed-tools-test-20261207.mjs`, 22 tests. 2 came with the third tool (File Kingdom's tool, and a tool from
    another pet's folder), 1 with round 1 (a missing script), and 8 are about stopping a run:
    - With a stand-in tool that starts a child that starts a grandchild, one process outside Node's own job (detached),
      and on Windows a PowerShell that starts ping: the time limit (fired by the test once all of it is up), stop(),
      and a tool that ends by itself, whose leftover keeps running (the known gap, pinned by the test).
    - A root that will not end (taskkill stands in, and does not work): it stays "running", is stopped again, and the
      next tool waits until the test ends it.
    - A run that cannot start; the process check itself (a live process, a number nobody has, a list that cannot be
      read, an ended process not yet reaped); a helper killed from outside (on Linux its run is waited on, then let
      go); and with a stand-in process list: cannot read (waited on), still going (waited on), its number now another
      program's (over).
    - All 22 pass on this PC (Windows 11, Node 24), with nothing of theirs left running afterwards. GitHub's tests run
      them on Linux.
  - One real scan through File Master's tool, written to a scratch folder: 1 minute 38 seconds over 130 repos. Its
    digest: 218 lines.
- **Astra's step:** the task's folder no longer exists, so on 2026-12-06 it did not start (`folder_missing`). On the
  task's page in the Claude app, Edit, and set its folder to her Documents folder. That folder holds both
  `Astra's PetOS` and `Astra's PetOS Data`, so the Read needs no permission.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-07.
