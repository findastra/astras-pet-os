# Tools and tricks

What a pet **has** and what a pet **knows**. Companion to [PET-PROGRAM-FRAMEWORK.md](PET-PROGRAM-FRAMEWORK.md) and
[PROTECTION-RINGS.md](PROTECTION-RINGS.md). Astra, 2026-10-14; the three kinds and the runtime and security chart below
added 2026-10-18 (Astra: "we need to anticipate how tricks and tools will be regarded by security").

## Tools, tricks and harness skills: one line each

- A **tool** is code. A computer runs it the same way every time, with no AI. It lives on **L1**.
- A **trick** is a way of using the pet's 3rd party programs, native programs, native tools and native tricks (Astra,
  2026-10-21: "a way of using all the 3rd Party Programs, Native Programs, Native Tricks, and Native Tools"), written
  as instructions. A trick may use the pet's other tricks. **It is owned at L2 and followed at L3**: the pet keeps it (in its repo, on its page's
  L2 tool panel, tracked by Skill Scout), and only an AI in the seat can carry it out. With nobody in the seat it is text
  that does nothing. That is why a pet without an agent has tools but no tricks it can use.
- A **harness skill** is instructions too, but it belongs to **the seat** (Claude Code or Codex, installed on this PC),
  not to any pet. It helps an AI work *on* a pet. It is shown on the pet's L3 tool panel.

When an AI has to follow it, it is a trick or a harness skill, never a tool. A trick does the pet's own job; a harness
skill helps whoever builds or repairs the pet ([ASTRAS_PET_OS.md](ASTRAS_PET_OS.md), section 8.6: runtime and
development `SKILL.md`). Today no pet has a harness of its own, so every trick is followed by Claude Code or Codex in
the seat.

## Native programs, native tools, native tricks: what the map draws (Astra, 2026-10-19)

