// Server Hearth's server: Server Salamander's server watch (Server Hearth's `server-hearth-v0.2.0-server-list-tool-v0.1.0`).
//
// Astra, 2026-12-08: "I want to see all the servers that I run on my computer there, including the ones my pets make,
// and some kind of thing that automatically checks for servers. You'll have to make the weekly audit on Claude, the trick
// or whatever." (issue #630)
//
// Every 10 minutes, started by Startup Star at sign-in, it looks at which servers run on this computer:
//   1. The farm's own servers: each pet's `server` in pets.json and each of `helpers`, placed on this device (pets.json
//      `hosts`, the farm-host file). For each one: running or not, since when, its process number, and the ports it
//      answers on. Packet Piranha's and Forensic Ferret's watches run inside Log Den's server, so they are its.
//   2. Every other server: each program that answers on a port, from White Hat Weasel's port watch (White Hat Lab's
//      server writes every port on this PC every 10 minutes). One copy, one owner: Server Hearth never scans the ports
//      itself; it reads the Weasel's list (grant `salamander-reads-port-watch`, read only, written only).
//   3. What is new: a server seen for the first time in the last 7 days, and one gone since then.
// It only reads. It stops nothing and opens no port of its own; stopping a program stays Kernel Koala's (process-sweep)
// and closing one of our own servers White Hat Weasel's (his menu in Startup Star), each by Astra's click.
//
// It writes, on this computer only (the list names the programs that run on her PC, so never a repo):
//   Documents\Astra's PetOS Data\server-hearth\server-list-page-data-20261208.js    for the server-list tool box
//                                                         (window.serverHearthServerList; works from file:// too)
//   Documents\Astra's PetOS Data\server-hearth\server-list-state-20261208.json      when each server was first and last seen
//   Documents\Astra's PetOS Data\server-hearth\server-list-digest-20261208.md       what the weekly server check reads
//   %LOCALAPPDATA%\astras-pet-os\server-hearth\menu-20261021.json and mood-20261021.json   for Startup Star and pet-moods
// User folders are written as %USERPROFILE%.
//
//   node scripts/server-hearth-server-20261208.mjs                 look once, write the files
//   node scripts/server-hearth-server-20261208.mjs --print         look once, print, write nothing
//   node scripts/server-hearth-server-20261208.mjs --background    look every 10 minutes (Startup Star starts it at sign-in)
//   node scripts/server-hearth-server-20261208.mjs --quit          stop the copy looking every 10 minutes (his menu)
//
// Developer terms: a server is a program that keeps running and answers requests (often on a port); this is a
// service inventory with a health check (is each expected service up?), like a small uptime monitor.
// Windows: Win32_Process through PowerShell, no administrator. Linux: /proc. Node's built-in modules only (AGENTS.md).
// Claude Opus 5.5 (claude-opus-5-5), 2026-12-08.
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { thisDevice } from './flash-audit-walk-20261130.mjs';

/** This server's own file name (server-hearth-server-YYYYMMDD.mjs); its lock is named after it. */
export const SERVER = basename(fileURLToPath(import.meta.url));
export const LOCK = SERVER.replace(/\.mjs$/, '.lock');
export const REPO = 'server-hearth';
export const LABEL = 'server-hearth-v0.2.0-server-list-tool-v0.1.0';
export const SCHEMA = 'server-hearth-server-list-v1';
export const PAGE_VAR = 'serverHearthServerList';
export const PAGE_DATA = 'server-list-page-data-20261208.js';
export const STATE = 'server-list-state-20261208.json';
export const DIGEST = 'server-list-digest-20261208.md';
export const EVERY_MS = 10 * 60000;
/** White Hat Weasel's port list older than this is too old to say what answers now. */
export const PORTS_FRESH_MS = 30 * 60000;
/** "New" and "gone" look back this far; the weekly check reads them. */
export const WEEK_MS = 7 * 86400000;
/** A server not seen for this long is forgotten. */
export const FORGET_MS = 30 * 86400000;
const MENU_SCHEMA = 'astras-pet-os-menu-v1', MOOD_SCHEMA = 'astras-pet-os-mood-v1';
export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// White Hat Weasel's port watch writes these (scripts/white-hat-lab-server-20261120.mjs: PAGE_DATA and PAGE_VAR).
export const PORT_WATCH = { repo: 'white-hat-lab', file: 'port-watch-page-data-20261119.js', variable: 'whiteHatLabPortWatch' };

