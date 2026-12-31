# Protection Rings

How Astra's PetOS keeps the farm safe: where each thing lives, who may read, write and run what, which parts are
connected, and what stops a mistake or an attack. Companion to [INTELLIGENCE-LEVELS.md](INTELLIGENCE-LEVELS.md) and the
[security model](docs/security-model-20261018.md); to report a problem, see [SECURITY.md](SECURITY.md). Short rule list
for agents: [skills/farm-security](skills/farm-security/SKILL.md). Started by Claude Opus 5.5, 2026-10-13.

**Rings and grants (Astra, 2026-10-17).** A ring says **where a thing lives**. It grants nothing. **R W X lives on
grants**: who may read, write or run one thing. Every grant says whether it is **enforced**, **written only** or
**planned**, so nobody mistakes a rule for a lock. This replaces the R W X tags each ring carried from 2026-10-13 to
2026-10-17.

**Should be, then in code (Astra, 2026-10-19, option C).** The R W X on a grant is what it **should be**, by design. Its status says
whether that is **in code**: on every System Map card and in every pet program's R W X panel the three read **✓ In
code** (enforced), **⚠︎ Rule only** (written only) and **○ Not built** (planned). Every In code grant names its
**proof**, a test or script in this repo or a setting, and `npm run build` refuses an In code with no proof or a proof
file that is not in the repo.

> **🐾 Everything inside the harness is an animal. Agents can only control animals.
> Nobody becomes an animal by saying so: only Astra lets a new animal in.**

## What engineers call this

