# Light Hive's server starts with the star (2026-11-28)

On 2026-11-28 Startup Star restarted at 13:17 and brought back its other pet servers, but not Light Hive's: nothing
had ever started `light-hive-server` but a hand or a chat. Nothing answered on its port, the light-hive connector
could not connect, and Astra said "its not working". It came back once it was started by hand through explorer.exe.

- **`pets.json`:** RGBee's entry gets `"server": "light-hive-server-20261127.exe"` and `"host": "windows-pc"`. The
  server is built by findastra/rgbee (#16 and #17, both open) and installed by rgbee's build script in
  `Documents\Astra's PetOS Data\rgbee\server`, never in a repo, so the line is a plain file name there, like Wonderland
  Launchpad's. When rgbee builds a newer one with a new date, this one line changes.
- **Startup Star** (`scripts/desktop-pets-20261011.cs`): a background pet entry for RGBee, read from that line through
  `BackgroundPets.ServerIn`, started at sign-in and whenever the star starts and finds it not running (`--startup`,
  which the server ignores today). A farm whose `pets.json` has no line for it starts nothing. RGBee gets a place in
  the star's menu (Start RGBee while it is not running; the server writes no menu of its own yet).
- **Never stopped to be taken over** (`HoldsTheLights`): since 2026-11-19 the star stops every helper an older star
  left behind and starts it again, so all of them sit in its one Task Manager row. Stopping Light Hive's server lets go
  of the Razer and Corsair lights, and they jump to Synapse's and iCUE's own looks at full brightness. Astra sleeps
  with her lights at the lowest ("stop turning the lights all the way on we are trying to sleep", rgbee card 002), and
  Live Sync restarts the star whenever `main` changes, at night too. So a light server an older star started keeps
  running, in its own Task Manager row, until the next sign-in. Astra said yes to that exception to her one-row rule
  (2026-11-28, "All recommended"). The star's self-test checks both (and fails without the guard: checked by taking
  `rgbee` out of the list).
- **Starting it never flashes the lights by itself:** the server sends nothing until something asks for a colour (it
  opens Razer's and Corsair's lights, and starts Synapse, only on the first colour). The server keeps no look across
  restarts yet, so after a sign-in the lights stay as they were until a colour, theme or show is sent. Remembering the
  last look is the light server chat's work in rgbee (the card in this pull request).
- **The A72 sheet:** row 18 (Light Hive) has its `server` line. Row 8 (Audio Rescue, done) is left to #454, which
  already marks it, so the two pull requests don't edit the same lines.
- **Tests:** `test/pet-servers-test-20261120.mjs` (Light Hive's line, its start at sign-in, the guard) and the star's
  `--self-test`.

Not changed here: the Light Hive pages on #457's branch still say the server doesn't start by itself at sign-in; that
wording goes with #457 or right after it, so the two pull requests don't edit the same lines.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-11-28.
