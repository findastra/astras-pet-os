# RGBee and Spoonfed Sugarcube are registered pets · 2026-12-03

Astra answered the 2026-12-01 question deck on 2026-12-03 ("Yes, that one too": all recommended). Answer 9, cards 004,
006, 007 and 009: register RGBee, Fuzzboi Friend and Sugarcube with the drawings they have; Mail Snail waits for a
working app. This change registers two of the three.

- **pets.json:** RGBee (`rgbee`) and Spoonfed Sugarcube (`spoonfed`) move from `pipeline` to `pets`, with `role: "pet"`,
  their art (`rgbee`, `spoonfed-sugarcube`, the same ids as their folders in `desktop-art/`), `asset_date: "20261114"`
  and `published: true`. RGBee's kind is `bug` (card 004). Sugarcube's is `tech`, the plain ground walker the other
  object pets use (Data Chip, File Master); kinds are the Farmer's to change. Everything else in both entries is as it
  was, RGBee's Light Hive server line included, and their notes now say when and how they were registered.
- **pet-programs.json:** Spoonfed (#20) and Light Hive with OpenRGB (#22) move from stage `pipeline` to `registered`.
- **Their drawings, nothing generated:** a registered pet's web frames are cut from a sheet in `art/sheets/`, and these
  two had none. Each one's sheet is GPT-6-Astra's nine faces of 2026-11-14 (`desktop-art/<id>/sheet-20261114.png`,
  the drawing its desktop pet and pages already show) laid on the hub's solid grey: every pixel at least half opaque
  keeps its colour, the rest is grey. `art/sheets/rgbee-20261114.png` and `art/sheets/spoonfed-sugarcube-20261114.png`.
- **scripts/generate-pets.mjs:** a line for each that describes those drawings (every registered pet needs one), with
  a note that they were not generated here, so a redo uses `--match`.
- `npm run build` did the rest: their frames in `art/frames/`, `art/latest/`, the roster, the README table and stages
  chart, ROSTER.md, MOOD-KEY.md, RELATIONS.md, PET-PROGRAMS.md, the spawner's page and the System Map.

**Fuzzboi Friend is not registered here.** Startup Star rolls his Fuzzboi from Astra's layers only while he is a draft
(`LoadDraft` in `scripts/desktop-pets-20261011.cs`); a registered pet is loaded without his recipes, so his desktop
pet would lose the roll and his three-click reroll, and the star's self-test (its Fuzzboi reroll check) would fail at
its next rebuild. Registering him needs that star change first, then a rebuild checked on Astra's desktop. Card 006.

Cards 004 and 009 are done; 006 and 007 stay open. Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-03, card 511.
