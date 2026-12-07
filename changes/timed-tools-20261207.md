# The weekly click test and branch sweep run by themselves; their tasks only read · 2026-12-07

By Claude Opus 5.5 (`claude-opus-5-5`) for Astra, card 511 (#609), phase P3 ("Checks instead of reminders"), finding E4.
Astra, 2026-12-07: "merge, and do everything else for me", then "All right, do whatever else you were gonna do."

Two weekly Claude scheduled tasks never finished a run. A scheduled run has nobody there to approve a command, so each
stopped at its first permission prompt and was cut off about 49 minutes later:

- the click test, on 11-21, 11-28 and 12-05;
- the branch sweep, on 11-22, 11-29 and 12-06.

The Flash Audit's weekly task had the same problem, fixed by #567. This change fixes the other two the same way: the
mechanical part runs without a model, and the task only reads what it wrote.

- **The Farm's timed tools** (`scripts/timed-tools-20261207.mjs`) run inside the Flash Audit helper, which Startup Star
  starts at sign-in:
  - **click-check**: Saturdays at 08:00, two hours before its task reads.
  - **GitHub Aquarium's branch-sweeper**: Sundays at 08:00, list only. It never runs `--apply` or `--undo`.

  After each run they write a digest in short lines, made to be read whole:
  - The click test's digest: the pages and buttons pressed, every broken cause with its pages and the file to fix, what
    is new, and what got fixed since the report before. It says which branch of the hub folder it clicked.
  - The sweep's digest: new and old "safe to delete" branches, every "ask" branch, what is gone since last week, the
    sweeper's own notes, and the `--apply` line for a chat with Astra's yes.

  How they run:
  - A tool whose time has passed runs at the next look (every five minutes), so a PC that was off on Saturday morning
    catches up.
  - One tool runs at a time, and never during a full Flash Audit Run.
  - A failed run leaves a note in place of the digest and is tried again an hour later, three times at most that week.
    A run past two hours is stopped and noted.
  - They run only where the walk runs: in the copy of the helper that holds the port, on the device the walk is placed
    on.
  - What each run did is kept in `Astra's PetOS Data\astras-pet-os\timed-tools-20261207.json`. `GET /timed` on the
    helper shows it.
- **Where the files go:**
  - The click test's report now goes to `Astra's PetOS Data\astras-pet-os\click-check\<day>\`, not Temp. On 12-07 Windows
    had already emptied two of the four old reports in Temp.
  - The Flash Audit's rows A10, A48 and A59 read that folder first, then Temp (`scripts/flash-click-check-20261203.mjs`).
    They had no report from the last week since 11-26, so those rows read only files.
  - The sweep's plan and digest stay in `Astra's PetOS Data\github-aquarium`, next to her keep list.
- **The weekly tasks:**
  - `scheduled-tasks/farm-click-check-weekly/SKILL.md` now uses only the Read tool: no clone, no command, no pull
    request. A fix in the page builder is a chat with Astra.
  - The branch sweep's master is in findastra/github-goldfish (`scheduled-tasks/github-aquarium-branch-sweep-weekly`),
    changed the same way in its own pull request.
  - Luna's Log's skill-install-tool installs both again after the merges.
- **Words:**
  - The System Map's click-check and branch-sweeper tools now have their time (`cadence`), and their jobs say who runs
    them.
  - The click-check-round and branch-sweep-round tricks say they read the digest.
  - The Flash Audit helper's line in `pets.json` names both weekly tools.
  - The pages are rebuilt from these.
- **Security (farm-security):** no new key and no new kind of reach.
  - Both tools ran every week before, from a Claude task with the same sign-in. Now no model is in the loop.
  - The click test gets the GitHub CLI's sign-in in its environment, as its task did with `gh auth token`. It is never
    written anywhere.
  - GitHub Aquarium's sweeper running inside The Farm's helper is a reach outside The Farm's grant. It is written into
    `farm-own-tools`' "how", beside the auditor running GitHub Goldfish's preflight, until it gets its own grant with
    Astra's OK. GitHub Aquarium has no server of its own to run it.
  - The sweeper's delete grant is unchanged: the timed run cannot delete.
- **Checked:** `test/timed-tools-test-20261207.mjs`, 12 tests, with stand-in scripts and made-up reports and plans:
  - Saturday's and Sunday's times in Denver, in summer and in winter.
  - The due rule, one tool at a time, and tries.
  - The time limit, and a run left by a stopped helper.
  - Both digests: new, gone and short lines.
  - The Flash Audit reading both folders.
  - `GET /timed`.
  - The weekly task reading only the digest.

  Both digests were also written from real files on Astra's PC: the 11-20 click report against 11-13, and the 11-14 plan.
- **Not changed:**
  - what the click test and the sweeper check;
  - the tasks' own times (Saturdays and Sundays, 10:00);
  - File Master's weekly task: its scan is File Master's. It comes next, the same way, and it still needs Astra to set
    its folder (Edit on the task's page).

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-07.
