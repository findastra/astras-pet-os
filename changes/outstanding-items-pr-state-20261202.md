# Outstanding items reads a card's own pull request, not its wording (2026-12-02)

Card 511 (Astra's agent workflow fixes), phase P3, finding A4 in AI Dashund's agent workflow list: "Outstanding items
shows asks that aren't real and misses real ones". GitHub Aquarium's outstanding-items took handoff cards at their
word: cards whose pull request merged weeks ago still showed under "Waiting on you", cards that say "waiting for
Astra" (cards 273-287) never showed, and its "Close?" group held pull requests only.

- `scripts/outstanding-items-20261021.mjs`:
  - A card dated 2026-10-22 or later is numbered by the pull request that added it (card 511 = #511; Astra,
    2026-10-21, card 069). For each such card that still waits on the owner, `collect` asks GitHub, in one more query
    for each repo that has such cards, how that pull request went (merged, and when) and which files it changed.
  - When that pull request merged and its changed files include the card, the card moves from "Waiting on you" to
    "Close?" (rank 5, with the stale pull requests): "Close? Its pull request #N merged on <day in Denver>: close the
    card or say what is left", with the card's own words beside it. A pull request that is still open, or closed
    without merging, leaves the card where it was.
  - Pet repos that number their cards 001, 002, ... are told apart by those changed files: on 2026-12-02, 7 cards in
    pet repos named an older pull request that did not add them, so they keep the wording rule. When a pull request
    changed more than 100 files, nobody can tell; that card keeps the wording rule and "Not covered" says so. If
    GitHub does not answer that query, the repo's cards keep the wording rule and "Not covered" says that too.
  - Cards dated before 2026-10-22, or with no date in their name, keep the wording rule.
  - The wording rule also reads "waiting for / waits for Astra" (and L4), and "waits on Astra's merge" gives the need
    "merge" instead of "'s merge".
- `test/outstanding-items-test-20261021.mjs`: five new tests. They fail on `main` and pass here; the `collect` ones use
  a pretend GitHub, so no test needs the network.
- Real run on 2026-12-02 (`npm run outstanding-items -- --no-page-data --md`, 124 repos): before, waiting on you 69
  and close? 22; after, waiting on you 51 and close? 39. On the same data, 18 cards moved from "Waiting on you" to
  "Close?": 15 hub cards (282, 285, 299, 306, 311, 319, 320, 321, 325, 365, 373, 407, 451, 460, 461) and 3 cards in
  two private pet repos. No open card says "waiting for Astra" today, so that part adds none yet.
- Not changed: GitHub Aquarium's page, the Pets Board and `system-map.json`. The map's close-or-keep text still
  describes that group as pull requests and branches only.

Claude Opus 5.5 (claude-opus-5-5), 2026-12-02.
