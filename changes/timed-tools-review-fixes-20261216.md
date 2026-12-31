# The timed tools after ChatGPT's review of hub #618, rounds 1 to 6 · 2026-12-16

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

## Round 3

ChatGPT's round 3 (`gpt-6.2-astra`, read only, on the change since round 2) found 1 Must fix and 5 Should fix at
`391e4c2e`. It counted round 2's points 4, 5, 6 and 8 as fixed, and 1, 2, 3 and 7 as partly fixed. Astra, 2026-12-17:
"Fix, then round 4". All six are fixed below. None needed a job object, a handle the helper keeps or a keeper, so
Astra's 2026-12-07 decision stands.

- **1. A run's end and digest are saved only over its own record** (Must fix 1). A record is the run's own while it has
  the run's start time and process number (no number, before it was noted), or while no record is there. If another
  run's record has taken its place, that record stays as it is, nothing is written to the tool's digest, and the log
  says so. That run then holds the timed tools, and a full Run, as any run that may still be going does. An end saved at
  a later look is checked the same way, and while the state cannot be read, the digest waits with the end.
- **2. A digest still owed holds its own tool** (Should fix 2). A tool whose last digest is not written yet does not run
  again until it is, because its run's record is the only place that keeps the text. The log says so once. The other
  tools still run.
- **3. Test cleanup waits for each run to end** (Should fix 3). The lifeline goes first, and a test's helper is stopped
  only once its run has ended by itself and been noted, so taskkill is never handed a number that may belong to another
  program by then. A run still going ten seconds later fails the test.
- **4. The tree's PowerShell waits through its own process object** (Should fix 4), not by the sleeper's number, and
  stops waiting once the lifeline is gone.
- **5. The tests read `ps`'s start time as a span too** (Should fix 5). A process whose span lies inside the time it was
  started in is the test's own. One whose span crosses that time's edge cannot be told apart: it counts as the test's
  own, and the failure says so.
- **6. Times in old records must be exactly as the timed tools write them** (Should fix 6), as `toISOString` gives
  them. `"0"`, a time without milliseconds or a date in words is not taken for a time, so a record with one is a record
  the timed tools cannot check, and it holds them.
- **Checked:** `test/timed-tools-test-20261207.mjs`, 37 tests (34 before). New: a run whose record another run's
  replaces while it starts, a run that ends while the state cannot be read, and a tool whose last digest is still owed.
  The cleanup test checks the start-time span, and the record test four more odd times. The full `npm test` on this PC
  (Windows 11, Node 24): 843 tests, 842 passed, 1 skipped, none failed, and nothing was left running afterwards.
  GitHub's tests run them on Linux.

## Round 4

ChatGPT's round 4 (`gpt-6.2-astra`, read only, on the change since round 3) found 2 Must fix and 3 Should fix at
`f5f66e03`. It counted round 3's points 4, 5 and 6 as fixed, and 1, 2 and 3 as partly fixed. Astra, 2026-12-22: "Fix
all five". All five are fixed below, each with a test that fails on `f5f66e03`. None needed a job object, a handle the
helper keeps or a keeper, so Astra's 2026-12-07 decision stands.

- **1. A look that finds another run's record starts nothing** (Must fix 1). When a look finds that a run the last
  helper left is over, but its record is another run's by then, that run holds the timed tools in the same look, and it
  is checked at the next one. Just before a tool is chosen, the look reads the state again, and nothing starts while any
  record there may be of a run that is still going, such as one put there while the look was checking.
- **2. A full Run waits for a run whose record took the place of an end still waiting to be saved** (Must fix 2). Such
  an end hides its tool from a full Flash Audit Run only while the record there is still its own run's. Another run's
  record in its place holds a full Run, even before the next look.
- **3. A run's digest is written only once its end is saved** (Should fix 3). Its end is saved first, with its digest's
  text in it, and only over its own record; then the digest is written; then the record says so. A run whose record is
  another run's by then writes neither, and the log says so. An end that cannot be saved yet waits with its digest.
- **4. A new run's record replaces only a record checked in the state it is saved into** (Should fix 4). Just before a
  tool starts, it is checked again in the state its new record is written into: nothing starts while that state shows a
  run that may be going, and a new run replaces only a record that is due and owes no digest. Otherwise the log says it
  was not started, and it is looked at again at the next look.
- **5. Test cleanup that runs out of time stops the run through the test's own handle** (Should fix 5). Every run the
  tests start goes through a spawn that keeps its handle. A run still going when cleanup's wait is over is stopped
  through that handle, by Node's own stop, never by its number. The helper is stopped only once it has noted that run
  as over, and then the test fails and says why.
