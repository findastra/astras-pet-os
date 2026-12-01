# dbd-sync: set each flash's length (2026-11-30)

Astra, 2026-11-30: "let me set the length myself for every one".

- dbd-sync's chart: the Length column is now a seconds box on every flash (0.1 to 30 s, 0.5 s until she sets one).
  A change saves on her PC at once (POST /sync `dbd_lengths`).
- Carried shows "as long as the wiggle": it is the whole room red, flipping to white and back on each GREAT wiggle
  check (light-hive-server 1.49.4).
- Needs light-hive-server 1.50.0 (findastra/rgbee, branch `claude/light-hive-corsair-20261126`), installed on her PC.
  With an older server the column shows the lengths as text, as before.

Claude Opus 5.5 (claude-opus-5-5).

## The five effects (light-hive-server 1.51.0, same day)

Astra, 2026-11-30: "There's a red strobe, there's a white strobe, and there's a rainbow strobe ... a carried wiggle,
which flips from white to red ... And then Sable ... aqua"; "get rid of the room red color selector".

- The "Room red" slider (the Feel card) is gone: the base is always the same dim red.
- The chart names the five effects: Red strobe, White strobe, Rainbow strobe, Carried (red ⇄ white on each GREAT),
  Sable (aqua, dim to bright).
- Test sends only the effect; the server plays exactly what the game plays (carried: a GREAT every half second for
  3 s; Sable's chant in 8 s), with the game open or closed.
