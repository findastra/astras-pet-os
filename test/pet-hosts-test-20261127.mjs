// One farm across all your devices, every pet once (Astra, 2026-11-27): "We dont want duplicate pets right? This Pet
// OS is being designed so pets can live across devices in a unified group of devices right?" pets.json lists the
// farm's devices in `hosts`, and every pet's `server` names the one host it runs on in `host` (card 451). Startup Star
// starts only what is placed on its own device since step 2 (2026-11-28; its --self-test checks how); the Linux
// package does not read `host` yet.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(join(root, file), 'utf8');
const pets = JSON.parse(read('pets.json'));
const map = JSON.parse(read('system-map.json'));
const lists = { pets: pets.pets, pipeline: pets.pipeline, seeds: (pets.seeds || {}).pets, candidates: pets.candidates, retired_pets: pets.retired_pets };
const entries = Object.entries(lists).flatMap(([list, l]) => (Array.isArray(l) ? l : []).map((p) => ({ list, p })));
const hosts = Object.entries(pets.hosts || {}).filter(([id]) => id !== 'about');
const hostIds = new Set(hosts.map(([id]) => id));
const agents = new Set(Object.keys((pets.needs_key || {}).core || {}));
const osKinds = new Set(Object.keys((pets.needs_key || {}).os || {}));

test('pets.json lists the farm\'s hosts, each a Device on the System Map, named by its kind only', () => {
  assert.ok(pets.hosts && typeof pets.hosts.about === 'string', 'pets.json has `hosts` with its `about`');
  assert.ok(hosts.length >= 1, 'at least one host: the farm\'s first computer');
  for (const [id, host] of hosts) {
    const node = map.nodes.find((n) => n.id === id);
    assert.ok(node, `${id}: a node on the System Map`);
    assert.ok(['Device', 'Hardware'].includes(node.category), `${id}: a Device on the System Map, not ${node.category}`);
    assert.ok(osKinds.has(host.os), `${id}: os "${host.os}" is one of needs_key.os`);
    assert.ok(host.agent === null || agents.has(host.agent), `${id}: its host agent is a core part (needs_key.core) or null (not built)`);
    assert.equal(typeof host.job, 'string', `${id}: says what it is for`);
  }
});

test('no host record holds an address, a MAC or a computer name pattern (the hub is public)', () => {
  const text = JSON.stringify(pets.hosts);
  assert.doesNotMatch(text, /\b(?:\d{1,3}\.){3}\d{1,3}\b/, 'no IPv4 address');
  assert.doesNotMatch(text, /\b[0-9a-f]{2}(?:[:-][0-9a-f]{2}){5}\b/i, 'no MAC address');
  assert.doesNotMatch(text, /\b[a-z0-9-]+\.(?:local|lan|home|ts\.net)\b/i, 'no network host name');
});

test('every pet server runs on exactly one host, and only a server has a host', () => {
  const withServer = entries.filter(({ p }) => p.server !== undefined);
  assert.ok(withServer.length > 0, 'at least one pet names its server');
  for (const { list, p } of withServer) {
    assert.equal(typeof p.host, 'string', `${list}/${p.repo}: its server names one host (a string, never a list: one host at a time)`);
    assert.ok(hostIds.has(p.host), `${list}/${p.repo}: host "${p.host}" is in pets.json hosts`);
  }
  for (const { list, p } of entries.filter(({ p }) => p.host !== undefined && p.server === undefined)) {
    assert.fail(`${list}/${p.repo}: has a host but no server (host says where its server runs)`);
  }
});

test('a pet runs only on a host whose system it can run on', () => {
  for (const { list, p } of entries.filter(({ p }) => p.host !== undefined)) {
    const os = ((p.needs || {}).os) || [];
    if (os.length === 0) continue; // runs anywhere its program runs
    const hostOs = pets.hosts[p.host].os;
    assert.ok(os.includes(hostOs), `${list}/${p.repo}: needs ${os.join(' or ')}, but host ${p.host} is ${hostOs}`);
  }
});

test('each repo appears once across the lists, so no pet has a second copy with its own host', () => {
  const repos = entries.filter(({ p }) => p.host !== undefined).map(({ p }) => p.repo);
  assert.equal(new Set(repos).size, repos.length, `one entry per pet with a server: ${repos.join(', ')}`);
});

