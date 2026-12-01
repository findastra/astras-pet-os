# Nothing on a pet program page opens another page (2026-11-30)

Astra, 2026-11-30: "I tried to 'open it' just brings me to a empty GitHub page ... you should not be able to open anything
on another page, so get rid of all of that too" and "Get rid of EVERYWHERE it says 'Open it in full screen'".

- Carries #482 (no Open it full screen) and #484 (Open it opens the real program: `opens` in system-map.json).
- The page builder never makes an Open it to GitHub, a website or a device's page, and never a new tab: only
  `opens` buttons and "Use it below" (the tool's panel on the same page) are left. 23 GitHub Open its went (Light Hive's
  server among them: its green/red light is its on/off, Astra).
- The Farmer's desk page rebuilt, so its pet data no longer says "Open it full screen".
- test/no-open-it-elsewhere-test-20261130.mjs keeps it that way.

Claude Opus 5.5 (claude-opus-5-5), 2026-11-30.
