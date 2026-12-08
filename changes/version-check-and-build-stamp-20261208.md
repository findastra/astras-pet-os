# Versions count: a version check in npm test and one build stamp (2026-12-08)

Astra, 2026-12-08 (#623): "the dates next to the version numbers are not updating — not at the top of the pet programs,
not in the running programs, and versions are not being counted." This is part B of #623, from the overnight handoff
#629. Part A (#628) makes each page's date the day it last changed.

- **Raise the version (a check in `npm test`):** `test/version-check-test-20261208.mjs` compares a pull request with the
  branch it goes into. When a pet program's files changed and its version did not go up, it fails with "raise the
  version", names the files and offers both next numbers. Small fix: the last number. New feature: the middle number.
  - The Farm's own files (the hub's scripts, hand-made pages, installer, connector, Linux package, `package.json`)
    raise `package.json`'s version. A pet's own pages and tools kept in the hub, named after its repo
    (`apps/rgbee-spotify-sync-20261127.html` is RGBee's), raise that pet's version in `pets.json`.
  - Docs, cards, `changes/`, tests, data, art and generated files (the pet program pages, the Farmer's desk, developer
    words) need no new version. The page scripts and styles beside the pet program pages are made by hand, so they
    count; a test checks the generated list against what the page builder writes (Codex, round 1). The rules are in
    `scripts/version-check-20261208.mjs`; run it by hand with `node scripts/version-check-20261208.mjs`.
  - The Farmer's round never lowers a version any more (Codex, round 1): it takes a pet's own `pet.json` version only
    when it is newer than the one in `pets.json`, so a version raised here stays (`adoptVersion` in
    `scripts/farmer-rounds-20261009.mjs`). The starting 0.1.0 a pet gets without one is still replaced.
  - On GitHub the hub tests now fetch 2 commits (`fetch-depth: 2`), the pull request's merge commit and the branch it
    goes into. On main, and in the Farmer's round, there is nothing to compare, so it skips. On a PC it compares your
    work, saved or not, with where your branch left `origin/main`.
- **One build stamp:** `build-info-20261208.json` (version, the commit the build ran on, the day in Denver).
  `npm run build` writes it when `package.json`'s version changes, so a pull request that changes no program leaves
  it alone and two pull requests do not fight over it (`scripts/build-info-20261208.mjs`).
  - The installer reads its version from the stamp instead of `$Version = 'v0.4.0-beta'`, says the build day, and
    writes it in the install receipt (`built` and `build_commit`, the day and commit of the build that first made this
    version; `source_commit` is still the copy's own commit).
  - Startup Star's menu ends with "v0.5.0-beta built 20261208", read again each time the menu opens.
  - The pet chat helper puts the same line at the end of its menu in the star (greyed out: it is not a command) and
    in its page data (`version`).
    The dock tracker shows nothing about itself, so it does not read it.
- **The Farm is now 0.5.0-beta** (a new feature: the middle number), in `package.json`, `pet.json` and its
  `pets.json` entry; a test keeps the three the same. `pet.json`'s `source` still links the `v0.4.0-beta` tag until
  Astra makes a 0.5.0-beta release.
- Not changed here (for Astra's OK, in #629's morning report): WORKFLOW.md's line that the version bump is checked by
  `test`.
- Rebuilt with `npm run build` (only The Farm's page changed: v0.5.0).

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-08. #623, #629.
