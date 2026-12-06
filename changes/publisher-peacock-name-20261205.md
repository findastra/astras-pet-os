# Publisher Peacock and Peacock Press, Pet Program #88 (2026-12-05)

Astra, 2026-12-05: "new pet... I don't know what to call it. So look at the other pets and pick one for me. It's not
just about fiction. I might write other books too, so it'll just be like the publisher pet or something." Claude picked
**Publisher Peacock** (Pet) and **Peacock Press** (Pet Program), repo `peacock-press`, number 88 (68 and 85 skipped:
numbers are never reused). Stage `seed`: the repo is built locally and waits for its GitHub repo to exist.

Job: keeps every book and story Astra writes in one library (Wren and Halyard, Iris the Origin Story), with each
book's rules and the story-writing tricks (Story Skills and Author Toolkit, MIT, third-party).

Checked: `node test/name-list-test-20261016.mjs` (3 pass). The full `npm test` run did not finish in this cloud
session; not verified here.

Claude Opus 5.5 (`claude-opus-5-5`).

## Later the same day: into the pipeline

Astra: "Make sure you follow the rules for making a new pet program. They're under the friendly farmer." Following
PET-FILES.md, "Adding a pet to the hub": Peacock Press moved to stage `pipeline` in pet-programs.json, got its
`pipeline` entry in pets.json (by hand, ahead of the Farmer's round), and `npm run build` generated its framework page
(`apps/pet-programs/peacock-press-20261018.html`) and Markdown pet. No art: that needs Astra's OK (it costs money).

## Checks (later still, 2026-12-05)

- The GitHub repo findastra/peacock-press now exists and holds the Pet Program (`repo_exists: true`).
- Agent name in developer words: Publishing Agent (Control Hub: Peacock Press).
- Full `npm test` before this fix: 2 failures, both from the new entry. Fixed: the agent name. Still failing, by design
  until Astra approves art: `test/desktop-drafts-test-20261018.mjs` ("every pet on the Friendly Farmer's list comes out on
  the desktop"), because Publisher Peacock has no picture yet. Generating one costs money, so it waits on her OK.
