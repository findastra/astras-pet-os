# Wisp on the System Map: what runs today · 2026-12-14

The System Map's Wisp items still described Wisp before it was made: "The Astral Plane will run it", "Wisp has not run
yet", "Written only until Wisp first runs". Wisp's own records in findastra/heretic-on-strix-halo (public) say it runs,
and #675's changes note left these items for them. On 2026-12-14, at about 03:00 MST, Astra added: "SYSTEM MAP LOOKS
WRONG TOO, NAMES NEED UPDATED AND STUFF INVOLVING WISP". This pull request (issue #676) brings every Wisp item on the
map into line with those records.

## Changed

- **Node `wisp`:** state `planned` to `now`, a new job and a new `does` line. The job keeps Astra's naming
  (2026-11-19), the penetration-tester plan and the smallest grants (2026-12-03, audit finding H2), and adds what runs
  today, each part from a record:
  - the chat on the home server: llama.cpp's own chat page, on that computer only, started by hand from Wisp's own
    standard account with no sudo. It never runs during a Heretic run (one shared lock file), and nothing starts it
    again by itself (heretic-on-strix-halo's README, "Chat with Wisp");
  - the layer-21 thinking copy, with pictures on (heretic-on-strix-halo#10 and #20, both merged), and its HarmBench
    row in that README: 10 of 300 refused, KL 0.0439;
  - the 262,144-token window since 2026-12-13 15:48 (heretic-on-strix-halo#20; Astra: "yes, raise it now, do it all
    for me");
  - Iron Gates' private gate since 2026-12-13 (#675): each access made with Astra's yes, and it does not start at boot yet;
  - no internet and no tools yet: web search and page reading (heretic-on-strix-halo#15) and speech to text
    (heretic-on-strix-halo#16) are open pull requests, and the report in heretic-on-strix-halo#15 says the line in
    Wisp's System Message saying it has no internet and no tools stays true until that work runs.
  - "The Astral Plane will run it" is gone from the node: no record says The Astral Plane runs Wisp today.
- **Node `wisp-account`:** state `planned` to `now`. The account exists: heretic-on-strix-halo's root setup script adds
  a standard account with no sudo for the runs, and Wisp's chat and its Heretic runs are started from it (that README's
  "model account"). Its rules (only its own folders, no stored sign-ins or keys, no way into other accounts' folders)
  stay written only.
- **Link `wisp` to `wisp-account`:** `planned` to `now`, for the same reason.
- **New link `wisp-remote-access-tokenization-tool` to `wisp`** (carries `model`, `now`): Iron Gates' private gate in
  front of Wisp's chat, which #675 recorded as a tool but not as a line to Wisp.
- **Grant `wisp-own-sandbox`, text only:** Wisp's chat runs in that account today, nothing checks the account yet, and
  Wisp runs no tests in the sandbox VM because it has no tools. Its `next` no longer waits for "When Wisp first runs".
  The status stays written only.
- **Grant `wisp-repos`, text only:** today Wisp is a chat with no internet and no tools, and it holds no GitHub sign-in
  or token; nothing here checks either. The status stays written only.

## Checked and left as they are

- **Names:** every program and pet named in these items matches `pet-programs.json`: The Astral Plane (#7) and its pet
  Astra Wisp, Iron Gates (#46) and Gatekeeper Goddess, White Hat Lab (#67) and White Hat Weasel, The Police Station
  (#78), AI Doghouse (#79). Wisp's own name follows Astra's words of 2026-11-19.
- **`pets.json`'s note on The Astral Plane,** "DRAFT. The name Wisp is a placeholder.", is stale since 2026-11-19, but
  #648 already deletes that line, so it is not touched here (one writer per line).
- **Still true:** the tool node `wisp-remote-access-tokenization-tool`, grant `wisp-trial-testers` and Iron Gates' pet
  job (all from #675), grants `wisp-keys` and `wisp-elsewhere`, the link `iron-gates` to `wisp` (planned: Iron Gates
  doesn't check Wisp's actions yet, and Wisp has none), and the link `wisp` to the sandbox VM (planned: no tests yet).
- **`ai-astra` and `ai-astra-mind`** say nothing about Wisp that the records contradict. Who is who in VRChat is #648's
  work, which waits on Astra.

## Questions for Astra (her call, so left as they are)

1. The link `wisp` to `ai-astra` keeps her words of 2026-11-19, "The Astral Plane will run it". Today Wisp's chat kit
   in heretic-on-strix-halo starts it by hand, and that repo calls its final-test tool a tool of The Astral Plane. Keep
   the plan as it is, or say where Wisp lives now?
2. `local-models`, "Astra's local farmhand (in training)" (planned), is a local model that starts on a short leash and
   earns trust by passing her tests. Is that Wisp now, or a model still to come?
3. The home server has no device node, so Wisp's account hangs off nothing on the map. Add one named by its kind only,
   or wait until it joins the farm? `pets.json` `hosts` says Astra approves every device that joins.
4. Grant `wisp-own-sandbox` can become enforced once the account's settings are checked and named as its evidence. That
   is a security change: it needs that check and her OK (L4).

Not in this repo: heretic-on-strix-halo's README plan table still says the chat has run trial 74 since 2026-12-10,
where its merged #20 says the chat runs the layer-21 thinking copy.

No address, key, tester name or user-folder path is in the hub: devices are named by their kind only.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-14.
