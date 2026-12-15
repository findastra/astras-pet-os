// Server Hearth's server: Server Salamander's server watch (scripts/server-hearth-server-20261208.mjs, issue #630).
// The farm's servers placed on this device, which run, the other servers from White Hat Weasel's port list, what is new,
// the digest the weekly check reads, his menu and mood, and his own Quit. No Windows calls: every test hands it a
// made-up look. Claude Opus 5.5 (claude-opus-5-5), 2026-12-08.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  farmServers, signInList, build, digest, menu, mood, matches, readPortWatch, once, quit, privacy,
  HELPER_MARKERS, RUNS_INSIDE, PORT_WATCH, PAGE_DATA, DIGEST, SCHEMA, SERVER, LOCK, LABEL, EVERY_MS,
} from '../scripts/server-hearth-server-20261208.mjs';
import { PAGE_DATA as WEASEL_PAGE_DATA, PAGE_VAR as WEASEL_PAGE_VAR } from '../scripts/white-hat-lab-server-20261120.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => readFileSync(join(root, f), 'utf8');
const hubPets = JSON.parse(read('pets.json'));
const programs = JSON.parse(read('pet-programs.json')).programs;
const star = read('scripts/desktop-pets-20261011.cs');
const HOME = 'C:\\Users\\example';
const now = Date.parse('2026-12-08T18:00:00Z');

const pets = {
  hosts: { 'windows-pc': {}, 'home-server': {} },
  pets: [{ repo: 'log-den', pet: 'Log Lynx', server: 'bin/log-den-server-20261126.exe', host: 'windows-pc' }],
  pipeline: [
    { repo: 'packet-river', pet: 'Packet Piranha', server: 'bin/packet-river-server-20261126.exe', host: 'windows-pc' },
    { repo: 'white-hat-lab', pet: 'White Hat Weasel', server: 'scripts/white-hat-lab-server-20261120.mjs', host: 'windows-pc' },
    { repo: 'kernel-grove', pet: 'Kernel Koala', server: 'bin/kernel-grove-server-20261120.exe', host: 'windows-pc' },
    { repo: 'far-away', pet: 'Far Pet', server: 'far-away-server-20261201.mjs', host: 'home-server' },
  ],
  helpers: {
    about: 'x',
    'live-sync': { owner: 'astras-pet-os', name: 'Live Sync', kind: 'tool', host: 'every-device' },
    'chat-rat': { owner: 'chat-rat', name: 'chat-rat serve', kind: 'server', host: 'windows-pc' },
    'the-pilot-plant': { owner: 'the-pilot-plant', name: 'the-pilot-plant look', kind: 'look', host: 'windows-pc' },
  },
};
const progs = [{ repo: 'log-den', program: 'Log Den' }, { repo: 'white-hat-lab', program: 'White Hat Lab' }, { repo: 'astras-pet-os', program: 'The Farm', icon: 'Friendly Farmer' }];
const signIn = new Set(['log-den', 'white-hat-lab', 'live-sync', 'chat-rat', 'the-pilot-plant']);
const servers = () => farmServers(pets, progs, 'windows-pc', signIn);
const procs = () => [
  { id: 21, name: 'log-den-server-20261126.exe', cmd: `"${HOME}\\Documents\\Astra's PetOS\\log-den\\bin\\log-den-server-20261126.exe" --startup`, started: '2026-12-08T14:00:00Z' },
  { id: 22, name: 'node.exe', cmd: `node "${HOME}\\Documents\\Astra's PetOS\\astras-pet-os\\scripts\\white-hat-lab-server-20261120.mjs" --background`, started: '2026-12-08T14:00:05Z' },
  { id: 23, name: 'node.exe', cmd: `node "${HOME}\\Documents\\Astra's PetOS\\chat-rat\\chat-rat-20261016.mjs" serve`, started: '2026-12-08T14:00:06Z' },
  { id: 30, name: 'Spotify.exe', cmd: 'Spotify.exe', started: '2026-12-08T13:00:00Z' },
];
const portWatch = (extra = []) => ({
  ok: true, checked: new Date(now - 60000).toISOString(), why: null,
  ports: [
    { port: 8813, pid: 23, program: 'node.exe', label: 'Chat Rat', kind: 'petos', pet: 'Chat Rat', reach_words: 'This PC only', command: '' },
    { port: 57621, pid: 30, program: 'Spotify.exe', label: 'Spotify', kind: 'app', reach_words: 'This PC and your home network', command: 'Spotify.exe' },
    { port: 135, pid: 4, program: 'svchost.exe', label: 'Windows: remote procedure calls', kind: 'windows', reach_words: 'This PC and your home network' },
    ...extra,
  ],
});

