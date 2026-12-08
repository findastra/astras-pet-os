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
- **After review rounds 1 and 2** (OpenAI Codex, read only, on `cc28875f` and `eae6393e`):
  - **Each run goes in a box of its own, and the box says which processes are the run's.** Stopping a program does
    not stop the programs it started. Node's own job ends a Node program's children with it, but lets their children
    leave (git under PowerShell, Edge's helpers) and does not hold detached ones. Round 1 asked that a stopped run stop
    all of it. Working that out from parent process numbers, as round 1's fix did, can pick an unrelated program once
    Windows gives a number to someone else, and loses a grandchild whose parent is gone (round 2). So nothing is
    worked out from process numbers now.
  - **On Windows the box is a job object that nothing in it may leave.** A small keeper,
    `scripts/timed-tools-box-20261207.ps1` (Windows PowerShell with a C# part), makes it and holds its only handle. It
    starts the gate, `scripts/timed-tools-gate-20261207.mjs`, puts it in the box, and only then gives it the run. The
    gate opens the log and starts the tool. Whatever the tool starts, at any depth, detached or not, is in the box.
  - Closing the box ends every process in it. The keeper is the helper's child, so Node's own job ends it when the
    helper ends, however it ends (Startup Star's restarts included), and the box ends with it. The keeper also closes
    the box when the helper stops answering. So a run never outlives its helper on Windows.
  - **Elsewhere the box is a process group** of the run's own (the tool starts detached). The timed tools run only on
    Windows; GitHub's tests run on Linux.
  - **A run ends only once its box is empty.** A tool that ends by itself but leaves processes running: they get two
    seconds, then are stopped with the box, and the log says so; the tool's own exit code still counts. A run past its
    two hours, or one going when the helper stops, is stopped with everything in its box. If some of it will not stop
    yet, the run stays "running", nothing else starts, and the box is emptied again (on Windows the keeper keeps
    trying by itself).
  - **A run a stopped helper left:** on Windows it ended with that helper, and the next look notes that. On Linux
    nothing can show that the group still belongs to that run, so it is never stopped from there; nothing else starts
    until the group is gone. The state keeps each run's box kind, and on Linux its group number.
  - **No process list.** Nothing reads the PC's process list any more, and nothing blocks the helper while a run
    stops.
  - **The tool gets the helper's own environment.** PowerShell changes `PSModulePath` and
    `PSExecutionPolicyPreference` for the programs it starts; the gate puts the helper's own values back.
  - **What a box does not hold:** work a Windows service or COM server does for the run happens outside it. A program
    in the box that asks to leave it is refused. On Linux, a process that starts a session of its own leaves the
    group.
  - **A missing script is a failure, not a skip** (round 1). Only a pet folder that is not on the PC is skipped. A tool
    whose folder is here but whose script is not fails like any run: noted, its digest says so, and it is tried again
    an hour later. `GET /timed` also shows each tool's `place` (`here`, `absent` or `missing`).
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
  - Stopping a run reads no process list and stops only what is in that run's own box. The keeper uses Windows' job
    object calls without administrator, only on the job it made. The job has no name and its handle is not inherited,
    so no other program can reach it.
  - The helper starts the keeper with `-ExecutionPolicy Bypass` for that one PowerShell process; no setting changes.
    Where PowerShell runs in constrained language mode, the keeper does not start, and the run fails saying why.
- **Checked:**
  - `test/timed-tools-test-20261207.mjs`, 20 tests:
    - 2 new with the third tool: File Kingdom's tool (its time, folder, arguments and finish), and a tool from another
      pet's folder that runs there or is skipped.
    - After round 1, a missing script.
    - After round 2, 6 tests with real processes replace the process-list tests. A stand-in tool starts a child that
      starts a grandchild, one process outside Node's own job (detached), and on Windows a PowerShell that starts ping.
      Once all of it is up: the time limit, fired by the test (no race with a slow start); stop(); a tool that ends
      and leaves them running; a box that will not empty (a stand-in box), which holds the next tool back; a box that
      cannot be made; and a helper killed from outside: on Windows all of it ends with the helper, and on Linux the
      group is held until it is gone. The plain run test also checks the tool's environment.
    - All 20 pass on this PC (Windows 11, Node 24), with nothing of theirs left running afterwards. GitHub's tests run
      them on Linux.
  - Trials on this PC, with the keeper and gate:
    - A tool that ended with code 7 and left 3 processes: the 3 were stopped, and the run kept code 7.
    - Stopping a run: the tool, its child, a detached grandchild, PowerShell and ping (7 processes with the gate) all
      ended in about 3.7 seconds.
    - A helper killed from outside: all of its run ended within 2 seconds.
    - Edge, started headless as the click test starts it, works inside a box: it printed the page, exited 0 and left
      nothing behind.
    - A box is ready in about 0.9 seconds.
  - One real scan through File Master's tool, written to a scratch folder: 1 minute 38 seconds over 130 repos. Its
    digest: 218 lines.
- **Astra's step:** the task's folder no longer exists, so on 2026-12-06 it did not start (`folder_missing`). On the
  task's page in the Claude app, Edit, and set its folder to her Documents folder. That folder holds both
  `Astra's PetOS` and `Astra's PetOS Data`, so the Read needs no permission.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-07.
