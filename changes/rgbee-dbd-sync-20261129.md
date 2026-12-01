# Light Hive: dbd-sync, its own tool (2026-11-29)

Astra, 2026-11-29: "i realized this needs to be dbd-sync and its its own tool like spotify-sync so make those changes".
Dead by Daylight's lights (every light dim red, the keyboard breathing red, a show for each game moment, and DBD's eyes
reading the game's picture) were a button and a box on spotify-sync's page. light-hive-server 1.34.0 (findastra/rgbee,
branch `claude/light-hive-corsair-20261126`) makes them their own theme, `dbd-sync` (`POST /theme {"theme":"dbd-sync"}`),
which still turns on by itself when the game starts. This pull request (#470) gives them their own tool, set up the way
spotify-sync is. Then, the same day: "I want this tool to just be on the Light Hive, and I want the chart to be on
there, and I can check or uncheck effects": dbd-sync works inside its own tool box on Light Hive's pet program page
(open from the start, like spotify-sync's), and its effects are a chart with a tick box each.

- **The tool box's page** `apps/rgbee-dbd-sync-20261129.html`, what Light Hive's dbd-sync tool box holds (pet program
  pages hold no inline code and no special panels, PET-PROGRAM-FRAMEWORK.md, so a tool that works on the page is a file
  its tool box shows), in spotify-sync's shell (the same look, server finding, the
  `/light-hive/` address light-hive-server serves to this PC and Astra's phone, the tool-box height message and More
  details). It holds every DBD control and readout:
  - **Start dbd-sync / Stop dbd-sync**: Start picks the dbd-sync theme, the way spotify-sync's Start picks its show; with
    the spotify-sync show on it goes over the show instead (`dbd: on`) so the show waits underneath; on a server before
    1.34.0 it falls back to `dbd: on`. Stop leaves the theme and, while the game or Always on keeps it lit, sets
    `dbd: off` (off for this game; the server turns it back into By itself when the game closes).
  - **When the game runs**: the `dbd` setting, By itself with the game (`auto`), Always on (`on`) or Off for this game
    (`off`), from `options.dbd`.
  - **Watch the game**: the `dbd_eyes` switch and what the eyes see (`live.dbd.eyes`): watching now or not, the
    generators left, her portrait's look, the last moment it saw, how many looks so far, and any problem in amber.
  - **The effects chart**: one numbered row per effect the server knows (`options.dbd_moments`; a held state's `-end` is
    its row's End button, as the server's own chart leaves the ends out), with its colors (red, white, white + red, RGB,
    or red then dim) and length (a second or so, or "held, up to 3 min") from `options.dbd_chart` (light-hive-server
    1.35.0; a dash where an older server has no chart), a tick box (On) and a Test button (`POST /dbd/moment`). Unticking
    sends `POST /sync {"dbd_off": [...]}` with every unticked name; the tick boxes are greyed, with the reason, on a server
    without `dbd_off`. Readable names such as Chest opened, Picked up, Teammate dead and Gone (fade to black); a name the
    server adds later gets a row under its own name. The playing or held effect's row is lit; Test is dimmed, with the
    reason, while dbd-sync is off.
  - **Feel**: Room red (`dbd_brightness`), Breath peak (`dbd_peak`) and Breath (`dbd_breath_s`).
  - The stage says what is on and why, whether Dead by Daylight is running, what is playing or held, and the moments
    played since the server started. Reset to default sets By itself and a 4 s breath; the room's red, the breath's peak,
    Watch the game and the ticked effects stay as she set them.
- **spotify-sync's page** loses the DBD button, the DBD box (Try buttons, eyes, sliders) and their code. While
  dbd-sync is on, one line says so and links to dbd-sync's tool box on Light Hive's page; the `dbd` keys (and `dbd_off`) stay known, so they never
  show under More from the server.
- **sync-my-lights' themes** get a dbd-sync button (it sends `POST /theme {"theme":"dbd-sync"}` like the others).
- **Registered like spotify-sync**: RGBee's tool `dbd-sync-tool` in `system-map.json` (`light-hive-v1.0-dbd-sync-tool-v1.0`,
  in its tool box, open from the start), so the System Map, TOOLS-AND-TRICKS.md, Light Hive's pet program page and the Markdown pets list it
  (`npm run build`). RGBee's own `pet.json` lists it too (findastra/rgbee, `claude/light-hive-corsair-20261126`, not
  pushed). There is no works check in `pets.json`: it has not been checked live on Astra's PC yet (only headless, against a
  stand-in server).

Claude Opus 5.5 (`claude-opus-5-5`), 2026-11-29. Pull request #470.