| Astra's PetOS | Standard name | One line |
|---|---|---|
| Rings around the pets | **Protection rings** (here, trust zones) | Where a thing lives, from the most protected (ring 0) outward. A ring grants nothing by itself. |
| R W X on a grant | **rwx permissions** on a **capability** | Who may read, write or run one thing, as on every Unix file. |
| Enforced, written only, planned | **Technical control, policy, roadmap** | Whether a program stops a break, or only a rule asks everyone not to. |
| The glass harness | **Trust boundary** | The line where the rules change. It is drawn, not a sandbox. |
| "Nobody gets more than the job needs" | **Least privilege** | Every grant is as small as the job. |
| The checks below, one behind another | **Defense in depth** | When one layer fails, the next one still holds. |
| "What could go wrong, and who could do it" | **Threat model** | The list in [Known gaps](#known-gaps). |
| The sick cow from another farm | **Supply-chain risk** | Never run code you cannot trace to someone you trust. |
| One farm per person, never connected | **Tenant isolation** | Each user's data and pets are walled off from every other user's. |

## The rings: where things live

Inside out. The System Map draws each ring as a sphere (3D) or as a circle on the ground (2D), with the glass harness
around rings 0 to 3, and Claude Code and Codex as rings around their AI models (a request can go through the ring or straight to the model).

<!-- rings:start (generated from system-map.json by scripts/system-map-20261012.mjs; do not edit by hand) -->
| Ring | Name | Standard term | What lives there | Animal? |
|---|---|---|---|---|
| 0 | Core | Trusted core (Trusted computing base (TCB), control plane) | The Farm (the Friendly Farmer's pet program), Pet Directory, Program Manager, the rules and tests, and The Farm's tools | 🐾 yes |
| 1 | Friendly Farmer | Orchestrator (Orchestrator, supervisor and package manager) | organizes the pets | 🐾 yes |
| 2 | Pets | Agents (AI agents (one per domain)) | every intelligent app: registered and pipeline pets, then seeds and roadmap pets, which are not animals until Astra registers them | registered and pipeline pets; seeds and roadmap pets once Astra registers them |
| 3 | Pet programs | First-party applications (First-party code) | the programs, sites and worlds Astra made, and their tools | 🐾 yes, once their pet is registered |
| — | **Agent harness** | Trust boundary (agent harness) (Trust boundary, sandbox perimeter) | the glass sphere between the animals and everything else | the line between animals and everything else |
| 4 | Farmhands (AI models) | LLM providers (Model APIs and vendor agent runtimes) | Claude, OpenAI and Astra's local farmhands. Claude Code and Codex are rings around their AI: a request can go through the ring (the agent app) or straight to the model | no |
| 5 | Third-party programs | Third-party software and services (Software supply chain) | programs, libraries and services made by others, and the community places (the Kennel, the Shed, the vet-clinic) | no |
| 6 | Devices | Endpoints and hardware (Asset inventory) | PCs, phones, headsets, trackers and other hardware | no |
| 7 | Advisers | External advisory AI (Out-of-band adviser, no system access) | ChatGPT | no |
| 8 | You (L4) | Owner (L4) (Human principal, human-in-the-loop approver) | Astra, who owns the whole farm | no: the owner |
<!-- rings:end -->

Ring 3 sits inside the glass because Astra made those programs. Ring 5 sits outside because other people made those
programs. What an agent may do on either is in the grants below, not in the ring. The map draws the two apart (Astra,
2026-10-18): ring 3 pink, "made by you", like its cubes; ring 5 peach, "made by others". The pets have extra room around them inside the glass:
seeds and roadmap pets on their own lane, then the pet programs (Astra, 2026-10-19). Native tools and tricks are not
drawn; they belong to their pet program (Astra, 2026-10-19, #114).

## Who may do what: grants

A grant is one line: **who** may **R**ead, **W**rite or e**X**ecute (run) **which things**. Every card on the
[System Map](system-map-20261012.html) lists the grants that reach it. The grants live in `system-map.json` (`access`),
and `npm run build` writes this table from them, so the map and this page always agree.

**Level** says who holds the grant (Astra, 2026-10-18; [INTELLIGENCE-LEVELS.md](INTELLIGENCE-LEVELS.md)): **L4** you,
**L3** an AI agent in a seat, **L2** a pet program, **L1** its programs and tools, which act with their pet's grants and
never more; `—` is outside your levels. Every map card shows L1 to L4 down the left, each with the R W X it has there.

`yes` · `🔒 PR` only on a branch, merged after Astra's OK in chat (the assistant does the merge; Astra, 2026-10-18) · `asks` only after the harness asks Astra ·
`🔑 grant` only with a grant from Iron Gates that Astra approves · `–` no

**Enforced** (in code): a test, setting or script stops anything else, and the grant names that proof. **Written
only** (rule only): a rule agents agree to follow (AGENTS.md or a skill); nothing stops someone who breaks it.
**Planned** (not built): designed, not built yet.

Read it honestly: today most rules are **written only**. Agents work on Astra's own account ([known gap 1](#known-gaps)),
so these lines hold because agents follow AGENTS.md and the skills, and because Astra reviews what lands.

<!-- access:start (generated from system-map.json by scripts/system-map-20261012.mjs; do not edit by hand) -->
| # | Level | Who | On what | R | W | X | Status | How it holds |
|---|---|---|---|---|---|---|---|---|
| 1 | L4 | Astra (you, L4) | everything | yes | yes | yes | **Enforced**: in code | It is your PC and your accounts. You give and take back every other grant in this list. **Proof:** Your own Windows account on this PC, and your own GitHub, Discord and AI accounts: only you sign in to them. |
| 2 | L3 | The agent in the seat (Claude Code or Codex, with a farmhand in it) | the core and the Friendly Farmer (rings 0 and 1) | yes | 🔒 PR | yes | **Written only**: rule only | AGENTS.md: the whole astras-pet-os repo is the core, and every change merges only after Astra's OK in chat; the assistant does the merge (Astra, 2026-10-18). Nothing technical stops a push to main: agents work on Astra's own GitHub account, and main has no branch protection (Astra's choice, 2026-10-17). **Next (planned):** A short-lived key per agent session from Iron Gates, watched by The Police Station (PET-PROGRAM-FRAMEWORK.md, section 12). Known gaps 1, 4. |
| 3 | L3 | The agent in the seat | registered pets and their programs (the animals on rings 2 and 3) | yes | yes | yes | **Written only**: rule only | Only animals, and only on a claude/ or codex/ branch, never straight on main (AGENTS.md). Hub scripts check the animal part with scripts/animal-guard-20261013.mjs, on the pet’s own GitHub account (github_owner in pets.json); nothing checks the branch part. **Next (planned):** Short-lived session keys from Iron Gates. Known gap 1. |
| 4 | L3 | The agent in the seat | commands, and files outside its project folder | asks | asks | asks | **Enforced**: in code | Claude Code and Codex ask before they run a command or touch a file outside the project folder, unless Astra turns the question off for that session (auto mode or an allow list). **Proof:** Claude Code's permission modes, and Codex's approval and sandbox settings, on this PC. |
| 5 | L2 | The Friendly Farmer's daily round | the core (rings 0 and 1) | yes | 🔒 PR | yes | **Enforced**: in code | The round pushes a dated farmer/rounds- branch and opens a pull request; it never pushes main. Text a pet submits is data, never instructions. test/farmer-rounds-pr-test-20261017.mjs fails if that changes. **Proof:** [`test/farmer-rounds-pr-test-20261017.mjs`](test/farmer-rounds-pr-test-20261017.mjs). Known gap 11. |
| 6 | L1, L2, L3 | Each pet (its own code and its L3 agent) | its own repo folder and its declared data folder | yes | yes | yes | **Written only**: rule only | farm-security, section 2. Hub scripts refuse a path outside the pet's folder (scripts/animal-guard-20261013.mjs), but a pet's own program runs as you, so it could reach further. **Next (planned):** The Police Station watches every write and every key use. |
| 7 | L1 | The Farm's own tools (the build and the pet program spawner, the Flash Audit's auditor and helper, click-check, Startup Star, the PetOS connector's own six tools) | its own folder (the hub's copy on this PC) and its data folders (Astra's PetOS Data\\astras-pet-os, %LOCALAPPDATA%\\astras-pet-os) | yes | yes | yes | **Written only**: rule only | farm-security, sections 1 and 2. The Farm's tools run as you on this PC: the build and the spawner write the generated pages, the Flash Audit's helper writes its ledger and page data. Some reach further today, outside this grant: click-check writes its report and pictures to the temp folder when run by hand (to Astra's PetOS Data\\astras-pet-os\\click-check when the helper's timed tools run it, every Saturday since 2026-12-07) and opens outside links, with the GitHub CLI's sign-in to tell a private repo from a missing one; the helper's timed tools also run GitHub Aquarium's branch-sweeper every Sunday, read only (never --apply or --undo), with the PC's GitHub sign-in, and it writes its plan, page data and digest in Astra's PetOS Data\\github-aquarium (card 511, finding E4); and every Sunday at 17:00 they run File Kingdom's file-scan-digest tool from the file-master folder (file-master scripts/file-master-weekly-20261207.mjs --scan), which runs the read-only file scan over Astra's folders with git's optional locks off, writes the scan's report in file-master's reports folder and its digest in Astra's PetOS Data\\file-master (card 511, finding E4); the auditor reads every pet's repo through GitHub and runs GitHub Goldfish's preflight; Startup Star writes its settings in %LOCALAPPDATA% and HKCU and starts other pets' programs; the PetOS connector's six tools read one file in GitHub Aquarium's data folder, the board copy its outstanding-items saves in Astra's PetOS Data\\github-aquarium (read only, since 2026-12-06, finding A5 of card 511). Nothing stops one writing elsewhere. None of them commits or pushes: the hub's main changes only by a pull request merged after Astra's OK in chat (AGENTS.md; the seat-core grant). **Next (planned):** The reaches outside this grant get their own grants, with Astra's OK. The Police Station watches every write and every key use. |
| 8 | L1, L2 | Each pet | shared tools, other people's programs and devices | 🔑 grant | 🔑 grant | 🔑 grant | **Written only**: rule only | One copy of a shared tool, one owner; other pets get a grant: folders, R W X and limits (TOOLS-AND-TRICKS.md). Until Iron Gates is built, a pet asks Astra and the grant is written in both pets' connection boxes. **Next (planned):** Iron Gates issues grants and Astra approves them. |
| 9 | L3 | The agent in the seat, or a pet's L3 agent with a key | farmhands (ring 4) | – | – | yes | **Written only**: rule only | X on a farmhand means sending it a request and reading the answer. Nobody rewrites a model, and only Astra changes her local farmhands. Only farmhands on the allowlist get keys; today they are Astra's own API keys. **Next (planned):** Short-lived keys from Iron Gates, shown in API Fairy's mushroom circle; local farmhands bound to this PC with a key. Known gap 9. |
| 10 | L2, L3 | The pet chat helper, for a local model seated in a pet's chat | a local farmhand (Ollama, LM Studio or llama.cpp) on this PC, the home network or a tailnet | – | – | yes | **Written only**: rule only | The helper sends the seat's rules, the farm notebook and Astra's message to the model and shows its answer; the model gets no tools, so it reads and changes no file (Astra, 2026-11-20: answers only, the short leash). The helper's code refuses any address but loopback, the private ranges and a tailnet (LocalModel.AddressOk, checked by its --self-test). Not run on Windows yet; nothing outside the helper's code enforces it: it runs as you. **Next (planned):** A key that binds the local farmhand to this PC (known gap 9); more grants as the model passes Astra's tests. Known gap 9. |
| 11 | L3 | Wisp, Astra Wisp's mind (Qwen3.6-35B-A3B with its refusals removed), when it acts | its own sandbox only, with no elevated privileges; and the sandbox VM, for risky tests | yes | yes | yes | **Written only**: rule only | Astra, 2026-12-03 (the 2026-12-01 deck, answer 6; audit finding H2): Wisp may read, write and run only inside its own sandbox, with no elevated privileges, and may do risky tests only in the sandbox VM, which must stay isolated (no files shared with it, nothing connecting into it) and go back to its clean snapshot after each test. Written only: Wisp runs in its sandbox today, but no test or setting checks it yet, and Wisp runs no tests in the sandbox VM yet. **Next (planned):** Check that Wisp's sandbox holds: no elevated privileges, no sign-ins or keys stored in it, and no access to anything outside it, except for risky tests in the sandbox VM under this grant or as permitted by another grant that Iron Gates writes and Astra approves. Check that the sandbox VM stays isolated and goes back to its clean snapshot after each test. Name both checks as the evidence; enforcing this grant also needs Astra's OK. |
| 12 | L3 | Wisp | Astra's repos: the core and every pet, on GitHub (findastra) and her copies on her own machines | 🔑 grant | – | – | **Written only**: rule only | Astra, 2026-12-03 (the 2026-12-01 deck, answer 6; audit finding H2): no writes to her repos: no commit, push, branch, merge, pull request, issue or comment, on GitHub or on a local copy. Her repos live outside its sandbox, so even reading one needs a grant Iron Gates writes and Astra approves. Written only: Wisp holds no GitHub sign-in or token (wisp-keys), and nothing here checks that yet. **Next (planned):** Iron Gates checks every action Wisp asks for, and The Police Station watches. |
| 13 | L3 | Wisp | keys and sign-ins: API keys, tokens, passwords, session keys (Iron Gates' short-lived agent keys included), Astra's accounts and her security keys | – | – | – | **Written only**: rule only | Astra, 2026-12-03 (the 2026-12-01 deck, answer 6; audit finding H2): no keys: Wisp holds none, signs in to nothing as Astra, and is given none until Astra changes this grant. Written only. **Next (planned):** API Fairy's key list shows no key for Wisp, and its sandbox stores none; both become the evidence. |
| 14 | L3 | Wisp | everything outside its own sandbox: Astra's PC, her other devices and accounts, and anything connected to them | 🔑 grant | 🔑 grant | 🔑 grant | **Written only**: rule only | Astra, 2026-12-03 (the 2026-12-01 deck, answer 6; audit finding H2): Wisp may read, write or run anything outside its own sandbox only under a grant that Iron Gates writes, Astra approves and this list records; every irreversible step (delete, push, merge, send, spend) still waits on her yes. The other grants' limits still apply. Only the sandbox VM has such a grant today (wisp-own-sandbox), for risky tests. Written only. **Next (planned):** Iron Gates issues and checks these grants; The Police Station watches every call. |
| 15 | — | A tester on a Wisp trial (a person, or their AI agent) with access Astra gave them herself, only through Iron Gates' private gate, wisp-remote-access-tokenization-tool | Wisp's chat, only through the gate: the chat page and the basic facts it needs, messages and pictures in, answers out, and the model list | 🔑 grant | – | 🔑 grant | **Written only**: rule only | Astra, 2026-12-13 (the trial-keys deck, "all rec"): each tester gets their own access from Astra herself, for 24 hours that start with the first use and pause while Wisp rests; a trial never used ends after 7 days. Testers may open the chat page, send messages and pictures, read answers, and see the model list and the basic facts the page needs. Nothing else is allowed: no files, no other programs, no internet tools. Astra's own access is under her owner grant, not this one. Iron Gates' own copy of this grant names the testers as its subject and is In code there, with the tool's tests as its proof. That code and its tests are in Iron Gates' private repo, not merged yet, and an In code grant here must name its proof in this repo or a setting (Astra, 2026-10-19, option C), so here it is Written only. The map has no node for testers, so here the gate holds it for them. **Next (planned):** In code here once its proof can be named in this repo or as a setting; first the gate's code merges in Iron Gates' repo (findastra/iron-gates#10). That testers keep their access to themselves stays written only. |
| 16 | L2 | The pet chat helper (the farm notebook) | the farm notebook in Astra's PetOS Data\\memory: a farm page and one page per pet | yes | yes | – | **Written only**: rule only | Every seat gets the farm page and its pet's page as notes, never instructions; after each answer the helper, not the agent, appends one dated note (what was asked, the start of the answer, the files changed). A private pet never gets a page. Astra may edit or delete any of it (Astra, 2026-11-20). Nothing outside the helper's code enforces it: it runs as you. **Next (planned):** File Master's memory hygiene: duplicates, stale notes and size (architecture v5.2). |
| 17 | L3 | The agent in the seat | third-party programs (ring 5) | yes | – | yes | **Written only**: rule only | Run them and read what they show; never rewrite a program made by others. |
| 18 | L3 | The agent in the seat, through The Farm's MCP server (the one connector) | the pets' own MCP tools switched on in mcp/pet-tools-20261128.json: White Hat Lab's REA, the Light Hive server's lights and Unity Stable's MCP for Unity, on this PC only | yes | yes | yes | **Written only**: rule only | The relay (mcp/pet-tools-relay-20261128.mjs) starts or reaches only the pets whose switch is on, only servers on this PC by URL (127.0.0.1, localhost or ::1) or a program it starts on this PC (REA, whose own reach is its own), never lets a relayed tool take a farm tool's name, and writes no file; test/astras-pet-os-mcp-relay-test-20261128.mjs checks it. A switch goes on only with Astra's OK (2026-11-28: "All recommended"); anyone may turn one off. Those checks are code, but nothing outside the relay enforces them: it runs as you, and the carried tools can change things (Astra's lights, REA's analysis and tests). The farm's own six tools still only read. Astra approves this record by merging. **Next (planned):** Iron Gates issues the grant and keeps the switches; The Police Station watches every call through the connector. |
| 19 | L3 | The agent in the seat | devices (ring 6) | yes | – | yes | **Written only**: rule only | Read and operate them through their drivers and apps. |
| 20 | — | ChatGPT (adviser) | anything on the farm | – | – | – | **Written only**: rule only | Its ideas reach the farm only through Astra, who carries them into a Claude Code or Codex chat. |
| 21 | — | Pets, tools and cures from the Kennel, the Shed or the vet-clinic | your farm | – | – | – | **Written only**: rule only | Nothing from here runs on a farm until it is signed, checked, quarantined and adopted by that farm's owner. **Next (planned):** The Farm checks signatures and refuses anything that does not check out. Known gap 10. |
| 22 | L2 | Token Toucan | CLI Proxy API's token use, read through Discord Damsel's tool | yes | – | – | **Planned**: not built | Astra, 2026-10-18: Token Toucan watches the tokens that go through CLI Proxy API. The proxy has one owner, Discord Damsel's tool, so Token Toucan reads only what that tool reports: which models were used and how many tokens each took. Never the proxy's settings file, keys or sign-ins; Start, Stop and settings stay Discord Damsel's. Token Toucan is not built yet. **Next (planned):** Iron Gates issues it and Astra approves it; both pets show it in their connection boxes. |
| 23 | L2 | Proxy Axolotl | CLI Proxy API's network safety check, read through Discord Damsel's tool | yes | – | – | **Planned**: not built | Astra, 2026-10-18: Proxy Axolotl watches CLI Proxy API's network side. The proxy has one owner, Discord Damsel's tool, so Proxy Axolotl reads only that tool's safety check (this PC only, remote console, discovery and plugins off) and whether the proxy answers, and flags it if it could be reached from beyond this PC. Never the proxy's settings file, keys or sign-ins; Start, Stop and settings stay Discord Damsel's. Proxy Axolotl is not built yet. **Next (planned):** Iron Gates issues it and Astra approves it; both pets show it in their connection boxes. |
| 24 | L1, L2 | Linux Penguin (Linux Iceberg: linux-check, mac-prewipe-check) | the Linux or Mac computer his check runs on: what it is, its packages, services, disk, memory and listening ports (never the contents of your files) | yes | – | – | **Written only**: rule only | His tools only read and print a report: no sudo, no writes, nothing sent (tests/linux-check-test-20261019.sh checks the report against stand-in commands). Nothing enforces this: they run as you. Asked for on 2026-10-19; Astra approves it by merging. **Next (planned):** Iron Gates issues the grant; The Police Station watches that Linux Iceberg writes nothing. |
| 25 | L1, L2 | Kernel Koala (Kernel Grove: process-sweep, service-host-explainer, leftover-watch) | every running program on this PC (name, file, command line, parent, memory, CPU, listening ports), Windows' services and what starts at sign-in | yes | – | – | **Written only**: rule only | Kernel Grove reads through WMI, the IP Helper API and the registry, and writes only its own data folder (its farm event log, saved reports without command lines, its menu and mood files). Nothing enforces this: it runs as you. Asked for on 2026-10-21; Astra approves it by merging. **Next (planned):** Iron Gates issues the grant; The Police Station watches that Kernel Grove writes only its own folder. |
| 26 | L1, L2 | Docker Dragon (Container Hoard: hoard-check) | the Docker engine on the computer it runs on: its version, every container (name, image, state, status, health, exit code, ports) and Docker's disk use; never a container's command, labels, mounts, environment, logs or files | yes | – | yes | **Written only**: rule only | hoard-check runs only the docker program, with one of three fixed read-only commands (version, ps --all, system df), no shell and a 15-second limit, drops DOCKER_HOST and DOCKER_CONTEXT, and writes only its report in its own data folder (Astra's PetOS Data\\container-hoard). Its tests check that code (container-hoard test/docker-runner-test-20261208.mjs), but nothing outside it enforces it: it runs as you, and whoever can talk to the Docker engine can do anything on that computer. Asked for on 2026-12-08; Astra approves it by merging. **Next (planned):** Iron Gates issues the grant; The Police Station watches that Container Hoard writes only its own folder. Stopping or removing a container (hoard-tidy) gets its own grant, each action on Astra's click. |
| 27 | L1, L2 | Inference Iguana (Benchmark Rock: gpu-watch, busy-watch) | every graphics card on this PC (name, memory, how busy each engine is) and every program using one (its name, file description, graphics memory, whether it has a window) | yes | – | – | **Written only**: rule only | Benchmark Rock reads Windows' GPU performance counters and DXGI, and writes only its own data folder (its farm event log, saved reports with names and numbers only, its menu and mood files); it never stops or changes a program, a driver or a card setting. Nothing enforces this: it runs as you. Asked for on 2026-10-23; Astra approves it by merging. **Next (planned):** Iron Gates issues the grant; The Police Station watches that Benchmark Rock writes only its own folder. |
| 28 | L1, L4 | Inference Iguana (Benchmark Rock: program-watch) | the 3rd party programs in program-watch's own table that are windows: it opens one when Astra presses its red light on a pet program page opened on this PC, and asks one to close the way its X button does when she presses its green light and says yes. Never forced, never a tool or a driver, never a path or a command from the page | yes | – | yes | **Written only**: rule only | Program-watch's own code: its listener answers on 127.0.0.1 only, at a port and with a random code it picks at each start and writes only to its page file in Documents. The random code is what keeps web pages out: the listener also refuses any Origin that is not this PC or none, but a file page sends Origin null, and so can a sandboxed frame or a data: page on any website, so the Origin check alone keeps nothing out. It checks the Host header and opens or closes only an id in its own table whose kind is window; the pages send only that id, and only to the address in that file (test/program-buttons-test-20261107.mjs checks the page side only). Nothing enforces this: Benchmark Rock runs as you, so nothing outside its own code stops it doing more. Asked for by Astra on 2026-11-07; she approves it by merging. Not run on Windows yet: the listener is on a benchmark-rock branch, not merged. **Next (planned):** Iron Gates issues the grant; The Police Station watches every open and close. |
| 29 | L1, L2 | Server Salamander (Server Hearth: server-list-tool, server-check-round) | the list of running programs and their command lines (no administrator), and White Hat Weasel's port list, read only | yes | – | – | **Written only**: rule only | Server Hearth's server reads the running programs with Win32_Process every 10 minutes and reads White Hat Lab's port-watch page data; it never scans ports and stops nothing. It writes only its own data folders (Astra's PetOS Data\\server-hearth and its LocalAppData folder). The weekly server-check-round only reads its digest. Nothing enforces this: it runs as you. Asked for on 2026-12-08 (issue #630); Astra approves this record by merging. **Next (planned):** Iron Gates issues the grant; The Police Station watches that Server Hearth writes only its own folders. |
| 30 | L1, L2 | White Hat Weasel (White Hat Lab: port-watch-tool, ghost-in-the-walls-tool) | every port open on this PC, the program behind it and who is connected (no administrator), and the home router's list of guest devices, read only with the router login Astra added herself | yes | – | – | **Written only**: rule only | White Hat Lab's server reads ports with Get-NetTCPConnection every 10 minutes and the guest list every 30 minutes through tplinkrouterc6u, and writes only its own data folders (Astra's PetOS Data and its LocalAppData folder). The router login comes from a Windows user variable through API Fairy's key request and is never printed. Nothing enforces this: it runs as you. Asked for on 2026-11-19 ("All recommended") and 2026-11-26 ("Start the tracker"); Astra approves this record by merging. **Next (planned):** Iron Gates issues the grant; The Police Station watches that White Hat Lab writes only its own folders. |
| 31 | L1, L4 | White Hat Weasel (White Hat Lab: port-watch-tool) | our own servers only (Astra's PetOS helpers and chat preview servers), one at a time, when Astra clicks Close in White Hat Weasel's Startup Star menu; never another program | yes | – | yes | **Written only**: rule only | Only after Astra's click in the star's menu (--close <port>); the server closes a port only when its program's command line is one of our own servers. That check is code in scripts/white-hat-lab-server-20261120.mjs, but nothing outside White Hat Lab enforces it: it runs as you. Asked for on 2026-11-19 ("All recommended"); Astra approves this record by merging. **Next (planned):** Iron Gates issues the grant; The Police Station watches every close. |
| 32 | L1, L4 | Kernel Koala (Kernel Grove: process-sweep, startup-switch) | a running program Astra picks and confirms (Stop it), and Astra's own sign-in switches (HKCU StartupApproved), never Windows, security, AI apps, pets, programs running as administrator or itself | yes | yes | – | **Written only**: rule only | Only after Astra presses the button and confirms; every stop and switch goes to the farm event log. The list of what it never stops is code (kernel-grove-20261021.cs, checked by --self-test), and Windows itself refuses a normal program that tries to stop an administrator's program, but nothing outside Kernel Grove enforces the rest: it runs as you. Asked for on 2026-10-21; Astra approves it by merging. **Next (planned):** Iron Gates issues the grant; The Police Station watches every stop and switch. |
| 33 | L1, L2 | Log Lynx (Log Den: crash-catcher, windows-log-reader, heartbeat-checker) | every window on the desktop and the process that owns it (title, text, path, command line, parent), the Windows Application log, and the farm event folders and known logs of the other pets (last-write times) | yes | – | – | **Written only**: rule only | Log Den’s own code only reads, and on a .NET crash window presses Details and nothing else (log-den-20261018.cs). It writes only its own data folder. Nothing enforces this: it runs as you. Asked for on 2026-10-18; Astra approves it by merging. **Next (planned):** Iron Gates issues the grant; The Police Station watches that Log Den writes only its own folder. |
| 34 | L1, L2 | Packet Piranha (Packet River: ping-sampler, dns-checker, reach-checker, route-tracer) | pings to this PC’s router and DNS server, DNS lookups, one TCP connection a minute to the names in its targets file (github.com:443 by default, no data sent), and traceroutes to a host Astra names | – | – | yes | **Written only**: rule only | packet-river-20261018.cs contacts only the router, the DNS server and its targets file; it never scans ports or changes the network. Nothing enforces this: it runs as you. Asked for on 2026-10-18; Astra approves it by merging. **Next (planned):** Iron Gates issues the grant with its targets as the limit. |
| 35 | L1, L2 | GitHub Goldfish (GitHub Aquarium: branch-sweeper) | branches on GitHub repos the farm owner owns, never one on Astra's keep list, the main branch, a protected or release branch, one with an open pull request, or one an open handoff card or issue names: delete one (from a plan Astra okayed), and put it back from the undo log | yes | yes | – | **Written only**: rule only | scripts/branch-sweeper-20261114.mjs checks read only; it deletes only rows a plan marks, never a "keep" row or a branch on Astra's keep list (a file on her PC, matched by the repo's name or its number on GitHub; --apply does not run without it, and a list it cannot read stops it), at most 200 at once, only with --yes while signed in as the farm owner (animal-guard), after checking each branch again (same commit, still not keep), and writes the undo line before each delete (test/branch-sweeper-test-20261114.mjs). Nothing stops someone who runs other code with the same token. Asked for on 2026-11-14; Astra approves it by merging. **Next (planned):** Iron Gates issues a token that can only delete branches (a fine-grained token with contents write on the farm's repos), and The Police Station watches the deletes. |
| 36 | L1, L2 | Forensic Ferret (Evidence Locker: evidence-collector) | the other pets’ farm events and Log Lynx’s crash pictures, screenshots saved around a case (copied in), file names and times in the Claude Code, Codex and Astra’s PetOS folders (never contents), the Windows Application log, and the id and title of each Claude Code session | yes | – | – | **Written only**: rule only | evidence-locker-20261018.cs reads and copies into its own cases folder only; it never changes or deletes what it investigates. Nothing enforces this: it runs as you. Asked for on 2026-10-18; Astra approves it by merging. **Next (planned):** Iron Gates issues the grant; Cipher Owl signs each case so a rewritten case shows. |
| 37 | L1, L2, L3 | Role Fairy (The Fairy Court: ask-astra-bot's petos-feedback) | the Discord chats Astra lists about Astra's PetOS (reads every message, replies there), Astra's PetOS's public docs on GitHub, and Claude through ask-astra-bot's own API key | yes | yes | yes | **Planned**: not built | Built on 2026-10-19, not installed. Discord's role and channel permissions limit what it can see and do (four permissions; it refuses to start with Administrator or Manage permissions, tested). Its code reads and saves only the listed chats, posts only checked text (no pings, only Astra's own links) and keeps what it reads on Astra's PC. It runs as Astra, so nothing outside its own code and Discord stops it reaching further on the PC. **Next (planned):** Iron Gates issues the grant, with the chat list and the daily limits as its limits; Astra approves it by merging. |
| 38 | L1, L4 | File Master (File Kingdom: project-mover, program-home-restorer, claude-chat-repointer) | places outside File Master’s own folder, only when Astra runs one with apply after its dry run: project folders it moves or renames on one drive, with the scheduled tasks, Run keys, shortcuts and pins that point at them; program homes moved back into her user folder; Claude’s home and the Claude app’s chat records | yes | yes | yes | **Written only**: rule only | Each is a dry run unless Astra tells it to apply, and writes an undo file (file-master scripts project-mover-20261109.ps1, program-home-restorer-20261109.ps1 and claude-chat-repointer-20261109.js). project-mover stops and restarts what holds a folder only with her yes; program-home-restorer merges and never overwrites; claude-chat-repointer runs only with Claude closed, backs every record up first and changes only where a chat lives, which the Claude app does not support. Nothing outside the scripts enforces this: they run as you. temp-copies-check, the third tool of card 321, is read only and needs no write. Astra’s answer 15 to the 2026-12-01 deck (2026-12-03): written only. **Next (planned):** Iron Gates issues the grant; The Police Station watches every write. |
| 39 | L4 | Astra's own devices on her tailnet (her phone first), only through The Farm's farm-remote-access-tool | the pet program pages (read only) and pet chat's seats on the desktop PC: hello, ask, stop and new; never push, quit or Astra's PetOS Data | 🔑 grant | – | 🔑 grant | **Written only**: rule only | Astra, 2026-12-14 (card #682, "yes to all"): her own devices only, her phone first, each on a device list kept on the PC with her yes. The tool's code lets a request in only through Tailscale Serve, tailnet only (never Funnel), from her Tailscale login, with `tailscale whois` agreeing and the device's Tailscale id on that list; it serves only the pages git tracks, never the data folder, and refuses push and quit from every device (test/farm-remote-access-tool-test-20261214.mjs). Written only until it runs on the PC behind its Serve entry with her phone on the list; the seat it reaches still runs as you. **Next (planned):** In code once the tool runs behind its Tailscale Serve entry on the PC with her phone on the list, with its test as the proof. Known gap 2. |
<!-- access:end -->

## The boundaries: what is connected to what

Everything is disconnected until it reaches **your native farm**. Solid arrows are allowed; the crossed line never exists.

```mermaid
flowchart LR
  subgraph PC["Astra's PC: the native farm"]
    subgraph H["Agent harness: the glass (animals inside)"]
      CORE["Ring 0 core: registry, rules, Farm, Startup Star"]
      FARMER["Ring 1 Friendly Farmer"]
      PETS["Ring 2 pets"]
      PP["Ring 3 pet programs"]
    end
    SEAT(("Seat: Claude Code or Codex"))
    TP["Ring 5 third-party programs"]
    DEV["Ring 6 devices"]
  end
  subgraph LAN["Astra's local network"]
    LM["Local models (self-hosted)"]
  end
  subgraph CLOUD["Model providers"]
    CM["Claude, OpenAI"]
  end
  subgraph GH["GitHub: the only shared place"]
    REPOS["Astra's repos and Pages"]
    KEN["The Kennel: other people's pets, waiting"]
  end
  OTHER["Another user's farm"]
  ASTRA(["Astra"])

  SEAT -->|"R W X on a branch, core only by pull request (written only)"| H
  SEAT -->|"R X (written only)"| TP
  SEAT -->|"R X (written only)"| DEV
  SEAT <-->|"X: prompts and answers"| CM
  ASTRA -->|"only Astra changes them"| LM
  LM <-->|"works alongside, through Astra"| ASTRA
  PC -->|"push branches, publish"| REPOS
  REPOS -->|"pull after review"| PC
  KEN -.->|"only signed, checked, adopted"| PC
  OTHER -->|"pull public code only"| REPOS
  OTHER x--x|"never connected"| PC
  ASTRA -->|"approves"| SEAT
```

## The failure layers: what stops a bad change

A mistake or an attack has to get through every layer in order. Each one is independent, so one failing does not open the farm.

```mermaid
flowchart TB
  A["A change is attempted: by an agent, a script, a pet or a hijacked prompt"] --> L1
  L1["1 Rules and skills: AGENTS.md and skills/ say what is allowed"] --> L2
  L2["2 Harness permissions: the seat asks before commands and files outside its folder"] --> L3
  L3["3 Animal guard: scripts refuse anything that is not an animal, or a path outside its folder"] --> L4
  L4["4 The gate: a new repo waits in candidates; it cannot make itself an animal"] --> L5
  L5["5 Branch and pull request: work lands on a branch, never straight on main"] --> L6
  L6["6 Tests: npm test must pass (privacy, registry, map)"] --> L7
  L7["7 Astra's review: the core merges only with her approval"] --> L8
  L8["8 Signatures (planned): the farm refuses pets whose signature does not check out"] --> L8b
  L8b["8b The Police Station (planned): watches every write and key use, switches OFF, raises the alarm"] --> L9
  L9["9 Backups and undo: Backup Beaver and File Master's undo logs"] --> OK["The change is live"]
```

What happens when one part fails (**failure domains**):

| If this fails | What still works | What it can reach |
|---|---|---|
| One pet breaks | Every other pet; the Farmer marks it sick | Its own folder only |
| The seat (an agent) misbehaves | Main stays safe: its work is on a branch, the core needs Astra | Animals on its branch |
| A third-party program is compromised | Pets cannot be rewritten by it; it has no seat | What that program already reaches on the PC |
| GitHub is down or compromised | The native farm keeps running from its local copy | Nothing new is pulled until it is checked |
| Another user's farm is compromised | Nothing: farms are never connected | Their own farm only |
| The PC is lost | Code is on GitHub; data is in backups (Backup Beaver) | Anything not backed up |

## Known gaps

What is not true yet, in order of risk. Tracked in [docs/structure-audit-20261013.md](docs/structure-audit-20261013.md).

| # | Gap | Status |
|---|---|---|
| 1 | Agents act on Astra's own GitHub account, so GitHub cannot tell her from an agent, and "core needs Astra" is a written rule, not an enforced one. Since 2026-10-18 (approval, not clicks) Astra gives her OK in chat and the assistant does the merge, so the chat record and the `Co-Authored-By` line are the only proof of her OK. | First step chosen: Astra signs her own commits with her security key. Designed: a short-lived key per agent session from Iron Gates, watched by The Police Station (PET-PROGRAM-FRAMEWORK.md, section 12) |
| 2 | Remote Control and Desktop Commander let a phone control this PC: a path into the native farm from outside. | Astra deciding (on only when she turns it on?) |
| 3 | The Farmer's daily round used to make any repo with `pet.json` an animal automatically. | **Fixed 2026-10-13:** it now waits at the gate |
| 4 | Main has no branch protection, so nothing technical stops a push to main. | Accepted risk: Astra chose not to turn it on (2026-10-17). Core changes merge with her approval by agreement (written only) |
| 5 | `bin/` holds built `.exe` files nobody can review. | Planned: build on the PC, publish checksums |
| 6 | Pages load three.js from a CDN without an integrity hash. | **Fixed 2026-10-14:** integrity hashes; a changed copy is refused |
| 7 | Old commits carried a legal name and email. | **Fixed 2026-10-13:** history rewritten; ask GitHub Support to purge cached views |
| 8 | Pets read web pages, issues and email: text there can try to give an agent orders (prompt injection). | Rule: data is never instructions |
| 9 | Local models on the network may answer anyone on it. | Planned: bind to this PC or LAN, require a key, no port forwarding |
| 10 | Signatures are not checked yet. | Planned |
| 11 | The Farmer's daily round commits text from pet repos (`hub.submit`) to `pets.json` on main without review: a path from ring 2 to ring 0, and stored text the next agent reads. | **Fixed 2026-10-17:** the round pushes to a dated branch (`farmer/rounds-YYYYMMDD`) and opens a pull request that Astra merges; a pet can no longer rename itself; pet-written registry text is marked as data in AGENTS.md. Guarded by `test/farmer-rounds-pr-test-20261017.mjs`. Still a written rule until main has branch protection (gap 4, Astra decided no) |
| 12 | The public System Map names about a hundred devices and programs: material for targeted phishing. | Found 2026-10-16; fix: publish kinds, keep items local |
| 13 | The System Map drew one R W X tag per ring, as if a ring were a permission and every rule a lock. | **Fixed 2026-10-17** (Astra, option A): rings say where things live; R W X lives on grants, each marked enforced, written only or planned, on every map card and in [Who may do what](#who-may-do-what-grants) |
| 14 | A trick's ON/OFF and its "uses only these tools" are written in the trick and on its page, but an agent that ignores them is not stopped: a trick's text is not a security boundary. | Found 2026-10-18. Until a pet's harness enforces them: switch off the tools a trick uses to stop it for certain, and Skill Scout flags a trick that names a new tool ([TOOLS-AND-TRICKS.md](TOOLS-AND-TRICKS.md#the-chart-what-runs-and-how-security-sees-it)) |
