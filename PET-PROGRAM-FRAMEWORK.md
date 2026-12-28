# Pet Program Framework

The standard every pet program follows: what its page shows, how its tools, data, versions, backlog and agents
work, and how security patches reach every farm. Written from Astra's instructions of 2026-10-13 by Claude Opus 5.5;
the page layout redrawn from her sketch of 2026-10-18 by Claude Opus 5.5 (`claude-opus-5-5`), 2026-10-18.
**Every new pet program is built to this, and every existing one is brought up to it.**

> 🐾 Everything inside the harness is an animal. Agents can only control animals. L4 approves everything that matters.

Use the [official language standard](docs/language-stack-20261222.md) when choosing a pet's runtime. Python is a first-class option for analysis and AI. Keep working code and document new dependencies.

## 1. Words (developer language, no marketing)

| Word | Meaning |
|---|---|
| **L1** Programs | The third-party programs it runs, plus the programs and tools it creates. |
| **L2** Pet program | The pet's dashboard and its runtime: it runs by itself (schedule, checks, inbox, saved state). |
| **L3** Agentic harness | An AI model sits in the pet program's harness, becomes its agent, and does its tasks with its tools and tricks. |
| **L4** Verified human | The verified human who owns the entire secure ecosystem (on Astra's farm: Astra). Every security change, every permission and every exception to a default is approved by L4. On another user's farm, that user is L4. |
| Pet program icon | The character (Friendly Farmer). |
| Pet program | The one main program a pet stands for (The Farm). |
| Native program | A program, site, world or app Astra made that is opened or run on its own (Startup Star, Ghost Protocol). The only thing a pet program owns that the System Map draws (Astra, 2026-10-19). |
| Control panel | What a pet program page is (Astra, 2026-10-19): it shows how the pet's things are and gives you the switches. Anything too big for a tool panel becomes its own website, a native program the pet program manages (section 3). Developers say dashboard or admin console. |
| Tool | Code a pet program owns and runs with no AI: a script, page section, editor tool or plugin. Same ring and permissions as its pet program, never more. Listed on its pet program's card, never drawn on the System Map (Astra, 2026-10-19). |
| Trick | Written steps the pet's seated AI follows with its tools (a `SKILL.md`). Listed on its pet program's card, never drawn. Every native program, tool and trick is in the registry table in [TOOLS-AND-TRICKS.md](TOOLS-AND-TRICKS.md). |
| Which kind | Who does the work decides it (Astra, 2026-10-24): a person opens it, a native program (L1); code runs it with no AI deciding, a native tool (L1); an AI reads written steps and makes choices, a native trick (L2). A script with written steps is both. L3 shows only L3 talking with L4 about the pet program; L4 holds your records, the Pet ID included. |
| Tool box | How a tool appears on a page: a bordered box with its versioned label on the top border and everything about the tool inside. |
| Tool panel | A bordered, collapsible group on a pet program page, its label set into the top border (`unity-unicorn-L1-tool-panel`). Tool panels hold the tool, connection and notes boxes. Called a **module**, then a **panel**, until 2026-10-19: to developers a module is a file of code (Astra, 2026-10-19: "I do want all of it to say tool panel instead of just panel"). |
| Connection box | How a link to another pet appears: a box with a border of its own colour (never the tool box colour), titled with just the other pet's **pet program icon** name, as if the two are talking. Inside: what flows each way. |
| Third-party | Programs, libraries and services made by others. |
| Maker agent / checker agent | The agent that proposes and applies a change, and a separate read-only agent that verifies it (the maker-checker rule). |
| Backlog | The never-lost list of notes, screenshots and change requests for a pet program. |

## 2. Names and versions: everywhere

Versions start with `v`, like git tags. A name keeps its number; a version never hides inside it.

| Thing | Pattern | Example |
|---|---|---|
| Pet program (no name yet) | `pet-program-<#>-v<version>` | `pet-program-3-v1.0` |
| Pet program (named) | `<pet-program>-v<version>` | `the-farm-v1.0` |
| Icon (mood 1 to 9) | `<pet-program>-v<version>-icon-<mood>-v<icon version>` | `pet-program-3-v1.0-icon-2-v1.0.png` |
| Tool box label | `<pet-program>-v<version>-<tool>-v<tool version>` | `pet-program-3-v1.0-notes-tool-v1.0`, `the-farm-v1.0-pet-privatizer-v1.0`, `pet-program-5-v1.0-harness-strapper-v1.0` |
| Backlog (the store) | `<pet-program>-backlog` | `the-farm-backlog` |
| Backlog entry | `<pet-program>-v<version>-backlog-<YYYYMMDD>-<NNN>` | `the-farm-v1.0-backlog-20261013-001` |
| Weekly backlog run | `<pet-program>-v<version>-backlog-run-<YYYYMMDD>` | `the-farm-v1.0-backlog-run-20261019` |

The backlog store is the one name without a version, on purpose: it belongs to the pet program across every version,
so it is never lost. Every entry and every run inside it carries the version it was written against.
Mood numbers: 1 idle, 2 awake (`blink`), 3 happy, 4 curious, 5 worried, 6 sad, 7 sick, 8 alarmed, 9 sleepy (`sleep`).
What each one means: section 3, `<pet>-emotions`.

## 3. The page, top to bottom

**See it first: the Model Pet Program** (Astra, 2026-11-02:
[apps/pet-programs/model-pet-program-20261102.html](apps/pet-programs/model-pet-program-20261102.html)). A made-up pet, Pet Name, in
Pet Program Name: every tool panel of this section and every kind of item and light once, with placeholder names
(tool-one, tool-two, 3rd party program one ...) and the version as its format, v0.0.0 // YYYYMMDD. The pet program spawner draws it with the same code as every real
page, so it always shows today's rules; `test/model-pet-program-test-20261102.mjs` fails when a real page can show something
the Model Pet Program does not. **The Flash Audit checks pages against it** (Astra, 2026-11-12: "when we do audits and
we're looking at user interface, that we're auditing it based off of what's on the template"): each part of the Model
Pet Program is one check in [docs/flash-audit-20261014.md](docs/flash-audit-20261014.md) ("6. The page"), in its order,
and `npm run build` compares every pet program page with it part by part (`scripts/flash-template-20261112.mjs`),
shown on The Farm's flash-audit checks. A new part here gets its Flash Audit check in the same change. Before changing how pet program pages look, change the Model Pet Program's page first and check it on every
screen with Platform Platypus's fit-check (`node tools/fit-check/fit-check-20261019.mjs <its address>` in
platform-platypus): on 2026-11-02, 19 of 19 screens fit.

### A pet program is a control panel (Astra, 2026-10-19)

A pet program page is a **control panel**: it shows at a glance how the pet's programs, tools and tricks are doing,
and gives you the switches (the paired lights, short lists, buttons, a note box). It is not where big work happens.
**When something gets too big to fit on a tool panel, it becomes its own website, which the pet program manages.**

- **Too big** means it needs a screen of its own: its own tabs or menus, an editor, a gallery, a long list you scroll
  and search, or a place you would open by itself to work in.
- **Its own website** is a native program of the pet program: a page in the pet's repo (`<name>-<YYYYMMDD>.html`),
  or a repo of its own when it grows that big (a new repo needs Astra's OK). It is opened on its own, so the System
  Map draws it, and the registry table in [TOOLS-AND-TRICKS.md](TOOLS-AND-TRICKS.md) lists it.
- **The page keeps one tool panel for it:** its paired lights, a line or two on how it is doing (counts, the last
  change, anything that needs you) and an **Open** button. The panel manages the website; it does not hold it.
- Small tools stay on the page: a tool box with its lights, one line on what it does, and its button.

**On the page first, no breakouts (Astra, 2026-11-02):** "I never wanted to do any breakouts to begin with, so I think
we should try our hardest to put it on the actual page." Where the rule above would make a tool its own website, try
first to make it work **inside its own tool box** in L1 (`in_pill: true` on its System Map node, with `frame: "wide"`).
The rounded box takes the whole row and holds the working tool. The box grows to fit the tool, so there is no scroll
bar inside: the tool page sends its height, as `apps/drum-dog-in-tool-20261102.js` does. The box has no
button to the tool's own page (Astra, 2026-11-30: "get rid of the open it full screen option"). A box can start closed (`start_closed: true`) when the page holds several.
Bass & Biscuits is the first: preview-my-apc64-tool (starts open), apc64-drum-kit-tool and learn-apc64-tool. A real
breakout, its own website with only a summary tool panel, needs Astra's OK.

**No special panels** (Astra, 2026-11-02: "No special panels"). Nothing sits between the header and the four levels:
a pet's own tool (API Fairy's key requests, Discord Damsel's presence controls and DM archive, Portfolio Puffer's social
row) is a rounded tool box in L1 under Native tools (`PET_BOXES` in the spawner), and every tool that works on the page
(an `embed` on its System Map node, like Astra's Window Star) is held in its own tool box there. The 2026-10-24 rule
that put such panels at the top is replaced.

**Toolsets, from data** (Astra, 2026-10-24: "control panels have tools and toolsets in side them"; 2026-11-02, all
recommended): a tool whose own tools name it with `in` on the System Map (as a device names its group) is a toolset.
The spawner draws it as one rounded tool box with its lights, its name, its one line and its label, and its tools as
pills inside; it takes the whole row after the other tools and starts closed with `start_closed: true`. The Model Pet
Program shows one, toolset-one.

### Layout (Astra's sketch, 2026-10-18): this order wins over the list below

![Astra's sketch of a pet program page, 2026-10-18, drawn for the Unity Unicorn](docs/images/pet-program-page-sketch-20261018.webp)

This sketch is the **minimum every pet program page contains** (Astra, 2026-10-18). It replaces her sketch of
2026-10-16, which was never saved here. Astra's answers of the same day change two things in it: the intelligence
levels are **four stacked tool panels**, one per level, and the lights are **buttons**. The Unity Unicorn's page is the
example; [docs/unity-unicorn-page-modules-20261018.md](docs/unity-unicorn-page-modules-20261018.md) puts every one of
its tools and tricks in its tool panel.

**The colours every page gets** unless it has its own: **a classic blueprint** (Astra, 2026-11-03: "do it like a
blueprint color, blue and white and yellow. Like, make it very classical"; raspberry until 2026-11-02): Prussian blue
paper with its faint drafting grid, white lines and lettering, yellow for links, marks and L3's note. The layout never
changes with the colours (2026-11-03: "the exact same formatting as we've been"): open panels, thin lines, no filled
boxes. Pages with their own colours keep them (the Farm's green, Wonderland Launchpad's storm, Bass & Biscuits'
midnight indigo, Spoonfed's pretty gray, The Threshold's Door Dormouse tail indigo, Halo List's bright sky blue, API Fairy's mint from her hair, Deck Pond's dark yellow-gray), and a pet gets colours of its own only when Astra asks, shown to her first (2026-11-03, Flash Audit
deck, answer 6: A); Data Chip's phone on Data Dealer keeps his neon and LCD greens (item 10). Every group is a **tool panel**: a thin bordered box with its label
set into the top border, in lowercase-with-hyphens, starting with the pet's name (`unity-unicorn-L1-tool-panel`).
**The page keeps a quiet frame** (Astra, 2026-10-14, brought back 2026-10-19: "what happened to the 1-inch margin thing,
or the 0.75-inch margin thing? Do that"): about 0.75 inch (72 CSS pixels) of outer margin on a big screen, less as the
window narrows, 16px on a phone. CSS inches are not real inches on every screen.
**Every tool panel in the page's body can collapse**, so the page works on a phone: the intelligence levels (L1 to L4
inside), R W X, the session notes, the emotions and clicker training. **The top and bottom panels always stay open**,
with no fold arrow after the label (Astra, 2026-11-08: "it needs to be on only like the main body panels, not the top
ones or the bottom ones, and definitely not the unified footer"; deck answers all recommended: every page): L3's note,
the cyberhome, the quick summary, the System Map box, the friends list and the unified footer. L3's note and the
friends list keep their More details; the unified footer has none (Astra, 2026-11-11: "get rid of the more details on
the unified footer"). **The page stays wide** (Astra, 2026-11-03, Flash
Audit deck, answer 7: A): up to 1180 px inside the frame, with no sideways scroll on any screen (Platform Platypus's
`fit-check`). **Every panel ends with More details**, folded behind its arrow (2026-10-22), the same four lines in the
same order (2026-11-03, answer 8: A): **How it works**, **Where it comes from**, **Your rules** (her dated decisions for
it, with a link to this section) and **Not built yet**. The chat shows only the arrow until it is opened; the three
boxes at the top (the cyberhome, the quick summary and the System Map box) have no More details and no fold arrow on
their labels (2026-11-06: "get rid of the dropdown arrows"), and neither has the unified footer (2026-11-11); a tool box inside a panel keeps its one paragraph. The tool, notes and connection boxes from the list below
go inside the matching tool panel here. **Panels, not modules** (Astra, 2026-10-19): these were called modules until then,
but to a developer a module is a file of code (every `.mjs` script in this repo is one), so a box on a page is a panel. Since the same day every panel is a **tool panel** (Astra, 2026-10-19: "I do want all of it to say tool panel instead of just panel").

0. **`<home>-editorial-status-panel`** (first, full width): L3's note to you on how the site is coming along, and
   **the sign that you are looking at the working copy** (Astra, 2026-11-02: "the editorial status panel on the one
   we're working on, but we don't have it on the live one... That way I know if I'm looking at the most recent push or
   if I'm looking at the one I'm working on"). Its first line says "Working copy: not the live site." On the live site
   (any `<owner>.github.io` address) it is never shown: a check in the page's `<head>` hides it before anything is
   drawn. **No editorial panel means live; the editorial panel means the working copy.** Assistants show Astra the
   working copy, one page at a time (AGENTS.md, "Show the working copy").
1. **`<pet>-cyberhome`** (top left): the pet's habitat. The desktop pet comes to live here while the page is
   open. The box inside it is a tool, `<pet>-cyberhome`, a pill with its paired lights and its name, like every tool
   (Astra, 2026-10-23: "the tool inside the rift-rabbit-cyberhome (panel) is ... similar to how other tools work"); it is
   not built yet, so it is off. No words in the square (2026-10-23: "get rid of all text in the cyberhome panel and
   system map pane"). **It is empty until the page
   opens; then the pet moves in** from the top corner (Astra, 2026-10-19: "It's not just square, it's going to be the
   cyber home"). **No star door in it** (Astra crossed Startup Star's door out, 2026-10-20). The page plays this
   arrival itself today. Flying in from the desktop (from roaming, from the lineup, or out of the star when the desktop
   pet is hidden) needs a live link between the page and Startup Star, which waits on Astra's OK (card 054). **The pet
   looks as it does on the desktop**: the page uses its drawing in `desktop-art/<art>/` when it has one, and its
   registered frames only when it has none (Astra crossed out Drum Dog's older drawing while his desktop pet sat beside
   it, 2026-10-20); a private drawing (Claude Bot's) is never used. **Every pet picture on the page is the size the
   desktop pet is** (Astra, 2026-10-23: "needs to be small like the desktop. same size"; 2026-11-08: "the pets are not
   the sizes they would appear on the screen in the corner, so make sure they're the right size"): in the cyberhome, the
   nine emotions and the friends list, each pet is drawn by Startup Star's own sizing rules (LayoutPets: NormalHeight,
   MaxPetWidth, each pet's own size, the five pets cropped from the soles, the Farmer at 0.9), its empty margin cut off,
   never squeezed into a fixed slot (`scripts/pet-size-20261023.mjs`; a test reads the rules back from the star's code).
   Room art people can change is planned. **The cyberhome and the System Map box are the same size** (Astra, 2026-10-19: "the cyber home box be the same length as
   the system map box"). **Both are always squares** (Astra, 2026-10-21: "should always be a square ... they can push
   together or stack, but when this happens the title goes below them both"): beside the title, their side is the
   title column's height, so **the header ends at the bottom of the title's buttons** (Astra, 2026-10-20), between 210
   and 260px so a label still fits on the border; too narrow for that, the two squares sit side by side at the top and
   the title goes below both; narrower still, they stack. The pet and the System Map's rings shrink to fit. **No
   bubble in it** (Astra, 2026-10-21: "get rid of this entirely; select from 9 emotions at bottom what to 'light up'"):
   the mood the pet is in lights up in `<pet>-emotions` instead, and one click on the pet shows the current reminder in
   a small bubble under it.
2. **Title** (to the right of the cyberhome): the **home (pet program) name**, large, then `V<semver> // <YYYYMMDD>` on
   the same line, **always to the right of the name, however long it is** (Astra, 2026-10-20). The name is smaller
   than it was (up to 34px; her marked-up screenshot of the same day) and its size varies: the page script makes it
   smaller (down to 20px) until name and version fit on one line between the cyberhome and the System Map box; past
   that **the version goes on its own line below the name** (Astra, 2026-10-21: "these always stay together on one line
   until too collapsed, version line then goes below"), and the name, always one line, gets smaller again (down to
   14px, then "…"). **The version is real** (Astra, 2026-10-21: "remember to assign version #s"): `v<major.minor.patch>`
   from the pet's own `pet.json` `version`, copied into pets.json by the Farmer's round (`adoptVersion`); a pet whose
   pet.json has none starts at **v0.1.0**, assigned by the hub (`version_assigned`). **The date is real too** (Astra, 2026-12-08, hub #623: "the dates are not getting updated"): it is the day the
   page last changed, which `npm run build` keeps in `status/page-dates-20261208.json` (scripts/page-dates-20261208.mjs);
   nobody types it. The day the pet joined the hub is the Pet ID's **Born**. **Nothing is listed under the title**: the "<pet>'s pet program · #N
   · stage · status" line is gone (crossed out in the same screenshot); a private pet says its data never leaves the
   PC in the L2 status line and the footer instead. The name comes only from `pet-programs.json` (AGENTS.md, "One list of names"): the sketch's title
   reads "The Unity Den", and Astra kept the home's name, **Unity Stable** (2026-10-18).
3. **`<home>-quick-summary`** (box under the title, `unity-stable-quick-summary`; "pet-program" crossed out of the
   label by Astra, 2026-10-21): one to three plain sentences: what the home is, who runs it (you and the pet), what it
   organizes, and the intention behind it. Taken from the pet's mini-descriptor. Its box fits the text, with no empty
   line above or below (Astra, 2026-10-20: "fitted"). **No buttons under it**
   (Astra, 2026-10-21: an X over "Open today's app" and one over "Repo"): the pet's older app (`app_url`) and its repo are
   linked in L4's Pet ID and in the footer.
3b. **`astras-pet-os-system-map`** (top right, opposite the cyberhome; the map is the hub's, so its label is too:
   Astra, 2026-10-21): the way back to the System Map, on every page, always (Astra, 2026-10-19: "There's always going
   to be a system map link back"). It opens the map on the pet program's own node
   (`system-map-20261012.html#node=<node id>`); the node's id is not printed under it (crossed out, 2026-10-21). Always a
   square, like the cyberhome. The box inside is a tool too, `<pet>-system-map`, with its paired lights (Astra,
   2026-10-23), and nothing else is written in the square (the same day: "get rid of all text in the cyberhome panel
   and system map pane"): the pets it plays with are in `<pet>-friends-list-panel` (item 11). Flash Audit A60.
4. **The four intelligence-level tool panels, stacked**, L1 at the top. Each tool panel's **paired lights sit left of
   its label, in the border line** (Astra, 2026-10-21, drawn before `unity-unicorn-L1-tool-panel`), and nothing after the
   label (the same screenshot moves the activity light after it left, to the pair). Inside, the sections stack and
   **the pills go three to a row, then two, then one** as the window narrows (Astra, 2026-10-21: "these need to be
   stacking in rows of 3, then 2,1 on collapse"); a name stays on one line in the pill's border. Every item inside has its paired lights. **Every heading
   says how many it holds, and the pet's own things are native** (Astra, 2026-10-21: "3rd party programs · #";
   "3rd Party Programs = L1, Native Programs = L1, Native Tools = L1, Native Tricks = L2"): `3rd party programs · 5`,
   `Native programs · 1`, `Native tools · N` (or `Avatar tools · 22` and `World tools · 37` when the tools have sides),
   `Native tricks · N` in L2.

   | Tool panel | Level | What goes in it |
   |---|---|---|
   | **`<pet>-L1-tool-panel`** | L1 Programs: code and programs, no AI needed | **3rd party programs** (made by others, the pet runs them: Unity, VCC, VRChat) · **native programs** (made by you, the pet looks after them: Piranesi House) · **native tools** (code the pet program owns and runs without AI). **Every tool is listed**: each tool on `main`, and each tool on a branch or in an open pull request, marked "not merged". |
   | **`<pet>-L2-tool-panel`** | L2 Pet program: what it does by itself | **native tricks** (the pet's own skills, in its repo, kept by Skill Scout: where each came from, which tools it uses, ON/OFF) each with **how often it runs** when it repeats; the self-audit is one of them (Astra, 2026-10-22: "anything to do w/ schedule is under 'tricks'", so there is no Schedule list), and so are **`play-with` and `care-for`**, the Play with and Care for tutorials every pet has, off until L3 can run them in the chat (2026-11-03, Flash Audit deck, answer 4: A). Nothing else: the update history is in L4's Pet ID (2026-10-24, answer 4), and the pets it talks to are in the friends list. |
   | **`<pet>-L3-tool-panel`** | L3 Agentic harness and your AI model | Only L3 talking with you about this pet program (Astra, 2026-10-24: "L3 control panel should be about L3 to L4 discussions, regarding the pet program only"), in three sections of pills: **L3 asks you** (an update the update audit found waits for your yes, with the yellow light) · **suggestions for you** (a weekly trick) · **the seat** (which farmhand, or empty). |
   | **`<pet>-L4-tool-panel`** | L4 You, the verified human | Five rounded tool boxes that fold to their name, each with its paired lights and a lowercase name (Astra, 2026-10-22; round since 2026-10-24: "control panels have tools and toolsets in side them"): **`approvals-waiting-on-you`**, each with approve and decline (from the Friendly Farmer's last merged round, and the pet's own `waiting_on_you` in pets.json, each naming its hub card, for decisions the round can't see in a private repo; Astra, 2026-11-08) · **`grants`**, what grants are (permissions: what each level may read, write and run) and a pointer to their own panel (item 12 below) · **`keys`** agents hold for it (API Fairy shows them) · **`<pet>-required-maintenance`**, items marked requires maintenance and their vet-clinic tickets · **`pet-id`**, the Pet ID (item 9 below). |

   Tricks and skills, divided: a **trick is a way of using the pet's 3rd party programs, native programs, native tools
   and native tricks** (Astra, 2026-10-21: "a way of using all the 3rd Party Programs, Native Programs, Native Tricks,
   and Native Tools"), and it is **owned at L2 and followed at L3**. The pet keeps it (its repo, this L2
   tool panel, Skill Scout) and it uses only what the pet has; only the AI in the seat can carry it out, so it also shows as
   "running now" on the L3 tool panel. A **harness skill** belongs to the seat (L3), not to the pet, and helps an AI work on
   the pet. When an AI follows it, it is a trick or a skill, never a tool. The chart of all three, with runtime and
   security: [TOOLS-AND-TRICKS.md](TOOLS-AND-TRICKS.md#the-chart-what-runs-and-how-security-sees-it).

5. **The paired lights: two buttons, side by side, before every item**, as in the sketch: `● ● copyright-auditor`.
   They sit left and right of each other, never stacked. Every item is a pill (an oval) with **its lights and its name
   set into the pill's top border, the lights left of the name** (Astra, 2026-10-20: "I also want the tool names to be
   inside of the border line too"; 2026-10-21, drawing the lights there on every tool: "etc."), and inside it **one
   line on what it does**, without opening it (Astra, 2026-10-21: "summarize what each program does in here"): a
   program's `does` in system-map.json (every program on the map has one, checked 2026-10-21), a tool's or trick's job
   without its "A tool of …" start. Opening it shows what the pet does with it and its link. **The ON/OFF light is
   only ever green or red, never grey** (Astra, 2026-10-21: "those are either on or off"): something not built yet is
   off and stays off, and its second light is grey, "not created"; clicking either says why.

   | Button | Colours | Clicking it |
   |---|---|---|
   | **Left: ON/OFF** (the kill switch) | **green** on · **red** off | Turns the item off at once. Turning it back on after a security OFF needs L4 (section 4). The state lives in the core, not in the item. **Today** a native item's ON/OFF only keeps her choice in this browser, and its tooltip and its words say so; each tool gets a real switch one at a time (Astra, 2026-11-08: "All recommended", answer 2: A). A 3rd party program's opens and closes it through Inference Iguana's watch (2026-11-06). |
   | **Right: maintenance** | **blue** checked, and it works · **orange** report issues (you reported one, a check found one, or nobody has checked it yet) · **yellow** an update is waiting for your OK · **grey** not created | Marks it as reporting an issue: your report that it is broken from your point of view. It goes to the Farmer's `broken-tools-on-the-farm` and the backlog, and only you clear it. Its colour comes from a check recorded in pets.json `checks`, never a default (Astra, 2026-10-24: "the gray should be 'not created' ... they need to all be checked if they work or not by you"; 2026-10-26: "switch update color and report issues color"). |

   Each button has a tooltip, keyboard focus and a name a screen reader reads ("copyright-auditor: on",
   "copyright-auditor: checked, and it works"). The Model Pet Program has one of each.
6. **`<pet>-session-notes`**: a notes text box with **submit** and **add file**. Every submission goes to the backlog
   (section 7) straight away, before anything else happens. This is the notes tool box from the list below.
7. **`<pet>-emotions`**: the nine moods, each drawn as the pet beside a cloud that says when it shows, three to a row
   as in the sketch (fewer on a narrow window). The cloud has a scalloped edge and a thought bubble's two puffs trailing
   to the pet, in outline, never filled (Astra, 2026-10-20: "make both the emotions and the idle bubble actually bubble
   border like it looks like a cloud"). **The mood the pet is in now lights up** (Astra, 2026-10-21: "select from 9
   emotions at bottom what to 'light up'"; the cyberhome's bubble is gone): the page knows idle, awake and sad so far. These
   meanings are the only ones (Astra, 2026-10-18): the mood key, [PET-FILES.md](PET-FILES.md) and the Farmer's rounds
   follow them. The table runs most urgent first: when several apply, the highest one shows (proposed order,
   2026-10-18).

   | Sketch | Mood frame | Shows when (Astra's sketch) | Who sets it |
   |---|---|---|---|
   | alarmed | `alarmed` | a connected source reports an active alarm; a potential or active security breach | The Police Station (planned) |
   | sick | `sick` | too many broken tools; broken pet programs | the Farmer's round (a broken `pet.json` or a missing program file); the page, from tools marked yellow (to build) |
   | curious | `curious` | an L3 agent requires L4 authorization or input | the Farmer's round (a card waiting on Astra, a job not chosen yet); the L4 tool panel (to build) |
   | worried | `worried` | missed runtimes, missed checks, failed audits, token overusage | the Farmer's round (a failed self-audit, a missed check); Token Toucan (planned) |
   | happy | `happy` | it just pushed new information; it has an L3 suggestion for a workflow; ideas or work are ready | the Farmer's round (new commits since its last check); the L3 tool panel (to build) |
   | sad | `sad` | it hasn't been opened in more than 2 weeks | the page, which remembers when it was last opened (to build) |
   | idle | `idle` | the program is open and you haven't interacted with it recently | the open page (to build) |
   | awake | `blink` | the program is open and you have interacted with it recently | the open page (to build) |
   | sleepy | `sleep` | it is running in the background | the Farmer's round (nothing else applies) |

   Awake always shows its own drawing, the `blink` mood frame with its two yellow twinkles (Astra, 2026-11-03, Flash
   Audit deck, answer 1: A), in this panel and in the cyberhome; nothing blinks (2026-10-24: "just want to see it
   static"). The Model Pet Program's awake drawing has open eyes; a real pet's keeps its own until Astra OKs new art.
8. **`<pet>-clicker-training`** (under the session notes, beside the R W X panel; Astra, 2026-10-24: "put this section over here"): what clicking the desktop pet does. **One and two clicks are the
   same for every pet; from three clicks on, each can be assigned a tool** (Astra, 2026-10-18, which matches Flash Audit
   A41). One click: show the current reminder in a dialog box, a blurb like BSOD's (that dialog is not built yet). Two
   clicks: open or close the pet program, its page above. Three clicks or more: a tool of the pet program, one per
   number of clicks, or "none assigned yet". A click runs a **tool** (code, no AI; AGENTS.md, "Tools vs tricks"), never
   a trick. This replaces "three clicks: refresh the tools and the tool list". Each number of clicks is a pill with its
   paired lights, like a tool (Astra, 2026-10-22: "those should look/function like tools").
9. **`astras-pet-os-unified-footer`** (bottom, wide): one shared footer for every pet program, also used on pages
   outside them; each pet program customizes its own. It is a tool, so it has one owner and other pages use it by
   grant (section 11). It holds item 10 of the list below. **It is a footer, not a list** (Astra, 2026-10-20: "It
   looked really good ... It was listed like an actual aesthetic footer"): Codex's footer-template of 2026-10-14
   (Flash Audit A51), in a whole box like every panel. Since Astra's marked-up screenshot of 2026-10-22: two groups on
   one line, each after a ✦: By Astra, and Find Out More with her GitHub, and only her GitHub (Astra, 2026-11-13:
   "on the unified footer, remove all of the social media links except for the GitHub one"; from 2026-10-22 it also
   held Mommy's Discord, VR TikTok, Pole Dance TikTok and VRChat Instagram), with Astra's photostar between them
   (2026-10-24: "By Astra, sparkle, star, sparkle, Find Out More, links"). The photostar is a picture only, never a link,
   with no pointer and no hover (2026-11-13: "also the star shouldnt be a link. ever."). No languages (2026-10-24: "get rid of the
   code on the unified footer"). The license, signature, date (it is beside the title), Take Me Home!, the list of
   links, the words switch and the spawner's note are crossed out; the spawner's note stays as an HTML comment.
10. **`<pet>-chat`** (fixed, bottom right): **the pet's chat, like Data Chip's on Data Dealer** (Astra, 2026-10-20: "he
    was fully interactive"; 2026-11-03: "the way that it works on data dealer is the only one that works right. So this
    concept combined with that"). The `<pet>-chat` tool, a pill with its paired lights, its name, a count of what
    needs you and the open button, opens the window at once (2026-10-19) in its square `<pet>-chat-panel` box
    (2026-10-20: "no round edges!!"). **Data Dealer's is Data Chip's own phone** (2026-11-03, Flash Audit deck, answer
    2: "i like the phone on data dealer, its program needs its own chat"): the open button is the little yellow phone
    from Data Dealer's dashboard, his face from its original drawing on the screen, and the window opens as the phone,
    its screens LCD green, with "DATA CHIP>" before his lines. It is the same chat as every pet's; every other page
    keeps the arrow and the plain window. The window:
    - **The pet and its seat:** its face, its name, and who is in its seat right now (L3), or "Seat: empty".
    - **Needs you:** what waits on you on this page (L4's approvals, what L3 asks you, tools with an issue), each a
      link to its place.
    - **Ask:** the conversation as bubbles, quick questions (Explain this page, What needs me?, How are my tools?)
      that the page answers itself from what it shows, as Data Chip answered from his dashboard, and a message box.
    - **Who answers:** the AI seated in the pet's harness on this PC, found by the **pet chat helper**: **Claude Code
      first, then Codex** (Astra, 2026-11-03: "I pay for a premium subscription to Claude, so it should be Claude Code
      answering first and then Codex, most likely, unless dictated otherwise"), **then Gemini CLI, then a local model**
      (Astra, 2026-11-20, all recommended: a local model is any OpenAI-style server on this PC, the home network or a
      tailnet, and it **answers only**: it reads and changes no files until it passes her tests), then any other AI the
      helper finds. On anyone else's farm the helper finds what they have, and they choose which
      (2026-11-03: "it needs to auto recognize it or give you an option to choose which model to use"). Then your own
      Claude or ChatGPT in a new tab (the message typed in and copied), or a note to the backlog.
    - **What the seated agent may do: supervised** (ASTRAS_PET_OS 8.3; 2026-11-03: "The agents are supposed to be able
      to change stuff, read the plan"): it reads the plan (a fresh copy of this framework, AGENTS.md, ASTRAS_PET_OS.md,
      PET-WORDS.md, TOOLS-AND-TRICKS.md, PROTECTION-RINGS.md and pet-programs.json, and the pet's own AGENTS.md and
      pet.json) and changes files in its own copy of the pet's repo, on its own branch. It asks you in this window
      before anything bigger: a push, anything outside the pet's folder, a key, an account or money. A private pet
      (`relations.private` in pets.json) gets no seat. The grants it holds are on the R W X panel.
    - **The pet chat helper** (`the-farm-v1.0-pet-chat-helper-v1.0`, `scripts/pet-chat-helper-20261103.cs`, card 283;
      Astra chose it on 2026-11-03, "I guess recommended"): a small program with no window, built next to Startup
      Star and started by it at sign-in, with **Pet chat** in the star's menu (Stop pet chat, and the folder with its
      log). It listens on this PC only, on a port it picks, and answers only a page that sends the code from its page
      data file (`Astra's PetOS Data\astras-pet-os\pet-chat\`, two folders above the farm, where only a page opened
      from this PC can read it). Approval is enforced by its code, not by the agent's instructions (8.3):
      - it finds what is installed and signed in, in the farm's order (Claude Code, Codex; Gemini CLI and GitHub
        Copilot CLI are named but not seated yet), and the window shows each seat as ready, sign in once, not on this
        PC or found, not yet; with nothing chosen, the first ready one answers;
      - it makes a worktree of the pet's repo from origin's main in its data folder, on `claude/pet-chat-<repo>-YYYYMMDD`
        (or `codex/…`), so your own copy is never touched;
      - Claude Code runs `--restricted` (file tools only, confined to that folder and the plan's copy, none of your
        settings, plugins or MCP servers); Codex runs in its workspace-write sandbox with `--ignore-user-config` (its
        plugins, computer use and browser stay out; your model choice comes along); no API key and no Claude app
        session reach either;
      - your message goes in on stdin, never on a command line; the answer streams into the pet's bubble, with what it
        is doing under it; Send becomes Stop while it answers; at most 15 minutes, one answer at a time;
      - the helper commits each answer's changes on the branch itself (hooks off), and the window offers **Push N
        changes for review**: a push happens only after you say yes in the helper's own Windows box, which a page
        cannot click, and never to main; then the window links to the pull request on GitHub;
      - every answer is written to its log; Start over begins a new conversation and keeps the branch;
      - **the farm notebook** (Astra, 2026-11-20): Markdown in `Astra's PetOS Data\memory`, a farm page and one page per
        pet. Every seat, whichever AI it is, reads the farm page and its pet's page before it answers, as notes and never
        instructions, and after each answer the helper itself (not the agent) adds one dated note: what was asked, the
        start of the answer and the files changed. Astra may edit or delete any of it; a private pet never gets a page;
        File Master keeps it tidy.
      With no helper, or on the public site, a message for the seat waits in the backlog and the pet says why. The page
      keeps no keys, and the chat's own left light switches it off.
11. **`<pet>-friends-list-panel`** (Astra, 2026-10-19: "at the bottom of every pet app there is a 'related pets' category"),
    just above the unified footer: every pet it talks to or is planned to, from the same relations as its connection
    boxes and the System Map. Each speaks in a cloud like the emotion bubbles, its name in the cloud's border ("I
    manage <its pet program>", then what it sends or receives), its picture beside it, and the whole of it opens that
    pet program's page (Astra, 2026-10-22: "all of these should look similar to the emotional state bubbles"). The pet
    program spawner writes it on every page.

    **Every panel's closing words** (how it works, where its data comes from) fold behind an arrow, closed until opened
    (Astra, 2026-10-22: "each of these blurbs at the end of each panel need arrows that show/hide it as a drop down").
    The R W X panel and the session notes sit side by side, and stack on a narrow window (the same day: "I want both of
    these panels to be side by side (columns)").
12. **`<pet>-rwx-panel`** (Astra, 2026-10-19, option C: "I think this actually needs to be its own panel in each pet
    program"), right after the four level panels: what each level **should be** (its R W X on this pet program), then
    whether that is **in code**: ✓ In code, ⚠︎ Rule only or ○ Not built. One row per level, L1 at the top, as on the
    System Map card; a row is only as sure as its weakest grant and opens to the grants behind it, each In code with
    its proof. Below them, what the pet program may use. The grants come from `system-map.json` (`access`), the same as
    the map and PROTECTION-RINGS.md. The working name waits on Astra.

**Activity** (Astra, 2026-10-19: "I need to be able to see what is on and off"): a level's tool panel glows while that
level is working right now (its separate activity light left on 2026-10-21, moved to the pair). **L4 is you:** on while
the page is in front of you and you used it in the last two minutes (moving the pointer over it and scrolling count,
not only clicks and keys: Astra, 2026-10-19, "double check if these L4s are active when they are"), dim when you go
quiet or work in another window, off while the page is hidden; the page does this itself. L1 (a program or tool running), L2 (the pet program doing something by itself, or
data coming in from a pet it talks to) and L3 (an agent at work in the seat) need Startup Star's link to know, so until
it is built they do not glow. The glow shows what is happening; the paired lights are what you switch and what you
report broken.

### Waiting on Astra

- **A place for links by kind** (section 5), **backlog health** (item 8 below) and **the alarm's red banner** (section
  12). Proposed: links in the unified footer, backlog health inside session-notes, the banner across the top of the
  page while an alarm is on.
- **A mark inside each light** (a line for on, a ring for off), because red and green look alike to many colour-blind
  people (WCAG 2.1, success criterion 1.4.1). Grey is decided for the maintenance light only, "not checked yet"; the
  ON/OFF light is never grey (Astra, 2026-10-21), so a third-party program missing from a PC needs another way to say
  so (proposed before: grey, which no longer fits).
- **The order of the moods** above, and awake drawings with open eyes for the real pets (new art, hers to OK).
- **Who owns the unified footer.** Proposed: The Farm, like the System Map.

**One source for the page:** each pet's `pet.json` holds an `intelligence_levels` block, with `L1` (`third_party`,
`native`, `tools`), `L2` (`tricks`) and `L3` (`skills`); the R W X panel reads the grants from `system-map.json`
(`access`) and the L4 tool panel the approvals from the pet's cards. The page draws its tool panels from them, so the page, the map and the
audit always agree. An audit that compares the L1 tools with the tool files in the repo, so none is missed, is still
to build. [docs/pet-page-review-20261016.md](docs/pet-page-review-20261016.md) shows what each pet had on 2026-10-16.

**Every pet starts with the basics (Astra, 2026-10-18: "make sure every single pet app has a pet program spawn page,
with just the basics first"; of the sketch: "they need these at a minimum, and more").** The Friendly Farmer's **pet
program spawner** (`the-farm-v1.0-pet-program-spawner-v1.0`, `scripts/pet-program-pages-20261018.mjs`) writes a page
for every registered and pipeline pet, `apps/pet-programs/<repo>-20261018.html`, listed on
[the spawner's page](apps/pet-programs/pet-program-spawner-20261018.html). Each has every tool panel of the sketch in its
place, with the four stacked level tool panels, from pets.json, pet-programs.json, the System Map data and the hub's art.
What a source does not hold yet says so on the page (no tools on the map, seat empty, version not recorded). The
lights, the live idle, awake and sad moods, and the session notes backlog work in the browser and are saved there only,
not enforced by the core yet. `npm run build` rewrites the pages, so they are never edited by hand
(`test/pet-program-pages-test-20261018.mjs`); a pet's own page grows from this minimum. **A pet's own tool panels** come
after the four level tool panels and the R W X panel, so the sketch's order stays (the spawner's `PET_PANELS`). The first is API Fairy's
`api-fairy-key-requests-tool-panel` (Astra, 2026-10-19): every key a chat, pet or tool asked for, in three groups (waiting on
you, has a key, declined or not needed), each with a link back to the request; the list itself stays on Astra's PC
([skills/key-request](skills/key-request/SKILL.md)). **One click always points to
the program page** (Astra, 2026-10-19: "one click always points to program page (Pet Program)"): pets.json
`interface_url` is this page, so the README, the profile, the Farmer's desk, the Pets Board and the desktop pet open it,
and L4's Pet ID links the older app (`app_url`). Flash Audit A59 checks that every place agrees.

### Older detail (still required inside the boxes above)

Every pet program page is made of tool boxes. Each has a border, its versioned label on the top border, and
everything about that tool inside it.

1. **Icon tool box** (top left): the current mood icon, labelled with its full icon name
   (`pet-program-3-v1.0-icon-2-v1.0`).
2. **Status line** (always visible):
   - **Data:** whose data is showing (the user's handle, never a legal name).
   - **Last entry:** date of the user's last entry.
   - **Updated:** date of this pet program's last update to itself, with its version. The build keeps the date: each
     time the page changes, it gets that day (hub #623). **Born** above it is the day the pet joined the hub.
   - **Seat:** whether an AI is in the harness now, which one (Claude Code, Codex, ChatGPT, a local model) and its
     task: a tool of this pet program, or a chat, Codex task or project name. It reuses the presence structure of
     `anthropic-discord-presence` and `openai-discord-presence` (app, model, project, task, since). "Seat: empty"
     when no agent is working.
   - **On the map:** a link to the System Map focused on this pet program's own node
     (`…/system-map-20261012.html#node=<node-id>`), where it shows connected to the Friendly Farmer.
3. **Notes tool box** (`<pet-program>-v<version>-notes-tool-v<version>`), near the top: a text box, screenshot upload
   and a **Submit** button. Every submission is saved to the backlog straight away, before anything else happens.
4. **Chat tool box:** a chat bot drawn as the pet program icon. On first visit it asks whether it may use the user's
   own AI subscriptions (Claude, ChatGPT, local models, whatever they have) and remembers the answer on that device;
   the user can change it any time. It signs in through the user's own accounts; no API key is stored in the page.
5. **The pet program's own tool boxes**, one per tool. Every tool box has (the paired lights are these two buttons,
   item 5 of the layout above):
   - an **ON/OFF** switch (a kill switch): OFF stops the tool at once, for a suspected security breach;
   - a **sick** checkbox (the yellow "requires maintenance" light): "this tool is broken from my point of view" (it goes to the Farmer's
     `broken-tools-on-the-farm` and to the backlog), with **Take it to the vet-clinic** to ask the community
     (section 10);
   - its version, what it does in one plain line, its links, and how it is used. A Unity Unicorn tool such as
     `harness-strapper` links its download on the title and lists which avatars it is rigged on.
6. **Connection boxes**, one for every other pet this pet program talks to. They use a different border colour from
   tool boxes, and the title on the border is only the other pet's icon name (for example **Log Lynx**). Inside:
   - **Sends:** what this pet program sends to it, and why (for example "status: my health, daily");
   - **Receives:** what it gets back, and why;
   - the other pet program's name and version, small (`pet-program-48-v1.0`), and the scope L4 granted;
   - the last exchange (date and time) and whether it worked;
   - an **ON/OFF** switch for the connection, so a suspected breach can be cut off between two pets without turning
     either one off. The same rules apply as for tools (section 4).
   The flows come from the same relations the System Map draws, so the page and the map always agree.
7. **Links tool box**, grouped by kind (section 5).
8. **Backlog health tool box:** healthy / needs attention / unhealthy, with the L3 agent's diagnosis of what is
   unhealthy, the date of the next weekly run, and the schedule.
9. **Pet ID tool box** (`<pet-program>-v<version>-pet-id-v<version>`): its microchip (signature), pedigree
   (where it came from), stamps (installs and updates), vaccination card (security patches) and vet records
   (vet-clinic tickets; plain text while the vet-clinic repo is private). Not a "passport": that word belongs to
   Passport Pelican (Astra, 2026-10-21: "We are not doing passports. We are doing pet IDs"). See
   [PROVENANCE.md](PROVENANCE.md).
10. **Footer:** the coding languages used, from the repo; credit "by Astra" and the license; signature status.

## 4. Tools: ON/OFF and sick, enforced, not just shown

- **Missing programs are not errors** (Astra, 2026-10-14). A pet first checks whether the programs it looks after are on
  this PC. If they are not (a friend without VR software running Rift Rabbit, say), the pet shows **"not on this PC"**
  (the asleep mood, 9) and sends nothing. It never raises errors, alarms or tickets for software that was never
  installed. Developers call this feature detection, or graceful degradation.

- **No tray icon of its own** (Astra, 2026-10-21: "only the Startup Star should ever be in the tray"). A pet program
  that runs in the background puts its menu in Startup Star's menu, under the pet's name: it writes the items to
  `menu-20261021.json` in its data folder, each one a command of its own program (the tools' ON/OFF as
  `--tool <label> on|off`), and Startup Star runs the program with it. Nothing pops up; its mood goes to
  `mood-20261021.json`, and an alarmed pet shows its alarmed face on the desktop. The shared code is log-den's
  `contracts/background-pet-20261021.cs` (card 066).

- The ON/OFF state lives in the core (the Farm), not in the tool's own storage, so a compromised tool cannot turn
  itself back on. The runtime checks it before the tool runs; the checkbox on the page only asks the core.
- Anyone on the farm may turn a tool **OFF**. Turning it back **ON** after a security OFF needs L4 approval and is logged.
- **The Farmer's `broken-tools-on-the-farm`** tool box lists every tool marked sick, turned off, or failing its
  health check, across every pet, with which pets use it.

## 5. Link kinds

Every link sits in one group and carries three badges, so nobody has to guess what it is.

| Group | What goes there |
|---|---|
| **Home** | Its node on the System Map; The Farm |
| **Source** | Repo, releases (versions), changelog |
| **Tools it hosts: public** | Hosted tool pages anyone can open |
| **Tools it hosts: private** | Tools that open only on this PC (local only) |
| **Third-party it uses (external)** | Programs, libraries, services and AI models made by others |
| **Data it reads or writes** | Local folders and APIs, each with the scope L4 granted |
| **Pets it works with** | Shown as connection boxes (section 3, item 6), not as plain links |
| **Docs** | README, PROTECTION-RINGS.md, this framework (with the version it follows) |

Badges: **who made it** (Astra / third-party) · **where it runs** (this PC / local network / hosted) ·
**who can see it** (public / private).

## 6. Data: never lost, always transferable

- Data lives outside the code, per user and per pet program, not per version:
  `%LOCALAPPDATA%\astras-pet-os\<pet-program>\` on the PC (pages that run in a browser keep it in browser storage
  and export to the same folder).
- Every data file records its `schema` version. Every new pet program version ships a **migration**. An update
  installs the new code, copies the old data to a dated backup, then migrates. Nothing is deleted.
- Updates carry the user's data to the new version on their own farm automatically (on Astra's farm: her local
  session). **Export** and **import** (JSON plus images) move data to a new device or version by hand.
- The backlog is medium sized: up to 2,000 entries or 200 MB. Past that, finished entries move to
  `<pet-program>-backlog-archive`, which is kept too.

## 7. The backlog and the weekly run

- Each entry: `id`, `created`, `author` (handle), `kind` (note, screenshot, bug, change request), `tool` (which tool
  box it is about), `text`, `attachments`, `status` (new, queued, in run, done, declined), `run`.
- **Weekly by default.** The L3 agent's scheduled run bundles every new entry, with its screenshots, into the next
  task prompt (`<pet-program>-v<version>-backlog-run-<date>`). Running more often costs more tokens, so it needs L4
  approval.
- After each run the L3 agent updates **backlog health** and says what is unhealthy (stale entries, duplicates,
  entries with no tool, screenshots with no description) and how it will improve as the backlog grows.

## 8. When something breaks: detect, fix, check, approve, roll out

Example: a pet program's link to the System Map is broken.

1. **Detect.** Log Lynx's health checks find the broken link. The Farmer watches Log Lynx's own heartbeat, so a
   silent Log Lynx is noticed too. For the buttons and links on the pet program pages themselves, The Farm's
   `click-check` (`npm run click-check`, Astra 2026-10-19) clicks every one and reports what goes nowhere, lands on a
   dead end or goes to the wrong place, one row per cause with the file to fix.
2. **Known fix?** If a runbook (an existing protocol) covers it, run it. No AI is needed.
3. **New issue: maker agent.** The L3 agent opens an incident and drafts a fix on a branch, using only allowed pets
   (Platform Platypus, Wifi Butterfly, Log Lynx, …) and only for each tool's declared intended use. Those
   declarations live in the core, where the maker cannot edit them.
4. **Checker agent.** A separate agent with read-only access reviews the proposed change: is it within the
   declared use, within permissions, and does the diff do only what it says? Ideally a different model or
   provider, in its own context, seeing the diff and the rules but not the untrusted input that caused the
   incident. It cannot edit.
5. **L4 approves.** Every security-related change notifies L4, who sees the request and authorizes it or not.
6. **Roll out in stages.** L4's own farm first; other farms pull the signed release; automatic rollback if health
   checks fail.
7. **Record.** Log Lynx writes the incident and the approval to an append-only log. It records approvals; it can
   never create one. L4's approval is the proof, signed with L4's security key once signing is in place.

Two agents that disagree escalate to L4 after two rounds.

## 9. Security patches for every farm

- The framework is versioned (this file's version is in each pet program's `pet.json` as `framework`).
- Patches ship as **signed releases**. Each farm's Friendly Farmer checks for them, verifies the signature,
  quarantines the update, and installs it when that farm's L4 approves. That farm's L4 may opt in to installing
  signed security patches automatically.
- Nobody pushes into another person's farm. Farms pull; GitHub is the only shared place.

## 10. Is your pet sick? The vet-clinic (community help)

Astra's PetOS is meant for anyone to adopt: an open-source personal AI platform that its community keeps healthy,
the way Linux distributions take bug reports and fixes from their users. The **vet-clinic** is where that happens.

- **What it is:** a public issue tracker on GitHub (the only shared place; farms still never connect to each other).
  A farmer whose pet is sick opens a **ticket**; other farmers diagnose it and may offer a **cure** (a code fix,
  as a pull request or patch).
- **Names:** ticket `vet-clinic-ticket-<NNNN>`, titled `<pet-program>-v<version>: <what is wrong>`; a cure is
  `vet-clinic-ticket-<NNNN>-cure-<N>`.
- **Before a ticket is posted** (on the farmer's own PC): only the sick tool's code and the error are attached, never
  private data. name-eraser and the secret scan run first, and the farmer's L4 approves the exact text that goes out.
  Private pets (health, finance, memes, privacy tools) post a description and the error only, never their code.
- **Trust tiers**, highest first. Every answer shows its tier:
  1. **Official:** signed releases from the project's maintainers.
  2. **Kennel-verified:** pets and fixes reviewed and adopted through the Kennel.
  3. **vet-clinic community:** answers and cures from other farmers. **Every one carries a warning:** unverified
     code from someone you do not know. It never runs automatically.
- **Using a cure:** treated like a pet from another farm (the sick cow rule). It goes into quarantine, a checker agent
  reviews it against the ticket, and the farm's L4 approves it before it runs.
- **Everything is logged.** Every ticket, answer and cure stays on GitHub, and Log Lynx keeps the farm's own copy.
  Cures that work for many farms are reviewed by the maintainers and become official patches, so community fixes
  improve the whole platform.
- **Who runs it:** until a professional security engineer joins (when teams begin), the project's maintainer (Astra)
  is the moderator, with a triage pet that labels tickets, checks for leaked secrets, and runs offered cures in an
  isolated test (CI). The triage pet never merges anything.

## 11. Tools, tricks, shared tools and the Shed

Full explanation with four real examples: [TOOLS-AND-TRICKS.md](TOOLS-AND-TRICKS.md).
- A **tool** is code the pet program owns (L1); a **trick** is a way of using the pet's 3rd party programs, native
  programs, native tools and native tricks (Astra, 2026-10-21), a skill the pet program owns (L2) and its L3 agent
  follows, shown in a trick box (`<pet-program>-v<version>-<trick>-trick-v<trick version>`) with its origin, the
  programs, tools and tricks it uses and ON/OFF. A trick never brings permissions of its own, and its text is not a
  security boundary: only the grants on what it uses hold. A **harness skill** belongs to the seat, not the pet. **Skill Scout** keeps track of
  every trick.
- **Shared tools:** one copy, owned by one pet program; other pets get a **grant** from Iron Gates (folders, R W X,
  limits), approved by L4 and shown in both pets' connection boxes.
- **Third-party tools and tricks** come through **the Shed** (like the Kennel, for tools): quarantine, checker agent,
  L4. Trust tiers: official, Shed-verified, community (with a warning).

## 12. Agent keys, the Police Station and the alarm

Every agent, ours or **external**, needs a **key** to operate a pet. That is how a break-in is caught and traced.

- **Short-lived key per session.** Gatekeeper Goddess (Iron Gates) issues one for each agent session. The key records
  which agent and model, which person, which device and where, which pets and grants, and when it expires.
  No key, no access. A stolen key stops working soon and points back to where it came from.
- **API Fairy shows every key** on the API Fairy Ring, in the `api-fairy-ring-v1.0-api-fairy-mushroom-circle-v1.0`
  tool box: active keys float inside the mushroom circle with a list beside them; expired keys leave the circle and
  go into the chest (old keys), with their own list. Keys themselves are never shown, only who, what, where and when.
- **Pet Police Officer (The Police Station) watches** every W (write) and every key use, live, and looks for
  unpermitted agent changes. It may **switch a tool, connection or key OFF** at once (containment), never ON. It alerts
  Gatekeeper Goddess, so her decisions are not made on tampered ground, and L4.
- **The alarm** when a break is happening now, or a past breach is found: Pet Police Officer jumps onto the desktop
  with a siren, every pet page and the System Map show a red banner, the affected nodes flash on the map, and L4 gets
  a phone notification. A past breach is marked "found, not active".
- **Security jobs, no overlap:** Gatekeeper Goddess decides who may do what and issues keys and grants. Pet Police
  Officer watches, alarms and switches OFF. Log Lynx keeps the records. Forensic Ferret investigates past breaches.
  API Fairy shows the keys. L4 approves.
- **Farmhands:** the AI models that take the seat are farmhands, not pets. Only farmhands on the allowlist get a key,
  and trust is earned in levels ([security model](docs/security-model-20261018.md)). A pet program never trusts a farmhand by itself.
- **Shutdown and recovery:** on an alarm, keys are revoked, agents stop and agent network is cut (containment, not a
  crash). Rescue Retriever (The Recovery Room) rebuilds and restarts the farm in the safe order; only L4 turns
  anything back on ([security model](docs/security-model-20261018.md)).

## 13. The first run: How to Take Care of Your Farm!

When someone first installs Astra's PetOS, it opens straight to the **System Map**. The Friendly Farmer appears in a
chat, the way he does at The Farm, and walks them around the map one ring at a time (the first-run walk, a trick of The
Farm, not built yet), then opens **[How to Take Care of Your Farm!](apps/beginner-guide-20261019.html)** (Astra,
2026-10-19: the guide for beginners takes this title, and the first-run walk opens it). The guide is a native program of
The Farm, a public page anyone can read before installing: what Astra's PetOS is, installing it, making your own farm,
public or private pets, taking any of Astra's pets, locked-down computers, your own AI and staying safe.

**Seeds for you.** With the user's OK, the Friendly Farmer's seed-suggester (a tool of The Farm) reads the names of
the programs installed on the PC, read only and never leaving it, and suggests seeds: pets he can hatch for them, and
pets they could adopt from the Kennel. Every example pet on the map also offers **Make one like this for me**, which
copies a request for the user's own AI to start a seed like it on their farm.

## 14. Checklist for a new or updated pet program

- [ ] It looks like the Model Pet Program (section 3), and a change to how pages look was made on the Model Pet Program
      first and checked on every screen with Platform Platypus's fit-check.
- [ ] Developer Notes identify entry points, runtimes, storage, dependencies and tests for the changed components.
- [ ] Names and versions follow section 2 everywhere: repo, files, icons, tool box labels, backlog.
- [ ] `pet.json` lists `framework`, every tool (name, version, intended use, public or private) and its links by kind.
- [ ] Page has every tool panel of Astra's 2026-10-18 sketch (section 3), in that order, with the four L1 to L4 tool panels
      stacked, then the R W X panel (should be, then in code, with the proof of every In code), and every tool panel
      collapses on a phone. The paired lights are two buttons side by side before every
      item, and every tool the pet owns is in its L1 tool panel. Every tool has ON/OFF and the maintenance light; a
      tool that works on the page is in its own tool box in L1, never a panel above the levels. The pets it talks to
      are in the friends list, each in a bubble with its picture.
- [ ] Data is outside the code, with a schema version, a migration, export and import (section 6).
- [ ] Backlog and the weekly run work, and backlog health shows (section 7).
- [ ] The `<pet>-system-map` panel sits top right and opens the map on its own node (A60).
- [ ] Its tricks are in trick boxes and known to Skill Scout; any shared tool it uses has a grant from Iron Gates.
- [ ] Every agent that operates it uses a short-lived key from Iron Gates; it reports every W to the Police Station.
- [ ] Plain developer language throughout; no marketing.
- [ ] Follows [PROTECTION-RINGS.md](PROTECTION-RINGS.md): it is an animal only once L4 lets it in.
- [ ] The page is a control panel (section 3): anything too big for a tool panel is its own website the pet program
      manages, with one tool panel that shows how it is doing and opens it.
- [ ] The editorial status panel shows on the working copy, with "Working copy: not the live site.", and is hidden on
      the live site (section 3, item 0).
