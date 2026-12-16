# Halo List gets a learning tool for every coding language Astra uses · 2026-12-08

By Claude Opus 5.5 (`claude-opus-5-5`) for Astra.

Astra, 2026-12-08: "I want you to do an audit of every single coding language that I use, GitHub, or you use ... There's
a [pet] called Code Angel, and I want there to be a tool for each programming language. Call it said coding language
learning tool, and inside of there, there's basically just a list of commands and what they do. And then the top has a
summary of what the difficulty of the language, the use and intent, commonality ... what year it came out, anything else
you think I'm missing for how to learn coding tools."

"Code Angel" is read as VSCode Angel (Halo List, pet program #16), the pet for code.

## The audit

Sources: the System Map's per-repo language measurements (`code.repos`, 58 repos) and GitHub's main language for each of
the account's repos (2026-12-08). Private repos show only their main language from this session, so a language used in
a small part of a private repo can be missing.

| Language | Repos (measured) | Notes |
|---|---|---|
| HTML | 42 | Every pet program page |
| JavaScript | 17 | The hub's build and tests (.mjs) |
| PowerShell | 14 | Installer, Startup Star |
| Batchfile | 8 | Launchers |
| C# | 8 | Desktop pets, background pets; also the Unity and VRChat worlds by GitHub's main language |
| CSS | 6 | Plus inside nearly every page |
| Python | 4 | Plus color-coder, detour-into-vr, astras-gif-maker by main language |
| Shell (Bash) | 3 | linux-iceberg, paper-girl, chat-rat |
| VBScript | 2 | the-pilot-plant, pc-master-race |
| TypeScript, SQL | 1 each | paper-girl (also papermon, spoonfed for TypeScript) |
| Swift | 1 | workflow-whirlpool |
| ShaderLab / HLSL | main language of poppy | |
| Roff | the hub's Linux man page | |
| JSON, YAML, Markdown | every repo | Data and docs |
| Rust | none | Astra named it; included so it is ready |

## Then: one page, every command, and the missing languages (same day)

Astra: "How many commands are usually there for every coding language? I want every single command on there. Why are
you still making other pages for the tools? We want them all to be on one page ... make sure that all of those
languages that I don't have are also on there."

- **One tool, not 18.** `halo-list-v1.0-coding-language-learning-tool-v1.0` is Halo List's only tool box for it; a
  language picker at the top draws only the chosen language, so the page stays fast (447 commands draw in under
  0.1 s). The 18 per-language boxes each loaded their own copy of the page, which is why they had started closed.
- **26 languages, 6,199 commands.** Eight new ones that her testing, auditing and infrastructure pets need but no repo
  uses yet: Regex, Git, JSON Schema, jq, Docker (Dockerfile and Compose), systemd units and cron, Sigma, YARA.
- **"Every single command":** each list is the whole finite core of its language (keywords, operators, built-ins,
  statements) plus the complete standard set where a language has no finite list (every HTML element, the commonly
  supported CSS properties, PowerShell 7's built-in module cmdlets plus Pester, bash builtins plus the standard Linux
  programs, Python's built-ins plus its most used standard library). Written by six helper agents of this session;
  jq examples were run against jq 1.7, tricky TypeScript through tsc, JavaScript in Node 22, JSON Schema in Ajv.
  Newer features say which version they need. Not every example was run.
- **Nine pet chats were opened** (Astra: "break up a chat for each one of these other agents and tell it what to do")
  for the pets whose repos hold no code yet: Iron Gates, Container Hoard, Test Track, Update Tidepool, Cluster Shore,
  White Hat Lab, The Triage Desk, The Police Station, Threat Observatory. Each writes its design (with a "Languages
  this pet needs" section that names these tools), a plan and a question slideshow as a draft pull request in its own
  repo, and stops for Astra's OK before any code.

## What changed

- `apps/vscode-angel-languages-20261208.js`: the 26 languages, each with difficulty (1 to 5), what it is for, how common
  (a rough tier from public surveys), year, who made it, where it runs, files, how it reads, where Astra uses it, a
  first program, how to run it, what to learn next, a tip, the official guide, and 77 to 447 commands, each with what
  it does and an example.
- `apps/vscode-angel-language-learning-20261208.html`: one page, one tool box: a language picker at the top;
  "All languages" shows every summary and the audit table; `?lang=<id>` opens one directly. Search box on the commands. Nothing loaded from the internet;
  text goes on screen with `textContent` only.
- `apps/vscode-angel-in-tool-20261208.js`: fits the page in its tool box (as Crypto Burrow's tools do).
- `system-map.json`: one native tool of `vscode-angel`, `halo-list-v1.0-coding-language-learning-tool-v1.0`.
- `test/vscode-angel-language-tools-test-20261208.mjs`: every language in the code audit has a tool; each has its
  summary and at least 75 commands; the eight new languages are there; one tool of vscode-angel holds the page; the
  page loads nothing remote and the list stays data.
- Generated by `npm run build`: Halo List's page, TOOLS-AND-TRICKS.md's registry, the System Map page and the
  Markdown pets.

## Not decided here (for Astra)

- The tool name was picked by Claude from Astra's words ("coding language learning tool"). Names of tools are not pet names, so
  `pet-programs.json` is unchanged.
- Halo List's L1 status in INTELLIGENCE-LEVELS.md is not changed.
