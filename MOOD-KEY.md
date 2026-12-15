# Mood key

*What each mood means, for every pet. Generated from `mood_key` and each pet's `audit` in [pets.json](pets.json) by `npm run build`. The Farmer's desk shows the same key with each pet's current mood and bubble.*

Every pet uses the same meanings, so a face reads the same everywhere. `{subject}` is what the pet checks; `{needs}` is what it asks Astra for when it is curious. The meanings are Astra's sketch of 2026-10-18 ([PET-PROGRAM-FRAMEWORK.md](PET-PROGRAM-FRAMEWORK.md), section 3), most urgent first: when several apply, the first one shows.

**One mood, the same everywhere** (Astra, 2026-11-14: "I want all of the pets everywhere to have the same status"). On Astra's PC, The Farm's pet-moods ([scripts/pet-moods-20261114.mjs](scripts/pet-moods-20261114.mjs), started by Startup Star) works out each pet's mood every five seconds from what its own program says, a key request waiting on her (curious) and the Farmer's round from the past week. The desktop pets and every pet program page (the pet at the top, its emotions panel and its friends) show that mood with its sticker; Deck Duck's Stream Deck keys do too (since 2026-11-26, findastra/deck-duck). Alarmed, sick, curious, worried, happy and sad show everywhere; idle, awake and sleepy are calm, so each place keeps its own.

| Mood | Means |
|---|---|
| `alarmed` | Alarmed: a connected source reports an alarm, or there may be a security breach. |
| `sick` | Sick: too many of my tools are broken, or my program is. |
| `curious` | Curious: I need your OK or your input: {needs}. |
| `worried` | Worried: something slipped with {subject}: a missed run, a missed check, a failed audit or too many tokens. |
| `happy` | Happy: something new is ready: fresh work on {subject}, a suggestion or an idea. |
| `sad` | Sad: you haven't opened me in more than two weeks. |
| `idle` | Idle: my program is open, but you haven't used it for a while. |
| `blink` (awake) | Awake: my program is open and you've used it recently. |
| `sleep` (sleepy) | Sleepy: I'm running in the background. {Subject} needs nothing from you. |

## Each pet

A pet changes its own lines by submitting `moods` (and `audit`) in `hub.submit` in its pet.json. See [PET-FILES.md](PET-FILES.md).