- **What is left:** the helper is meant to be the only program that writes these files, and only one runs on a PC.
  Without a lock that every writer keeps, a check and the write after it are still two steps, so only a second writer
  of these files, such as a hand edit while the helper runs, could slip a record in between. Each of those gaps is now
  a few lines of code with no wait in them, and every decision is made on the record the write replaces. If another
  run's record and digest arrive just after a run's end was saved and before its digest is written, that digest is
  still written, and the log says the record is another run's now.
- **Checked:** `test/timed-tools-test-20261207.mjs`, 41 tests (37 before). New: a look that finds a run's record
  replaced while it checks that run, a digest written only once its end is saved, a record that owes its digest put in
  place while a tool is being chosen, and cleanup that runs out of time. The test of a run that ends while the state
  cannot be read now asks about a full Run before the next look. Each of the five fails on `f5f66e03` at the line it is
  for. With `test/flash-audit-test-20261108.mjs`, 48 of 48 pass on this PC (Windows 11, Node 24). The full `npm test`:
  847 tests, 846 passed, 1 skipped, none failed, and nothing was left running afterwards. GitHub's tests run them on
  Linux.

## Round 5

ChatGPT's round 5 (`gpt-6.2-astra`, read only, on the change since round 4) found no Must fix and 2 Should fix at
`7e74c4b3`. It counted round 4's points 1, 2, 4 and 5 as fixed, and point 3 as partly fixed. Astra, 2026-12-25: "Fix,
then round 6". All three are fixed below (1 to 3). Points 4 to 6 are additions that ChatGPT did not ask for: 4 and 5 are
for the same kind of fault as point 1, and 6 is about the tests.

