# The PetOS connector's packages patched, and its tests run in CI · 2026-12-02

By Claude Opus 5.5 (`claude-opus-5-5`) for Astra, card 511 (finding K4 in AI Dashund's agent workflow list).

GitHub listed 8 open Dependabot alerts on the hub, all in `mcp/package-lock.json`, the packages of the PetOS connector
(The Farm's MCP server, which every chat on this PC uses): cross-spawn (critical: command injection on Windows when
spawning batch files), hono (five, medium and low) and @hono/node-server (two, medium).

- `mcp/package-lock.json`: refreshed within the versions the MCP SDK (1.32.1, unchanged) already allows: cross-spawn
  7.1.2, hono 4.13.23, @hono/node-server 2.1.11. `npm audit --omit=dev`: 0 vulnerabilities.
- `test/astras-pet-os-mcp-relay-test-20261128.mjs`: three tests had failed since hub #509 renamed RGBee's program to
  "Light Hive with OpenRGB"; they now read the name from `pet-programs.json`. Nobody saw it, because these tests run
  only where `mcp/node_modules` is installed, and CI never installed it.
- `.github/workflows/hub-tests-20261202.yml`: installs the connector's packages (`npm ci --prefix mcp`) before
  `npm test`, so its 31 tests run on every pull request.
- On Astra's PC the connector keeps its old packages until `npm ci` runs in her hub copy's `mcp` folder; a chat's
  connector picks the new ones up when it next starts.
