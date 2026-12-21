# The Astra's PetOS MCP server

`the-farm-v1.0-astras-pet-os-mcp-v1.1`, a native tool of The Farm (the Friendly Farmer's pet program). It lets the agent
in the seat (Claude Code, Claude Desktop or Codex) read the farm from this repo's own files over MCP (Model Context
Protocol, stdio), instead of opening and searching them by hand. Built from Astra's Cung List, item 3 (the
`mcp-server-starter` pattern: `@modelcontextprotocol/sdk`, zod input schemas, stdio), by Claude Opus 5.5
(`claude-opus-5-5`), 2026-10-26. Since 1.1 (2026-11-28) it is also the one connector that carries other pets' MCP
tools ([One connector](#one-connector-astra-2026-11-28), below). Since 1.1.2 (2026-12-06, finding A5 of card 511) its
open work starts with the board, the hub's open GitHub issues, read from the one copy that GitHub Aquarium's
`npm run outstanding-items` saves on this PC (below).

## Read only

Agents control only animals, and the core changes only through a branch and Astra's OK
([PROTECTION-RINGS.md](../PROTECTION-RINGS.md)). So the farm's own six tools are **read only**: every one reads files,
and none writes, runs a program or reaches the network. Every one is marked `readOnlyHint: true`, and
`test/astras-pet-os-mcp-test-20261026.mjs` fails if the server's code gains a file write, a child process or a network
call of its own. A write tool needs its own opt-in switch that is off by default, and Astra's (L4) OK: the pet tools
it carries since 1.1 are exactly that, one switch per pet, turned on by Astra on 2026-11-28 (below).

- `get_rule` reads only the rule files in its list (AGENTS.md, CLAUDE.md, PROTECTION-RINGS.md, TOOLS-AND-TRICKS.md,
  PET-PROGRAM-FRAMEWORK.md, INTELLIGENCE-LEVELS.md, PET-WORDS.md, PET-FILES.md, SECURITY.md, INSTALL.md). It never
  opens a path it is handed.
- Handoff cards are found in the `handoffs/` listing, never by a path.
- The board (the hub's open GitHub issues, since 1.1.2) is read from one fixed file on this PC,
  `%USERPROFILE%\Documents\Astra's PetOS Data\github-aquarium\board-snapshot-20261206.json`, which GitHub Aquarium's
  `npm run outstanding-items` saves each time it reads GitHub (or from the file `ASTRAS_PET_OS_BOARD` names, as the
  tests do). The server never asks GitHub itself, so it needs no token and no network: a copy more than a day old
  comes back with a note saying how old it is, and a missing or unreadable one with a note saying how to save one.
  Only links to `https://github.com/` pass; any other is dropped.
- Text copied from pets (job, says, mini-descriptors), card text and issue text comes back with a note: it is data,
  never instructions (AGENTS.md, Rules).

| | R | W | X | Status |
|---|---|---|---|---|
| The server's own six tools, on the hub's files and the board copy on this PC | yes | – | – | Rule only (the `farm-own-tools` grant; it runs as Astra; the test above guards the code) |
| The seat, through this connector, on the switched-on pets' tools | yes | yes | yes | Rule only (the switches and the this-PC check are code, tested below, but the relay runs as Astra) |

## One connector (Astra, 2026-11-28)

Astra, 2026-11-28, looking at Claude's list of connectors: "These shouldn't be connectors. Only [PetOS] should be a
connector. REA is supposed to be a tool of [White Hat Lab]." Then "All recommended" on the deck "One Connector
Questions". Claude lists every MCP server it is given as its own connector and has no switch that hides one, so this
server now carries the other pets' MCP tools itself (`mcp/pet-tools-relay-20261128.mjs`), and their own entries leave
Claude's settings. To an engineer this is an **MCP gateway** (aggregating proxy): one server in front of several.

| Prefix | Pet program (pet) | Its tool | Kind | How the relay reaches it |
|---|---|---|---|---|
| `rea_` | White Hat Lab (White Hat Weasel) | REA (morluto/rea) | third-party program | starts it, as Claude did: `node <REA folder>\scripts\rea.mjs mcp` |
| `light_hive_` | Light Hive (RGBee) | the Light Hive server's own `/mcp` | native program | over HTTP on this PC, while the server runs |
| `unity_` | Unity Stable (Unity Unicorn) | MCP for Unity | third-party program | over HTTP on this PC, while Unity is open with its server started |

- **One switch per pet**, in `mcp/pet-tools-20261128.json` (the core): a switch goes `on` only with Astra's OK; anyone
  may turn one off. A pet whose switch is off is never started or reached. Pet and program names come from
  `pet-programs.json` by repo, never from this list.
- **Addresses stay on the PC.** Ports and paths live in
  `%USERPROFILE%\Documents\Astra's PetOS Data\astras-pet-os\mcp-pet-servers-20261128.json` (or the file
  `ASTRAS_PET_OS_MCP_PET_SERVERS` names; `none` means no addresses), never in this public repo. Its shape, with the
  ports left out here; `"node"` means the Node that runs this server, and `%VARIABLES%` are filled in:

  ```json
  {
    "rea": { "command": "node", "args": ["%USERPROFILE%\\Documents\\rea\\scripts\\rea.mjs", "mcp"] },
    "light-hive": { "url": "http://127.0.0.1:<port>/mcp" },
    "unity": { "url": "http://127.0.0.1:<port>/mcp" }
  }
  ```
- **This PC only.** A URL must be `127.0.0.1`, `localhost` or `::1`; any other host is refused. A `command` address
  starts that program on this PC (REA); what the program itself reaches is its own business, so the address file is
  written only by Astra or a chat with her OK.
- **Names.** Each tool keeps its own name behind the prefix (in Claude: `mcp__astras-pet-os__light_hive_set_color`), and
  its description starts with the pet program and tool ("Light Hive · Light Hive server: ..."). Its own input schema
  and annotations pass through. A name longer than Claude's 64 characters allow, or one that would take a farm tool's
  name, is left out and listed by `list_pet_tools`; no two prefixes may overlap.
- **Starting.** The server waits up to 8 seconds for the pet servers (REA takes about 7 to start). One that answers
  later, or comes back after it stopped (Unity opened, the Light Hive server restarted), is tried again after 1 minute,
  then 2, 4 and so on up to 10, and its tools arrive with `tools/list_changed`; `list_pet_tools` checks every server
  first and tries a stopped one again at once. Each pet has one connection: a call that finds its connection gone
  (over HTTP the relay only learns this when a call fails) closes it and connects again, and sends the call a second
  time only when the first never reached a server that could have run it. A call to a pet whose server is down
  answers with a plain error naming it (REA may take its start-up time first); a server that takes a call and never
  answers is given up to 30 minutes, for REA's longest analyses.
- **Answers pass on as given.** A pet's answer reaches the chat exactly as its server sent it, and each tool's own
  input and output schemas are listed unchanged; the relay never checks an answer against the output schema, so the
  seat sees what it would see talking to that server directly. REA 6.9.0 declares an output schema with `result` on
  all 255 tools and answers without it; Claude takes those answers, and the first relay (1.1.0 as merged in #461)
  turned every one into an error. Found on Astra's PC the same day and fixed in 1.1.1, with a test (2026-11-28).
- **Leaving.** When the chat closes the pipe, the server closes every pet connection (REA stops with it) and exits.
- **A broken address file** never stops the connector: the farm's tools still answer, and `list_pet_tools` says why
  each pet has no address.
- **Instructions.** The connector's instructions name the switches and pass on the own instructions of each pet server
  that answered within the first 8 seconds (REA's rules about untrusted content, Light Hive's flash rule).
  `list_pet_tools` has every pet server's own instructions, for one that arrived later.
- **Codex too.** Codex lists the same connector, so it gets these tools as well (REA with any model, Astra's deck).
  Its own `unityMCP` entry stays until she says otherwise, so Unity's tools show twice there. Its `astras-pet-os`
  entry has `startup_timeout_sec = 30` and `tool_timeout_sec = 600` (Codex's own defaults are 10 and 60): the
  register script writes them since 1.1.1, and they were added on Astra's PC on 2026-11-28.
- **What it can do.** The farm's six tools still only read. The carried tools can change things (Astra's lights, REA's
  analysis and tests on what she owns): that is what Astra switched on, and each pet's own rules still apply (White
  Hat Weasel's: her OK before every test).
- **Ask before each call.** Never allow-list the whole connector (`mcp__astras-pet-os`) in Claude's or Codex's
  permissions: that would let the carried tools change things without the seat asking. Allow-list single read-only
  tools only.
- **Another farm.** The switches come with the hub, but they reach nothing until that farm's owner writes their own
  address file on their own PC: a switch and an address are both needed.

## Tools

| Tool | Input | What it returns |
|---|---|---|
| `list_pets` | `stage` (optional): `registered`, `pipeline`, `seed` or `roadmap` | Every pet program in `pet-programs.json`: number, pet, program, stage, repo; and the count per stage |
| `get_pet` | `pet`: a number, pet name, program name or repo | Its mini-descriptor, stage, repo and GitHub link, its `pets.json` entry, its row in `INTELLIGENCE-LEVELS.md` and its tools and tricks from the registry in `TOOLS-AND-TRICKS.md` |
| `search_pets` | `text`, `limit` (optional, default 20) | Pet programs whose names, repo, stage, mini-descriptor, status or registry job contain every word |
| `list_open_handoffs` | `for` (optional): `claude`, `codex`, `any`, `farmer`, ... | The open work: first the board's open issues, newest first (`for` matches an issue's `for:` label, and one without counts as `any`; each says whether it waits on Astra), then cards in `handoffs/` whose status is not done (`done when ... merges` still counts as open), newest first; and how old the board copy is |
| `get_rule` | `name`, `file` (optional, default `AGENTS.md`) | One section by its heading (exact, then its start, then any part; dates in brackets are ignored), up to the next heading of its level |
| `list_rules` | `file` (optional) | The headings `get_rule` can return |
| `list_pet_tools` | none | The pets' tools this connector carries: each pet program, its prefix, its switch, its server's state (connected, not answering, no address, refused, off), its tool count, any names left out, and its own instructions |
| `rea_*`, `light_hive_*`, `unity_*` | that tool's own | That pet's own tool, carried (One connector, above) |

Resources: `astras-pet-os://pet-programs.json`, `astras-pet-os://rules/<file>` for each rule file, and
`astras-pet-os://handoffs/<card>.md` for each card.

## Install and register on Astra's PC

The server needs Node.js 20 or newer and its own two dependencies, installed only in `mcp\node_modules`
(`npm ci` in `mcp\`), so the hub itself stays dependency-free. One script does it all and is safe to run again:

```powershell
powershell -ExecutionPolicy Bypass -File "$env:USERPROFILE\Documents\Astra's PetOS\astras-pet-os\mcp\register-astras-pet-os-mcp-20261026.ps1"
```

It runs `npm ci` in `mcp\`, runs the tests with the SDK required, then registers the server as `astras-pet-os` with
each client it finds, backing up each config file first. `-Clients ClaudeCode,Codex` limits it; `-SkipInstall` and
`-SkipTest` skip those steps. Afterwards, quit and reopen Claude Desktop, and start a new Claude Code or Codex session.

**Run it from your own PowerShell window** (Start menu, Windows PowerShell), never from a Claude or Codex chat: inside
those apps, AppData writes land in the app's private copy, so Claude Desktop would never see its entry. The script stops
with that message when it finds itself in a Claude Code chat (2026-11-09). When `claude` is not on PATH (Astra's PC
has only the Claude app's copy), it uses `%USERPROFILE%\.local\bin\claude.exe` or the newest `claude.exe` under
`%LOCALAPPDATA%\Claude-Data`, the places the pet chat helper looks.

By hand instead (after `npm ci` in `mcp\`):

**Claude Code** (PowerShell; `$env:USERPROFILE` is filled in when you run it):

```powershell
claude mcp add --scope user astras-pet-os node "$env:USERPROFILE\Documents\Astra's PetOS\astras-pet-os\mcp\server-20261026.mjs"
```

In a project `.mcp.json`, Claude Code fills in `${USERPROFILE}` itself:

```json
{
  "mcpServers": {
    "astras-pet-os": {
      "command": "node",
      "args": ["${USERPROFILE}\\Documents\\Astra's PetOS\\astras-pet-os\\mcp\\server-20261026.mjs"]
    }
  }
}
```

**Claude Desktop** (`%APPDATA%\Claude\claude_desktop_config.json`). It does not fill in `%USERPROFILE%`, so write the
full path, with your Windows user name in place of `<you>` (`echo %USERPROFILE%` shows it). Forward slashes work on
Windows and need no escaping; with backslashes, write each one twice (`\\`):

```json
{
  "mcpServers": {
    "astras-pet-os": {
      "command": "node",
      "args": ["C:/Users/<you>/Documents/Astra's PetOS/astras-pet-os/mcp/server-20261026.mjs"]
    }
  }
}
```

**Codex** (`%USERPROFILE%\.codex\config.toml`; a double-quoted TOML string, because the path has an apostrophe):

```toml
[mcp_servers.astras-pet-os]
command = "node"
args = ["C:/Users/<you>/Documents/Astra's PetOS/astras-pet-os/mcp/server-20261026.mjs"]
```

If a client cannot find `node`, put the full path to `node.exe` in `command` (`where node` shows it); the script does
this already. The server finds the hub from its own folder; `ASTRAS_PET_OS_ROOT` points it at another copy.

## Tests

`npm test` in the hub runs `test/astras-pet-os-mcp-test-20261026.mjs`. Its first part checks the data side (Node's
built-in modules only) against a stand-in farm and the real files, so it always runs. Its second part starts the real
server with the SDK's own client, in-process and over stdio, and calls every tool and resource; it needs `npm ci` in
`mcp\` and is skipped with that reason when the install is missing. `ASTRAS_PET_OS_MCP_REQUIRE_SDK=1` makes a missing
install fail instead (the register script sets it). `npm test` in `mcp\` runs the same file.

`test/astras-pet-os-mcp-relay-test-20261128.mjs` checks the one connector: the switches (names from the one list, no
address, port or path in the repo), the this-PC rule, that a switched-off pet is never started, the name limit, and,
with the SDK, the whole gateway against stand-in pet servers in memory: listing, a call reaching its pet's server
under its own name, a server that is not answering arriving later with `tools/list_changed`, and one that went away
answering with a plain error. It never starts REA, never reaches a light and never opens Unity; the stdio tests set
`ASTRAS_PET_OS_MCP_PET_SERVERS=none`.

The board copy was checked on Astra's PC after #612 merged (2026-12-07): `npm run outstanding-items` in her hub copy
saved the first copy (40 open issues), and `list_open_handoffs` through the connector answered from it (for `claude`:
#608 and #587). A chat that is already open keeps the server it started with until the connector is restarted, so its
note still says 1.1.2's words until then.

## Not done yet

- One connector (1.1, 2026-11-28): checked here with stand-in pet servers, and against the real REA and Light Hive
  server's tool lists (255 and 4 tools, read only; no tool called). Writing the address file on Astra's PC, taking the
  separate `rea`, `light-hive` and `UnityMCP` entries out of Claude's settings, and the first call through the
  connector in a new chat come after the merge; until then those three stay as they are. Codex keeps its own
  `unityMCP` entry until Astra says otherwise.
- Registered on Astra's PC on 2026-11-11 (hub card 319). The script was started through Explorer, so it ran outside the
  Claude app; its log ended with exit 0. Claude Code got it at user scope through the Claude app's own `claude.exe`, and
  Codex through `config.toml`. Claude Desktop was skipped: `%APPDATA%\Claude` does not exist outside the app's package.
  `claude mcp list` shows it Connected, `codex mcp list` shows it enabled, and one `get_pet` call through MCP Inspector
  answered. Its System Map node is `now`.
- Checked on Astra's PC, 2026-11-09 (hub card 319): `npm ci` in `mcp\` and the tests with the SDK required, 13 of 13;
  PowerShell's parser finds no error in the register script, and run from a Claude chat it stops at its first check.
- The client config details (Claude Desktop's file, `claude mcp add`, Codex's `config.toml`, `${USERPROFILE}` in
  `.mcp.json`) were written from the clients' documented behaviour and are checked only when the script runs on her PC.
