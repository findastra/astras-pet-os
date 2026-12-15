# How the pets relate

*Generated from `relations`, `rounds` and `pipeline` in [pets.json](pets.json) by `npm run build`. Edit pets.json, not this file. The rules behind it are in [PET-FILES.md](PET-FILES.md).*

## How a change is saved

Changes start at the bottom and are saved upward. Nothing generated is edited by hand.

| Level | Who | Owns | Saves by |
|---|---|---|---|
| 1 | **Astra** | Approvals: new art (it costs money), a pet's job, anything in a card waiting on her | Answering a card, or telling an assistant |
| 2 | **Friendly Farmer** (`astras-pet-os`) | `pets.json`: who exists, kinds, art, relations, the mood key | His daily round, and assistants working on this hub |
| 3 | **Each pet's repo** | Its own app, README, cards, and its own name, job, status, bubble lines, mood lines and audit | Editing its `pet.json`, and submitting identity changes in `hub.submit` |
| 4 | **Generated** | `ROSTER.md`, the README table, the Farmer's desk, `MOOD-KEY.md`, this file, `status/pets-status.json`, the profile's pet list | Never by hand: the build and the rounds rewrite them |

```mermaid
flowchart TD
  A(["Astra"]) -->|asks| S["Any assistant session"]
  S -->|creates or changes| P["Pet repo<br/>pet.json · README · handoffs/"]
  P -->|"hub.submit in pet.json"| F{{"Friendly Farmer<br/>daily round"}}
  F -->|finds new pet repos| PL["pets.json pipeline"]
  PL -->|"register card + Astra OKs the art"| R["pets.json pets"]
  F -->|"self-audit on each pet's day"| ST["status/pets-status.json<br/>mood + bubble"]
  R --> B["npm run build"]
  ST --> B
  B --> C["ROSTER.md · Farmer's desk<br/>MOOD-KEY.md · RELATIONS.md"]
  R --> PR{{"Profile round, daily"}}
  PR --> PF["findastra/findastra README"]
  R -->|"registry, pet words"| G{{"GitHub Goldfish"}}
  G -->|"findings as cards"| F
  ST -->|"curious pets: Needs you"| A
```

## Who tells whom

Thick arrows work today. Plain arrows are planned (in a plan or a card). Dotted arrows are ideas nobody has agreed to yet. A name with * is in the pipeline: on GitHub, not registered yet.

```mermaid
flowchart LR
  subgraph Keepers["Keepers"]
    astras_pet_os["Friendly Farmer"]
    github_goldfish["GitHub Goldfish"]
    file_master["File Master"]
  end
  subgraph Safety["Safety"]
    api_fairy["API Fairy"]
    ghost_protocol["Gone Ghost"]
    backup_beaver["Backup Beaver *"]
  end
  subgraph Making["Making"]
    project_parrot["Project Parrot"]
    vscode_angel["VSCode Angel"]
    portfolio_puffer["Portfolio Puffer"]
    unity_unicorn["Unity Unicorn"]
    rift_rabbit["Rift Rabbit *"]
    astras_gif_maker["Gif Giraffe *"]
    meme_fiend["Meme Fiend *"]
  end
  subgraph Stage["Stage"]
    mommys_mommies["Mommy's Mommies"]
    drum_dog["Drum Dog"]
    rgbee["RGBee"]
    deck_duck["Deck Duck *"]
    claude_bot["Claude Bot *"]
    discord_tower["Discord Damsel"]
  end
  subgraph Private["Private"]
    health_hummy["Health Hummy"]
    finance_finch["Finance Finch"]
  end
  white_hat_lab["White Hat Weasel *"]
  server_hearth["Server Salamander *"]
  kernel_grove["Kernel Koala *"]
  pets["Every pet"]
  astra(["Astra"])
  profile["Profile README"]
  data_dealer["Data Chip"]
  mail_snail["Mail Snail *"]
  role_fairy["Role Fairy"]
  mine_mole["Mine Mole *"]
  mesh_moth["Mesh Moth *"]
  raspberry_berry["Raspberry Berry *"]
  wifi_butterfly["Wifi Butterfly *"]
  packet_river["Packet Piranha"]
  log_den["Log Lynx"]
  evidence_locker["Forensic Ferret"]
  the_threshold["Door Dormouse *"]
  pc_master_race["PC Master *"]
  white_hat_lab ==>|findings| server_hearth
  server_hearth ==>|findings| kernel_grove
  pets ==>|registry| astras_pet_os
  astras_pet_os ==>|status| pets
  astras_pet_os ==>|status| astra
  astras_pet_os ==>|shipped| profile
  astras_pet_os ==>|registry| github_goldfish
  github_goldfish ==>|findings| astras_pet_os
  astras_pet_os ==>|registry| file_master
  file_master -->|idea| astras_pet_os
  project_parrot -->|idea| astras_pet_os
  github_goldfish -.->|findings| vscode_angel
  github_goldfish -.->|findings| ghost_protocol
  api_fairy -.->|keys| ghost_protocol
  rgbee ==>|keys| api_fairy
  claude_bot -.->|keys| api_fairy
  data_dealer -.->|keys| api_fairy
  github_goldfish -.->|keys| api_fairy
  astras_pet_os -.->|shipped| portfolio_puffer
  claude_bot -.->|status| discord_tower
  mommys_mommies -.->|cue| rgbee
  mommys_mommies -.->|cue| drum_dog
  drum_dog -.->|cue| rgbee
  deck_duck -.->|cue| rgbee
  deck_duck -.->|cue| claude_bot
  rift_rabbit -.->|findings| unity_unicorn
  astras_gif_maker -.->|art| meme_fiend
  file_master -.->|findings| backup_beaver
  mail_snail -->|findings| finance_finch
  mommys_mommies -->|cue| discord_tower
  role_fairy -->|status| discord_tower
  github_goldfish -.->|shipped| portfolio_puffer
  mine_mole -.->|findings| finance_finch
  mesh_moth -.->|status| raspberry_berry
  wifi_butterfly -.->|status| raspberry_berry
  packet_river ==>|findings| log_den
  log_den ==>|findings| evidence_locker
  packet_river ==>|findings| evidence_locker
  log_den -->|status| astras_pet_os
  the_threshold -->|findings| unity_unicorn
  pc_master_race -->|findings| kernel_grove
```

