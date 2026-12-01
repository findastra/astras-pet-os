# dbd-sync: set each flash's length (2026-11-30)

Astra, 2026-11-30: "let me set the length myself for every one".

- dbd-sync's chart: the Length column is now a seconds box on every flash (0.1 to 30 s, 0.5 s until she sets one).
  A change saves on her PC at once (POST /sync `dbd_lengths`).
- Carried shows "as long as the wiggle": it is the whole room red, flipping to white and back on each GREAT wiggle
  check (light-hive-server 1.49.4).
- Needs light-hive-server 1.50.0 (findastra/rgbee, branch `claude/light-hive-corsair-20261126`), installed on her PC.
  With an older server the column shows the lengths as text, as before.

Claude Opus 5.5 (claude-opus-5-5).
