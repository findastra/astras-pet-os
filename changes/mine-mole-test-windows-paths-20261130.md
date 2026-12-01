# Mine Mole's mining test passes on Windows · 2026-11-30

By Claude Opus 5.5 (`claude-opus-5-5`) for Astra, in the Deck Duck chat.

Astra, 2026-11-30: "Do this task here: “Fix Mine Mole's mining test on Windows”". The Deck Duck chat found it while
testing #472.

**What was wrong.** Since #428 (Crypto Burrow's five mining tools, 2026-11-21),
`test/mine-mole-mining-tools-test-20261121.mjs` failed 4 of its 7 tests on Astra's Windows PC, on `main` too:
- the core hashes like SHA-256;
- the core counts leading zero bits and finds a nonce;
- the money equations match the worked examples;
- the ledger keeps its schema.

They load the mining core with `require(new URL(CORE, root).pathname)`. On Windows a URL's path is
`/C:/...`, with a slash before the drive letter and `%20` for every space, which Node cannot open. On Linux (GitHub's checks) it is a real path, so the tests
passed there.

**The fix.** The test now loads the core through `fileURLToPath(new URL(CORE, root))`, which gives a real path on
Windows and Linux. Only the test changed. Mine Mole's tools and pages are untouched, and the mining core was already
correct.

**Checked:**
- 7 of 7 pass on Windows from Git Bash, both in a scratch LF worktree and in a folder named with an apostrophe and a
  space, like her `Astra's PetOS`.
- The full `npm test` has no failures left.

The one other `new URL(...).pathname` in the tests (`test/pet-program-pages-test-20261018.mjs`, line ~411) only turns
a link into a repo path against a made-up `file:///x/` base and never opens a file, so it is left as it is.