### What travels

| Kind | Means |
|---|---|
| `registry` | who exists, and each pet's name, job, status, moods and lines |
| `status` | a pet's mood and its one-line bubble |
| `findings` | problems found by an audit |
| `card` | a task left in a handoffs/ folder |
| `keys` | which API keys a pet uses (never the key itself) |
| `idea` | a project idea |
| `shipped` | what changed: new repos, new pets, status changes |
| `cue` | a live trigger: a scene, a beat, a button |
| `art` | drawings and mood frames |

### Every link

| From | To | Carries | State | Why |
|---|---|---|---|---|
| White Hat Weasel * | Server Salamander * | `findings` | now | White Hat Weasel's port watch lists every port open on the PC every 10 minutes; Server Salamander reads that list (never a second scan) to find every server that is not the farm's own (Astra, 2026-12-08, issue #630). |
| Server Salamander * | Kernel Koala * | `findings` | now | Server Salamander only lists servers and stops nothing; to stop one, he points to Kernel Koala's process-sweep, and for one of our own servers to White Hat Weasel's menu in Startup Star. |
| Every pet | Friendly Farmer | `registry` | now | Every pet submits changes to its name, job, status, moods and lines through its own pet.json; the Farmer's daily round takes them. |
| Friendly Farmer | Every pet | `status` | now | The daily round runs each pet's self-audit on its day and writes its mood and bubble. |
| Friendly Farmer | Astra | `status` | now | Every sick pet's need is listed on the Farmer's desk under Needs you. |
| Friendly Farmer | Profile README | `shipped` | now | The profile round keeps findastra/findastra matched to the repos on GitHub. |
| Friendly Farmer | GitHub Goldfish | `registry` | now | The Goldfish reads pets.json, the pet words and the profile style. |
| GitHub Goldfish | Friendly Farmer | `findings` | now | Account-wide problems go to the Farmer as cards. |
| Friendly Farmer | File Master | `registry` | now | File Master uses the pet words and file names. |
| File Master | Friendly Farmer | `idea` | planned | New project folders on the PC become candidates. |
| Project Parrot | Friendly Farmer | `idea` | planned | An idea Astra says yes to becomes a new pet repo. |
| GitHub Goldfish | VSCode Angel | `findings` | idea | Code findings become worklist items. |
| GitHub Goldfish | Gone Ghost | `findings` | idea | A secret found in a repo becomes a checklist step. |
| API Fairy | Gone Ghost | `keys` | idea | An old or exposed key becomes a checklist step. |
| RGBee | API Fairy | `keys` | now | Govee’s cloud key came through an API Fairy key request; Light Hive with OpenRGB reads it by name (the Mirror, and Govee’s own effects) and never writes it down. |
| Claude Bot * | API Fairy | `keys` | idea | Quick chat uses an Anthropic key. |
| Data Chip | API Fairy | `keys` | idea | Data Dealer uses several service keys. |
| GitHub Goldfish | API Fairy | `keys` | idea | The Goldfish uses a GitHub token. |
| Friendly Farmer | Portfolio Puffer | `shipped` | idea | What the daily round saw change becomes draft portfolio updates. |
| Claude Bot * | Discord Damsel | `status` | idea | Claude Bot's status feeds the Anthropic presence card. |
| Mommy's Mommies | RGBee | `cue` | idea | A class or show starts its lighting scene. |
| Mommy's Mommies | Drum Dog | `cue` | idea | A session pulls its track list. |
| Drum Dog | RGBee | `cue` | idea | Lights follow the track's beat. |
| Deck Duck * | RGBee | `cue` | idea | Stream Deck buttons switch scenes. |
| Deck Duck * | Claude Bot * | `cue` | idea | A Stream Deck button opens quick chat. |
| Rift Rabbit * | Unity Unicorn | `findings` | idea | VR performance notes feed world build tasks. |
| Gif Giraffe * | Meme Fiend * | `art` | idea | GIFs Gif Giraffe makes go to the meme collection. |
| File Master | Backup Beaver * | `findings` | idea | What File Master finds unprotected is what Backup Beaver should copy. |
| Mail Snail * | Finance Finch | `findings` | planned | Bills Astra has not paid yet, found in her mail, go to Finance Finch. Astra, 2026-10-12. Finance data stays on her PC. |
| Mommy's Mommies | Discord Damsel | `cue` | planned | Mommy's Mommies lists a Discord connection as planned; Discord Damsel manages Astra's Discord apps. |
| Role Fairy | Discord Damsel | `status` | planned | Role Fairy runs every Discord bot (Astra, 2026-10-18); Discord Damsel keeps Astra's own presence and shows how the bots are. |
| GitHub Goldfish | Portfolio Puffer | `shipped` | idea | Portfolio Puffer plans a GitHub connection; the Goldfish already reads the whole account. |
| Mine Mole * | Finance Finch | `findings` | idea | Whether mining is worth the power is a money question for Finance Finch. Finance data stays on the PC. |
| Mesh Moth * | Raspberry Berry * | `status` | idea | The cyberdeck plan puts a LoRa HAT on the Pi: the Meshtastic node runs on the Raspberry Pi. |
| Wifi Butterfly * | Raspberry Berry * | `status` | idea | The cyberdeck plan puts a Wi-Fi HAT on the Pi. |
| Packet Piranha | Log Lynx | `findings` | now | Every network sample and change is a farm event in Log Den’s record format, so a crash can be checked against the network at that moment. |
| Log Lynx | Forensic Ferret | `findings` | now | Every crash Log Lynx catches, with its picture and stack trace; Forensic Ferret opens a case two minutes later. |
| Packet Piranha | Forensic Ferret | `findings` | now | The network samples around each case: fine, or what was wrong. |
| Log Lynx | Friendly Farmer | `status` | planned | The Farmer watches Log Lynx’s heartbeat, so a silent Log Lynx is noticed too (PET-PROGRAM-FRAMEWORK.md, section 8). |
| Door Dormouse * | Unity Unicorn | `findings` | planned | The Threshold prepares world build requests; Unity Unicorn owns reusable editor tools. Exchanges are manual exports until an authorized bridge exists. |
| PC Master * | Kernel Koala * | `findings` | planned | PC Master points to Kernel Grove for stopping a program or switching a sign-in item: Task Manager cleanup stays Kernel Koala’s (Astra, 2026-11-03). |

### Private pets

Health Hummy, Finance Finch. These pets' data never leaves the PC. Other pets do not read from them, and the self-audit checks only their repo files.

### On their own so far

Python Panther, Astra Wisp, Papermon Pet, Voicemeeter Bug, Platform Platypus, Spoonfed Sugarcube, Patch Cat *, Fuzzboi Friend *, Chat Rat *, Workflow Whale *, Linux Penguin *, Inference Iguana *, Skill Scout *, Journal Jellyfish *, AI Dashund *, Gatekeeper Goddess *, Cipher Owl *, Roaming Raven *, Pet Police Officer *, Flowsheet Flamingo *, Intel Owl *, Cluster Crab *, Docker Dragon *, Update Urchin *. Every pet still submits to the Farmer and audits itself; these have no links to other pets yet.