/** Where it writes and reads; the test passes its own folders. */
export function places({ docs = join(homedir(), 'Documents'), local = process.env.LOCALAPPDATA || join(homedir(), 'AppData', 'Local') } = {}) {
  const data = join(docs, "Astra's PetOS Data");
  return { out: join(data, REPO), menu: join(local, 'astras-pet-os', REPO), portWatch: join(data, PORT_WATCH.repo, PORT_WATCH.file) };
}

// ---- the farm's own servers ----
// Helpers have no `server` line, so Startup Star tells them apart by a piece of their command line (its Entry.Marker,
// scripts/desktop-pets-20261011.cs). The test checks that the star still names each of these.
export const HELPER_MARKERS = {
  'live-sync': 'live-sync-20261017.ps1',
  'pet-chat': 'pet-chat-helper',
  'flash-audit': 'flash-audit-helper',
  'pet-moods': 'pet-moods-20261114',
  'farm-remote-access': 'farm-remote-access-tool',
  'desktop-commander': 'desktop-commander',
  'chat-rat': 'chat-rat-20261016.mjs',
  'the-pilot-plant': 'the-pilot-plant-20261112.mjs',
};
/** Helpers that run once and exit: not seeing them is not a problem. */
export const RUNS_ONCE = new Set(['the-pilot-plant']);
/** Servers that run inside another one (Log Den's server runs Packet Piranha's and Forensic Ferret's watches). */
export const RUNS_INSIDE = { 'packet-river': 'log-den', 'evidence-locker': 'log-den' };

/** The programs Startup Star starts at sign-in, read from its own source (`AlsoAtSignIn`, plus Log Den's crash watch,
 *  which it starts first): one list, kept in the star. Null when the star's source cannot be read. */
export function signInList(starSource) {
  const m = /AlsoAtSignIn=\{([^}]*)\}/.exec(String(starSource || ''));
  if (!m) return null;
  return new Set(['log-den', ...[...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1])]);
}

/** Every server and helper the farm places on `device`. Pure: the test calls it.
 *  Each: { id, name, pet, kind, marker, host, at_sign_in, runs_once, inside } */
export function farmServers(pets, programs = [], device = null, signIn = null) {
  const out = [];
  const here = (host) => !device || host === device || host === 'every-device';
  for (const p of [...((pets && pets.pets) || []), ...((pets && pets.pipeline) || [])]) {
    if (!p || typeof p.server !== 'string' || !p.server) continue;
    const host = p.host || null;
    if (!here(host)) continue;
    const program = programs.find((x) => x && x.repo === p.repo);
    out.push({
      id: p.repo, name: `${program ? program.program : p.repo}'s server`, pet: p.pet || null, kind: 'pet server',
      marker: p.server.split('/').pop().toLowerCase(), host,
      at_sign_in: signIn ? signIn.has(p.repo) : null, runs_once: false, inside: RUNS_INSIDE[p.repo] || null,
    });
  }
  for (const [id, h] of Object.entries((pets && pets.helpers) || {})) {
    if (!h || typeof h !== 'object' || id === 'about') continue;
    if (!here(h.host)) continue;
    const owner = programs.find((x) => x && x.repo === h.owner);
    const ownerPet = [...((pets && pets.pets) || []), ...((pets && pets.pipeline) || [])].find((x) => x && x.repo === h.owner);
    out.push({
      id, name: h.name || id, pet: ownerPet ? ownerPet.pet : (owner ? owner.icon : null), kind: h.kind || 'helper',
      marker: (HELPER_MARKERS[id] || '').toLowerCase() || null, host: h.host || null,
      at_sign_in: signIn ? signIn.has(id) : null, runs_once: RUNS_ONCE.has(id), inside: null,
    });
  }
  return out;
}

