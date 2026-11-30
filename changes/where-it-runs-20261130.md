# Every helper is placed, and The Farm's page shows where everything runs · 2026-11-30

Astra, 2026-11-30, after step 2 of card 451 went live: "ok I guess but I need visibility somehow of where helpers
ar[e]". She chose The Farm's page (question in chat: The Farm's page, the System Map or Startup Star's menu).

- **pets.json, `helpers`:** a new list of the other programs Startup Star starts at sign-in, the ones that are not a
  pet's `server`:
  - each one's owner (the pet program's repo), name, kind, job and `host`;
  - `host` is one device in `hosts`, or `every-device` for a program each device runs about itself only.
  - Placed today:
    - on every device: Live Sync, which keeps each computer's own copy current;
    - on the Desktop PC (`windows-pc`): everything else. That's the pet chat helper, the Flash Audit helper,
      pet-moods and Desktop Commander (The Farm's), the three Discord presences (Discord Tower's), Chat Rat's server
      and Flowsheet Flamingo's look.
  - `hosts.about` points to it.
- **Startup Star:**
  - It reads `helpers` along with the servers. A helper placed on one device starts and is taken over only there; one
    on `every-device` starts everywhere. A pet's own `server` line wins over a `helpers` entry.
  - The self-test checks two things: every program the star starts at sign-in is placed somewhere, and on a computer
    that isn't their device only Live Sync starts (never Chat Rat's server or the pet chat helper). A deliberate break
    (the star ignoring helper placement) failed it.
- **The Farm's page, `friendly-farmer-where-it-runs`:** a new box in The Farm's L1 control panel, after the Flash
  Audit box, open by default. It has one square per device, with its pet servers (pet, pet program and server file)
  and its helpers (name, owner and kind, job), then a dashed "Every device" square. It's built from pets.json, the
  same record the star follows. Whether each one is running right now is still in the star's menu.
- **test/pet-hosts-test-20261127.mjs:** `helpers` lists exactly the programs the star starts at sign-in that aren't a
  pet's server, each placed on a real device or every device and owned by a real pet program. The star reads it, and
  The Farm's page lists every device, server and helper.
- **The Model Pet Program** has the new page field (`whereItRuns: null`), as its test asks.
- **Wording:** AGENTS.md (every program the star starts is placed, or the test fails), farm-security (helpers are
  placed; no more "start on every computer"), a dev-mindset row (Helper, like a Kubernetes DaemonSet when on every
  device) and MAKE-IT-YOURS.md.
- **Card 451:** the helpers item under step 2 is done, and the step 2 rollout of 2026-11-30 is recorded.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-11-30. Card 451, pull request #PRNUMBER.
