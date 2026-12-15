# Server Hearth built: Server Salamander's server list, server watch and weekly server check · 2026-12-08

Astra, 2026-12-08: "Server Salamander needs to get opened and server Hearth needs to be built. I want to see all the
servers that I run on my computer there, including the ones my pets make, and some kind of thing that automatically
checks for servers. You'll have to make the weekly audit on Claude, the trick or whatever. But yeah, it's occurred to
me that server Salamander has no info, so let's put some useful stuff on there." Issue #630.

- **Server Hearth's server** (`scripts/server-hearth-server-20261208.mjs`, a hub script like White Hat Lab's): one look
  every 10 minutes. It lists every server and helper the farm places on this computer (each pet's `server` in pets.json
  and `helpers`, by device), checks each against the running programs by its command line (Win32_Process, no
  administrator), and lists every other program answering on a port from White Hat Weasel's port list (one copy, one
  owner: it never scans ports itself). It keeps first and last seen, so it can say what is new this week and what went
  away. It writes only on this computer: the page data, a digest and its state in `Astra's PetOS Data\server-hearth`,
  its menu and mood in `%LOCALAPPDATA%\astras-pet-os\server-hearth`. Its mood is worried when a server Startup Star
  should have started is down, curious when a new program answers on a port. It stops nothing. `--print` shows one
  look, `--background` is the watch, `--quit` stops it.
- **server-list-tool** (`apps/server-hearth-server-list-20261208.html`): the farm's servers with Running, Down, Off
  until asked or Done, every other server on the computer, and what went away; click a row for its process, ports and
  how to start or stop it. On GitHub it says only that the list is private.
- **server-check-round**, a trick: a weekly Claude scheduled task, Sundays 11:00 Denver, that only reads the digest
  (finding E4). Master: `scheduled-tasks/server-hearth-check-weekly/SKILL.md`.
- **pets.json:** Server Hearth at v0.2.0, a job that says what it does, `server` and `host: windows-pc`, an editorial
  note, and two links: White Hat Lab → Server Hearth (the port list) and Server Hearth → Kernel Grove (what to stop).
  **pet-programs.json:** the same short job.
- **System Map:** the tool and trick nodes of program-49 and the grant `server-salamander-look` (read only).
- **Startup Star:** starts Server Hearth's server at sign-in after the port watch, with its menu (Look now, Quit).
  Self-test: eleven helpers found by their command line.
- **Tests:** `test/server-hearth-server-test-20261208.mjs` (10 tests).

After merge, on the PC: rebuild the star (`build-desktop-pets-20261011.ps1`) and restart it, then install the weekly task
with Luna's Log's skill-install-tool. The cloud cannot do either.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-08.
