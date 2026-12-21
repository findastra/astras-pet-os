// Every pet's own server (Astra, 2026-11-20): "every pet gets its own server ... named after their pet program, and
// then dash server dash the date"; one server per pet, and its name written once, as `server` in its pets.json entry
// ("I want the one server per pet ... all recommended everything else"). Flash Audit check A72.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(join(root, file), 'utf8');
const pets = JSON.parse(read('pets.json'));
const programs = JSON.parse(read('pet-programs.json')).programs;
const star = read('scripts/desktop-pets-20261011.cs');
const slug = (name) => String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const withServer = [...(pets.pets || []), ...(pets.pipeline || [])].filter((p) => p.server !== undefined);

test('each server is named after its pet program, then -server- and the date, inside its pet\'s folder', () => {
  assert.ok(withServer.length > 0, 'at least one pet names its server');
  for (const pet of withServer) {
    const program = programs.find((p) => p.repo === pet.repo);
    assert.ok(program, `${pet.repo}: a pet program in pet-programs.json`);
    const file = pet.server.split('/').pop();
    assert.match(pet.server, /^([a-z0-9][a-z0-9-]*\/)*[a-z0-9][a-z0-9-]*-server-20[0-9]{6}\.(exe|mjs|js|ps1)$/, `${pet.repo}: a plain path`);
    // Light Hive (Astra, 2026-12-21: "chagne the name to just plain Light Hive") keeps its file's older name,
    // light-hive-with-openrgb-server-: light-hive-server- is the first server's own name, which the one-at-a-time switch
    // (rgbee's light-hive-switch-20261206.cs) uses to tell the two apart. Renaming the file waits on her word.
    const stem = pet.repo === 'rgbee' && program.program === 'Light Hive' ? 'light-hive-with-openrgb' : slug(program.program);
    assert.ok(file.startsWith(`${stem}-server-`), `${pet.repo}: ${file} starts with ${stem}-server-`);
  }
});

test('one server per pet, each written once: the star reads it from pets.json and never names the file itself', () => {
  const repos = withServer.map((p) => p.repo);
  assert.equal(new Set(repos).size, repos.length, 'one server per pet');
  for (const pet of withServer) {
    const file = pet.server.split('/').pop();
    assert.ok(!star.includes(file), `the star does not name ${file}`);
    // Log Den's three crash watches share one loop in the star (Log Den's server runs all three).
    const crashWatch = ['log-den', 'packet-river', 'evidence-locker'].includes(pet.repo) && star.includes('Exe=ServerIn(p[0],Path.Combine(parent,p[0]),');
    assert.ok(crashWatch || star.includes(`ServerIn("${pet.repo}"`), `the star starts ${pet.repo}'s server from pets.json`);
  }
  assert.ok(star.includes('PetFiles.Text(pet,"server")'), 'the star reads `server` from pets.json');
});

test('the renames so far, easiest first: Benchmark Rock (#408), Kernel Grove (#411), White Hat Lab (#425), then Wonderland Launchpad', () => {
  const server = (repo) => pets.pipeline.find((p) => p.repo === repo).server;
  assert.equal(server('benchmark-rock'), 'bin/benchmark-rock-server-20261120.exe');
  assert.equal(server('kernel-grove'), 'bin/kernel-grove-server-20261120.exe');
  // White Hat Lab's server is one of the hub's own scripts (the hub carries its tools), so the hub has the file.
  assert.equal(server('white-hat-lab'), 'scripts/white-hat-lab-server-20261120.mjs');
  assert.ok(existsSync(join(root, server('white-hat-lab'))), 'the hub has White Hat Lab\'s server');
  assert.ok(!existsSync(join(root, 'scripts', 'port-watch-20261119.mjs')), 'and not its old name');
  // Wonderland Launchpad's server is the launcher Rift Rabbit installs in its program folder in Astra's PetOS Data, so
  // its name is a plain file name there, and the page tells Astra to start it from the star instead of naming it.
  assert.equal(server('rift-rabbit'), 'wonderland-launchpad-server-20261121.exe');
  assert.ok(star.includes('ServerIn("rift-rabbit",rabbitDir,'), 'the star starts it from that program folder');
  const page = read('apps/pet-programs/vrchat-launcher-20261024.js');
  assert.ok(!page.includes('rift-rabbit-20261024.exe') && page.includes('Start it from Startup Star'), 'the Launch buttons name no program file');
});

test("Log Den's three renames together (2026-11-26): Log Den's server runs all three crash watches; each pet names its own", () => {
  const pet = (repo) => [...pets.pets, ...pets.pipeline].find((p) => p.repo === repo);
  assert.equal(pet('log-den').server, 'bin/log-den-server-20261126.exe');
  assert.equal(pet('packet-river').server, 'bin/packet-river-server-20261126.exe');
  assert.equal(pet('evidence-locker').server, 'bin/evidence-locker-server-20261126.exe');
  // The star starts each from its own repo's folder, and Packet Piranha's and Forensic Ferret's watches stay hosted by
  // Log Den's server (Astra, 2026-11-08).
  assert.ok(star.includes('Exe=ServerIn(p[0],Path.Combine(parent,p[0]),Path.Combine(parent,p[0],"bin",p[0]+"-20261018.exe"))'));
  assert.ok(star.includes('Host=p[0]=="log-den"?null:"log-den"'), 'the two watches stay inside Log Den\'s server');
});