// ---- looking at the processes ----
const PS = String.raw`$ErrorActionPreference='SilentlyContinue'
@(Get-CimInstance Win32_Process | ForEach-Object { [pscustomobject]@{id=[int]$_.ProcessId;name=$_.Name;cmd=$_.CommandLine;started=$(if($_.CreationDate){$_.CreationDate.ToUniversalTime().ToString('o')}else{$null})} }) | ConvertTo-Json -Depth 3 -Compress`;

/** Every running process: [{ id, name, cmd, started }]. Windows through Win32_Process (no administrator); Linux from
 *  /proc (start times are not read there). */
export function processes() {
  if (process.platform === 'win32') {
    const out = execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', PS], { encoding: 'utf8', windowsHide: true, maxBuffer: 64 * 1024 * 1024, timeout: 120000 });
    const raw = JSON.parse(out || '[]');
    return Array.isArray(raw) ? raw : [raw];
  }
  const list = [];
  for (const d of readdirSync('/proc')) {
    if (!/^\d+$/.test(d)) continue;
    try {
      const cmd = readFileSync(`/proc/${d}/cmdline`, 'utf8').split('\0').filter(Boolean).join(' ');
      const name = readFileSync(`/proc/${d}/comm`, 'utf8').trim();
      list.push({ id: Number(d), name, cmd, started: null });
    } catch { /* it ended while we looked */ }
  }
  return list;
}

/** A command line with the user's own folder written as %USERPROFILE% (the page never shows her user name). */
export function privacy(text, home = homedir()) {
  if (!text) return '';
  const esc = home.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\\\\/g, '[\\\\/]');
  return String(text).replace(new RegExp(esc, 'gi'), '%USERPROFILE%').replace(/\s+/g, ' ').trim().slice(0, 300);
}

/** Reads White Hat Weasel's port list. { ok, checked, ports, why }. Never throws. */
export function readPortWatch(file, now = Date.now()) {
  if (!existsSync(file)) return { ok: false, ports: [], checked: null, why: "White Hat Weasel's port watch has not written its list on this computer" };
  try {
    const text = readFileSync(file, 'utf8');
    const start = text.indexOf(`window.${PORT_WATCH.variable} = `);
    if (start < 0) throw new Error('not the port list');
    const json = text.slice(start + `window.${PORT_WATCH.variable} = `.length).trim().replace(/;\s*$/, '');
    const data = JSON.parse(json);
    const checked = Date.parse(data.checked);
    if (!(now - checked <= PORTS_FRESH_MS)) return { ok: false, ports: Array.isArray(data.ports) ? data.ports : [], checked: data.checked || null, why: "White Hat Weasel's port list is more than 30 minutes old: his port watch is stopped" };
    return { ok: true, ports: Array.isArray(data.ports) ? data.ports : [], checked: data.checked, why: null };
  } catch (e) {
    return { ok: false, ports: [], checked: null, why: `White Hat Weasel's port list could not be read (${e.message})` };
  }
}

/** Turns one look into the server list. Pure: the test calls it.
 *  servers: farmServers(); procs: processes(); portWatch: readPortWatch(); state: the saved first/last seen. */
