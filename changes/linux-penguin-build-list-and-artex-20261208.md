# Linux Penguin build list + ARTEX candidate (hub registration) · 2026-12-08

Astra, 2026-12-08: *"Linux Penguin almost needs to be a list of builds and what tools we want for each build
so we can print OSs when we crash or we want a change."* Then, on ARTEX: *"ok to go on list."* and *"tee up the hub PR."*

The pet's own repo change is linux-iceberg PR #11 (the build list data + docs + ARTEX as a candidate). This hub PR
records both in the registries that are the source of truth.

## What changed here
- **`system-map.json`**: two nodes + one link (build regenerates the map HTML and PROTECTION-RINGS from it).
  - `build-list` — a tool of Linux Iceberg (`of: program-58`, state `planned`): the per-device provisioning
    manifest. Data today (linux-iceberg `builds-20261208.json`); reader + panel come with the pet program.
  - `artex` — a third-party program (state `idea`): the vetting is in its `job` (deleted upstream, rewritten fork
    history, root-level Docker access, external LLM egress), with the adoption conditions.
  - link `white-hat-lab → artex` (`opens`, `idea`), mirroring ShadowBroker: a candidate for the Weasel's sandbox.
- **`TOOLS-AND-TRICKS.md`**: the `build-list` native-tool row (58, Planned); ARTEX as a third-party program under
  both Linux Penguin (58) and White Hat Weasel (67), status Idea.
- **`skills/new-pet-or-tool/SKILL.md`**: two decision rows (build-list; ARTEX candidate).

## ARTEX governance
ARTEX is **not adopted** — a candidate. Stranger's offensive code clears **The Shed** (quarantine → read-only
checker → L4) before it becomes `wanted`. No install or run automation was written. If adopted it runs only in White
Hat Weasel's sandbox VM, against authorized targets, with a pinned commit and a capped burner key; a sandbox-only
grant is written then.

No pet names or program names changed, so `pet-programs.json` is untouched (tool labels follow the versioned-label
convention and are recorded in TOOLS-AND-TRICKS + system-map).

By Astra. Written by Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-08.