test("Startup Star starts only the servers placed on its own device (card 451, step 2), named in this computer's own file", () => {
  const star = read('scripts/desktop-pets-20261011.cs');
  // It reads `host` next to `server`, and this computer's device from its farm-host file in the farm's folder (never
  // the pictures copy), which must name one of `hosts`; with no file, only a one-device farm is on that device.
  assert.ok(star.includes('host=PetFiles.Text(pet,"host")'), 'the star reads each server\'s host');
  assert.ok(star.includes('HostFile="farm-host-20261128.json"'), 'one name for the farm-host file');
  assert.ok(star.includes('Path.Combine(PetFiles.Root,HostFile)'), 'read from the farm\'s own folder');
  assert.ok(star.includes('if(text==null)return devices.Count==1?devices[0]:null;'), 'no file: only a one-device farm');
  // Sign-in, the take-over pass, the Bug's start and the menu all go through placement.
  assert.ok(star.includes('internal static List<Entry> AtSignIn() { return AtSignIn(ThisHost()); }'));
  assert.ok(star.includes('&&PlacedOn(e.Repo,placed,me)); }'), 'the sign-in list (and so the take-over pass) is only what is placed here');
  assert.ok(star.includes('if(BackgroundPets.PlacedHere("voicemeeter-bug"))PetFiles.StartBug("--hosted");'), 'the Bug starts only on his device');
  assert.ok(star.includes('if(bug!=null&&BackgroundPets.PlacedHere(bug.Repo))list.Add(bug);'), 'and is taken over only there');
  assert.ok(star.includes('device.Text=BackgroundPets.HostLine();'), 'the star\'s menu says which device this is');
  // The device names stay out of the code: the only ones in it are the self-test's.
  const selfTest = /\/\/ One farm across all of Astra's devices, every pet once \(card 451, step 2, 2026-11-28\)[\s\S]*?\n {6}\}\n/;
  assert.match(star, selfTest, 'the self-test\'s placement checks');
  for (const [id] of hosts) assert.ok(!star.replace(selfTest, '').includes(`"${id}"`), `the star does not name ${id} outside its self-test`);
  // The file is this computer's own: never committed, and never copied from the folder an install is made from.
  assert.match(read('.gitignore'), /^farm-host-20261128\.json$/m);
  const installer = read('installer/install-astras-pet-os-20261014.ps1');
  assert.ok(installer.includes("$farmHost = 'farm-host-20261128.json'") && installer.includes('/XF $farmLock $farmHost .git'), 'the installer leaves it out of a new farm');
});

test("every helper the star starts is placed in `helpers` (2026-11-30), and The Farm's page shows where everything runs", () => {
  const star = read('scripts/desktop-pets-20261011.cs');
  const starLists = { Watched: /Watched=\{([^}]*)\}/, AlsoAtSignIn: /AlsoAtSignIn=\{([^}]*)\}/ };
  const list = (name) => JSON.parse(`[${star.match(starLists[name])[1]}]`);
  const servers = new Set(entries.filter(({ p }) => p.server !== undefined).map(({ p }) => p.repo));
  const startedHelpers = [...list('Watched'), ...list('AlsoAtSignIn')].filter((r) => !servers.has(r));
  const helpers = Object.entries(pets.helpers || {}).filter(([id]) => id !== 'about');
  assert.ok(typeof (pets.helpers || {}).about === 'string', 'helpers explains itself');
  assert.deepEqual(helpers.map(([id]) => id).sort(), [...new Set(startedHelpers)].sort(), 'helpers lists exactly the programs the star starts at sign-in that are not a pet\'s server');
  const repos = new Set([...entries.map(({ p }) => p.repo), ...JSON.parse(read('pet-programs.json')).programs.map((p) => p.repo)]);
  for (const [id, h] of helpers) {
    assert.ok(!servers.has(id), `${id}: a pet's server is placed by its own host, not here`);
    assert.ok(h.host === 'every-device' || hostIds.has(h.host), `${id}: host ${h.host} is a device in hosts, or every-device`);
    assert.ok(repos.has(h.owner), `${id}: owner ${h.owner} is a pet program's repo`);
    for (const k of ['name', 'kind', 'job']) assert.equal(typeof h[k], 'string', `${id}: ${k}`);
  }
  assert.ok(star.includes('registry.TryGetValue("helpers",out helpers)') && star.includes('internal const string EveryDevice="every-device";'), 'the star reads helpers');
  // The Farm's page: one square per device with every server and helper placed there, then every device.
  const page = read('apps/pet-programs/astras-pet-os-20261018.html');
  assert.ok(page.includes('friendly-farmer-where-it-runs'), 'The Farm\'s page has its where-it-runs box');
  for (const [id] of hosts) assert.ok(page.includes(`data-host="${id}"`), `a square for ${id}`);
  for (const { list, p } of entries.filter(({ p }) => p.server !== undefined)) {
    if (!['pets', 'pipeline'].includes(list)) continue; // only these have pet program pages and servers the star starts
    assert.ok(page.includes(String(p.server).split('/').pop()), `${p.repo}'s server is listed`);
  }
  for (const [, h] of helpers) assert.ok(page.includes(`<b>${h.name}</b>`), `${h.name} is listed`);
});
