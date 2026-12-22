# Iron Gates' gate is "a private gate" in the hub's words · 2026-12-21

Astra, 2026-12-21, the leak-fix decisions deck: "All recommended". Public text says the gate in front of Wisp's chat
exists and what keeps it safe, never how someone gets in. So the hub now calls it a private gate, and the steps for
getting in (what each tester is given, how long a trial lasts, which app a phone uses) are left out.

- **pets.json:** Iron Gates' job, and the `use` of its tool `wisp-remote-access-tokenization-tool`.
- **pet-programs.json:** program 46's mini-descriptor, kept word for word the same as the job.
- **system-map.json:** the `wisp` node (job and does), the `wisp-remote-access-tokenization-tool` node (job and does),
  the link from the gate to Wisp, and grant `wisp-trial-testers` (who, how and next). What stays, in general terms:
  each access is made with Astra's yes and is its own, a tester's trial ends by itself, only Wisp's chat gets through,
  repeated wrong sign-ins lock an access for a while, and secrets are kept only as fingerprints and shown once.
- **skills/new-pet-or-tool:** the gate's decision row, and the farm-remote-access-tool row where it names the gate.
- **Older notes, same words:** `changes/iron-gates-wisp-gate-records-20261213.md`,
  `changes/iron-gates-page-summary-tor-gate-20261214.md`, `changes/wisp-node-runs-20261214.md` and
  `changes/farm-remote-access-tool-20261214.md`.
- **`npm run build`** rewrote what is made from these: PET-PROGRAMS.md, PROTECTION-RINGS.md (the grant's row), Iron
  Gates' pet program page, the System Map page and the Markdown pets.

Not changed, and why:

- Tool names, labels and code stay as they are; so does the file name of
  `changes/iron-gates-page-summary-tor-gate-20261214.md` (renaming it is Astra's call).
- Intel Owl's job (the sources it may research) and Ghost Protocol's privacy tips are about other things, not a way
  into Astra's machines.
- Iron Gates' own `pet.json` (findastra/iron-gates, private) still has the older tool text. The Friendly Farmer's round
  copies a pet's tools from its `pet.json`, so that text needs the same change before findastra/iron-gates#10 merges,
  or the round brings it back here. It belongs to the chat that owns findastra/iron-gates.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-21.
