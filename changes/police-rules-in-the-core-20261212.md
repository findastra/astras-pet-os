# The Police Station's rules move into the core · 2026-12-12

Astra, 2026-12-08 (The Police Station's design, question 3): the police rules, alarm threshold and switch-off list live
in the core and change only by a pull request she approves, so an agent cannot quiet the police. Astra, 2026-12-12:
"move the rules into the hub", and yes to them being public here.

- `security/the-police-station-rules-20261212.json`: the seven rules and the "active" threshold (15 minutes), moved
  from findastra/the-police-station `rules/starter-rules-20261208.json` (merged in findastra/the-police-station#6).
  Unchanged except the note. The pet repo keeps its copy for its own tests only.
- `test/police-rules-test-20261212.mjs`: the file stays well formed, every regex compiles with no nested repeats, and
  it holds no secret, personal path or address.
- patrol-tool reads it with `--rules <hub>/security/the-police-station-rules-20261212.json`.

Not here yet: the switch-off list (no switching OFF until a later tool). Issue #658.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-12.
