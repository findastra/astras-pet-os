# Wisp's node on the System Map says it runs · 2026-12-14

The System Map's `wisp` node (Astra Wisp's mind) still had state `planned` and said "The Astral Plane will run it" and
"Wisp has not run yet", from before Wisp was made. Wisp's own records in findastra/heretic-on-strix-halo (public) say
it runs, and #675's changes note left this node for them. This pull request (issue #676) copies those records into
that one node and changes nothing else:

- **state:** `planned` to `now`.
- **job:** keeps Astra's naming (2026-11-19), the penetration-tester plan and the smallest grants (2026-12-03, audit
  finding H2), and adds what runs today, each part from a record:
  - the chat on the home server: llama.cpp's own chat page on that computer only, started by hand from the model
    account (a standard account with no sudo), never during a Heretic run (one shared lock file), and nothing starts
    it again by itself (heretic-on-strix-halo's README, "Chat with Wisp");
  - the layer-21 thinking copy, with pictures on (heretic-on-strix-halo#10 and #20, both merged), and its HarmBench
    row in that README: 10 of 300 refused, KL 0.0439;
  - the 262,144-token window since 2026-12-13 15:48 (heretic-on-strix-halo#20; Astra: "yes, raise it now, do it all
    for me");
  - Iron Gates' Tor gate since 2026-12-13 (#675): each access made with Astra's yes, and it does not start at boot yet;
  - no internet and no tools yet: web search and page reading (heretic-on-strix-halo#15) and speech to text
    (heretic-on-strix-halo#16) are open pull requests, and the report in heretic-on-strix-halo#15 says the line in
    Wisp's System Message saying it has no internet and no tools stays true until that work runs.
  - "The Astral Plane will run it" is gone from the node: no record says The Astral Plane runs Wisp today; the chat
    kit in heretic-on-strix-halo starts it by hand.
- **does:** a new one-line summary in the second person, like the map's other `does` lines.

Not changed here, and why (follow-ups):

- Grant `wisp-own-sandbox` still says "Written only: Wisp has not run yet". Its `next` says that when Wisp first runs,
  the account's settings are named as the evidence and the grant becomes enforced. That is a security change: it
  needs that evidence and Astra's OK (L4), so it waits for her.
- Node `wisp-account` ("Written only until Wisp first runs") and the link from `wisp` to `ai-astra` ("The Astral Plane
  will run it", Astra's words of 2026-11-19) still say planned. Whether The Astral Plane still runs Wisp later is
  Astra's call.
- heretic-on-strix-halo's README still says, in its plan table (the ARA run), that the chat runs trial 74 since
  2026-12-10; its merged #20 says the chat runs the layer-21 thinking copy. That fix belongs to that repo.

No address, key, tester name or user-folder path is in the hub: devices are named by their kind only.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-14.
