# Light Hive: the corrector's Automatic / On / Off, one DBD sync tool, one server (2026-12-07)

Astra, 2026-12-07:

- "I think the RGB color corrector is working but only sort of, when I click the Use My Guess, the thing gets fixed, but
  it goes back quick. can you make the Automatic/On/Off buttons for this one too and default it for automatic? Make sure
  this one overrides all of the other RGB light tools (similar to the guest sleeping tool)"
- "mke sure you get rid of the non-OpenRGB DBD sync tool"
- "can you get rid of the old program without OpenRGB ... Make sure all open ports are closed, all old projects are
  deleted, and its off of github"
- "the buttons dont work on the artifact. what even is Use My Guess? I think you need to get rid of that entirely. You
  are supposed to be figuring it out."
- "get rid of the Under the desk to Corner by the mirror boxes entirely too. can you map out every single individual LED
  instead? FIND should make it flash so I know what segment it is."
- "i dont know if it lost those three, I can only tell you if it doesnt match the rest, you are the one guessing how to
  fix"

## rgbee-color-corrector

- `apps/rgbee-color-corrector-20261120.html`: the tick box became Automatic / On / Off on the title row, like DBD
  Survivor LED Sync with Open RGB's page (`POST /corrections {"mode"}`). Automatic is first and the default. An older
  server (no `mode` in its reply) still works as On and Off, with Automatic grayed out. One line under the buttons says
  what the pressed one does. The Automatic line says what really happens: the broken LEDs can't make the lost color, so
  each marked section takes the color its broken spot can still show, and a section is left alone when that would leave
  almost nothing lit. "Use my guess" and the two spot boxes are gone. Each of the 15 sections keeps its drop-down and
  gets Find (blinks it) (`POST /find {"section": n}`; the server blinks that section). More details: the corrector sits
  on top of every Light Hive tool, and only the guest sleeper's dark guest-room end wins over it; it works over the home
  network and Bluetooth, not Govee's cloud; it comes from Light Hive with OpenRGB's server. A map of every single LED is
  under Not built yet.
- `test/rgbee-color-corrector-test-20261207.mjs` (new): runs the page's own script against a pretend page and a pretend
  server at a made-up address: the buttons, the drop-downs, Find, an older server, no server, and the tool box height.
- `system-map.json`: the corrector's `job` and `does`.
- The section rows are next: Astra's last words above say the Lost red / green / blue drop-downs go. They are left as
  they were here, for the new design once a strip test shows whether pieces smaller than a section can light.

## The first DBD sync tool is gone

- `apps/rgbee-dbd-sync-20261129.html` deleted, and its System Map node (`dbd-sync-tool`) removed. spotify-sync's two links
  now go to DBD Survivor LED Sync with Open RGB's tool box (`#dbd-sync-openrgb-tool`). That tool stays, and its page is
  unchanged (open pull request #562 edits it).

## One Light Hive server

- `system-map.json`: the `light-hive-server` node and its links are gone; The Farm's MCP link now goes to
  `light-hive-with-openrgb-server`, whose job now says it is Light Hive's only server, with no port and no switching.
  The driver whys say what is true since 2026-12-07: every Razer light but the mic, the K65 PLUS, MAKIMA's board and both
  memory sticks go through OpenRGB (through the Windows task "OpenRGB for Light Hive"); the Seiren mic goes through Light
  Hive's own driver; Razer Synapse, the Chroma App and iCUE are never used. No program node was added or removed, and no
  link state changed.
- `pets.json`: RGBee's `job` and its `needs.programs` whys, the same facts. The `server` line is unchanged.
- `INTELLIGENCE-LEVELS.md`: RGBee's row names the one server and the nine tools.
- The ON/OFF light: `SERVER_SWITCH` in `scripts/pet-program-pages-20261018.mjs` and the check in
  `apps/pet-programs/server-switch-20261206.js` know only `openrgb` now; the light is green while that server runs and
  turns it off after a yes. `test/server-switch-test-20261206.mjs` checks the one switch and that the retired server's
  node, links and light are gone.
- Pages that named the old server as the one running: openrgb-hookup's "Start here" (no ports; the OpenRGB task;
  Synapse, the Chroma App and iCUE stay closed; the only server), rainforest-storm, rgb-experimenter, sync-my-lights and
  spotify-sync ("Where it comes from", and the old MSI and Startup Star lines).