export function build({ servers, procs, portWatch, state = {}, now = Date.now(), home = homedir(), device = null }) {
  const seen = { ...(state.seen || {}) };
  const iso = new Date(now).toISOString();
  const mark = (key, label) => {
    const s = seen[key] || { first: iso, label };
    seen[key] = { ...s, last: iso, label };
    return seen[key];
  };
  const ports = portWatch && Array.isArray(portWatch.ports) ? portWatch.ports : [];
  const portsOf = (pids) => ports.filter((p) => pids.includes(Number(p.pid))).map((p) => ({ port: p.port, reach: p.reach_words || p.reach || '' }));
  const ourPids = new Set();

  const farm = servers.map((s) => {
    if (s.inside) {
      const host = servers.find((x) => x.id === s.inside);
      const hostProcs = host && host.marker ? procs.filter((p) => matches(p, host.marker)) : [];
      return { ...s, state: hostProcs.length ? 'running' : 'stopped', words: `Runs inside ${host ? host.name : s.inside}`, pids: [], since: null, ports: [] };
    }
    if (!s.marker) return { ...s, state: 'unknown', words: 'No way to tell it apart yet', pids: [], since: null, ports: [] };
    const mine = procs.filter((p) => matches(p, s.marker));
    for (const p of mine) ourPids.add(Number(p.id));
    const since = mine.map((p) => p.started).filter(Boolean).sort()[0] || null;
    const state_ = mine.length ? 'running' : s.runs_once ? 'done' : 'stopped';
    if (mine.length) mark(`farm:${s.id}`, s.name);
    const words = mine.length ? (mine.length > 1 ? `Running (${mine.length} copies)` : 'Running')
      : s.runs_once ? 'Ran once at sign-in and finished, as it should'
        : s.at_sign_in === false ? 'Not running (it starts only when you ask)' : 'Not running';
    return { ...s, state: state_, words, pids: mine.map((p) => Number(p.id)), since, ports: portsOf(mine.map((p) => Number(p.id))) };
  });

  // Every other program that answers on a port, one row per program (process), from the Weasel's list.
  const byPid = new Map();
  for (const p of ports) {
    if (ourPids.has(Number(p.pid))) continue;
    const key = Number(p.pid);
    const row = byPid.get(key) || { pid: key, program: p.program || 'unknown', label: p.label || p.program || 'Unknown program', kind: p.kind || 'app', pet: p.pet || null, command: privacy(p.command, home), started: p.started || null, ports: [], leftover: false };
    row.ports.push({ port: p.port, reach: p.reach_words || p.reach || '' });
    row.leftover = row.leftover || !!p.leftover;
    byPid.set(key, row);
  }
  const others = [...byPid.values()].sort((a, b) => (a.kind === 'windows') - (b.kind === 'windows') || a.ports[0].port - b.ports[0].port);
  for (const o of others) if (o.kind !== 'windows') o.seen = mark(`other:${o.program.toLowerCase()}|${o.label}`, o.label);
  for (const f of farm) if (seen[`farm:${f.id}`]) f.seen = seen[`farm:${f.id}`];

  // New this week and gone since: from first and last seen. Windows' own services are left out.
  const nowKeys = new Set([...farm.filter((f) => f.state === 'running').map((f) => `farm:${f.id}`), ...others.filter((o) => o.kind !== 'windows').map((o) => `other:${o.program.toLowerCase()}|${o.label}`)]);
  const fresh = Object.entries(seen).filter(([k, v]) => nowKeys.has(k) && now - Date.parse(v.first) <= WEEK_MS && state.started && Date.parse(v.first) > Date.parse(state.started)).map(([k, v]) => ({ key: k, label: v.label, first: v.first }));
  const gone = Object.entries(seen).filter(([k, v]) => !nowKeys.has(k) && now - Date.parse(v.last) <= WEEK_MS && now - Date.parse(v.last) > 2 * EVERY_MS).map(([k, v]) => ({ key: k, label: v.label, last: v.last }));
  for (const [k, v] of Object.entries(seen)) if (now - Date.parse(v.last) > FORGET_MS) delete seen[k];

  const down = farm.filter((f) => f.state === 'stopped' && f.at_sign_in !== false);
  return {
    schema: SCHEMA, checked: iso, every_minutes: EVERY_MS / 60000, device,
    ports: { ok: !!(portWatch && portWatch.ok), checked: portWatch ? portWatch.checked : null, why: portWatch ? portWatch.why : 'not read' },
    counts: {
      farm: farm.length, running: farm.filter((f) => f.state === 'running').length, down: down.length,
      others: others.filter((o) => o.kind !== 'windows').length, windows: others.filter((o) => o.kind === 'windows').length,
      new: fresh.length, gone: gone.length,
    },
    farm, others, new: fresh, gone,
    how: "Its own look at the running programs (Win32_Process, no administrator) and White Hat Weasel's port list. Read only: it stops nothing.",
    seen, started: state.started || iso,
  };
}

