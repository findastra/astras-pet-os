# voice-check-tool, a new Audio Rescue tool (2026-12-01)

Astra, 2026-12-01, about her new Razer Seiren V3 Chroma: "it just doesn't sound the greatest ... all the standard
things that you would check for a voice engineering ... need to be like checkoffs in a toolkit on voice meter bug. And
like, I want to click test and then get a response, okay or not okay, like as I'm talking."

- apps/voicemeeter-bug-voice-check-tool-20261201.html: a Test button, a level meter, "Listen to" (any microphone, or
  Voicemeeter Out B1, which is what apps set to Voicemeeter hear) and sixteen checks in five groups. Each one turns
  ok, close or not ok while she talks, with the number it measured and what to do:
  - Level: loud enough, no clipping, steady volume.
  - Noise: quiet room, voice above the noise, hiss or static, low rumble, electrical hum.
  - Glitches: crackles or dropouts, a gate chopping words.
  - Room: echo.
  - Tone: bass (boomy or thin), middle (muddy, boxy or nasal), detail (muffled or too sharp), harsh s sounds, mic pops.
  It starts with 3 seconds of quiet to hear the room. It stops itself after 2 minutes.
- apps/voicemeeter-bug-voice-check-tool-20261201.js: the listening engine. It compares her voice's long-term spectrum
  with the standard speech spectrum (ANSI S3.5-1997) third-octave by third-octave. It looks for hum at 50/60 Hz and
  harmonics, measures how fast sound dies after words (ring time, RT60), counts clicks, holes and gate cuts, and keeps
  every limit in one `LIMITS` block so they can be tuned on her real voice.
- Privacy, the Bug's rule since 2026-11-08 ("listen and keep nothing"): it hears the mic only while a test runs. It
  records, saves and sends nothing. It asks the browser to turn off its own echo cancellation, noise suppression and
  auto gain, so the checks hear the mic itself.
- system-map.json: the tool under Audio Rescue (`in_pill`, `frame: "wide"`). A new `mic: true` field lets this tool's
  iframe ask for the microphone. scripts/pet-program-pages-20261018.mjs adds `microphone` to `allow` only for such a
  node. The rebuilt pages are the Bug's pet program page, the System Map, the markdown pets and TOOLS-AND-TRICKS.md.
- test/voice-check-tool-test-20261201.mjs: made-up voices with one known fault each (too quiet, clipped, hum, noisy
  room, clicks, a gate) must fail the matching check, and a clean one must pass. A second check confirms the page has
  no way to record or send sound.

Checked beyond the tests: two Windows text-to-speech voices with 24 known faults added one at a time (boomy, thin,
muddy, boxy, nasal, muffled, phone-like, too bright, sibilant, pops, echo at three room sizes, ...). Every fault was
flagged and both clean voices passed. In a real browser (the editorial preview), the page turned a clean test voice 16
of 16 ok. A clipped, humming one came out "Fix first: No clipping, Loud enough, No electrical hum". The Claude app's
browser pane blocks the microphone, so her own test runs in her browser.

Claude Opus 5.5 (claude-opus-5-5), 2026-12-01.
