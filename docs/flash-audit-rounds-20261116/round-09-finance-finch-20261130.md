# Round 9: Nest Egg — Finance Finch

[All rounds](README.md) · Stage: **registered** · Repo: [findastra/finance-finch](https://github.com/findastra/finance-finch)
(private) · audited `main` at `415534e` · Flash Audit, 2026-11-30

Astra, 2026-11-19: "let's roll through the easiest ones first and get going. I want to do one item at a time." Item 9
was next after round 8. Astra, 2026-11-30: "Yes, round 9". All 72 checks were run in the matrix's order. Only what is
not a pass is listed. Nest Egg turned out to be the same case as round 8 (Health Hummy), so the fixes match.

## How it was checked

- **The Run's checks:** the auditor run again for item 9 alone today, with Goldfish's preflight from her PC. It wrote
  only its ledger, in a scratch folder. It found 5 things: A10, A16, A18, A15 and A55, the same five as round 8.
- **The page checks:** `checkPage` compared Nest Egg's pet program page with the Model Pet Program. Nothing differs. A49
  still waits on the redraw.
- **By hand:**
  - **The repo:** `AGENTS.md`, `CLAUDE.md`, `SECURITY.md`, README and `pet.json`, its two open pull requests and its
    branches, its tag and release.
  - **The hub:** the hub's copy of the desk, `pets.json`, the tool lists, the markdown pet and the retired names.
  - **The PC:** Nest Egg has no folder on this PC (Everything was not running, so the usual folders were searched by
    hand). Mine Mole's card 003 names it (see A35).
  - **Width:** the desk and the pet program page, in the browser pane at 390 and 768 px: no sideways scroll.

## Missing, Incorrect and Not verified

| Check | Result | What was found | Fix |
|---|---|---|---|
| ⚪ A10 Website route | Missing | The desk is already on the hub's public site: `apps/finance-finch-20261008.html` opens (200), and the README links to it. But `pets.json` registers no `interface_live_url` for it (it has `app_url`), so the Run finds no program address. The same as rounds 8 and 14. | 🔵 Round 8's decision 3, now for three pets: register that copy as its address? Finance Finch is one of the two private pets kept out of the public lists, so this is yours. |
| ⚪ A15 README and credit (Goldfish's) | Incorrect | The first line is the retired credit line. The Credits section said "Made by Astra." and "The pet artwork is copied from Astra's PetOS", but since 2026-10-18 the pictures live only in the hub. The README never said that its job (reading bank, savings and investment balances) is not built yet. | First line: already fixed in [finance-finch#7](https://github.com/findastra/finance-finch/pull/7) (2026-10-20, one line, still merges cleanly). The rest: [finance-finch#10](https://github.com/findastra/finance-finch/pull/10). The desk's own footer still says "Made by Astra.", as 16 of the hub's desk copies do; that is one pass over every desk, not this round. |
| ⚪ A16 Metadata and self-audit | Missing + Incorrect | `pet.json` had no `framework`. `source` opened `tree/v0.1.1-20261009`, a tag that was never made (404). `release_tag` still names that tag. `updated` was 2026-10-09. The one real tag is `v0.1.0-20261008` (commit `8c184fb`, with a release), which `pets.json` names as `source_tag`. | [finance-finch#10](https://github.com/findastra/finance-finch/pull/10): `framework` says the hub's page is built to the framework and the desk is not yet. `source` opens commit `031b001`, which the README and the desk's footer already name (200). `updated` is 2026-11-30. 🔵 The tag: round 8's decision 2. |
| 🔵 A07 Program name/version | Incorrect | The README never named the program. Its second heading was the pet's name, and the text under it described only the income-and-spending desk. | [finance-finch#10](https://github.com/findastra/finance-finch/pull/10): that heading is now "Nest Egg" (from `pet-programs.json`), with its job. The version, `0.1.1-20261009`, matches everywhere. |
| 🔵 A18 Official tool and trick inventory | Missing | There are no tools anywhere: none in `pet.json`, 0 native tools on the page, and `TOOLS-AND-TRICKS.md` leaves the private pets out. The lists agree. The page shows three planned tricks (self-audit, play-with, care-for). `INTELLIGENCE-LEVELS.md` suggests a daily read-only account sync. | 🔵 Which tools it gets is yours. |
| ⚪ A55 Pictures | Missing | The README shows one picture, the desk (2026-10-17). The pet and its pet program page would show Finance Finch. | Waits on the redraw, then on card 026 (pictures you take). |
| ⚪ A57 Current names only | Incorrect (held) | `pet-app` is in `AGENTS.md` ("Repository topic") and in `pet.json` (`kind`, `hub.topic`). | Waits on #256, as in round 1. |
| ⚪ A35 Handoff and unresolved work | Incorrect | 2 pull requests are open. #7 (credit) is mergeable. #6 (`homepage`, 2026-10-19) is mergeable, but nothing reads that field, the same as Data Dealer's #9 and Health Hummy's #6, and it conflicts with #10 on the `updated` line. No other branches are left over. Mine Mole's card 003 (2026-10-09) asks Nest Egg to plan for mining income, but only if you decide to mine, so it stays open. | 🔵 Merge #10 and #7 and close #6? |
| Art: A01, A02, A03, A04, A05, A61, A49 | Waits on the redraw | | Checked on the new drawings when they land. |
| A08, A11, A12, A19, A20, A21, A22 (live), A23, A24, A25, A27, A28, A29, A30, A32, A37, A38, A40, A42, A43, A50, A58 | Not verified | These need you there (a click, a sign-in, a live seat), a live tool run, or a pass of their own. | 🔵 Next Active Flash Session. |

Everything else passed. That is the 19 page checks that match the template (A49 waits on the art and A22's live part
is not verified), plus A59, A06, A09, A13, A14, A17, A26, A31, A33, A34, A45, A54, A56 and A72 (no server yet, which
A72 allows), with A53 (no folder on this PC) and A36 (the tutorial is The Farm's) not applying. Out of 72: 35 pass, 8
Missing or Incorrect, 7 waiting on the art and 22 Not verified.

## Decisions waiting on you

1. Merge [finance-finch#10](https://github.com/findastra/finance-finch/pull/10) (this round) and
   [#7](https://github.com/findastra/finance-finch/pull/7) (credit), and close
   [#6](https://github.com/findastra/finance-finch/pull/6) (`homepage`)? The same as round 8's decision 1, which
   still waits too.
2. The `v0.1.1-20261009` tag: round 8's decision 2 now covers three pets (Portfolio Puffer, Health Hummy, Finance
   Finch). Make it, or drop `release_tag` from the three `pet.json` files?
3. Register the hub's public copy of the desk as the program's address (`interface_live_url` in `pets.json`): round
   8's decision 3, now for Finance Finch too.

<sub>Flash Audit, 2026-11-30, Claude Opus 5.5 (`claude-opus-5-5`). Checks were read-only. Nothing was clicked for you,
launched or signed in to.</sub>
