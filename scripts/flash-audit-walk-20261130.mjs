// The Friendly Farmer's Flash Audit walk (Astra, 2026-11-30: "I want the farmer to always be moving through the flash
// audit, I think he will never take a break really"; her pick "Flash Audit walk"). A timed tool of The Farm, no AI: it
// runs inside the Flash Audit helper (scripts/flash-audit-helper-20261108.mjs, started by Startup Star) and walks the
// pet programs in pet-programs.json number order, one at a time, with the read-only auditor
// (scripts/idle-flash-audit-20261017.mjs <out> <number>), then starts the next lap. Each pet's result is saved the moment
// it is done, on this PC only (Astra's PetOS Data\astras-pet-os\flash-audit), where The Farm's page and the walk's page
// read it. It changes nothing in any repo.
//
// Its pace, measured 2026-11-30 on pet program 67: one pet takes t = 35 s and c = 47 GitHub requests; GitHub allows
// B = 5,000 requests an hour. With g seconds from one pet's start to the next, requests per hour = c × 3,600 / g and a
// lap of N pets takes N × g. Walking with no rest (g = 35) would use 4,834 of the 5,000, so every other chat and pet
// would be locked out of GitHub; g = 180 uses 940 an hour (19%) and a lap of 85 takes 4¼ hours, five a day. When
// GitHub's allowance for the hour falls under WALK_RATE_FLOOR, he rests until it comes back.
// Node's built-in modules only (AGENTS.md). Claude Opus 5.5 (claude-opus-5-5), 2026-11-30.
import { spawn, execFile } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const WALK_LABEL = 'the-farm-v1.0-flash-audit-walk-tool-v1.0';
export const WALK_EVERY_SECONDS = 180;
export const WALK_RATE_FLOOR = 1000;
// Kept with the helper's other files on this PC, never committed.
export const WALK_FILE = 'flash-audit-walk-20261130.json';
export const WALK_PAGE_DATA = 'flash-audit-walk-page-data-20261130.js';
export const WALK_SCHEMA = 'astras-pet-os-flash-audit-walk-v1';
export const WALK_PAGE = 'apps/astras-pet-os-flash-audit-walk-20261130.html';

// Where he walks: one device of the farm, like a pet server's `host` (Astra, 2026-11-27: one farm across all her
// devices, every pet once; card 451). It moves to the home server with this one line once that device has joined
// pets.json's `hosts` and The Farm has its own server there (A72; card 451, steps 3 and 4).
export const WALK_HOST = 'windows-pc';
// The auditor checks only Astra's own account (OWNER in scripts/idle-flash-audit-20261017.mjs), so he walks only on her
// farm: on anyone else's he would read her repos with their GitHub login.
export const WALK_OWNER = 'findastra';
const HOST_FILE = 'farm-host-20261128.json';

/** Whether he may walk on this computer: this farm is Astra's, and this computer is the device he is placed on (the
 * device named in the farm's own farm-host file, or, with no file, the farm's only device, as Startup Star decides). */
export function walkPlace(root) {
  let registry;
  try { registry = JSON.parse(readFileSync(join(root, 'pets.json'), 'utf8')); } catch { return { ok: false, why: 'pets.json could not be read' }; }
  if (registry.github_owner !== WALK_OWNER) return { ok: false, why: `this farm is not ${WALK_OWNER}'s, and the Flash Audit checks only ${WALK_OWNER}'s repos` };
  const hosts = Object.keys(registry.hosts || {}).filter((k) => k !== 'about');
  let device = null;
  try {
    const mine = JSON.parse(readFileSync(join(root, HOST_FILE), 'utf8'));
    if (mine.schema === 'astras-pet-os-farm-host-v1' && hosts.includes(mine.host)) device = mine.host;
  } catch { device = hosts.length === 1 ? hosts[0] : null; }
  if (!device) return { ok: false, why: 'this computer has no device in the farm (its farm-host file)' };
  if (device !== WALK_HOST) return { ok: false, why: `he walks on ${WALK_HOST}, and this computer is ${device}` };
  return { ok: true, device };
}

const iso = (d) => d.toISOString();
const day = (d) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;

/** The pets the auditor checks one by one, in his walking order: every number from 3 up (the auditor skips 2, GitHub
 * Aquarium, the GitHub Goldfish's own program). The list-wide card, 1, has no repo of its own and the auditor writes
 * nothing when asked for it alone, so it comes along with the first pet of each lap (LIST_CARD). */
export const LIST_CARD = 1;
export function walkOrder(catalog) {
  const numbers = (catalog || []).map((p) => p && p.number).filter((n) => Number.isInteger(n) && n >= 3);
  return [...new Set(numbers)].sort((a, b) => a - b);
}