/** Whether a process is the one a marker names (its command line or its program name). */
export function matches(proc, marker) {
  if (!marker) return false;
  const m = marker.toLowerCase();
  return String(proc.cmd || '').toLowerCase().includes(m) || String(proc.name || '').toLowerCase() === m;
}

// ---- what the others read ----
const when = (t) => (t ? new Date(t).toLocaleString('en-US', { timeZone: 'America/Denver', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + ' Denver' : 'unknown');
const portWords = (ports) => (ports.length ? ports.map((p) => `${p.port}${p.reach ? ` (${p.reach})` : ''}`).join(', ') : 'no port');

/** The short digest the weekly server check reads (scheduled-tasks/server-hearth-check-weekly). Plain lines. */
export function digest(d) {
  const L = [];
  L.push(`# Server Hearth: every server on this computer`);
  L.push('');
  L.push(`Written: ${d.checked} (${when(d.checked)}), by Server Salamander's server watch (${LABEL}), every ${d.every_minutes} minutes.`);
  L.push(`Device: ${d.device || 'not known (no farm-host file and more than one device)'}.`);
  L.push(d.ports.ok ? `Ports: White Hat Weasel's port list from ${when(d.ports.checked)}.` : `Ports: not known. ${d.ports.why}.`);
  L.push('');
  L.push(`Farm servers placed here: ${d.counts.farm}. Running: ${d.counts.running}. Not running that should be: ${d.counts.down}.`);
  L.push(`Other servers (programs answering on a port): ${d.counts.others}, plus ${d.counts.windows} of Windows' own.`);
  L.push(`New in the last 7 days: ${d.counts.new}. Gone in the last 7 days: ${d.counts.gone}.`);
  L.push('');
  L.push('## The farm\'s servers');
  for (const f of d.farm) L.push(`- ${f.state === 'stopped' && f.at_sign_in !== false ? 'DOWN ' : ''}${f.name} (${f.pet || 'no pet'}, ${f.kind}): ${f.words}${f.since ? `, since ${when(f.since)}` : ''}; ${portWords(f.ports)}.`);
  L.push('');
  L.push('## Other servers');
  const others = d.others.filter((o) => o.kind !== 'windows');
  if (!others.length) L.push(d.ports.ok ? '- None.' : '- Not known: the port list is missing or old.');
  for (const o of others) L.push(`- ${o.label} (${o.program}, ${o.kind}${o.pet ? `, ${o.pet}` : ''}${o.leftover ? ', looks left over' : ''}): ${portWords(o.ports)}${o.seen ? `; first seen ${when(o.seen.first)}` : ''}.`);
  L.push('');
  L.push('## New in the last 7 days');
  if (!d.new.length) L.push('- None.');
  for (const n of d.new) L.push(`- NEW ${n.label}, first seen ${when(n.first)}.`);
  L.push('');
  L.push('## Gone in the last 7 days');
  if (!d.gone.length) L.push('- None.');
  for (const g of d.gone) L.push(`- ${g.label}, last seen ${when(g.last)}.`);
  L.push('');
  L.push('Read only: Server Salamander stops nothing. Stopping a program is Kernel Koala\'s process-sweep, closing one of our own servers White Hat Weasel\'s menu in Startup Star, each by your click.');
  return L.join('\n') + '\n';
}

/** His menu in Startup Star. `watching`: the copy that looks every 10 minutes runs, so the menu ends with its Quit. */
export function menu(d, watching = false) {
  const items = [];
  items.push({ text: `${d.counts.running} of ${d.counts.farm} farm servers running · ${d.counts.others} other servers` });
  for (const f of d.farm.filter((x) => x.state === 'stopped' && x.at_sign_in !== false)) items.push({ text: `Not running: ${f.name}` });
  if (d.counts.new) items.push({ text: `${d.counts.new} new this week: ${d.new.map((n) => n.label).slice(0, 3).join(', ')}` });
  items.push({ separator: true }, { text: 'Look at the servers now', args: ['--once'] });
  if (watching) items.push({ text: "Quit Server Hearth's server", args: ['--quit'] });
  return { schema: MENU_SCHEMA, program: REPO, updated: new Date().toISOString(), items };
}

/** His mood: worried when a farm server that should run is down (a missed runtime), curious when a server appeared
 *  today that is not ours, idle otherwise (PET-PROGRAM-FRAMEWORK.md, section 3, item 7). */
export function mood(d, now = Date.now()) {
  const down = d.farm.filter((f) => f.state === 'stopped' && f.at_sign_in !== false);
  const today = d.new.filter((n) => n.key.startsWith('other:') && now - Date.parse(n.first) <= 86400000);
  const m = down.length ? 'worried' : today.length ? 'curious' : 'idle';
  const line = down.length ? `${down.length} farm server${down.length === 1 ? ' is' : 's are'} not running: ${down.map((f) => f.name).slice(0, 3).join(', ')}.`
    : today.length ? `A new server showed up today: ${today[0].label}. Is it yours?`
      : `${d.counts.running} farm servers running, ${d.counts.others} other servers. All as expected.`;
  return { schema: MOOD_SCHEMA, program: REPO, mood: m, updated: new Date(now).toISOString(), line };
}

export const pageFile = (data) => `// Written by Server Salamander's server watch (${LABEL}) on this computer only: every server running here. Never in a\n// repo. Rewritten whole every 10 minutes; do not edit by hand.\nwindow.${PAGE_VAR} = ${JSON.stringify(data)};\n`;

const readJson = (f) => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return null; } };
function writeAtomic(file, text) { mkdirSync(dirname(file), { recursive: true }); const tmp = `${file}.tmp`; writeFileSync(tmp, text); renameSync(tmp, file); }

