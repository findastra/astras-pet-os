# The board's readers: outstanding-items, the Pets Board and the PetOS connector · 2026-12-06

By Claude Opus 5.5 (`claude-opus-5-5`) for Astra, card 511 (#609), phase P4 ("One board"), finding A5.

Since 2026-12-06 the farm's board is this repo's GitHub Issues (Astra's deck answer 2, #610). The three programs that
list open work still read only the handoff cards. This change makes them read the board too, so a chat asking "what is
open?" gets the same list as GitHub. Astra chose this as the next step on 2026-12-06 ("move onto the next step").

- **outstanding-items** (GitHub Aquarium) reads each repo's open issues in the GraphQL query it already runs (the
  oldest 100 per repo; a note says when a repo has more). An open issue labeled `waiting-on-astra` joins "Waiting on
  you" with its `pet:` label, a `security` one at the top. It still only reads: queries, never a mutation.
- **The board copy.** Each run also saves the hub's own open issues to
  `%USERPROFILE%\Documents\Astra's PetOS Data\github-aquarium\board-snapshot-20261206.json` (schema
  `astras-pet-os-board-v1`), beside the panel's list. Only the hub's issues go in: White Hat Lab's private security
  issues stay out. `--board-data <file>` saves it elsewhere, and `--no-page-data` skips both. Replaying an older
  `--snapshot`, which has no issues in it, saves no copy, so a replay never empties the board.
- **The Pets Board** shows an issue that waits on Astra in its pet's "Needs you" cell (by the issue's `pet:` label, or
  the repo's own pet). Only public repos' issues go there, because `BOARD.md` is public.
- **The PetOS connector** (`astras-pet-os-mcp` 1.1.1 → 1.1.2): `list_open_handoffs` answers with the board's open
  issues first, newest first. `for` matches an issue's `for:` label, and each issue says whether it waits on Astra. The
  open cards follow, then how old the copy is. The connector reads the copy, never GitHub: no token, no network, and
  the read-only test still holds (no write, child process or network call in `mcp/`). A copy more than 24 hours old, a
  missing one, or one in another shape comes back with a note saying what to run. Only `https://github.com/` links pass.
  The tool keeps its name, so no chat's settings change, and the label stays `the-farm-v1.0-astras-pet-os-mcp-v1.1`.
- **Security (farm-security):** no new grant. The connector's six tools now read one file outside The Farm's folders,
  in GitHub Aquarium's data folder, read only. That reach is written on The Farm's own grant (`farm-own-tools`, Rule
  only), like its tools' other reaches. The copy holds only the hub's public issues. The System Map gains a `card` link
  from outstanding-items to the connector.
- **Checked:** the tests use a stand-in GitHub and stand-in boards. They cover issue order, the `for` filter, waiting
  on Astra, a bad link dropped, the stale, missing, wrong-shape and unreadable-copy notes, the 100-issue note, the
  public-only Pets Board needs, and both sides using the same path and schema. On Astra's PC, one real run from the
  branch saved the hub's 40 open issues to a test file (not her data folder). The connector's own code listed them, 14
  waiting on her.
- **After the merge:** the next `npm run outstanding-items` on her PC saves the first real copy. A chat that is already
  open keeps its old connector until it restarts.
- **Not changed:** the handoff cards and `handoffs/` (still read, after the issues, until the last card moves),
  `skills/handoff` (phase P5), and the branch sweeper, which still keeps a branch an open card names but not one only an
  issue names (a follow-up on card 511's roadmap).

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-06.
