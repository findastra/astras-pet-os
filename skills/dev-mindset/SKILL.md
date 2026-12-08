---
name: dev-mindset
description: Keep Astra's PetOS in a software-engineering mindset. Whenever something Astra describes or builds already has a standard name, practice or ready-made tool, say so at that moment (in chat, bold italics), label it on the pages, and warn plainly when a term she uses is a blatant programming nomenclature or structure error. Keep the glossary below in sync. Use in every conversation about Astra's PetOS design, naming, docs or code.
---

# Dev mindset (Astra, 2026-10-13)

Astra wants other software developers to read her build without frustration. She asked:
**warn me when I make a blatant programming nomenclature or structure error.**

## Name it, don't reinvent it (Astra, 2026-12-08)

Astra: "as I'm programming and I need things, they already exist, and I don't want to reinvent the wheel. So whenever
there's something that exists already as a term, you should tell me, and you should also label that on any of the
programs anywhere." And: "If it's a term that's real, I want it bolded and italicized."

- **Every time, not only on errors.** When an idea, feature or structure she describes already exists under a real
  name (a term, a pattern, a protocol, a standard, or a ready-made library or tool), say so in the same reply, before
  building: `Standard term: ***<term>***: <one plain line on what it means>.` If a ready-made tool or library already
  does it, name that too, so she can choose to use it instead of building it.
- **In chat, a real term is written in bold italics:** `***per-device channel***`. Only real, standard terms get that
  style; Astra's PetOS's own words (Farm, pet, trick) do not. Not sure a term is the standard one? Say so, and do not
  style it.
- **On the pages and programs, label it.** Wherever an Astra's PetOS word names something that has a standard term,
  the page shows the standard term next to it, on a small line below or in brackets, the way the System Map's ring key
  already does (`changes/system-map-developer-switch-20261117.md`). In Markdown docs, write it in bold italics the
  first time it appears. New pages get the labels when they are built; older pages get them when they are next
  changed.
- **Glossary:** add the pair to the table below when Astra decides her word, so every chat finds it.

## How to warn
- One short line per error, at the moment it happens: `⚠️ Naming: <her word> means <x> to developers; the standard term is <y>.`
- Blatant only: words that mean something else (or the opposite) to developers. Not style nitpicks.
- Recommend one fix, then carry on with her decision. When she decides, add it to the glossary below.
- If a standard practice exists for what she is designing, name it, so she can look it up
  (for example: "this is a package manager", "this is a trust boundary").

