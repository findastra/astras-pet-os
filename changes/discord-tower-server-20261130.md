# Discord Tower's server, named once in pets.json (2026-11-30)

Astra, 2026-11-30, the join of three programs into one under the Flash Audit's check A72, "Its own server" (one server
per pet, named after its pet program, then `-server-` and the date it was updated, and written once in `pets.json`):
"Yes, Discord Tower". On 2026-11-20: "I want the one server per pet, I dont care if [it] stops stuff together".

- **`pets.json`:** Discord Damsel's entry gets `"server": "discord-tower-server-20261130.mjs"`, built by
  findastra/discord-tower#10, and `"host": "windows-pc"`. One process runs her presence controls and the OpenAI,
  Anthropic and Ableton Live presences. The three presences leave `helpers`: they are parts of that server now.
- **Startup Star** (`scripts/desktop-pets-20261011.cs`): one `discord-tower` entry replaces the three presence entries.
  It runs the server from the pet's folder through `BackgroundPets.ServerIn`, at sign-in, and not at all on a farm whose
  `pets.json` has no line for it. It is never stopped to be taken over (`NeverAdopted`), because stopping it clears
  all three Discord cards from her profile; a copy started again finds every part running and exits. The self-test's
  sign-in order and its never-taken-over check say so.
- **The Farm's page:** its where-it-runs box lists Discord Tower's server under the Desktop PC in place of the three
  presences (`npm run build`).
- **Tests:** `test/pet-servers-test-20261120.mjs`.
- The A72 sheet: rows 14 to 16 built. Card 476's status line: done (Flash Audit B's ask).

On her PC after both merges: quit the three presences, stop the old presence-controls process by hand (it has no Quit,
and its build identity changes with discord-tower#10), rebuild and restart Startup Star, then check
`node discord-tower-server-20261130.mjs --status`.

Next: The Farm's join (its four jobs in one server), now that the Flash Audit walk has merged (#476).

Claude Opus 5.5 (`claude-opus-5-5`), 2026-11-30.
