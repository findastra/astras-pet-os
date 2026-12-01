# astras-pet-os-mcp

The Farm's MCP server (`the-farm-v1.0-astras-pet-os-mcp-v1.1`): the agent in the seat reads the pets, their
intelligence levels, the open handoff cards and the rules from this repo's files, with six read-only tools.

Since 1.1 (Astra, 2026-11-28) it is also the one connector: it carries other pets' own MCP tools, one switch per pet in
`pet-tools-20261128.json` (`rea_` White Hat Lab's REA, `light_hive_` the Light Hive server, `unity_` Unity Stable's MCP
for Unity), through `pet-tools-relay-20261128.mjs`. Their addresses stay on the PC, never in this repo.

- Install and register on Windows: `mcp\register-astras-pet-os-mcp-20261026.ps1`
- Everything else (tools, the read-only rules, the one connector, the client configs, tests): [docs/astras-pet-os-mcp-20261026.md](../docs/astras-pet-os-mcp-20261026.md)

By Astra.