- **1. A digest still owed is written from its record as it is at that moment** (round 4's Should fix 3). A look read
  the state once, then wrote every digest still owed. Now each record is read again just before its digest is written,
  and what is written is what that record owes then. A run whose record was replaced, paid or removed since the look
  began writes none, so a newer digest is never written over by an older one.
- **2. The log says whether a replaced run's digest was written** (Should fix 1). If a run's record is another run's by
  the time its digest is noted, the log says either that the digest was written, or that it could not be written and is
  not tried again. It said "written" in both cases before.
- **3. Cleanup stops a stand-in that ignores its lifeline, even one that has not noted itself yet** (Should fix 2). That
  test now cleans up through the handle it keeps, and waits for the run to end before its folder is removed. (That wait
  has a limit, and the folder went even when it ran out: round 6, point 3.)
- **4. A look reads a record again after it has looked up its run's process.** That takes a second or more, and the look
  then wrote for the record as it was before: a note over a newer digest, or its own end over the one the run's own
  helper had saved meanwhile. A record that changed in that time now stays as it is, with its digest. Nothing starts in
  that look, and the record is checked at the next one. So round 4's note on what is left was wrong to say that none of
  these gaps had a wait in it: this one did.
- **5. An end that a look makes gives way to one saved for that run since.** A look that finds a run over makes its end
  from the record it read. If the helper that ran the tool has saved the run's end since, that end now stays, and its
  digest is the one left in place. Before, the look's end replaced it, and the tool ran again an hour later. The rule is
  in `putEnd`, the one place that saves ends, so it holds as a run is let go, for an end that waited because it could
  not be saved, and as a digest is noted as written. The other way round nothing changes: the helper that ran the tool
  knows how it ended, so its end still replaces a look's.
- **6. Four tests wait longer for their programs to start.** Each waits until six programs are up, one of them started by
  a PowerShell. On a busy PC that took up to 37 seconds, about as long as the wait lasted there, so a full run could fail
  for no other reason. The limit was 30 seconds and is now 90.
- **A fresh read before round 6.** ChatGPT could not run on 2026-12-25, so another Claude (Claude Opus 5.6), which had
  not seen the reasons above, read the change first. It is no other provider's review, and does not count as one. It
  passed the change at `3db04abd` with six Nits. Five are fixed here: point 5's rule was only in one of its three
  places; the log said that a lost digest was written when another run's was, and that a removed record "stays as it is";
  a comment; and faults planted in the new lines that no test noticed. Its runs also showed that the log could name the
  wrong writer of an end, so it now names none. The sixth is older and stays: while the state cannot be saved, a due tool
  says at every look that it was not started.
- **What is left:** only a second writer of these files could still slip a record in, between a record's last reading
  and the write right after it, with no wait in between. ChatGPT accepted that in its round 5.
- **Checked:** `test/timed-tools-test-20261207.mjs`, 46 tests (41 before). New: a digest still owed whose record changed
  since the look began, a record replaced just as its digest is written, a record that changes while its run is looked
  up, an end that waits while the run's own helper saves one, and an end saved just as a look lets its run go or writes
  its digest. Each fails on `29047d20` at the line it is for. Point 3 was shown once on a copy of its test whose wait
  runs out at once: the stand-in was still running after the old cleanup, and not after the new one. For point 6, twelve
  such tests at once pass. Fifteen faults planted in the new lines, one at a time, are each noticed by a test. In 7,500
  random schedules of several helpers at once no older record or digest was put over a newer one; at `3db04abd` that
  happened in 116 of 1,500. (Those two checks were run by hand, and are not in this repo.) The full suite on this PC
  (Windows 11, Node 24): 852 tests, 851 passed, 1 skipped, none failed. GitHub's tests run them on Linux.

## Round 6

ChatGPT's round 6 (`gpt-6.2-astra`, read only, on the change since round 5) found no Must fix and 2 Should fix at
`cd4d79ac`. It counted round 5's points 1 and 2 as fixed, and point 3 as partly fixed. Astra, 2026-12-31: "Fix, one last
check". All three are fixed below. The first two are older than round 5's fixes, and were about words: nothing extra
started, and each run's own digest ended up in place.

- **1. What a look found and said of a run is kept with that run's record** (Should fix 1). It was kept by tool: what
  the last look found of a run it waits on, and what the log and the digest last said of it. When another run's record
  took its place, and the answer was the same, the note in the digest kept the first run's start time and process
  number, the log never named the second run, and a full Run was told what had been found of the first. ChatGPT saw it
  after a state that could not be read; it also happened between two looks with no trouble at all. Now all of it is of
  one record, and a look forgets it once that is not the tool's record any more, or the run is let go. Another run
  counts as not checked until a look has checked it, and is then logged and noted as itself.
- **2. The log follows the digest that could not be written, not the next one of that tool** (Should fix 2). It said
  "its digest is written now" of the next digest written for the tool, even another run's. Now it remembers whose digest
  could not be written, and says so only once that one is written, by this helper or by another (the run's record then
  says so). When its record is replaced, removed or changed by hand so that it owes no digest, the log says once that
  this digest is not tried again. While a run's end still waits to be saved with its digest, nothing is given up.
- **3. A test's folder is removed only if its cleanup found that everything had ended** (round 5's Should fix 2). When a
  step of the cleanup fails, such as the wait for a stopped program, the folder stays, and the failure names it. Two
  other cleanups now wait until the programs they stop have ended.
- **A fresh read before the last check.** The last check, by a reviewer from another provider, is still to come. Another
  Claude (Claude Opus 5.6), which had not seen the reasons above, read these fixes and the merge of `main` (`f96a9e85`)
  first. It is no other provider's review, and does not count as one. It found one Should fix and three Nits, all
  fixed here: when someone had ended a run by hand in the state file, the log still said that its digest was written;
  what was said of a run was not forgotten at once when the run was let go; a line that no test guarded; and a test whose
  made-up process number could have reached the real stop. In the merge it found nothing lost from either side.
- **What is left:** the same as after round 5. One line of the log is still said once for each tool, not for each run:
  that its next run waits until its last digest is written. It can be missing for a later run, but never wrong.
- **Checked:** `test/timed-tools-test-20261207.mjs`, 51 tests (46 before). New: another run's record in the place of one
  that is waited on; what the log says of thirteen tools whose digests could not be written; and the folder that stays.
  Each of these three fails on `cd4d79ac` at the line it is for. Two more guard what held already: a digest whose run's
  end still waits, and an end saved only over its own run's record. Forty-three faults planted in the new lines, one at
  a time, are each noticed by a test. In 14,400 random schedules, with up to two helpers looking at once, every note,
  log line and answer was of the run it names, and the log said what became of each digest that could not be written;
  on `cd4d79ac` that went wrong in 888 of 1,600. (Those two checks were run by hand, and are not in this repo.) The
  full suite on this PC (Windows 11, Node 24): 857 tests, 856 passed, 1 skipped, none failed. GitHub's tests run them on
  Linux.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-16, 2026-12-17 and 2026-12-22. Claude Opus 5.6 (`claude-opus-5-6`),
2026-12-25 and 2026-12-31.