## Glossary: Astra's PetOS words and the standard terms
| Astra's PetOS | Standard software term | Notes |
|---|---|---|
| L1, L2, L3, L4 | Intelligence levels: L1 third-party programs, native programs and tools you create; L2 the pet program (dashboard) and the native tricks you create; L3 the pet program's agentic harness plus your AI model; L4 the verified human (Astra, 2026-10-16) | L4 is the verified human who owns the entire secure ecosystem and approves everything that matters. Decided 2026-10-13, L1 and L2 redrawn 2026-10-14. |
| Maker agent / checker agent | Maker-checker rule (four-eyes, two-person rule) | Was "offensive / defensive agent"; in security "offensive" means attacking. Decided 2026-10-13. |
| Versions with `v` | Version tags (`v1.0`) | `pet-program-3-v1.0-icon-2-v1.0`: a name keeps its number, a version never hides inside it. Decided 2026-10-13. |
| Tool box | Card or panel with a title (HTML `fieldset` with a `legend`) | Border with the versioned label on top, everything about the tool inside. |
| Pet program page as a control panel | Dashboard / admin console; a feature that outgrows it becomes its own web app that the dashboard links to and reports on | Astra, 2026-10-19: pet programs are control panels, and they manage websites when things get too big for a panel. PET-PROGRAM-FRAMEWORK.md, section 3. Decided 2026-10-19. |
| Tool panel (`<pet>-L1-tool-panel`) | Panel: a collapsible section of a dashboard page (HTML `details` with a `summary`) | Was "module", then "panel"; to developers a module is a file of code (an `.mjs` file is one). Developers read "tool panel" as a panel that holds tools: on these pages only L1 holds tools (warned 2026-10-19). Astra chose it for every panel. Decided 2026-10-19. |
| Connection box | Integration panel (what flows between two services) | Its own border colour; titled with the other pet's icon name. |
| Trick | Skill (`SKILL.md`), prompt, workflow (a runtime skill) | Owned by the pet at L2, followed by the agent in the seat at L3; uses only the tools the pet has. Kept by Skill Scout. See TOOLS-AND-TRICKS.md. Decided 2026-10-14; owned at L2, followed at L3 since 2026-10-18. |
| Grant | Scope / permission grant (least privilege, capability-based access) | Folders + R W X + limits for one pet on a shared tool. Not a copy of the tool. Decided 2026-10-14. |
| The Shed | Plugin / extension registry | Third-party tools and tricks, like the Kennel for pets. |
| Agent key | Short-lived session token with an audit trail | Issued per agent session by Iron Gates; records agent, model, person, device, place. |
| Key request | Credential request (an access-request ticket for a secret; it never holds the secret) | Filed for API Fairy by any chat, pet or tool that needs a key (`skills/key-request`); the secret itself goes into a secret store (here, Windows environment variables), never into the request. Decided 2026-10-19. |
| The Police Station | Security monitoring (a SOC with intrusion detection) | Detects and contains (switches OFF); never authorizes. |
| Farmhand | AI model (LLM) that takes the seat | Not a pet. Claude, OpenAI, local models. Only allowlisted farmhands get keys. Decided 2026-10-14. |
| Trust levels for farmhands | Graduated trust, allowlisting | A local model is promoted by L4 as it passes tests. |
| Shutdown levels | Incident containment (NIST SP 800-61) | Not a "system crash": it is stopped on purpose. |
| Recovery, safe startup order | Incident recovery; ordered service startup | Watchers before workers, verify before trust, least power first. |
| The alarm | Security incident alert | Everywhere at once; past breaches marked "found, not active". |
| Pet ID | Provenance record (signatures, lineage, release history, patches, incidents); measured with SLSA levels | Microchip = signature, pedigree = lineage, stamps = installs and updates, vaccinations = patches, vet records = tickets. Decided 2026-10-14. |
| Security hats | Ethics (white, grey, black hat) plus teams (red, blue, purple) | Avoid "Red Hat" alone: it is also a Linux company. Decided 2026-10-14. |
| ON/OFF on a tool or connection | Kill switch / feature flag | Enforced by the core, not just shown on the page. |
| Sick checkbox | User-reported defect | Feeds the Farmer's `broken-tools-on-the-farm`. |
| Backlog (`<pet-program>-backlog`) | Backlog | Entries and weekly runs carry versions; the store itself never does, so it is never lost. |
| Weekly backlog run | Scheduled job | Weekly by default; more often needs L4. |
| Data survives updates | Schema version, migration, export and import | |
| Ring (the System Map's circles) | Protection ring, used as a trust zone | Where a thing lives; it grants nothing (Astra, 2026-10-17). Was "shell"; developers hear "command shell". Decided 2026-10-13. |
| R W X | rwx permissions (read, write, execute) | Not "RWE" (2026-10-13). Lives on a grant, never on a ring (Astra, 2026-10-17). |
| Enforced, written only, planned | Technical control, policy (administrative control), roadmap | Every grant carries one. Never call a written rule a lock. Decided 2026-10-17. Shown as ✓ In code, ⚠︎ Rule only, ○ Not built, after what the grant should be; an In code names its proof (evidence) (Astra, 2026-10-19, option C). |
| R W X panel (`<pet>-rwx-panel`) | Access review: designed permissions vs enforced controls, with evidence | Its own panel on every pet program page, after the four level panels (Astra, 2026-10-19, option C). |
| Pet program | Program (an app, site, world, service or script) Astra made | Umbrella term; see "app vs program". |
| Pet program icon | Mascot / character | The image files are icons; the character name is the mascot. |
| Tool | A program, page, script or utility that belongs to a pet program | Same ring and permissions as its pet program, never more. In AI, "tool" also means a function an agent can call; keep them the same thing: a pet's tools are what its connector offers. Never drawn on the System Map: listed on its pet program's card (Astra, 2026-10-19; drawn as a hammer until then). Decided 2026-10-13. |
| Third-party dependency | Library, font or service your code uses (three.js, Google Fonts, GitHub Pages) | Third-party, ring 5, drawn as a satellite like third-party programs. |
| Build output | A generated file (`system-map-20261012.html`) | Made by `npm run build`; never edited by hand. |
| Third-party program | Third-party software | Was "root program"; "root" means superuser to developers. Decided 2026-10-13. |
| Core pets | Required (base) packages: the part of an install that cannot be deselected | The pets every farm needs; the installer never lets anyone untick them (today the Friendly Farmer). Not "root pets": "root" means superuser. Decided 2026-10-18. |
| Animal / animal code | Code inside the trust boundary the seated agent may change | Everything inside the harness is an animal. See `skills/farm-security`. |
| Agentic harness (L3) / the seat | Agent harness, one instance per pet program; the seat is the active agent session | Each pet program's own harness: any farmhand can sit in it, straight through its API or inside a provider harness (Astra, 2026-10-19). Not built yet; today a pet borrows Claude Code or Codex. AGENTS.md, "How the agents work". |
| Provider harness | Agent harness made by others (Claude Code, Codex, OpenClaw) | Drawn as a ring around its farmhand. Until 2026-10-19 this row called Claude Code and Codex "the agentic harness", which mixed the two kinds up. |
| Bot (a Discord bot) | Discord bot application | Not a harness: a native program of The Fairy Court, which runs every one; its commands are tools, its answers come from the farmhand in The Fairy Court's seat. Decided 2026-10-19. |
| Bot panel | Admin panel for one bot | On The Fairy Court's page: that bot's commands, servers, permissions and health. Named by Astra, 2026-10-19 (`mommys-help-bot-panel`). |
| Friendly Farmer | Orchestrator and package manager | He hatches pets (installs dependencies) and keeps the farm lock. His farm-pets tool adds or takes away one pet (installs or uninstalls a package). |
| Program Manager / registry (`pets.json`) | Package registry | Part of the protected core. |
| Seed / pipeline / registered | Planned / in development / released | |
| Farm lock (`farm-lock-20261021.json`) | Lockfile, kept on the computer like an installed-packages database (dpkg's status file) | Exactly which pets and versions a farm runs, and where each came from. In the farm's own folder, never committed; named by Astra's file-name rule, not `farm.lock` (Astra, 2026-10-21). |
| Pet pack | Release bundle (a self-contained archive of one app with its assets and a manifest of hashes) | One pet in one zip, without the whole system; made by The Farm's pet-packs tool. Not signed yet, so it proves nothing about who made it (PROVENANCE.md). Decided 2026-10-20. |
| `needs` (in pets.json) | Dependencies: a package manifest's dependency list (required and optional), with the platform it runs on | One place for what each pet needs; the Friendly Farmer, the package manager, reads it for pet packs and the farm lock. Decided 2026-10-20. |
| Startup Star (desktop host) | Launcher / process supervisor | A native program of The Farm, not a pet: no face (Astra, 2026-10-19; a tool of The Farm before). |
| click-check | Link checker and UI smoke test (a click-through test in a headless browser) | A native tool of The Farm (Astra, 2026-10-19). "Goes nowhere" is a dead control (no handler), "dead end" a broken link (404), "moves when pressed" a layout shift (CLS). It reports; fixing stays a pull request. |
| Astra's PetOS | Platform (runs on Windows and Linux hosts) | It is not an operating system. "PetOS" is a brand name; docs say "platform". One farm can span several hosts (Astra, 2026-11-27). |
| A farm | One user's Astra's PetOS across all of their devices (a tenant with several hosts, like a cluster) | Each pet exists once in it, however many devices it spans: never one farm per device (Astra, 2026-11-27; was "one user's install"). Farms of different users never connect to each other. |
| Host | A device that has joined the farm (a node), such as a desktop PC or a home server | Astra (L4) approves every device that joins. Listed in `pets.json` `hosts`, each by its System Map Device node (kind only, known gap 12); today only `windows-pc`. Each computer names its own device in `farm-host-20261128.json` in the farm's folder, never committed (2026-11-28). Not the Friendly Farmer's `role: "host"` in `pets.json`: to developers a host is a machine, so renaming that role (to `orchestrator`) is proposed in card 451, not decided. Decided 2026-11-27. |
| Host agent | Node agent (like Kubernetes's kubelet): runs what is placed on its host and reports back | One per host, never a second Friendly Farmer or a second farm. On Windows today it is Startup Star, which also draws the desktop pets; a Linux host needs its own (not built). Decided 2026-11-27. |
| Placement | Scheduling (placement): which host runs a pet's server | Exactly one host at a time, held by a lease so a reboot or reconnect never starts a second copy (ASTRAS_PET_OS.md, section 5.3). Recorded as `host` next to each `server` in `pets.json` (2026-11-27). Startup Star starts only what is placed on its own device since 2026-11-28 (card 451, step 2); no lease yet. Decided 2026-11-27. |
| Helper (`helpers` in `pets.json`) | A background service the host agent starts that is not a pet's server (Live Sync, the pet chat helper, the Discord presences) | Each is placed like a server: on one host, or on `every-device`, like a Kubernetes DaemonSet (one copy per node, about that node only). The Farm's page shows them in its where-it-runs box. Decided 2026-11-30. |
| Probe | Monitoring agent (a read-only collector on another host) | A tool of the pet that needs to see that device, not a copy of the pet: no face, mood or memory. Server Salamander's stats agent (server-hearth#6) is one. Decided 2026-11-27. |
| Duplicate pet | Two running copies of one service, each with its own state (split brain) | What one farm with placement prevents. A pet's only second piece on another host is a stateless probe (Astra, 2026-11-27: "We dont want duplicate pets"). |
| Local session vs public site (Am I a Ghost? vs Ghost Protocol) | Local / staging environment vs production | Same code, two environments. |
| Ear tag | Signature (signed commits and releases) | Removing it is detected; it cannot be prevented. |
| Sick cow from another farm | Untrusted dependency (supply-chain risk) | Never installed without a trusted signature and Astra's approval. |
| Gatekeeper Goddess (Iron Gates) | Policy engine / permission broker | Grants scopes; never approves her own. |
| Pet connector / plugin | MCP server (Model Context Protocol) | How a pet program exposes tools to a harness, with declared permissions. |
| Home (cyberhome) | The pet program: its dashboard and runtime | One per pet. Listed first under the pet. Decided 2026-10-16. |
| Tool | Program or script the pet program owns (deterministic code) | Runs without AI. ON/OFF, sick light, version. Can be bound to three clicks or more (Clicker Training); one click (the reminder) and two clicks (open or close the pet program) are the same for every pet (Astra, 2026-10-18). Decided 2026-10-16. |
| Trick | Skill (`SKILL.md`), prompt or workflow | What the seated AI knows how to do; uses only that pet's tools. If an AI has to follow it, it is a trick (or a harness skill). Decided 2026-10-16. |
| Harness skill | Development skill (`SKILL.md` installed in Claude Code or Codex) | Belongs to the seat, not a pet; helps an AI work on a pet. Shown on the pet's L3 tool panel. Not a security boundary, like every skill. Decided 2026-10-18. |
| Your Programs | Applications or sites you built that a pet looks after (worlds, websites) | Not tools: the pet manages them; they are not part of it. Decided 2026-10-16. |
| Native program, native tool, native trick | First-party application; first-party module or script; first-party agent skill (vs. third-party) | Native = Astra made it. A native program is opened or run on its own and is the only one of the three drawn on the System Map; tools and tricks are listed on their pet program's card. All three are in the registry table in TOOLS-AND-TRICKS.md. Decided 2026-10-19. Who does the work decides the kind (2026-10-24): a person opens it, a program; code runs it, a tool; an AI reads steps and decides, a trick; a script with steps is both. |
| Commons | Shared registry / issue tracker (the Kennel, the Shed, the vet-clinic) | Hold other people's submissions, not our code. Decided 2026-10-16. |
| Third-party programs | Third-party software | Made by others; a pet runs them (R X). |
| Farm event log | Structured event log (JSON Lines) with a versioned schema | One record per line, per pet program, on the PC; owned by Log Den (`farm-event-v1`). Not a "message bus": nothing is sent, records are read. Decided 2026-10-18. |
| Chain of custody (Evidence Locker) | Chain of custody; a hash chain (tamper-evident log) | Shows that evidence changed; it does not prevent it. Signing (Cipher Owl) is what makes a rewrite of a whole case show. Decided 2026-10-18. |
| Markdown pet | Agent definition file (a portable system prompt in Markdown) | One pet as one `.md` file: what it does, where it opens, and the rules an AI follows as it. For computers that cannot install. Not a security boundary: its rules hold only while the AI follows them. Decided 2026-10-19. |

## App vs program
- A **program** is any code a computer runs: apps, services, drivers, scripts, libraries.
- An **app** (application) is a program made for a person to use, with a screen or controls.
- Every app is a program; not every program is an app (Voicemeeter's audio driver is a program, not an app).
  So the map says "program", and "app" only for things with a user interface.
