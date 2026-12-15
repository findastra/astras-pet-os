# Iron Gates' Wisp gate in the hub's records · 2026-12-13

On 2026-12-13 Astra asked for 24-hour trials of Wisp for testers, each with a token and a password given separately,
and answered the trial-keys deck "all rec": Tor rather than Tailscale (the same day, "No, wait for Tor", for her own
phone too), one onion service per tester with client authorization plus a password, Gatekeeper Goddess (Iron Gates,
#46) as the owner, and two outside reviews plus her yes before it goes live. Iron Gates' chat built the tool as
`wisp-remote-access-tokenization-tool` (`iron-gates-v0.1.0-wisp-remote-access-tokenization-tool-v0.1.0`) in
findastra/iron-gates#10 (private, open, not merged): a Tor gate in front of Wisp's chat on the home server, with key,
phone and owner accesses, 36 tests. That evening a second Codex round couldn't run; Astra said "disregard the outside
reviewers", then gave her yes, and the gate went live for her phone, then her PC, and at 23:04 for the first tester's
24-hour trial (tester-1), each access made with her yes. The gate does not start at boot yet.

This pull request records the tool in the core (issue #674), the way `skills/new-pet-or-tool` step 7 says:

- **pets.json:** Iron Gates' job text names the gate, and its tools list holds the tool exactly as Iron Gates'
  `pet.json` gives it in #10, so the Friendly Farmer's round (adoptTools) finds nothing to change once #10 merges.
- **System Map:** a `tool` node of Iron Gates (`program-46`), state now, linked to findastra/iron-gates#10, next to
  Wisp's nodes. The build carries it to Iron Gates' page, the map page, the registry table in TOOLS-AND-TRICKS.md and
  the Markdown pets.
- **Grant `wisp-trial-testers`, Written only,** next to Wisp's four grants, with Iron Gates' wording; the build adds its
  row to PROTECTION-RINGS.md. Iron Gates' copy names the testers as its subject and has been In code there since
  tester-1's access was made, with the tool's tests as its proof. Two hub rules change that copy here: a grant's
  subject must be a System Map node and the map has none for testers, so the gate holds it for them; and an In code
  grant must name its proof in this repo or a setting (Astra, 2026-10-19, option C), while the gate's code and tests are
  in Iron Gates' private repo and not merged. So here it is Written only, and the grant says so and why.
- **New pet or tool:** the decision row, next to the other key and security rows in the table.

Not changed, and why:

- `docs/naming-20261013.md` holds no list any more: every pet and pet program name lives in `pet-programs.json`, which
  lists no tools. A tool's name reaches the registry table in TOOLS-AND-TRICKS.md through its map node.
- No new card in `handoffs/`: the board is GitHub Issues since 2026-12-06 (WORKFLOW.md), so the handoff for Iron Gates'
  chat is a comment on issue #674.
- The map's `wisp` node still says planned and "has not run yet"; it belongs to Wisp's own records.

Testers are only ever tester-1, tester-2 and so on. No address, key, password or user-folder path is in the hub.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-13.
