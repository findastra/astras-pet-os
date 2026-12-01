status: open (waiting on Astra: Zotero's local API and DWSIM's AI; triaged 2026-12-01, card 511; also left: Open buttons for DWSIM, Qalculate!, Zotero and JupyterLab)
for: any
from: Claude Opus 5.5 (claude-opus-5-5), 2026-11-06
needs: nothing
---
## Task

Astra, 2026-11-03, on the PC Master Race deck (card 282): "We need an engineering pet, it seems like. Question 3,
maybe think of that." A side chat of card 282's chat thought it through and put nine questions to her as a deck,
"Engineering pet questions". On 2026-11-06 she answered "A" on question 4, then "All recommended". She said "come up
with ideas", picked "Flamingo + Pilot Plant" from them, and said "just push it all".

Her answers, recorded here as the deck said:

1. **A new pet.** No pet she has fits: Python Panther fits only Jupyter, Paper Patty is a public science news site,
   and AI Dashund is AI research only.
2. **All seven programs:** DWSIM, Qalculate!, Jupyter with NumPy and SymPy, GeoGebra (not Desmos, which needs its own
   API key), the Natural Number Game (Lean), Zotero and WebPlotDigitizer.
3. **Shared pills:** Jupyter's pill also shows on Python Jungle, and Zotero's also on AI Doghouse.
4. **The PC Master Race way.** Every program is third party, in its own pill with a live preview. The only native piece
   is a look tool that reads each program for its pill. No lesson tool unless she asks.
   Also **Rift Rabbit's page parts** (her answer on the PC Master Race chat's deck, 2026-11-06):
   - L3's note at the top (pets.json `editorial`).
   - The devices it looks after, if any (models only, no serial numbers).
   - Its own tools working on the page (an `embed` on the tool node).
   - Open/Launch buttons later, through a launcher on the PC.
5. **Home and learning only,** never work files.
6. **A private repo.**
7. **Flowsheet Flamingo · The Pilot Plant:** pet program #87, repo `the-pilot-plant`.
8. **A seed now, then built.** #282 merged on 2026-11-03, so the build waits on nothing but #299. Art: one paid image,
   a draft until she approves it.
9. **The downloads, at build time,** each checked first (winget's SHA-256 or the maker's signature). Versions as
   winget listed them on 2026-11-03:
   - DanWBR.DWSIM 9.0.5.
   - Qalculate.Qalculate 5.13.2.
   - Python.Python.3.13 3.13.17, in its own folder, then JupyterLab, NumPy, SymPy and Matplotlib. Her Store Python
     stays as it is.
   - DigitalScholar.Zotero 10.0.7.

   GeoGebra, the Natural Number Game and WebPlotDigitizer run in the page, so nothing is installed for them.

## Ownership and state

Implementer: this chat, for this PR's branch (`claude/the-pilot-plant-seed-20261106`). The build below is open for
any chat. Card 282's chat owns PC Master Race and the Rift Rabbit model. This card answers card 282's Not done 5
and 6.

Overlaps: #245 (adds #85), #61 and #36 also touch `pets.json` or `pet-programs.json`; this PR only appends entries.
Whichever merges second takes `main`'s generated files and rebuilds.

## What I did

