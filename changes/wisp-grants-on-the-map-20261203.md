# Wisp's grants on the System Map · 2026-12-03

By Claude Opus 5.5 (`claude-opus-5-5`) for Astra. Card 511 (agent workflow fixes), audit finding H2.

Astra answered the 2026-12-01 deck in chat on 2026-12-03 ("Yes, that one too": all recommended). Answer 6, for
finding H2 ("the abliterated Qwen has no written limits"): Wisp gets the smallest grants, with no writes to her repos,
no keys, its own sandbox only (a standard account of its own on the home server, a sandbox VM for risky tests), and other
machines only through grants Iron Gates writes. Iron Gates wrote the four grants in its own list
([iron-gates#7](https://github.com/findastra/iron-gates/pull/7), merged as 3a558c7d). This copies them into the
farm's grant list, `system-map.json` `access.grants`, which writes PROTECTION-RINGS.md and every map card.

What changed:

- **Three System Map nodes:** `wisp` (Wisp, Astra Wisp's mind: a local farmhand on ring 4, planned), `wisp-account`
  ("A standard account on the home server", a device on ring 6, planned) and `white-hat-lab-sandbox-vm` ("A sandbox
  VM" on the Desktop PC, a third-party program on ring 5, works today since 2026-11-27).
- **Kinds only (Astra's answer to the 2026-12-03 deck, question 4, given 2026-12-06):** the public map names the
  account and the VM by their kind, never the account's name, the VM's name or the programs inside it (known gap 12).
- **Six links:** Wisp is The Astral Plane's model (planned), Iron Gates checks what Wisp asks for (planned), Wisp runs
  in its account and in the VM (planned), White Hat Lab manages the VM, and the VM runs on the Desktop PC.
- **Four grants, written only, all at L3:** `wisp-own-sandbox` (R W X in its account and the VM), `wisp-repos` (R
  only with a grant, no W, no X), `wisp-keys` (nothing) and `wisp-elsewhere` (R W X only with a grant Iron Gates
  writes and Astra approves; none is written). They sit after the other local-model grants, rows 11 to 14 of
  PROTECTION-RINGS.md's grants table. Copied as Iron Gates wrote them, except for three things the hub needs:
  - `wisp-own-sandbox`'s `on` leaves out the home server's make: the public map names devices by their kind (known
    gap 12).
  - `wisp-own-sandbox` names `id:wisp-account` where Iron Gates' list says `self`. On the map, `self` is the subject's
    own node (Wisp itself), and Wisp's own place is its account, which now has a node. So the account's and the VM's
    cards both show the grant.
  - `wisp-keys` names `id:key-ring` (API Fairy Ring, where every agent key is listed) and `id:security-key` where Iron
    Gates' list says `id:keys`, which is not a node. The grant is all "no", so the map shows it only on Wisp's card.
- `pets.json`: White Hat Lab's `needs.programs` lists the VM (optional), as the pet-packs test asks of every program a
  pet runs on the map.
- `npm run build`: PROTECTION-RINGS.md, TOOLS-AND-TRICKS.md (the VM among White Hat Lab's third-party programs),
  `system-map-20261012.html` and the pet program pages, whose R W X panels now show `wisp-repos` at L3.

Not changed: nothing is enforced, and Wisp does not run yet. The map has no home server node yet; open #384 adds one,
and the account can be linked to it once that merges.