**Native** means Astra (the farm's owner) made it; **third-party** means someone else did. Everything a pet program
owns is one of three kinds, and only programs are drawn on the [System Map](system-map-20261012.html):

| Kind | What it is | The test | On the System Map |
|---|---|---|---|
| **Native program** | A program, site, world or app that is opened or run on its own, and that a pet looks after | Would a person open or run it by itself? (Startup Star, the System Map, Ghost Protocol, Piranesi House) | **Drawn**, as a pink cube (Startup Star as its star) |
| **Native tool** | Code the pet program owns and runs with no AI, for one job: a script, an editor tool, a plugin | Does code run it, with no AI deciding? (repo-catcher, world-validator, sticker-manager) | **Not drawn**: listed on its pet program's card, in a section that folds |
| **Native trick** | A way of using the pet's 3rd party programs, native programs, native tools and native tricks: written steps its seated AI follows, a `SKILL.md` | Does an AI have to read it and make choices? (pet-finder, make-a-prop-look-real, dm-cleanup) | **Not drawn**: listed on its pet program's card, in a section that folds |

A line that starts or ends at a tool or trick is drawn from its pet program, marked "via" it. Third-party programs are
drawn as satellites on ring 5, as before. Every native program, tool and trick is a node in `system-map.json`
(`own-program`, `tool` or `trick`; `of` names its pet program), so the map, the pet program pages and
[the registry table](#the-registry-every-program-tool-and-trick) always agree. Applied to what existed on 2026-10-19:
Startup Star and the System Map are native programs of The Farm (each is opened on its own); vcc-package-manager and
vrchat-avatar-upload are native tricks of Unity Stable (no code, only written steps; planned until written as skill
files).

**Who does the work decides the kind** (Astra, 2026-10-24, "Program, Tool or Trick" deck, all four answers as
recommended): a person opens it, a native program; code runs it with no AI deciding, a native tool; an AI reads written
steps and makes choices, a native trick. Size or purpose never changes the kind. Where each goes on a pet program page:

| Level | Holds |
|---|---|
| L1 control panel | What runs: 3rd party programs, native programs, native tools, devices |
| L2 control panel | The pet program and its native tricks |
| L3 control panel | Only L3 talking with L4 about this pet program: what L3 asks you, its suggestions, who is seated |
| L4 control panel | You and your records: approvals, grants, keys, maintenance, the Pet ID (with the update history under Stamps) |

Something with both a script and written steps is both: the script is a native tool in L1, the steps a native trick in
L2 that uses it, and what the AI then asks you shows in L3 (Rift Rabbit's update-audit, 2026-10-24). Saved setups that
code runs when you press a button are a native tool, not a trick (Rift Rabbit's VRChat setups: the launcher runs them).

## The chart: what runs, and how security sees it

| | **Tool** (L1) | **Trick** (owned at L2, followed at L3) | **Harness skill** (the seat, L3) |
|---|---|---|---|
| What it is | Code a pet program owns: a script, page, program or section. The pet's hands. | Written steps for doing the pet's job with its tools. The pet's training. | Written steps that help an AI work on a pet (build it, test it, hand it off) |
| Developer word | Program, module, utility | **Skill** (a `SKILL.md` file), prompt, workflow (runtime skill) | **Skill**, agent instructions (development skill) |
| Owner | One pet program | One pet program (its repo) | The seat: Claude Code or Codex on this PC (`%USERPROFILE%\.claude\skills`, `%USERPROFILE%\.agents\skills`; installed from their masters by Luna's Log's skill-install-tool) |
| Who runs it | The computer | The AI in the pet's seat (L3) | The AI in the seat, on every pet it works on |
| Needs AI to run | No | Yes; without an agent it does nothing | Yes |
| Same result every time | Yes | No: a model reads it and decides | No |
| Permissions | Its own ring and grants (R W X), never more | **None of its own.** It uses only what the pet already has (its 3rd party programs, native programs, native tools and native tricks), under the pet's grants. It never brings new code or permissions. | **None of its own.** It uses the seat's permissions, which reach every pet the seat works on |
| Main risk | Bad or changed code, a stranger's code (supply chain), a grant that is too wide | Prompt injection, steps that drift, steps that steer an agent into misusing a tool | The same as a trick, across every pet the seat touches |
| What actually holds | The grant, the ON/OFF switch in the core, tests; the sandbox (planned) | **Only the grants on the tools it uses.** The text holds nothing: skill instructions are not security boundaries (ASTRAS_PET_OS.md, section 8.6) | The harness's own permission questions (grant 4 in PROTECTION-RINGS.md) and the rules in AGENTS.md |
| How security checks it | Tests, the file's hash, a code diff, its ring and grants | Skill Scout's diff (what changed, who, why), a checker agent, and a read for asks to download, reveal secrets or break a rule; the list of tools it names | The same as a trick, plus which pets it can reach |
| On the page | A tool box: `<pet-program>-v<version>-<tool>-v<tool version>` (L1 tool panel) | A trick box: `<pet-program>-v<version>-<trick>-trick-v<trick version>`, with where it came from and which programs, tools and tricks it uses (L2 tool panel; "running now" on the L3 tool panel) | Listed on the pet's L3 tool panel as what the seat brings |
| Turning it off | ON/OFF on its tool box; the state lives in the core, so the tool cannot turn itself back on | ON/OFF on its trick box. This holds only while the agent obeys it ([known gap 14](PROTECTION-RINGS.md#known-gaps)); to stop a trick for certain, also switch off the programs and tools it uses | Remove it from the seat |
| Who keeps track | Its pet program | **Skill Scout** tracks every trick: what changed, who changed it and why | Skill Scout (it watches every `SKILL.md`, the seat's too) |
| From a stranger (the Shed) | Quarantine, a checker agent, L4, then it runs in the sandbox (planned) | Quarantine; read as data first; never adds a tool; L4 | The same as a trick |
| When it fails | A crash or a wrong answer you can repeat | An agent does something that sounds right but is wrong; hard to repeat | The same as a trick, on any pet |

**For security, in short: lock the tools, review the tricks.** A trick can do no more than the programs, tools and
tricks it can reach, so its review lists every one it names, and Skill Scout flags a trick that starts naming a new one.

## Real examples

| Pet | Tool (what it has) | Trick (what it knows) |
|---|---|---|
| File Master | `repo-catcher`: a PowerShell script that lists repos on the PC that were never pushed | **Weekly stale-repo sweep:** run repo-catcher, read its report, pick the repos that matter, and write a handoff card asking Astra which to push or archive |
| Friendly Farmer (The Farm) | `astras-pet-os-system-map`: the 3D map page (a native program since 2026-10-19, because it is opened on its own) | **How to Take Care of Your Farm!:** the first-run tutorial, walking a new farmer around the map one ring at a time |
| Gone Ghost (Am I a Ghost?) | `name-eraser`: replaces a name with `USER` in files | **Scrub before posting:** before a vet-clinic ticket goes out, run name-eraser as a dry run, run the secret scan, show L4 the exact text, then post |
| Unity Unicorn | `harness-strapper`: a Unity editor tool that rigs avatars | **Rig a new avatar:** import it, run harness-strapper, check the bones, then record which avatar it is rigged on in the tool box |
| Unity Unicorn | `prop-decomposer`: a Blender script that takes a real model apart into its parts | **Make a prop look real** (`unity-stable-v0.3.0-make-a-prop-look-real-trick-v1.0`, 2026-10-18, in unity-unicorn's `skills/make-a-prop-look-real`): start from a real CC0 model, run prop-decomposer, restyle by mask, paint brands out of every map, mount at true size |

Tricks that already exist: `skills/handoff`, `skills/pet-finder` and `skills/pet-organizer` in this repo are The Farm's
tricks. They are instructions, and they only use tools the agents already have (git, files, the pet-finder tool).
Every trick a pet's repo holds is in the registry below.
A harness skill that exists: `vrchat-unity-world` in Claude Code on Astra's PC, which helps any AI work on Astra's
VRChat worlds; no pet owns it.

## Shared tools and grants

One tool can be used by several pets. There is only **one copy**, owned by one pet program; other pets get a **grant**.

- A grant says exactly which **folders**, which of **R W X**, and what **limits** (how many results, how often).
- Gatekeeper Goddess (Iron Gates) issues grants; L4 approves them. Both pets show the grant in their connection box.
- Example: `pet-program-12-v1.0-everything-search-v1.0` is File Master's connector to Everything (a third-party
  search program). File Master's grant: the whole PC, read only. Wifi Butterfly's grant: its own folder only,
  read only, 50 results per search.

Never make a separate copy for each pet (`friendly-farmer-everything-search`, `wifi-butterfly-everything-search`):
copies drift apart, and a security patch has to be applied to every copy.

## Third-party tools and tricks: the Shed

Other creators make tools and tricks too. They are welcome, and they are treated like a pet from another farm.

- **The Shed** is the public place for third-party tools and tricks, as the Kennel is for pets
  ([findastra/the-shed](https://github.com/findastra/the-shed)). Creators submit them; the community and the
  maintainers review them.
- A **third-party trick** is only text, but text can steer an agent (prompt injection). A **third-party tool** is code
  from a stranger. Both go into quarantine, a checker agent reviews them, and the farm's L4 approves before they run.
- Trust tiers, highest first: **official** (signed by the maintainers), **Shed-verified** (reviewed and adopted
  through the Shed), **community** (anything else, always shown with a warning).
- Developer words: third-party tricks are **skills** or **prompts**; third-party tools that connect an agent to a
  program are **plugins** or **MCP servers**.

## The registry: every program, tool and trick

Every native program, native tool and native trick of every pet program, and every third-party program a pet program
runs, by pet program number. Generated from `system-map.json` and `pet-programs.json` by `npm run build`; change the
data, never this table. Private pets (Health Hummy, Finance Finch) and private repos are left out.

<!-- registry:start (generated from system-map.json by scripts/system-map-20261012.mjs; do not edit by hand) -->
520 rows: 25 native programs, 231 native tools, 36 native tricks, 228 third-party programs. A pet program itself is listed in [PET-PROGRAMS.md](PET-PROGRAMS.md); a third-party program is listed once for each pet program that runs it.

| # | Pet | Pet program | Kind | Name | Label | State |
|---|---|---|---|---|---|---|
| 1 | Friendly Farmer | The Farm | native program | Astra’s PetOS System Map | `the-farm-v1.0-astras-pet-os-system-map-v1.0` | Works today |
| 1 | Friendly Farmer | The Farm | native program | How to Take Care of Your Farm! | `the-farm-v1.0-beginner-guide-v1.0` | Works today |
| 1 | Friendly Farmer | The Farm | native program | Startup Star | `the-farm-v1.0-startup-star-v1.0` | Works today |
| 1 | Friendly Farmer | The Farm | native tool | astras-pet-os-mcp | `the-farm-v1.0-astras-pet-os-mcp-v1.1` | Works today |
| 1 | Friendly Farmer | The Farm | native tool | click-check | `the-farm-v1.0-click-check-v1.0` | Works today |
| 1 | Friendly Farmer | The Farm | native tool | daily-rounds | `the-farm-v1.0-daily-rounds-v1.0` | Works today |
| 1 | Friendly Farmer | The Farm | native tool | farm-pets | `the-farm-v1.0-farm-pets-v1.0` | Works today |
| 1 | Friendly Farmer | The Farm | native tool | flash-audit | `the-farm-v1.0-flash-audit-v1.0` | Works today |
| 1 | Friendly Farmer | The Farm | native tool | flash-audit-walk-tool | `the-farm-v1.0-flash-audit-walk-tool-v1.0` | Works today |
| 1 | Friendly Farmer | The Farm | native tool | make-it-yours | `the-farm-v1.0-make-it-yours-v1.0` | Works today |
| 1 | Friendly Farmer | The Farm | native tool | markdown-pets | `the-farm-v1.0-markdown-pets-v1.0` | Works today |
| 1 | Friendly Farmer | The Farm | native tool | pet-chat-helper | `the-farm-v1.0-pet-chat-helper-v1.0` | Works today |
| 1 | Friendly Farmer | The Farm | native tool | pet-finder | `the-farm-v1.0-pet-finder-v1.0` | Works today |
| 1 | Friendly Farmer | The Farm | native tool | pet-moods | `the-farm-v1.0-pet-moods-v1.0` | Works today |
| 1 | Friendly Farmer | The Farm | native tool | pet-packs | `the-farm-v1.0-pet-packs-v1.0` | Works today |
| 1 | Friendly Farmer | The Farm | native tool | pet-privatizer | `the-farm-v1.0-pet-privatizer-v1.0` | Works today |
| 1 | Friendly Farmer | The Farm | native tool | pet-program-spawner | `the-farm-v1.0-pet-program-spawner-v1.0` | Works today |
| 1 | Friendly Farmer | The Farm | native tool | pet-teams | `the-farm-v1.0-pet-teams-v1.0` | Works today |
| 1 | Friendly Farmer | The Farm | native tool | profile-round | `the-farm-v1.0-profile-round-v1.0` | Works today |
| 1 | Friendly Farmer | The Farm | native tool | retire-check | `the-farm-v1.0-retire-check-v1.0` | Works today |
| 1 | Friendly Farmer | The Farm | native tool | broken-tools-on-the-farm | `the-farm-v1.0-broken-tools-on-the-farm-v1.0` | Planned |
| 1 | Friendly Farmer | The Farm | native tool | seed-suggester | `the-farm-v1.0-seed-suggester-v1.0` | Planned |
| 1 | Friendly Farmer | The Farm | native trick | click-check-round | `the-farm-v1.0-click-check-round-trick-v1.0` | Works today |
| 1 | Friendly Farmer | The Farm | native trick | daily-rounds-trick | `the-farm-v1.0-daily-rounds-trick-v1.0` | Works today |
| 1 | Friendly Farmer | The Farm | native trick | flash-audit-round | `the-farm-v1.0-flash-audit-round-trick-v1.0` | Works today |
| 1 | Friendly Farmer | The Farm | native trick | handoff | `the-farm-v1.0-handoff-trick-v1.0` | Works today |
| 1 | Friendly Farmer | The Farm | native trick | pet-finder | `the-farm-v1.0-pet-finder-trick-v1.0` | Works today |
| 1 | Friendly Farmer | The Farm | native trick | pet-organizer | `the-farm-v1.0-pet-organizer-trick-v1.0` | Works today |
| 1 | Friendly Farmer | The Farm | native trick | profile-round-trick | `the-farm-v1.0-profile-round-trick-v1.0` | Works today |
| 1 | Friendly Farmer | The Farm | native trick | retire-a-pet | `the-farm-v1.0-retire-a-pet-trick-v1.0` | Works today |
| 1 | Friendly Farmer | The Farm | third-party program | GitHub |  | Works today |
| 1 | Friendly Farmer | The Farm | third-party program | Google Fonts |  | Works today |
| 1 | Friendly Farmer | The Farm | third-party program | Node.js |  | Works today |
| 1 | Friendly Farmer | The Farm | third-party program | REA |  | Works today |
| 1 | Friendly Farmer | The Farm | third-party program | three.js r128 |  | Works today |
| 1 | Friendly Farmer | The Farm | third-party program | Web browser (WebGL) |  | Works today |
| 1 | Friendly Farmer | The Farm | third-party program | Canva |  | Missing: needs planning |
| 1 | Friendly Farmer | The Farm | third-party program | Epic Games Launcher |  | Missing: needs planning |
| 1 | Friendly Farmer | The Farm | third-party program | MCP for Unity 10.3.0 |  | Planned |
| 1 | Friendly Farmer | The Farm | third-party program | OBS Studio |  | Missing: needs planning |
| 1 | Friendly Farmer | The Farm | third-party program | Overwolf |  | Missing: needs planning |
| 1 | Friendly Farmer | The Farm | third-party program | Steam |  | Missing: needs planning |
| 1 | Friendly Farmer | The Farm | third-party program | TikFinity |  | Missing: needs planning |
| 1 | Friendly Farmer | The Farm | third-party program | TikTok LIVE Studio |  | Missing: needs planning |
| 1 | Friendly Farmer | The Farm | third-party program | Wallpaper Engine |  | Missing: needs planning |
| 2 | GitHub Goldfish | GitHub Aquarium | native program | Pets Board | `github-aquarium-v1.0-pets-board-v1.0` | Works today |
| 2 | GitHub Goldfish | GitHub Aquarium | native tool | being-checked-or-drafts | `github-aquarium-v1.0-being-checked-or-drafts-v1.0` | Works today |
| 2 | GitHub Goldfish | GitHub Aquarium | native tool | blatant-checker | `github-aquarium-v1.0-blatant-checker-v1.0` | Works today |
| 2 | GitHub Goldfish | GitHub Aquarium | native tool | branch-sweeper | `github-aquarium-v1.0-branch-sweeper-v1.0` | Works today |
| 2 | GitHub Goldfish | GitHub Aquarium | native tool | broken-on-main | `github-aquarium-v1.0-broken-on-main-v1.0` | Works today |
| 2 | GitHub Goldfish | GitHub Aquarium | native tool | close-or-keep | `github-aquarium-v1.0-close-or-keep-v1.0` | Works today |
| 2 | GitHub Goldfish | GitHub Aquarium | native tool | document-control-checker | `github-aquarium-v1.0-document-control-checker-v1.0` | Works today |
| 2 | GitHub Goldfish | GitHub Aquarium | native tool | naming-corrections | `github-aquarium-v1.0-naming-corrections-v1.0` | Works today |
| 2 | GitHub Goldfish | GitHub Aquarium | native tool | never-say-checker | `github-aquarium-v1.0-never-say-checker-v1.0` | Works today |
| 2 | GitHub Goldfish | GitHub Aquarium | native tool | organizational-checker | `github-aquarium-v1.0-organizational-checker-v1.0` | Works today |
| 2 | GitHub Goldfish | GitHub Aquarium | native tool | outstanding-items | `github-aquarium-v1.0-outstanding-items-v1.0` | Works today |
| 2 | GitHub Goldfish | GitHub Aquarium | native tool | project-image-generator | `github-aquarium-v1.0-project-image-generator-v1.0` | Works today |
| 2 | GitHub Goldfish | GitHub Aquarium | native tool | report-exporter | `github-aquarium-v1.0-report-exporter-v1.0` | Works today |
| 2 | GitHub Goldfish | GitHub Aquarium | native tool | showcase-checker | `github-aquarium-v1.0-showcase-checker-v1.0` | Works today |
| 2 | GitHub Goldfish | GitHub Aquarium | native tool | systemic-checker | `github-aquarium-v1.0-systemic-checker-v1.0` | Works today |
| 2 | GitHub Goldfish | GitHub Aquarium | native tool | waiting-on-a-chat | `github-aquarium-v1.0-waiting-on-a-chat-v1.0` | Works today |
| 2 | GitHub Goldfish | GitHub Aquarium | native tool | waiting-on-you | `github-aquarium-v1.0-waiting-on-you-v1.0` | Works today |
| 2 | GitHub Goldfish | GitHub Aquarium | native tool | achievement-tracker | `github-aquarium-v1.0-achievement-tracker-v1.0` | Planned |
| 2 | GitHub Goldfish | GitHub Aquarium | native tool | findastra-readme-auditor | `github-aquarium-v1.0-findastra-readme-auditor-v1.0` | Planned |
| 2 | GitHub Goldfish | GitHub Aquarium | native trick | branch-sweep-round | `github-aquarium-v1.0-branch-sweep-round-trick-v1.0` | Works today |
| 2 | GitHub Goldfish | GitHub Aquarium | native trick | red-jobs | `github-aquarium-v1.0-red-jobs-trick-v1.0` | Works today |
| 2 | GitHub Goldfish | GitHub Aquarium | third-party program | GitHub |  | Works today |
| 2 | GitHub Goldfish | GitHub Aquarium | third-party program | Node.js |  | Works today |
| 4 | API Fairy | API Fairy Ring | native program | API Fairy app | `api-fairy-ring-v1.0-api-fairy-app-v0.1.0` | Works today |
| 4 | API Fairy | API Fairy Ring | native tool | desktop-signal | `api-fairy-ring-v1.0-desktop-signal-v1.0` | Works today |
| 4 | API Fairy | API Fairy Ring | native tool | key-check | `api-fairy-ring-v1.0-key-check-v1.0` | Works today |
| 4 | API Fairy | API Fairy Ring | native tool | key-notebook | `api-fairy-ring-v1.0-key-notebook-v1.0` | Works today |
| 4 | API Fairy | API Fairy Ring | native tool | key-requests | `api-fairy-ring-v1.0-key-requests-v1.0` | Works today |
| 4 | API Fairy | API Fairy Ring | native tool | key-watch | `api-fairy-ring-v1.0-key-watch-v1.0` | Works today |
| 4 | API Fairy | API Fairy Ring | native tool | risk-flags | `api-fairy-ring-v1.0-risk-flags-v1.0` | Works today |
| 4 | API Fairy | API Fairy Ring | native tool | api-fairy-mushroom-circle | `api-fairy-ring-v1.0-api-fairy-mushroom-circle-v1.0` | Planned |
| 5 | Unity Unicorn | Unity Stable | native tool | asset-contact-sheet | `unity-stable-v1.0-asset-contact-sheet-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | button-check | `unity-stable-v1.0-button-check-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | cloud-collider-audit | `unity-stable-v1.0-cloud-collider-audit-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | cloud-collider-validation | `unity-stable-v1.0-cloud-collider-validation-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | cloud-lounge-smoothing | `unity-stable-v1.0-cloud-lounge-smoothing-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | cloud-mesh-generator | `unity-stable-v1.0-cloud-mesh-generator-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | cloud-physics-check | `unity-stable-v1.0-cloud-physics-check-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | cloud-sea-fusion | `unity-stable-v1.0-cloud-sea-fusion-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | cloud-survey | `unity-stable-v1.0-cloud-survey-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | desktop-world-test | `unity-stable-v1.0-desktop-world-test-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | face-transfer | `unity-stable-v1.0-face-transfer-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | foreground-tool-recorder | `unity-stable-v1.0-foreground-tool-recorder-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | house-scene-builder | `unity-stable-v1.0-house-scene-builder-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | marble-carver | `unity-stable-v1.0-marble-carver-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | masonry-regeneration | `unity-stable-v1.0-masonry-regeneration-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | masonry-structural-audit | `unity-stable-v1.0-masonry-structural-audit-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | masonry-unity-refresh | `unity-stable-v1.0-masonry-unity-refresh-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | matcap-palette | `unity-stable-v1.0-matcap-palette-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | menu-map | `unity-stable-v1.0-menu-map-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | neck-blender | `unity-stable-v1.0-neck-blender-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | no-windows-audit-tool | `unity-stable-v1.0-no-windows-audit-tool-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | no-windows-scene-refresh | `unity-stable-v1.0-no-windows-scene-refresh-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | occlusion-bake | `unity-stable-v1.0-occlusion-bake-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | prop-decomposer | `unity-stable-v1.0-prop-decomposer-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | realistic-prop-restyle | `unity-stable-v1.0-realistic-prop-restyle-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | reflection-probe-bake | `unity-stable-v1.0-reflection-probe-bake-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | run-unity-tool | `unity-stable-v1.0-run-unity-tool-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | scene-preview-render | `unity-stable-v1.0-scene-preview-render-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | scene-yaml-inspection | `unity-stable-v1.0-scene-yaml-inspection-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | shaders-shop | `unity-stable-v1.0-shaders-shop-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | time-season-tide-preview | `unity-stable-v1.0-time-season-tide-preview-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | unity-asset-creator | `unity-stable-v1.0-unity-asset-creator-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | unity-assets-library | `unity-stable-v1.0-unity-assets-library-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | vine-bloomer | `unity-stable-v1.0-vine-bloomer-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | vine-spawn-with-trumpet-flowers | `unity-stable-v1.0-vine-spawn-with-trumpet-flowers-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | wall-texture-rebuild | `unity-stable-v1.0-wall-texture-rebuild-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | world-spawn-tool | `unity-stable-v1.0-world-spawn-tool-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | world-validator | `unity-stable-v1.0-world-validator-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native tool | asset-ledger | `unity-stable-v1.0-asset-ledger-v1.0` | Planned |
| 5 | Unity Unicorn | Unity Stable | native tool | bending-adder | `unity-stable-v1.0-bending-adder-v1.0` | Planned |
| 5 | Unity Unicorn | Unity Stable | native tool | blood-bender-strapper | `unity-stable-v1.0-blood-bender-strapper-v1.0` | Planned |
| 5 | Unity Unicorn | Unity Stable | native tool | bubble-chair-blower | `unity-stable-v1.0-bubble-chair-blower-v1.0` | Planned |
| 5 | Unity Unicorn | Unity Stable | native tool | chain-dangle-weights | `unity-stable-v1.0-chain-dangle-weights-v1.0` | Planned |
| 5 | Unity Unicorn | Unity Stable | native tool | copyright-catcher | `unity-stable-v1.0-copyright-catcher-v1.0` | Planned |
| 5 | Unity Unicorn | Unity Stable | native tool | copyright-logger | `unity-stable-v1.0-copyright-logger-v1.0` | Planned |
| 5 | Unity Unicorn | Unity Stable | native tool | fan-fitter | `unity-stable-v1.0-fan-fitter-v1.0` | Planned |
| 5 | Unity Unicorn | Unity Stable | native tool | glass-animal-tool | `unity-stable-v1.0-glass-animal-tool-v1.0` | Planned |
| 5 | Unity Unicorn | Unity Stable | native tool | golden-painter | `unity-stable-v1.0-golden-painter-v1.0` | Planned |
| 5 | Unity Unicorn | Unity Stable | native tool | gunsmith-loadout | `unity-stable-v1.0-gunsmith-loadout-v1.0` | Planned |
| 5 | Unity Unicorn | Unity Stable | native tool | hair-weighter | `unity-stable-v1.0-hair-weighter-v1.0` | Planned |
| 5 | Unity Unicorn | Unity Stable | native tool | learn-add-ons | `unity-stable-v1.0-learn-add-ons-v1.0` | Planned |
| 5 | Unity Unicorn | Unity Stable | native tool | neck-bow-strapper | `unity-stable-v1.0-neck-bow-strapper-v1.0` | Planned |
| 5 | Unity Unicorn | Unity Stable | native tool | rgb-painter | `unity-stable-v1.0-rgb-painter-v1.0` | Planned |
| 5 | Unity Unicorn | Unity Stable | native tool | sparkle-bender-strapper | `unity-stable-v1.0-sparkle-bender-strapper-v1.0` | Planned |
| 5 | Unity Unicorn | Unity Stable | native tool | sparkle-strapper | `unity-stable-v1.0-sparkle-strapper-v1.0` | Planned |
| 5 | Unity Unicorn | Unity Stable | native tool | spring-joint-strapper | `unity-stable-v1.0-spring-joint-strapper-v1.0` | Planned |
| 5 | Unity Unicorn | Unity Stable | native tool | star-effects-diagnostic | `unity-stable-v1.0-star-effects-diagnostic-v1.0` | Planned |
| 5 | Unity Unicorn | Unity Stable | native tool | water-bender-strapper | `unity-stable-v1.0-water-bender-strapper-v1.0` | Planned |
| 5 | Unity Unicorn | Unity Stable | native tool | wing-strapper | `unity-stable-v1.0-wing-strapper-v1.0` | Planned |
| 5 | Unity Unicorn | Unity Stable | native trick | make-a-prop-look-real | `unity-stable-v0.3.0-make-a-prop-look-real-trick-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native trick | unity-asset-creator | `unity-stable-v1.0-unity-asset-creator-trick-v1.0` | Works today |
| 5 | Unity Unicorn | Unity Stable | native trick | closet-check | `unity-stable-v1.0-closet-check-trick-v1.0` | Planned |
| 5 | Unity Unicorn | Unity Stable | native trick | vcc-package-manager | `unity-stable-v1.0-vcc-package-manager-trick-v1.0` | Planned |
| 5 | Unity Unicorn | Unity Stable | native trick | vrchat-avatar-upload | `unity-stable-v1.0-vrchat-avatar-upload-trick-v1.0` | Planned |
| 5 | Unity Unicorn | Unity Stable | native trick | weekly-copyright-auditor | `unity-stable-v1.0-weekly-copyright-auditor-trick-v1.0` | Planned |
| 5 | Unity Unicorn | Unity Stable | native trick | weekly-update-from-friendly-farmer | `unity-stable-v1.0-weekly-update-from-friendly-farmer-trick-v1.0` | Planned |
| 5 | Unity Unicorn | Unity Stable | third-party program | Blender |  | Works today |
| 5 | Unity Unicorn | Unity Stable | third-party program | Unity 2022.3.22f1 |  | Works today |
| 5 | Unity Unicorn | Unity Stable | third-party program | Unity Hub 3.21.1 |  | Works today |
| 5 | Unity Unicorn | Unity Stable | third-party program | VRChat Creator Companion |  | Works today |
| 5 | Unity Unicorn | Unity Stable | third-party program | MCP for Unity 10.3.0 |  | Planned |
| 5 | Unity Unicorn | Unity Stable | third-party program | My Avatar Closet |  | Planned |
| 5 | Unity Unicorn | Unity Stable | third-party program | VRCFaceTracking |  | Planned |
| 5 | Unity Unicorn | Unity Stable | third-party program | VRChat |  | Planned |
| 6 | Python Panther | Python Jungle | third-party program | Jupyter |  | Planned |
| 7 | Astra Wisp | The Astral Plane | native tool | Face Codec | `the-astral-plane-v1.0-face-codec-v1.0` | Works today |
| 7 | Astra Wisp | The Astral Plane | native tool | Face recorder | `the-astral-plane-v1.0-face-recorder-v1.0` | Works today |
| 7 | Astra Wisp | The Astral Plane | native tool | Quantum coin | `the-astral-plane-v1.0-quantum-coin-v1.0` | Works today |
| 7 | Astra Wisp | The Astral Plane | native tool | Reaction learner | `the-astral-plane-v1.0-reaction-learner-v1.0` | Works today |
| 7 | Astra Wisp | The Astral Plane | native tool | VRChat connector | `the-astral-plane-v1.0-vrchat-connector-v1.0` | Works today |
| 7 | Astra Wisp | The Astral Plane | native trick | clone-session | `the-astral-plane-v1.0-clone-session-trick-v1.0` | Works today |
| 7 | Astra Wisp | The Astral Plane | third-party program | Magic Chatbox |  | Idea |
| 7 | Astra Wisp | The Astral Plane | third-party program | VRChat |  | Planned |
| 11 | Papermon Pet | Papermon | third-party program | GitHub |  | Works today |
| 11 | Papermon Pet | Papermon | third-party program | alphaXiv |  | Planned |
| 11 | Papermon Pet | Papermon | third-party program | PubMed |  | Planned |
| 12 | File Master | File Kingdom | native tool | claude-chat-repointer | `file-kingdom-v1.0-claude-chat-repointer-v1.0` | Works today |
| 12 | File Master | File Kingdom | native tool | cleanup-plan | `file-kingdom-v1.0-cleanup-plan-v1.0` | Works today |
| 12 | File Master | File Kingdom | native tool | everything-search | `pet-program-12-v1.0-everything-search-v1.0` | Works today |
| 12 | File Master | File Kingdom | native tool | file-scan | `file-kingdom-v1.0-file-scan-v1.0` | Works today |
| 12 | File Master | File Kingdom | native tool | folder-blockers | `file-kingdom-v1.0-folder-blockers-v1.0` | Works today |
| 12 | File Master | File Kingdom | native tool | New-programs watch | `pet-program-12-v1.0-new-programs-watch-v1.0` | Works today |
| 12 | File Master | File Kingdom | native tool | out-of-place | `file-kingdom-v1.0-out-of-place-v1.0` | Works today |
| 12 | File Master | File Kingdom | native tool | program-home-restorer | `file-kingdom-v1.0-program-home-restorer-v1.0` | Works today |
| 12 | File Master | File Kingdom | native tool | project-gatherer | `file-kingdom-v1.0-project-gatherer-v1.0` | Works today |
| 12 | File Master | File Kingdom | native tool | project-mover | `file-kingdom-v1.0-project-mover-v1.0` | Works today |
| 12 | File Master | File Kingdom | native tool | repo-catcher | `pet-program-12-v1.0-repo-catcher-v1.0` | Works today |
| 12 | File Master | File Kingdom | native tool | save-map | `file-kingdom-v1.0-save-map-v1.0` | Works today |
| 12 | File Master | File Kingdom | native tool | save-map-look | `file-kingdom-v1.0-save-map-look-v1.0` | Works today |
| 12 | File Master | File Kingdom | native tool | temp-copies-check | `file-kingdom-v1.0-temp-copies-check-v1.0` | Works today |
| 12 | File Master | File Kingdom | native tool | undo-plan | `file-kingdom-v1.0-undo-plan-v1.0` | Works today |
| 12 | File Master | File Kingdom | native tool | where-things-live | `file-kingdom-v1.0-where-things-live-v1.0` | Works today |
| 12 | File Master | File Kingdom | native tool | where-to-save | `file-kingdom-v1.0-where-to-save-v1.0` | Works today |
| 12 | File Master | File Kingdom | native tool | mass-delete | `file-master-v1.0-mass-delete-v1.0` | Planned |
| 12 | File Master | File Kingdom | native trick | weekly-organizing-proposal | `file-kingdom-v1.0-weekly-organizing-proposal-trick-v1.0` | Works today |
| 12 | File Master | File Kingdom | third-party program | Claude app |  | Works today |
| 12 | File Master | File Kingdom | third-party program | ES (Everything’s command line) |  | Works today |
| 12 | File Master | File Kingdom | third-party program | Everything |  | Works today |
| 12 | File Master | File Kingdom | third-party program | Git for Windows |  | Works today |
| 12 | File Master | File Kingdom | third-party program | GitHub CLI |  | Works today |
| 12 | File Master | File Kingdom | third-party program | Node.js |  | Works today |
| 12 | File Master | File Kingdom | third-party program | Windows PowerShell |  | Works today |
| 12 | File Master | File Kingdom | third-party program | SpaceSniffer |  | Planned |
| 13 | Discord Damsel | Discord Tower | native program | Ableton Live Discord Presence |  | Works today |
| 13 | Discord Damsel | Discord Tower | native program | Anthropic Discord Presence |  | Works today |
| 13 | Discord Damsel | Discord Tower | native program | Anthropic IPO Countdown |  | Works today |
| 13 | Discord Damsel | Discord Tower | native program | OpenAI Discord Presence |  | Works today |
| 13 | Discord Damsel | Discord Tower | native program | OpenAI IPO Countdown |  | Works today |
| 13 | Discord Damsel | Discord Tower | native program | DM archive review | `discord-tower-v1.0-dm-archive-v0.1` | Planned |
| 13 | Discord Damsel | Discord Tower | native tool | CLI Proxy API manager | `discord-tower-v1.0-cli-proxy-api-v1.0` | Works today |
| 13 | Discord Damsel | Discord Tower | native tool | Sticker Manager | `discord-tower-v1.0-sticker-manager-v1.0` | Works today |
| 13 | Discord Damsel | Discord Tower | native trick | dm-cleanup | `discord-tower-v1.0-dm-cleanup-trick-v1.0` | Works today |
| 13 | Discord Damsel | Discord Tower | native trick | typing-indicator | `discord-tower-v1.0-typing-indicator-trick-v1.0` | Works today |
| 13 | Discord Damsel | Discord Tower | third-party program | BetterDiscord |  | Works today |
| 13 | Discord Damsel | Discord Tower | third-party program | CLI Proxy API |  | Works today |
| 13 | Discord Damsel | Discord Tower | third-party program | Discord |  | Works today |
| 13 | Discord Damsel | Discord Tower | third-party program | Discord Canary |  | Works today |
| 14 | Portfolio Puffer | Iced Out Iceberg | native program | findastra.github.io |  | Works today |
| 14 | Portfolio Puffer | Iced Out Iceberg | native program | GitHub profile |  | Works today |
| 14 | Portfolio Puffer | Iced Out Iceberg | native program | Portfolio Review Desk |  | Works today |
| 14 | Portfolio Puffer | Iced Out Iceberg | native program | Weekly Digest | `iced-out-iceberg-v1.0-weekly-digest-v1.0` | Works today |
| 14 | Portfolio Puffer | Iced Out Iceberg | native tool | Astra's Window Star | `iced-out-iceberg-v1.0-astras-star-window-v1.0` | Works today |
| 14 | Portfolio Puffer | Iced Out Iceberg | native tool | github-stats-refresh | `iced-out-iceberg-v1.0-github-stats-refresh-v1.0` | Works today |
| 14 | Portfolio Puffer | Iced Out Iceberg | native tool | seo-toolkit | `iced-out-iceberg-v1.0-seo-toolkit-v1.0` | Works today |
| 14 | Portfolio Puffer | Iced Out Iceberg | native trick | portfolio-pictures-refresh | `iced-out-iceberg-v1.0-portfolio-pictures-refresh-trick-v1.0` | Planned |
| 14 | Portfolio Puffer | Iced Out Iceberg | native trick | portfolio-update-round | `iced-out-iceberg-v1.0-portfolio-update-round-trick-v1.0` | Planned |
| 14 | Portfolio Puffer | Iced Out Iceberg | native trick | seo-fix-round | `iced-out-iceberg-v1.0-seo-fix-round-trick-v1.0` | Planned |
| 14 | Portfolio Puffer | Iced Out Iceberg | native trick | weekly-digest-edition | `iced-out-iceberg-v1.0-weekly-digest-edition-trick-v1.0` | Planned |
| 14 | Portfolio Puffer | Iced Out Iceberg | third-party program | GitHub |  | Works today |
| 14 | Portfolio Puffer | Iced Out Iceberg | third-party program | LinkedIn |  | Planned |
| 15 | Drum Dog | Bass & Biscuits | native tool | apc64-drum-kit-tool | `bass-biscuits-v1.0-apc64-drum-kit-tool-v1.0` | Works today |
| 15 | Drum Dog | Bass & Biscuits | native tool | learn-apc64-tool | `bass-biscuits-v1.0-learn-apc64-tool-v1.0` | Works today |
| 15 | Drum Dog | Bass & Biscuits | native tool | preview-my-apc64-tool | `bass-biscuits-v1.0-preview-my-apc64-tool-v1.0` | Works today |
| 15 | Drum Dog | Bass & Biscuits | third-party program | Ableton Live |  | Works today |
| 15 | Drum Dog | Bass & Biscuits | third-party program | Ableton USB Audio Driver |  | Works today |
| 15 | Drum Dog | Bass & Biscuits | third-party program | Razer Synapse |  | Works today |
| 15 | Drum Dog | Bass & Biscuits | third-party program | Voicemeeter |  | Works today |
| 15 | Drum Dog | Bass & Biscuits | third-party program | Web browser (WebGL) |  | Works today |
| 15 | Drum Dog | Bass & Biscuits | third-party program | Spotify |  | Idea |
| 16 | VSCode Angel | Halo List | native tool | bash-learning-tool | `halo-list-v1.0-bash-learning-tool-v1.0` | Works today |
| 16 | VSCode Angel | Halo List | native tool | batch-learning-tool | `halo-list-v1.0-batch-learning-tool-v1.0` | Works today |
| 16 | VSCode Angel | Halo List | native tool | csharp-learning-tool | `halo-list-v1.0-csharp-learning-tool-v1.0` | Works today |
| 16 | VSCode Angel | Halo List | native tool | css-learning-tool | `halo-list-v1.0-css-learning-tool-v1.0` | Works today |
| 16 | VSCode Angel | Halo List | native tool | html-learning-tool | `halo-list-v1.0-html-learning-tool-v1.0` | Works today |
| 16 | VSCode Angel | Halo List | native tool | javascript-learning-tool | `halo-list-v1.0-javascript-learning-tool-v1.0` | Works today |
| 16 | VSCode Angel | Halo List | native tool | json-learning-tool | `halo-list-v1.0-json-learning-tool-v1.0` | Works today |
| 16 | VSCode Angel | Halo List | native tool | markdown-learning-tool | `halo-list-v1.0-markdown-learning-tool-v1.0` | Works today |
| 16 | VSCode Angel | Halo List | native tool | powershell-learning-tool | `halo-list-v1.0-powershell-learning-tool-v1.0` | Works today |
| 16 | VSCode Angel | Halo List | native tool | python-learning-tool | `halo-list-v1.0-python-learning-tool-v1.0` | Works today |
| 16 | VSCode Angel | Halo List | native tool | roff-learning-tool | `halo-list-v1.0-roff-learning-tool-v1.0` | Works today |
| 16 | VSCode Angel | Halo List | native tool | rust-learning-tool | `halo-list-v1.0-rust-learning-tool-v1.0` | Works today |
| 16 | VSCode Angel | Halo List | native tool | shaderlab-learning-tool | `halo-list-v1.0-shaderlab-learning-tool-v1.0` | Works today |
| 16 | VSCode Angel | Halo List | native tool | sql-learning-tool | `halo-list-v1.0-sql-learning-tool-v1.0` | Works today |
| 16 | VSCode Angel | Halo List | native tool | swift-learning-tool | `halo-list-v1.0-swift-learning-tool-v1.0` | Works today |
| 16 | VSCode Angel | Halo List | native tool | typescript-learning-tool | `halo-list-v1.0-typescript-learning-tool-v1.0` | Works today |
| 16 | VSCode Angel | Halo List | native tool | vbscript-learning-tool | `halo-list-v1.0-vbscript-learning-tool-v1.0` | Works today |
| 16 | VSCode Angel | Halo List | native tool | yaml-learning-tool | `halo-list-v1.0-yaml-learning-tool-v1.0` | Works today |
| 16 | VSCode Angel | Halo List | third-party program | Visual Studio Community 2022 |  | Idea |
| 17 | Gone Ghost | Am I a Ghost? | native program | Ghost Protocol |  | Works today |
| 17 | Gone Ghost | Am I a Ghost? | native tool | Internet scrub | `am-i-a-ghost-v1.0-internet-scrub-v1.0` | Planned |
| 17 | Gone Ghost | Am I a Ghost? | native tool | name-eraser | `am-i-a-ghost-v1.0-name-eraser-v1.0` | Planned |
| 17 | Gone Ghost | Am I a Ghost? | third-party program | GitHub |  | Works today |
| 17 | Gone Ghost | Am I a Ghost? | third-party program | Malwarebytes |  | Idea |
| 19 | Voicemeeter Bug | Audio Rescue | native tool | Keep Voicemeeter open | `audio-rescue-v1.0-keep-voicemeeter-open-v1.0` | Works today |
| 19 | Voicemeeter Bug | Audio Rescue | native tool | Listen for robotic sound | `audio-rescue-v1.0-listen-for-robotic-sound-v0.1` | Works today |
| 19 | Voicemeeter Bug | Audio Rescue | third-party program | Steam Streaming audio |  | Works today |
| 19 | Voicemeeter Bug | Audio Rescue | third-party program | Voicemeeter |  | Works today |
| 20 | Spoonfed Sugarcube | Spoonfed | third-party program | Yelp |  | Planned |
| 22 | RGBee | Light Hive with OpenRGB | native program | light-hive-server | `light-hive-v1.0-light-hive-server-v1.0` | Works today |
| 22 | RGBee | Light Hive with OpenRGB | native program | light-hive-with-openrgb-server | `light-hive-v1.0-light-hive-with-openrgb-server-v1.0` | Works today |
| 22 | RGBee | Light Hive with OpenRGB | native tool | apc64-light-player-tool | `light-hive-v1.0-apc64-light-player-tool-v1.0` | Works today |
| 22 | RGBee | Light Hive with OpenRGB | native tool | dbd-survivor-led-sync | `light-hive-v1.0-dbd-sync-tool-v1.0` | Works today |
| 22 | RGBee | Light Hive with OpenRGB | native tool | dbd-survivor-led-sync-with-open-rgb | `light-hive-v1.0-dbd-sync-openrgb-tool-v1.0` | Works today |
| 22 | RGBee | Light Hive with OpenRGB | native tool | guest-sleeper-tool | `light-hive-v1.0-guest-sleeper-tool-v1.0` | Works today |
| 22 | RGBee | Light Hive with OpenRGB | native tool | openrgb-hookup-tool | `light-hive-v1.0-openrgb-hookup-tool-v1.0` | Works today |
| 22 | RGBee | Light Hive with OpenRGB | native tool | rainforest-storm-tool | `light-hive-v1.0-rainforest-storm-tool-v1.0` | Works today |
| 22 | RGBee | Light Hive with OpenRGB | native tool | rgb-experimenter | `light-hive-v1.0-rgb-experimenter-tool-v1.0` | Works today |
| 22 | RGBee | Light Hive with OpenRGB | native tool | rgbee-color-corrector | `light-hive-v1.0-rgbee-color-corrector-v1.0` | Works today |
| 22 | RGBee | Light Hive with OpenRGB | native tool | spotify-sync | `light-hive-v1.0-spotify-sync-tool-v1.0` | Works today |
| 22 | RGBee | Light Hive with OpenRGB | native tool | sync-my-lights-tool | `light-hive-v1.0-sync-my-lights-tool-v1.0` | Works today |
| 22 | RGBee | Light Hive with OpenRGB | third-party program | Corsair iCUE |  | Works today |
| 22 | RGBee | Light Hive with OpenRGB | third-party program | OpenRGB |  | Works today |
| 22 | RGBee | Light Hive with OpenRGB | third-party program | Razer Chroma App |  | Works today |
| 22 | RGBee | Light Hive with OpenRGB | third-party program | Razer Synapse |  | Works today |
| 22 | RGBee | Light Hive with OpenRGB | third-party program | Voicemeeter |  | Works today |
| 22 | RGBee | Light Hive with OpenRGB | third-party program | Logitech G HUB |  | Idea |
| 22 | RGBee | Light Hive with OpenRGB | third-party program | MSI Center |  | Planned |
| 23 | Mine Mole | Crypto Burrow | native tool | hash-lab-tool | `crypto-burrow-v1.0-hash-lab-tool-v1.0` | Works today |
| 23 | Mine Mole | Crypto Burrow | native tool | learn-mining-tool | `crypto-burrow-v1.0-learn-mining-tool-v1.0` | Works today |
| 23 | Mine Mole | Crypto Burrow | native tool | mining-ledger-tool | `crypto-burrow-v1.0-mining-ledger-tool-v1.0` | Works today |
| 23 | Mine Mole | Crypto Burrow | native tool | mining-operation-tool | `crypto-burrow-v1.0-mining-operation-tool-v1.0` | Works today |
| 23 | Mine Mole | Crypto Burrow | native tool | worth-the-power-tool | `crypto-burrow-v1.0-worth-the-power-tool-v1.0` | Works today |
| 27 | Gif Giraffe | Astra's GIF Maker | native tool | gif-maker-tool | `astras-gif-maker-v1.0-gif-maker-tool-v1.0` | Works today |
| 27 | Gif Giraffe | Astra's GIF Maker | third-party program | CapCut |  | Idea |
| 27 | Gif Giraffe | Astra's GIF Maker | third-party program | ShareX |  | Idea |
| 29 | Rift Rabbit | Wonderland Launchpad | native tool | update-audit | `wonderland-launchpad-v0.1-update-audit-v1.0` | Works today |
| 29 | Rift Rabbit | Wonderland Launchpad | native tool | vr-launch | `wonderland-launchpad-v1.0-vr-launch-v1.0` | Works today |
| 29 | Rift Rabbit | Wonderland Launchpad | native trick | update-audit | `wonderland-launchpad-v0.1-update-audit-trick-v1.0` | Works today |
| 29 | Rift Rabbit | Wonderland Launchpad | third-party program | DoubleHip DoubleChest Tracker |  | Works today |
| 29 | Rift Rabbit | Wonderland Launchpad | third-party program | Meta Horizon Link |  | Works today |
| 29 | Rift Rabbit | Wonderland Launchpad | third-party program | OSCGoesBrrr |  | Works today |
| 29 | Rift Rabbit | Wonderland Launchpad | third-party program | OVR Advanced Settings |  | Works today |
| 29 | Rift Rabbit | Wonderland Launchpad | third-party program | OVR Dynamic Resolution |  | Works today |
| 29 | Rift Rabbit | Wonderland Launchpad | third-party program | OVR Smooth Tracking |  | Works today |
| 29 | Rift Rabbit | Wonderland Launchpad | third-party program | Space Calibrator |  | Works today |
| 29 | Rift Rabbit | Wonderland Launchpad | third-party program | Space Override |  | Works today |
| 29 | Rift Rabbit | Wonderland Launchpad | third-party program | Space Sync |  | Works today |
| 29 | Rift Rabbit | Wonderland Launchpad | third-party program | Steam |  | Works today |
| 29 | Rift Rabbit | Wonderland Launchpad | third-party program | SteamVR |  | Works today |
| 29 | Rift Rabbit | Wonderland Launchpad | third-party program | USBDeview |  | Works today |
| 29 | Rift Rabbit | Wonderland Launchpad | third-party program | Virtual Desktop |  | Works today |
| 29 | Rift Rabbit | Wonderland Launchpad | third-party program | Voicemeeter |  | Works today |
| 29 | Rift Rabbit | Wonderland Launchpad | third-party program | VRCFaceTracking |  | Works today |
| 29 | Rift Rabbit | Wonderland Launchpad | third-party program | VRChat |  | Works today |
| 29 | Rift Rabbit | Wonderland Launchpad | third-party program | Base Station FOV Viewer |  | Planned |
| 29 | Rift Rabbit | Wonderland Launchpad | third-party program | BS Manager |  | Planned |
| 29 | Rift Rabbit | Wonderland Launchpad | third-party program | Object Track VR |  | Planned |
| 29 | Rift Rabbit | Wonderland Launchpad | third-party program | OVR Pager |  | Planned |
| 29 | Rift Rabbit | Wonderland Launchpad | third-party program | OVR Toolkit |  | Planned |
| 29 | Rift Rabbit | Wonderland Launchpad | third-party program | QuestLHSync |  | Planned |
| 29 | Rift Rabbit | Wonderland Launchpad | third-party program | Singularity |  | Planned |
| 29 | Rift Rabbit | Wonderland Launchpad | third-party program | VR Pole Overlay |  | Planned |
| 30 | Fuzzboi Friend | Fuzzboi Factory | native program | Fuzzbois |  | Works today |
| 30 | Fuzzboi Friend | Fuzzboi Factory | third-party program | GitHub |  | Works today |
| 32 | Deck Duck | Deck Pond | native tool | art-link-tool | `deck-pond-v1.0-art-link-tool-v1.0` | Works today |
| 32 | Deck Duck | Deck Pond | native tool | use-my-stream-deck-tool | `deck-pond-v1.0-use-my-stream-deck-tool-v1.0` | Works today |
| 32 | Deck Duck | Deck Pond | third-party program | Elgato Stream Deck |  | Works today |
| 32 | Deck Duck | Deck Pond | third-party program | GitHub |  | Works today |
| 32 | Deck Duck | Deck Pond | third-party program | Web browser (WebGL) |  | Works today |
| 34 | Raspberry Berry | Raspberry Pi Maker | native tool | pi-display-guide-tool | `raspberry-pi-maker-v1.0-pi-display-guide-tool-v1.0` | Works today |
| 34 | Raspberry Berry | Raspberry Pi Maker | native tool | pi-pin-map-tool | `raspberry-pi-maker-v1.0-pi-pin-map-tool-v1.0` | Works today |
| 35 | Chat Rat | Chat Stack | native tool | model-folders-tool | `chat-stack-v0.1.0-model-folders-tool-v0.1.0` | Works today |
| 35 | Chat Rat | Chat Stack | native tool | save-missing | `chat-stack-v0.1.0-save-missing-v0.1.0` | Works today |
| 35 | Chat Rat | Chat Stack | native tool | saved-conversations-tool | `chat-stack-v0.1.0-saved-conversations-tool-v0.1.0` | Works today |
| 35 | Chat Rat | Chat Stack | native trick | ask-chat-rat | `chat-stack-v0.1.0-ask-chat-rat-trick-v1.0` | Works today |
| 35 | Chat Rat | Chat Stack | native trick | chat-exports | `chat-stack-v0.1.0-chat-exports-trick-v1.0` | Works today |
| 35 | Chat Rat | Chat Stack | native trick | save-chats | `chat-stack-v0.1.0-save-chats-trick-v1.0` | Works today |
| 35 | Chat Rat | Chat Stack | third-party program | ChatGPT website |  | Works today |
| 35 | Chat Rat | Chat Stack | third-party program | Claude app |  | Works today |
| 35 | Chat Rat | Chat Stack | third-party program | Claude website |  | Works today |
| 35 | Chat Rat | Chat Stack | third-party program | Codex app |  | Works today |
| 35 | Chat Rat | Chat Stack | third-party program | Orrery |  | Idea |
| 36 | Platform Platypus | Mirror Pool | native tool | device-shots | `mirror-pool-v1.0-device-shots-v1.0` | Works today |
| 36 | Platform Platypus | Mirror Pool | native tool | fit-any-screen | `mirror-pool-v1.0-fit-any-screen-v1.0` | Works today |
| 36 | Platform Platypus | Mirror Pool | native tool | fit-check | `mirror-pool-v1.0-fit-check-v1.0` | Works today |
| 36 | Platform Platypus | Mirror Pool | native tool | page-check | `mirror-pool-v1.0-page-check-v1.0` | Works today |
| 36 | Platform Platypus | Mirror Pool | native trick | make-a-page-fit-any-screen | `mirror-pool-v1.0-make-a-page-fit-any-screen-trick-v1.0` | Works today |
| 36 | Platform Platypus | Mirror Pool | third-party program | Node.js |  | Works today |
| 36 | Platform Platypus | Mirror Pool | third-party program | Web browser (WebGL) |  | Works today |
| 38 | Pole Puff | Infinite Studio | native program | Astra's Infinite Pole (world) |  | Works today |
| 38 | Pole Puff | Infinite Studio | third-party program | VRChat |  | Works today |
| 38 | Pole Puff | Infinite Studio | third-party program | VR Pole Overlay |  | Idea |
| 40 | Skill Scout | Luna's Log | native program | Skill catalog | `lunas-log-v0.1-skill-catalog-v0.1` | Works today |
| 40 | Skill Scout | Luna's Log | native tool | public-snapshot | `lunas-log-v0.1-public-snapshot-v0.1` | Works today |
| 40 | Skill Scout | Luna's Log | native tool | skill-census | `lunas-log-v0.1-skill-census-v0.1` | Works today |
| 40 | Skill Scout | Luna's Log | native tool | skill-diff | `lunas-log-v0.1-skill-diff-v0.1` | Works today |
| 40 | Skill Scout | Luna's Log | native tool | skill-files-tool | `lunas-log-v0.1-skill-files-tool-v0.1` | Works today |
| 40 | Skill Scout | Luna's Log | native tool | skill-install-tool | `lunas-log-v0.1-skill-install-tool-v0.1` | Works today |
| 40 | Skill Scout | Luna's Log | native tool | skill-lint | `lunas-log-v0.1-skill-lint-v0.1` | Works today |
| 40 | Skill Scout | Luna's Log | native trick | skill-census | `lunas-log-v0.1-skill-census-trick-v0.1` | Works today |
| 40 | Skill Scout | Luna's Log | native trick | skill-fix | `lunas-log-v0.1-skill-fix-trick-v0.1` | Works today |
| 40 | Skill Scout | Luna's Log | native trick | write-a-skill | `lunas-log-v0.1-write-a-skill-trick-v0.1` | Works today |
| 40 | Skill Scout | Luna's Log | third-party program | Git for Windows |  | Works today |
| 40 | Skill Scout | Luna's Log | third-party program | GitHub CLI |  | Works today |
| 40 | Skill Scout | Luna's Log | third-party program | Node.js |  | Works today |
| 41 | OSC Sealion | OSC Sonar | third-party program | OSCGoesBrrr |  | Planned |
| 41 | OSC Sealion | OSC Sonar | third-party program | VRCFaceTracking |  | Planned |
| 42 | Piranesi Nessi | Nessi's Ocean | native program | Piranesi House (world) |  | Works today |
| 42 | Piranesi Nessi | Nessi's Ocean | third-party program | VRChat |  | Planned |
| 46 | Gatekeeper Goddess | Iron Gates | third-party program | Yubico Authenticator |  | Works today |
| 48 | Log Lynx | Log Den | native tool | Crash catcher | `log-den-v1.0-crash-catcher-v1.0` | Works today |
| 48 | Log Lynx | Log Den | native tool | Farm event log | `log-den-v1.0-farm-event-log-v1.0` | Works today |
| 48 | Log Lynx | Log Den | native tool | Heartbeat checker | `log-den-v1.0-heartbeat-checker-v1.0` | Works today |
| 48 | Log Lynx | Log Den | native tool | Windows log reader | `log-den-v1.0-windows-log-reader-v1.0` | Works today |
| 52 | Token Toucan | Token Canopy | native tool | footprint-meter | `pet-program-52-v1.0-footprint-meter-v1.0` | Planned |
| 53 | Packet Piranha | Packet River | native tool | Dns checker | `packet-river-v1.0-dns-checker-v1.0` | Works today |
| 53 | Packet Piranha | Packet River | native tool | Link watcher | `packet-river-v1.0-link-watcher-v1.0` | Works today |
| 53 | Packet Piranha | Packet River | native tool | Ping sampler | `packet-river-v1.0-ping-sampler-v1.0` | Works today |
| 53 | Packet Piranha | Packet River | native tool | Reach checker | `packet-river-v1.0-reach-checker-v1.0` | Works today |
| 53 | Packet Piranha | Packet River | native tool | Route tracer | `packet-river-v1.0-route-tracer-v1.0` | Works today |
| 58 | Linux Penguin | Linux Iceberg | native tool | Linux check | `linux-iceberg-v0.1-linux-check-v1.0` | Works today |
| 58 | Linux Penguin | Linux Iceberg | native tool | Mac pre-wipe check | `linux-iceberg-v0.1-mac-prewipe-check-v1.0` | Works today |
| 58 | Linux Penguin | Linux Iceberg | native trick | debian-family | `linux-iceberg-v0.1-debian-family-trick-v1.0` | Works today |
| 58 | Linux Penguin | Linux Iceberg | native trick | kali-on-a-mac | `linux-iceberg-v0.1-kali-on-a-mac-trick-v1.0` | Works today |
| 58 | Linux Penguin | Linux Iceberg | third-party program | MacAttack |  | Planned |
| 63 | Kernel Koala | Kernel Grove | native tool | Leftover watch | `kernel-grove-v1.0-leftover-watch-v1.0` | Works today |
| 63 | Kernel Koala | Kernel Grove | native tool | Process sweep | `kernel-grove-v1.0-process-sweep-v1.0` | Works today |
| 63 | Kernel Koala | Kernel Grove | native tool | Service Host explainer | `kernel-grove-v1.0-service-host-explainer-v1.0` | Works today |
| 63 | Kernel Koala | Kernel Grove | native tool | Startup switch | `kernel-grove-v1.0-startup-switch-v1.0` | Works today |
| 67 | White Hat Weasel | White Hat Lab | native tool | ghost-in-the-walls-tool | `white-hat-lab-v1.0-ghost-in-the-walls-tool-v1.0` | Works today |
| 67 | White Hat Weasel | White Hat Lab | native tool | port-check-tool | `white-hat-lab-v1.0-port-check-tool-v1.0` | Works today |
| 67 | White Hat Weasel | White Hat Lab | native tool | port-watch-tool | `white-hat-lab-v1.0-port-watch-tool-v1.0` | Works today |
| 67 | White Hat Weasel | White Hat Lab | native tool | TP-Link | `white-hat-lab-v1.0-tp-link-tool-v1.0` | Works today |
| 67 | White Hat Weasel | White Hat Lab | native trick | reverse-engineer-anything | `white-hat-lab-v1.0-reverse-engineer-anything-trick-v1.0` | Works today |
| 67 | White Hat Weasel | White Hat Lab | third-party program | A sandbox VM |  | Works today |
| 67 | White Hat Weasel | White Hat Lab | third-party program | REA |  | Works today |
| 67 | White Hat Weasel | White Hat Lab | third-party program | tplinkrouterc6u |  | Works today |
| 67 | White Hat Weasel | White Hat Lab | third-party program | Wireshark |  | Works today |
| 67 | White Hat Weasel | White Hat Lab | third-party program | MacAttack |  | Idea |
| 67 | White Hat Weasel | White Hat Lab | third-party program | MCP Inspector |  | Planned |
| 67 | White Hat Weasel | White Hat Lab | third-party program | ShadowBroker |  | Planned |
| 70 | Forensic Ferret | Evidence Locker | native tool | Case opener | `evidence-locker-v1.0-case-opener-v1.0` | Works today |
| 70 | Forensic Ferret | Evidence Locker | native tool | Custody log | `evidence-locker-v1.0-custody-log-v1.0` | Works today |
| 70 | Forensic Ferret | Evidence Locker | native tool | Evidence collector | `evidence-locker-v1.0-evidence-collector-v1.0` | Works today |
| 70 | Forensic Ferret | Evidence Locker | native tool | Timeline builder | `evidence-locker-v1.0-timeline-builder-v1.0` | Works today |
| 72 | Inference Iguana | Benchmark Rock | native tool | Busy watch | `benchmark-rock-v1.0-busy-watch-v1.0` | Works today |
| 72 | Inference Iguana | Benchmark Rock | native tool | GPU watch | `benchmark-rock-v1.0-gpu-watch-v1.0` | Works today |
| 72 | Inference Iguana | Benchmark Rock | native tool | Program watch | `benchmark-rock-v1.0-program-watch-v1.0` | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Ableton Live |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Ableton USB Audio Driver |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Autoruns |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Base Station FOV Viewer |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | BetterDiscord |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Blender |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | BS Manager |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Canva |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | CapCut |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | CLI Proxy API |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Coreinfo |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Corsair iCUE |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | CPU-Z |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | CrystalDiskInfo |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Discord |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Discord Canary |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | DoubleHip DoubleChest Tracker |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Epic Games Launcher |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | ES (Everything’s command line) |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Everything |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Handle |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | HWiNFO64 |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Logitech G HUB |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Magic Chatbox |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Malwarebytes |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Meta Horizon Link |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | MSI Center |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Node.js |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | OBS Studio |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | OSCGoesBrrr |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Overwolf |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | OVR Advanced Settings |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | OVR Dynamic Resolution |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | OVR Pager |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | OVR Smooth Tracking |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | OVR Toolkit |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | PowerToys |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Process Explorer |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Process Monitor |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | RAMMap |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Razer Synapse |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | ShareX |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Sigcheck |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Space Calibrator |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Space Override |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Space Sync |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | SpaceSniffer |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Spotify |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Steam |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Steam Streaming audio |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | SteamVR |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | TCPView |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | TikFinity |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | TikTok LIVE Studio |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Unity 2022.3.22f1 |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Unity Hub 3.21.1 |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | USBDeview |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Virtual Desktop |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Visual Studio Community 2022 |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Voicemeeter |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | VR Pole Overlay |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | VRCFaceTracking |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | VRChat |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | VRChat Creator Companion |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Wallpaper Engine |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Web browser (WebGL) |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Windows Performance Recorder |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | winget |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | WinObj |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | Wireshark |  | Planned |
| 72 | Inference Iguana | Benchmark Rock | third-party program | WizTree |  | Planned |
| 79 | AI Dashund | AI Doghouse | third-party program | Context7 |  | Planned |
| 79 | AI Dashund | AI Doghouse | third-party program | Zotero |  | Planned |
| 82 | Door Dormouse | The Threshold | native program | Found floors |  | Works today |
| 82 | Door Dormouse | The Threshold | native program | Liminal Doors (world) |  | Works today |
| 82 | Door Dormouse | The Threshold | native program | Liminal Doors Concept Atlas |  | Works today |
| 82 | Door Dormouse | The Threshold | native tool | agent-queue-runner | `the-threshold-v1.0-agent-queue-runner-v1.0` | Works today |
| 82 | Door Dormouse | The Threshold | native tool | concept-sheet-viewer | `the-threshold-v1.0-concept-sheet-viewer-v1.0` | Works today |
| 82 | Door Dormouse | The Threshold | native tool | door-travel-mover | `the-threshold-v1.0-door-travel-mover-v1.0` | Works today |
| 82 | Door Dormouse | The Threshold | native tool | doorspace-builder | `the-threshold-v1.0-doorspace-builder-v1.0` | Works today |
| 82 | Door Dormouse | The Threshold | native tool | phone-booth-spawn | `the-threshold-v1.0-phone-booth-spawn-v1.0` | Works today |
| 82 | Door Dormouse | The Threshold | native tool | tools-tracker | `the-threshold-v1.0-tools-tracker-v1.0` | Works today |
| 82 | Door Dormouse | The Threshold | third-party program | Blender |  | Works today |
| 82 | Door Dormouse | The Threshold | third-party program | Unity 2022.3.22f1 |  | Works today |
| 82 | Door Dormouse | The Threshold | third-party program | Unity Hub 3.21.1 |  | Works today |
| 82 | Door Dormouse | The Threshold | third-party program | VRChat Creator Companion |  | Works today |
| 82 | Door Dormouse | The Threshold | third-party program | MCP for Unity 10.3.0 |  | Planned |
| 82 | Door Dormouse | The Threshold | third-party program | VRChat |  | Planned |
| 83 | Role Fairy | The Fairy Court | native tool | PetOS feedback (ask-astra-bot) | `the-fairy-court-v1.0-petos-feedback-v1.0` | Planned |
| 83 | Role Fairy | The Fairy Court | third-party program | Discord |  | Planned |
| 84 | Workflow Whale | Workflow Whirlpool | native tool | deskflow-watch | `workflow-whirlpool-v0.3.0-deskflow-watch-v0.1.0` | Works today |
| 84 | Workflow Whale | Workflow Whirlpool | native tool | screen-watch | `workflow-whirlpool-v0.3.0-screen-watch-v0.1.0` | Works today |
| 84 | Workflow Whale | Workflow Whirlpool | native tool | ipad-workflow-caster | `workflow-whirlpool-v0.3.0-ipad-workflow-caster-v0.1.0` | Planned |
| 86 | PC Master | PC Master Race | native tool | learn-computer-organization-tool | `pc-master-race-v1.0-learn-computer-organization-tool-v1.0` | Works today |
| 86 | PC Master | PC Master Race | native tool | pc-look-tool | `pc-master-race-v1.0-pc-look-tool-v1.0` | Works today |
| 86 | PC Master | PC Master Race | third-party program | Autoruns |  | Works today |
| 86 | PC Master | PC Master Race | third-party program | Coreinfo |  | Works today |
| 86 | PC Master | PC Master Race | third-party program | CPU-Z |  | Works today |
| 86 | PC Master | PC Master Race | third-party program | CrystalDiskInfo |  | Works today |
| 86 | PC Master | PC Master Race | third-party program | ES (Everything’s command line) |  | Works today |
| 86 | PC Master | PC Master Race | third-party program | Everything |  | Works today |
| 86 | PC Master | PC Master Race | third-party program | Handle |  | Works today |
| 86 | PC Master | PC Master Race | third-party program | HWiNFO64 |  | Works today |
| 86 | PC Master | PC Master Race | third-party program | PowerToys |  | Works today |
| 86 | PC Master | PC Master Race | third-party program | Process Explorer |  | Works today |
| 86 | PC Master | PC Master Race | third-party program | Process Monitor |  | Works today |
| 86 | PC Master | PC Master Race | third-party program | RAMMap |  | Works today |
| 86 | PC Master | PC Master Race | third-party program | Sigcheck |  | Works today |
| 86 | PC Master | PC Master Race | third-party program | SpaceSniffer |  | Works today |
| 86 | PC Master | PC Master Race | third-party program | TCPView |  | Works today |
| 86 | PC Master | PC Master Race | third-party program | USBDeview |  | Works today |
| 86 | PC Master | PC Master Race | third-party program | Windows Performance Recorder |  | Works today |
| 86 | PC Master | PC Master Race | third-party program | winget |  | Works today |
| 86 | PC Master | PC Master Race | third-party program | WinObj |  | Works today |
| 86 | PC Master | PC Master Race | third-party program | Wireshark |  | Works today |
| 86 | PC Master | PC Master Race | third-party program | WizTree |  | Works today |
| 86 | PC Master | PC Master Race | third-party program | LatencyMon |  | Planned |
| 86 | PC Master | PC Master Race | third-party program | Microsoft Learn MCP |  | Planned |
| 87 | Flowsheet Flamingo | The Pilot Plant | native tool | pilot-plant-look-tool | `the-pilot-plant-v1.0-pilot-plant-look-tool-v1.0` | Works today |
| 87 | Flowsheet Flamingo | The Pilot Plant | third-party program | GeoGebra |  | Works today |
| 87 | Flowsheet Flamingo | The Pilot Plant | third-party program | Natural Number Game |  | Works today |
| 87 | Flowsheet Flamingo | The Pilot Plant | third-party program | WebPlotDigitizer |  | Works today |
| 87 | Flowsheet Flamingo | The Pilot Plant | third-party program | DWSIM |  | Planned |
| 87 | Flowsheet Flamingo | The Pilot Plant | third-party program | Jupyter |  | Planned |
| 87 | Flowsheet Flamingo | The Pilot Plant | third-party program | Qalculate! |  | Planned |
| 87 | Flowsheet Flamingo | The Pilot Plant | third-party program | Zotero |  | Planned |
<!-- registry:end -->
