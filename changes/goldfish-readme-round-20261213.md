# GitHub Goldfish gets a weekly README round (2026-12-13)

Astra, 2026-12-12: "figure out why the GitHub Goldfish isn't doing it and fix it. I think the Goldfish needs to have a
weekly update. I asked somebody else to do it and no one did it." Then, 2026-12-13, on the first version of this
change: "you need to use the Goldfish." The README itself was rewritten the day before
([readme-revamp-20261212.md](readme-revamp-20261212.md), #666); this change keeps it current from now on.

## Why the Goldfish never did it

1. **Nothing ran its README tools.** GitHub Aquarium has the tools: the model-readme-checker (the model README's parts,
   in order) and the audit engine of its app (broken links, typos, missing sections, house rules). But they only run
   when a chat starts them by hand, and nothing wrote the README or retook its pictures. Only the stages chart and the
   pet table were ever rebuilt, by the build and the Farmer's daily round.
2. **Nothing retook the pictures.** Every README screenshot was taken once, by hand (2026-10-17, 2026-10-18 and
   2026-12-11), so they aged with nobody looking.
3. **Its weekly jobs could not run them.** Its weekly branch sweep was a Claude scheduled task that stopped at a
   permission prompt every week (2026-11-22, 2026-11-29, 2026-12-06); since 2026-12-07 its listing runs in the Flash
   Audit helper on Astra's PC (timed tools) and the task only reads a digest. No job, on her PC or on GitHub, ever
   pointed the Goldfish at the README.
4. **The gap was seen and not filed.** The 2026-12-11 gear diagram chat noted both gaps ("Both are gaps for a later
   card") but made no card, so no one picked it up.

## What changed

- `scripts/readme-round-20261213.mjs` (`github-aquarium-v1.0-readme-round-v1.0`):
  - rebuilds the pet lineup from `art/latest/icons/` (every numbered pet in `pet-programs.json`, grouped by stage; a
    pet without a drawing stops the round instead of being left out);
  - retakes a README screenshot when one of its pages changed after the picture or it is 28 days old, swaps the new
    dated file in (the old one goes when nothing else names it) and skips a picture that came out blank;
  - updates the version line from the latest release;
  - **asks GitHub Goldfish's own tools** about the README, from a copy of `findastra/github-goldfish`: its
    model-readme-checker on the README and the repo's file list, and its audit engine, let read the hub's files only
    (it still lists every public repo, so a link to one counts as good). A missing model part or an audit error is a
    problem; warnings and notes are listed. The first version of this change had its own link and section checks;
    they are gone, the Goldfish's are the ones that count. The round keeps one check of its own: every picture the
    README shows is in the repo.
- `.github/workflows/goldfish-readme-round-20261213.yml`, every Monday (06:23 Denver summer time, 07:23 winter) and by
  hand, in two jobs:
  - `goldfish` reads `findastra/github-goldfish` (private) with `FARMER_TOKEN`, the read-only token the Farmer's round
    already asks for (API Fairy key request `20261009-friendly-farmer-farmer-token`), and runs the Goldfish's checks.
    It can only read, and neither checkout leaves a token behind. Without `FARMER_TOKEN` it says it did not check.
  - `readme` rebuilds and retakes, runs `npm test`, pushes what changed to `goldfish/readme-YYYYMMDD` as GitHub
    Goldfish and opens a pull request with what the Goldfish said. It never loads the Goldfish's code, never pushes to
    `main` and never merges; a newer round closes the older open one. Problems turn the run red.
- `scripts/click-check-20261019.mjs`: `openBrowser` takes an optional `args` list (only `--switches`), so the round
  can turn on software WebGL on Linux runners for the System Map. Nothing else calls it with `args`.
- `test/readme-round-test-20261213.mjs`: every numbered pet is in the lineup, the lineup is the same bytes twice, when
  a screenshot counts as stale, Denver dates, the version line, the Goldfish plumbing (with a stand-in Goldfish, since
  the real repo is private), and the workflow's safety: one push to its own dated branch, no merge, the Goldfish's
  code only in the read-only job, only `GITHUB_TOKEN` and `FARMER_TOKEN`, SHA-pinned actions, no expression in a script.
- `system-map.json`: the `readme-round` tool of GitHub Aquarium with its cadence; `npm run build` rebuilt the pages
  that list it.
- README: a Developer Notes line about the round, and a Credits line that no longer goes stale with each retake.

## Checked

- The Goldfish's real tools, from its `main` (5f2edc3), on the new README: model-readme-checker 7 of 7 parts; audit 0
  errors, 2 warnings (no "limits" section, "VSCode" spelling) and 1 note (title). The same three README findings as its
  full audit of all 39 public repos the same night, so limiting it to the hub changed nothing it says.
- Look-only round on this branch: the lineup byte-identical to the README's (85 pets), every picture in the repo.
- All four screenshots retaken from the live site with headless Edge on Astra's PC into scratch files: none blank,
  the System Map drew (WebGL on). WebGL on GitHub's Linux runner is checked by the first run, which says so if it fails.

## First runs on GitHub (after the merge, #667)

Astra, 2026-12-13: "skip outside reviews or use our local modem." Wisp (her local model on the mini PC) reviewed #667;
its one real finding was fixed before the merge. The first run by hand on `main` (Actions run 49084620334) then
showed what no test on her PC could:

1. **The runner's `/usr/bin/chromium` crashed at start** (SIGABRT). The round now names Google Chrome
   (`CLICK_CHECK_BROWSER: /usr/bin/google-chrome`), and a browser that quits is described by its FATAL/ERROR lines.
2. **A cold Chrome took longer than 8 s** to answer, and the fallback got the stopped browser's late "closed" signal.
   `openBrowser` now waits 20 s, gives the fallback a fresh profile and drops a stopped browser's listeners first.
3. **The round never exited** after printing its result (cancelled after 10 minutes): Chrome's helper processes held
   its pipes, and command timers were never cleared (60 s on Windows). Both are fixed, and the round exits by itself
   2 s after writing its result.

A round started by hand on another branch than `main` is now a trial: it retakes and reports, and pushes nothing.
Trial run 49087775521 retook both System Map pictures on the runner (not blank, so WebGL drew), passed `npm test`
and pushed nothing.

## For Astra or a chat to decide

- The Goldfish's two README warnings disagree with other rules: its "limits" check does not take "Quirks", the name its
  own model README uses for that section, and "VSCode Angel" is the pet's name in `pet-programs.json`. Both are for the
  Goldfish's repo or Astra, not this round.
- Until `FARMER_TOKEN` is set, the round still retakes the pictures, and its pull request says the Goldfish did not
  check.

## Not changed

- The README's text: the round never rewrites it, it lists problems for a chat to fix.

Written with Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-13.
