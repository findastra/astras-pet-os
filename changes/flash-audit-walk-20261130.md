# The Friendly Farmer's Flash Audit walk (2026-11-30)

Astra, 2026-11-30: "can you create a daily round that does flash audit for all my pets? Like, the way that Ghost
Protocol is set up with tasks ... Realistically, I want the farmer to always be moving through the flash audit, I
think he will never take a break really". Shown the pace (one pet every 3 minutes, about 940 of GitHub's 5,000
requests an hour, a lap of about 4 hours), she picked "Flash Audit walk".

## Why

The weekly Flash Audit (the Claude scheduled task `farm-flash-audit-weekly`) never finished: both of its runs, on
2026-11-21 and 2026-11-28, stopped at their first permission prompt with nobody there to answer it. The Farm's
flash-audit checks still showed the run of 2026-11-16. The audit itself is code, so it becomes a tool that never asks.

## What changed

- **The walk** (`scripts/flash-audit-walk-20261130.mjs`, new): a timed tool of The Farm, no AI.
  - **Order:** it checks the pet programs one at a time in `pet-programs.json` order (3 and up, as the auditor does), using
    the read-only auditor. The whole-list card (1) comes along with the first pet of each lap, because the auditor
    writes nothing for 1 asked alone. Then it starts the next lap.
  - **Pace:** one pet every 3 minutes, measured 2026-11-30 on pet program 67 (35 s and 47 GitHub requests per pet). He
    rests while GitHub's allowance for the hour is under 1,000.
  - **Saving:** each pet's result is saved as soon as it is done, with the branch and commit it read, on Astra's PC only
    (`Astra's PetOS Data\astras-pet-os\flash-audit`, files `flash-audit-walk-20261130.json` and
    `flash-audit-walk-page-data-20261130.js`). Nothing goes to GitHub.
  - **Problems:** a pet the auditor cannot finish is noted and passed over. So is one that takes longer than 10
    minutes (a GitHub call that never answers). If GitHub stops answering partway through a pet (no commit read), that
    result is not kept, because its empty checks would look like passes. An older result whose new try failed stays,
    marked "last try failed".
  - **Never stopped by a file:** a file another program holds open costs one save, never the helper, so Run keeps
    working.
  - **Restarts and the switch:** after a restart he does the pet he was on again, in the same lap. The pause switch is
    kept. A Run that starts while he is asking GitHub makes him wait.
  - **First run:** he starts from the last full run, so the page is never empty.
  - **Where he walks:**
    - Only on Astra's own farm: pets.json `github_owner` is findastra, the account the auditor checks.
    - Only on the device he is placed on: `helpers["flash-audit"].host` in pets.json (windows-pc), from the Geekom
      chat's where-it-runs change (#473, merged first as the two chats agreed on 2026-11-30). With no `host` there,
      windows-pc. That helper's `job` line now names the walk.
    - The device is decided exactly as Startup Star does: the farm-host file, or with no file the farm's only device;
      a file that is there but unreadable means no device.
    - Another farm or a second computer gets no walk.
- **The Flash Audit helper** (`scripts/flash-audit-helper-20261108.mjs`):
  - It carries the walk when Startup Star starts it (`--background`), or with `--walk`. The walk starts only once the
    helper has its port, so two copies never walk.
  - `GET /walk` says where he is. `POST /walk {"on": false|true}`, from a page this PC serves, pauses or restarts him.
  - A full Run feeds its results into the walk.
  - The Farm's flash-audit checks get every new result, dated by the oldest one so "Last run" never claims more than
    every pet has.
- **His page** (`apps/astras-pet-os-flash-audit-walk-20261130.html` and `.js`, new; The Farm's tool box
  `flash-audit-walk-tool`), laid out like the checklist in Ghost Protocol (Gone Ghost's site, Am I a Ghost?):
  - every pet program as an item in tiers by stage, each opening into the checks he walks as steps (✓, ✗ or ?);
  - progress bars for each pet, tier and the farm, and a marker on the pet he is checking now;
  - the pause switch, plus when each pet was checked, in which lap, and at which commit.
  - It reads only the page data on this PC (textContent only, no local address in the file). On the live site it says
    the results stay on Astra's PC.
  - A walked check with no finding passes; "Not verified" is never a pass. The 54 checks done by hand are never counted.
- **System Map:** the new tool node `flash-audit-walk-tool` (cadence "nonstop: one pet program every 3 minutes"). The
  `flash-audit` tool and the `flash-audit-round` trick now say that the walk keeps the results fresh, and that the
  weekly round reads it.
- **The weekly task's master** (`scheduled-tasks/farm-flash-audit-weekly/SKILL.md`): it reads the walk's results with the
  Read tool and keeps a weekly copy (`flash-audit-week-YYYYMMDD.json`) to compare against. It starts no run and needs no
  shell command.
- **INTELLIGENCE-LEVELS.md:** The Farm's runtime and updates name the walk.
- **Tests:** `test/flash-audit-walk-test-20261130.mjs` (new, 16 tests) covers:
  - the pace sums, the order and laps, and saving;
  - a broken pet, a pet that never answers, a half-read pet, and a marked older result;
  - resting, the switch (also during a GitHub call), waiting for a Run, and a Run joining the walk;
  - the first start, a restart mid-pet, and a file that cannot be written;
  - placement (owner, device, a broken farm-host file, `helpers`), and the helper's switch from this PC only;
  - the page's rules and the map node.
  It is listed as a loopback fixture in `test/public-safety-test-20261014.mjs` (made-up 400xx addresses only).
- **Review:** a separate read-only agent reviewed the change. All nine of its findings are fixed here.

## Not done here

- **Moving him to the home server:** that needs the home server in `hosts`, The Farm's own server (A72's join) and the
  Linux package as a host agent (card 451, steps 3 and 4). Then `WALK_HOST` changes.
- **Pausing from Startup Star's menu** (the framework's `--tool` switch): his switch is on his page for now.
- **The daily AI round** (by-hand checks for the next few pets, with one pull request of fixes): a separate trick.
- **After merge, on Astra's PC:** restart the Flash Audit helper (the star adopts a fresh copy) and reinstall the weekly
  task with Luna's Log's skill-install-tool.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-11-30.
