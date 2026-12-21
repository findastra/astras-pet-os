# Astra's GIF Maker inside its own tool box on Gif Giraffe's page (2026-12-03)

**Astra, 2026-12-03** (deck answer 14, "All recommended"): GitHub Pages on for astras-gif-maker, and the GIF maker shown
inside a tool box on Gif Giraffe's pet program page, like Astra's Window Star. This replaces hub #218 (2026-10-22, a
tool panel that only named the page, from before "On the page first, no breakouts" and before Pages was on).

- `system-map.json`: a new tool of Astra's GIF Maker, `gif-maker-tool` (`astras-gif-maker-v1.0-gif-maker-tool-v1.0`,
  `of: gif-maker`, `now`), built the way the Window Star's node is: `url` is the page on GitHub Pages
  (https://findastra.github.io/astras-gif-maker/astras-gif-maker-20261022.html) and `embed` is the same page with
  `?embed`, so the pet program spawner puts it in an iframe inside its own rounded tool box in L1 under Native tools.
  It is `frame: "wide"` and `in_pill: true`, as PET-PROGRAM-FRAMEWORK.md section 3 asks of a tool that works on the
  page ("On the page first, no breakouts"), and starts open: it is the page's only tool box.
- The page side is findastra/astras-gif-maker#9 (merged): with `?embed` the GIF maker drops its title and footer, has
  no background of its own, and posts `tool-panel-height` on load and on every resize, the message the pet program
  page already listens for, so the box fits it with no scroll bar inside.
- `pets.json`: Gif Giraffe's repo is public now (checked on GitHub, 2026-12-03), so its `visibility` says `public`.
- `INTELLIGENCE-LEVELS.md`: Gif Giraffe's program column names the tool.
- `npm run build`: Gif Giraffe's page (Native tools 0 to 1, the GIF maker in its box, the Pet ID now links the repo),
  TOOLS-AND-TRICKS.md, the System Map page and the Markdown pets.

Not done: the tool's right light stays orange until a check is recorded in pets.json `checks`; nobody has built a GIF
inside the tool box with Astra there yet.

Claude Opus 5.5 (`claude-opus-5-5`), 2026-12-03, card 511.
