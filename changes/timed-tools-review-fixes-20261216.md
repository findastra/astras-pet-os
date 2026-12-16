# The timed tools after ChatGPT's review of hub #618, rounds 1 and 2 · 2026-12-16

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
    so, and that programs it started may still be running. (Round 2, point 5, below, says it only as far as is known.)
  - The number lookup stays as written: Astra turned the job object down on 2026-12-07. One request at a time leaves
    only the one that is out when the root ends, and the code says so.
- **4. Linux start time** (Should fix 4). The clock is read once `ps` has answered, so a slow `ps` makes a start time
  late, inside the minute the check allows, never early. (Round 2, point 6: now a span.)
- **5. Digests** (Should fix 5). `writeDigest()` says whether it wrote. A digest that could not be written is written
  at a later look, without running its tool again, and the run's record says `unwritten` until then. The "waiting on
  the last run" note counts as said only once it is written. (Round 2, point 3: its text now waits in the record.)
- **6. The tests' cleanup** (Should fix 6, round 5's Should fix widened). Each stand-in notes every process as it
  starts it: its number, and the moments just before and after. Cleanup stops a noted process only while its number
  still belongs to a process that started in that moment. A process still running ten seconds later fails the test.
  Cleanup runs as node:test's after hook, so it never hides a test's own failure. (Round 2, point 2: cleanup no longer
  stops anything.)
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

## Round 2

ChatGPT's round 2 (`gpt-6.2-astra`, read only, on the change since the merge) found 2 Must fix and 6 Should fix at
`de03a83a`, and said round 1's points 7 and 8 and the `processInfo()` Nit are fixed. All eight are fixed below. None
needed a job object or a handle the helper keeps: Astra's 2026-12-07 decision stands.

- **1. A record that does not say whether its run is going** (Must fix 1).
  - A tool's number is noted only in its run's own record: the one saved just before it started, still `launching`,
    with this run's start time. If that record was changed or removed meanwhile, the run is stopped, as when its number
    cannot be saved, and the number is written nowhere else.
  - A run's end is saved whole, so its week's time, its try and its start time are never lost.
  - A record that does not say `running: false` (a number without `running`, or no record at all) holds every timed
    tool, and a full Run too, until a chat looks at it. Its digest says so.
  - A record without a number is let go on Windows only when each value is that of a run that is going (a try from 1
    to 3, ISO times, nothing of an end), not only its keys.
- **2. The tests stop no process by its number** (Must fix 2; replaces point 6's stopping). Every process a stand-in
  starts watches a lifeline file in its test's folder and ends by itself once the file is gone. Cleanup removes it, then
  only waits. A process still running ten seconds later fails the test if its start time says it is still the test's
  own. The tests stop their own processes only through the handles they keep.
- **3. A digest that cannot be written waits in its run's record** (Should fix 3; changes point 5). Its text stays in
  the state file (`digestOwed`) until the digest and the record are both written, so a helper started later writes it
  too. Nothing is written from a state that cannot be read. `GET /timed` leaves the text out.
- **4. A run the last helper left ends like this helper's own** (Should fix 4). An end that cannot be saved is kept and
  saved at a later look, and nothing starts until then.
- **5. A stopped run's note says only what is known** (Should fix 5; changes point 3's note).
  - A root that ends while a stop request is out is noted once that request is answered, 15 seconds at most.
  - Unless taskkill said it stopped everything, the note says programs the tool started may still be running.
  - It says Node stopped the root itself only when Node's own stop reached it.
- **6. A slow `ps`** (Should fix 6; changes point 4). The start time is a span, from when `ps` was asked (a second more,
  for its whole seconds) to when it answered. A span that reaches both inside and outside the minute the check allows
  is "cannot tell", and the run waits.
- **7. Every long-lived test process can stop itself before it starts** (Should fix 7). The lifeline is made before
  anything starts, so a process stopped before its note was written still ends, and cleanup reads the notes again while
  it waits.
- **8. `/run` decides once** (Should fix 8). The Flash Audit helper's `begin()` either starts the full Run or says why
  not, so `/run` never answers "already going" for a Run that did not start.
- **Checked:** `test/timed-tools-test-20261207.mjs`, 34 tests (32 before). New: a stopped run's note in six cases, and
  a record that does not say whether its run is going. The cleanup, state, digest, restart, record and Flash Audit Run
  tests cover the rest. The full `npm test` on this PC (Windows 11, Node 24): 840 tests, 839 passed, 1 skipped, none
  failed, and nothing was left running afterwards. GitHub's tests run them on Linux.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-16.
