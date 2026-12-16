// The Flash Audit helper (Astra, 2026-11-08, deck "The Farm: art and lights", "All recommended", answer 4: A): Run on a
// check in The Farm's flash-audit tool box asks it to run the Flash Audit again over every pet program. It runs the
// read-only auditor (scripts/idle-flash-audit-20261017.mjs), one run at a time, and writes the newest run to
// Documents\Astra's PetOS Data\astras-pet-os\flash-audit, where The Farm's page reads it
// (apps/flash-audit-control-20261108.js). It answers only on this PC (127.0.0.1), takes a run only from a page this PC
// serves, and changes nothing in any repo. Startup Star starts it at sign-in (--background).
// Since 2026-11-30 it also carries the Friendly Farmer's Flash Audit walk (scripts/flash-audit-walk-20261130.mjs; Astra:
// "I want the farmer to always be moving through the flash audit"): with --background (or --walk) he checks one pet
// program every three minutes, all day, and a full Run joins his results. The walk starts only once this helper has
// its port, so two copies never walk at once; GET /walk says where he is, and POST /walk {"on":false} from a page this
// PC serves pauses him (the choice is kept).
// Since 2026-12-07 it also runs The Farm's timed tools where he walks (scripts/timed-tools-20261207.mjs; card 511,
// finding E4): the click test every Saturday at 08:00 and GitHub Aquarium's branch sweep, list only, every Sunday at
// 08:00, each writing the digest its weekly Claude task reads. GET /timed says when each last ran.
//   node scripts/flash-audit-helper-20261108.mjs [--background] [--walk]
// Node's built-in modules only (AGENTS.md). Claude Opus 5.5 (claude-opus-5-5), 2026-11-08; the walk 2026-11-30; the
// timed tools 2026-12-07.
import http from 'node:http';
import { spawn } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AUDITOR, AUTOMATED, DATA_FOLDER, HELPER_PORT, HELPER_PAGE_DATA, PAGE_DATA } from './flash-audit-checks-20261108.mjs';
import { createWalk, walkPlace } from './flash-audit-walk-20261130.mjs';
import { readMatrix } from './flash-matrix-20261018.mjs';
import { createTimedTools, DATA_ROOT } from './timed-tools-20261207.mjs';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// Two folders above the farm, as the other helpers keep their files.
export const DATA = resolve(ROOT, '..', '..', "Astra's PetOS Data", ...DATA_FOLDER);
// Only pages this PC serves may ask for a run: another site in the browser cannot.
export const LOCAL = /^http:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;
const today = () => { const d = new Date(); return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`; };
// Why a full Run did not start: one is already going.
const RUNNING = Symbol('a run is already going');

/** The helper's server and state; the test starts it with a stand-in auditor and its own folders. */
export function createHelper({ root = ROOT, data = DATA, node = process.execPath, auditor = AUDITOR, log = () => {}, walk: walking = false, walkOptions = {}, notWalking = null,
  timed: timing = false, timedOptions = {} } = {}) {
  const state = { running: false, check: null, started: null, finished: null, exit: null, error: null, date: null };
  // The ledger The Farm's flash-audit pills read: the newest result for each pet program.
  function writeLedger(pets, date) {
    mkdirSync(data, { recursive: true });
    writeFileSync(join(data, 'ledger-latest.json'), JSON.stringify({ date, pets }));
    writeFileSync(join(data, PAGE_DATA), `window.flashAuditLedger = ${JSON.stringify({ date, pets }).replace(/</g, '\\u003c')};\n`);
  }
  const matrixFile = join(root, 'docs', 'flash-audit-20261014.md');
  // The checks he walks: the auditor's own, plus A59 (one pet program and link for each pet), which it checks for every
  // pet through scripts/pet-program-link-20261018.mjs.
  const walk = walking ? createWalk({ root, data, node, auditor, log, busy: () => state.running, walked: [...AUTOMATED, 'A59'],
    matrix: existsSync(matrixFile) ? readMatrix(matrixFile).rows : [], onLedger: writeLedger, ...walkOptions }) : null;
  // The weekly tools (finding E4): only where he walks, never during a full Run, and a full Run never during one of
  // them, or while a run a stopped helper left may still be going (ChatGPT's review of hub #618, round 1, Should fix 7).
  const timed = timing ? createTimedTools({ root, dataRoot: DATA_ROOT, node, log, busy: () => state.running, ...timedOptions }) : null;
  const timedWork = () => (timed ? timed.working() : null);
  // Starts a full Run: null once it has started, else why not (RUNNING, or what the timed tools are doing). One decision,
  // so /run says what kept this request from starting (ChatGPT's review of hub #618, round 2, Should fix 8).
  function begin(check) {
    if (state.running) return RUNNING;
    const why = timedWork();
    if (why) return why;
    mkdirSync(data, { recursive: true });
    const out = join(data, `run-${today()}`);
    Object.assign(state, { running: true, check, started: new Date().toISOString(), finished: null, exit: null, error: null });
    log(`run started${check ? ` (asked from ${check})` : ''}`);
    let err = '';
    const child = spawn(node, [join(root, auditor), out], { cwd: root, windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
    child.stderr.on('data', (b) => { err = (err + b).slice(-4000); });
    child.on('error', (e) => { Object.assign(state, { running: false, finished: new Date().toISOString(), exit: -1, error: e.message }); log(`run could not start: ${e.message}`); });
    child.on('exit', (code) => {
      state.exit = code;
      try {
        if (code !== 0) throw new Error(err.trim().split(/\r?\n/).pop() || `the auditor stopped (${code})`);
        const pets = JSON.parse(readFileSync(join(out, 'ledger.json'), 'utf8'));
        const date = today();
        if (walk) walk.absorb(pets); else writeLedger(pets, date);
        state.date = date;
      } catch (e) { state.error = e.message; if (!state.exit) state.exit = 1; }
      Object.assign(state, { running: false, finished: new Date().toISOString() });
      log(`run finished: exit ${state.exit}${state.error ? `, ${state.error}` : ''}`);
    });
    return null;
  }
  const run = (check) => begin(check) === null;
  const server = http.createServer((req, res) => {
    const origin = req.headers.origin || '';
    const allowed = LOCAL.test(origin);
    const cors = allowed ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : {};
    const send = (code, body) => { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors }); res.end(JSON.stringify(body)); };
    if (req.method === 'OPTIONS') {
      if (!allowed) return send(403, { ok: false });
      res.writeHead(204, { ...cors, 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Content-Type' });
      return res.end();
    }
    if (req.method === 'GET' && req.url === '/status') return send(200, { ok: true, ...state });
    if (req.method === 'GET' && req.url === '/walk') return send(200, walk ? { ok: true, ...walk.status() } : { ok: true, walking: false, on: false, why: notWalking || 'started without the walk' });
    if (req.method === 'GET' && req.url === '/timed') return send(200, timed ? { ok: true, on: true, ...timed.status() } : { ok: true, on: false, why: notWalking || 'started without the timed tools' });
    if (req.method === 'POST' && req.url === '/walk') {
      if (!allowed) return send(403, { ok: false, error: 'Only a page this PC serves may switch the walk.' });
      if (!walk) return send(409, { ok: false, error: 'This helper was started without the walk.' });
      let body = '';
      req.on('data', (c) => { body += c; if (body.length > 200) req.destroy(); });
      req.on('end', () => {
        let on;
        try { on = JSON.parse(body || '{}').on; } catch { return send(400, { ok: false, error: 'Not JSON.' }); }
        if (typeof on !== 'boolean') return send(400, { ok: false, error: 'Say {"on": true} or {"on": false}.' });
        walk.setOn(on);
        send(200, { ok: true, ...walk.status() });
      });
      return;
    }
    if (req.method === 'POST' && req.url === '/run') {
      if (!allowed) return send(403, { ok: false, error: 'Only a page this PC serves may ask for a run.' });
      let body = '';
      req.on('data', (c) => { body += c; if (body.length > 1000) req.destroy(); });
      req.on('end', () => {
        let check = null;
        try { check = JSON.parse(body || '{}').check ?? null; } catch { return send(400, { ok: false, error: 'Not JSON.' }); }
        if (check !== null && !/^A\d{2}$/.test(String(check))) return send(400, { ok: false, error: 'Not a Flash Audit check.' });
        const why = begin(check);
        if (why === null) return send(202, { ok: true, running: true });
        if (why === RUNNING) return send(409, { ok: false, running: true, error: 'A run is already going: every check updates when it is done.' });
        send(409, { ok: false, running: false, busy: true, error: `A full Run cannot start now: ${why}. Press Run again later.` });
      });
      return;
    }
    send(404, { ok: false });
  });
  // Where it answers, for The Farm's page on this PC (written when it starts listening; never committed).
  server.on('listening', () => {
    try {
      mkdirSync(data, { recursive: true });
      writeFileSync(join(data, HELPER_PAGE_DATA), `window.flashAuditHelper = ${JSON.stringify({ control: `http://127.0.0.1:${server.address().port}` })};\n`);
    } catch (e) { log(`could not write ${HELPER_PAGE_DATA}: ${e.message}`); }
    // The port is the lock: only the copy that got it walks and runs the timed tools.
    if (walk) walk.start();
    if (timed) timed.start();
  });
  server.on('close', () => { if (walk) walk.stop(); if (timed) timed.stop(); });
  return { server, state, run, walk, timed };
}

// Started by Startup Star (--background) or by hand. The PetOS folder can be a junction, so compare real paths.
const self = fileURLToPath(import.meta.url);
const isMain = (() => { try { return !!process.argv[1] && realpathSync(process.argv[1]) === realpathSync(self); } catch { return false; } })();
if (isMain) {
  const background = process.argv.includes('--background');
  const logFile = join(DATA, 'flash-audit-helper.log');
  const log = (line) => {
    const text = `${new Date().toISOString()} ${line}\n`;
    try { mkdirSync(DATA, { recursive: true }); appendFileSync(logFile, text); } catch { /* the page still works */ }
    if (!background) process.stdout.write(text);
  };
  // He walks only on Astra's farm, on the device he is placed on (WALK_HOST); anywhere else the helper still answers Run.
  const asked = background || process.argv.includes('--walk');
  const place = asked ? walkPlace(ROOT) : { ok: false, why: 'started without --background or --walk' };
  if (asked && !place.ok) log(`the walk stays home: ${place.why}`);
  const { server } = createHelper({ log, walk: asked && place.ok, timed: asked && place.ok, notWalking: place.ok ? null : place.why });
  server.on('error', (e) => { log(e.code === 'EADDRINUSE' ? `already running on 127.0.0.1:${HELPER_PORT}` : e.message); process.exit(e.code === 'EADDRINUSE' ? 0 : 1); });
  server.listen(HELPER_PORT, '127.0.0.1', () => log(`answering on http://127.0.0.1:${HELPER_PORT} (Run on The Farm's flash-audit checks)`));
}
