# Public pages and local services

GitHub Pages publishes this whole repo, so everything in it is public. Two kinds of information are kept apart.

| Public (this repo, GitHub Pages) | This PC only (never committed) |
|---|---|
| What each pet program and service is, and how they connect | Where it runs: addresses, ports, local network addresses |
| Service names, such as "OpenAI Discord Presence's control panel" | Keys, tokens, passwords, personal folder paths |

## Where the local addresses live

A page that opens a local service reads its addresses from a file next to it, named
`apps/<repo>-local-services-20261014.js`. The file is in `.gitignore`, so it never reaches GitHub. The page only
loads it when it was opened from the farm on this PC (a file, or a localhost address). On the public site, the page
shows the service names and says the controls run on your own PC.

The Discord Damsel page (`findastra-discord-presence`) uses
`apps/findastra-discord-presence-local-services-20261014.js`:

```js
window.LOCAL_SERVICES = {
  'openai-discord-presence': '<the control panel address from OpenAI Discord Presence on this PC>',
  'anthropic-discord-presence': '<the control panel address from Anthropic Discord Presence on this PC>',
  'ableton-live-discord-presence': '<the control panel address from Ableton Live Discord Presence on this PC>',
  'discord-damsel-presence-control': '<the address of Discord Damsel\'s presence controls (Start and Stop) on this PC>',
  'cli-proxy-api-manager': '<the address of Discord Damsel\'s CLI Proxy API manager control page on this PC>',
};
```

`cli-proxy-api-manager` is what the CLI Proxy API manager's Open it opens (Claude Opus 5.5, 2026-11-30); without it,
that button says the address is missing and opens nothing. The presences and the two IPO countdowns need no new line
for Open it: Damsel's presence controls start them and open their pages.

Discord Damsel's pet program page (`apps/pet-programs/discord-tower-20261018.html`) reads the same file through
`apps/discord-damsel-presence-control-20261030.js` for its Open controls links and its Start and Stop buttons. Without
the file, or without `discord-damsel-presence-control` in it, the buttons stay off and make no request. The
presence controls' own one-time code (`Astra's PetOS Data/discord-tower/`) must name the same address.

### Any other pet program page (2026-12-22)

A 3rd party program whose System Map node says `opens: "local:<name>"` gets a live light and an Open it on its pet
program page: the light is green while the address answers, and Open it opens it in a tab of its own, or says it is not
running and how to start it (the node's `local_start`). The page reads `apps/<repo>-local-services-20261014.js` through
`apps/pet-programs/local-services-20261222.js`. White Hat Lab's (`apps/white-hat-lab-local-services-20261014.js`):

```js
window.LOCAL_SERVICES = {
  shadowbroker: '<the address of ShadowBroker\'s map on this PC>',
};
```

Without the file, or without the name in it, the light stays off and Open it says the address is missing. Discord
Tower's page keeps its own script above. Claude Opus 5.5, 2026-12-22.

Each companion prints its control panel address when it starts, and its README lists the default address. The page
only accepts `http://127.0.0.1:<port>/` or `http://localhost:<port>/`, so an edited file cannot send a button anywhere
else. The installer copies the whole folder, so an install made from your own copy keeps this file, and reinstalling
over an existing farm leaves it in place.

## The safety check

`npm run build` cleans the data that generated pages embed (`scripts/public-safety-20261014.mjs`):

- Local service addresses, local network addresses and personal folder paths are replaced with plain descriptions,
  and the build says where it removed them. Relationships stay; only the address goes.
- Anything that looks like a secret (API keys, tokens, private keys, webhooks) stops the build: a secret that
  reached a public file has to be rotated, not hidden.

`npm test` (`test/public-safety-test-20261014.mjs`) checks every committed file the same way, so a hand edit cannot
slip an address or a secret onto the public site either. One narrow allowance: a test that drives a page's local
controls (listed in `LOOPBACK_FIXTURES` there) may name `127.0.0.1` on made-up ports 40000 to 40099, never a real one.
Secrets and personal folder paths are still checked in those files.
