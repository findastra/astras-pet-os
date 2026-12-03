status: open (Astra said yes on 2026-12-03, deck answer 9; first Startup Star must keep his Fuzzboi roll for a registered pet, then a star rebuild checked on her desktop)
for: farmer (any assistant working on astras-pet-os)
from: Claude Opus 5.5 (claude-opus-5-5), 2026-10-09
needs: PET-FILES.md "Adding a pet to the hub", PET-WORDS.md, pets.json, scripts/generate-pets.mjs, findastra/fuzzboi-friend, findastra/fuzzbois
---
## Ready: apply the patch, don't regenerate
Everything below is already done and waiting as one patch in the pet's repo:
[`findastra/fuzzboi-friend` `hub-registration/registration-20261009.patch`](https://github.com/findastra/fuzzboi-friend/blob/main/hub-registration/registration-20261009.patch)
(notes: [`hub-registration/README.md`](https://github.com/findastra/fuzzboi-friend/blob/main/hub-registration/README.md)). It holds the
pets.json entry and new `fuzzboi` kind, the updated Fuzzbois candidate line, the generator prompt and
reference, the app copy, the **paid mood sheet** (generated 2026-10-09 after Astra added credits) and the
rebuilt frames, roster and the old pets page's data file. Checked against `main` at `52637db`: applies cleanly, `npm run check`
says 19 pet apps, 48 tests pass. Astra asked to keep it out of this repo until her hub update.

```
git apply path/to/fuzzboi-friend/hub-registration/registration-20261009.patch
npm run build && npm run check && npm test
```

**Do not run `generate-pets.mjs fuzzboi-friend`**: the sheet is in the patch, and a re-run costs money and
re-rolls the character. The art is a draft until Astra approves it. The frames are already in the pet's
repo (`art/`, listed in `sprite-20261009.json`), so step 4's copy is done.

## Task
Welcome a new pet to the hub: **Fuzzboi Friend** (`fuzzboi-friend`). Its app lets a friend type
a six-digit hex code and get that exact Fuzzboi, drawn from Astra's own layers in
`findastra/fuzzbois`. The app is `fuzzboi-friend-20261009.html`, live at
<https://findastra.github.io/fuzzboi-friend/>. Fuzzbois' own site, the Fuzzboi Forge, is live at
<https://findastra.github.io/fuzzbois/>.

1. Copy `fuzzboi-friend-20261009.html` from `findastra/fuzzboi-friend` to
   `apps/fuzzboi-friend-20261009.html`. (It loads its rules and layers from the Fuzzbois website,
   so it needs the internet, also inside the old pets page.)
2. Add the `pets.json` entry: `repo: "fuzzboi-friend"`, `pet: "Fuzzboi Friend"`, `role: "pet"`,
   `art: "fuzzboi-friend"`, `status: "hatching"`, `visibility: "public"`, `added: "2026-10-09"`,
   `asset_date: "20261009"`, `interface_url` and `interface_local_url`:
   `"apps/fuzzboi-friend-20261009.html"`, `interface_live_url`: `"https://findastra.github.io/fuzzboi-friend/"`,
   job: "Makes your own Fuzzboi: type a six-digit hex code and get that exact Fuzzboi, drawn from
   Astra's layers, as a PNG." `published: true` (the public repo exists, with topic `pet-app`).
   `kind`: a Fuzzboi is a fuzzy ground creature; pick a ground kind (an unlisted kind just wanders).
   Suggested `says` lines: "what's your code?", "fluffing you up…", "ooh, a rare one!", "save it before you lose it".
   **Also fix the stale entry** near the end of pets.json: Fuzzbois (`fuzzbois`) still says "Local
   art project, not published", but it is a public repo with a live website. Update the `why`.
3. **Art: ask Astra first.** Fuzzbois are her hand-drawn characters, so the options are (a) build
   the nine moods from her layers in `fuzzbois/site/layers/` plus the shared mood stickers, as an
   owner-approved exception like Chip, or (b) one paid generated sheet. Until she picks, the app's
   pet well shows a Fuzzboi made from her layers (code 725001: pink cloud, flower) as a stand-in.
   Whichever she picks, the palette must not match another pet's.
4. `npm run build`, look at the roster sheet, `npm run check`, `npm test`. Then copy the nine
   frames to `findastra/fuzzboi-friend` (`art/`) and list them in its `sprite-20261009.json`.

## Done when
Fuzzboi Friend shows in the hub and ROSTER.md, the Fuzzbois entry is current, and checks pass.
The art stays a draft until Astra approves it.

## Return
Work on a branch, open a PR, set this card to `status: done`.

## 2026-12-03: Astra said yes; not registered yet, and why

Claude Opus 5.5 (`claude-opus-5-5`), a helper of the card 511 chat. Astra's answer 9 to the 2026-12-01 deck
(2026-12-03, all recommended): register RGBee, Fuzzboi Friend and Sugarcube with the drawings they have. RGBee and
Sugarcube were registered the same day (`changes/register-rgbee-and-sugarcube-20261203.md`). Fuzzboi Friend was left
in the pipeline on purpose:
- Startup Star rolls his Fuzzboi from Astra's layers, and his three clicks reroll the body style, only for a **draft**:
  `PetSprite.LoadDraft` in `scripts/desktop-pets-20261011.cs` reads the `variants` of his draft entry. `LoadPets` loads
  the registered pets first and skips a draft with the same id, so once he is in `pets` he would be a still picture,
  `NextFuzzStyle` would do nothing, and the star's self-test (`Fuzzboi body did not change to C`) would fail at its next
  rebuild, which every later star rollout runs.
- **What is left, in order:** (1) the star gives a registered Fuzzboi Friend his draft entry's recipes (name, role and
  page from pets.json; roll, reroll and mood faces from the draft list), with its self-test; (2) the registration itself:
  the paid sheet of 2026-10-09 from this card's patch (`art/sheets/fuzzboi-friend-20261009.png`; its reference is now
  `art/drafts/fuzzboi-friend/fuzzboi-friend-ref-20261009.png`), the patch's generator line and kind `fuzzboi`, then
  `npm run build`; (3) the star rebuilt and checked on Astra's desktop (his roll, three clicks, the self-test), which
  only her PC can show.
- Also seen: his `interface_live_url` and `app_url` (findastra.github.io/fuzzboi-friend/...) answer 404, since his repo
  is private with Pages off; the Fuzzbois site is now findastra/fuzzboi-factory (findastra.github.io/fuzzboi-factory/).
  His own pet.json still asks for "your OK to register me in the hub".
