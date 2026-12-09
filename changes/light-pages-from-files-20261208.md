# Light pages opened from a file go to the server's copy · 2026-12-08

Light Hive with OpenRGB 1.10.1 (rgbee#43, installed 2026-12-08) refuses every request whose Origin is `null`. A page
opened from its file sends that, and so does a sandboxed frame on any website, so the server cannot tell the two apart
and refuses both. The pages still work when the server itself serves them (under `/light-hive/`), but Deck Duck's knob
tools and the desktop pet's double click open the hub's files, so those pages could no longer reach the lights.

Issue #637 and pull request #638 (2026-12-08), asked for from the RGBee chat. Astra's own words for it were not passed
on to the chat that made it, so none are quoted here.

What changed:

- The nine light pages that find the server through its address file (`apps/rgbee-*.html`: Spotify sync, DBD sync,
  guest sleeper, sync my lights, rainforest storm, RGB experimenter, color corrector, OpenRGB hookup, APC64 light
  player): opened from a file, a page asks the server nothing. Once the address file says the server runs (fresh, on
  127.0.0.1 or localhost), the page goes to the server's own copy of itself, once (`location.replace`, keeping its
  `?tool=` and `#place`). A page the server or a preview serves stays where it is. The rainforest storm looked for the
  server only on Play; opened from a file, it now looks at once, like the others.
- `apps/pet-programs/server-switch-20261206.js`, on RGBee's pet page (the page the desktop pet's double click opens from
  its file): opened from a file, it reads the same address file and goes to the server's copy of the pet page, keeping
  its `?query` and `#place`; while the server is off it looks again every 5 s. The tool frames inside then come from
  the same address as the page, so their heights still reach it.
- Fresh means the server wrote the address in the last minute and not "in the future" (a clock set back since), on all
  nine pages and RGBee's pet page. The color corrector lets only its newest look that is not over send the page on.
- `scripts/click-check-20261019.mjs`: the tester never lets a page reach a program on this PC. A page that goes to one
  by itself, not after a click, now stays where it is (stopped as `Aborted`, not `BlockedByClient`), so its own buttons
  are still clicked; before, on a PC where Light Hive runs, it was left with the browser's error page and clicked only
  its "Refresh". Its note for the page says it goes there by itself. Clicks are judged as before. The tab that looks
  where a link goes (for a link to a page's `#place`) had no such guard: a link to RGBee's pet page would have followed
  the pet page's move to the server, whose tool frames then ask it things. That tab now refuses every request to a
  program on this PC and every request that sends something, as the page's own tab does, and keeps a page that moves
  itself, so the `#place` is looked for on the page itself. A page kept as it starts to leave never fires its load
  event (the browser stops loading a page that starts to leave), so in both tabs the tester now counts it as opened,
  instead of waiting 20 s for that event and reporting "the page never finished opening": on Astra's PC, with Light
  Hive running, every light page got that finding and the run took six times as long. On such a page, a click that
  does nothing on the copy the tester kept is now "could not tell", not "goes nowhere": the copy the page goes to,
  where that button asks the server, is never opened. A pet program page is judged as before: RGBee's goes to the
  server's copy too, but a pet program page does the same from a file as from the server, and the Flash Audit reads
  its lights (row A48). On Astra's PC, with Light Hive running, RGBee's ten pages (the nine light pages and the pet
  page) now give 1 broken finding, where main's copies give 20. That one is the same in both: the headless browser
  fails to load the rainforest storm's sound file when Play is pressed. The 19 that go are buttons that only ask the
  server (the color corrector's "Find", spotify-sync's "Start the show"), and every other verdict is the same. On
  GitHub, where no page leaves, nothing changes.
- `test/light-pages-from-files-test-20261208.mjs` (new): every page that reads the address file is on its list and
  reaches the server's file from where the hub sits; opened from a file with a fresh address (the file's own text,
  run), each goes once to the server's copy and asks nothing; with a stale address, one "from the future" or no file it
  stays and asks nothing; served or previewed it never moves and asks only the server; no page's script throws. RGBee's
  pet page goes once to the server's copy, looks again every 5 s while the server is off, and never follows an address
  that is not a Light Hive page on 127.0.0.1. The pages read their `?query` and `#place` only to carry them along: the
  server lets any website open its pages because none of them acts on either. Against main's pages, 24 of its 44
  checks fail.
- `test/click-check-test-20261019.mjs`: a real-browser case (run on a PC; CI skips the browser cases). A page moves
  itself, as the light pages do, to a program the test runs on a free port: the page counts as opened and stays, its
  button is clicked, a button that only asks the program is "could not tell", a link to its `#place` finds the place
  in about a second, the same page inside a frame is stopped too, a pet program page that moves is judged as before,
  and no request reaches the program from any tab or frame. Every older or partial click-check fails it: main's and
  this pull request's first version (requests reach the program), the new guard alone ("the page never finished
  opening"), the opening fix alone (requests reach the program), both without "could not tell", and "could not tell"
  without the pet program page exception.
- After the last review round (Codex's round 3), in click-check and its test: the tab that looks where a link goes
  loads no frames, since a frame from another site runs in a process of its own, which that tab's guard does not
  reach, and looking where a link goes never needs one; and every check knows more spellings of this PC (the same
  addresses mapped into IPv6, the "any" addresses, localhost ending in a dot). Unit tests cover both and fail on the
  reviewed version. The page's own tab has the same gap for frames from other sites, as it had before this change.
- `test/public-safety-test-20261014.mjs`: the new test is a loopback fixture (made-up 400xx ports only).

Not solved here (Codex's round 3): sync my lights keeps its scenes, extra lights and their colors in the browser's
storage for the address it was opened from, and the DBD page keeps its device list the same way. Light Hive's copy is
another address, with storage of its own, so what was saved while a page was opened from its file does not show there,
and while Light Hive runs, the file copy moves on before its "Export backup" can be pressed. Nothing is deleted: the
file copy shows it again whenever Light Hive has been off for a minute. Deck Duck 0.14.2 opens Light Hive's copy too.
How to bring it over is Astra's choice.

Reviewed by Codex on the pull request: two reviews a round, at most three rounds, each posted there word for word.

Deck Duck's half (findastra/deck-duck, 0.14.2): RGBee's tools on the second knob open at the server's address instead of
as files.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-08.