test("Audio Rescue's server (2026-11-27): the Bug's one program, in his own folder, for his start, menu and repair", () => {
  const pet = (repo) => [...pets.pets, ...pets.pipeline].find((p) => p.repo === repo);
  // A plain file name: the Bug runs from his folder, Documents\ChatGPT\Voicemeeter Bug.
  assert.equal(pet('voicemeeter-bug').server, 'audio-rescue-server-20261127.exe');
  assert.ok(star.includes('BugExe { get { return BackgroundPets.ServerIn("voicemeeter-bug",BugDir,'), 'the star takes the Bug\'s program from pets.json');
  assert.ok(star.includes('PetFiles.StartBug("--hosted")') && star.includes('PetFiles.StartBug("--repair")') && star.includes('Exe=PetFiles.BugExe'),
    'his start, his three-click repair and his menu all go through that one path');
  const page = read('apps/voicemeeter-bug-20261008.html');
  assert.ok(page.includes('Voicemeeter Bug\\\\audio-rescue-server-20261127.exe') && !page.includes('voicemeeter-bug-20261008.exe'), 'his page names the server');
});

test("PC Master Race's server is a node script the star starts at sign-in; The Pilot Plant's look runs once and is no server", () => {
  const pet = (repo) => [...pets.pets, ...pets.pipeline].find((p) => p.repo === repo);
  assert.equal(pet('pc-master-race').server, 'pc-master-race-server-20261120.mjs');
  assert.equal(pet('the-pilot-plant').server, undefined, 'a look that runs once and exits is not a server');
  assert.match(star, /AlsoAtSignIn=\{[^}]*"pc-master-race"[^}]*"the-pilot-plant"/);
  assert.match(star, /RunOnce=\{"the-pilot-plant"\}/);
  assert.ok(star.includes('"--look"'), 'the look runs with --look');
});

test("Workflow Whirlpool's server runs Workflow Whale's two watches; the star starts it at sign-in from his folder, with his menu", () => {
  const pet = (repo) => [...pets.pets, ...pets.pipeline].find((p) => p.repo === repo);
  const whale = pet('workflow-whirlpool');
  assert.equal(whale.server, 'workflow-whirlpool-server-20261120.mjs');
  assert.deepEqual(whale.tools.map((t) => t.name), ['screen-watch', 'deskflow-watch', 'ipad-workflow-caster']);
  assert.match(star, /AlsoAtSignIn=\{[^}]*"workflow-whirlpool"/);
  assert.ok(star.includes('ServerIn("workflow-whirlpool",Path.Combine(parent,"workflow-whirlpool"),null)'), 'from the pet\'s own folder');
  assert.ok(star.includes('Folder=Path.Combine(DataRoot,"workflow-whirlpool")'), 'his menu file is read from his data folder');
});

test("Light Hive's server (2026-11-28): the star starts it at sign-in from its install folder, and never stops it to take it over", () => {
  const pet = (repo) => [...pets.pets, ...pets.pipeline].find((p) => p.repo === repo);
  const rgbee = pet('rgbee');
  // A plain file name: rgbee's build script installs the server in Documents\Astra's PetOS Data\rgbee\server, never in
  // the repo, so the name is a file there (like Wonderland Launchpad's). Since 2026-12-01 it is Light Hive's
  // server (Astra chose the OpenRGB version), installed in the same folder by rgbee's openrgb-server build script.
  assert.match(rgbee.server, /^light-hive-with-openrgb-server-20[0-9]{6}\.exe$/);
  assert.equal(rgbee.host, 'windows-pc');
  assert.ok(star.includes('ServerIn("rgbee",Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments),"Astra\'s PetOS Data","rgbee","server"),null)'),
    'from its install folder, and not at all without the line');
  assert.match(star, /AlsoAtSignIn=\{[^}]*"rgbee"/);
  // Stopping it hands the Razer and Corsair lights back to Synapse's and iCUE's own full-brightness looks, and Astra
  // sleeps with her lights at the lowest (rgbee card 002), so the star's take-over pass leaves it running.
  assert.match(star, /HoldsTheLights=\{"rgbee"\}/);
  assert.ok(star.includes('&&!HoldsLights(e.Repo);'), 'Adoptable() leaves a server that holds the lights alone');
});

test("Discord Tower's server (2026-11-30) runs Damsel's presence controls and the three presences: one star entry, never taken over", () => {
  const pet = (repo) => [...pets.pets, ...pets.pipeline].find((p) => p.repo === repo);
  const tower = pet('discord-tower');
  // Astra, 2026-11-30: "Yes, Discord Tower". A module in the pet's own folder (findastra/discord-tower#10).
  assert.equal(tower.server, 'discord-tower-server-20261130.mjs');
  assert.equal(tower.host, 'windows-pc');
  assert.ok(star.includes('ServerIn("discord-tower",Path.Combine(parent,"discord-tower"),null)'), 'from the pet\'s own folder, and not at all without the line');
  assert.match(star, /AlsoAtSignIn=\{[^}]*"discord-tower"/);
  // The three presences no longer start one by one, and they are no longer helpers of their own.
  for (const old of ['openai-discord-presence', 'anthropic-discord-presence', 'ableton-live-discord-presence']) {
    assert.ok(!star.includes(`"${old}"`), `the star no longer names ${old}`);
    assert.ok(!(old in (pets.helpers || {})), `${old} is not a helper of its own`);
  }
  assert.ok(!star.includes('launch.js') && !star.includes('launch-20261102.js'), 'no presence launcher is started');
  // It holds her Discord cards: stopping it to take it over would clear all three from her profile.
  assert.match(star, /NeverAdopted=\{"desktop-commander","discord-tower"\}/);
});
