# The Farm's remote access: pet program pages and pet chat on Astra's own devices · 2026-12-14

Astra, 2026-12-14, with a picture of a pet chat panel on her phone: "cant exactly use from my phone, how to fix? push
system wide fix on Friendly Farmer?" Her answers to card #682 the same day, "yes to all": pet chat opens to her own
devices over her ***tailnet***, through a new tool of The Farm, tailnet only; only the devices she names, her phone
first, and a device added later waits for her yes, on a list kept on the PC, never on GitHub; from another device a
seat does what it does at the PC (answers, changes files in the pet's own worktree) minus pushing: nothing reaches GitHub
until she approves the push at the PC; the tool is called farm-remote-access-tool.

Why it was broken: the pet chat helper answers on 127.0.0.1 only, with a code a page reads from the farm's data folder,
so only a page opened on the PC can reach it. On her phone the page comes from GitHub Pages, which can reach neither, and
the panel still said "Claude Code answers once seated" and "Saved to <pet>-backlog", as if someone would answer.

In developer terms it is a ***reverse proxy*** with an ***allowlist***, behind ***Tailscale Serve***, which makes it an
***identity-aware proxy***: Serve proves who is asking, the tool decides what they may reach.

- **farm-remote-access-tool** (`scripts/farm-remote-access-tool-20261214.mjs`, `the-farm-v1.0-farm-remote-access-tool-v0.1.0`):
  Node's built-in modules only. It answers on this PC only (loopback), on its own local port (`PORT` in the script,
  written as a number, never as an address), and refuses every request unless all of these hold:
  - the device list exists on the PC, is on and names at least one device (with none it lets nobody in and says how to
    add one);
  - the request came through Tailscale Serve (its `Tailscale-User-Login`, `X-Forwarded-For`, `X-Forwarded-Host` and
    `X-Forwarded-Proto: https`), not through Funnel, to this PC's own tailnet name on a port Funnel cannot use, so a
    renamed site cannot reach it either (***DNS rebinding***);
  - the login is the list's owner, and `tailscale whois` on the device's address agrees on that login, the device is not
    tagged, and its Tailscale device id is on the list.

  Read only, it serves the files git tracks in apps/ and art/ and the pages at the top, web files only: no scripts,
  tests, JSON or notes, nothing git ignores (the PC-only address files) and nothing from Astra's PetOS Data, with every
  odd path refused (***path traversal***). Pet chat goes to the same site (`/farm-remote-access/pet-chat/hello`, `ask`,
  `stop`, `new`); a request must come from a page of that site (`Sec-Fetch-Site` and `Origin`), so another site open on
  her phone cannot send one (***CSRF***). The tool reads the helper's address and code from its own file at every
  request, adds the code as the helper expects and passes on only the fields the helper uses. The code never goes back:
  not in a reply, a header, an error or the log, and an answer that happens to contain it has it hidden. Push and quit
  are refused from every device. At most 60 chat requests a minute. `--status` shows the list, the helper and the Serve
  entry to add; `--add-device` and `--remove-device` change the list, as a dry run unless `--yes` (Astra's yes). It
  never changes Tailscale.
- **The page** (`apps/pet-programs/pet-chat-link-20261103.js`, `pet-program-page-20261018.js`): opened from the PC's
  tailnet name, the chat loads the tool's own small script (whether pet chat is on, never an address or a code) and
  talks to the same site without a code. The Push button stays hidden there; the status line says how many changes wait
  on the branch and to press Push in the pet chat on the PC. On a device that cannot reach a seat (GitHub Pages on her
  phone) it promises no answer: "Seat: empty · pet chat answers on your PC", "Saved only on this device", and the pet
  says the message stays in that browser and pet chat answers on the PC or through The Farm's remote access. On the PC
  nothing changes.
- **The spawner** (`scripts/pet-program-pages-20261018.mjs`): the chat's notes say the same, on every pet program page.
- **Startup Star** (`scripts/desktop-pets-20261011.cs`): starts it at sign-in after pet-moods, like the Flash Audit
  helper (`--background`). Self-test: twelve helpers found by their command line. **pets.json:** the helper
  `farm-remote-access`, on `windows-pc`. Server Salamander's server watch and White Hat Weasel's port watch know it.
- **System Map:** The Farm's tool `farm-remote-access-tool` (planned until it runs), links from the Android phone and to
  the pet chat helper, and Iron Gates' grant `farm-remote-access-own-devices`: Astra's own devices, R and X with her
  grant (the list), no W; **written only** until it runs on the PC behind its Serve entry with her phone on the list.
  It names known gap 2 (a phone's path into the farm).
- **skills/new-pet-or-tool:** the decision row: a tool of The Farm, not a new pet; why not Iron Gates' Tor gate (that
  one is Wisp's, on the home server); Roaming Raven or Proxy Axolotl could take it over once their programs are built.
- **Tests:** `test/farm-remote-access-tool-test-20261214.mjs` (a pretend helper, a pretend helper file with a made-up
  code, a pretend device list and a stand-in for `tailscale whois`), and new cases in
  `test/cyberhome-chat-test-20261019.mjs` for the page on her own devices and on a device that cannot reach a seat.

**Why its own device list:** the farm keeps no list of Astra's devices in code yet (the devices skill is on pull request
#384, not merged), and the System Map names devices by kind only. This list is by Tailscale device id only, on the PC,
in `Documents\Astra's PetOS Data\astras-pet-os\farm-remote-access\farm-remote-access-settings-20261214.json`. Another
farm gets the tool with no list, so it lets nobody in until that farm's owner adds a device.

**Known limit:** a program running on the PC can reach 127.0.0.1 directly and copy Serve's headers. Programs running as
Astra can already read the helper's code, so that gives them nothing new; another Windows account on the PC could use
it. A later version can check that the connection comes from Tailscale's own program.

**After merge, on the PC (each with Astra's yes):**
1. Rebuild Startup Star (`build-desktop-pets-20261011.ps1`) and restart it, so it starts the tool at sign-in.
2. Add her phone: `node scripts/farm-remote-access-tool-20261214.mjs --add-device <her phone's Tailscale address> --name "her phone"`,
   then again with `--yes`.
3. Add the Serve entry, tailnet only and never Funnel, on an HTTPS port Funnel cannot use (`SERVE_PORT` in the
   script), pointing at the tool's own port (`PORT`): `tailscale serve --bg --https=<SERVE_PORT> <PORT>`. Check it with
   `tailscale serve status`; take it away with `tailscale serve --https=<SERVE_PORT> off`.
4. On her phone, with Tailscale on, open the PC's tailnet name on that HTTPS port.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-14.