test('the farm\'s servers placed on this device: pet servers and helpers, every-device included, others left out', () => {
  const s = servers();
  const ids = s.map((x) => x.id);
  assert.deepEqual(ids, ['log-den', 'packet-river', 'white-hat-lab', 'kernel-grove', 'live-sync', 'chat-rat', 'the-pilot-plant']);
  assert.ok(!ids.includes('far-away'), 'a server placed on another device is not this one\'s');
  assert.equal(s.find((x) => x.id === 'log-den').name, "Log Den's server");
  assert.equal(s.find((x) => x.id === 'log-den').marker, 'log-den-server-20261126.exe');
  assert.equal(s.find((x) => x.id === 'packet-river').inside, 'log-den');
  assert.equal(s.find((x) => x.id === 'kernel-grove').at_sign_in, false);
  assert.equal(s.find((x) => x.id === 'live-sync').pet, 'Friendly Farmer');
  assert.equal(s.find((x) => x.id === 'the-pilot-plant').runs_once, true);
  assert.equal(farmServers(pets, progs, null).length, 8, 'with no device known, every server is listed');
});

test('which farm servers run, since when, and on which ports; one inside another runs when its host does', () => {
  const d = build({ servers: servers(), procs: procs(), portWatch: portWatch(), now, home: HOME, device: 'windows-pc' });
  const f = (id) => d.farm.find((x) => x.id === id);
  assert.equal(f('log-den').state, 'running');
  assert.equal(f('log-den').since, '2026-12-08T14:00:00Z');
  assert.equal(f('packet-river').state, 'running');
  assert.match(f('packet-river').words, /inside Log Den's server/);
  assert.equal(f('chat-rat').state, 'running');
  assert.deepEqual(f('chat-rat').ports, [{ port: 8813, reach: 'This PC only' }]);
  assert.equal(f('kernel-grove').state, 'stopped');
  assert.match(f('kernel-grove').words, /only when you ask/);
  assert.equal(f('live-sync').state, 'stopped');
  assert.equal(f('the-pilot-plant').state, 'done', 'a look that ran once is not down');
  assert.equal(d.counts.down, 1, 'only Live Sync should run and does not');
  assert.equal(d.counts.farm, 7);
});

test('every other program that answers on a port is a server too; ours are never listed twice; Windows\' own counted apart', () => {
  const d = build({ servers: servers(), procs: procs(), portWatch: portWatch(), now, home: HOME, device: 'windows-pc' });
  const labels = d.others.map((o) => o.label);
  assert.ok(labels.includes('Spotify'));
  assert.ok(!labels.includes('Chat Rat'), 'Chat Rat is a farm server, not an other one');
  assert.equal(d.counts.others, 1);
  assert.equal(d.counts.windows, 1);
  assert.equal(d.others[d.others.length - 1].kind, 'windows', 'Windows last');
});

test('new this week and gone: a server that shows up after the first look is new; one that left is gone', () => {
  const first = build({ servers: servers(), procs: procs(), portWatch: portWatch(), now: now - 86400000, home: HOME });
  assert.equal(first.counts.new, 0, 'nothing is new on the very first look');
  const state = { seen: first.seen, started: first.started };
  const ollama = { port: 11434, pid: 40, program: 'ollama.exe', label: 'ollama.exe (not in the Weasel’s list yet)', kind: 'app', reach_words: 'This PC only' };
  const pw = portWatch([ollama]);
  pw.ports = pw.ports.filter((p) => p.pid !== 30); // Spotify closed
  const later = build({ servers: servers(), procs: procs().filter((p) => p.id !== 30), now, home: HOME, state, portWatch: pw });
  assert.deepEqual(later.new.map((n) => n.label), ['ollama.exe (not in the Weasel’s list yet)']);
  assert.deepEqual(later.gone.map((g) => g.label), ['Spotify']);
  assert.equal(mood(later, now).mood, 'worried', 'a farm server down comes first');
});

test('the port list: read from White Hat Weasel\'s file, never a scan of its own; old or missing says why', () => {
  assert.equal(PORT_WATCH.file, WEASEL_PAGE_DATA, 'the Weasel\'s own file name');
  assert.equal(PORT_WATCH.variable, WEASEL_PAGE_VAR);
  const dir = mkdtempSync(join(tmpdir(), 'hearth-'));
  const file = join(dir, PORT_WATCH.file);
  assert.equal(readPortWatch(file, now).ok, false);
  writeFileSync(file, `// x\nwindow.${PORT_WATCH.variable} = ${JSON.stringify({ checked: new Date(now - 5 * 60000).toISOString(), ports: [{ port: 1 }] })};\n`);
  const fresh = readPortWatch(file, now);
  assert.equal(fresh.ok, true);
  assert.equal(fresh.ports.length, 1);
  const stale = readPortWatch(file, now + 60 * 60000);
  assert.equal(stale.ok, false);
  assert.match(stale.why, /stopped/);
  writeFileSync(file, 'nonsense');
  assert.equal(readPortWatch(file, now).ok, false);
  const src = read('scripts/server-hearth-server-20261208.mjs');
  assert.ok(!src.includes('Get-NetTCPConnection'), 'Server Hearth never scans the ports itself (one copy, one owner)');
  assert.ok(!/process\.kill\((?!pid, 0|n\)|other, 0)/.test(src.replace(/kill = \(n\) => process\.kill\(n\)/, '')), 'it stops nothing but its own copy');
});

test('the digest the weekly check reads: counts, DOWN, NEW, and that it only reads', () => {
  const d = build({ servers: servers(), procs: procs(), portWatch: portWatch(), now, home: HOME, device: 'windows-pc' });
  const text = digest(d);
  assert.match(text, /^# Server Hearth: every server on this computer/);
  assert.match(text, /^Written: 2026-12-08T18:00:00.000Z/m);
  assert.match(text, /Farm servers placed here: 7\. Running: 4\. Not running that should be: 1\./);
  assert.match(text, /^- DOWN Live Sync/m);
  assert.match(text, /^- Spotify \(Spotify\.exe, app\): 57621/m);
  assert.match(text, /Read only: Server Salamander stops nothing/);
  const task = read('scheduled-tasks/server-hearth-check-weekly/SKILL.md');
  assert.ok(task.includes(DIGEST), 'the weekly task reads this digest');
  assert.ok(task.includes('Use only the Read tool'), 'and runs no command (finding E4)');
});

test('his menu and mood for Startup Star: what is down, Look now, and Quit only while he watches', () => {
  const d = build({ servers: servers(), procs: procs(), portWatch: portWatch(), now, home: HOME });
  const m = menu(d, true);
  assert.equal(m.program, 'server-hearth');
  assert.match(m.items[0].text, /4 of 7 farm servers running · 1 other servers/);
  assert.ok(m.items.some((i) => i.text === 'Not running: Live Sync'));
  assert.deepEqual(m.items[m.items.length - 1].args, ['--quit']);
  assert.ok(!menu(d, false).items.some((i) => i.args && i.args[0] === '--quit'));
  assert.equal(mood(d, now).mood, 'worried');
  const allUp = build({ servers: servers().filter((s) => s.id !== 'live-sync'), procs: procs(), portWatch: portWatch(), now, home: HOME });
  assert.equal(mood(allUp, now).mood, 'idle');
});

test('once writes the page data, digest, state, menu and mood in its own folders, with %USERPROFILE% for her folder', () => {
  const dir = mkdtempSync(join(tmpdir(), 'hearth-'));
  const at = { out: join(dir, 'out'), menu: join(dir, 'menu'), portWatch: join(dir, 'nope.js') };
  const data = once({ where: at, procs: procs(), now, home: HOME });
  assert.equal(data.schema, SCHEMA);
  for (const f of [PAGE_DATA, DIGEST, 'server-list-state-20261208.json']) assert.ok(existsSync(join(at.out, f)), f);
  for (const f of ['menu-20261021.json', 'mood-20261021.json']) assert.ok(existsSync(join(at.menu, f)), f);
  assert.ok(readFileSync(join(at.out, PAGE_DATA), 'utf8').startsWith('// Written by Server Salamander'));
  assert.ok(!('seen' in data) && !('started' in data), 'the page data holds no state');
  assert.equal(privacy(`node ${HOME}\\x.mjs`, HOME), 'node %USERPROFILE%\\x.mjs');
});

test('its own Quit stops only a process running this server', () => {
  const dir = mkdtempSync(join(tmpdir(), 'hearth-'));
  const at = { out: join(dir, 'out'), menu: join(dir, 'menu') };
  mkdirSync(at.menu, { recursive: true });
  writeFileSync(join(at.menu, LOCK), '777');
  let killed = 0;
  const other = quit(at, { isAlive: () => true, line: () => 'node something-else.mjs', kill: () => { killed++; } });
  assert.equal(other.stopped, false);
  writeFileSync(join(at.menu, LOCK), '777');
  const mine = quit(at, { isAlive: () => true, line: () => `node scripts/${SERVER} --background`, kill: () => { killed++; } });
  assert.equal(mine.stopped, true);
  assert.equal(killed, 1);
});

test('in step with the hub: the star names every helper marker, starts Server Hearth\'s server, and Log Den hosts the two watches', () => {
  for (const [id, marker] of Object.entries(HELPER_MARKERS)) assert.ok(star.includes(marker), `the star names ${id}'s program by ${marker} (its Marker, script or exe)`);
  for (const [id, host] of Object.entries(RUNS_INSIDE)) assert.ok(star.includes(`Host=p[0]=="${host}"?null:"${host}"`), `${id} runs inside ${host}`);
  const list = signInList(star);
  assert.ok(list && list.has('server-hearth') && list.has('white-hat-lab') && list.has('log-den'));
  assert.ok(!list.has('kernel-grove'), 'Kernel Koala\'s watch starts only when asked');
  for (const id of Object.keys((hubPets.helpers) || {})) if (id !== 'about') assert.ok(HELPER_MARKERS[id], `helper ${id} has a marker here`);
  const hearth = hubPets.pipeline.find((p) => p.repo === 'server-hearth');
  assert.equal(hearth.server, `scripts/${SERVER}`);
  assert.equal(hearth.host, 'windows-pc');
  assert.ok(star.includes('ServerIn("server-hearth",PetFiles.Root,null)'), 'the star starts it from pets.json, in the hub');
  const all = farmServers(hubPets, programs, 'windows-pc', list);
  assert.ok(all.some((s) => s.id === 'server-hearth' && s.at_sign_in), 'he lists himself');
  assert.ok(all.every((s) => s.marker || s.inside), 'every farm server can be told apart');
  assert.equal(EVERY_MS, 10 * 60000);
  assert.ok(LABEL.startsWith('server-hearth-v'));
});
