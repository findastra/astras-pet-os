# Languages for Astra's PetOS

**Official engineering standard · 2026-12-22 · Astra**

Choose the language for the work the pet does. Python is a first-class choice alongside C# and JavaScript. A pet can use just one of them. Keep working implementations and introduce another runtime only when a feature needs it.

## Choose by responsibility

| Work | Default | Where it runs |
| --- | --- | --- |
| Page structure and appearance | HTML and CSS | Browser |
| Buttons, charts and requests | JavaScript. Prefer TypeScript for new shared interfaces when a build step emits browser-ready JavaScript. | Browser |
| Windows desktop, devices, launchers and Unity | C# with the project's .NET or Unity runtime | Local application |
| Analysis, AI, scientific computing, model evaluation and Blender automation | Python 3 | Local task, isolated worker or Blender |
| Generators, builds and web tests | JavaScript on Node.js | Development and CI |
| Installation and system automation | PowerShell on Windows, Bash on Linux | Host shell |
| Searchable local history | SQL with SQLite when queries are needed | Data-owning pet |
| Registries, settings and messages | JSON | Files and API boundaries |
| Guides and decisions | Markdown | Repository |
| Future low-level systems research | Rust, or C for kernel and hardware interfaces | Separate prototypes |

Use local HTTP with JSON for request and response when a server is needed. Consider WebSockets for continuous updates, PostgreSQL for concurrent shared storage and Docker for deployment isolation only when justified. None is a universal installation requirement. Keep the hub's current build usable without Python or a TypeScript compiler.

## Follow one button

1. [Wonderland Launchpad](../apps/pet-programs/rift-rabbit-20261018.html) shows the controls. Change shared page structure in the [generator](../scripts/pet-program-pages-20261018.mjs).
2. The [browser script](../apps/pet-programs/vrchat-launcher-20261024.js) sends the selected setup to `/launch` and checks `/status` on the local machine.
3. [Rift Rabbit's C# server](https://github.com/findastra/rift-rabbit/blob/main/vr-launch-20261024.cs) handles the requests and starts programs. The public page alone cannot start them.
4. An optional future analysis task could summarize frame rates in Python. Python Panther's exercises use invented samples. They do not connect to a running launcher.

## Adding a Python task

Start with a function or a one-shot script. Let the owning pet launch a fixed script with a declared interpreter, timeout and size limit. Keep user input out of shell commands. Use a per-project environment for dependencies and record supported versions and setup. Respect existing grants and keep unrelated features usable if the interpreter is missing.

For a one-shot worker, send one UTF-8 JSON object on standard input. Return one JSON object on standard output, reserve standard error for diagnostics and use a nonzero exit for failure. Validate the version and values on both sides. For example, this teaching contract counts samples strictly below 45 frames per second.

| Case | JSON |
| --- | --- |
| Input | `{"version":1,"fps":[60,45,38,41]}` |
| Success | `{"version":1,"ok":true,"below_45":2}` |
| Empty or invalid samples | `{"version":1,"ok":false,"error":"invalid_samples"}` |

Reject unsupported versions. Display a failed task as unavailable. Reporting zero would falsely suggest every sample passed.

## Before shipping

In the pet's Developer Notes, identify each entry point, its runtime, where data lives, how to build and test it, and any new dependencies. Record why an exception helps. Test success, malformed input, missing dependencies and timeouts where applicable. Check the packaged page as well as its source. A language choice grants no permissions and changes no intelligence level.
