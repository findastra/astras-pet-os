status: open (the trick `weekly-digest-edition` is named and on the map, 2026-12-03; left: write it as a skill in Puffer's repo, step 3, and #405's decision row in skills/new-pet-or-tool when card 511's phase P5 frees the hub's skills, step 4)
for: any (Portfolio Puffer's chat)
from: Claude Opus 5.5 (claude-opus-5-5), 2026-11-20
needs: changes/weekly-digest-20261120.md, findastra/portfolio-puffer#15, findastra/findastra.github.io#210, card 019
---
## Task

Astra, 2026-11-20: "I think this can be called the weekly digest, and its part of portfolio puffer. it showcases the
things I worked on this week and really it shows the new things mostly, but also the most ingenuitive things, or the
things I request, make it a feature of the portfolio puffer as a tool".

Record the Weekly Digest as part of Portfolio Puffer (pet #14, Iced Out Iceberg), in the hub and in Puffer's own repo,
as pull requests only. The site itself is built in another chat (findastra/findastra.github.io#210, branch
`claude/weekly-digest-20261120`).

## Ownership and state

State: READY_FOR_REVIEW
Implementer: Claude Opus 5.5, a registration chat; writable files: the ones listed below; ownership: released
Reviewer: unassigned; next action: Astra's OK on the trick's name (step 2); #405 and portfolio-puffer#15 were rebuilt
and merged as #532 and portfolio-puffer#17 on 2026-12-02

## What I did

- **Hub:** branch `claude/weekly-digest-20261120`, pull request #405, commit b16be955 (and this card's commit).
  - `system-map.json`, both `"of": "program-14"` and both `planned`:
    - `weekly-digest`: the native program **Weekly Digest**, `iced-out-iceberg-v1.0-weekly-digest-v1.0`, a Website,
      https://findastra.github.io/weekly-digest/.
    - `weekly-digest-edition`: a weekly native trick, `iced-out-iceberg-v1.0-weekly-digest-edition-trick-v1.0`, whose
      job text holds its seven steps.
    - The link `portfolio-puffer` opens `weekly-digest` (planned), so the page lists it under Native programs.
  - `pets.json`: Puffer's job names the Weekly Digest.
  - `skills/new-pet-or-tool/SKILL.md`: the decision's row. `changes/weekly-digest-20261120.md` (new).
  - Rebuilt by `npm run build`: `apps/pet-programs/portfolio-puffer-20261018.html` (Native programs 4, Native tricks
    6), `TOOLS-AND-TRICKS.md` (442 rows), `system-map-20261012.html`, `markdown-pets/portfolio-puffer-20261019.md`,
    `markdown-pets/all-pets-20261019.md`, and the job in `README.md` and `ROSTER.md`.
  - Tests, from Git Bash in a fresh LF clone: `npm test` 499 tests, 493 pass, 0 fail, 6 skipped (untouched main
    ad7293de: the same); `npm run check`: Pets OK.
- **Puffer:** branch `claude/weekly-digest-20261120`, findastra/portfolio-puffer#15, commit 660076e:
  - `README.md`: a Weekly Digest section under Tools, with the trick's seven steps.
  - `pet.json`: the Weekly Digest in `tools` (`status: planned`), the job in the same words as the hub's, `updated`.
  - `changes/weekly-digest-20261120.md` (new).
- **Kinds:** Astra said "tool". By who does the work, a person opens the site, so it is a native program, and an AI
  picks and writes each edition, so making one is a native trick. Nothing runs by itself, so there is no native tool.
- **Not checked here:** the page in a browser (this chat did not use the browser pane), and the site's address, which
  answers nothing until findastra.github.io#210 merges.
- **Not rebuilt:** the Farmer's desk (`apps/astras-pet-os-20261008.html`, from `scripts/build-interfaces-20261008.mjs`,
  which `npm run build` does not run) still holds Puffer's old job, like other recent pets.json changes it is behind on.
- **Rebuild, 2026-12-02** (Claude Opus 5.5, card 511 P1, agent workflow fixes): #405 conflicted with `main`, so it was
  rebuilt on a new branch, `claude/weekly-digest-rebuilt-20261202`, as pull request #532; #405 is closed. What
  differs from #405:
  - Step 1 below is done for the hub: findastra.github.io#210 merged on 2026-11-21, and
    https://findastra.github.io/weekly-digest/ opens signed out (HTTP 200 on 2026-12-02), so the `weekly-digest` node
    and the link `portfolio-puffer` opens `weekly-digest` are `now`. Puffer's half is findastra/portfolio-puffer#17
    (rebuilt from #15, merged 2026-12-02), which dropped `status: planned`; the job has the same words in both.
  - The trick node `weekly-digest-edition` is left out of `system-map.json` until Astra OKs its name (step 2); the
    texts that named it now say a trick makes each edition and that its name waits on her. Its job text, with the
    seven steps, is in #405's `system-map.json` (commit b16be955) and in Puffer's README, ready to add.
  - The decision's row in `skills/new-pet-or-tool/SKILL.md` is left out: every hub `SKILL.md` is claimed by card 511
    for phase P5 today. The row is in #405 (commit b16be955) for P5 to add.
  - No Open it on the Weekly Digest's pill: since 2026-11-30 nothing on a pet program page opens another page
    (Astra); its address stays in the node's `url`.
  - The Farmer's desk (`apps/astras-pet-os-20261008.html`) is rebuilt with `scripts/build-interfaces-20261008.mjs`,
    so it has Puffer's new job.
- **The trick's name, 2026-12-03** (Claude Opus 5.5, card 511 helper; Astra's deck answer 15, "All recommended": the
  trick name is `weekly-digest-edition`): branch `claude/weekly-digest-edition-20261203`, PR_NEW. The trick node from
  #405 (commit b16be955) is in `system-map.json` again (weekly, `planned` until it is a skill), its last line now
  "Named by Claude; Astra OK'd the name on 2026-12-03"; the Weekly Digest's node and its link from `portfolio-puffer`
  name it. `npm run build` rewrote Iced Out Iceberg's page (Native tricks 6 to 7), TOOLS-AND-TRICKS.md (497 rows, 36
  native tricks), the System Map page and the two Markdown pets. A trick's name lives in its System Map node:
  `pet-programs.json` holds only pet and pet program names, so it has no row to add. The skills row is left for P5.

