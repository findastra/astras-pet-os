# One connector: The Farm's MCP server carries the pets' MCP tools (2026-11-28)

Astra, 2026-11-28, with a picture of Claude's list of connectors (`astras-pet-os`, `desktop-commander`, `light-hive`,
`rea`): "Why is this showing up as a connector? These shouldn't be connectors. Only [PetOS] should be a connector. REA
is supposed to be a tool of [White Hat Lab]." The deck "One Connector Questions" asked three questions; her answer was
"All recommended".

- **The Farm's MCP server is the one door** (`the-farm-v1.0-astras-pet-os-mcp-v1.1`, version 1.1.0). A relay,
  `mcp/pet-tools-relay-20261128.mjs`, connects to each switched-on pet's own MCP server and offers its tools under a
  short prefix, each description starting with its pet program: `rea_` White Hat Lab's REA, `light_hive_` the Light
  Hive server (RGBee), `unity_` Unity Stable's MCP for Unity. A new read-only tool, `list_pet_tools`, says which pet
  servers answer. The farm's six tools and its resources are unchanged and still only read.
- **One switch per pet** in `mcp/pet-tools-20261128.json` (the core), on for those three by her answer; anyone may turn
  one off. Names come from `pet-programs.json` by repo. Addresses (ports, the REA folder) live in a file on her PC,
  never in this public repo; only servers on this PC are reached.
- **The Desktop Commander plugin** goes off in the Claude app (MCP Roadmap row 31); the iPad route, Desktop Commander
  Remote, stays.
- Records: `docs/astras-pet-os-mcp-20261026.md` ("One connector"), `docs/mcp-roadmap-20261109.md`, `mcp/README.md`,
  `system-map.json` (the tool's node, REA's and MCP for Unity's jobs, two planned links from the server, the grant
  `seat-one-connector`, written only), rebuilt with `npm run build`.
- Tests: `test/astras-pet-os-mcp-relay-test-20261128.mjs` (new: switches, this-PC rule, name limit, and the whole
  gateway against stand-in pet servers in memory); `test/astras-pet-os-mcp-test-20261026.mjs` now keeps its stdio test
  away from real pet servers and lets only the relay reach other servers.
- **Review fixes** (a separate read-only Claude checker, same day; maker-checker rule): one connection per pet, so a
  reconnect never leaves a second REA running; a server that went away over HTTP is noticed when a call fails, closed
  and connected again (a call is sent twice only when the first never reached a server); the server closes its pet
  connections and exits when the chat closes the pipe; a broken address file or switch list is reported by
  `list_pet_tools` instead of stopping the farm's tools; a relayed tool never takes a farm tool's name and prefixes
  may not overlap; `list_pet_tools` pings every server first; the tool-list paging is capped. Each fix has a test that
  failed on the earlier code. The register script and `npm test` in `mcp/` now run both test files.
- **After the merge (1.1.1):** the first real call on Astra's PC, REA's read-only `search_guidance`, came back as an
  error: REA 6.9.0 declares an output schema with `result` on all 255 tools and answers without it, and the relay
  called through the SDK client's `callTool`, which checks every answer against that schema. Claude talking to REA
  directly takes the answer. The relay now sends a plain `tools/call` and passes the answer on as REA gave it; a
  stand-in that answers like REA failed on 1.1.0 with the same error and passes now. The settings switch waited for it.
- On Astra's PC, after the merge: the address file, then the `rea`, `light-hive` and `UnityMCP` entries come out of
  Claude's settings. A link from the server to the Light Hive server's map node waits for that node's rename in the
  open Light Hive pull requests.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-11-28.
