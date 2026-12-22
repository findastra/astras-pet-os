# Pet files: the rules for every pet app

*Part of the hub ([README](README.md)). The GitHub Goldfish checks these rules across the whole account.*

**Every pet program is built to [PET-PROGRAM-FRAMEWORK.md](PET-PROGRAM-FRAMEWORK.md)** (Astra, 2026-10-13): tool boxes with
versioned labels, ON/OFF and sick on every tool, the notes tool and backlog, the chat bot, links by kind, the status line,
its System Map node, and data that survives updates. Names and versions follow its section 2.

Every pet app is its own repo under `findastra`, named in lowercase words joined by hyphens. Every pet repo has:

| File or setting | Rule |
|---|---|
| **`pet.json`** | See below. Includes an `audit` block. |
| **GitHub topic** | `pet-app`. Added in the repo's About box (the gear). The hub finds pets by this topic. |
| **`README.md`** | Title is the repo name in Title Case. The first lines include the credit `*By Astra.*` (Astra, 2026-10-20: the longer credit lines are retired, card 059: the Intelligent App line of card 033, 2026-10-18 to 2026-10-20, and the pet app line before it, and every check reports a README that still has one). Anywhere else that needs a credit (AGENTS.md, a tool's or folder's README, a page footer) says "By Astra" too. Has a "how to run it" section and a "limits" section that says plainly what is not done. |
| **`AGENTS.md` and `CLAUDE.md`** | Rules so any assistant can pick the repo up. |
| **A pet** | Drawn in the shared style (below). What every part of a pet app is called: [PET-WORDS.md](PET-WORDS.md). |
| **Model and version** | The assistant that built or changed it is recorded (e.g. `Claude Sonnet 5.5 (claude-sonnet-5-5), 2026-10-07`): the "Built with" line in AGENTS.md, then one new file per change in the repo's `changes/` folder (`changes/<topic>-YYYYMMDD.md`), never a new line at the end of AGENTS.md (Astra, 2026-10-21, card 069). |
| **A `LICENSE`** | House default: MIT, "Copyright (c) <year> findastra". |

Public credit is always **Astra**. No keys, `.env` files or personal data in a repo, and no work information. Health and finance pets keep their data on the user's PC.

## pet.json

```json
{
  "pet": "GitHub Goldfish",
  "kind": "pet-app",
  "owner": "Astra",
  "sprite": "sprite.json",
  "job": "One sentence on what it does.",
  "runs_on": "Where it runs.",
  "entry": "index.html",
  "status": "hatching",
  "hub": { "topic": "pet-app", "home": "README.md" },
  "built_with": "Claude Sonnet 5.5 (claude-sonnet-5-5), 2026-10-07",
  "audit": { "cadence": "weekly", "subject": "the findastra GitHub account", "needs": "a GitHub token that can read the private repos" }
}
```

`status` is **hatching** (idea or first draft), **growing** (works, rough edges) or **grown** (finished and maintained). `sprite` and `entry` must be real files in the repo.

## The pet's art

**Data Chip is an owner-requested exception:** its original Data Dealer `drawPet` pixels are rendered
by `scripts/chip-original-20261008.mjs` at integer scale inside the original yellow pocket shell.
The registry's `art_source` selects this native renderer; image generation skips it. Its exact
LCD palette, geometry and original expression shapes are preserved. The hub's nine moods use
the original expression and bob/blink states plus the shared mood stickers.

Pets are **generated** pixel art, not hand-coded any more. One image per pet holds the same
character nine times in a 3×3 grid; a script slices it into the nine moods. The character stays
identical across its moods because it was drawn in a single generation — nine separate
generations give nine slightly different creatures, which is why it is done this way.

- **256 by 256 pixels** for finished transparent mood frames. Mommy's Mommies are two characters
  who are never drawn apart, so they share one square sprite.
- A solid **black outline one pixel thick** around the whole silhouette.
- **Neon, deliberately unnatural colours, and no two pets share a palette.** At sprite size the
  palette tells them apart faster than the silhouette does.
- Dot eyes with a single white highlight, small pink blush cheeks.
- The generator is told **never** to draw the mood symbols. See "One set of mood stickers" below.

### Making or redoing a pet's art

