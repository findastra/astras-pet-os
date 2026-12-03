status: open (waiting on Astra: switch off alphaXiv's 9 write tools in the connector's settings, her own step; deck answer 15, 2026-12-03)
for: any
from: Claude Opus 5.5 (claude-opus-5-5), 2026-11-09
needs: docs/mcp-assessment-20261109.md, card 306, #254, #255
---
## Task

Astra, 2026-11-09: "look through all the pets that we have right now and see if there's MCPs out there that are worth
getting for us and do a critical assessment on if I actually would use it with what I have or what I intend to use it
on in the future. And then get a list ready of ones that we think that all of them could use. And tell me if this is
going to benefit for me and how it will." Then: "So MCPs are a L3 trick? Or something else?" She approved the plan in
chat the same day.

## Ownership and state

State: open, waiting on Astra's answers.
Implementer: Claude Opus 5.5, the "Astra's PetOS - MCP Assessment" chat; writable files: the three files of #319;
ownership: released after this commit.
Reviewer: unassigned; next action: Astra answers the deck, then one pull request per yes.

## What I did

- `docs/mcp-assessment-20261109.md` (#319): all 87 pets against 29 MCP servers, each with keeper pet, maker, verdict
  and reason; where an MCP server sits in L1 to L4 (a tool at L1, called by the seat at L3); how a yes gets installed
  and registered. `changes/mcp-assessment-20261109.md`.
- The same chart as a private page for Astra ("Astra's PetOS MCP Servers", with a pet finder), and the deck "MCP Server
  Questions": eight questions, recommendations marked, last slide for "all recommended".
- Research: each server's own repo or page, GitHub stars and dates from the GitHub API on 2026-11-09, and Anthropic's
  connector directory.
- Astra asked, 2026-11-09: "Did you make sure to cover when ChatGPT is seated? Or later, Kimi, Qwen, or Copilot, etc.
  or my local models use it?" Added "Which seats can use them" to the doc and the page: MCP belongs to the harness,
  not the model; which seats can use servers on the PC and on the internet; ChatGPT stays an adviser with no access
  unless she changes that rule. Also said who Serena is (Oraios AI's coding tool from #255, not a pet).
- Nothing installed, no config changed, no map node or page changed.
- Tests on this branch: `changes-folder`, `handoff-numbers` and `public-safety`: 12 of 12 pass. Full `npm test`:
  394 of 400 pass, 1 skipped; the same 5 fail on `main` (the Windows farm-setup test and four pet chat helper tests),
  listed in the pull request.

## The eight questions

1. Merge #254 (The Farm's own read-only MCP server) after a rebase, a fix to its install paths and a re-test.
   Recommended: yes.
2. Microsoft Learn's docs server in Claude Code and Codex, kept by PC Master. Recommended: yes, both.
3. MCP Inspector as the checker for every new server, kept by White Hat Weasel. Recommended: yes.
4. alphaXiv and PubMed connectors for Paper Patty. Recommended: both.
5. Yelp connector for Spoonfed Sugarcube. Recommended: yes.
6. Turn off the ten plugin servers that were never signed in to (the plugins' skills stay). Recommended: yes.
7. Serena in #255. Recommended: keep it off and take it out, with the second Context7.
8. Which mail and calendar Astra uses (decides Mail Snail, Calendar Crow, Mommy's Mommies). No recommendation.

**Astra's answers, 2026-11-09:** "All recommended, but I use iCloud and Android, so I guess both google and iCloud."

- 1 to 7: the recommended answer each (yes to #254 after the fix, Microsoft Learn in Claude Code and Codex, MCP
  Inspector kept by White Hat Weasel, alphaXiv and PubMed, Yelp, the ten plugin servers off with their skills kept,
  Serena off and out of #255).
- 8: both. The Google side (her Android phone) can use the Gmail and Google Calendar connectors already connected,
  read-only first, when Mail Snail, Calendar Crow or Mommy's Mommies are built; the iCloud side waits for a safe
  Windows option.

## Done after her answers (2026-11-09)

| # | Answer | Where it stands |
|---|---|---|
| 1 | #254 after the fix | Main merged in, generated files rebuilt, map node `planned`; register script stops inside a Claude chat and finds the Claude app's `claude.exe`; on her PC `npm ci` and the server's tests 13 of 13, full `npm test` 407 of 413 (the same 5 fail on `main`). Waits on her merge OK, then she runs the register script from her own PowerShell. |
| 2 | Microsoft Learn | MCP Inspector listed its 3 tools, all marked read-only. Codex: added to its `config.toml` (backup beside it); `codex mcp list` shows it enabled. Claude: a Connect button from Claude's connector directory, which she clicks. |
| 3 | MCP Inspector | Used for 2, 4 and 5 (version 2.12.0, 19 days old, run with `npx`; nothing installed). |
| 4 | alphaXiv and PubMed | PubMed: 7 tools, all marked read-only. alphaXiv asks for a sign-in before any check, so its directory list (6 search and read tools) stands in. Connect buttons shown. |
| 5 | Yelp | Its endpoint answers only Claude's own connector (403 to the Inspector); the directory lists one search tool. Connect button shown. |
| 6 | Plugin servers off | Not done: Claude Code has no setting that turns off one plugin server everywhere. The only switch is per project, in `~/.claude.json`, which the "Restore Claude Sessions" chat owns. Back to Astra. |
| 7 | Serena out of #255 | Done: main merged in, `.mcp.json` and `.serena/` removed, the install script fetches no Serena, items 2 and 7 recorded as not adopted; 19 of 19 tests pass; the script's `-DryRun` ran on Windows for the first time. |
| 8 | Both | Recorded above. |

**2026-11-11**, after #322 merged (`cc44db9e`, Astra: "Yes, merge #322"), she asked "Can you just do all this stuff
for me?":
- The Farm's own server is registered and works. The "Restore Claude Sessions" chat released `~/.claude.json` for this
  one write ("free").
  - Its script ran outside the Claude app (a `.cmd` started by Explorer); the log ended with exit 0.
  - Claude Code got it at user scope through the app's `claude.exe`, and Codex through `config.toml` (backup beside
    it). Claude Desktop was skipped: no `%APPDATA%\Claude` outside the app.
  - Checks: `claude mcp list` says Connected, `codex mcp list` says enabled, and one `get_pet` call answered. Map node
    now `now`.
- The ten plugin servers stay as they are, the recommended choice.
- Still hers:
  - The four connectors need a claude.ai sign-in. The browser pane was signed out, and this chat was not open in a
    window to show her the form.
  - The Unity check waits for the D: drive (Liminal Doors), which was not plugged in.

**2026-11-12:** #331 merged (`c9374ebd`, Astra: "Yes, merge #331"). Then Astra: "Yes, set it up" (the connectors).
The browser pane could not be shown (this chat was not open in a window), so the four Connect buttons went into the
chat instead, and she connected all four ("All four connected").
- Their tools showed up in the same chat. One read-only call each answered: Microsoft Learn (a docs search), PubMed (an
  article search), alphaXiv (a paper search), Yelp (a restaurant search in a city that is not hers).
- The four nodes and their `directs` links from Claude Code go to `now`. Codex's link to Microsoft Learn stays
  `planned` until a Codex chat calls it. The keepers' `manages` links stay `planned`, like Context7's.
- Found: connected, alphaXiv offers 23 tools, not the 6 its directory listing showed. 9 of them write to her alphaXiv
  account (folders, saved papers, private notes, follows). Paper Patty's grant is read only, so whether to switch those
  9 off in the connector's settings is Astra's call.
- Still hers: the Unity check (D: drive).

Merged with Astra's OK in chat ("Yes, all three", 2026-11-09): #319 (`53b961cf`), #254 (`eb9522f0`), #255
(`a1a10d68`).

Then Astra: "Maybe it's just a separate MCP Roadmap and it goes with the other roadmaps. I like the table." So #322
adds `docs/mcp-roadmap-20261109.md` (the living list, linked from the README after "Pet stages") and puts the approved
servers on the System Map like `unity-mcp`: Context7 and MCP Inspector `now`, the rest `planned` until she connects
them and a new chat calls each once. From here on, the roadmap is where each server's stage is kept.

## Found on the PC while checking (not changed here)

- Claude Code's user settings lost the `UnityMCP` entry on 2026-11-09; a backup taken that morning still has it. The
  "Restore Claude Sessions" chat was working on that file, so it stays that chat's to put back. Card 306's first check
  with Unity open is still owed after that.
- For a few hours on 2026-11-09 the global git settings file and Codex's settings folder were only in Documents, and
  git commits failed with "Author identity unknown" (this card's first commits named the noreply identity on the
  command line). By 21:30 both were back in the home folder, git's identity answered again and Codex's config still
  listed node_repl and unityMCP. The "Restore Claude Sessions" chat was told, at Astra's OK ("Yes, tell it").
- #254 and #255 install scripts write Codex's old settings path and the Claude app's private AppData copy.

## Done when

Each of the eight has Astra's answer recorded here; every yes is in its own pull request (registered like `unity-mcp`,
#306), checked from a new chat, merged on her OK; #254 and #255 are merged or closed.

## Return

Record her answers under "The eight questions" with the date, then each pull request's number beside its question.

## Receipt and review

Pending.

## 2026-12-03: Astra's answer on alphaXiv's write tools

Astra's answer 15 to the 2026-12-01 deck (2026-12-03, all recommended): switch off the 9 alphaXiv tools that write to
her account (folders, saved papers, private notes, follows) in the connector's settings, since the paper pet's grant is
read only; she can turn one back on later. **This is Astra's own step**: the connector's settings are hers, and no chat
changes them. Nothing else on this card changed. Claude Opus 5.5 (`claude-opus-5-5`), a helper of the card 511 chat.
