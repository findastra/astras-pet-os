# Discord Tower's archive viewer: no button while it is planned (2026-12-08)

The click test (#609's last comment, 2026-12-07; run again on geekom for #629's task 6) found "Get the local viewer"
on Discord Tower's page a dead end. It linked to `discord-damsel-archive-review-20261020.html` in discord-tower, and
that file is on no branch there and in no pull request. The page that moved, `findastra-discord-presence-20261018.html`,
sends visitors to the same page, so the click test listed it twice.

- **What changed:** `dmArchiveBody` in `scripts/pet-program-pages-20261018.mjs`. While the viewer's system-map node is
  planned (not `now`), the DM archive review box says "Planned · adoption pending" and "Not built yet", with no button.
  When the node becomes `now`, the button comes back with the node's link, as before.
- **Test:** `test/damsel-archive-launcher-test-20261020.mjs` checks both: no button while planned, the button with the
  node's link once it is `now`.
- **Rebuilt** with `npm run build`: only `apps/pet-programs/discord-tower-20261018.html` changed.
- **Checked:** the click test on both pages, nothing broken (it was 2 dead ends before).
- Not changed: the viewer itself. Its page has to be written again in discord-tower before the box can offer it.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-08. #629 task 6, #609.