1. Add or edit the pet's line in [`scripts/generate-pets.mjs`](scripts/generate-pets.mjs):
   what the creature is, and its neon colours. The shared `STYLE` string holds everything the
   pets have in common; never fork it per pet.
2. `node scripts/generate-pets.mjs <id>` generates the sheet and converts it. Sheets already on
   disk are skipped, so re-running is cheap and safe; `--force` redoes one.
3. `npm run build` converts the sheets and draws `art/roster.png`. **Look at it** before
   calling anything done.

Each pet costs one image from the image bridge, billed to Astra's OpenAI account, so do not
regenerate the whole set to change one pet.

**Never plainly regenerate a pet whose art Astra has approved.** One generation produces all
nine moods together, so there is no way to redo a single frame: the whole character is re-rolled
and the body comes back different. It has already happened once — asking for spectacles returned
a visibly slimmer penguin. Use `--match` instead:

```
node scripts/generate-pets.mjs <id> --match
```

That keeps a copy of the pet's first approved sheet in `art/sheets/.approved/` and feeds it back
as the reference image, so the model redraws the expressions around the body that exists. Small
additions like glasses should not be generated at all; draw them in
[`scripts/accessories.mjs`](scripts/accessories.mjs), which cannot disturb the body.

A pet can be generated **from another pet's sheet** by giving it `ref`, so the two share a
character design: Astra is one of the Mommy's dancers in a different colourway, generated from
their sheet. The runner always generates a referenced pet first.

### One set of mood stickers

`?`, `!`, `Z`, the tear, the sweat drop and the bandage are **composited from the shared
sticker set** in [`scripts/art-kit.mjs`](scripts/art-kit.mjs), never drawn by the generator.
They are pixel-identical on every pet, so the mood can be read at a glance without learning
each character. A generated sheet that contains a drawn symbol is wrong and should be redone.

### The old hand-drawn system

[`scripts/pets-art.mjs`](scripts/pets-art.mjs) drew the first 32×32 pets by hand with a small
pixel toolkit. It is kept for the drawing primitives and the sticker set that
`art-kit.mjs` exports, and as the record of the original style:

- 32 by 32, one soft coloured outline, a light edge top-left and a shadow bottom-right,
  dot eyes with a highlight, pink cheeks, symmetric about the centre.
- **Nine moods**, all drawn: `idle`, `blink`, `happy`, `curious`, `worried`, `sad`, `sick`, `alarmed`, `sleep`. Each has a clear change: `sad` adds a tear, `sick` tints green and adds a plaster, `worried` adds a sweat drop, `alarmed` adds a "!", `sleep` adds "z".
- Pets **bounce around the screen**: a small hop as they move, a squash when they hit a wall, a blink every few seconds.

### What each mood means

Every pet uses the same nine meanings, so Astra can read any pet's face without learning it twice. A pet must be able to reach all nine; a mood that is drawn but never shown is a bug. The meanings are **Astra's sketch of 2026-10-18** (PET-PROGRAM-FRAMEWORK.md, section 3, `<pet>-emotions`); they replace the earlier key. Most urgent first: when several apply, the first one shows.

| Mood | Sketch | The pet shows it when |
|---|---|---|
| `alarmed` | alarmed | a connected source reports an active alarm, or there is a potential or active security breach |
| `sick` | sick | too many of its tools are broken, or its pet program is broken |
| `curious` | curious | an L3 agent needs L4's (Astra's) authorization or input |
| `worried` | worried | missed runtimes, missed checks, failed audits, token overusage |
| `happy` | happy | it just pushed new information, it has an L3 suggestion for a workflow, or ideas or work are ready |
| `sad` | sad | it hasn't been opened in more than two weeks |
| `idle` | idle | its program is open and Astra hasn't interacted with it recently |
| `blink` | awake | its program is open and Astra has interacted with it recently (the idle frame, blinking every few seconds, until a frame with open eyes is drawn) |
| `sleep` | sleepy | it is running in the background |

`curious` is the mood that asks Astra for something. Use it whenever the pet cannot go on without her: a site needs her to sign in, a token or key is missing or expired, a permission was refused, a file or folder it was pointed at is not there, a decision only she can make. When a pet is `curious` it must say in words what it needs and how to give it. A program it looks after that is **not on this PC** is not a problem: the pet stays `sleep` (PET-PROGRAM-FRAMEWORK.md, section 4).
- Current frame paths are recorded in `art/frames/index.json`. Consumers use that index so they support both existing mood filenames and dated filenames.

