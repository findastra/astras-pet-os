# spotify-sync: the mouse pad follows any part, and the bass line's hits show · 2026-12-10

Astra, 2026-12-10, listening with the show on: "why cant I set the mouse pad to any of the other Follows options?",
then "mouse pad needs to have cool patterns on it too". Since 2026-11-28 ("the mouse pad i just want metronome, nothing
else") the page showed the mouse pad's Follows as a fixed "Metronome" and put it back on Tempo, once per load, if it was
set another way. light-hive-server already plays the pad on any part: off Tempo it draws it like the Razer mic and
headset (its part's flashes, the white strobes, rainbow moments and one-color moments).

`apps/rgbee-spotify-sync-20261127.html`:

- the mouse pad has the same Follows menu as the other lights, and a Ping-pong side that shows only in Ping-pong. Tempo
  (the metronome) stays its default. On Tempo its tick and BPM show under it as before; on another part they don't;
- the page no longer puts the pad back on Tempo, and Random mix picks the pad's part too;
- the pad's note says what Tempo and the other parts do;
- each part's hit count comes from `live.hits` (the hits that lit the lights) instead of `live.hit_stages`. The bass
  line's hits come from its notes' own tracker, not the rise stages, so its count always said "0 hits" (the server had
  counted 605 by then). The tooltip still lists the stages where there are any.

`test/rgbee-spotify-sync-mouse-pad-test-20261210.mjs` checks the menu, that nothing puts the pad back on Tempo, and where
the counts come from.

## The wall line's new looks (lands with rgbee's Light Hive with OpenRGB 1.11.0)

Then, the same evening: "we need more interesting patterns and waves and bouncey things on the strip". Light Hive with
OpenRGB 1.11.0 (rgbee) draws five new wall line looks, and the page names them:

- **Bouncing balls**: each hit throws a ball up the line, higher the louder; it bounces lower each time. Up to three.
- **Ripples**: each hit drops a ripple somewhere on the line that spreads to both ends.
- **Scanner**: a light that sweeps from end to end, reaching an end on every beat.
- **Sparkle**: hits light sections at random that fade out.
- **Swells**: two smooth waves of the section's colors roll through each other.

"Changes with the song" takes them in turn with the old ones (calm: roll, swell; steady: adds balls, ripple, sparkle and
scanner; loud: adds balls, scanner and ripple). Wave speed and Wave tail also count for ripples, Steps for all five,
Run for the scanner's tail and Bed for the scanner and swells, so their cyan rings show when they're used. The menu
lists what the server offers (`options.line`), so the five appear once 1.11.0 runs. The page's own description no
longer says the mouse pad is only the metronome.

A page that is already open keeps the old behavior until it is reloaded.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-10.