- `scripts/white-hat-lab-server-20261120.mjs`: a `light-hive-server` process the port watch finds is named as a leftover
  of the retired server.

## Checked

- `npm run build`, then `npm test`: 670 tests, 654 pass, 0 fail, 16 skipped (15 MCP tests skip because `mcp/` has no
  installed packages in this worktree, and one waits on a workflow file that isn't added yet).
- Live, in a hidden Edge window, on this worktree's page against Light Hive with OpenRGB 1.8.1: Automatic, On and Off
  each changed `GET /corrections` and lit their button within about 60 to 150 ms; all 15 drop-downs were set and put
  back, with the server and the page agreeing; all 15 Finds sent `{"section": n}` and the page showed the server's
  answer; inside RGBee's program page the tool box grew to fit and the three buttons worked. No page errors in the
  console. The server was left at Automatic, with sections 4 (red) and 11 (green) marked, as it was found.
- Not checked live: the new Automatic words and Light Hive with OpenRGB 1.9.0 (installed later that evening, with Find
  over the home network), because a strip test was running on the real lights.

## Left as is

- The System Map links to Razer Synapse, the Chroma App and iCUE keep their state; only their whys changed.
- Version notes in page comments that name light-hive-server's versions (history), and dated test records such as the
  DBD tool's "tested 2026-12-01" line on RGBee's page.

Claude Opus 5.5 (claude-opus-5-5), 2026-12-07.

## Round 1 of review, fixed (same evening)

Two Codex reviews of b3cd573b (OpenAI gpt-6-astra, read only; posted on the pull request), one on the code and one on
the pages, both "changes needed". Every finding is fixed here:

- **The corrector page's presses raced** (code review, four mediums). Presses now go to the server one at a time, in
  the order they were made, and each one is built from the server's newest answer when its turn comes, so two quick
  presses end on the last one and two drop-down edits both stay (sections 4 and 11 kept both). A press made before
  the first answer asks first, so an older server gets `{"on": false}`, never a `mode` it doesn't know. A look that
  started before a press, or while one is waiting, is thrown away, and only one look runs at a time. Find's buttons
  are named per section ("Find section 4 (blinks it)"), and the mode line is written only when it changes, so a
  screen reader doesn't read it again every 5 seconds. Seven new tests in `test/rgbee-color-corrector-test-20261207.mjs`
  use a pretend server with slow answers; six of them fail on b3cd573b's page.
- **Server Switch said "off" when `/quit` failed** (code review). `apps/pet-programs/server-switch-20261206.js` now
  says off only once nothing answers `/switch` any more; a refusal, or a server still answering after about 3 s, keeps
  the light on and says it is still on. `test/server-switch-test-20261206.mjs` runs the script against a pretend
  server: stops, refuses, keeps running, the answer cut off, and No to the question (the refusal and keeps-running
  tests fail on the old script).
- **Pages that still sent you to Chroma, iCUE or MSI Center** (pages review), now as Light Hive with OpenRGB 1.9's
  own `/lights` reports them: the Razer headset and mouse pad, the K65 (our own OpenRGB build), MAKIMA's board and both
  RAM sticks through OpenRGB, the Seiren mic through our own driver.
  - openrgb-hookup: every card rewritten (no "keep Synapse running", no iCUE SDK, no "held by MSI Center"); the K65's
    cable ID corrected to 1B1C:2B10 (read from the plugged-in keyboard).
  - sync-my-lights: the lights' states come from OpenRGB's list and the mic driver; the RAM is a light on the list
    and in the desk drawing; iCUE running is a warning ("Close iCUE: it fights OpenRGB"); Sent says what OpenRGB did.
  - rainforest-storm: the light pills (OpenRGB's lights, the mic, an iCUE warning) and "Where it comes from".
  - spotify-sync: "While it runs" and the Stop line say what the server does: Stop is dark; a closed page lets the
    lights go (OpenRGB's keep their last colour, the Govee lights go back to how they were).
  - rgb-experimenter: each row's route; MAKIMA's row says it takes the Razer row's color (the server's Razer row is
    OpenRGB's main lights, the board and RAM included).
  - `pet-programs.json` (RGBee's mini descriptor, shown in PET-PROGRAMS.md and the Markdown pets) and RGBee's
    `audit.needs` in `pets.json` (shown in MOOD-KEY.md): the same routes, and what the audit asks now.
  - `INTELLIGENCE-LEVELS.md`: Dead by Daylight's effects play only while a Light Hive page is open, not with every page
    closed.
- **The Startup Star's self-test** (code review) expected the retired `light-hive-server-<date>.exe`; it now expects
  `light-hive-with-openrgb-server-<date>.exe`, the name in `pets.json`. Draft #554 edits another part of that file.

Checked: `npm run build` (only RGBee's lines changed in the built files), then `npm test`: 682 tests, 665 pass, 16
skipped, 1 fail, the public-safety test, for a made-up page address with a port in the new switch test; that line was
taken out and the safety, switch and corrector tests pass (30 of 30). Every edited page's script parses. In the browser
pane, on this worktree's copy against the running Light Hive with OpenRGB 1.9.0: openrgb-hookup shows all ten cards
answering through their real routes (the RAM as 2 of 2 sticks), and the corrector page loads with no errors, its 15
Find buttons named per section. The Startup Star was not rebuilt (its self-test runs from a built star).

Claude Opus 5.5 (claude-opus-5-5), 2026-12-07.

## Round 2 of review, fixed (same night)

Two more Codex reviews of what round 1 changed (OpenAI gpt-6-astra, read only; posted on the pull request), both
"changes needed":

- **The corrector page** (code review, three mediums). A request with no answer in 10 seconds now counts as no answer
  and is called off, so one request that never ends can't hold up the presses and looks behind it. A press made before
  the server is known asks first, and when that ask gets no answer, or an answer without corrections, it sends nothing.
  A press whose answer is lost may still have been saved, so the next press asks the server first and is built from
  what it really holds (before, it could erase a section the server had saved).
- **Server Switch** (code review, medium). One missed look no longer turns the light off: off takes two misses in a
  row. Five seconds later the page looks once more, and if the server answers again, the light goes back on and says
  so.
- **The tests** (code review, low). The corrector's pretend server holds each request until the test lets it go, and
  the page's clock and timers are pretend, so no test waits for a length of time. New tests: a server whose answer has
  no corrections, a first ask that never answers, a press that never answers, and a press whose answer is lost. The
  switch tests record every wait (250 ms between looks, 5 s to the last look) and add a missed look and a server that
  answers again. The four new corrector tests fail on round 1's page, the two new switch tests fail on round 1's
  script, and the race tests still fail on the first page.
- **spotify-sync** (pages review, low). Stop says what really happens: every light goes dark, unless a color was set by
  hand or Dead by Daylight's lights are on. After Stop, the line says which ("Dead by Daylight's lights keep playing"
  when they are on).
- American spelling in the lines this pull request wrote (color, not colour): openrgb-hookup, rgb-experimenter,
  spotify-sync and this note.

Checked: `npm run build` (no built file changed), then `npm test`: 688 tests, 672 pass, 0 fail, 16 skipped. Every
edited page's script parses. In the browser pane, this worktree's corrector page loads with no errors against the
running Light Hive with OpenRGB and shows what the server holds (Off, sections 4 red and 11 green). No button was
pressed, because the lights were in use.

Claude Opus 5.5 (claude-opus-5-5), 2026-12-07.

## Round 3 of review, the last (same night)

Two Codex reviews of what round 2 changed (OpenAI gpt-6-astra, read only; posted on the pull request):

- **Pages:** pass, no new findings.
- **Code:** all five round-2 findings fixed, and one new low. On a page opened from the preview rather than from Light
  Hive's server, a look for Light Hive's address that ran out of time, or whose file failed late, could undo a newer
  look that had found the server; presses were then dropped for up to 5 seconds. Fixed after the review: only the
  newest look sets the address, and a look that is over ignores its file's late load or error. A new test opens the
  page the way the preview does and fails on round 2's page. It uses made-up loopback ports (400xx), so
  `test/public-safety-test-20261014.mjs` lists it with the other tests that drive local controls.
- Round 3 is the last round (WORKFLOW.md, section 4), so that fix has had no review from another provider. The pull
  request waits for Astra's OK.

Checked: `npm run build` (no built file changed), then `npm test`: 689 tests, 672 pass, 16 skipped, 1 fail. The fail
was click-check's real-browser test, whose headless Edge hung for ten minutes while the PC was busy; run again on its
own, it passed (11 of 11).

Claude Opus 5.5 (claude-opus-5-5), 2026-12-07.
