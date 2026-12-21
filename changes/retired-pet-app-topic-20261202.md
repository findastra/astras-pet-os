# The GitHub topic `pet-app` is retired everywhere

Astra, 2026-12-02: take the `pet-app` topic (the tag on each repo's GitHub page) off every repo. She had removed it
once before, and it came back. This answers decision 1 of #256 ("The GitHub topic `pet-app`"): the topic goes, and
nothing replaces it. Pets are found by their `pet.json`.

**On GitHub (done 2026-12-02):** the topic was removed from all 78 repos that carried it. One of them, port-web, is
archived: it was un-archived, cleaned and archived again. The `astras-pet-os` topic stays where it was.

**Why it kept coming back:** four checks and three setup documents asked for it. They told every chat that set up or
"fixed" a pet repo to add it, so they are what changed:

- `scripts/idle-flash-audit-20261017.mjs`: A14 asked public pet repos for the topic. It now marks any repo that
  carries it Incorrect, private ones too.
- `scripts/farmer-rounds-20261009.mjs`: the round's "Missing the pet-app topic" warning is now a warning when a repo
  still carries it ("remove the pet-app topic"). Discovery counts only a `pet.json`, not the topic.
- `scripts/check-pets-20261018.mjs` (`npm run check -- --online`): "add the GitHub topic pet-app" is now "remove the
  retired GitHub topic pet-app".
- `scripts/idle-flash-new-repos-20261017.mjs`: new repos get only the `astras-pet-os` topic.
- `scripts/idle-flash-cards-20261017.mjs`: a retired-topic row is never counted as fixed by a branch.
- `apps/github-goldfish-20261008.html`, the hub's copy of the Goldfish page: same change as the Goldfish's own page
  (findastra/github-goldfish, same branch name).
- `PET-FILES.md`, `docs/flash-audit-20261014.md`, `docs/idle-flash-audit-20261017.md` and the Flash Audit rounds'
  README: the topic is no longer part of setting up a pet, of a self-audit or of the idle fixes.
- Tests: the round fixtures use `astras-pet-os`. New `test/retired-pet-app-topic-test-20261202.mjs`: the round flags
  the topic and never asks for it, discovery ignores it, and no script or setup document adds it or asks for it.

**Left as it is:** `"kind": "pet-app"` and `hub.topic` inside every `pet.json` (decision 2 of #256, still Astra's),
the generated ROSTER.md sentence about the topic, the `farm-security` skill's mention of it (skills are claimed by
card 511 for P5), and the dated Flash Audit ledgers, which are records.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-02.
