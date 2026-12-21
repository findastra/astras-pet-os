# Page dates update themselves (2026-12-08)

Astra, 2026-12-08: "the dates are not getting updated on the files ... We're not counting versions and we're not
counting dates ... we're not updating the top of the pet program ... We need a systemic change so that happens every
time." Hub #623, pull request A of two.

What was wrong:
- The title's `v0.4.0 // 20261007`: the date was the pet's `added` day in pets.json, so it could never move.
- The Pet ID's Updated said "page spawned 20261018" on every page: the spawner's own file-name date, typed in.

What changed:
- `scripts/page-dates-20261208.mjs`: the spawner leaves a mark where a page shows its date; the build fingerprints each
  page with the mark still in it and compares with `status/page-dates-20261208.json`. Same page: same day. Changed
  page: the day of the build. Nobody types a date.
- `scripts/pet-program-pages-20261018.mjs`: the title and the Pet ID's Updated show that day; the day the pet joined
  the hub is now the Pet ID's **Born**. The Flash Audit's page checks read the pages with a stand-in day. The Model Pet
  Program still shows the format, `v0.0.0 // YYYYMMDD`.
- `test/page-dates-test-20261208.mjs`: fails when a page changed and `npm run build` was not run, when a title's date
  is not the day the page last changed, or when the spawner puts a fixed date back.
- `PET-PROGRAM-FRAMEWORK.md`, section 3 item 2 and the status line: the date is kept by the build.

Every page is dated 2026-12-08 the first time, because every page changed in this pull request (the Born line).

Not in this pull request (pull request B, same issue): a version check in `npm test` (a changed program with the same
version fails), and one build stamp (version, commit, date) that the installer and the desktop programs read.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-08.
