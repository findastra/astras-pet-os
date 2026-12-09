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
- `test/light-pages-from-files-test-20261208.mjs` (new): every page that reads the address file is on its list; opened
  from a file with a fresh address, each goes once to the server's copy and asks nothing; with a stale address it stays
  and asks nothing; served or previewed it never moves and asks only the server. RGBee's pet page goes once to the
  server's copy, looks again every 5 s while the server is off, and never follows an address that is not a Light Hive
  page on 127.0.0.1. The pages read their `?query` and `#place` only to carry them along: the server lets any website
  open its pages because none of them acts on either. Against main's pages, 14 of its 42 checks fail.
- `test/public-safety-test-20261014.mjs`: the new test is a loopback fixture (made-up 400xx ports only).

Deck Duck's half (findastra/deck-duck, 0.14.2): RGBee's tools on the second knob open at the server's address instead of
as files.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-08.
