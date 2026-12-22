# Iron Gates' page summary names the private gate · 2026-12-14

#675 (issue #674) gave Iron Gates' job in `pets.json` the private gate in front of Wisp's chat. A pet program page's
quick summary, PET-PROGRAMS.md and the System Map's pet program node read the mini-descriptor in `pet-programs.json`
instead, which still had the old sentence, so Iron Gates' live page went on saying only that it issues the grants and
the short-lived agent keys. Astra, 2026-12-14, asked whether the page summary should name the gate too: "Yes, open a PR".

- **pet-programs.json:** program 46's `mini_descriptor.text` now matches the job in `pets.json` word for word: "…
  Issues the grants and the short-lived agent keys, and runs a private gate in front of Wisp's chat (each access made
  with Astra's yes); never approves her own." The label stays `iron-gates-v1.0-mini-descriptor-v1.0` (the rounds
  test wants that ending) and it stays a draft (`reviewed: false`): only Astra marks a mini-descriptor reviewed.
- **`npm run build`** rewrote what is made from it: Iron Gates' row in PET-PROGRAMS.md, its page
  (`apps/pet-programs/iron-gates-20261018.html`: the quick summary and the page data), its node in
  `system-map-20261012.html`, and its Markdown pet in `markdown-pets/` (its own file, `all-pets-20261019.md` and the
  list in the README). The Markdown pet had printed the old sentence and then "Its job in the registry:" with the new
  one; now that the two match, it prints one. `status/page-dates-20261208.json` has the page's new fingerprint; its date
  stays 2026-12-14.

Not changed, and why:

- The "Security and approvals:" start stays, so the two texts stay the same. `skills/pet-organizer` would drop a
  category start; 25 of the 85 mini-descriptors have one, which is a pass of its own.
- Iron Gates' own repo quotes the mini-descriptor in its `pet.json` and README. Its AGENTS.md says the hub's copy is
  the one to change; the repo's copies belong to the chat that owns findastra/iron-gates.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-14, issue #678. On 2026-12-21 the gate's description here was made
general (it is called a private gate, and how a tester gets in is left out); see
`changes/private-gate-words-20261221.md`.