/** The pet after `last` in the order, and whether that starts a new lap. */
export function nextAfter(order, last) {
  if (!order.length) return null;
  if (last == null) return { number: order[0], newLap: true };
  const next = order.find((n) => n > last);
  return next == null ? { number: order[0], newLap: true } : { number: next, newLap: false };
}

/** What the pages need from one pet's ledger row, plus when it was checked. */
export function keepPet(pet, checked, lap) {
  const rows = (pet.rows || []).map((r) => ({ check: r.check, status: r.status, detail: r.detail || '', ...(r.dot ? { dot: r.dot } : {}) }));
  // The branch and commit he read, so each result says exactly what it was (docs/flash-audit-20261014.md).
  return { number: pet.number, icon: pet.icon, program: pet.program, stage: pet.stage, repo: pet.repo, rows,
    audited: pet.audited ? { ref: pet.audited.ref || null, commit: pet.audited.commit || null } : null, checked, lap };
}

/** The day of the oldest result, for The Farm's pills: their "Last run" date never claims more than every pet has. */
export function oldestDay(pets, fallback) {
  const times = (pets || []).map((p) => Date.parse(p && p.checked)).filter((t) => t > 0);
  return times.length ? day(new Date(Math.min(...times))) : fallback;
}

/** The walk's pets in walking order, only the ones on the list now. */
export function walkLedger(pets, order) {
  return order.map((n) => pets[String(n)]).filter(Boolean);
}

/** GitHub's allowance left this hour, from `gh api rate_limit` (that call itself costs nothing). Null when gh can't say. */
export function ghRate() {
  return new Promise((done) => {
    execFile('gh', ['api', 'rate_limit'], { windowsHide: true, timeout: 20000 }, (err, out) => {
      if (err) return done(null);
      try { const core = JSON.parse(out).resources.core; done({ remaining: core.remaining, reset: core.reset * 1000 }); } catch { done(null); }
    });
  });
}

/**
 * The walk. `busy()` says when a full Run is going (he waits for it), `rate()` returns GitHub's allowance, `matrix`
 * gives the checks' names for the page, `every` is milliseconds from one pet's start to the next.
 */