/** This farm's servers on this computer's device, read from the hub. */
export function hubServers(root = ROOT) {
  const pets = JSON.parse(readFileSync(join(root, 'pets.json'), 'utf8'));
  const programs = JSON.parse(readFileSync(join(root, 'pet-programs.json'), 'utf8')).programs || [];
  let star = null;
  try { star = readFileSync(join(root, 'scripts', 'desktop-pets-20261011.cs'), 'utf8'); } catch { /* no star on this computer */ }
  const device = thisDevice(root, pets);
  return { device, servers: farmServers(pets, programs, device, signInList(star)) };
}

/** One look: writes the page data, state, digest, menu and mood. Returns the page data. */
export function once({ where: at = places(), root = ROOT, procs = null, now = Date.now(), home = homedir(), write = true, watching = false } = {}) {
  const stateFile = join(at.out, STATE);
  const state = readJson(stateFile) || {};
  const { device, servers } = hubServers(root);
  // A one-off look (Look now, --print) is not the server watch: only the copy started with --background counts as
  // Server Hearth's own server running.
  const all = (procs || processes()).filter((p) => !(String(p.cmd || '').toLowerCase().includes(SERVER.toLowerCase()) && !String(p.cmd || '').includes('--background')));
  const d = build({ servers, procs: all, portWatch: readPortWatch(at.portWatch, now), state, now, home, device });
  const { seen, started, ...data } = d;
  if (write) {
    writeAtomic(join(at.out, PAGE_DATA), pageFile(data));
    writeAtomic(join(at.out, DIGEST), digest(data));
    writeAtomic(stateFile, JSON.stringify({ schema: `${SCHEMA}-state`, started, seen }, null, 2));
    writeAtomic(join(at.menu, 'menu-20261021.json'), JSON.stringify(menu(data, watching), null, 2));
    writeAtomic(join(at.menu, 'mood-20261021.json'), JSON.stringify(mood(data, now), null, 2));
  }
  return data;
}