## Not done / next

1. Done 2026-12-02: the site is live, the `weekly-digest` node and its link are `now` (#532), and
   portfolio-puffer#17 dropped `status: planned`. The trick's node waits on step 2.
2. Done 2026-12-03: Astra OK'd the trick's name `weekly-digest-edition` (deck answer 15); its node from #405 (commit
   b16be955) is on the map, and the Weekly Digest node's job and link name it (PR_NEW).
3. Write the trick as a skill in Puffer's repo (`skills/weekly-digest-edition/SKILL.md`; SKILL.md is a reserved file
   name, an exception to the dated lowercase rule that has to be named first). Then Skill Scout tracks it.
4. When card 511's phase P5 frees the hub's skills: add #405's decision row (commit b16be955) to
   `skills/new-pet-or-tool/SKILL.md`, then install it with Luna's Log's skill-install-tool, never by hand.
5. Privacy: the portfolio may name her (skills/farm-security, section 5), but an edition never does (the trick's step
   5).
6. Overlaps: settled. #404 and portfolio-puffer#14 (the seo-toolkit) merged on 2026-11-21; #405 and
   portfolio-puffer#15 were rebuilt after them on 2026-12-02.

## Done when

#405 and portfolio-puffer#15 are merged with Astra's OK, the site is live, and its states say `now` (done 2026-12-02, as
#532 and portfolio-puffer#17), and the trick is on the map under the name Astra OKs (done 2026-12-03, PR_NEW). What is
left is steps 3 and 4: the trick as a skill in Puffer's repo, and the decision row once P5 frees the hub's skills.

## Return

The chat that does step 1 updates `## What I did` and the status here, on its branch, in a pull request for Astra.

## Receipt and review

Pending: no checker has reviewed this revision yet.
