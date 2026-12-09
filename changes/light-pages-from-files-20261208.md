# Light pages opened from a file go to the server's copy · 2026-12-08

Light Hive with OpenRGB 1.10.1 (rgbee#43, installed 2026-12-08) refuses every request whose Origin is `null`. A page
opened from its file sends that, and so does a sandboxed frame on any website, so the server cannot tell the two apart
and refuses both. The pages still work when the server itself serves them (under `/light-hive/`), but Deck Duck's knob
tools and the desktop pet's double click open the hub's files, so those pages could no longer reach the lights.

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
  its "Refresh". Its note for the page says it goes there by itself. Clicks are judged as before.
- `test/light-pages-from-files-test-20261208.mjs` (new): every page that reads the address file is on its list and
  reaches the server's file from where the hub sits; opened from a file with a fresh address (the file's own text,
  run), each goes once to the server's copy and asks nothing; with a stale address, one "from the future" or no file it
  stays and asks nothing; served or previewed it never moves and asks only the server; no page's script throws. RGBee's
  pet page goes once to the server's copy, looks again every 5 s while the server is off, and never follows an address
  that is not a Light Hive page on 127.0.0.1. The pages read their `?query` and `#place` only to carry them along: the
  server lets any website open its pages because none of them acts on either. Against main's pages, 24 of its 44
  checks fail.
- `test/click-check-test-20261019.mjs`: a real-browser case for a page that moves by itself (run on a PC; CI skips the
  browser cases).
- `test/public-safety-test-20261014.mjs`: the new test is a loopback fixture (made-up 400xx ports only).

Reviewed by Codex (two reviews of the first version, on the pull request); this version answers both.

Deck Duck's half (findastra/deck-duck, 0.14.2): RGBee's tools on the second knob open at the server's address instead of
as files.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-08.