// ---- its own Quit (Flash Audit A72: a server stops on its own) ----
export function lockPid(at) { try { return Number(readFileSync(join(at.menu, LOCK), 'utf8')) || 0; } catch { return 0; } }
const alive = (pid) => { if (!(pid > 0)) return false; try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
function commandLine(pid) {
  if (process.platform !== 'win32') { try { return readFileSync(`/proc/${Number(pid)}/cmdline`, 'utf8').split('\0').join(' '); } catch { return ''; } }
  try {
    return execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', `(Get-CimInstance Win32_Process -Filter "ProcessId=${Number(pid)}").CommandLine`],
      { encoding: 'utf8', windowsHide: true, timeout: 60000 }).trim();
  } catch { return ''; }
}
export function watching(at, { isAlive = alive } = {}) { const pid = lockPid(at); return pid && pid !== process.pid && isAlive(pid) ? pid : 0; }
/** Stops the copy that looks every 10 minutes: only a process running this server, never another program that got
 *  its number later. */
export function quit(at, { pid = lockPid(at), isAlive = alive, line = commandLine, kill = (n) => process.kill(n) } = {}) {
  const lock = join(at.menu, LOCK);
  if (!pid || !isAlive(pid)) { rmSync(lock, { force: true }); return { ok: true, stopped: false, words: 'The server watch is not running.' }; }
  if (!String(line(pid) || '').toLowerCase().includes(SERVER.toLowerCase())) {
    rmSync(lock, { force: true });
    return { ok: false, stopped: false, words: `Process ${pid} is not the server watch, so nothing was stopped.` };
  }
  kill(pid);
  rmSync(lock, { force: true });
  return { ok: true, stopped: true, words: `Stopped the server watch (process ${pid}). Start it again from Startup Star → Server Salamander.` };
}

function log(at, line) { try { mkdirSync(at.out, { recursive: true }); appendFileSync(join(at.out, 'server-list-log-20261208.txt'), `${new Date().toISOString()} ${line}\n`); } catch { /* the page still works */ } }

if (process.argv[1] && resolve(process.argv[1]).toLowerCase() === resolve(fileURLToPath(import.meta.url)).toLowerCase()) {
  const args = process.argv.slice(2), at = places();
  if (args[0] === '--quit') {
    const r = quit(at);
    log(at, r.words);
    console.log(r.words);
    try { once({ where: at, watching: false }); } catch (e) { log(at, `look failed: ${e.message}`); }
    process.exit(r.ok ? 0 : 1);
  } else if (args.includes('--print')) {
    process.stdout.write(digest(once({ write: false })));
  } else if (args.includes('--background')) {
    // One copy only: a second start sees the first one's lock and leaves.
    const other = lockPid(at);
    if (other && other !== process.pid && alive(other)) { log(at, `already running (process ${other})`); process.exit(0); }
    mkdirSync(at.menu, { recursive: true }); writeFileSync(join(at.menu, LOCK), String(process.pid));
    const tick = () => {
      try { const d = once({ where: at, watching: true }); log(at, `looked: ${d.counts.running}/${d.counts.farm} farm servers running, ${d.counts.others} other servers${d.ports.ok ? '' : ` (${d.ports.why})`}`); } catch (e) { log(at, `look failed: ${e.message}`); }
    };
    tick(); setInterval(tick, EVERY_MS);
  } else {
    const d = once({ where: at, watching: watching(at) > 0 });
    console.log(`${d.counts.running} of ${d.counts.farm} farm servers running, ${d.counts.others} other servers; written to ${join(at.out, PAGE_DATA)}`);
  }
}
