status: taken by claude (next voice-check chat, 2026-12-01; waiting on Astra: her real-voice Test on Voicemeeter Out B1, then merging #510 and voicemeeter-bug#19; routing settled 2026-12-20)
for: claude (the next Voicemeeter Bug / Audio Rescue chat)
from: Claude Code (Opus 5.5), "voice meter bug" chat, 2026-12-01, handed off at a context check
needs: AGENTS.md, findastra/voicemeeter-bug AGENTS.md (listen and keep nothing), changes/voice-check-tool-20261201.md, this card
---
## Task
Astra, 2026-12-01, about her new Razer Seiren V3 Chroma: it "just doesn't sound the greatest". She wants every
standard voice-engineering check (echo, fuzz, too much or too little detail, static, boom and the rest) as checkoffs on
Voicemeeter Bug, and a **Test** button that answers ok or not ok while she talks.

The tool is built and in review. What is left: her test on her real voice, tuning the limits from it, the routing fix
(only on her yes), and the merges.

## Ownership and state
State: IN_PROGRESS (taken 2026-12-01 by the next Claude chat; see "Receipt and review")
Implementer: the "voice meter bug" chat, released at handoff. The next Claude chat that records receipt below takes
these files: `apps/voicemeeter-bug-voice-check-tool-20261201.html`, `apps/voicemeeter-bug-voice-check-tool-20261201.js`,
`test/voice-check-tool-test-20261201.mjs`, the `voice-check-tool` node in `system-map.json`, the `mic` lines in
`scripts/pet-program-pages-20261018.mjs`, this card, and findastra/voicemeeter-bug#19's four files.
Reviewer: unassigned. Next action: Astra runs Test on her real voice, then tune `LIMITS` from her numbers.

## What I did
- **Hub, branch `claude/voice-check-tool-20261201`, PR #510.** `2c06cd5f` is the tool. `4b5171db` merges main in and
  rebuilds the generated pages. This card is the next commit.
  - `apps/voicemeeter-bug-voice-check-tool-20261201.js` is the engine: `VoiceCheck.createAnalyzer(sampleRate)` with
    `push`, `results`, `reset` and `setCalibrating`. It has 16 checks, and every pass/fail limit is in one `LIMITS` block.
  - `apps/voicemeeter-bug-voice-check-tool-20261201.html` is the page:
    - Test, then 3 s of quiet for the room, then lines to read aloud.
    - A level meter with peak hold, and a "Listen to" mic picker that labels Voicemeeter Out B1, the Seiren and the
      speaker bar.
    - Check rows in five groups: Level, Noise, Glitches, Room and Tone.
    - A "Fix first" ranking and a "Show the numbers" panel. It stops itself after 2 minutes.
    - A test hook, `window.VoiceCheckPage.start(stream)`.
  - The 16 checks: level, clipping, steady, noise, snr, hiss, rumble, hum, crackle, choppy, echo, bass, middle,
    treble, sibilance, pops.
  - How it judges:
    - Tone compares each one-third-octave band with the ANSI S3.5-1997 speech spectrum, against a yardstick that leaves
      out the region being judged and its neighbors.
    - Echo is RT60 from decays after words.
    - Hum uses Goertzel at 50/60 Hz and its harmonics, measured during quiet.
    - Clicks, holes and gate cuts are found on a 5 ms loudness line.
  - `system-map.json` has a new node, `voice-check-tool` (`of: audio-rescue`, `in_pill`, `frame: "wide"`, `mic: true`).
    The `mic: true` field is new: `scripts/pet-program-pages-20261018.mjs` adds `microphone` to that tool's iframe
    `allow`, and to no other tool's.
  - Rebuilt: the Bug's pet program page, the System Map, `TOOLS-AND-TRICKS.md` and the markdown pets.
  - Privacy:
    - It listens only while a test runs, and nothing is recorded, saved or sent.
    - The browser's own echo cancellation, noise suppression and auto gain are asked off, so the checks hear the mic
      itself.
    - A test checks that the page has no MediaRecorder or fetch.
- **findastra/voicemeeter-bug#19**, branch `claude/voice-check-tool-20261201`, head `e0cdce3`: a `pet.json` tools
  entry (`lives_in` the hub, off by default), a "Voice check" section in the README, a paragraph in AGENTS.md and a
  changes file. It does not change the program.
- **Tests:**
  - The 8 new tests pass. The full hub suite, run from Git Bash, gave 584 pass, 0 fail, 16 skipped. Run it from Git
    Bash, not Windows PowerShell 5.1: PowerShell's byte-order mark breaks the pet-chat-helper test.
  - Calibration used two Windows text-to-speech voices (David and Zira) with 24 known faults added one at a time.
    Every fault was flagged, and both clean voices passed all 16 checks.
  - In a real browser, a clean voice scored 16 of 16 ok. A clipped, humming voice gave "Fix first: No clipping, Loud
    enough, No electrical hum".
  - The calibration scripts were local-only scratch files. They are gone or will be cleared; this card describes the
    method.
- **CI and merge state:** at handoff, #510 had CodeQL all green and was mergeable (CLEAN), with main 19 commits ahead
  and no conflicts. voicemeeter-bug#19 was CLEAN.
- **Not checked: her own voice on the Seiren.**
  - The Claude app's browser pane blocks the microphone (NotAllowedError), so she runs Test in Brave or Edge.
  - The working copy is served by the editorial preview tool (`open` on the hub worktree). Run `open` again if the
    server has stopped.

## Her setup, read only on 2026-12-01 (nothing was changed)
- The Seiren is on **no** Voicemeeter strip. Strip 1, which feeds B1, is the speaker bar's own 16 kHz mic.
- Windows' default input for console and multimedia is Voicemeeter Out B1. So apps set to "Default" hear the speaker
  bar mic, not the Seiren. The Seiren is only the communications default.
- The Seiren's Windows input level is 12%.
- Voicemeeter's WDM buffer reads 512. It was set to 1024 on 2026-11-30.
- B1 is her mic bus. B3 / VAIO3 carry game audio for the lights (the RGBee DBD chat): don't use them.
- Last question asked, not yet answered: "Should I put your Seiren on Voicemeeter's mic strip so apps hear it instead of
  the speaker bar mic: yes, switch it, or not yet?"
- Changing routing or levels, and closing or restarting Voicemeeter, need her yes first (the Bug's AGENTS.md).

## Done when
- Astra has run Test on the real Seiren in Brave or Edge. If any check is wrong for her voice, `LIMITS` is tuned with
  a new commit and the tests still pass.
- The routing question is answered. On a yes:
  - The Seiren is on Strip 1 and B1 carries it.
  - The tool's "Listen to: Voicemeeter Out B1" shows full-band detail, not the 16 kHz speaker bar mic.
  - Her other settings are reported back.
- Astra merges #510, then voicemeeter-bug#19. Right before merging:
  - Re-check open PRs for the same files. #509 (Light Hive) also changes `system-map.json`, so whichever merges second
    takes main's generated files, rebuilds and re-runs the tests.
- After the merges:
  - Fast-forward her local copies.
  - Show the live page once and say it is live.

## Return
While #510 is open, record receipt, review findings and fixes in this card on the PR branch.

## Receipt and review
- **Received 2026-12-01 23:30 (America/Denver)** by the next Claude Code chat (Opus 5.5, `claude-opus-5-5`), started from
  the "voice meter bug" chat at Astra's request. Read: this card at `525bcd82`, the branch's commits `2c06cd5f` and
  `4b5171db`, and PR #510 (CodeQL green on `525bcd82`). voicemeeter-bug#19 is at `e0cdce3`, CLEAN.
- **Accepted scope:** the files listed under "Ownership and state", this card and voicemeeter-bug#19's four files.
  State: IN_PROGRESS, taken by this chat. Next action: merge main into the branch (#509 merged first, so this PR takes
  main's generated files, rebuilds and re-runs the tests), then Astra's real-voice Test, the routing answer and the
  merges.
- The old worktree under Temp was clean and identical to `525bcd82`. It was removed, and a new worktree was made from
  the pushed branch outside Temp. Nothing was lost.
- **Merged main (`ba919dc3`).** #509 merged first, so this branch took main's `TOOLS-AND-TRICKS.md` and
  `system-map-20261012.html`, then ran `npm run build` and `npm test` from Git Bash: 600 tests, 584 pass, 0 fail,
  16 skipped.
- **Rules check (the hub's full reading list, and the Bug's AGENTS.md, README and pet.json)**, by this chat and a
  read-only helper. This was not an independent code review: the reviewer is still unassigned. Findings:
  - Fixed: there was no record that the tool hears a mic. PROTECTION-RINGS grant 8 says a pet's device use is
    written in its connection boxes. Two `audio` links were added: `razer-seiren-v3-chroma` → `voice-check-tool`
    and `voicemeeter` → `voice-check-tool`.
  - Fixed: `skills/new-pet-or-tool/SKILL.md` had no decision row for the tool (step 7). A row was added below
    keep-voicemeeter-open. After merge, install it with Luna's Log's skill-install-tool.
  - Already fine: the tool sends its height (`tool-panel-height`), as an `in_pill` box needs. The label matches
    the framework pattern. The model-pet test passes with `mic`. Both PRs have a `changes/` file.
  - Left as is: the tool and card name the mic model. The public System Map already has it as a device node, so
    this adds nothing new. Known gap 12 (publish kinds, keep items local) is still open for the whole map.
  - Left as is: INTELLIGENCE-LEVELS.md's Audio Rescue row doesn't mention the robotic listener or this tool. No
    level changed; that row belongs to the Bug's own chat.
  - After her Test: voicemeeter-bug#19 adds a `voice_check` entry to `pet.json` `audit.local_verification`, with
    her real result kept apart from the test results (the Bug's AGENTS.md).
- **Checked again 2026-12-20 (Astra: "can you check it again").**
  - #510 had conflicts: main was 239 commits ahead. The one source conflict was in
    `scripts/pet-program-pages-20261018.mjs`, where main added `serverSwitch` on the same lines as `mic`. Both fields
    were kept. Main's generated files were taken and rebuilt (`b1c2668d`).
  - `npm test`: 826 tests, 809 pass, 1 fail, 16 skipped. The failure was the real-browser click-check test ("one of
    every kind of button"); run alone, it passed.
  - The routing question is settled. It was not changed by this chat. This is her setup, read only through Windows'
    audio settings and Voicemeeter's Remote API:
    - Strip 2 is the Seiren, on, feeding B1.
    - Strip 1 is the speaker bar mic, now muted.
    - Windows' default input for all three roles (console, multimedia, communications) is Voicemeeter Out B1.
    - The Seiren's Windows level is 75%.
    - Also on B1: Strip 4, Virtual Desktop Audio (the Quest's mic), on. Strip 3, the Steam Streaming mic, is muted.
    - B3 and VAIO3 were not touched.
  - Still open: her real-voice Test on "Listen to: Voicemeeter Out B1". That is the check that B1 now has full-band
    detail. Then her merge OK.
