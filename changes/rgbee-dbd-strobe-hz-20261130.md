# dbd-sync: a strobe frequency for each effect (2026-11-30)

Astra, 2026-11-30: "I want another column, and I want it to be called strobe frequency. And this is like going to be
where I can set the hertz ... Right now, it's like ... a solid block"; "drop the limit to the hardware floor".

- dbd-sync's chart has a **Strobe frequency** column: flashes a second (Hz) for each red, white or rainbow effect. The
  colour and the dim red take turns for the effect's length; 0 is one solid colour (as before). Carried and Sable's
  aqua have none.
- The top is the server's `dbd_max_hz`, 30 Hz: the lights switch at most every 16 ms. Asking for more (50, 60) saves 30
  and says so.
- Needs light-hive-server 1.52.0 (findastra/rgbee, branch `claude/light-hive-corsair-20261126`), installed on her PC.

Claude Opus 5.5 (claude-opus-5-5).
