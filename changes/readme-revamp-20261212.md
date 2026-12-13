# The hub's README, rewritten with today's pictures (2026-12-12)

Astra, 2026-12-12: "The README on Astra's Pet OS needs a complete revamp. I mean, the artwork is outdated. There's
images on there that are old. It's confusing. Just do a total revamp and edit of it. Needs updated badly."

## What was wrong

- **Old pictures.** The System Map, its grant card and the Farmer's Desk were screenshots from 2026-10-17 and
  2026-10-18. The map has since gained dozens of pets and programs and renamed others, and the Farmer's Desk picture
  still said "Astra's Pet Apps" and showed a round from 2026-10-11.
- **Old drawings.** The README showed `art/roster.png`, which the build makes from the registered frames in
  `art/frames/`. Those are older than the newest drawings (the 2026-11-14 round by GPT-6-Astra) that every pet program
  page, icon and desktop pet shows: Python Panther, for one, is still a black panther there and a purple cat everywhere
  else.
- **Confusing.** The install steps were given three times, the System Map was described four times, the same System
  Map picture appeared twice, and docs, community and history were mixed into one list.
- **Wrong.** The Pets Board line said BOARD.md is rebuilt every 30 minutes; the `board` branch was last rebuilt on
  2026-10-18. "Startup Star (not on GitHub yet)": it is a private repo now.

## What changed

- Top, in Astra's order from 2026-10-29 (title, `*By Astra.*` and one sentence, the download line, the picture, her
  L1–L4 table and her installer box, both unchanged): a new System Map screenshot, the Open link, the beginner's guide,
  and a Version and Status line (v0.4.0-beta, early beta).
- **Meet the pets:** a new picture of every numbered pet in `pet-programs.json` (85 on 2026-12-13: 26 registered, 32
  pipeline, 17 roadmap and 10 seeds), grouped by stage, each in its newest drawing from `art/latest/icons/`, then
  the generated stages chart and pet table (unchanged).
- **A look inside:** new screenshots of The Farm's pet program page and a System Map card, the Gear Diagram (2026-12-11)
  and the Model Pet Program.
- **Install:** the steps once, what the installer does to the PC, changing and removing it, the rules for AI agents and
  Make it yours.
- **How it fits together:** one paragraph and a table of the docs; Help (issues, SECURITY.md).
- Quirks, Developer Notes, Credits and License as numbered lists, per the model README.
- New pictures: `docs/images/astras-pet-os-system-map-20261212.png`, `astras-pet-os-system-map-grants-20261212.png`,
  `astras-pet-os-the-farm-20261212.png` (screenshotted from the live site with headless Edge, same content as main) and
  `astras-pet-os-pet-lineup-20261213.png` (from `art/latest/icons/`, where a drawing is saved under its repo name or its
  pet name). The first lineup left out every pet without a pet program page and every icon saved under a pet name, so
  it showed 57; Astra caught it ("theres 75 pets") and it was redrawn the next day. The October pictures are kept, unlinked.

## Not changed

The generated blocks (stages chart, pet table) are byte for byte what `npm run build` writes. `ROSTER.md` and
`art/roster.png` still come from the older registered frames: that is a build question for the Friendly Farmer, listed
as a quirk.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-12.