export function createWalk({ root, data, node = process.execPath, auditor = 'scripts/idle-flash-audit-20261017.mjs',
  every = WALK_EVERY_SECONDS * 1000, floor = WALK_RATE_FLOOR, rate = ghRate, busy = () => false, matrix = [], walked = [],
  now = () => new Date(), log = () => {}, onLedger = () => {} } = {}) {
  const file = join(data, WALK_FILE);
  const out = join(data, 'walk');
  let saved = null;
  try { saved = JSON.parse(readFileSync(file, 'utf8')); } catch { saved = null; }
  const state = saved && saved.schema === WALK_SCHEMA ? saved
    : { schema: WALK_SCHEMA, on: true, lap: 0, lapStarted: null, at: null, last: null, next: null, resting: null, pets: {} };
  // A walk that was stopped mid-pet starts that pet again.
  state.at = null;
  // The first time, he starts from the last full run, so the page is not empty while he walks the first lap.
  if (!saved) {
    try {
      const old = JSON.parse(readFileSync(join(data, 'ledger-latest.json'), 'utf8'));
      const d = /^\d{8}$/.test(old.date || '') ? new Date(`${old.date.slice(0, 4)}-${old.date.slice(4, 6)}-${old.date.slice(6)}T12:00:00`) : null;
      for (const p of old.pets || []) if (Number.isInteger(p.number)) state.pets[String(p.number)] = keepPet(p, d ? iso(d) : null, 0);
    } catch { /* no earlier run */ }
  }
  let timer = null, child = null, stopped = true;

  const catalog = () => { try { return JSON.parse(readFileSync(join(root, 'pet-programs.json'), 'utf8')).programs; } catch { return []; } };
  const order = () => walkOrder(catalog());
  // Every pet on his list, named, so the page shows the ones he has not reached yet too: the list-wide card first.
  const programs = () => {
    const all = catalog();
    const numbers = all.some((p) => p && p.number === LIST_CARD) ? [LIST_CARD, ...walkOrder(all)] : walkOrder(all);
    return numbers.map((n) => { const p = all.find((x) => x.number === n); return { number: n, icon: p.icon, program: p.program, stage: p.stage }; });
  };
  const swap = (path, text) => { const tmp = `${path}.tmp`; writeFileSync(tmp, text); renameSync(tmp, path); };
  const status = () => {
    const { pets, ...rest } = state;
    return { ...rest, walking: !stopped && state.on, everySeconds: Math.round(every / 1000), floor };
  };
  function save() {
    mkdirSync(data, { recursive: true });
    const list = programs();
    swap(file, JSON.stringify(state));
    const page = { ...status(), written: iso(now()), order: list, walked, checks: matrix.map((r) => ({ id: r.id, title: r.title, dot: r.dot })),
      pets: walkLedger(state.pets, list.map((p) => p.number)) };
    swap(join(data, WALK_PAGE_DATA), `window.flashAuditWalk = ${JSON.stringify(page).replace(/</g, '\\u003c')};\n`);
  }
  // The Farm's flash-audit pills get every result, dated by the oldest one among them.
  function handOn() {
    const pets = walkLedger(state.pets, programs().map((p) => p.number));
    onLedger(pets, oldestDay(pets, day(now())));
  }
  function later(ms) {
    clearTimeout(timer);
    timer = null;
    if (stopped || !state.on) { state.next = null; return; }
    state.next = iso(new Date(now().getTime() + Math.max(0, ms)));
    timer = setTimeout(step, Math.max(0, ms));
  }

  /** Pets from a full Run join the walk too (each counts as checked now). */
  function absorb(pets) {
    const at = iso(now());
    for (const p of pets || []) if (Number.isInteger(p.number)) state.pets[String(p.number)] = keepPet(p, at, state.lap);
    save();
    handOn();
  }

  async function step() {
    timer = null;
    if (stopped) return;
    if (!state.on) { state.next = null; save(); return; }
    // Each wait is set before the file is written, so the page can say when the next pet comes.
    if (busy()) { later(30000); save(); return; }
    const left = await rate();
    if (stopped || !state.on || timer || child) return;
    if (left && left.remaining < floor) {
      const until = Math.max(left.reset, now().getTime()) + 30000;
      state.resting = { until: iso(new Date(until)), why: `GitHub's allowance for this hour is low (${left.remaining} left)` };
      log(`walk resting until ${state.resting.until}: ${left.remaining} GitHub requests left this hour`);
      later(until - now().getTime());
      save();
      return;
    }
    state.resting = null;
    const list = order();
    const next = nextAfter(list, state.last && state.last.number);
    if (!next) { later(every); save(); return; }
    const started = now();
    if (next.newLap) { state.lap += 1; state.lapStarted = iso(started); log(`walk lap ${state.lap} started`); }
    state.at = { number: next.number, started: iso(started) };
    state.next = null;
    save();
    mkdirSync(out, { recursive: true });
    rmSync(join(out, 'ledger.json'), { force: true });
    let err = '';
    const withCard = next.newLap && catalog().some((p) => p && p.number === LIST_CARD);
    const asked = withCard ? `${LIST_CARD},${next.number}` : String(next.number);
    child = spawn(node, [join(root, auditor), out, asked], { cwd: root, windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
    child.stderr.on('data', (b) => { err = (err + b).slice(-2000); });
    const finish = (code, problem) => {
      child = null;
      if (stopped) return;
      const at = iso(now());
      let pet = null, card = null;
      if (code === 0) {
        try {
          const ledger = JSON.parse(readFileSync(join(out, 'ledger.json'), 'utf8'));
          pet = ledger.find((p) => p.number === next.number) || null;
          card = withCard ? ledger.find((p) => p.number === LIST_CARD) || null : null;
        } catch { pet = null; }
      }
      if (pet) state.pets[String(next.number)] = keepPet(pet, at, state.lap);
      if (card) state.pets[String(LIST_CARD)] = keepPet(card, at, state.lap);
      const error = pet ? null : (problem || (code === 0 ? 'the auditor wrote no result for this pet' : err.trim().split(/\r?\n/).pop() || `the auditor stopped (${code})`));
      // A pet that fails is noted and passed: one broken pet never stops the walk.
      state.last = { number: next.number, finished: at, exit: code, error };
      if (error) log(`walk: #${next.number} not checked: ${error}`);
      state.at = null;
      later(started.getTime() + every - now().getTime());
      save();
      if (pet) handOn();
    };
    const mine = child;
    child.on('error', (e) => { if (child === mine) finish(-1, e.message); });
    child.on('exit', (code) => { if (child === mine) finish(code); });
  }

  return {
    state, status, absorb,
    start() { if (!stopped) return; stopped = false; save(); later(0); },
    stop() { stopped = true; clearTimeout(timer); timer = null; if (child) { const c = child; child = null; c.kill(); } state.at = null; state.next = null; },
    setOn(on) {
      state.on = !!on;
      if (!state.on) { clearTimeout(timer); timer = null; state.next = null; save(); log('walk switched off'); return; }
      log('walk switched on');
      save();
      if (!stopped && !child && !timer) later(0);
    },
    exists: () => existsSync(file),
  };
}