### Where the pictures live: one art source (Flash Audit A58, Astra 2026-10-18)

Every picture of every pet lives **only in this hub**, so a picture is changed once, here, and no program's code is
touched. Never copy a pet picture into another repo.

| Pictures | Folder | Address that never changes (link this one) |
| --- | --- | --- |
| Web frames of registered pets (built from `art/sheets/`) | `art/frames/<pet>/` | `art/latest/frames/<pet>/<mood>.png` |
| Moods of desktop-art pets with the shared mood stickers (built) | `art/moods/<folder>/` | `art/latest/moods/<folder>/<mood>.png` |
| Web frames and sheets of draft pets (the build never touches them) | `art/drafts/<pet>/` | `art/latest/drafts/<pet>/<mood>.png` |
| Icons | `art/icons/<repo>-20261012.png` | `art/latest/icons/<repo>.png` |
| App icons built into Windows programs | `art/app-icons/<repo>/` | `art/latest/app-icons/<repo>/<name without date>` |
| Desktop pets, registered and draft, with their `desktop-pet-20261011.json` | `desktop-art/<pet>/` | `art/latest/desktop-art/<pet>/<mood>.png` |
| Fuzzboi Friend's 32 original layers and desktop recipes | `desktop-art/fuzzboi-friend/` | `art/latest/desktop-art/fuzzboi-friend/layers/…` |

