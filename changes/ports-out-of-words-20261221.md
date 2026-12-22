# Port numbers out of the hub's words · 2026-12-21

Astra, 2026-12-21, the leak-fix decisions deck: "All recommended". The port numbers of Astra's own programs and
servers come out of the hub's written words, and the code keeps its defaults. Each place now says where the number is
set instead of printing it.

- `changes/farm-remote-access-tool-20261214.md`: the tool's own port and its Serve port are named by the script's
  settings (`PORT` and `SERVE_PORT`), and the Serve steps keep their commands with those names in place of the
  numbers: tailnet only, never Funnel.
- `changes/farm-flash-audit-20261108.md` and `handoffs/316-any-farm-flash-audit-20261108.md`: the Flash Audit helper.
- `changes/kit-quarters-to-ableton-20261105.md`: Drum Dog's add-on for Ableton Live.
- `handoffs/313-any-program-buttons-20261107.md`: the local web server behind the programs page.
- `handoffs/051-any-beginner-guide-20261019.md`: a preview entry used once and removed.

Not changed, and why:

- Code (scripts, tests, the apps' code, config defaults and code comments) keeps its numbers (deck answer 2).
- Ports that are not Astra's: VRChat's OSC ports in the research notes and reports, Zotero's own local port
  (`handoffs/299-any-the-pilot-plant-20261106.md`), Shadowbroker's documented container ports (`system-map.json` and
  `changes/shadowbroker-white-hat-lab-20261120.md`), and the made-up test ports in
  `docs/local-services-20261014.md` and `changes/damsel-local-addresses-20261103.md`.
- The old Flash Audit rounds in `docs/flash-audit-rounds-*` quote a link from Papermon's README as it was then; they
  are audit records.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-21.
