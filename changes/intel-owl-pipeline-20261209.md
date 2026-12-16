# Intel Owl moves from seed to the pipeline: Threat Observatory's advisory-watch (2026-12-09)

Astra, 2026-12-09: "move Intel Owl to the pipeline". Its repo has its first tool: advisory-watch, merged with
findastra/threat-observatory#4 on 2026-12-08 after Astra answered its deck "all recommended" and said "ok".

- `pet-programs.json`: #81 Threat Observatory, stage pipeline (the name and number are unchanged).
- `pets.json`: Intel Owl leaves `seeds` and gets its pipeline entry (private, hatching, v0.1.0, the same job and audit;
  Startup Star optional).
- `system-map.json`: the tool `advisory-watch` of program-81 (`threat-observatory-v0.1-advisory-watch-v0.1`), and
  Threat Observatory's code list (JavaScript, measured by GitHub).
- `INTELLIGENCE-LEVELS.md`: Intel Owl's row (L1 built, not run on Astra's PC yet; no runtime of its own).
- `art/icons/`: the icon is renamed from the pet's name to the repo's (`threat-observatory-20261012.png`), as for every
  pipeline pet; it is the same picture, made from the existing desktop drawing. No new art was generated.
- `npm run build`: its pet program page, its Markdown pet, the README stages chart and the other generated files.

Grants are not added here: the design's grants (findastra/threat-observatory, docs/threat-observatory-design-20261208.md)
are written only or planned, and they wait for a later change.

`npm test`: 669 pass, 1 fails, `timed-tools-test-20261207.mjs` "one tool at a time". It fails on `main` too, in this
cloud session, because the session's GitHub sign-in is injected by its network proxy.

By Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-09.