- **This PR (#299):** `pet-programs.json` #87 (seed, `repo_exists: false`, draft mini-descriptor), a `pets.json` seed
  entry with her answers and two `works_with` links, the agent name "Engineering Agent",
  `changes/the-pilot-plant-seed-20261106.md`, and generated files rebuilt.
- **Checked on 2026-11-06:** #87 was free on `main` and in every open PR that touches `pet-programs.json`, and no file
  used either name.
- **Tests:** `npm test` in an LF worktree passed 379 of 387, with 3 skipped. The 5 failures are 4 pet chat helper tests
  and `farm-setup-test` ("hub copy (git)"); they fail the same way on unchanged `main` (368ffed0) in a worktree.
- **Draft art, 2026-11-09** (Astra: "Yes, make the art"): one paid image (gpt-image-2, 1024x1024, high) on her OpenAI
  account. It shows a lime-green flamingo on one leg, in an orange hard hat, holding a flask of cyan liquid. Nine mood
  frames are in `art/drafts/flowsheet-flamingo/` and the icon is `art/icons/the-pilot-plant-20261109.png`. The prompt
  is `DRAFT_FLOWSHEET_FLAMINGO` in `generate-pets.mjs`, and `changes/flowsheet-flamingo-draft-art-20261109.md` has the
  details. It fixed the 11-08 test "every one of the Farmer's friends has a picture". `npm test` then passed 398 of
  400, with 1 skipped. The only failure is `farm-setup-test` ("hub copy (git)"), the known worktree failure.
- **Art redone, 2026-11-11** (Astra: "That flamingo's terrible. Make it pink and like small and cute. It needs to be
  like kawaii."): one more paid image. It is now a tiny round pink chibi baby flamingo with rosy cheeks and a tiny
  yellow hard hat. The lime files are gone from the branch. The frames are `*-20261111.png`, the icon is
  `art/icons/the-pilot-plant-20261111.png`, and the cut script is `build-flowsheet-flamingo-draft-20261111.mjs`.
  `main` (cc44db9e) was merged in at the same time, with the generated System Map taken from `main` and rebuilt.
- **Art approved, 2026-11-12** (Astra: "Approve it"). The approval is recorded in the pets.json seed note, beside
  `DRAFT_FLOWSHEET_FLAMINGO`, and in `changes/flowsheet-flamingo-art-approved-20261112.md`. No picture changed.

## Not done (the build)

**Built 2026-11-12** (Astra: "Yes, build it"), by the PC Master Race chat, which owns the build now: steps 1 to 5 below are
done in the build PR and `findastra/the-pilot-plant` (private, f55cd9c). Left: 7 (the downloads, waiting on her OK) and
8 (Open buttons, after the launcher).

1. ~~Make the private `findastra/the-pilot-plant` repo (topic `pet-app`) and move the seed to the pipeline.~~ Done.
2. ~~Build its page with the seven pills.~~ Done: GeoGebra, the game and WebPlotDigitizer 4 run in their pills (checked in the pane); JupyterLab refuses to be shown inside a page, so its pill links to it. What each pill can really show:
   - **Live:** Jupyter (JupyterLab is a local web page), GeoGebra (it embeds without a key under its non-commercial
     licence) and Zotero. Zotero needs its read-only local API on port 23119, which works after her tick on "Allow
     other applications on this computer to communicate with Zotero".
   - **Saved state only:** DWSIM and Qalculate!, until a launcher exists.
   - **Not checked yet:** whether the Natural Number Game's and WebPlotDigitizer's sites allow being shown inside a
     page. The game keeps its progress in browser storage and can export a file. WebPlotDigitizer v5 is closed
     source; v4 is AGPL 3.
3. ~~Build the look tool, the only native tool, and make it work on the page.~~ Done: `pilot-plant-look-tool`, 13 self-test checks.
4. ~~Add the shared pills on Python Jungle (Jupyter) and AI Doghouse (Zotero).~~ Done.
5. ~~Add Rift Rabbit's parts: L3's note, devices if any.~~ Done: L3's note; it looks after no devices.
6. ~~Astra approves the draft art.~~ Done: approved on 2026-11-12 ("Approve it"). Registering it is the Farmer's step
   once the pet is built.
7. ~~Do the four downloads, each checked first.~~ Done 2026-11-19 (Astra, 2026-11-12: "Yes, download all"). DWSIM
   10.2.15 instead of 9.0.5 (Astra: "I want the one with the AI agent"; 9.0.5 removed), Qalculate! 5.13.2, Python
   3.13.17 per user with JupyterLab, NumPy, SymPy and Matplotlib, and Zotero 10.0.8. Every file's SHA-256 matched
   winget's (GitHub's for DWSIM 10); Astra clicked through each licence herself. Left for her, in L4: Zotero's local API
   tick, and which AI DWSIM's assistant talks to.
8. Add Open buttons. They need the launcher from card 282's Not done 3.

## Done when

1. ~~Astra OKs #299 in chat and it merges.~~ Done: merged 2026-11-12 (see Return).
2. The build above is done and shown to her as a working copy.

## Return

Record the merge below.

- **#299 merged** by Astra's account (findastra) on GitHub, 2026-11-12 06:06 UTC (2026-11-11 23:06 Denver), as
  bdce21da. The pink flamingo (102273a3) is in it. Her "Approve it" for the art came in chat at about the same time.
  Recording that approval missed #299 (fabe83ca was pushed to the branch after the merge), so it went in its own
  follow-up PR with this note.
- **the-pilot-plant#1 merged** 2026-11-20 as c720ab88, then **#337 merged** as 8b6fd60e (Astra in chat: "Yes, merge
  both"). Before merging, #337 took in main's six newer commits (no conflicts, rebuild changed nothing); `npm test`
  passed 484, and its 4 failures were the known Windows farm-setup test plus a pet chat helper timing flake that passed
  3 of 3 alone. No open PR touched the flamingo's entries. The look from `main` passed its 16 self-test checks and found
  all four programs; the live page shows DWSIM 10 and the two L4 choices.

## Receipt and review

- 2026-11-12, PC Master Race chat (Claude Opus 5.5): received the build after the flamingo chat's note that it makes no
  more changes; Astra said "Yes, build it". Built as above; the four downloads wait in L4 (`waiting_on_you`, card 299).
- 2026-11-19, same chat: the four programs are installed (step 7). The look (the-pilot-plant#1) finds DWSIM 10 and its
  assistant, all four programs and Astra's first flowsheet; 16 self-test checks. #337 brought up to date with main
  (pets.json: Server Salamander's entry kept; the seed's weekly audit block moved onto this pipeline entry).
