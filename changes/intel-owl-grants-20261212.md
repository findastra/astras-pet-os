# Intel Owl's grants for advisory-watch (2026-12-12)

Astra, 2026-12-12: "add the grants for advisory-watch". From Intel Owl's design
(findastra/threat-observatory, docs/threat-observatory-design-20261208.md) and her deck answers of 2026-12-08 ("all
recommended"). None is enforced: each is written only or planned, as the design said.

- `intel-owl-kev-fetch` (L1, L2; R and X; written only): one file from www.cisa.gov by HTTPS GET (answer 4).
- `intel-owl-reads-map` (L1, L2; R; written only): the hub's system-map.json, read to build the first watchlist,
  which stays on Astra's PC (answer 5).
- `intel-owl-reports-read` (L2; R; planned): File Master, White Hat Weasel and Patch Cat read the reports (answer 7).
- `intel-owl-no-tor` (L1 to L3; no R, W or X; written only): no Tor, leak or paste sites, scans, sign-ins or exploits
  (answer 8).
- Its own folder and data folder were already covered by `pet-own-folder`.
- `system-map.json`: the third-party program `cisa-kev` (CISA KEV catalog) and Threat Observatory's link to it, so the
  fetch grant has a resource; `pets.json`: Intel Owl's needs list it.
- `npm run build`: PROTECTION-RINGS.md (rows 36 to 39), TOOLS-AND-TRICKS.md, the System Map page, and the pet program
  pages of Threat Observatory, File Kingdom, White Hat Lab and The Litter Box.

`npm test`: 731 pass, 1 fails (`timed-tools-test-20261207.mjs`, "one tool at a time"): it fails in this cloud session
only, because its GitHub sign-in is injected by the network proxy; it passed in CI on #642.

By Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-12.
