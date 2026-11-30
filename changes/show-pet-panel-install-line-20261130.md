# show-pet-panel installs the preview tool with skill-install-tool (2026-11-30)

`skills/show-pet-panel/SKILL.md`, in "How": when the editorial-preview-tool is not installed, the trick now says to
install it with Luna's Log's skill-install-tool, like every skill
(`node tools/skill-install-tool/skill-install-tool-20261112.mjs install --yes` in lunas-log). The tool's own
`install --yes` is named only for adding Claude Code's hooks.

Why: since findastra/lunas-log#30 (2026-11-27), skill-install-tool installs the tool from GitHub's main through its
`claude-tools` seat. Since findastra/lunas-log#31 (the same day), the tool's own `install` adds only the hooks: it no
longer copies the tool or its trick, and it changes nothing when the tool is missing. The old line pointed at that
`install`, which on a PC without the tool now only says to run skill-install-tool.

Astra in chat, 2026-11-30: "Yes, fix it". Claude Opus 5.5 (`claude-opus-5-5`), Luna's Log card 010 item 6.
