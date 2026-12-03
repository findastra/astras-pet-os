# Her legal name out of the public hub, and a check that keeps it out · 2026-12-03

By Claude Opus 5.5 (`claude-opus-5-5`) for Astra, card 511 (finding K5 in AI Dashund's agent workflow list).

Astra, 2026-12-03, answering the 2026-12-01 deck ("All recommended"): scrub the public pull requests that carried
personal names. Looking for the name in every repo found it in three files of this public hub as well, against her
standing rule (2026-10-13, 2026-10-20) and against the rule they describe: her portfolio is the only place that may
connect her legal name and Astra.

- `handoffs/019-...` and `skills/farm-security/SKILL.md` say "her legal name" instead of writing it. The skill adds
  that no file outside the portfolio writes the name, not even to explain the rule.
- `apps/portfolio-puffer-seo-results-20261120.js` copied the portfolio's page descriptions, which give the name.
  `scripts/portfolio-puffer-seo-sweep-20261120.mjs` now replaces every private word with "[name]" before writing, and
  writes nothing on a computer without the private words list. The results are regenerated.
- `scripts/private-words-20261203.mjs` reads that list from `%USERPROFILE%\.astras-pet-os\private-words-20261203.json`
  on Astra's PC (never committed, outside the folders the preview tool serves).
- `test/private-words-test-20261203.mjs` fails when any committed file holds a private word, naming the files only.
  It runs where the list exists and skips elsewhere (CI, other accounts).
- Not changed: the repo's history still holds the old text; rewriting public history was ruled out on 2026-12-01
  (card 058, "no rewrite").
