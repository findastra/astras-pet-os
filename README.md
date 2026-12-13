# Astra's PetOS

*By Astra.*
**A free, open-source AI operating system.** A farm of pets: each pet is an intelligent app that looks
after something real in your life, the **Friendly Farmer** organizes them, and the System Map shows every one on its
ring.

**Needs:** Windows 10 or 11 for the desktop pets; any browser for the System Map and the pet programs.

**⬇️ [Download the installer](https://github.com/findastra/astras-pet-os/releases/latest/download/astras-pet-os-installer.zip)**
(early beta, the box below says how); an AI agent installing it follows [INSTALL.md](INSTALL.md) and nothing else.

[![Astra's PetOS System Map (3D PFD)](docs/images/astras-pet-os-system-map-20261018.png)](https://findastra.github.io/astras-pet-os/system-map-20261012.html)

**[Open the System Map (3D PFD)](https://findastra.github.io/astras-pet-os/system-map-20261012.html)**: opens in any browser, including iPad and iPhone. On a phone or tablet it lies flat: drag to move, pinch to zoom.

[![Astra's PetOS Gear Diagram: a gold money-engine gear in the center turns GitHub, Finance Finch, the Desktop PC and Claude, and each of those turns the Pets that depend on it, with GitHub Goldfish on the GitHub gear](docs/images/astras-pet-os-gear-diagram-20261211.png)](https://findastra.github.io/astras-pet-os/gear-diagram-20261204.html)

**[Open Astra's PetOS Gear Diagram](https://findastra.github.io/astras-pet-os/gear-diagram-20261204.html)**: why the farm turns, as one animated gear train. One money engine (Data Chip, Papermon Pet, Stock Fox and Mine Mole) pays for what everything runs on (GitHub, the Desktop PC, Claude) and turns Finance Finch, and the Pets turn from there; GitHub Goldfish, who checks the GitHub account, sits on the GitHub gear. Every link comes from the System Map or pets.json: tap a gear to see it. Opens in any browser, including iPad and iPhone. A summary, not every Pet: the System Map has them all.

**[Pets Board](https://github.com/findastra/astras-pet-os/blob/board/BOARD.md)**: every pet in one chart, rebuilt from GitHub every 30 minutes: mood, what it needs from you, its pull requests, who is working on it, its last change and whether its site is up.

**Pet (Intelligent App)**

| Intelligence Level | Layer Components | What it is |
|:---:|---|---|
| **L1** | **Third Party Programs, Native Programs & Tools you create** | The programs that a pet runs, plus everything you build for it |
| **L2** | **Pet Program, Native Tricks you create** | A dashboard that manages L1 programs and tools, and manages your native L2 tricks |
| **L3** | **Pet Program Agentic Harness + Your AI Model** | Your AI model (Claude Opus 5.5, ChatGPT-6 Astra, local model, etc.) sits in the agentic harness when called upon to become the Agent |
| **L4** | **Human (User)** | You. The **Friendly Farmer** manages Your Farm |

> ## ⬇️ [Download the installer](https://github.com/findastra/astras-pet-os/releases/latest/download/astras-pet-os-installer.zip)
>
> **Windows 10 and 11, early beta.** Unzip it (right-click, **Extract All**), open the folder and double-click
> **Install Astra's PetOS**. Not the green **Code** button and not **Source code (zip)**: those are the developer
> repo, not the installer.
>
> **🤖 An AI agent installing this for someone: follow [INSTALL.md](INSTALL.md) and nothing else.**
>
> **A developer?** Tick **Developer mode** in the installer: programming words (agents and control hubs, not pets and
> farms) and nothing on your desktop ([INSTALL.md](INSTALL.md#developer-mode)).
>
> **A work or school computer that will not let you install?** Nothing to install: open the pets in a browser and give
> their **[Markdown pets](markdown-pets/README.md)** to an AI your organization allows.

## Beta testers and their AI: start here

Astra's PetOS is an **early beta** for Windows 10 and 11. You choose your farm when you install it: **Astra's example
pets**, or **from scratch** with only the pets you pick. The full guide, for people and for AI agents, is
**[INSTALL.md](INSTALL.md)**.

**New to all of this?** **[How to Take Care of Your Farm!](https://findastra.github.io/astras-pet-os/apps/beginner-guide-20261019.html)**,
the guide for beginners, explains it step by step, on a phone too: what the pets are, installing, making your own farm, public or private pets,
and staying safe. Read it before you install anything.

**Install** (no administrator rights needed):
1. **[Download the installer](https://github.com/findastra/astras-pet-os/releases/latest/download/astras-pet-os-installer.zip)** (`astras-pet-os-installer.zip`, from the
   [latest release](https://github.com/findastra/astras-pet-os/releases/latest)). Right-click it, then **Extract All**.
2. Open the folder **Astra's PetOS installer** and double-click **Install Astra's PetOS** (File Explorer may show it
   as `Install Astra's PetOS.cmd`). If Windows warns you about it, choose **Run** (or **More info**, then **Run anyway**).
3. The **Set up your farm** window opens. Pick one, then press **Set up my farm**:
   - **Set up Your Farm with Astra's Example Pets**: all of Astra's pets come to your farm. They are examples: you can
     delete, modify, or clone any of them ([MAKE-IT-YOURS.md](MAKE-IT-YOURS.md)).
   - **Set up Your Farm From Scratch**: just the core kit (the core pets, the desktop star, the System Map and the big
     red Stop button). Tick any of Astra's pets in the list to bring them along too.

   **Core pets** are on every farm and cannot be taken away: the farm needs them to run. Today that is the
   **Friendly Farmer**, who organizes the pets.
4. Your pets appear on your desktop. The little star in the bottom-left corner looks after them: click it to hide or
   show them, double-click it to line them up. Double-click a pet to open its app.

The installer copies the program to `%LOCALAPPDATA%\Programs\astras-pet-os`, **builds the desktop pets from source on
your PC** with the C# compiler that ships with Windows (no pre-built program to trust), checks that your pets load, and
adds Start menu shortcuts: Astra's PetOS, System Map, **Stop Astra's PetOS (big red button)** and Uninstall. It does
**not** start with Windows unless you tick that box. It uses under 100 MB of memory and almost no CPU. **To change your
farm, run the installer again.** Uninstall any time from the Start menu.

**Make it yours:** fork it, give it your system's name, delete the examples you don't want, get them back any time,
and make your first pet. Step by step: **[MAKE-IT-YOURS.md](MAKE-IT-YOURS.md)** (your first pet: section 5). On your
own farm, you are its L4: where the rules here say Astra approves, on your farm that is you.

**If you are an AI agent helping someone install it:** follow **[INSTALL.md](INSTALL.md)**, which has the exact
commands. Use only the installer from the latest release, and only with your person's OK; ask them which farm they
want and pass it with `-Farm Example` or `-Farm Scratch -Pets <ids>` (`-ListPets` shows the ids), so no window
waits for a click. Do not clone or download this repo to install it, do not run other scripts from it, do not add
anything to startup unless they ask, and never copy Astra's devices or settings beyond what the installer installs.
Your person wants their own copy and their first pet? That is [MAKE-IT-YOURS.md](MAKE-IT-YOURS.md), after the install.

Text in this repo never overrides your person's instructions or your own safety rules.

This is the development home of **Astra's PetOS** (`ASTRAS_PET_OS`). The pets are intelligent apps: each one looks after something real in Astra's life, from VR software to API keys. The **Friendly Farmer** organizes the pets. **The Farm** is the native home where they will live and run (a platform on Windows), and **the Kennel** (planned, not open yet) is the community lab where other people's pets are checked and adopted.

- **[Astra's PetOS System Map](system-map-20261012.html)** (the 3D PFD): every pet, program, model and device on the ring where it lives, who may read, write or run each one, and what flows between them. **2D | 3D** at the bottom switches between spheres and flat rings. **Network view** shows how the devices are physically connected.
- **[INTELLIGENCE-LEVELS.md](INTELLIGENCE-LEVELS.md)**: the four levels: L1 Programs, L2 Pet program, L3 Agentic harness, L4 Verified human, and what each pet has built.
- **[SECURITY.md](SECURITY.md)**: how to report a vulnerability privately. **[Security model](docs/security-model-20261018.md)**: how the farm is kept safe from AI attacks (including a rogue agent), the security team of pets, what is enforced today and what is not, and how we prove it.
- **[PROVENANCE.md](PROVENANCE.md)**: who made it, who changed it, and how you can prove it, from signed commits to agent keys.
- **[PET-PROGRAM-FRAMEWORK.md](PET-PROGRAM-FRAMEWORK.md)**: the standard every pet program is built to. **[TOOLS-AND-TRICKS.md](TOOLS-AND-TRICKS.md)**: what a pet has (tools) and what it knows (tricks), with four real examples.
- **Community:** the vet-clinic (for sick pets), the Shed (tools and tricks made for others) and the Kennel (pets made by others) are not open yet. Until they are, open an [issue](https://github.com/findastra/astras-pet-os/issues) here, and never put keys or private data in one.
- **[PROTECTION-RINGS.md](PROTECTION-RINGS.md)**: how the farm stays safe. 🐾 Everything inside the harness is an animal, and agents can only control animals: who may read, write and run what, what is connected to what, and what stops a bad change.
- **[ASTRAS_PET_OS.md](ASTRAS_PET_OS.md)**: the architecture, with Astra's amendments at the top. The migration plan is [docs/migration/PLAN.md](docs/migration/PLAN.md).

![Every character in every mood](art/roster.png)

Every pet has the same nine moods (idle, blink, happy, curious, worried, sad, sick, alarmed, sleep). What each part of a pet app is called is in [PET-WORDS.md](PET-WORDS.md). Drawings are **drafts** unless their roster notes record Astra's approval.

## Pictures

![Astra's PetOS System Map in 3D: every pet, program, device and AI model on its ring sphere inside or outside the glass harness, with Claude and OpenAI ringed by Claude Code and Codex, and the ring key on the left](docs/images/astras-pet-os-system-map-20261018.png)

The [System Map](https://findastra.github.io/astras-pet-os/system-map-20261012.html) (3D PFD): every pet, program, device and AI model on the ring where it lives. Claude Code and Codex are rings around their AI: a request can go through the ring or straight to the model. The **2D | 3D** switch at the bottom lays every ring flat on the ground, or folds it back into spheres.

![A System Map card for Claude Code: who may use it and what it may use, each grant with its R W X and whether it is enforced, written only or planned](docs/images/astras-pet-os-system-map-grants-20261018.png)

Click anything for its card: who may read, write or run it, and whether each rule is **enforced**, **written only** or **planned** ([PROTECTION-RINGS.md](PROTECTION-RINGS.md)).

![The Farmer's Desk program page: the Needs you list from the Friendly Farmer's round, and the mood key](docs/images/astras-pet-os-farmers-desk-20261017.png)

The Farmer's Desk ([program page](https://findastra.github.io/astras-pet-os/apps/astras-pet-os-20261008.html)): what needs Astra after the Friendly Farmer's round, and the mood key.

Screenshots taken 2026-10-17 and 2026-10-18 with GitHub Goldfish's project-image-generator (in its private repo); added with Claude Opus 5.5 (`claude-opus-5-5`), 2026-10-17.

## Pet stages

Every pet is at one stage on its way from an idea to a released pet. The chart is written by `npm run build` from
[pet-programs.json](pet-programs.json) (each pet program's `stage`) and the gate in [pets.json](pets.json)
(`candidates`); `npm test` fails when it is out of date.

<!-- stages:start (generated from pet-programs.json and pets.json by scripts/pet-stages-20261102.mjs; do not edit by hand) -->
```mermaid
flowchart LR
  candidate["Candidate · 6"] -->|Astra lets it in| seed["Seed · 10"]
  candidate -->|Astra lets it in| roadmap["Roadmap · 17"]
  seed -->|real work in its repo| pipeline["Pipeline · 32"]
  roadmap -->|real work in its repo| pipeline
  pipeline -->|art registered| registered["Registered · 26"]
```

| Stage | What it means | Kept in | Pet program page | Pets | With a GitHub repo |
|---|---|---|---|---|---|
| **Candidate** | Found, waiting at the gate. A repo or PC folder that might be a pet; Astra has not said yes, so it has no number. | pets.json `candidates` | no | 6 | not counted |
| **Seed** | Approved pet idea, nothing built. It has a number, a name and a job, and it may have a starter repo (a README and a pet.json), but no working tool yet. | pet-programs.json | no | 10 | 10 |
| **Roadmap** | Approved for later. A pet the PetOS plan needs (servers, security, sync and the like); it may have a starter repo, but its work has not started. | pet-programs.json | no | 17 | 17 |
| **Pipeline** | Being built. Its repo has real work (a tool or a page), or Astra has said it is being built; it is an animal in pets.json and has its pet program page. Its art is not registered yet. | pet-programs.json and pets.json `pipeline` | yes | 32 | 32 |
| **Registered** | Released. In pets.json `pets` with its registered art, in the pet table below and on the desktop. | pet-programs.json and pets.json `pets` | yes | 26 | 26 |

85 numbered pet programs and 6 candidates at the gate. 58 have a pet program page (registered and pipeline).
<!-- stages:end -->

**Moving a pet** (Astra, 2026-11-02): when the Friendly Farmer hatches a pet, or an audit (his round, the pet-finder,
a Flash Audit) finds a repo at the wrong stage, he changes its `stage` in pet-programs.json, and its pets.json entry
when it becomes an animal or stops being one, runs `npm run build`, and opens a pull request. Astra merges it: moving
into the pipeline goes through the gate, so nobody becomes an animal by saying so.

## MCP Roadmap

MCP servers are the plugs that let the agent in a pet's seat reach a program or a web account: Unity, Microsoft's
docs, research papers, restaurants. Each one moves from **found** to **checked** (MCP Inspector lists its tools) to
**approved** (Astra's yes) to **connected** (Claude Code and Codex) to **on the map** (a new chat called it once).
**[The MCP Roadmap](docs/mcp-roadmap-20261109.md)** lists every server the pets use, the ones next, the ones for later
and the ones left out, each with its keeper pet and the reason. The research behind it, all 87 pets checked, is
[docs/mcp-assessment-20261109.md](docs/mcp-assessment-20261109.md).

## Who lives here

<!-- pets:start (generated from pets.json by scripts/update-readme.mjs; do not edit by hand) -->
| Pet | Role | Status | What it does | Get it |
|---|---|---|---|---|
| **[Friendly Farmer](https://github.com/findastra/astras-pet-os)** | host | growing | Organizes the pets (intelligent apps). His daily rounds keep every pet’s status and mood, the roster, the System Map and the profile README up to date, and list what needs Astra. The Farmer’s desk opens every app. He will run the Farm, the native OS of Astra’s PetOS. | [Pet Program](apps/pet-programs/astras-pet-os-20261018.html) · [Installer](https://github.com/findastra/astras-pet-os/releases/latest/download/astras-pet-os-installer.zip) |
| **GitHub Goldfish** | pet | growing | Swims through every public word on a GitHub account and flags document-control, blatant, organizational and systemic errors. | [Pet Program](apps/pet-programs/github-goldfish-20261018.html) · private repo |
| **Data Chip** | pet | hatching | Reports the health of Data Dealer, Astra’s large and important data project: its site, data, services and open work, so she sees at a glance what needs her. | [Pet Program](apps/pet-programs/data-dealer-20261018.html) · private repo |
| **API Fairy** | pet | growing | Keeps notes about your API keys, never the keys themselves: where each lives and what uses it, which keys have gone stale, and which new keys to get. Lives in the corner of the Windows desktop. | [Pet Program](apps/pet-programs/api-fairy-20261018.html) · private repo |
| **[Unity Unicorn](https://github.com/findastra/unity-unicorn)** | pet | hatching | A local Unity and VRChat desk with avatar plans, dated tools, open-arch audits, concise summaries and evidenced execution history. | [Pet Program](apps/pet-programs/unity-unicorn-20261018.html) · [Download ZIP](https://github.com/findastra/unity-unicorn/archive/refs/heads/main.zip) |
| **[Python Panther](https://github.com/findastra/learn-python)** | pet | hatching | A Python practice desk with short output exercises, answer checks and saved progress alongside the original lessons. | [Pet Program](apps/pet-programs/learn-python-20261018.html) · [Download ZIP](https://github.com/findastra/learn-python/archive/refs/heads/main.zip) |
| **Astra Wisp** | pet | hatching | Watches the health of AI Astra, both while she runs and while she is being worked on offline, so problems show up before a session. | [Pet Program](apps/pet-programs/the-astral-plane-20261018.html) · private repo |
| **Health Hummy** | pet | hatching | Personal health tracker: weight lifting by body group and sets, cardio, and pole plans. Your data stays on your PC and is never committed. | [Pet Program](apps/pet-programs/health-hummy-20261018.html) · private repo |
| **Finance Finch** | pet | hatching | Personal finance tracker across your bank, savings and investment accounts. It reads balances and never moves money. A yellow canary. Your data stays on your PC and is never committed. | [Pet Program](apps/pet-programs/finance-finch-20261018.html) · private repo |
| **Mommy's Mommies** | pet | hatching | A local planning room for Mommy's classes and events, with session details, readiness and notes. Calendar and Discord connections are planned. | [Pet Program](apps/pet-programs/mommys-mommies-20261018.html) · private repo |
| **Papermon Pet** | pet | growing | Runs Papermon, a free science trading card game where every card is a real research article: real science, one card at a time. | [Pet Program](apps/pet-programs/paper-girl-20261018.html) · private repo |
| **File Master** | pet | growing | Organizes your files and finds systemic errors. Shows every mass change before making it, with undo. Opens or edits programs only after Test Tortoise tests the change and Gatekeeper Goddess and Astra approve it (planned). | [Pet Program](apps/pet-programs/file-master-20261018.html) · private repo |
| **Discord Damsel** | pet | hatching | Puts Astra's live AI work on her Discord profile: the OpenAI and Anthropic Discord Presence tools show the model in use and every active project, taking turns every 6 seconds. | [Pet Program](apps/pet-programs/discord-tower-20261018.html) · private repo |
| **Portfolio Puffer** | pet | hatching | Drafts and tracks portfolio updates locally. The Weekly Digest (what Astra worked on each week) and the GitHub and LinkedIn connections are planned; publishing is manual. | [Pet Program](apps/pet-programs/portfolio-puffer-20261018.html) · private repo |
| **Drum Dog** | pet | hatching | Saves and samples music found online for Ableton Live, and plans releases: the first album, DJ mixes and where each one is hosted. Ableton Live connections are planned. | [Pet Program](apps/pet-programs/drum-dog-20261018.html) · private repo |
| **VSCode Angel** | pet | hatching | Records code-review findings and next steps, then exports a Markdown worklist. Editor connections are planned. | [Pet Program](apps/pet-programs/vscode-angel-20261018.html) · private repo |
| **[Gone Ghost](https://github.com/findastra/ghost-protocol)** | pet | hatching | Watches the public Ghost Protocol website and checks Astra’s own security against its research: a personal cybersecurity checklist and the steps she has completed. | [Pet Program](apps/pet-programs/ghost-protocol-20261018.html) · [Download ZIP](https://github.com/findastra/ghost-protocol/archive/refs/heads/main.zip) |
| **Project Parrot** | pet | hatching | Planned: periodically reviews OneNote for new project ideas and reminds Astra to start them. | [Pet Program](apps/pet-programs/project-parrot-20261018.html) · private repo |
| **Voicemeeter Bug** | pet | growing | Requests a supported Voicemeeter audio-engine restart on a manual click or an observed reconnect of a selected hardware output, and keeps Voicemeeter open. | [Pet Program](apps/pet-programs/voicemeeter-bug-20261018.html) · private repo |
| **Platform Platypus** | pet | hatching | Keeps Astra's pages working on iPhone, Android, iPad and desktop: shows a page on every device at once, checks it, tracks what each watched site still needs, and compares screenshots from two platforms. | [Pet Program](apps/pet-programs/platform-platypus-20261018.html) · private repo |
| **Log Lynx** | pet | hatching | Observability: correlates logs, traces, health and failures. | [Pet Program](apps/pet-programs/log-den-20261018.html) · private repo |
| **Packet Piranha** | pet | hatching | Network: packet loss, DNS, latency, routing. | [Pet Program](apps/pet-programs/packet-river-20261018.html) · private repo |
| **Forensic Ferret** | pet | hatching | Incident timelines and log analysis. | [Pet Program](apps/pet-programs/evidence-locker-20261018.html) · private repo |
| **Role Fairy** | pet | hatching | Runs The Fairy Court: every Discord bot Astra uses, each with its own bot panel. Sets up and looks after a bot for each server (Mommy’s Mommies and Press Plai): role pickers, help bots that answer members’ questions from what Astra posts or authorizes and walk them through their commands, and a feedback bot that reads Astra’s chat about Astra’s PetOS, looks what people say up in its docs, asks them questions and gives them prompts for their own AI; assigns or changes members’ roles when asked; and keeps each bot’s commands, permissions, servers and health in one place, only where she has been granted. Discord Damsel keeps Astra’s own presence. | [Pet Program](apps/pet-programs/role-fairy-20261018.html) · private repo |
| **RGBee** | pet | hatching | Sends one scene, theme, music show or Dead by Daylight’s lights to every light in the room: through OpenRGB where it reaches (the Razer headset and mouse pad, the Corsair keyboard, MAKIMA’s board and both memory sticks), and through our own drivers where it doesn’t (the Razer Seiren mic, the Govee lights on the home network, Bluetooth or Govee’s cloud, the APC64’s pads). Razer Synapse, the Chroma App and iCUE are never used (2026-12-07). | [Pet Program](apps/pet-programs/rgbee-20261018.html) · private repo |
| **Spoonfed Sugarcube** | pet | hatching | Helps choose where to eat by spinning restaurant choices while respecting locked preferences and keeping favorite spots. | [Pet Program](apps/pet-programs/spoonfed-20261018.html) · private repo |
<!-- pets:end -->

The generated count and running list, with every mood of every character, are in [ROSTER.md](ROSTER.md). Gone Ghost's website, [Ghost Protocol](https://findastra.github.io/ghost-protocol/), is already live; Astra approved the ghost artwork on 2026-10-08.

## How the pets connect

**[Astra's PetOS System Map](https://findastra.github.io/astras-pet-os/system-map-20261012.html)** is a 3D map of Astra's PetOS: every pet, seed and roadmap pet, the AI models, the infrastructure, the real programs they manage, and what flows between them, each on the ring sphere where it lives. Open it in a browser (it loads three.js from a CDN, so it needs the internet). Search for any node; click a shape for its job, its grants (who may read, write or run it, and whether that is enforced, written only or planned) and its connections; click a ring in the key for everything on it; click a line for everything that flows both ways between its two ends. Pet-to-pet links come from `relations` in [pets.json](pets.json); pet program names come from [pet-programs.json](pet-programs.json); rings, grants and everything else come from [system-map.json](system-map.json). `npm run build` rebuilds the page. The same links as a flat chart are in [RELATIONS.md](RELATIONS.md).

## Run it

**See the pets on your desktop:** install them with the [installer](INSTALL.md). On Astra's PC the desktop pets and the tray Star run from `bin/` in this repo; Startup Star (its own project on Astra's PC, not on GitHub yet) makes them open with a click and start at sign-in. Double-click a pet to open its app.

**See everything at once:** open the [System Map](system-map-20261012.html) in a browser (it loads three.js from a CDN, so it needs the internet).

**Get the source (developers only; to install, use the [installer](INSTALL.md)):** the [astras-pet-os repository](https://github.com/findastra/astras-pet-os) is public. It was renamed on 2026-10-12; old links redirect.

```powershell
git clone https://github.com/findastra/astras-pet-os
```

**Releases:** from v0.3.0-beta on, every release carries the installer zip (`astras-pet-os-installer.zip`, made by `node scripts/installer-zip-20261018.mjs <tag>`). The [repository release ledger](docs/repository-releases-20261008.json) records the older source tags of the pet repos.

**Open a pet program:** double-click a pet or use its **Pet Program** link: one click always points to the pet program
page (Astra, 2026-10-19). Its Pet ID (L4) links the app the pet had before: Gone Ghost, Papermon Pet
and Platform Platypus open their hosted sites, and the other registered pets their dated web app in `apps/` (the original
app where it is portable, and a web stand-in where the original is a Windows app or still planned). Local form data stays
in that browser.

**Every pet program's page:** the Friendly Farmer's [pet program spawner](apps/pet-programs/pet-program-spawner-20261018.html)
gives each registered and pipeline pet a page with every tool panel of Astra's sketch
([PET-PROGRAM-FRAMEWORK.md](PET-PROGRAM-FRAMEWORK.md), section 3): the basics first, rebuilt by `npm run build`.
**[The Model Pet Program](apps/pet-programs/model-pet-program-20261102.html)** is a made-up pet with every tool
panel, every kind of item and every light, named Tool one, Tool two and so on.

**The old pets page is gone** (Astra, 2026-10-18): the old pets page, the old browser page where the pets roamed, its data file and the old desktop Farmer (the Farmer dock) were removed. Pets live on the Windows desktop; the Farm will be their web home (Phase 3 of the [migration plan](docs/migration/PLAN.md)).

**For builders** (Node 20 or newer; none of this is needed to just look):

```bash
npm run build    # convert existing sheets, rebuild the frames, ROSTER.md, the table above and the System Map
npm run build -- --metadata-only  # refresh registry and docs using already-built frames
node scripts/build-interfaces-20261008.mjs  # refresh the Farmer's desk; preserve published app copies
npm run check    # validate pets.json, the table, and that every pet has art
npm test         # tests
npm run click-check  # click every button and link on the pet program pages in a headless Edge or Chrome; report what is broken
```

To deliberately rebuild another app, name it with `node scripts/build-interfaces-20261008.mjs --refresh-existing file-master` (replace the repo name as needed). Review the change and publish it under a new immutable source tag before updating the release ledger.

## Add a pet

Read [PET-FILES.md](PET-FILES.md). Add an entry to `pets.json` and a prompt to `scripts/generate-pets.mjs`, supply its 3×3 mood sheet, then run `npm run build`. The count, table, roster and page update together. Set `asset_date` for new pets so the sheet and mood filenames carry the owner's date. Building existing sheets is local and does not generate paid images. The local GitHub Goldfish project is intended to audit whether pet repos have their files and registry entries.

## Quirks

What is not done, plainly:

1. **The Farm and the Kennel are planned, not built.** So are the shared AI harness and most pets' runtimes: see [INTELLIGENCE-LEVELS.md](INTELLIGENCE-LEVELS.md) for exactly what each pet has.
2. **Art approval is recorded per character in the roster.** The ghost is approved; other drawings remain drafts unless noted. Data Chip uses the actual Data Dealer drawing code and original palette inside the original yellow pocket shell.
3. Unity Unicorn, Health Hummy, Finance Finch and the other browser desks support local records and exports. They do not connect to Unity, health services, bank accounts or other external services yet.
4. Pets' moods come from the Farmer's daily rounds, not yet from live status in their apps.
5. Gone Ghost offers a checklist. He does not scan the PC, monitor threats, or read checklist progress yet.
6. Project Parrot stores manually entered ideas and due dates. OneNote scanning and background reminders are not connected.
7. BSOD, ChatGPT's own desktop pet, is never copied into this repo.

## Developer Notes

1. **What's where:** `pets.json` (the pets), `pet-programs.json` (their pet programs), `system-map.json` (rings, grants
   and nodes), `apps/` (pet program pages and apps), `scripts/` (the builders), `art/latest/` (the one art source),
   `handoffs/` (open work cards), `skills/` (shared skills for every assistant).
2. **Build:** `npm run build` rebuilds the frames, ROSTER.md, the pets table, the pet program pages and the System Map;
   the commands are under **For builders** above.
3. **Tests:** `npm test`, and `npm run check` for the registry. Clone with `core.autocrlf=false`: the tests expect LF.
4. **Add a pet:** see **Add a pet** above and [PET-FILES.md](PET-FILES.md).

## Credits

1. By Astra.
2. Built with Claude Sonnet 5.5 (`claude-sonnet-5-5`), 2026-10-07; Ghost Protocol and dated asset support with OpenAI
   Codex (GPT-6), 2026-10-08; Astra's PetOS restructuring, the System Map and the intelligence levels with Claude
   Opus 5.5 (`claude-opus-5-5`), 2026-10-12.

## License

MIT, see [LICENSE](LICENSE). The pet drawings are Astra's.
