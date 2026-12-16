# The timed tools after ChatGPT's review of hub #618, round 1 · 2026-12-16

By Claude Opus 5.5 (`claude-opus-5-5`) for Astra, hub #618 (card 511, finding E4), handoff #624. Astra, 2026-12-16:
"Yes, fix here".

#618's second reviewer (ChatGPT, `gpt-6.2-astra`, read only) found 3 Must fix, 4 Should fix and 1 Nit at `057369ed`;
Codex's round 5 left 1 Nit. All nine are fixed, in #624's order, after main was merged in (`46fe4e8c`). The rest of
`changes/file-master-timed-20261207.md` still holds.

- **1. A run's record is saved before its tool starts** (Must fix 1). It carries a key of its own, `launching`, until
  the tool's process number replaces it, so a helper started later never reads it as a record from before #618.
  - A record without a number is let go at once only on Windows, where its tool ended with its helper, and only in one
    of three shapes, matched by their exact keys: this helper's own while starting, #617's, and the job-object build's.
  - Elsewhere it waits, and its digest says the record names no process to check. A record in any other shape waits.
- **2. State that cannot be read or saved** (Must fix 2). Only a state file that is not there starts a new schedule.
  One that cannot be read, or is not the timed tools' state, holds every timed tool, is left as it is, and the log
  says why once.
  - Nothing starts unless its record was saved first.
  - A run whose number cannot be saved is stopped at once: a helper started later could not check it.
  - A run's end that cannot be saved is saved at a later look, and nothing starts until then.
- **3. Stop requests one at a time** (Must fix 3). The next `taskkill` goes out only after the last has answered, 15
  seconds later, and none once the root has ended. Node's own stop of the root, through the handle it holds, also
  waits for that answer.
  - `stopTool()` now says whether taskkill worked. When it did not, and Node ended the root alone, the run's note says
    so, and that programs it started may still be running.
  - The number lookup stays as written: Astra turned the job object down on 2026-12-07. One request at a time leaves
    only the one that is out when the root ends, and the code says so.
- **4. Linux start time** (Should fix 4). The clock is read once `ps` has answered, so a slow `ps` makes a start time
  late, inside the minute the check allows, never early.
- **5. Digests** (Should fix 5). `writeDigest()` says whether it wrote. A digest that could not be written is written
  at a later look, without running its tool again, and the run's record says `unwritten` until then. The "waiting on
  the last run" note counts as said only once it is written.
- **6. The tests' cleanup** (Should fix 6, round 5's Should fix widened). Each stand-in notes every process as it
  starts it: its number, and the moments just before and after. Cleanup stops a noted process only while its number
  still belongs to a process that started in that moment. A process still running ten seconds later fails the test.
  Cleanup runs as node:test's after hook, so it never hides a test's own failure.
- **7. A full Flash Audit Run waits for the timed tools** (Should fix 7), as they already waited for it. It waits
  while one of them runs, while a run a stopped helper left may still be going (not checked yet, still going, or
  cannot tell), or while their state cannot be read.
  - The helper's `/run` answers 409 with `busy` and the reason.
  - The page shows the reason, and Run can be pressed again.
  - `GET /timed` shows the reason as `held`.
- **8. The weekly proposal's short line** (Nit) said it scans. It reads the digest of that day's 17:00 scan. Pages
  rebuilt.
- **9. `processInfo()`'s comment** (round 5's Nit) says a missing part reads as "cannot tell" unless another part rules
  the process out.
- **Checked:** `test/timed-tools-test-20261207.mjs`, 32 tests (27 before). New: the `launching` record at the moment of
  spawn, state that cannot be read or saved, a digest written late, a late `ps`, one stop request at a time, the
  cleanup's own check, and a full Run against the timed tools. With `test/flash-audit-test-20261108.mjs`, 39 of 39
  pass on this PC (Windows 11, Node 24), and nothing was left running afterwards. GitHub's tests run them on Linux.
  The full `npm test` result is in #618.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-16.
