# Rust Anything joins VSCode Angel, 2026-12-10

Astra, 2026-12-10: "https://github.com/erkamyaman/rust-anything get this tool and push".

- **What it is:** [erkamyaman/rust-anything](https://github.com/erkamyaman/rust-anything) (MIT). It ports a program to
  Rust one function at a time: a coding agent writes the Rust, and Rust Anything records what the original does and
  passes a piece only when the port matches every recorded case. The standard names are ***golden-master testing***
  (also ***differential testing***) and the ***strangler fig pattern***.
- **Owner:** VSCode Angel (pet program 16, Halo List). Porting code is code work, and no pet owns a compiler or
  language tool yet. It is a third-party program, so it is a node on the map with a `manages` link, not a native tool.
- **Downloaded:** v5.3.1 for Windows, from the release that the project's own GitHub Actions built and uploaded
  (`github-actions[bot]`; only its npm job failed). SHA256 `545518645a136194fcaf5cc9a04cdbf08b4cea2fc11cb1ccb9d6eb62b1cb1612`
  matches the release's SHA256SUMS. The program is **not code-signed**, and the release has no build attestation. It
  sits unpacked in `Astra's PetOS Quarantine\rust-anything-20261210`, never on GitHub.
- **Not done:** it has not been run. Its first run and `rust-anything setup` (which adds it to Claude Code, Codex,
  Cursor, Gemini CLI and OpenCode) are Astra's; Claude's auto mode blocked running an unsigned download. Microsoft
  Defender is passive on this PC (Malwarebytes is the antivirus), so the Defender command-line scan did not run.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-10.