Pages and READMEs load `https://raw.githubusercontent.com/findastra/astras-pet-os/main/<address>`; a page that must
work by double-click falls back to `../astras-pet-os/<address>`, the hub folder next to it on Astra's PC. **Link the
address that never changes**, never a dated file name (Astra, 2026-10-24): a new drawing is added to its folder with a
new date, `npm run build` points `art/latest/` at it (`scripts/one-picture-home-20261024.mjs`; every stable path and its
drawing are in `art/latest/index.json`), and every link shows it within 5 minutes. Never hand-edit `art/latest/`. The desktop
pets app reads only this folder, including its draft list, `desktop-art/desktop-drafts-20261018.json` (written by
`scripts/prepare-desktop-drafts-20261011.mjs`, paths relative to the hub), with one exception (Astra, 2026-10-24): while
this folder is held back (another branch, uncommitted changes or unpushed work), Startup Star's live sync says so in
`Documents\Astra's PetOS Data\pictures\pictures-copy-status-20261024.json`, and the star reads `pets.json`, `art/` and
`desktop-art/` from the pictures-only copy next to that file, which the sync keeps exactly like GitHub's main. It trusts
the status for 10 minutes; without a fresh one it reads this folder again. The list lives in the hub, not in
`%LOCALAPPDATA%`, because a program started inside the Claude or Codex app reads and writes that app's private copy of
`%LOCALAPPDATA%`. Windows programs read their frames and `.ico` from `..\astras-pet-os\` when they are built.
**The one exception** is Claude Bot: his exact copy of ChatGPT's BSOD may not be public, so it lives only in his
private repo. His draft-list entry is marked `"private": true` and names only that repo; the desktop reads his
pictures from its folder next to the hub. Check with
`node scripts/one-art-source-20261017.mjs` ([docs/one-art-source-20261017.md](docs/one-art-source-20261017.md)).

**A pet pack carries a copy, in the zip only** (Astra, 2026-10-20, card 058). The Friendly Farmer's pet-packs tool
(`scripts/pet-packs-20261020.mjs`, [MAKE-IT-YOURS.md](MAKE-IT-YOURS.md), section 6) copies one pet's pictures into its
zip when the zip is built, at the hub's own paths (`astras-pet-os/art/…`, `astras-pet-os/desktop-art/…`), so the pack
works with no hub and its own programs find them. The copy lives only in that zip: never in the pet's repo or any
other, and `pet-packs/` is in `.gitignore`. A picture is still changed once, here. Claude Bot's private drawing is never
packed.

## How pets move in the hub

*The old pets page that read these rules was removed (Astra, 2026-10-18). The rules stay in `pets.json` for the desktop
pets (migration plan, Phase 7); the key keeps its old name because pets and scripts read it.*

Every pet's `kind` in `pets.json` picks a row in `pet_life.kinds`, and the old pets page read the
rules from there. Nothing about movement is hard-coded per pet.

| Rule | What it does now |
|---|---|
| `zone: "sky"` | Birds, ghosts, the fairy, the sprite (Astra Wisp) and the angel stay in the top third. |
| `zone: "swim"` | The fish stays at mid height. |
| `zone: "ground"` | Everyone else walks the floor. `hops: true` (humans) bounces as they walk. |
| `climbs: true` | The cat runs up a side wall, hangs, and leaps back off. It always climbs when chased. |
| `flock: true` | Birds fly a loose V behind the first bird in the roster. |
| `friends` | API Fairy, Unity Unicorn and Astra Wisp hang out; so do Papermon Pet, File Master and Data Chip. |
| `tag` | Drum Dog and Python Panther chase each other, taking turns being "it". |
| `chases` | Birds chase bugs and the fish; the fish chases bugs. The chased one runs away. |

Names in `friends`, `tag` and `chases` can be an art id or a kind. A new bug only needs
`"kind": "bug"` to be chased by the birds and the fish. A kind that is not listed simply wanders.
Play never changes a pet's mood: moods report the app's state (below), not the game.

## Adding a pet to the hub

Use the [official language standard](docs/language-stack-20261222.md) when choosing a pet's runtime. Python is a first-class option for analysis and AI. Keep working code and document new dependencies.

Saving goes upward: the pet's repo first, then the Farmer, then everything generated ([RELATIONS.md](RELATIONS.md) has the picture).

1. **In the new pet's repo:** `pet.json` (with an `audit` block, below), README, AGENTS.md and CLAUDE.md. AGENTS.md links this repo (`findastra/astras-pet-os`) and says changes are submitted to the Farmer. Never add the GitHub topic `pet-app`: it is retired (Astra, 2026-12-02, removed it from every repo), and the checks flag a repo that carries it.
2. **The Farmer's daily round finds it** and adds it to `pipeline` in pets.json, so the hub, the Farmer's desk and Astra's profile know about it the next morning. To do it straight away, add the `pipeline` entry yourself and leave a card `NNN-farmer-register-<repo>.md`.
3. **Registering it** (moving it from `pipeline` to `pets`) needs its art. Add its prompt to `PETS` in `scripts/generate-pets.mjs`, then ask Astra first: generating costs money. With `asset_date: "20261009"`, its sheet is `art/sheets/<art>-20261009.png` and its frames are `art/frames/<art>/idle-20261009.png`, etc. The entry needs `repo`, `pet`, `role: "pet"`, `kind` (how it moves), `status`, `job`, `art`, `published`, `added` and `audit`.
4. `npm run build`, `npm run check`, `npm test`.
5. The GitHub Goldfish's weekly audit checks the files and the registry from then on.

## Rounds, self-audits and submissions

Every pet checks itself on a schedule and reports in the same nine moods, so Astra can read any pet's face the same way. The Friendly Farmer runs it all from one place: `scripts/farmer-rounds-20261009.mjs`, every morning, from `.github/workflows/farmer-daily-rounds.yml`.

**The daily round:**

1. Finds pet repos on GitHub the hub does not know (a `pet.json`) and adds them to `pipeline`.
2. Takes each pet's **submission** (below).
3. Runs the **self-audits** that are due. Each pet runs on its `audit.cadence`: `weekly` pets on their own day of the week (spread across the week, listed in [MOOD-KEY.md](MOOD-KEY.md)); the Farmer every day.
4. Writes `status/pets-status.json`: each pet's mood, a one-line bubble, and what it needs from Astra. The old pets page rests each pet in that mood and shows the bubble when clicked; the Farmer's desk lists everyone who **Needs you**.
5. Rebuilds, runs `npm test`, and opens a **pull request** as the Friendly Farmer, from the branch `farmer/rounds-YYYYMMDD`. It never pushes to `main`: Astra reads the changes and merges them (known gap 11, closed 2026-10-17). A newer round's pull request replaces an older one that is still open.

**A pet's stage follows its repo** (Astra, 2026-11-02). When the Farmer hatches a pet, or a round or audit finds a repo
at the wrong stage (a seed or roadmap pet whose repo now has a tool or a page, or a pet whose own pet.json names
another stage), he updates its `stage` in `pet-programs.json`, adds or moves its pets.json entry when it becomes an
animal, runs `npm run build` (which rewrites the README's [Pet stages](README.md#pet-stages) chart and the pet program
pages), and opens a pull request. Moving into the pipeline goes through the gate, so Astra merges it.

**What a self-audit checks:** the pet files above (pet.json, the README credit "By Astra.", "how to run it" and "Limits", AGENTS.md pointing at the hub, CLAUDE.md, LICENSE for public repos, and no retired `pet-app` topic), plus anything only Astra can answer.

**How the round chooses the mood, the same way for every pet** (Astra's sketch, 2026-10-18; most urgent first). The
round only sees GitHub, so it never sets `alarmed`, `sad`, `idle` or `blink`: those come from the Police Station and
the open pet program page once they are built.

| Mood | When | Bubble |
|---|---|---|
| `sick` | **A broken pet program:** pet.json is missing or not valid JSON, or its `entry` file is not in the repo | `To fix: fix pet.json` |
| `curious` | **Only Astra can unblock it:** its job is still a placeholder, or one of its cards says `waiting on Astra: …` or is `for: astra` | `Need: the brand and model of each light` |
| `worried` | A failed self-audit (any number of things to fix), or a check missed by more than a day | `3 to fix: my README needs "Limits", …` |
| `happy` | Clean, and new commits since its last check; it turns back to `sleep` after a day | New work since my last check. |
| `sleep` | Clean with nothing new, not checked yet, or the Farmer cannot see the repo | All good. / Not checked yet. |

So to ask Astra for something, a pet leaves a card with `status: open (waiting on Astra: <what you need>)`. The words after the colon become its bubble, and the Farmer's desk lists it under **Needs you**.

**What each mood means for each pet** comes from `mood_key` in pets.json, filled in with the pet's `audit.subject` (what it checks) and `audit.needs` (what it asks for when curious). The full key is in [MOOD-KEY.md](MOOD-KEY.md) and on the Farmer's desk.

### The audit block

In pets.json, and copied into the pet's own pet.json:

```json
"audit": { "cadence": "weekly", "subject": "your RGB lights and scenes", "needs": "the brand and model of each light" }
```

`cadence` is `daily`, `weekly` or `monthly`.

### Submitting a change to the Farmer

A pet owns its own job, status, bubble lines, mood lines and audit. When it changes any of them, it **submits** the change in its own pet.json, with the date. Its **name** is not submitted this way: names live only in `pet-programs.json` (AGENTS.md, "One list of names"), so a `pet` in `hub.submit` becomes a note for Astra in the round's pull request, never a change:

```json
"hub": {
  "topic": "pet-app",
  "home": "README.md",
  "submit": {
    "date": "2026-10-10",
    "job": "One sentence on what it does now.",
    "status": "growing",
    "says": ["bzz", "all lights on the same page"],
    "moods": { "happy": "Every light took the scene." },
    "audit": { "cadence": "weekly", "needs": "the brand and model of each light" }
  }
}
```

Include only what changed. The next daily round takes it (once per date) and updates pets.json in its pull request; once Astra merges it, the hub, the desk, MOOD-KEY.md and the profile follow. Art, `kind`, friends and relations belong to the Farmer: ask for those with a card in this repo's `handoffs/`, because new art costs money and needs Astra's OK.

A pet that changes its job in pet.json **without** submitting gets a note in its self-audit, so the two never drift apart unnoticed.

### Who tells whom

`relations` in pets.json lists which pet passes what to which: registry, status, findings, cards, key notes, ideas, what shipped, live cues, art. [RELATIONS.md](RELATIONS.md) draws it. Links whose other end is not a pet with a repo (AI models, the Farm, the Kennel, programs, seeds, roadmap pets) go in [system-map.json](system-map.json); the [System Map](system-map-20261012.html) draws both in 3D. Health Hummy, Finance Finch and Meme Fiend are private: their data never leaves the PC and no other pet reads from them.