| Pet | Checks | How often | When it is curious it needs |
|---|---|---|---|
| **Friendly Farmer** | the pet registry and the System Map | daily | a FARMER_TOKEN secret so I can see the private pet repos |
| **GitHub Goldfish** | the findastra GitHub account | weekly, Monday | a GitHub token that can read the private repos |
| **Data Chip** | Data Dealer's repo | weekly, Tuesday | your answer to a decision on the ops dashboard |
| **API Fairy** | your API key notes: which keys have gone stale, where each one lives and what uses it | weekly, Wednesday | your OK to replace a stale key |
| **Unity Unicorn** | your Unity and VRChat project notes | weekly, Thursday | a project opened in Unity so I can check it |
| **Python Panther** | your Python lessons | weekly, Friday | you to do the next lesson |
| **Astra Wisp** | AI Astra: her mind, VRChat body and voice | weekly, Saturday | the AI Astra app started on your PC |
| **Health Hummy** | my own files (never your check-ins) | weekly, Sunday | a check-in only you can make |
| **Finance Finch** | my own files (never your entries) | weekly, Monday | an entry only you can add |
| **Mommy's Mommies** | Mommy's classes and events | weekly, Tuesday | a date or teacher confirmed for a session |
| **Papermon Pet** | the science desk and its live site | weekly, Wednesday | a look at the live site |
| **File Master** | your PC's folders and projects | weekly, Thursday | the scanner run on your PC |
| **Discord Damsel** | the OpenAI and Anthropic presence apps | weekly, Friday | Discord open with activity sharing on |
| **Portfolio Puffer** | your updates worth sharing | weekly, Saturday | a drafted update approved or posted |
| **Drum Dog** | your track ideas and samples | weekly, Sunday | a sample permission confirmed |
| **VSCode Angel** | your code cleanup worklist | weekly, Monday | a finding reviewed |
| **Gone Ghost** | your security checklist | weekly, Tuesday | a security step only you can do |
| **Project Parrot** | your project ideas | weekly, Wednesday | a yes or no on an idea that is due |
| **Voicemeeter Bug** | the app's build, fake-API recovery checks, and selected output reconnect monitoring | weekly, Thursday | a compatible installed Voicemeeter Remote API; a listening check when audible distortion persists |
| **Platform Platypus** | how Astra's pages look across iPhone, Android, iPad and desktop | weekly, Friday | something only you can do |
| **Log Lynx** | the farm’s logs and crash windows | weekly, Saturday | a look at a crash I caught |
| **Packet Piranha** | the network: loss, latency, DNS and routes | weekly, Sunday | a host to trace |
| **Forensic Ferret** | cases and their chains of custody | weekly, Monday | what you saw at a moment with no crash record |
| **Role Fairy** | every Discord bot: its servers, roles, permissions and health | weekly, Tuesday | a bot's access to its server, or your OK for a new bot |
| **RGBee** | your RGB lights and scenes | weekly, Wednesday | your OK to run the OpenRGB admin task script again after each OpenRGB rebuild (one administrator click), and how the Light Strip's two broken spots look (your rule, 2026-12-07: dark when a spot can't show the right colour) |
| **Spoonfed Sugarcube** | Spoonfed’s restaurant discovery, saved spots, and sample-data labels | weekly, Thursday | review of Spoonfed Sugarcube draft artwork and a live restaurant provider before real recommendations |
| **Claude Bot** * | the Claude Bot plan and build | weekly, Friday | a decision on the plan |
| **Mine Mole** * | the crypto mining research | weekly, Saturday | your power price and graphics card model |
| **Mail Snail** * | your mail: bills not paid yet, and what could be sorted or cleaned up | weekly, Sunday | which mail I may read (no mail account is connected yet) |
| **Patch Cat** * | the security patches Windows, your drivers and your apps are still missing | weekly, Monday | a job: what should Patch Cat do |
| **Meme Fiend** * | your saved memes (on your PC only) | weekly, Tuesday | a meme folder chosen |
| **Gif Giraffe** * | Astra's GIF Maker: whether it still opens and makes a GIF | weekly, Wednesday | a job: what kind of GIFs should I make |
| **Backup Beaver** * | your backups: when each one last ran, where it is and how to get it back | weekly, Thursday | where your backups are kept |
| **Rift Rabbit** * | your VR software and performance notes | weekly, Friday | your headset and PC details |
| **Fuzzboi Friend** * | the Fuzzboi maker and its live site | weekly, Saturday | your OK to register me in the hub |
| **Wifi Butterfly** * | the radios nearby: unknown Wi-Fi networks and Bluetooth devices | weekly, Sunday | a job: what should Wifi Butterfly do |
| **Deck Duck** * | your Stream Deck: what every button does on every profile, and any button that does nothing | weekly, Monday | a look at a button that does nothing |
| **Mesh Moth** * | the Meshtastic node plan | weekly, Tuesday | a job: what should Mesh Moth watch |
| **Raspberry Berry** * | Astra's Raspberry Pi projects | weekly, Wednesday | site storage allowed for the page (custom lines: happy, worried, sad, sick, alarmed) |
| **Chat Rat** * | the chats it has filed and their index | weekly, Thursday | where your Claude and OpenAI chats are saved |
| **Workflow Whale** * | pairing, capture privacy, feedback delivery and device acceptance | weekly, Friday | native iPad verification and a verified chat adapter |
| **Linux Penguin** * | the Linux computers on the farm, MacAttack first | weekly, Saturday | his first check on a real Linux computer (the Kali MacBook) |
| **Kernel Koala** * | what runs on the PC: leftovers, memory and what starts at sign-in | weekly, Sunday | your OK to stop a leftover or switch a sign-in item off |
| **Inference Iguana** * | the graphics cards: their memory, how busy they are and what is using them | weekly, Monday | a look at a program that keeps the graphics card busy with no window, or at what fills its memory |
| **Skill Scout** * | the agent and skill files of every assistant, and its skill catalog | weekly, Tuesday | your OK on which skills to adopt, fix or retire |
| **Journal Jellyfish** * | the diary, its nightly reminder and its backups | weekly, Wednesday | a look at the diary on your PC |
| **AI Dashund** * | every AI model you use (local and cloud), its benchmark exam scores, the research library and the research paper plan | weekly, Thursday | your OK before a model is downloaded or an exam is run, and your review of the research paper plan |
| **Door Dormouse** * | The Threshold's page, the Liminal Doors floors and the tools tracker | weekly, Friday | nothing yet |
| **White Hat Weasel** * | authorized security tests, port checks of your devices and the scan log | weekly, Saturday | your OK before every test |
| **Gatekeeper Goddess** * | the grants, agent keys and YubiKey enrollment | weekly, Sunday | the YubiKey steps only you can do |
| **Cipher Owl** * | encryption, keys and certificates | weekly, Monday | nothing yet |
| **Roaming Raven** * | remote access, VPN and the tailnet | weekly, Tuesday | nothing yet |
| **Pet Police Officer** * | every write and agent key use it watches | weekly, Wednesday | nothing yet |
| **PC Master** * | your PC’s core tools: which are on the PC, signed and up to date | weekly, Thursday | your OK to accept a tool’s license or install one |
| **Flowsheet Flamingo** * | your engineering, maths and study programs: which are on the PC, signed and up to date | weekly, Friday | your OK to download or update a program |
| **Server Salamander** * | your home servers: what runs on each, whether it is up, and its health | weekly, Saturday | a server to look after |
| **Intel Owl** * | new security advisories and CVEs for the programs on the farm | weekly, Sunday | your OK for a new source |
| **Cluster Crab** * | where each pet server and helper runs, and what stops when a device goes down | weekly, Monday | a second device in hosts |
| **Docker Dragon** * | your Docker containers and the sandbox: their health, unused images and disk use | weekly, Tuesday | your OK before a container is stopped or removed |
| **Update Urchin** * | outdated packages in every repo, with a way back for each update | weekly, Wednesday | your OK before an update |

\* in the pipeline: on GitHub, not registered yet.
