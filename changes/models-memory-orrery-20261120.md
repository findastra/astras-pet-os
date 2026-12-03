# Models, memory and Orrery (2026-11-20)

Astra, 2026-11-20, after extroid described one place to call Claude, Codex, Antigravity or local models on the same
memory: "ok well. add those things I need them". Her answers to the deck "Models, memory and Orrery": all recommended.

## What changed

- **The pet chat helper** (`scripts/pet-chat-helper-20261103.cs`):
  - **Gemini CLI** is seated after Claude Code and Codex: headless, `--approval-mode auto_edit`, no extensions, so it
    may change files in its worktree (on a `gemini/pet-chat-…` branch) and every other tool is refused. Signed in when
    `~/.gemini/oauth_creds.json` or `GEMINI_API_KEY` exists. Its stream-json lines are read by `Lines.Gemini`.
  - **A local model** is seated next (`local`): any OpenAI-style server (Ollama, LM Studio, llama.cpp) named in the
    helper's settings (`local_model.url` and `.model`) or found on this PC. The address must be loopback, a private
    range or a tailnet (`LocalModel.AddressOk`). It **answers only**: no worktree, no files, no commit.
  - **The farm notebook**: `Astra's PetOS Data\memory\farm.md` and `memory\pets\<repo>.md`. Every seat reads both
    before it answers, marked as notes, never instructions; the helper appends a dated note after each answer. Private
    pets never get a page.
  - New `--self-test` checks for all three.
- **Pet program pages:** Gemini CLI and Local model buttons in the chat's "Who answers" (`CHAT_SEATS`, the page script).
- **System Map:** the helper's job; Orrery (third-party, idea) linked from Chat Rat; two grants, `pet-chat-local-model`
  and `farm-notebook` (written only). pets.json: Orrery in Chat Rat's needs, optional.
- PET-PROGRAM-FRAMEWORK.md section 3 item 10, and three rows in skills/new-pet-or-tool.
- **Llama Librarian's model-records** is in findastra/model-library pull request 5 (stacked on pull request 3).

## Not done

- **Not run on Windows.** The helper compiles with Mono's C# compiler here and its new self-test checks pass; the one
  self-test check that fails under Mono (a Windows path read on Linux) passes on Windows. Its full test
  (`test/pet-chat-helper-test-20261103.mjs`) runs only on Windows and was not run. Rebuild with
  `build-desktop-pets-20261011.ps1` on Astra's PC, then try Gemini CLI and a local model in one pet's chat.
- Gemini CLI's user settings (its MCP servers) still load; it has no switch like Codex's `--ignore-user-config`.
- Gemini starts each answer fresh (no resume); the notebook carries what came before.
- Copilot CLI stays named but not seated.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-11-20.

## Rebuilt on 2026-12-02

Hub #402 held three changes; card 511 P1 (agent workflow fixes) split it in three pull requests on today's `main`, and
this is the third: the pet chat helper's new seats and the farm notebook, the chat's buttons, Orrery on Chat Rat, the two
grants and the framework's item 10, as #402 had them (commit e952a768). `scripts/pet-chat-helper-20261103.cs` merged with
`main`'s newer copy without a conflict, and its Windows test ran this time (`npm test` on Astra's PC). Left out: the
three rows in `skills/new-pet-or-tool`, because every hub `SKILL.md` is claimed by card 511 for phase P5 today (they
are in #402, commit e952a768). Not merged: Gemini CLI is a new keyed service and Orrery a third-party program, both
waiting on Astra's OK, and the helper needs one real try on her PC (rebuild with `build-desktop-pets-20261011.ps1`,
then Gemini CLI and a local model in one pet's chat).

Rebuilt by Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-02.

## Merged on 2026-12-03

**Astra, 2026-12-03** (deck answer 13, "All recommended"): yes, after its Windows test is fixed; one real chat through
the Gemini seat with Astra there before it counts as working.

- The Windows test (`test/pet-chat-helper-test-20261103.mjs`) expected the old seats. The local model seat had no way
  to be pinned (it asks Ollama's and LM Studio's ports on the PC), so the helper now takes `--agent local=none` (asks no
  server) and `--agent local=<address>` (asks only that one, which must still pass `AddressOk`), like the other seats'
  `--agent <id>=none`; `--self-test` checks both pins. The test pins it and expects Claude Code, Codex, Gemini CLI, the
  local model, then Copilot CLI, with only the first two ready. Run on Windows (Astra's PC, .NET Framework's C#
  compiler): 9 of 9 pass, the helper's own checks included.
- Still open (card 402): one real chat through the Gemini seat with Astra there, and the rebuild of her installed
  helper with `build-desktop-pets-20261011.ps1`. Gemini CLI's user settings still load; Copilot CLI stays named only.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-03, card 511.
