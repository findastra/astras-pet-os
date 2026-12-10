# The branch sweeper sweeps a clone's own branches too: --local (2026-12-02)

Card 511 (Astra's agent workflow fixes), phase P3, finding D9 in AI Dashund's agent workflow list: "The branch sweeper
only sees GitHub" (and D2: most of the hub copy's local branches were already merged). GitHub Aquarium's
branch-sweeper swept GitHub's branches with a keep list and undo logs, but never the branches of a clone on her PC.

- `scripts/branch-sweeper-20261114.mjs`: `--local <repo folder>`, the same sweep for one clone. It reads the clone with
  git only (no token, never a fetch) and compares with origin/<default branch> as last fetched.
  - Safe to delete: every commit of the branch is on origin/<default branch>, so deleting it loses nothing.
  - Keep: Astra's keep list (matched by the repo name in the clone's origin or by the clone's folder name), the default
    branch, the branch checked out here, any branch checked out in a worktree (saying when that worktree's folder is
    gone), publishing and release branches, a branch whose name `--undo` could not put back, a branch with commits that
    are not on origin/<default branch> (there is no "ask" here), and a branch whose newest commit is from the last 7
    days (a chat may have just made it).
  - A dry run unless `--apply`: it prints the list as Markdown (or writes it with `--md <file>`) and the counts by
    reason, and changes nothing. `--apply` needs the keep list file, as `--apply` on GitHub does, and passes the animal
    guard (the clone's origin must be one of this farm's animals). Then each branch is checked again just before it
    goes (same commit, still all on origin/<default branch>), its undo line is written first (the clone's folder, the
    branch, its commit and the `git branch <name> <sha>` that puts it back), and `git branch -D` deletes it; git itself
    refuses a branch checked out anywhere. At most 200 at once.
  - `--local <repo folder> --undo <log> [--apply]` puts a log's branches back at their commits: only that clone's
    lines, and a branch that exists again is left alone. The log is `branch-sweeper-local-undo-YYYYMMDD.jsonl`, dated
    by Astra's day in Denver, next to the keep list in `Documents\Astra's PetOS Data\github-aquarium\` on her PC, never
    in a repo. GitHub's `--undo` refuses its lines, so a branch of a clone is never made on GitHub.
- `test/branch-sweeper-test-20261114.mjs`: four new tests on a pretend clone in a temporary folder (real git, git's
  global and system settings left out, a made-up origin that is never contacted). They fail on `main` and pass here.
- Dry run on Astra's hub copy, 2026-12-02 (on `main`, origin/main as fetched that morning): 216 local branches. Safe
  to delete 83. Keep 133: checked out in a worktree 85 (64 of them merged, which can go once their worktrees are
  removed), newest commit from the last 7 days 24 (all merged), not fully merged 23 (179 commits), the main branch 1
  (checked out). None of her 3 kept branches is in the hub. Nothing was deleted: `--apply` was not run.
- Not changed: worktrees themselves (their branches are only skipped, never removed), GitHub Aquarium's page and
  `system-map.json` (the branch-sweeper's text on the map does not mention `--local` yet).

Claude Opus 5.5 (claude-opus-5-5), 2026-12-02.
