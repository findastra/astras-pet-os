# Gear Diagram: RGBee out, GitHub Goldfish in, links checked (2026-12-11)

Astra, 2026-12-11, from her phone: "make this better get rid of the rgb thing, update github. check for other errors
on that readme. looks like GitHub Goldfish isnt doing a good job."

Gear Diagram (`gear-diagram-20261204.html`):
- RGBee's gear is gone. Its link, "Drum Dog manages RGBee (now)", was wrong anyway: pets.json has it as a cue, an idea.
- The GitHub gear now turns **GitHub Goldfish** (GitHub Aquarium), which turns the Friendly Farmer, which turns
  Portfolio Puffer. Links: the Goldfish sends findings about GitHub (System Map, now) and to the Farmer (pets.json, now).
- Every other link was checked again against `system-map.json` and `pets.json`. Fixed the ones that had gone stale:
  - Farmer to Portfolio Puffer was shown as "now"; it is an idea.
  - "Drum Dog runs on the Desktop PC" is not in the map; now: Drum Dog manages Razer Synapse, which runs on the Desktop PC (now).
  - "Role Fairy uses Claude" is not in the map; now: Role Fairy's PetOS feedback bot uses Claude (planned).
  - "Role Fairy manages Discord Damsel" was wrong; it sends bot status to Discord Damsel (planned).
  - Desktop PC: "15 Pets run on it" was wrong; 55 programs run on it in the System Map.
  - Money engine: Data Dealer has a link now; Market Meadow has none; Crypto Burrow has one idea link (Finance Finch).
  - Claude: Claude Code uses it today; Claude Bot and the PetOS feedback bot are planned.
- Each link is now labelled "Link:" not "System Map:", because some come from pets.json.
- New screenshot `docs/images/astras-pet-os-gear-diagram-20261211.png`; the 2026-12-04 one is kept, unlinked.

README errors fixed:
- The gear blurb said every link comes from the System Map; some come from pets.json.
- The intelligence-levels table ran straight into the install box with no blank line.
- The screenshot credit linked to GitHub Goldfish's repo, which is private, so the link was broken for visitors; it
  also said all screenshots were from 2026-10-17 when two are from 2026-10-18.

Why the Goldfish missed these: the diagram is a hand-made summary outside `npm run build`, so no test checks its links
against the System Map, and the Goldfish does not check links into private repos. Both are gaps for a later card.

Built with Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-11.
