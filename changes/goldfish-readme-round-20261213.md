# GitHub Goldfish gets a weekly README round (2026-12-13)

Astra, 2026-12-12: "figure out why the GitHub Goldfish isn't doing it and fix it. I think the Goldfish needs to have a
weekly update. I asked somebody else to do it and no one did it." The README itself was rewritten the same day
([readme-revamp-20261212.md](readme-revamp-20261212.md), #666); this change keeps it current from now on.

## Why the Goldfish never did it

1. **It had no tool that writes the README.** GitHub Aquarium's README tools (model-readme-checker, showcase-checker,
   project-image-generator) only report, and only when a chat runs them by hand. The profile README auditor is still
   planned. Only the stages chart and the pet table were ever rebuilt, by the build and the Farmer's daily round.
2. **Nothing retook the pictures.** Every README screenshot was taken once, by hand (2026-10-17, 2026-10-18 and
   2026-12-11), so they aged with nobody looking.
3. **Its weekly jobs never ran.** Its only scheduled job is the branch sweep, a Claude scheduled task on Astra's PC.
   Every run of it (2026-11-22, 2026-11-29, 2026-12-06) stopped at a permission prompt, and the weekly click check on
   2026-12-12 ended with an error at once. A job that needs a Claude chat to stay open and approved does not run.
4. **The gap was seen and not filed.** The 2026-12-11 gear diagram chat noted both gaps ("Both are gaps for a later card") but made
   no card, so no one picked it up.

## What changed

- `scripts/readme-round-20261213.mjs` (`github-aquarium-v1.0-readme-round-v1.0`): rebuilds the pet lineup from
  `art/latest/icons/` (every numbered pet in `pet-programs.json`, grouped by stage; a pet without a drawing stops the
  round instead of being left out), retakes a README screenshot when one of its pages changed after the picture or it
  is 28 days old, swaps the new dated file in (the old one goes when nothing else names it), skips a picture that came
  out blank, updates the version line from the latest release, and checks every relative link, #anchor and hub
  site link, and the end sections' order. Look-only by default; `--apply` writes, `--force` retakes all,
  `--no-browser` skips screenshots.
- `.github/workflows/goldfish-readme-round-20261213.yml`: runs it on GitHub every Monday (06:23 Denver summer time,
  07:23 winter) and by hand, runs `npm test`, pushes what changed to `goldfish/readme-YYYYMMDD` as GitHub Goldfish and
  opens a pull request. It never pushes to `main` and never merges; a newer round closes the older open one. Problems
  (broken links, a picture it could not retake) turn the run red. Same permissions and pinned actions as the Farmer's
  daily round, and no secret but `GITHUB_TOKEN`.
- `scripts/click-check-20261019.mjs`: `openBrowser` takes an optional `args` list (only `--switches`), so the round
  can turn on software WebGL on Linux runners for the System Map. Nothing else calls it with `args`.
- `test/readme-round-test-20261213.mjs`: every numbered pet is in the lineup, the lineup is the same bytes twice, when
  a screenshot counts as stale, Denver dates, the version line, GitHub anchors, no broken links in the README, and the
  workflow's safety (one push to its own dated branch, no merge, two permissions, SHA-pinned actions).
- `system-map.json`: the `readme-round` tool of GitHub Aquarium with its cadence; `npm run build` rebuilt the pages
  that list it.
- README: a Developer Notes line about the round, and a Credits line that no longer goes stale with each retake.

## Checked

- Look-only run on this branch: all five pictures current, the lineup byte-identical to the one in the README (85
  pets), no broken links.
- All four screenshots retaken from the live site with headless Edge on Astra's PC into scratch files: none blank,
  the System Map drew (WebGL on). The first Linux run is the real test of WebGL there; if it fails, the run says so and
  the other pictures still come through.

## Not changed

- The README's text: the round never rewrites it, it lists problems for a chat to fix.
- The branch sweep stays a Claude scheduled task; moving it to GitHub is its own card.

Written with Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-13.
