# Wisp on the System Map: what runs today · 2026-12-14

The System Map's Wisp items still described Wisp before it was made: "The Astral Plane will run it", "Wisp has not run
yet", "Written only until Wisp first runs". Wisp's own records say it runs. #675's changes note had left the `wisp` card
as it was, because that card belongs to those records. On 2026-12-14, at about 03:00 MST, Astra added: "SYSTEM MAP LOOKS
WRONG TOO, NAMES NEED UPDATED AND STUFF INVOLVING WISP". This pull request (issue #676) brings every Wisp item on the map
into line with Wisp's records.

Shortened on 2026-12-25 (issue #710): how Wisp is run and reached stays in Astra's private notes. Question 4 follows the
rule's wording of 2026-12-26.

## Changed

- **Node `wisp`:** state `planned` to `now`, a new job and a new `does` line. The job keeps Astra's naming
  (2026-11-19), the penetration-tester plan and the smallest grants (2026-12-03, audit finding H2), and adds what runs
  today: the layer-21 thinking copy with pictures on, its HarmBench row (10 of 300 refused, KL 0.0439), and the
  262,144-token window (Astra, 2026-12-13: "yes, raise it now, do it all for me"). "The Astral Plane will run it" is
  gone from the node: no record says The Astral Plane runs Wisp today.
- **Wisp's own sandbox:** state `planned` to `now`. It exists and Wisp runs in it; its rules stay written only.
- **The line from `wisp` to its sandbox:** `planned` to `now`, for the same reason.
- **A new line from Iron Gates' gate tool to `wisp`** (carries `model`, `now`): the private gate in front of Wisp's
  chat, which #675 recorded as a tool but not as a line to Wisp.
- **Grant `wisp-own-sandbox`, text only:** nothing checks the sandbox yet, and Wisp runs no tests in the sandbox VM. Its
  `next` no longer waits for "When Wisp first runs". The status stays written only.
- **Grant `wisp-repos`, text only:** Wisp holds no GitHub sign-in or token, and nothing here checks that. The status
  stays written only.

## Checked and left as they are

- **Names:** every program and pet named in these items matches `pet-programs.json`: The Astral Plane (#7) and its pet
  Astra Wisp, Iron Gates (#46) and Gatekeeper Goddess, White Hat Lab (#67) and White Hat Weasel, The Police Station
  (#78), AI Doghouse (#79). Wisp's own name follows Astra's words of 2026-11-19.
- **`pets.json`'s note on The Astral Plane,** "DRAFT. The name Wisp is a placeholder.", is stale since 2026-11-19, but
  #648 already deletes that line, so it is not touched here (one writer per line).
- **Still true:** the gate tool's node, grant `wisp-trial-testers` and Iron Gates' pet job (all from #675), grants
  `wisp-keys` and `wisp-elsewhere`, the link `iron-gates` to `wisp` (planned: Iron Gates doesn't check Wisp's actions
  yet), and the link `wisp` to the sandbox VM (planned: no tests yet).
- **`ai-astra` and `ai-astra-mind`** say nothing about Wisp that the records contradict. Who is who in VRChat is #648's
  work, which waits on Astra.

## Questions for Astra (her call, so left as they are)

1. The link `wisp` to `ai-astra` keeps her words of 2026-11-19, "The Astral Plane will run it". Keep the plan as it is?
2. `local-models`, "Astra's local farmhand (in training)" (planned), is a local model that starts on a short leash and
   earns trust by passing her tests. Is that Wisp now, or a model still to come?
3. Wisp's sandbox hangs off no device on the map. Leave it that way?
4. Grant `wisp-own-sandbox` can become enforced once both Wisp's own sandbox and the sandbox VM have been checked and
   both checks are named as its evidence. That is a security change: it needs those checks and her OK (L4).

No address, key, tester name or user-folder path was added to the hub.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-14. Shortened by Claude Opus 5.6 (`claude-opus-5-6`), 2026-12-25.
