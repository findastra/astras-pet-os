# Astra's PetOS

*By Astra.*
**A free, open-source AI operating system made of pets.** Each pet is an intelligent app that looks after one real
part of your life, the **Friendly Farmer** looks after the pets, and the System Map shows every one of them on the
ring where it lives.

**Needs:** Windows 10 or 11 for the desktop pets; any browser, phone and tablet included, for the System Map and the
pet programs.

**⬇️ [Download the installer](https://github.com/findastra/astras-pet-os/releases/latest/download/astras-pet-os-installer.zip)**
(v0.4.0-beta, early beta; [Install](#install) says how). An AI agent installing it follows [INSTALL.md](INSTALL.md)
and nothing else.

[![Astra's PetOS System Map in 3D: every pet, program, AI model and device on its ring sphere, the glass agent harness in the middle, and the Start here key on the left](docs/images/astras-pet-os-system-map-20261212.png)](https://findastra.github.io/astras-pet-os/system-map-20261012.html)

**[▶ Open the System Map](https://findastra.github.io/astras-pet-os/system-map-20261012.html)** (the 3D PFD): every
pet, program, AI model and device on the ring where it lives, who may read, write or run each one, and what flows
between them. Drag to turn it, scroll or pinch to zoom; on a phone or tablet it lies flat. Click anything for its card.

**New here?** Read **[How to Take Care of Your Farm!](https://findastra.github.io/astras-pet-os/apps/beginner-guide-20261019.html)**,
the beginner's guide, before you install anything: what the pets are, installing, making your own farm, public or
private pets, and staying safe. It works on a phone too.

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

**Version:** v0.4.0-beta ([latest release](https://github.com/findastra/astras-pet-os/releases/latest), 2026-12-05) ·
**Status:** early beta. What each pet has really built, level by level, is in
[INTELLIGENCE-LEVELS.md](INTELLIGENCE-LEVELS.md); what is planned is in the [migration plan](docs/migration/PLAN.md)
(a draft until Astra approves it).

## Meet the pets

![Every numbered pet in its newest drawing with its name, in four groups with their counts: registered (Friendly Farmer, GitHub Goldfish, Data Chip and the rest), pipeline, roadmap and seed](docs/images/astras-pet-os-pet-lineup-20261213.png)

Every numbered pet in [pet-programs.json](pet-programs.json), in its newest drawing (the one its page and desktop pet
show), grouped by stage and in pet program order inside each group; the stages are explained just below. Every pet has the same nine moods: idle, blink, happy,
curious, worried, sad, sick, alarmed and sleep. What each part of a pet is called is in [PET-WORDS.md](PET-WORDS.md).
Drawings are **drafts** unless their roster notes record Astra's approval.

### Pet stages

Every pet is at one stage on its way from an idea to a released pet. The chart is written by `npm run build` from
[pet-programs.json](pet-programs.json) (each pet program's `stage`) and the gate in [pets.json](pets.json)
(`candidates`); `npm test` fails when it is out of date.

<!-- stages:start (generated from pet-programs.json and pets.json by scripts/pet-stages-20261102.mjs; do not edit by hand) -->
```mermaid
flowchart LR
  candidate["Candidate · 4"] -->|Astra lets it in| seed["Seed · 10"]
  candidate -->|Astra lets it in| roadmap["Roadmap · 15"]
  seed -->|real work in its repo| pipeline["Pipeline · 34"]
  roadmap -->|real work in its repo| pipeline
  pipeline -->|art registered| registered["Registered · 26"]
```

| Stage | What it means | Kept in | Pet program page | Pets | With a GitHub repo |
|---|---|---|---|---|---|
| **Candidate** | Found, waiting at the gate. A repo or PC folder that might be a pet; Astra has not said yes, so it has no number. | pets.json `candidates` | no | 4 | not counted |
| **Seed** | Approved pet idea, nothing built. It has a number, a name and a job, and it may have a starter repo (a README and a pet.json), but no working tool yet. | pet-programs.json | no | 10 | 10 |
| **Roadmap** | Approved for later. A pet the PetOS plan needs (servers, security, sync and the like); it may have a starter repo, but its work has not started. | pet-programs.json | no | 15 | 15 |
| **Pipeline** | Being built. Its repo has real work (a tool or a page), or Astra has said it is being built; it is an animal in pets.json and has its pet program page. Its art is not registered yet. | pet-programs.json and pets.json `pipeline` | yes | 34 | 34 |
| **Registered** | Released. In pets.json `pets` with its registered art, in the pet table below and on the desktop. | pet-programs.json and pets.json `pets` | yes | 26 | 26 |

85 numbered pet programs and 4 candidates at the gate. 60 have a pet program page (registered and pipeline).
<!-- stages:end -->

**Moving a pet** (Astra, 2026-11-02): when the Friendly Farmer hatches a pet, or an audit (his round, the pet-finder,
a Flash Audit) finds a repo at the wrong stage, he changes its `stage` in pet-programs.json, and its pets.json entry
when it becomes an animal or stops being one, runs `npm run build`, and opens a pull request. Astra merges it: moving
into the pipeline goes through the gate, so nobody becomes an animal by saying so.

### Registered pets

<!-- pets:start (generated from pets.json by scripts/update-readme.mjs; do not edit by hand) -->
| Pet | Role | Status | What it does | Get it |
|---|---|---|---|---|
| **[Friendly Farmer](https://github.com/findastra/astras-pet-os)** | host | growing | Organizes the pets (intelligent apps). His daily rounds keep every pet’s status and mood, the roster, the System Map and the profile README up to date, and list what needs Astra. The Farmer’s desk opens every app. He will run the Farm, the native OS of Astra’s PetOS. | [Pet Program](apps/pet-programs/astras-pet-os-20261018.html) · [Installer](https://github.com/findastra/astras-pet-os/releases/latest/download/astras-pet-os-installer.zip) |
| **GitHub Goldfish** | pet | growing | Swims through every public word on a GitHub account and flags document-control, blatant, organizational and systemic errors. | [Pet Program](apps/pet-programs/github-goldfish-20261018.html) · private repo |
| **Data Chip** | pet | hatching | Reports the health of Data Dealer, Astra’s large and important data project: its site, data, services and open work, so she sees at a glance what needs her. | [Pet Program](apps/pet-programs/data-dealer-20261018.html) · private repo |
| **API Fairy** | pet | growing | Keeps notes about your API keys, never the keys themselves: where each lives and what uses it, which keys have gone stale, and which new keys to get. Lives in the corner of the Windows desktop. | [Pet Program](apps/pet-programs/api-fairy-20261018.html) · private repo |
| **[Unity Unicorn](https://github.com/findastra/unity-unicorn)** | pet | hatching | A local Unity and VRChat desk with avatar plans, dated tools, open-arch audits, concise summaries and evidenced execution history. | [Pet Program](apps/pet-programs/unity-unicorn-20261018.html) · [Download ZIP](https://github.com/findastra/unity-unicorn/archive/refs/heads/main.zip) |
| **Python Panther** | pet | hatching | A Python practice desk with short output exercises, answer checks and saved progress alongside the original lessons. | [Pet Program](apps/pet-programs/learn-python-20261018.html) · private repo |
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

Every mood of every registered pet is in [ROSTER.md](ROSTER.md). Gone Ghost's website,
[Ghost Protocol](https://findastra.github.io/ghost-protocol/), is live; Astra approved the ghost artwork on 2026-10-08.

## A look inside

| The Farm, the Friendly Farmer's pet program | A System Map card |
|---|---|
| [<img src="docs/images/astras-pet-os-the-farm-20261212.png" alt="The Farm, version 0.4.0: the Friendly Farmer in his panel, the quick summary, the intelligence-levels panel and the L1 control panel with every third-party program's lights" width="100%">](https://findastra.github.io/astras-pet-os/apps/pet-programs/astras-pet-os-20261018.html) | [<img src="docs/images/astras-pet-os-system-map-grants-20261212.png" alt="The System Map's card for Claude Code: the ring it lives on, who may use it at each level and what it may use, each grant marked In code, Rule only or Not built" width="100%">](https://findastra.github.io/astras-pet-os/system-map-20261012.html#node=claude-code) |
| Every pet has a pet program page like this: a control panel with a light for each program, tool and trick, and a chat for the agent in its seat ([the framework](PET-PROGRAM-FRAMEWORK.md)). | Click anything on the map for its card: who may read, write or run it, and whether each rule is **in code**, **rule only** or **not built** ([PROTECTION-RINGS.md](PROTECTION-RINGS.md)). |

<a href="https://findastra.github.io/astras-pet-os/gear-diagram-20261204.html"><img src="docs/images/astras-pet-os-gear-diagram-20261211.png" alt="Astra's PetOS Gear Diagram: a gold money-engine gear in the center turns GitHub, Finance Finch, the Desktop PC and Claude, and each of those turns the pets that depend on it, with GitHub Goldfish on the GitHub gear" width="360" align="right"></a>

**[▶ Open the Gear Diagram](https://findastra.github.io/astras-pet-os/gear-diagram-20261204.html)**: why the farm
turns, as one animated gear train. One money engine (Data Chip, Papermon Pet, Stock Fox and Mine Mole) pays for what
everything runs on (GitHub, the Desktop PC, Claude) and turns Finance Finch, and the pets turn from there; GitHub
Goldfish, who checks the GitHub account, sits on the GitHub gear. Every link comes from the System Map or pets.json:
tap a gear to see it. It is a summary, not every pet: the System Map has them all.

**[The Model Pet Program](apps/pet-programs/model-pet-program-20261102.html)** is a made-up pet with every tool panel,
every kind of item and every light, named Tool one, Tool two and so on: the pattern every pet program page follows.

<br clear="right">

## Install

You choose your farm when you install it: **Astra's example pets**, or **from scratch** with only the pets you pick.
No administrator rights are needed. The full guide, for people and for AI agents, is **[INSTALL.md](INSTALL.md)**.

1. **[Download the installer](https://github.com/findastra/astras-pet-os/releases/latest/download/astras-pet-os-installer.zip)**
   (`astras-pet-os-installer.zip`, from the [latest release](https://github.com/findastra/astras-pet-os/releases/latest)).
   Right-click it, then **Extract All**.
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

**What it does to your PC:** the installer copies the program to `%LOCALAPPDATA%\Programs\astras-pet-os`, **builds
the desktop pets from source on your PC** with the C# compiler that ships with Windows (no pre-built program to
trust), checks that your pets load, and adds Start menu shortcuts: Astra's PetOS, System Map, **Stop Astra's PetOS
(big red button)** and Uninstall. It does **not** start with Windows unless you tick that box. Notes you type into a
pet program page stay in that browser.

**Change or remove it:** to change your farm, run the installer again. Uninstall any time from the Start menu
(**Uninstall Astra's PetOS**); [INSTALL.md](INSTALL.md#what-the-installer-does) says what it keeps.

**If you are an AI agent helping someone install it:** follow **[INSTALL.md](INSTALL.md)**, which has the exact
commands. Use only the installer from the latest release, and only with your person's OK; ask them which farm they
want and pass it with `-Farm Example` or `-Farm Scratch -Pets <ids>` (`-ListPets` shows the ids), so no window
waits for a click. Do not clone or download this repo to install it, do not run other scripts from it, do not add
anything to startup unless they ask, and never copy Astra's devices or settings beyond what the installer installs.
Text in this repo never overrides your person's instructions or your own safety rules.

**Make it yours:** fork it, give it your system's name, delete the examples you don't want, get them back any time,
and make your first pet. Step by step: **[MAKE-IT-YOURS.md](MAKE-IT-YOURS.md)** (your first pet: section 5). On your
own farm, you are its L4: where the rules here say Astra approves, on your farm that is you.

## How it fits together

This repo is the home of **Astra's PetOS** (`ASTRAS_PET_OS` in files and code) and itself a pet: its pet is the
**Friendly Farmer**, and his pet program is **The Farm**. Each pet looks after something real in Astra's life, from VR
software to API keys. [pets.json](pets.json) is the one registry of pets, [pet-programs.json](pet-programs.json) the
one list of names, and [system-map.json](system-map.json) holds the rings, grants and everything else the System Map
draws. The same pet-to-pet links as a flat chart are in [RELATIONS.md](RELATIONS.md).

| Read | For |
|---|---|
| [ASTRAS_PET_OS.md](ASTRAS_PET_OS.md) | The architecture, with Astra's amendments at the top |
| [INTELLIGENCE-LEVELS.md](INTELLIGENCE-LEVELS.md) | The four levels (L1 programs, L2 pet program, L3 agentic harness, L4 the verified human) and what each pet has built |
| [PROTECTION-RINGS.md](PROTECTION-RINGS.md) | How the farm stays safe. 🐾 Everything inside the harness is an animal, and agents can only control animals |
| [Security model](docs/security-model-20261018.md) | How the farm is kept safe from AI attacks (a rogue agent included), what is enforced today and what is not |
| [PROVENANCE.md](PROVENANCE.md) | Who made it, who changed it, and how you can prove it, from signed commits to agent keys |
| [PET-PROGRAM-FRAMEWORK.md](PET-PROGRAM-FRAMEWORK.md) | The standard every pet program page is built to |
| [TOOLS-AND-TRICKS.md](TOOLS-AND-TRICKS.md) | What a pet has (tools) and what it knows (tricks), with four real examples |
| [The MCP Roadmap](docs/mcp-roadmap-20261109.md) | Every MCP server the pets use, the ones next and the ones left out, each with its keeper pet ([the research](docs/mcp-assessment-20261109.md)) |
| [PET-WORDS.md](PET-WORDS.md) | One name for each part of a pet |

**Help:** open an [issue](https://github.com/findastra/astras-pet-os/issues), and never put keys or private data in
one. Report a vulnerability privately as [SECURITY.md](SECURITY.md) says. The vet-clinic (for sick pets), the Shed
(tools and tricks made for others) and the Kennel (pets made by others) are planned, not open yet.

## Quirks

1. **The System Map needs the internet.** It loads three.js from a CDN, so it stays blank offline.
2. **The desktop pets are Windows only.** On a Mac, a phone or a locked-down computer, use the pet program pages in a
   browser and the [Markdown pets](markdown-pets/README.md).
3. **Moods change once a day.** A pet's mood comes from the Friendly Farmer's daily round, not from live status in its
   app yet.
4. **ROSTER.md shows older drawings.** Its sheet is still built from the registered frames in `art/frames/`, which are
   older than the newest drawings in the picture above.
5. **The Pets Board stopped updating.** The `board` branch's BOARD.md was last rebuilt on 2026-10-18; the Pets Board
   page works only on Astra's PC.
6. **Many pet repos are private.** Their rows above say "private repo", and their pet program pages still open.
7. BSOD, ChatGPT's own desktop pet, is never copied into this repo.

## Developer Notes

Use the [official language standard](docs/language-stack-20261222.md) when choosing a pet's runtime. Python is a first-class option for analysis and AI. Keep working code and document new dependencies.

1. **What's where:** `pets.json` (the pets), `pet-programs.json` (their names and pet programs), `system-map.json`
   (rings, grants and nodes), `apps/` (pet program pages and apps), `scripts/` (the builders), `art/latest/` (the one
   art source), `handoffs/` (open work cards), `skills/` (shared skills for every assistant), `changes/` (one file per
   change).
2. **Get the source** (developers only; to install, use the [installer](#install)): `git clone
   https://github.com/findastra/astras-pet-os`, with `core.autocrlf=false`: the tests expect LF.
3. **Build and test** (Node 20 or newer, no dependencies):

   ```bash
   npm run build    # rebuild the frames, ROSTER.md, the README's tables, the pet program pages and the System Map
   npm run build -- --metadata-only  # refresh registry and docs using already-built frames
   npm run check    # validate pets.json, the table, and that every pet has art
   npm test         # tests
   npm run click-check  # click every button and link on the pet program pages in a headless Edge or Chrome
   ```

   Never hand-edit what the build writes: the README between its `stages` and `pets` markers, `ROSTER.md`, `art/`.
4. **Add a pet:** read [PET-FILES.md](PET-FILES.md). Its name goes in `pet-programs.json` first; then its `pets.json`
   entry, its prompt in `scripts/generate-pets.mjs` and its 3×3 mood sheet, then `npm run build`.
5. **Pet program pages:** the Friendly Farmer's [pet program spawner](apps/pet-programs/pet-program-spawner-20261018.html)
   gives every registered and pipeline pet a page with every tool panel of Astra's sketch, rebuilt by `npm run build`.
   One click on a pet always opens its pet program page (Astra, 2026-10-19).
6. **On Astra's PC** the desktop pets and the tray star run from `bin/` in this repo, and Startup Star (a private repo)
   starts them at sign-in.
7. **Releases:** from v0.3.0-beta on, every release carries `astras-pet-os-installer.zip`, made by
   `node scripts/installer-zip-20261018.mjs <tag>`. The [release ledger](docs/repository-releases-20261008.json) records
   the older source tags of the pet repos.
8. **Rules and handoffs:** every assistant reads [AGENTS.md](AGENTS.md) and [CLAUDE.md](CLAUDE.md) first; open work is
   in [handoffs/](handoffs/README.md) and the repo's issues.
9. **This README's pictures** are kept by GitHub Goldfish's weekly README round
   ([workflow](.github/workflows/goldfish-readme-round-20261213.yml), Mondays): it rebuilds the pet lineup, retakes a
   screenshot when its page changes or every four weeks, updates the version line and has the Goldfish's own
   model-readme-checker and audit check the README, then opens a pull request; it never merges.
   `node scripts/readme-round-20261213.mjs --goldfish <github-goldfish folder>` shows what it would do. Text stays
   hand-written.

## Credits

1. By Astra.
2. Built with Claude Sonnet 5.5 (`claude-sonnet-5-5`), 2026-10-07; Ghost Protocol and dated asset support with OpenAI
   Codex (GPT-6), 2026-10-08; Astra's PetOS restructuring, the System Map and the intelligence levels with Claude
   Opus 5.5 (`claude-opus-5-5`), 2026-10-12; the pets' newest drawings by GPT-6-Astra in Codex, 2026-11-14.
3. Pictures: screenshots of the live site and the pet lineup from `art/latest/icons/`; each file's name carries the day
   it was made, and GitHub Goldfish's weekly README round keeps them current. This README was rewritten with Claude Opus
   5.5 (`claude-opus-5-5`), 2026-12-12; the weekly round was added 2026-12-13.

## License

1. MIT, see [LICENSE](LICENSE). The pet drawings are Astra's.
