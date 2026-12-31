// The Farm's timed tools (card 511, finding E4, 2026-12-07): weekly times in Astra's time zone, the due rule, one run at
// a time, tries and the time limit, stopping a run with everything it started (and taskkill failing), waiting on a run
// the last helper left (only its first process is checked: ended, still going, or cannot tell, for each record shape),
// the digests, File Kingdom's scan run from its own folder, and the weekly tasks that only read them. Stand-in scripts
// and made-up reports and plans only: no browser, no network, no GitHub, no real scan. Every process the stand-ins start
// ends by itself once its test's lifeline file is gone, and the tests' cleanup waits for that (reap, calm): it stops a
// run only when the run did not end that way, through the handle the test keeps, and that fails the test. A test's
// folder is removed only once that wait found everything ended; else it stays (cleanUp).
// Claude Opus 5.5 (claude-opus-5-5), 2026-12-07.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ChildProcess, spawn } from 'node:child_process';
import { EventEmitter } from 'node:events';
import { existsSync, mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as cc from '../scripts/click-check-20261019.mjs';
import { PLAN_SCHEMA } from '../scripts/branch-sweeper-20261114.mjs';
import { CLICK_CHECK_DIRS, CLICK_CHECK_FOLDER, newestReport } from '../scripts/flash-click-check-20261203.mjs';
import { createHelper } from '../scripts/flash-audit-helper-20261108.mjs';
import {
  CLICK_DIGEST, FILE_MASTER_DIGEST, MAX_TRIES, STOP_WAIT_MS, SWEEP_DIGEST, TIMED_SCHEMA, TIMED_STATE, TIMED_TOOLS, TRY_AGAIN_MS,
  clickDigestText, createTimedTools, denverDay, homeOf, isDue, lastRoot, processInfo, rootState, slotBefore, stopTool, sweepDigestText,
} from '../scripts/timed-tools-20261207.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(ok, ms = 30000, what = 'waited too long') { for (let t = 0; t < ms && !ok(); t += 25) await wait(25); assert.ok(ok(), what); }
const HOUR = 3600000;
const [CLICK, SWEEP, FM] = TIMED_TOOLS;

// How a stand-in notes each process it starts, and itself, as it starts (ChatGPT's review of hub #618, round 1, Should
// fix 6): its number and the moments just before and after it was started, in a file of its own (own-<name>.json in
// its out folder), whole or not at all. Cleanup checks that no noted process that is still the test's own runs (reap).
const NOTE = "const note = (dir, name, pid, from, to) => { const f = join(dir, 'own-' + name + '.json'); writeFileSync(f + '.tmp', JSON.stringify({ name, pid, from, to })); renameSync(f + '.tmp', f); };";
const NOTE_SELF = "note(OUT, 'tool', process.pid, Date.now() - Math.round(process.uptime() * 1000) - 1000, Date.now());";
// How every process the stand-ins start stops itself (ChatGPT's review of hub #618, round 2, Should fixes 2 and 7): each
// looks for its test's lifeline file (`life` in the test's folder, made by farm() before anything starts) as it starts
// and ten times a second, and ends once it is gone. Cleanup removes it, and then only waits (reap), so no process is
// ever stopped by a number that may have gone to another program since, and one started before its note was written
// ends too. Each stand-in finds the lifeline beside its own folder and hands it on to what it starts.
const LIVE = "const live = () => { if (!existsSync(process.env.TIMED_TEST_LIFE || '')) process.exit(0); }; live(); setInterval(live, 100);";
const FIND_LIFE = "process.env.TIMED_TEST_LIFE = fileURLToPath(new URL('../life', import.meta.url));";
// A process that only waits, until its test's lifeline is gone (two minutes at most).
const SLEEPER = [
  "const { existsSync } = require('node:fs');",
  "process.env.TIMED_TEST_LIFE = require('node:path').join(__dirname, '..', 'life');",
  LIVE,
  'setTimeout(() => process.exit(0), 120000);',
].join('\n');
// A stand-in for a weekly tool: writes the token it was given into its out folder, can sleep, and exits as told.
const STAND_IN = [
  "import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';",
  "import { join } from 'node:path';",
  "import { fileURLToPath } from 'node:url';",
  FIND_LIFE,
  LIVE,
  'const arg = (k) => process.argv[process.argv.indexOf(k) + 1];',
  "const OUT = arg('--out');",
  'mkdirSync(OUT, { recursive: true });',
  NOTE,
  NOTE_SELF,
  "writeFileSync(join(OUT, 'made.txt'), process.env.GITHUB_TOKEN || 'none');",
  "console.error('stand-in says hello');",
  "setTimeout(() => process.exit(Number(arg('--exit'))), Number(arg('--sleep')));",
].join('\n');
// The tree's kid: starts the grandkid (a sleeper), notes it, and waits.
const KID = [
  "const { spawn } = require('node:child_process');",
  "const { existsSync, renameSync, writeFileSync } = require('node:fs');",
  "const { join } = require('node:path');",
  LIVE,
  NOTE,
  'const from = Date.now();',
  "const g = spawn(process.execPath, [process.env.TIMED_TEST_SLEEPER], { stdio: 'ignore' });",
  "note(process.argv[1], 'grandkid', g.pid, from, Date.now());",
  'setTimeout(() => process.exit(0), 120000);',
].join('\n');
// The tree's PowerShell: starts a sleeper, notes it, and waits for it (and starts nothing once the lifeline is gone). It
// waits through the process object Start-Process gave it, never by the sleeper's number, and stops waiting once the
// lifeline is gone (ChatGPT's review of hub #618, round 3, Should fix 4).
const PS_KID = [
  'if (-not (Test-Path -LiteralPath $env:TIMED_TEST_LIFE)) { exit }',
  '$from = [DateTimeOffset]::Now.ToUnixTimeMilliseconds()',
  "$p = Start-Process -FilePath $env:TIMED_TEST_NODE -ArgumentList ('\"' + $env:TIMED_TEST_SLEEPER + '\"') -NoNewWindow -PassThru",
  '$to = [DateTimeOffset]::Now.ToUnixTimeMilliseconds()',
  "$f = Join-Path $env:OWN_DIR 'own-pskid.json'",
  "Set-Content -LiteralPath ($f + '.tmp') -Value ('{\"name\":\"pskid\",\"pid\":' + $p.Id + ',\"from\":' + $from + ',\"to\":' + $to + '}')",
  "Move-Item -LiteralPath ($f + '.tmp') -Destination $f -Force",
  'while (-not $p.HasExited) { if (-not (Test-Path -LiteralPath $env:TIMED_TEST_LIFE)) { exit }; Start-Sleep -Milliseconds 100 }',
].join('\n');
// A stand-in that starts processes of its own, as the click test starts Edge and File Master's scan starts PowerShell:
// a node kid that starts a node grandkid (three generations); one more node process, which on Windows is started
// detached, outside Node's own job; and on Windows a PowerShell that starts one more, a program that a program which is
// not Node started. Each is noted as it starts. Once all are up it writes their numbers to tree.json, then waits, or ends
// (--then exit), leaving them.
const TREE = [
  "import { spawn } from 'node:child_process';",
  "import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';",
  "import { join } from 'node:path';",
  "import { fileURLToPath } from 'node:url';",
  FIND_LIFE,
  LIVE,
  "process.env.TIMED_TEST_SLEEPER = fileURLToPath(new URL('./sleeper.cjs', import.meta.url));",
  'process.env.TIMED_TEST_NODE = process.execPath;',
  "const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };",
  "const OUT = arg('--out');",
  'mkdirSync(OUT, { recursive: true });',
  NOTE,
  NOTE_SELF,
  "const win = process.platform === 'win32';",
  'let from = Date.now();',
  `const kid = spawn(process.execPath, ['-e', ${JSON.stringify(KID)}, OUT], { stdio: 'ignore' });`,
  "note(OUT, 'kid', kid.pid, from, Date.now());",
  'from = Date.now();',
  "const far = spawn(process.execPath, [process.env.TIMED_TEST_SLEEPER], { stdio: 'ignore', detached: win });",
  "note(OUT, 'far', far.pid, from, Date.now());",
  'far.unref();',
  'from = Date.now();',
  `const ps = win ? spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(${JSON.stringify(PS_KID)}, 'utf16le').toString('base64')], { stdio: 'ignore', env: { ...process.env, OWN_DIR: OUT } }) : null;`,
  "if (ps) note(OUT, 'ps', ps.pid, from, Date.now());",
  "const names = win ? ['tool', 'kid', 'grandkid', 'far', 'ps', 'pskid'] : ['tool', 'kid', 'grandkid', 'far'];",
  'const up = setInterval(() => {',
  '  const tree = {};',
  "  for (const n of names) { try { tree[n] = JSON.parse(readFileSync(join(OUT, 'own-' + n + '.json'), 'utf8')).pid; } catch { return; } }",
  '  clearInterval(up);',
  "  writeFileSync(join(OUT, 'tree.json'), JSON.stringify(tree));",
  "  if (arg('--then') === 'exit') process.exit(0); else setTimeout(() => process.exit(0), 120000);",
  '}, 25);',
].join('\n');
// A test's folder: the lifeline first, before anything starts, then the stand-ins.
function farm() {
  const dir = mkdtempSync(join(tmpdir(), 'timed-tools-'));
  writeFileSync(join(dir, 'life'), '');
  const hub = join(dir, 'hub');
  mkdirSync(hub, { recursive: true });
  writeFileSync(join(hub, 'stand-in.mjs'), STAND_IN);
  writeFileSync(join(hub, 'tree.mjs'), TREE);
  writeFileSync(join(hub, 'sleeper.cjs'), SLEEPER);
  return { dir, hub, data: join(dir, 'data') };
}
// Whether a process is still running. On Linux an ended process stays a zombie until it is reaped, so /proc says.
const running = (pid) => {
  try { process.kill(pid, 0); } catch (e) { return e.code === 'EPERM'; }
  try { const stat = readFileSync(`/proc/${pid}/stat`, 'utf8'); return stat[stat.lastIndexOf(')') + 2] !== 'Z'; } catch { return true; }
};
const standIn = (id, { exit = 0, sleep = 0, token = true } = {}) => ({
  id, name: `Stand-in ${id}`, owner: 'The Farm', when: 'Saturdays, 08:00', day: 6, hour: 8, folder: ['farm', id], script: 'stand-in.mjs', digest: `${id}-digest.md`, token,
  args: ({ folder, stamp }) => ['--out', join(folder, stamp), '--exit', String(exit), '--sleep', String(sleep)],
  finish: async ({ folder, stamp, code, log }) => (code === 0 && existsSync(join(folder, stamp, 'made.txt'))
    ? { ok: true, text: `# ${id} made it\ntoken: ${readFileSync(join(folder, stamp, 'made.txt'), 'utf8')}\nlog: ${log.trim()}\n`, summary: 'made' }
    : { ok: false, error: `the stand-in stopped (${code})` }),
});
const stateOf = (data) => { try { return JSON.parse(readFileSync(join(data, ...TIMED_STATE), 'utf8')); } catch { return { tools: {} }; } };
const treeTool = (id, then = null) => ({ ...standIn(id), script: 'tree.mjs',
  args: ({ folder, stamp }) => ['--out', join(folder, stamp), ...(then ? ['--then', then] : [])],
  finish: async ({ code }) => (code === 0 ? { ok: true, text: `# ${id} ended\n`, summary: 'ended' } : { ok: false, error: `the tree stopped (${code})` }) });
// A stand-in's out folder (Monday's); the processes a tree stand-in started, once all are up, and which of them still run.
const outOf = (data, id) => join(data, 'farm', id, '20261207');
const treeOf = (data, id) => { try { return JSON.parse(readFileSync(join(outOf(data, id), 'tree.json'), 'utf8')); } catch { return null; } };
// Waits until all of a tree is up. On a busy PC its six programs took over half a minute to start (2026-12-25, with
// other test files running beside this one), so this wait is longer than the others. They stay up for two minutes.
const TREE_MS = 90000;
const treeUp = (data, id) => until(() => treeOf(data, id), TREE_MS, `${id}: not everything it starts was up in time`);
const stillUp = (tree) => Object.entries(tree || {}).filter(([, pid]) => running(pid)).map(([name]) => name);
// The processes the stand-ins noted in these out folders as each started (above): { name, pid, from, to }.
const notedIn = (out) => {
  let files = [];
  try { files = readdirSync(out).filter((f) => /^own-\w+\.json$/.test(f)); } catch { return []; }
  return files.flatMap((f) => { try { return [JSON.parse(readFileSync(join(out, f), 'utf8'))]; } catch { return []; } });
};
// Whether a process that started as `info` says may be the one noted in p, which started from p.from to p.to (a second
// more each side). Windows gives the start time to the millisecond. ps (Linux) gives a span (processInfo: from
// `earliest` to `created`), a second wide at least: one inside the window is the test's own ('yes'), one outside it is
// not (false), and one across its edge cannot be told apart ('cannot tell'). That one counts as the test's own too, so
// that a slow ps never hides a process that is still running (ChatGPT's review of hub #618, round 3, Should fix 5).
const startedInWindow = (info, p) => {
  const latest = info.created, earliest = Number.isFinite(info.earliest) ? Math.min(info.earliest, latest) : latest;
  const from = p.from - 1000, to = p.to + 1000;
  if (latest < from || earliest > to) return false;
  return earliest >= from && latest <= to ? 'yes' : 'cannot tell';
};
// Whether the process numbered p.pid may still be the one noted in p (startedInWindow).
const stillOurs = async (p) => {
  const info = await processInfo(p.pid);
  if (!info) return false;
  assert.ok(Number.isFinite(info.created), `cannot tell whether process ${p.pid} (${p.name}) is still the test's own: no start time`);
  return startedInWindow(info, p);
};
// After a test: removes its lifeline, so that everything its stand-ins started ends by itself, and waits until no
// process they noted in these out folders runs, reading the notes again each time (a note may come late). It never
// stops a process: one that still runs `ms` later fails the test if it may still be the test's own, by its start time;
// a number that went to another program since does not (ChatGPT's review of hub #618, round 1, Should fix 6, and round
// 2, Should fixes 2 and 7).
const reap = async (dir, outs, ms = 10000) => {
  rmSync(join(dir, 'life'), { force: true });
  const up = () => outs.flatMap(notedIn).filter((p) => running(p.pid));
  for (let t = 0; t < ms && up().length > 0; t += 50) await wait(50);
  const still = (await Promise.all(up().map(async (p) => {
    const ours = await stillOurs(p);
    return !ours ? null : `${p.name} (process ${p.pid}${ours === 'yes' ? '' : "; cannot tell whether it is still the test's own: ps gives its start time too loosely"})`;
  }))).filter(Boolean);
  assert.deepEqual(still, [], `processes the test started are still running: ${still.join(', ')}`);
};
// Every run the tests' timed tools start goes through a spawn that keeps its handle (in `t.kids`; `inner` is the test's
// own spawn, if it has one), so that a teardown that has to stop one stops it through that handle, never by its number
// (calm; ChatGPT's review of hub #618, round 4, Should fix 5).
const keepIn = (kids, inner = spawn) => (...a) => { const c = inner(...a); kids.push(c); return c; };
const timedTools = (opts) => { const kids = []; return Object.assign(createTimedTools({ ...opts, spawnImpl: keepIn(kids, opts.spawnImpl) }), { kids }); };
// A wait that does not keep the test's process alive.
const timeout = (ms) => new Promise((r) => { setTimeout(r, ms).unref(); });
// Stops a test's helper only once its run is over, so that teardown never hands taskkill a process number that may have
// gone to another program (ChatGPT's review of hub #618, round 3, Should fix 3). The lifeline goes first; the run's
// first process ends by itself, and the helper notes the run as over; then t.stop() has no run left to stop. A run still
// going `ms` later fails the test (round 4, Should fix 5). Its first process is then stopped through the handle the test
// keeps (timedTools), by Node's own kill even where a test stands in for it, never by its number; the helper is stopped
// only once it has noted that run as over, so its own stop has nothing left to stop either. The test bodies still use
// the helper's own stop on purpose.
const calm = async (t, dir, ms = 10000) => {
  rmSync(join(dir, 'life'), { force: true });
  const idle = () => t.status().running === null;
  const settle = async () => { for (let n = 0; n < ms && !idle(); n += 25) await wait(25); };
  await settle();
  const going = t.status().running;
  if (going !== null) {
    for (const c of t.kids ?? []) {
      if (c.exitCode !== null || c.signalCode !== null) continue;
      try { ChildProcess.prototype.kill.call(c, 'SIGKILL'); } catch { /* it has ended */ }
      await Promise.race([ended(c), timeout(ms)]);
    }
    await settle();
  }
  if (idle()) await t.stop();
  assert.equal(going, null, `a run of ${going} was still going ${ms / 1000} seconds after the test's lifeline was removed${idle() ? ''
    : ', and is still: its first process did not end through the handle the test keeps, so the helper was not stopped'}`);
};
// A test's cleanup, for node:test's after hook: removes its lifeline first, then each step runs in order, even when one
// before it failed. The test's folder is removed only when none failed: a step that failed may leave a program that
// still runs in it, so the folder then stays, and the failure names it (ChatGPT's review of hub #618, round 6, on round
// 5's Should fix 2). The first failure fails the test, unless it had failed already (node:test keeps that one).
const cleanUp = (dir, ...steps) => async () => {
  let failure = null;
  try { rmSync(join(dir, 'life'), { force: true }); } catch (e) { failure ??= e; }
  for (const step of steps) { try { await step(); } catch (e) { failure ??= e; } }
  if (failure) throw new Error(`the test's folder, ${basename(dir)}, stays, since its cleanup failed: ${failure.message}`, { cause: failure });
  rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
};
// The time limit, fired by the test once everything is up, instead of by a clock that may beat a slow start.
const limitByHand = () => { const timer = { fire: null, after: (ms, fn) => { timer.fire = fn; return () => { timer.fire = null; }; } }; return timer; };
// What a stopped helper left in the timed tools' state, for the next helper to find.
const leftBehind = (data, tools) => { mkdirSync(join(data, TIMED_STATE[0]), { recursive: true }); writeFileSync(join(data, ...TIMED_STATE), JSON.stringify({ schema: TIMED_SCHEMA, tools })); };
const ended = (child) => new Promise((r) => (child.exitCode !== null || child.signalCode !== null ? r() : child.once('exit', r)));
// Monday 2026-12-07, 02:42 in Denver: Saturday's and Sunday's times have passed.
const MONDAY = Date.parse('2026-12-07T09:42:00Z');
// A record of a running run as #617 noted it, exactly its keys. Each later build noted these and added its own.
const LEFT = { slot: '2026-12-05T15:00:00.000Z', tries: 1, running: true, started: '2026-12-07T09:30:00.000Z', finished: null, code: null, ok: false, error: null, digest: 'x.md', log: 'x.log' };

test('each tool has its weekly time in Astra\'s time zone, in summer and in winter', () => {
  assert.equal(new Date(slotBefore(MONDAY, 6, 8)).toISOString(), '2026-12-05T15:00:00.000Z', 'Saturday 08:00 MST');
  assert.equal(new Date(slotBefore(MONDAY, 0, 8)).toISOString(), '2026-12-06T15:00:00.000Z', 'Sunday 08:00 MST');
  assert.equal(new Date(slotBefore(Date.parse('2026-07-06T12:00:00Z'), 6, 8)).toISOString(), '2026-07-04T14:00:00.000Z', 'Saturday 08:00 MDT');
  const sat = Date.parse('2026-12-12T15:00:00Z');
  assert.equal(slotBefore(sat, 6, 8), sat, 'at its time it is that time');
  assert.equal(slotBefore(sat - 1, 6, 8), sat - 7 * 24 * HOUR, 'a moment before, the week before');
  assert.equal(denverDay(Date.parse('2026-12-13T06:30:00Z')), '20261212', 'the day is Denver\'s, not UTC\'s');
  assert.deepEqual([CLICK.id, CLICK.day, CLICK.hour, SWEEP.id, SWEEP.day, SWEEP.hour], ['click-check', 6, 8, 'branch-sweep', 0, 8],
    'two hours before their weekly tasks read them (Saturday and Sunday, 10:00)');
});

test('a tool is due once a week, at once when it never ran, again an hour after a failure, three tries at most', () => {
  const slot = new Date(slotBefore(MONDAY, 6, 8)).toISOString();
  const ago = (ms) => new Date(MONDAY - ms).toISOString();
  assert.equal(isDue(CLICK, {}, MONDAY), true, 'never ran: now, so a PC that was off on Saturday morning catches up');
  assert.equal(isDue(CLICK, { slot, ok: true, finished: ago(HOUR) }, MONDAY), false, 'done this week');
  assert.equal(isDue(CLICK, { slot: '2026-11-28T15:00:00.000Z', ok: true }, MONDAY), true, 'last week\'s run: this week\'s is due');
  assert.equal(isDue(CLICK, { slot, running: true }, MONDAY), false, 'running');
  assert.equal(isDue(CLICK, { slot, tries: 1, finished: ago(HOUR / 2) }, MONDAY), false, 'failed half an hour ago: not yet');
  assert.equal(isDue(CLICK, { slot, tries: 1, finished: ago(TRY_AGAIN_MS) }, MONDAY), true, 'an hour later: again');
  assert.equal(isDue(CLICK, { slot, tries: MAX_TRIES, finished: ago(5 * HOUR) }, MONDAY), false, 'three tries: next week');
});

test('a run: the tool runs from the farm, gets the token, and its digest and state are written; then it waits a week', async () => {
  const { dir, hub, data } = farm();
  const t = timedTools({ root: hub, dataRoot: data, tools: [standIn('one')], now: () => MONDAY, tokenOf: () => 'tok', firstMs: HOUR, everyMs: HOUR });
  try {
    t.look();
    assert.equal(t.status().running, 'one', 'started at the first look');
    await until(() => stateOf(data).tools.one?.finished);
    const s = stateOf(data).tools.one;
    assert.equal(s.ok, true);
    assert.equal(s.tries, 1);
    assert.equal(s.slot, '2026-12-05T15:00:00.000Z');
    const digest = readFileSync(join(data, 'farm', 'one', 'one-digest.md'), 'utf8');
    assert.match(digest, /token: tok/, 'the tool got the GitHub CLI\'s token in its environment');
    assert.match(digest, /stand-in says hello/, 'the tool\'s own words reach the digest through its log');
    assert.ok(existsSync(join(data, 'farm', 'one', 'one-run-20261207.log')), 'its log stays beside it');
    t.look();
    assert.equal(t.status().running, null, 'done this week: not again');
  } finally { await calm(t, dir); rmSync(dir, { recursive: true, force: true }); }
});

test('one tool at a time, never during a full Flash Audit Run', async () => {
  const { dir, hub, data } = farm();
  let busy = true;
  const t = timedTools({ root: hub, dataRoot: data, tools: [standIn('a', { sleep: 400 }), standIn('b')], now: () => MONDAY, tokenOf: () => null, busy: () => busy, firstMs: HOUR, everyMs: HOUR });
  try {
    t.look();
    assert.equal(t.status().running, null, 'a full Run holds them back');
    busy = false;
    t.look();
    assert.equal(t.status().running, 'a');
    t.look();
    assert.equal(t.status().running, 'a', 'the second waits for the first');
    await until(() => stateOf(data).tools.a?.finished && t.status().running === null);
    t.look();
    assert.equal(t.status().running, 'b');
    await until(() => stateOf(data).tools.b?.finished);
    assert.match(readFileSync(join(data, 'farm', 'a', 'a-digest.md'), 'utf8'), /token: none/, 'no sign-in: it runs without a token');
  } finally { await calm(t, dir); rmSync(dir, { recursive: true, force: true }); }
});

test('a run that fails leaves a note for the weekly task, and is tried again an hour later, three times at most', async () => {
  const { dir, hub, data } = farm();
  let now = MONDAY;
  const t = timedTools({ root: hub, dataRoot: data, tools: [standIn('bad', { exit: 2 })], now: () => now, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR });
  try {
    for (let n = 1; n <= MAX_TRIES; n++) {
      t.look();
      assert.equal(t.status().running, 'bad', `try ${n}`);
      await until(() => !stateOf(data).tools.bad?.running && stateOf(data).tools.bad?.tries === n && t.status().running === null);
      const s = stateOf(data).tools.bad;
      assert.equal(s.ok, false);
      assert.match(s.error, /stopped \(2\)/);
      const note = readFileSync(join(data, 'farm', 'bad', 'bad-digest.md'), 'utf8');
      assert.match(note, /did not finish/);
      assert.match(note, new RegExp(`Tries this week: ${n} of ${MAX_TRIES}`));
      if (n < MAX_TRIES) {
        assert.ok(s.next, 'says when it tries again');
        t.look();
        assert.equal(t.status().running, null, 'not again within the hour');
        now += TRY_AGAIN_MS;
      } else assert.match(note, /No more tries this week/);
    }
    now += TRY_AGAIN_MS;
    t.look();
    assert.equal(t.status().running, null, 'three tries: it waits for next week');
  } finally { await calm(t, dir); rmSync(dir, { recursive: true, force: true }); }
});

// ---------- Stopping a run, and a run the last helper left ----------

test('a run past its time limit is stopped with everything it started, and noted as over once its first process has ended', async (tc) => {
  const { dir, hub, data } = farm();
  const limit = limitByHand();
  const t = timedTools({ root: hub, dataRoot: data, tools: [treeTool('slow')], now: () => MONDAY, tokenOf: () => null, after: limit.after, firstMs: HOUR, everyMs: HOUR });
  tc.after(cleanUp(dir, () => calm(t, dir), () => reap(dir, [outOf(data, 'slow')])));
  t.look();
  await treeUp(data, 'slow');
  const tree = treeOf(data, 'slow');
  const noted = stateOf(data).tools.slow;
  assert.equal(noted.pid, tree.tool, 'its first process is noted, for a helper started later');
  assert.ok(noted.script.endsWith('tree.mjs') && noted.spawned > 0);
  assert.deepEqual(stillUp(tree), Object.keys(tree), 'the tool and everything it started are running');
  limit.fire(); // only once all of it is up
  await until(() => stateOf(data).tools.slow?.finished);
  assert.equal(running(tree.tool), false, 'its first process had ended before the run was noted as over');
  const s = stateOf(data).tools.slow;
  assert.equal(s.running, false);
  assert.match(s.error, /still going after/);
  await until(() => stillUp(tree).length === 0, 10000, `everything it started was stopped too (taskkill /t on Windows, its process group elsewhere): ${stillUp(tree)}`);
  assert.equal(t.status().running, null);
});

test('stopping the helper stops a run with everything it started', async (tc) => {
  const { dir, hub, data } = farm();
  const t = timedTools({ root: hub, dataRoot: data, tools: [treeTool('cut')], now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR });
  tc.after(cleanUp(dir, () => calm(t, dir), () => reap(dir, [outOf(data, 'cut')])));
  t.look();
  await treeUp(data, 'cut');
  const tree = treeOf(data, 'cut');
  await t.stop();
  assert.equal(running(tree.tool), false, 'its first process had ended before the run was noted');
  const s = stateOf(data).tools.cut;
  assert.equal(s.running, false);
  assert.match(s.error, /helper stopped, so the run was stopped too/);
  await until(() => stillUp(tree).length === 0, 10000, 'everything it started was stopped too');
});

test('a tool that ends by itself is noted at once, by its own exit code; what it leaves running is not tracked (the known gap)', async (tc) => {
  const { dir, hub, data } = farm();
  const t = timedTools({ root: hub, dataRoot: data, tools: [treeTool('leaves', 'exit')], now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR });
  tc.after(cleanUp(dir, () => calm(t, dir), () => reap(dir, [outOf(data, 'leaves')])));
  t.look();
  await until(() => stateOf(data).tools.leaves?.finished, TREE_MS, 'it ends once everything it starts is up');
  const tree = treeOf(data, 'leaves');
  assert.ok(tree, 'everything was up before the tool ended');
  const s = stateOf(data).tools.leaves;
  assert.deepEqual([s.running, s.ok, s.code], [false, true, 0], 'it ended well by itself');
  assert.equal(t.status().running, null, 'the next tool may start');
  assert.ok(running(tree.far), 'a program it started outside Node\'s own job keeps running: Kernel Grove\'s leftover watch shows it, and its Stop button stops it');
});

test('a run whose first process will not end stays running and is stopped again, one request at a time: none while one is out, none once it has ended', async (tc) => {
  const { dir, hub, data } = farm();
  const said = [];
  const limit = limitByHand();
  // taskkill stands in: each request waits until the test answers it, and ends nothing. Node's own stop of the root is
  // counted, and does nothing, so the tool keeps going until the test ends it, through the handle the test keeps.
  const asks = [];
  const stopImpl = () => new Promise((r) => asks.push(r));
  let kills = 0;
  const ends = [];
  const spawnImpl = (...a) => { const c = spawn(...a); ends.push(c.kill.bind(c)); c.kill = () => { kills++; return false; }; return c; };
  const t = timedTools({ root: hub, dataRoot: data, tools: [standIn('stuck', { sleep: 120000 }), standIn('next')], now: () => MONDAY, tokenOf: () => null,
    after: limit.after, firstMs: HOUR, everyMs: HOUR, log: (l) => said.push(l), stopImpl, spawnImpl, stopWaitMs: 200 });
  tc.after(cleanUp(dir, () => { for (const answer of asks) answer(false); for (const end of ends) end('SIGKILL'); }, () => calm(t, dir),
    () => reap(dir, [outOf(data, 'stuck'), outOf(data, 'next')])));
  t.look();
  await until(() => existsSync(join(outOf(data, 'stuck'), 'made.txt')));
  limit.fire();
  assert.equal(asks.length, 1, 'the time limit asked taskkill to stop it');
  await wait(1000);
  assert.deepEqual([asks.length, kills], [1, 0], 'while that request is out, no other is sent, and Node does not stop the root by itself');
  asks[0](false); // taskkill answers: it did not work
  await until(() => asks.length === 2, 30000, 'once it was answered, and the root went on, it was asked again');
  assert.equal(kills, 1, 'in between, Node stopped the root itself, through the handle it holds');
  assert.equal(said.filter((l) => l.startsWith('stuck: it has not ended since it was stopped')).length, 1, `said once: ${said.join(' | ')}`);
  assert.equal(stateOf(data).tools.stuck.running, true, 'still running while its first process has not ended');
  await t.look();
  assert.equal(t.status().running, 'stuck', 'the next tool waits');
  assert.equal(stateOf(data).tools.next, undefined);
  ends[0]('SIGKILL'); // now it has ended, while the second request is out
  await until(() => stateOf(data).tools.stuck.running === false, 30000, 'noted as over once STOP_WAIT_MS has passed with no answer');
  asks[1](true); // answered only after the root has ended, and after it was noted
  await wait(600);
  assert.deepEqual([asks.length, kills], [2, 1], 'nothing more is sent once the root has ended');
  // Node's own stop did not reach the root, and taskkill never said it stopped everything (ChatGPT's round 2, Should fix 5).
  assert.match(stateOf(data).tools.stuck.error, /^it was still going after \d+ minutes, so it was stopped; taskkill did not say it stopped everything, so programs it started may still be running$/);
  await t.look();
  assert.equal(t.status().running, 'next', 'and the next tool may start');
  await until(() => stateOf(data).tools.next?.finished);
});

test('the tests\' own cleanup stops no process: once the lifeline is gone their processes end by themselves, noted or not; one that goes on fails the test only while it is still the test\'s own', async (tc) => {
  const { dir, hub } = farm();
  const out = join(dir, 'out');
  mkdirSync(out, { recursive: true });
  const start = (args) => { const from = Date.now(); const c = spawn(process.execPath, args, { stdio: 'ignore' }); return { c, from, to: Date.now() }; };
  const plain = ['-e', 'setTimeout(() => {}, 120000)'];
  // Two that watch the lifeline: one noted, one stopped before its note was written; and two that do not watch it: one
  // noted as it started, one whose noted number went to it from a program started an hour before.
  const [ours, unnoted, other, stranger] = [start([join(hub, 'sleeper.cjs')]), start([join(hub, 'sleeper.cjs')]), start(plain), start(plain)];
  // Only through the handles the test keeps, never by a number; and it waits until they have ended.
  tc.after(cleanUp(dir, () => Promise.all([ours, unnoted, other, stranger].map(({ c }) => { c.kill('SIGKILL'); return ended(c); }))));
  const note = (name, p, ago = 0) => writeFileSync(join(out, `own-${name}.json`), JSON.stringify({ name, pid: p.c.pid, from: p.from - ago, to: p.to - ago }));
  note('ours', ours);
  note('other', other);
  note('stranger', stranger, HOUR);
  await assert.rejects(reap(dir, [out], 3000), (e) => /still running: other \(process \d+(; cannot tell [^)]*)?\)(\n|$)/.test(e.message) && !/stranger|ours/.test(e.message),
    'the test\'s own that goes on fails it; the stranger does not');
  // How a start time is told apart: Windows gives it to the millisecond, ps as a span, which may reach across the edge of
  // the time the process was started in; then it cannot be told apart, and counts as the test's own (ChatGPT's review of
  // hub #618, round 3, Should fix 5).
  const p = { from: 10000, to: 10050 };
  assert.deepEqual([{ created: 10020 }, { created: 30000 }, { created: 10400, earliest: 9500 }, { created: 11400, earliest: 9900 }, { created: 9500, earliest: 8000 },
    { created: 30000, earliest: 28000 }].map((info) => startedInWindow(info, p)), ['yes', false, 'yes', 'cannot tell', 'cannot tell', false]);
  await Promise.all([ended(ours.c), ended(unnoted.c)]);
  assert.deepEqual([ours.c.exitCode, unnoted.c.exitCode], [0, 0], 'the two that watch the lifeline ended by themselves, the unnoted one too');
  assert.deepEqual([running(other.c.pid), running(stranger.c.pid)], [true, true], 'and nothing was stopped by its number');
});

test('stopping a root: Windows\' own taskkill on the root and the processes below it; it settles when taskkill fails or runs out of time', async () => {
  const calls = [];
  // taskkill stands in, and answers as Node's execFile does: with an error when it fails or is stopped at its limit.
  const taskkill = (err) => (file, args, opts, cb) => { calls.push({ file, args, opts }); setImmediate(() => cb(err, '', '')); };
  assert.equal(await stopTool(1234, { platform: 'win32', execFileImpl: taskkill(null) }), true, 'taskkill said it worked');
  assert.match(calls[0].file.replace(/\\/g, '/'), /\/System32\/taskkill\.exe$/i, 'from System32, not from the path');
  assert.deepEqual(calls[0].args, ['/pid', '1234', '/t', '/f']);
  assert.deepEqual([calls[0].opts.timeout, calls[0].opts.windowsHide], [STOP_WAIT_MS, true], 'it may take STOP_WAIT_MS at most');
  assert.equal(await stopTool(1234, { platform: 'win32', execFileImpl: taskkill(Object.assign(new Error('Command failed: taskkill'), { code: 128 })) }), false);
  assert.equal(await stopTool(1234, { platform: 'win32', execFileImpl: taskkill(Object.assign(new Error('Command failed: taskkill'), { killed: true, signal: 'SIGTERM' })) }), false);
  assert.equal(await stopTool(1234, { platform: 'win32', execFileImpl: () => { throw new Error('spawn EPERM'); } }), false);
  assert.equal(calls.length, 3, 'a failure, a time out, and a taskkill that could not start: each settled, as not worked');
  assert.equal(await stopTool(0, { platform: 'win32', execFileImpl: taskkill(null) }), false);
  assert.equal(calls.length, 3, 'no root: nothing is run');
  assert.equal(await stopTool(2147483644, { platform: 'linux' }), false, 'elsewhere: no such process group');
});

test('a stop that settles while the first process goes on: Node stops it itself, and the run stays running until it has ended', async (tc) => {
  const { dir, hub, data } = farm();
  const limit = limitByHand();
  // taskkill stands in, finishes, and ends nothing. Node's own stop of the root is counted, and does nothing until the
  // test lets it.
  let stops = 0, kills = 0, letKill = false;
  const stopImpl = async () => { stops++; };
  const spawnImpl = (...a) => { const c = spawn(...a); const kill = c.kill.bind(c); c.kill = (sig) => { kills++; return letKill ? kill(sig) : false; }; return c; };
  const t = timedTools({ root: hub, dataRoot: data, tools: [standIn('tough', { sleep: 120000 }), standIn('next')], now: () => MONDAY, tokenOf: () => null,
    after: limit.after, firstMs: HOUR, everyMs: HOUR, stopImpl, spawnImpl, stopWaitMs: 200 });
  tc.after(cleanUp(dir, () => { letKill = true; return calm(t, dir); }, () => reap(dir, [outOf(data, 'tough'), outOf(data, 'next')])));
  t.look();
  const pid = stateOf(data).tools.tough.pid;
  await until(() => existsSync(join(outOf(data, 'tough'), 'made.txt')));
  limit.fire();
  await until(() => kills >= 2, 30000, 'after each stop, Node stopped the root itself');
  assert.ok(stops >= 2, 'and the stop was sent again');
  assert.ok(running(pid), 'the root goes on');
  assert.equal(stateOf(data).tools.tough.running, true, 'so the run stays running');
  await t.look();
  assert.equal(t.status().running, 'tough', 'and the next tool waits');
  letKill = true;
  await until(() => stateOf(data).tools.tough.running === false, 30000, 'once Node\'s own stop works, the root ends and the run is over');
  assert.equal(running(pid), false);
  assert.match(stateOf(data).tools.tough.error, /^it was still going after \d+ minutes, so it was stopped; taskkill did not say it stopped everything, so Node stopped its first process itself, and programs it started may still be running$/,
    'Node\'s own stop reached the root, and taskkill never said it worked: the note says both');
  await t.look();
  assert.equal(t.status().running, 'next', 'and the next tool may start');
  await until(() => stateOf(data).tools.next?.finished);
});

test('a stopped run\'s note says only what is known: whether taskkill said it stopped everything (waiting for its answer when the root ends first), and whether Node\'s own stop reached the root', async (tc) => {
  const { dir, hub } = farm();
  // A first process that is only an object: it ends when the test says, and Node's own stop reaches it or not. taskkill
  // stands in too, and answers when the test says (ChatGPT's review of hub #618, round 2, Should fix 5).
  const asks = [], kids = [];
  tc.after(cleanUp(dir, () => { for (const kid of kids) kid.emit('exit', null, 'SIGKILL'); for (const answer of asks) answer(false); }));
  const HALT = /^it was still going after \d+ minutes, so it was stopped/;
  const UNSURE = '; taskkill did not say it stopped everything, so programs it started may still be running';
  const ALONE = '; taskkill did not say it stopped everything, so Node stopped its first process itself, and programs it started may still be running';
  // Each case: taskkill's answer (none: it never answers), whether the root ends before it, whether Node's stop reaches
  // the root, and what the note adds.
  const cases = [
    ['confirmed', { answer: true }, ''],
    ['waited', { answer: true, endsFirst: true }, ''],
    ['failed', { answer: false, endsFirst: true }, UNSURE],
    ['silent', { endsFirst: true }, UNSURE],
    ['node', { answer: false, reaches: true }, ALONE],
    ['neither', { answer: false }, UNSURE],
  ];
  for (const [id, { answer, endsFirst = false, reaches = false }, adds] of cases) {
    const data = join(dir, id);
    const kid = Object.assign(new EventEmitter(), { pid: 4242, kill: () => reaches });
    kids.push(kid);
    const limit = limitByHand();
    const t = timedTools({ root: hub, dataRoot: data, tools: [standIn(id)], now: () => MONDAY, tokenOf: () => null, after: limit.after, firstMs: HOUR, everyMs: HOUR,
      spawnImpl: () => kid, stopImpl: () => new Promise((r) => asks.push(r)), stopWaitMs: 200 });
    await t.look();
    assert.equal(stateOf(data).tools[id].pid, 4242, `${id}: started`);
    const n = asks.length;
    limit.fire();
    assert.equal(asks.length, n + 1, `${id}: taskkill was asked`);
    if (endsFirst) kid.emit('exit', null, 'SIGKILL');
    if (answer !== undefined) asks[n](answer);
    await new Promise((r) => setImmediate(r)); // its answer is taken
    if (!endsFirst) kid.emit('exit', null, 'SIGKILL');
    await until(() => stateOf(data).tools[id]?.running === false, 5000, `${id}: noted as over`);
    const { error } = stateOf(data).tools[id];
    assert.match(error, HALT, id);
    assert.equal(error.replace(HALT, ''), adds, `${id}: ${error}`);
    assert.equal(asks.length, n + 1, `${id}: no other request was sent`);
    await t.stop();
  }
});

test('a run that cannot start fails, says why, and is tried again an hour later', async () => {
  const { dir, hub, data } = farm();
  const t = timedTools({ root: hub, dataRoot: data, node: join(dir, 'no-such-node.exe'), tools: [standIn('nostart')], now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR });
  try {
    t.look();
    await until(() => stateOf(data).tools.nostart?.finished);
    const s = stateOf(data).tools.nostart;
    assert.deepEqual([s.running, s.ok, s.tries, s.pid], [false, false, 1, undefined]);
    assert.match(s.error, /^it could not start: .*ENOENT/);
    assert.ok(s.next, 'tried again in an hour');
    assert.match(readFileSync(join(data, 'farm', 'nostart', 'nostart-digest.md'), 'utf8'), /did not finish/);
    assert.equal(t.status().running, null);
  } finally { await calm(t, dir); rmSync(dir, { recursive: true, force: true }); }
});

test('a run\'s record is saved before its tool starts, marked as starting until its number is noted; a helper that stopped in between leaves a record let go on Windows only', async () => {
  const { dir, hub, data } = farm();
  let before = null;
  // The record on disk at the moment the tool is started.
  const spawnImpl = (...a) => { before = stateOf(data).tools.one; return spawn(...a); };
  const t = timedTools({ root: hub, dataRoot: data, tools: [standIn('one')], now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR, spawnImpl });
  try {
    t.look();
    assert.deepEqual([before.running, before.launching, 'pid' in before], [true, true, false], `saved before it started, with a key of its own: ${JSON.stringify(before)}`);
    const noted = stateOf(data).tools.one;
    assert.ok(noted.pid > 0 && !('launching' in noted), 'once it has started, its number takes that key\'s place');
    await until(() => stateOf(data).tools.one?.finished);
    assert.ok(!('launching' in stateOf(data).tools.one));
    // A helper that stopped between those two saves left `before`. The next helper (busy, so it starts nothing here):
    for (const [platform, letGo] of [['win32', true], ['linux', false]]) {
      const at = join(dir, platform);
      leftBehind(at, { one: before });
      const u = timedTools({ root: hub, dataRoot: at, tools: [standIn('one')], now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR, platform, busy: () => true });
      await u.look();
      const s = stateOf(at).tools.one;
      assert.equal(s.running, !letGo, `${platform}: ${JSON.stringify(s)}`);
      if (letGo) assert.match(s.error, /while starting the run, before it noted its process number/, 'on Windows its tool ended with its helper');
      else assert.match(readFileSync(join(at, 'farm', 'one', 'one-digest.md'), 'utf8'), /waiting on the last run[\s\S]*names no process to check/, 'elsewhere it may still run');
      await u.stop();
    }
  } finally { await calm(t, dir); rmSync(dir, { recursive: true, force: true }); }
});

test('a state that cannot be read holds every timed tool, and only a missing one starts a new schedule; nothing starts unless its record is saved, and a run whose number cannot be noted in that record is stopped', async () => {
  const { dir, hub, data } = farm();
  const said = [];
  const file = join(data, ...TIMED_STATE);
  // The state can still be read, but no longer saved: its new copy's name is taken by a folder.
  const jam = () => mkdirSync(`${file}.tmp`, { recursive: true });
  const unjam = () => rmSync(`${file}.tmp`, { recursive: true, force: true });
  const kids = [];
  let onSpawn = () => {};
  const spawnImpl = (...a) => { const c = spawn(...a); kids.push(c); onSpawn(); return c; };
  const t = timedTools({ root: hub, dataRoot: data, tools: [standIn('slow', { sleep: 120000 }), standIn('one'), standIn('cleared', { sleep: 120000 })], now: () => MONDAY,
    tokenOf: () => null, firstMs: HOUR, everyMs: HOUR, log: (l) => said.push(l), spawnImpl, stopWaitMs: 200 });
  try {
    mkdirSync(dirname(file), { recursive: true });
    for (const text of ['{"schema": "astras-pet-os-timed-tools-v1", "tools": {', JSON.stringify({ schema: 'something-else', tools: {} }), JSON.stringify({ schema: TIMED_SCHEMA, tools: [] })]) {
      writeFileSync(file, text);
      await t.look();
      await t.look();
      assert.equal(t.status().running, null, `held: ${text}`);
      assert.equal(readFileSync(file, 'utf8'), text, 'and the file is left as it was');
    }
    const holds = said.filter((l) => l.startsWith('timed tools hold'));
    assert.equal(holds.length, 2, `each trouble is said once: ${holds.join(' | ')}`);
    assert.match(holds[0], /could not be read: .*JSON/);
    assert.match(holds[1], /is not the timed tools' state/);
    // No file: a new schedule. But a run whose record cannot be saved does not start.
    rmSync(file);
    jam();
    await t.look();
    assert.equal(t.status().running, null, 'its record could not be saved, so nothing started');
    assert.ok(said.includes('slow: not started, since its record could not be saved'), said.join(' | '));
    assert.equal(kids.length, 0, 'the tool was not started');
    // Its record is saved, then its number cannot be: it is stopped.
    unjam();
    onSpawn = jam;
    await t.look();
    assert.equal(kids.length, 1);
    assert.ok(said.includes('slow: its process number could not be saved, so it is stopped'), said.join(' | '));
    await until(() => t.status().running === null, 30000, 'stopped, and over once its first process has ended');
    assert.ok(kids[0].exitCode !== null || kids[0].signalCode !== null, 'its first process has ended');
    // Its end cannot be saved yet: nothing starts, and the record still says it is starting.
    await t.look();
    assert.equal(t.status().running, null, 'nothing starts while its end is not saved');
    assert.equal(stateOf(data).tools.slow.launching, true);
    unjam();
    onSpawn = () => {};
    await t.look();
    const s = stateOf(data).tools.slow;
    assert.deepEqual([s.running, s.ok, 'launching' in s], [false, false, false]);
    assert.match(s.error, /^its process number could not be saved, so it was stopped/);
    assert.equal(t.status().running, 'one', 'once its end is saved, the next tool starts');
    await until(() => stateOf(data).tools.one?.finished);
    // Its record is gone while it starts (here the whole state file is): its number is noted in no other record, and it
    // is stopped; its end is saved whole, never a record that has a number and does not say it is running (ChatGPT's
    // review of hub #618, round 2, Must fix 1).
    onSpawn = () => rmSync(file, { force: true });
    await t.look();
    assert.equal(kids.length, 3);
    assert.ok(said.includes('cleared: its record was changed or removed while it was starting, so it is stopped'), said.join(' | '));
    await until(() => t.status().running === null, 30000, 'stopped, and over once its first process has ended');
    const c = stateOf(data).tools.cleared;
    assert.deepEqual([c.running, c.ok, c.slot, c.tries, c.started, 'launching' in c, 'pid' in c], [false, false, '2026-12-05T15:00:00.000Z', 1, new Date(MONDAY).toISOString(), false, false],
      `its end, whole: ${JSON.stringify(c)}`);
    assert.match(c.error, /^its record was changed or removed while it was starting, so it was stopped/);
  } finally {
    unjam();
    // Its runs end by themselves (calm); one that did not is stopped only through the handle the test keeps.
    try { await calm(t, dir); } finally {
      for (const c of kids) { if (c.exitCode === null && c.signalCode === null) { c.kill('SIGKILL'); await ended(c); } }
      rmSync(dir, { recursive: true, force: true });
    }
  }
});

test('a run whose record another run\'s replaces while it starts is stopped, and saves neither its end nor its digest over that run\'s, which goes on holding the timed tools', async () => {
  const { dir, hub, data } = farm();
  const said = [];
  const file = join(data, ...TIMED_STATE);
  const digest = join(data, 'farm', 'taken', 'taken-digest.md');
  // Another run of the same tool, still going by the process check, whose record takes this run's place while this run
  // starts (ChatGPT's review of hub #618, round 3, Must fix 1).
  const script = join(hub, 'stand-in.mjs');
  const spawned = Date.parse(LEFT.started);
  const other = { ...LEFT, pid: 4243, spawned, script };
  const infoImpl = async (pid) => (pid === other.pid ? { cmd: `node ${script}`, created: spawned + 400 } : null);
  const kids = [];
  const spawnImpl = (...a) => {
    const c = spawn(...a);
    kids.push(c);
    const s = JSON.parse(readFileSync(file, 'utf8'));
    writeFileSync(file, JSON.stringify({ ...s, tools: { ...s.tools, taken: other } }));
    return c;
  };
  const t = timedTools({ root: hub, dataRoot: data, tools: [standIn('taken', { sleep: 120000 }), standIn('next')], now: () => MONDAY, tokenOf: () => null,
    firstMs: HOUR, everyMs: HOUR, log: (l) => said.push(l), spawnImpl, infoImpl, stopWaitMs: 200 });
  try {
    await t.look();
    assert.equal(kids.length, 1);
    assert.ok(said.includes('taken: its record was changed or removed while it was starting, so it is stopped'), said.join(' | '));
    await until(() => t.status().running === null, 30000, 'stopped, and over once its first process has ended');
    assert.ok(kids[0].exitCode !== null || kids[0].signalCode !== null, 'its first process has ended');
    assert.ok(said.includes("taken: its record is another run's now: that record stays as it is, and neither this run's end nor its digest is saved"), said.join(' | '));
    assert.deepEqual(stateOf(data).tools.taken, other, 'the other run\'s record stays as it was');
    assert.ok(!existsSync(digest), 'and this run\'s digest was not written in its place');
    // The other run goes on: it holds the timed tools, the next tool too, and a full Run, as any run that may still be
    // going does.
    await t.look();
    await t.look();
    assert.deepEqual([kids.length, t.status().running], [1, null], 'nothing starts while the other run goes on');
    assert.equal(said.filter((l) => l.startsWith('taken: a run the last helper left is still going (process 4243)')).length, 1, said.join(' | '));
    assert.match(readFileSync(digest, 'utf8'), /waiting on the last run[\s\S]*\(process 4243\) is still running/, 'and its digest says it waits on that run');
    assert.equal(t.working(), 'a run of Stand-in taken that the last helper left is still going', 'and a full Run waits for it too');
  } finally {
    // This run ended by itself (calm); had it not, it would be stopped only through the handle the test keeps.
    try { await calm(t, dir); } finally {
      for (const c of kids) { if (c.exitCode === null && c.signalCode === null) { c.kill('SIGKILL'); await ended(c); } }
      rmSync(dir, { recursive: true, force: true });
    }
  }
});

test('a run that ends while the state cannot be read keeps its end and its digest until it can, then saves both only over its own record; a full Run waits for another run\'s record in its place, even before the next look', async () => {
  const { dir, hub, data } = farm();
  const said = [];
  const file = join(data, ...TIMED_STATE);
  const digest = (id) => join(data, 'farm', id, `${id}-digest.md`);
  const script = join(hub, 'stand-in.mjs');
  const spawned = Date.parse(LEFT.started);
  const other = { ...LEFT, pid: 4243, spawned, script };
  const infoImpl = async (pid) => (pid === other.pid ? { cmd: `node ${script}`, created: spawned + 400 } : null);
  // From the moment each tool starts, the state cannot be read: its number cannot be noted, so it is stopped, and it ends
  // while the state still cannot be read. `kept` is the state as it was.
  const kids = [];
  let kept = null;
  const spawnImpl = (...a) => { const c = spawn(...a); kids.push(c); kept = readFileSync(file, 'utf8'); writeFileSync(file, '{ not json'); return c; };
  const t = timedTools({ root: hub, dataRoot: data, tools: [standIn('back', { sleep: 120000 }), standIn('lost', { sleep: 120000 }), standIn('next')], now: () => MONDAY,
    tokenOf: () => null, firstMs: HOUR, everyMs: HOUR, log: (l) => said.push(l), spawnImpl, infoImpl, stopWaitMs: 200 });
  try {
    await t.look();
    assert.ok(said.includes('back: its process number could not be saved, so it is stopped'), said.join(' | '));
    await until(() => t.status().running === null, 30000, 'stopped, and over once its first process has ended');
    assert.ok(!existsSync(digest('back')), 'whose record is there cannot be told yet, so its digest waits with its end (ChatGPT\'s round 3, Must fix 1)');
    await t.look();
    assert.deepEqual([kids.length, t.status().running], [1, null], 'and nothing starts');
    // The state is back, with this run's own record: the run has ended, and only its end waits to be saved, so a full
    // Run may start. At the next look its end is saved and its digest written, then the next tool starts.
    writeFileSync(file, kept);
    assert.equal(t.working(), null, 'its own record: it has ended');
    await t.look();
    assert.match(readFileSync(digest('back'), 'utf8'), /did not finish[\s\S]*its process number could not be saved/, 'written once its end was saved over its own record');
    assert.equal(kids.length, 2, 'the next tool started');
    const b = JSON.parse(kept).tools.back;
    assert.deepEqual([b.running, b.ok, b.unwritten, b.digestOwed], [false, false, null, null], `its end, saved before the next tool started: ${JSON.stringify(b)}`);
    // That one ends while the state cannot be read too, and meanwhile another run's record takes its place, one still
    // going: once the state can be read, neither this run's end nor its digest is saved over that run's.
    await until(() => t.status().running === null, 30000, 'stopped, and over once its first process has ended');
    assert.ok(!existsSync(digest('lost')), 'its digest waits with its end');
    const s = JSON.parse(kept);
    writeFileSync(file, JSON.stringify({ ...s, tools: { ...s.tools, lost: other } }));
    // Before any look, a full Run waits for that run: its record is not the one whose end waits to be saved (ChatGPT's
    // review of hub #618, round 4, Must fix 2).
    assert.equal(t.working(), "The Farm's timed tools have not yet checked whether a run of Stand-in lost that the last helper left is still going");
    await t.look();
    await t.look();
    assert.equal(t.working(), 'a run of Stand-in lost that the last helper left is still going');
    assert.ok(said.includes("lost: its record is another run's now: that record stays as it is, and neither this run's end nor its digest is saved"), said.join(' | '));
    assert.deepEqual(stateOf(data).tools.lost, other, 'the other run\'s record stays as it was');
    const note = readFileSync(digest('lost'), 'utf8');
    assert.doesNotMatch(note, /its process number could not be saved/, 'this run\'s digest was never written');
    assert.match(note, /waiting on the last run[\s\S]*\(process 4243\) is still running/, 'its digest says it waits on the other run');
    assert.deepEqual([kids.length, t.status().running], [2, null], 'which holds the timed tools');
  } finally {
    try { await calm(t, dir); } finally {
      for (const c of kids) { if (c.exitCode === null && c.signalCode === null) { c.kill('SIGKILL'); await ended(c); } }
      rmSync(dir, { recursive: true, force: true });
    }
  }
});

test('a look that finds a run\'s record replaced while it checks that run starts nothing more; nor does one in which another tool\'s run was noted meanwhile', async () => {
  const { dir, hub, data } = farm();
  const said = [];
  const file = join(data, ...TIMED_STATE);
  const digest = (id) => join(data, 'farm', id, `${id}-digest.md`);
  const script = join(hub, 'stand-in.mjs');
  const spawned = Date.parse(LEFT.started);
  // A run the last helper left (a), whose first process has ended; another run of the same tool (b), still going, whose
  // record takes a's place just as a is let go, after a's record was read again (ChatGPT's review of hub #618, round 4,
  // Must fix 1); and later a run of another tool (c), still going, noted while b's process is looked up.
  const a = { ...LEFT, pid: 4242, spawned, script };
  const b = { ...LEFT, started: '2026-12-07T09:35:00.000Z', pid: 4243, spawned: spawned + 5 * 60000, script };
  const c = { ...LEFT, started: '2026-12-07T09:38:00.000Z', pid: 4244, spawned: spawned + 8 * 60000, script };
  leftBehind(data, { gone: a });
  const put = (id, js) => { const s = JSON.parse(readFileSync(file, 'utf8')); writeFileSync(file, JSON.stringify({ ...s, tools: { ...s.tools, [id]: js } })); };
  const live = new Set([b.pid]);
  const during = new Map();
  const infoImpl = async (pid) => {
    const then = during.get(pid);
    during.delete(pid);
    if (then) then();
    const js = [b, c].find((r) => r.pid === pid);
    return js && live.has(pid) ? { cmd: `node ${script}`, created: js.spawned + 400 } : null;
  };
  let swapped = false;
  const log = (l) => { said.push(l); if (!swapped && l === 'gone: the helper stopped before the run finished') { swapped = true; put('gone', b); } };
  const t = timedTools({ root: hub, dataRoot: data, tools: [standIn('gone'), standIn('also'), standIn('next')], now: () => MONDAY, tokenOf: () => null,
    firstMs: HOUR, everyMs: HOUR, log, infoImpl });
  try {
    await t.look();
    assert.ok(said.includes("gone: its record is another run's now: that record stays as it is, and neither this run's end nor its digest is saved"), said.join(' | '));
    assert.deepEqual([t.kids.length, t.status().running], [0, null], 'nothing starts in the look that found the other run\'s record');
    assert.deepEqual(stateOf(data).tools, { gone: b }, 'whose record stays as it was, and no other run was noted');
    assert.ok(!existsSync(digest('gone')), 'nor was a digest written over that run\'s');
    assert.equal(t.working(), "The Farm's timed tools have not yet checked whether a run of Stand-in gone that the last helper left is still going", 'a full Run waits for it too');
    // At the next look that run is checked: still going.
    await t.look();
    assert.deepEqual([t.kids.length, t.status().running], [0, null]);
    assert.match(readFileSync(digest('gone'), 'utf8'), /waiting on the last run[\s\S]*\(process 4243\) is still running/);
    // It ends, and while its process is looked up a run of another tool is noted, still going: the first is let go over
    // its own record, and the other holds the timed tools in that same look.
    live.delete(b.pid);
    live.add(c.pid);
    during.set(b.pid, () => put('also', c));
    await t.look();
    assert.deepEqual([stateOf(data).tools.gone.running, stateOf(data).tools.gone.started], [false, b.started], 'over, saved over its own record');
    assert.deepEqual([t.kids.length, t.status().running], [0, null], 'and nothing starts while the other run may be going');
    assert.deepEqual(stateOf(data).tools.also, c);
    // Once that one has ended too, the next due tool starts.
    live.delete(c.pid);
    await t.look();
    assert.equal(stateOf(data).tools.also.running, false);
    assert.equal(t.status().running, 'next', 'then the next due tool starts');
    await until(() => stateOf(data).tools.next?.finished);
  } finally { await calm(t, dir); rmSync(dir, { recursive: true, force: true }); }
});

test('a record that changes while a look checks a last run\'s process stays as it is, with its digest, and is checked at the next look', async () => {
  const { dir, hub, data } = farm();
  const said = [];
  const file = join(data, ...TIMED_STATE);
  const digest = (id) => join(data, 'farm', id, `${id}-digest.md`);
  const script = join(hub, 'stand-in.mjs');
  const spawned = Date.parse(LEFT.started);
  // Four runs the last helper left: one still going, one whose first process has ended, one whose record names no
  // process, which Windows lets go without looking one up, and one more that has ended.
  const going = { ...LEFT, pid: 4242, spawned, script }, gone = { ...going, pid: 4243 };
  leftBehind(data, { going, gone, old: LEFT, cleared: { ...going, pid: 4245 } });
  const kept = readFileSync(file, 'utf8');
  // What every record says by the time the first is looked up (found with ChatGPT's review of hub #618, round 5): a run
  // is over, and its digest is in place. For the first that is another run, and for the next two their own. The fourth's
  // record is removed.
  const over = (js) => ({ ...js, running: false, finished: '2026-12-07T09:41:00.000Z', code: 0, ok: true, summary: 'made' });
  const another = { ...going, started: '2026-12-07T09:35:00.000Z', spawned: Date.parse('2026-12-07T09:35:00.000Z'), pid: 4244 };
  const since = { going: over(another), gone: over(gone), old: over(LEFT), cleared: undefined };
  const ids = Object.keys(since);
  const theirs = '# a digest written meanwhile\n';
  let meanwhile = () => {
    writeFileSync(file, JSON.stringify({ schema: TIMED_SCHEMA, tools: since }));
    for (const id of ids) { mkdirSync(dirname(digest(id)), { recursive: true }); writeFileSync(digest(id), theirs); }
  };
  const infoImpl = async (pid) => {
    const js = [going, another].find((r) => r.pid === pid);
    if (!js) return null;
    meanwhile();
    return { cmd: `node ${script}`, created: js.spawned + 400 };
  };
  const t = timedTools({ root: hub, dataRoot: data, tools: ['next', ...ids].map((id) => standIn(id)), now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR,
    log: (l) => said.push(l), infoImpl });
  try {
    await t.look();
    for (const id of ids) {
      assert.deepEqual(stateOf(data).tools[id], since[id], `${id}: its record stays as it is now`);
      assert.equal(readFileSync(digest(id), 'utf8'), theirs, `${id}: and so does its digest`);
      assert.ok(said.includes(`${id}: its record changed or was removed while its run was checked: nothing is written for it in this look`), said.join(' | '));
    }
    assert.deepEqual([t.kids.length, t.status().running], [0, null], 'nothing starts in that look');
    await t.look();
    assert.equal(t.status().running, 'next', 'at the next look every run is over, so the next due tool starts');
    await until(() => stateOf(data).tools.next?.finished && t.status().running === null);
    // The same four again, but this time the state cannot be read by then: nothing is written for what it said before.
    writeFileSync(file, kept);
    for (const id of ids) rmSync(digest(id));
    meanwhile = () => writeFileSync(file, '{ not json');
    await t.look();
    assert.deepEqual(ids.filter((id) => existsSync(digest(id))), [], 'no digest is written');
    assert.deepEqual([t.kids.length, t.status().running], [1, null], 'and nothing starts');
    assert.match(said.at(-1), /^timed tools hold: their state \(.*\) could not be read: /, 'and the log says why');
    // One still going is noted. By the next lookup another run's record, of one still going too, is in its place: what
    // was noted of the first is not taken for the second.
    leftBehind(data, { going });
    meanwhile = () => {};
    await t.look();
    assert.match(readFileSync(digest('going'), 'utf8'), /\(process 4242\) is still running/);
    meanwhile = () => leftBehind(data, { going: another });
    await t.look();
    assert.match(t.working(), /not yet checked/, 'the second is not checked yet');
    await t.look();
    assert.match(readFileSync(digest('going'), 'utf8'), /\(process 4244\) is still running/);
  } finally { await calm(t, dir); rmSync(dir, { recursive: true, force: true }); }
});

test('what a look found and said of a run it waits on is not taken for another run whose record is there since: that run is checked, logged and noted as itself', async () => {
  const { dir, hub, data } = farm();
  const said = [];
  const file = join(data, ...TIMED_STATE);
  const digest = join(data, 'farm', 'x', 'x-digest.md');
  const script = join(hub, 'stand-in.mjs');
  // Four runs of one tool. A helper that stopped left each of them, still going. The first three started five minutes
  // apart; the last started when the third did, so that only their process numbers tell those two apart.
  const run = (n) => { const spawned = Date.parse(LEFT.started) + n * 5 * 60000; return { ...LEFT, started: new Date(spawned).toISOString(), pid: 4242 + n, spawned, script }; };
  const [a, b, c] = [0, 1, 2].map(run), d = { ...c, pid: 4245 };
  const put = (x) => leftBehind(data, { x });
  let answer = 'going', meanwhile = () => {};
  const infoImpl = async (pid) => {
    meanwhile();
    if (answer === 'denied') throw new Error('Access is denied.');
    return answer === 'gone' ? null : { cmd: `node ${script}`, created: [a, b, c, d].find((r) => r.pid === pid).spawned + 400 };
  };
  // A full Run is going, so nothing starts.
  const t = timedTools({ root: hub, dataRoot: data, tools: [standIn('x')], now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR, busy: () => true,
    log: (l) => said.push(l), infoImpl });
  const UNCHECKED = "The Farm's timed tools have not yet checked whether a run of Stand-in x that the last helper left is still going";
  const GOING = 'a run of Stand-in x that the last helper left is still going';
  const UNSURE = "The Farm's timed tools cannot tell whether a run of Stand-in x that the last helper left is still going";
  // What the digest's note says: when the run it waits on started, what is known of it, and its process number.
  const note = () => (/The last run started [^\n]*, (\d+:\d\d)\D[\s\S]*?(Its tool|cannot tell whether its tool) \(process (\d+)\)/.exec(readFileSync(digest, 'utf8')) || ['', 'no note']).slice(1).join(' · ');
  // A look in which the state can no longer be read once the run's process has been looked up.
  const cutOff = async () => { meanwhile = () => writeFileSync(file, '{ not json'); await t.look(); meanwhile = () => {}; };
  try {
    put(a);
    await t.look();
    assert.deepEqual([t.working(), note()], [GOING, '2:30 · Its tool · 4242']);
    // The same run's record, at the next looks too: what was found of it holds, and its note is not written again.
    writeFileSync(digest, 'its note\n');
    await t.look();
    await cutOff();
    put(a);
    assert.equal(t.working(), GOING, 'its own record is back: what was found of it still holds');
    await t.look();
    assert.equal(readFileSync(digest, 'utf8'), 'its note\n', 'and its note is written once, not at every look');
    // The state cannot be read just as a look checks that run, and comes back with another run's record (ChatGPT's
    // review of hub #618, round 6, Should fix 1); then one more takes that one's place, with no trouble at all.
    await cutOff();
    put(b);
    assert.equal(t.working(), UNCHECKED, 'that run has not been checked yet');
    await t.look();
    assert.deepEqual([t.working(), note()], [GOING, '2:35 · Its tool · 4243'], 'its note names its own start and process');
    put(c);
    assert.equal(t.working(), UNCHECKED);
    await t.look();
    assert.deepEqual([t.working(), note()], [GOING, '2:40 · Its tool · 4244']);
    // The same when the timed tools cannot tell, for the very same reason.
    answer = 'denied';
    await t.look();
    assert.deepEqual([t.working(), note()], [UNSURE, '2:40 · cannot tell whether its tool · 4244']);
    put(d);
    assert.equal(t.working(), UNCHECKED);
    await t.look();
    assert.deepEqual([t.working(), note()], [UNSURE, '2:40 · cannot tell whether its tool · 4245']);
    // Its record is no longer there, or no longer says that it goes on, and then an older copy of the state is put back:
    // the note is written again, since another digest may have taken its place meanwhile. That run's own helper saved its
    // end and its digest, before a look or just as one checked it; a look let it go; or its record was removed.
    const over = { ...d, running: false, finished: '2026-12-07T09:41:00.000Z', code: 0, ok: true };
    const made = () => { put(over); writeFileSync(digest, '# made\n'); };
    for (const [how, change, want] of [
      ['its end was saved', made, 'made'],
      ['its end was saved within a look', () => { meanwhile = () => { meanwhile = () => {}; made(); }; }, 'made'],
      ['a look let it go', () => { answer = 'gone'; }, 'did not finish'],
      ['its record was removed', () => { leftBehind(data, {}); writeFileSync(digest, '# made\n'); }, 'made'],
    ]) {
      change();
      await t.look();
      assert.ok(readFileSync(digest, 'utf8').includes(want), how);
      answer = 'denied';
      put(d);
      assert.equal(t.working(), UNCHECKED, how);
      await t.look();
      assert.deepEqual([t.working(), note()], [UNSURE, '2:40 · cannot tell whether its tool · 4245'], how);
    }
    const still = (r) => `x: a run the last helper left is still going (process ${r.pid}); nothing starts until it ends`;
    const unsure = 'x: cannot tell whether a run the last helper left is still going (Access is denied.); nothing starts until it can';
    const [changed, gone] = ['x: its record changed or was removed while its run was checked: nothing is written for it in this look', 'x: the helper stopped before the run finished'];
    assert.deepEqual(said.filter((l) => l.startsWith('x: ')), [still(a), still(b), still(c), unsure, unsure, unsure, changed, unsure, gone, unsure, unsure], 'the log says it once of each run, and once more of one that is back');
  } finally { await calm(t, dir); rmSync(dir, { recursive: true, force: true }); }
});

test('an end that a look could not save gives way to the one the run\'s own helper has saved since; a helper\'s own end replaces a look\'s', async () => {
  const { dir, hub, data } = farm();
  const said = [];
  const file = join(data, ...TIMED_STATE);
  const digest = (id) => join(data, 'farm', id, `${id}-digest.md`);
  const jam = () => mkdirSync(`${file}.tmp`), unjam = () => rmSync(`${file}.tmp`, { recursive: true, force: true });
  const over = (js) => ({ ...js, running: false, finished: '2026-12-07T09:41:00.000Z' });
  const left = { ...LEFT, pid: 4242, spawned: Date.parse(LEFT.started), script: join(hub, 'stand-in.mjs') };
  leftBehind(data, { left, cleared: { ...left, pid: 4243 } });
  let busy = true;
  const t = timedTools({ root: hub, dataRoot: data, tools: [standIn('left'), standIn('mine'), standIn('cleared')], now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR,
    busy: () => busy, log: (l) => said.push(l), infoImpl: async () => null });
  try {
    // A look finds that two runs the last helper left are over, but cannot save that. By the next look that helper has
    // saved the first one's end and written its digest (found with ChatGPT's review of hub #618, round 5), and the
    // second one's record has been removed.
    jam();
    await t.look();
    assert.deepEqual([stateOf(data).tools.left, existsSync(digest('left'))], [left, false], 'neither is saved yet');
    unjam();
    const own = { ...over(left), code: 0, ok: true, summary: 'made' };
    leftBehind(data, { left: own });
    mkdirSync(dirname(digest('left')), { recursive: true });
    writeFileSync(digest('left'), '# made\n');
    await t.look();
    assert.deepEqual(stateOf(data).tools.left, own, 'the end that helper saved stays');
    assert.equal(readFileSync(digest('left'), 'utf8'), '# made\n', 'and so does its digest');
    assert.ok(said.includes('left: its end has been saved since: that end stays as it is'), said.join(' | '));
    assert.equal(stateOf(data).tools.cleared.error, 'the helper stopped before the run finished', 'where no record is left, the look\'s end is saved');
    assert.ok(!said.some((l) => l.startsWith('cleared: its end has been saved since')), said.join(' | '));
    // The other way round: this helper cannot save the end of its own run, and by the next look another helper has
    // found that run over. This one knows how it ended, so its end is saved.
    busy = false;
    await t.look();
    assert.equal(t.status().running, 'mine', 'nothing is held back, so the next due tool starts');
    jam();
    await until(() => t.status().running === null);
    unjam();
    const { mine } = stateOf(data).tools;
    assert.equal(mine.running, true, 'its end is not saved yet');
    leftBehind(data, { ...stateOf(data).tools, mine: { ...over(mine), error: 'the helper stopped before the run finished' } });
    await t.look();
    const now = stateOf(data).tools.mine;
    assert.deepEqual([now.code, now.ok, now.error, now.summary], [0, true, null, 'made'], 'its own end replaces the other\'s');
    assert.match(readFileSync(digest('mine'), 'utf8'), /^# mine made it/, 'and its digest is written');
  } finally { unjam(); await calm(t, dir); rmSync(dir, { recursive: true, force: true }); }
});

test('an end that waits to be saved is saved over its own run\'s record only: not over one that differs from it by its process number alone, or by its start time alone', async () => {
  const { dir, hub, data } = farm();
  const said = [];
  const file = join(data, ...TIMED_STATE);
  const script = join(hub, 'stand-in.mjs');
  const left = { ...LEFT, pid: 4242, spawned: Date.parse(LEFT.started), script };
  // Another run that started at the same moment; and a later one that Windows gave the number of the one that ended.
  const others = { moment: { ...left, pid: 4243 }, number: { ...left, started: '2026-12-07T09:35:00.000Z', spawned: left.spawned + 5 * 60000 } };
  leftBehind(data, { moment: left, number: left });
  let going = false;
  const infoImpl = async (pid) => (going ? { cmd: `node ${script}`, created: (pid === 4243 ? others.moment : others.number).spawned + 400 } : null);
  // A full Run is going, so nothing starts.
  const t = timedTools({ root: hub, dataRoot: data, tools: [standIn('moment'), standIn('number')], now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR, busy: () => true,
    log: (l) => said.push(l), infoImpl });
  try {
    // Both runs are over, but the state cannot be saved, so their ends wait.
    mkdirSync(`${file}.tmp`);
    await t.look();
    assert.deepEqual([stateOf(data).tools, t.working()], [{ moment: left, number: left }, null]);
    // Once it can be, the other runs' records are there: they are not taken for the ones that ended.
    rmSync(`${file}.tmp`, { recursive: true });
    for (const id of ['moment', 'number']) {
      leftBehind(data, { [id]: others[id] });
      assert.match(t.working() ?? '', /not yet checked/, `${id}: another run's record`);
    }
    leftBehind(data, others);
    going = true;
    await t.look();
    assert.deepEqual(stateOf(data).tools, others, 'they stay as they are');
    for (const id of ['moment', 'number']) assert.ok(said.includes(`${id}: its record is another run's now: that record stays as it is, and neither this run's end nor its digest is saved`), said.join(' | '));
  } finally { await calm(t, dir); rmSync(dir, { recursive: true, force: true }); }
});

test('a run\'s digest is written only once its end is saved: it waits with an end that cannot be saved yet, and a run whose record is another run\'s by then writes none', async () => {
  const { dir, hub, data } = farm();
  const said = [];
  const file = join(data, ...TIMED_STATE);
  const digest = (id) => join(data, 'farm', id, `${id}-digest.md`);
  // The state can still be read, but no longer saved: its new copy's name is taken by a folder.
  const jam = () => mkdirSync(`${file}.tmp`, { recursive: true });
  const unjam = () => rmSync(`${file}.tmp`, { recursive: true, force: true });
  const script = join(hub, 'stand-in.mjs');
  const spawned = Date.parse(LEFT.started);
  const other = { ...LEFT, pid: 4243, spawned, script };
  const infoImpl = async (pid) => (pid === other.pid ? { cmd: `node ${script}`, created: spawned + 400 } : null);
  const put = (id, js) => { const s = JSON.parse(readFileSync(file, 'utf8')); writeFileSync(file, JSON.stringify({ ...s, tools: { ...s.tools, [id]: js } })); };
  // What happens as a stand-in's run finishes, just before its end is saved (ChatGPT's review of hub #618, round 4,
  // Should fix 3): the state can no longer be saved; or another run of the same tool, still going, has put its record
  // and its digest in place.
  const last = (tool, then) => ({ ...tool, finish: async (ctx) => { const r = await tool.finish(ctx); then(); return r; } });
  const theirs = "# the other run's digest\n";
  const t = timedTools({ root: hub, dataRoot: data, now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR, log: (l) => said.push(l), infoImpl,
    tools: [last(standIn('first'), jam), last(standIn('taken'), () => { put('taken', other); writeFileSync(digest('taken'), theirs); }), standIn('next')] });
  try {
    await t.look();
    await until(() => t.status().running === null, 30000, 'over');
    assert.ok(said.some((l) => l.startsWith('timed tools could not save their state')), said.join(' | '));
    assert.equal(stateOf(data).tools.first.running, true, 'its end is not saved yet');
    assert.ok(!existsSync(digest('first')), 'so its digest is not written either: it waits with its end');
    assert.equal(t.working(), null, 'the run has ended, so a full Run may start');
    await t.look();
    assert.deepEqual([t.kids.length, t.status().running], [1, null], 'nothing starts until its end is saved');
    // Its end is saved, then its digest written, then the record says so; then the next tool starts.
    unjam();
    await t.look();
    const f = stateOf(data).tools.first;
    assert.deepEqual([f.running, f.ok, f.unwritten, f.digestOwed], [false, true, null, null], JSON.stringify(f));
    assert.match(readFileSync(digest('first'), 'utf8'), /^# first made it/);
    assert.equal(t.kids.length, 2, 'the next tool started');
    // As that one finishes, another run's record and digest are in place: neither is written over.
    await until(() => t.status().running === null, 30000, 'over');
    assert.ok(said.includes("taken: its record is another run's now: that record stays as it is, and neither this run's end nor its digest is saved"), said.join(' | '));
    assert.deepEqual(stateOf(data).tools.taken, other, 'the other run\'s record stays as it was');
    assert.equal(readFileSync(digest('taken'), 'utf8'), theirs, 'and so does its digest');
    await t.look();
    assert.deepEqual([t.kids.length, t.status().running], [2, null], 'which holds the timed tools');
  } finally { unjam(); await calm(t, dir); rmSync(dir, { recursive: true, force: true }); }
});

// The record of a run that is over and still owes its digest; and the same record once that digest is written.
const owing = (id) => ({ ...LEFT, running: false, finished: '2026-12-07T09:36:00.000Z', code: 0, ok: true, pid: 4242, unwritten: 'not written yet', digestOwed: `# ${id}'s own digest\n` });
const paid = (js) => ({ ...js, unwritten: null, digestOwed: null });

test('a digest still owed is written from its record as it is just before: none for a run whose record was replaced, paid or removed since the look began', async () => {
  const { dir, hub, data } = farm();
  const file = join(data, ...TIMED_STATE);
  const digest = (id) => join(data, 'farm', id, `${id}-digest.md`);
  // Five runs that still owe their digests. The first digest cannot be written. As the log says so, in that same look,
  // another run's record and digest take the second's place, the third's digest is written and noted, and the fourth's
  // record is removed (ChatGPT's review of hub #618, round 5, on round 4's Should fix 3).
  const ids = ['first', 'replaced', 'paid', 'removed', 'same'];
  leftBehind(data, Object.fromEntries(ids.map((id) => [id, owing(id)])));
  for (const id of ids) mkdirSync(dirname(digest(id)), { recursive: true });
  mkdirSync(`${digest('first')}.tmp`);
  const other = paid({ ...owing('replaced'), started: '2026-12-07T09:35:00.000Z', pid: 4243 });
  const theirs = '# a digest written meanwhile\n';
  const log = (l) => {
    if (!l.startsWith('first: could not write its digest')) return;
    const { removed, ...rest } = stateOf(data).tools;
    writeFileSync(file, JSON.stringify({ schema: TIMED_SCHEMA, tools: { ...rest, replaced: other, paid: paid(rest.paid) } }));
    for (const id of ['replaced', 'paid']) writeFileSync(digest(id), theirs);
  };
  // A full Run is going, so nothing starts.
  const t = timedTools({ root: hub, dataRoot: data, tools: ids.map((id) => standIn(id)), now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR, busy: () => true, log });
  try {
    await t.look();
    assert.deepEqual(['replaced', 'paid'].map((id) => readFileSync(digest(id), 'utf8')), [theirs, theirs], 'a digest put there since is not written over');
    assert.ok(!existsSync(digest('removed')), 'nor is one written that no record owes any more');
    assert.equal(readFileSync(digest('same'), 'utf8'), owing('same').digestOwed, 'the one still owed is written');
    const { first, ...rest } = stateOf(data).tools;
    assert.deepEqual(rest, { replaced: other, paid: paid(owing('paid')), same: paid(owing('same')) }, 'and only its own record changes');
    assert.equal(first.digestOwed, owing('first').digestOwed, 'the first still waits');
    rmSync(`${digest('first')}.tmp`, { recursive: true });
    await t.look();
    assert.equal(readFileSync(digest('first'), 'utf8'), owing('first').digestOwed, 'and is written at the next look');
  } finally { await calm(t, dir); rmSync(dir, { recursive: true, force: true }); }
});

test('a record replaced just as its run\'s digest is written stays as it is, and the log says whether that digest was written', async () => {
  const { dir, hub, data } = farm();
  const said = [];
  const file = join(data, ...TIMED_STATE);
  const digest = (id) => join(data, 'farm', id, `${id}-digest.md`);
  // Neither digest can be written at first. Another run's record takes the first's place as the log says it could not
  // be written, with a digest of its own still owed, and the second's as the log says, at the next look, that it is
  // written now (ChatGPT's review of hub #618, round 5, Should fix 1).
  leftBehind(data, { lost: owing('lost'), late: owing('late') });
  for (const id of ['lost', 'late']) mkdirSync(`${digest(id)}.tmp`, { recursive: true });
  const other = { ...owing('other'), started: '2026-12-07T09:35:00.000Z', pid: 4243 };
  const theirs = { lost: other, late: paid(other) };
  const log = (l) => {
    said.push(l);
    const id = l.startsWith('lost: could not write its digest') ? 'lost' : l === 'late: its digest is written now' ? 'late' : null;
    if (id) writeFileSync(file, JSON.stringify({ schema: TIMED_SCHEMA, tools: { ...stateOf(data).tools, [id]: theirs[id] } }));
  };
  const t = timedTools({ root: hub, dataRoot: data, tools: [standIn('lost'), standIn('late')], now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR, busy: () => true, log });
  try {
    await t.look();
    assert.ok(said.includes('lost: its digest could not be written, and its record has changed or was removed since, so that digest is not tried again'), said.join(' | '));
    for (const id of ['lost', 'late']) rmSync(`${digest(id)}.tmp`, { recursive: true });
    await t.look();
    assert.ok(said.includes("late: its digest was written once its end was saved, but its record is another run's now: that record stays as it is"), said.join(' | '));
    assert.equal(readFileSync(digest('late'), 'utf8'), owing('late').digestOwed, 'that one was written');
    assert.equal(readFileSync(digest('lost'), 'utf8'), other.digestOwed, 'the first was not, and is not tried again: the other run\'s is written');
    assert.ok(!said.includes('lost: its digest is written now'), 'which the log does not take for the lost one');
    assert.equal(said.filter((l) => l.startsWith('lost: its digest could not be written, ')).length, 1, 'nor does it say again that the lost one is not tried again');
    assert.deepEqual(stateOf(data).tools, { lost: paid(other), late: paid(other) }, 'the other runs\' records stay, and their digests are noted as written');
  } finally { await calm(t, dir); rmSync(dir, { recursive: true, force: true }); }
});

test('the log says that a digest is written now only of the run whose digest could not be, and only once it is: when its record is replaced, removed or changed by hand, it says that this digest is not tried again, and the next run\'s is not said to be it', async () => {
  const { dir, hub, data } = farm();
  const said = [];
  const digest = (id) => join(data, 'farm', id, `${id}-digest.md`);
  const script = join(hub, 'stand-in.mjs');
  const going = (pid, minutes = 0) => { const spawned = Date.parse(LEFT.started) + minutes * 60000; return { ...LEFT, started: new Date(spawned).toISOString(), pid, spawned, script }; };
  const starting = { ...LEFT, launching: true };
  const [next, own] = [{ ...owing('next'), pid: 4243 }, { ...owing('since'), pid: 4252 }];
  const later = { ...owing('later'), started: '2026-12-07T09:35:00.000Z' }; // Windows gave its process an earlier run's number
  const { digestOwed, ...dropped } = owing('dropped');
  const COULD_NOT = 'could not write its digest';
  const LOST = 'its digest could not be written, and its record has changed or was removed since, so that digest is not tried again';
  const WRITTEN = 'its digest is written now';
  const OVER = 'the helper stopped before the run finished';
  const still = (pid) => `a run the last helper left is still going (process ${pid}); nothing starts until it ends`;
  // Each tool: its record at the first look, when no digest can be written; the record that is there before the third
  // (`then`; the one the timed tools left there, when it has none); and all that the log says of it.
  const cases = {
    // Over, and owing its digest. Another run's record, which owes its own, takes its place: one with another process
    // number, or a later one with the same number, whose digest cannot be written at first either (ChatGPT's review of
    // hub #618, round 6, Should fix 2).
    replaced: { first: owing('replaced'), then: next, says: [COULD_NOT, LOST] },
    again: { first: owing('again'), then: later, says: [COULD_NOT, LOST, COULD_NOT, WRITTEN] },
    // Another helper writes its digest; its record is removed; or a chat takes the digest out of its record by hand.
    paid: { first: owing('paid'), then: paid(owing('paid')), says: [COULD_NOT, WRITTEN] },
    removed: { first: owing('removed'), then: undefined, says: [COULD_NOT, LOST] },
    dropped: { first: owing('dropped'), then: dropped, says: [COULD_NOT, LOST] },
    // Still going, so it is the note that waits on it that cannot be written. Another run, still going too, takes its
    // place, before a look or within one (log, below); it ends; or a chat notes by hand that it is over.
    note: { first: going(4250), then: going(4260, 5), says: [still(4250), COULD_NOT, LOST, still(4260)] },
    between: { first: going(4254), says: [still(4254), COULD_NOT, still(4261), LOST] },
    ends: { first: going(4251), says: [still(4251), COULD_NOT, OVER, WRITTEN] },
    byhand: { first: going(4255), then: { ...going(4255), running: false }, says: [still(4255), COULD_NOT, LOST] },
    // Only starting. Its own helper notes its process number; or another run, whose digest is written, takes its place.
    numbered: { first: starting, then: going(4253), says: ['cannot tell', COULD_NOT, still(4253), WRITTEN] },
    begun: { first: starting, then: paid(later), says: ['cannot tell', COULD_NOT, LOST] },
    // Still going, with a start time that is none, which no helper writes. It ends too, a look later than `ends`.
    odd: { first: { ...going(4256), started: {} }, says: [still(4256), COULD_NOT, OVER, WRITTEN] },
    // Over. Its own helper saves its end, with its own digest owed, just as the log says that the digest of the look's
    // end could not be written (log, below). It is the last one, so what the log says of its digest is the last thing a
    // look says of the digests owed, before it reads the records to check their runs.
    since: { first: going(4252), says: [OVER, COULD_NOT, 'its end has been saved since: that end stays as it is', WRITTEN] },
  };
  const ids = Object.keys(cases);
  const each = (make) => Object.fromEntries(ids.map((id) => [id, make(id)]));
  leftBehind(data, each((id) => cases[id].first));
  for (const id of ids) mkdirSync(`${digest(id)}.tmp`, { recursive: true });
  const unjam = (which) => { for (const id of which) rmSync(`${digest(id)}.tmp`, { recursive: true }); };
  const log = (l) => {
    said.push(l);
    if (l.startsWith('since: could not write its digest')) leftBehind(data, { ...stateOf(data).tools, since: own });
    if (l === `since: ${WRITTEN}`) leftBehind(data, { ...stateOf(data).tools, between: going(4261, 5) });
  };
  const live = new Set([4250, 4251, 4253, 4254, 4255, 4256, 4260, 4261]);
  const infoImpl = async (pid) => (live.has(pid) ? { cmd: `node ${script}`, created: Date.parse(LEFT.started) + (pid >= 4260 ? 5 * 60000 : 0) + 400 } : null);
  // A full Run is going, so nothing starts. Not on Windows, where a run that was only starting is not waited on.
  const t = timedTools({ root: hub, dataRoot: data, tools: ids.map((id) => standIn(id)), now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR, busy: () => true, log, infoImpl, platform: 'linux' });
  try {
    await t.look();
    // While the state cannot be read, nothing is known of any of them, so nothing is said of them.
    const were = stateOf(data).tools;
    writeFileSync(join(data, ...TIMED_STATE), '{ not json');
    await t.look();
    leftBehind(data, each((id) => ('then' in cases[id] ? cases[id].then : were[id])));
    const theirs = '# written by another helper\n';
    writeFileSync(digest('paid'), theirs);
    live.delete(4251);
    // All but three of the digests can be written now; those three at the next look.
    const jammed = ['again', 'ends', 'odd'];
    unjam(ids.filter((id) => !jammed.includes(id)));
    await t.look();
    live.delete(4256);
    unjam(jammed);
    await t.look();
    await t.look();
    const of = (id) => said.filter((l) => l.startsWith(`${id}: `)).map((l) => l.slice(id.length + 2).replace(/^(could not write its digest|cannot tell)\b[\s\S]*$/, '$1'));
    assert.deepEqual(each(of), each((id) => cases[id].says));
    const text = (id) => (existsSync(digest(id)) ? readFileSync(digest(id), 'utf8') : null);
    const texts = { replaced: next.digestOwed, again: later.digestOwed, paid: theirs, removed: null, dropped: null, byhand: null, begun: null, since: own.digestOwed };
    assert.deepEqual(Object.fromEntries(Object.keys(texts).map((id) => [id, text(id)])), texts);
    for (const [id, pid] of [['note', 4260], ['numbered', 4253], ['between', 4261]]) assert.match(text(id), new RegExp(`\\(process ${pid}\\) is still running`));
    for (const id of ['ends', 'odd']) assert.match(text(id), /did not finish/);
  } finally { await calm(t, dir); rmSync(dir, { recursive: true, force: true }); }
});

test('the log does not give up a digest while its run\'s end waits to be saved, though the run\'s record was removed meanwhile: once that end is saved, the digest is written', async () => {
  const { dir, hub, data } = farm();
  const said = [];
  const file = join(data, ...TIMED_STATE);
  const digest = join(data, 'farm', 'x', 'x-digest.md');
  const left = { ...LEFT, pid: 4242, spawned: Date.parse(LEFT.started), script: join(hub, 'stand-in.mjs') };
  let info = { cmd: `node ${left.script}`, created: left.spawned + 400 };
  // A full Run is going, so nothing starts.
  const t = timedTools({ root: hub, dataRoot: data, tools: [standIn('x')], now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR, busy: () => true, log: (l) => said.push(l), infoImpl: async () => info });
  try {
    // The note on a run still going cannot be written. Then the run ends, and its end cannot be saved.
    leftBehind(data, { x: left });
    mkdirSync(`${digest}.tmp`, { recursive: true });
    await t.look();
    info = null;
    mkdirSync(`${file}.tmp`);
    await t.look();
    // Its record is removed, and a look finds that before the end can be saved (found while fixing ChatGPT's round 6).
    leftBehind(data, {});
    await t.look();
    for (const f of [file, digest]) rmSync(`${f}.tmp`, { recursive: true });
    await t.look();
    assert.match(readFileSync(digest, 'utf8'), /did not finish/);
    assert.deepEqual(said.filter((l) => l.startsWith('x: ')).map((l) => l.slice(3).replace(/^(could not write its digest): [\s\S]*$/, '$1')), [
      'a run the last helper left is still going (process 4242); nothing starts until it ends', 'could not write its digest', 'the helper stopped before the run finished', 'its digest is written now']);
  } finally { await calm(t, dir); rmSync(dir, { recursive: true, force: true }); }
});

test('an end saved for a run just as a look lets that run go, or writes the digest of its own end, stays too, and its digest is the one left in place', async () => {
  const { dir, hub, data } = farm();
  const said = [];
  const digest = (id) => join(data, 'farm', id, `${id}-digest.md`);
  // Two runs the last helper left, both over. That helper saves the first one's end, its digest still owed, as this
  // helper's look lets the run go; and the second one's only at the next look, as the digest of the look's own end,
  // which could not be written before, is written.
  const left = { ...LEFT, pid: 4242, spawned: Date.parse(LEFT.started), script: join(hub, 'stand-in.mjs') };
  const when = { 'goes: the helper stopped before the run finished': 'goes', 'late: its digest is written now': 'late' };
  const log = (l) => { said.push(l); if (when[l]) leftBehind(data, { ...stateOf(data).tools, [when[l]]: owing(when[l]) }); };
  leftBehind(data, { goes: left, late: left });
  mkdirSync(`${digest('late')}.tmp`, { recursive: true });
  const t = timedTools({ root: hub, dataRoot: data, tools: [standIn('goes'), standIn('late')], now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR, busy: () => true,
    log, infoImpl: async () => null });
  try {
    await t.look();
    assert.deepEqual(stateOf(data).tools.goes, owing('goes'), 'the end saved as the run was let go stays');
    assert.ok(!existsSync(digest('goes')), 'and the look writes no digest of its own');
    assert.equal(stateOf(data).tools.late.error, 'the helper stopped before the run finished', 'the other run is let go');
    rmSync(`${digest('late')}.tmp`, { recursive: true });
    await t.look();
    assert.deepEqual(stateOf(data).tools.late, owing('late'), 'the end saved as the look wrote its own digest stays');
    await t.look();
    for (const id of ['goes', 'late']) {
      assert.deepEqual(stateOf(data).tools[id], paid(owing(id)));
      assert.equal(readFileSync(digest(id), 'utf8'), owing(id).digestOwed);
      assert.ok(said.includes(`${id}: its end has been saved since: that end stays as it is`), said.join(' | '));
    }
  } finally { await calm(t, dir); rmSync(dir, { recursive: true, force: true }); }
});

test('a new run\'s record replaces only a record checked again in the state it is saved into: one that owes its digest, put there while the tool was being chosen, keeps it from starting', async () => {
  const { dir, hub, data } = farm();
  const said = [];
  const file = join(data, ...TIMED_STATE);
  const digest = (id) => join(data, 'farm', id, `${id}-digest.md`);
  const put = (id, js) => { const s = JSON.parse(readFileSync(file, 'utf8')); writeFileSync(file, JSON.stringify({ ...s, tools: { ...s.tools, [id]: js } })); };
  // Two tools whose tries failed over an hour ago, so both are due again. The first still owes its digest, which cannot
  // be written yet, so it waits; the log says so while the next tool is being chosen, and at that moment a record of the
  // next tool's that owes its digest is put in place (ChatGPT's review of hub #618, round 4, Should fix 4).
  const failed = (id) => ({ slot: LEFT.slot, tries: 1, running: false, started: '2026-12-07T08:00:00.000Z', finished: '2026-12-07T08:30:00.000Z', code: 2, ok: false,
    error: 'the stand-in stopped (2)', summary: null, next: '2026-12-07T09:30:00.000Z', digest: `farm/${id}/${id}-digest.md`, log: `${id}-run-20261207.log`,
    unwritten: 'not written yet', digestOwed: `# ${id}'s last digest\n` });
  leftBehind(data, { owing: failed('owing') });
  mkdirSync(`${digest('owing')}.tmp`, { recursive: true });
  const debt = failed('chosen');
  const log = (l) => { said.push(l); if (l === 'owing: its next run waits until its last digest is written') put('chosen', debt); };
  const t = timedTools({ root: hub, dataRoot: data, tools: [standIn('owing'), standIn('chosen')], now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR, log });
  try {
    await t.look();
    assert.ok(said.includes("chosen: not started, since the timed tools' state changed while it was chosen; it is looked at again at the next look"), said.join(' | '));
    assert.deepEqual([t.kids.length, t.status().running], [0, null], 'it did not start');
    assert.deepEqual(stateOf(data).tools.chosen, debt, 'and the record that owes its digest stays as it was');
    // At the next look that digest is written first, and then the tool starts, as its second try this week.
    await t.look();
    assert.equal(readFileSync(digest('chosen'), 'utf8'), "# chosen's last digest\n");
    assert.deepEqual([t.kids.length, t.status().running, stateOf(data).tools.chosen.tries], [1, 'chosen', 2]);
    await until(() => stateOf(data).tools.chosen.running === false && t.status().running === null);
    assert.deepEqual([stateOf(data).tools.owing.running, typeof stateOf(data).tools.owing.digestOwed], [false, 'string'], 'the first still waits for its digest');
  } finally {
    rmSync(`${digest('owing')}.tmp`, { recursive: true, force: true });
    await calm(t, dir);
    rmSync(dir, { recursive: true, force: true });
  }
});

test('a digest that cannot be written is written at a later look, by this helper or the next, without running the tool again; its run\'s record keeps it until then', async () => {
  const { dir, hub, data } = farm();
  const said = [];
  const digest = (id) => join(data, 'farm', id, `${id}-digest.md`);
  // A digest cannot be written while its new copy's name is taken by a folder.
  const jam = (id) => mkdirSync(`${digest(id)}.tmp`, { recursive: true });
  const unjam = (id) => rmSync(`${digest(id)}.tmp`, { recursive: true, force: true });
  let spawns = 0;
  const spawnImpl = (...a) => { spawns++; return spawn(...a); };
  const script = join(hub, 'stand-in.mjs');
  const spawned = Date.parse('2026-12-07T09:30:00Z');
  leftBehind(data, { left: { ...LEFT, pid: 4242, spawned, script } });
  let alive = true;
  const infoImpl = async () => (alive ? { cmd: `node ${script}`, created: spawned + 400 } : null);
  const t = timedTools({ root: hub, dataRoot: data, tools: [standIn('left'), standIn('one')], now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR,
    log: (l) => said.push(l), spawnImpl, infoImpl });
  try {
    // The note that it waits on the last run: not written, so not taken as said, and written at the next look.
    jam('left');
    await t.look();
    await t.look();
    assert.ok(!existsSync(digest('left')), 'not written yet');
    assert.equal(said.filter((l) => l.startsWith('left: could not write its digest')).length, 1, `said once: ${said.join(' | ')}`);
    unjam('left');
    await t.look();
    assert.match(readFileSync(digest('left'), 'utf8'), /waiting on the last run[\s\S]*is still running/, 'written at the next look');
    assert.equal(said.filter((l) => l.startsWith('left: a run the last helper left is still going')).length, 1, 'and the log said it once');
    // A run's own digest: the run is done and noted, with its digest not written yet.
    alive = false;
    jam('one');
    await t.look();
    assert.equal(t.status().running, 'one', 'the last run is over, so the next tool starts');
    await until(() => stateOf(data).tools.one?.finished);
    const s = stateOf(data).tools.one;
    assert.ok(s.ok && s.unwritten, `done, and its digest not written: ${JSON.stringify(s)}`);
    assert.match(s.digestOwed, /^# one made it/, 'its record keeps the digest, so that a helper started later can write it (ChatGPT\'s round 2, Should fix 3)');
    assert.equal(t.status().tools.find((x) => x.id === 'one').last.digestOwed, undefined, 'GET /timed leaves the text out');
    assert.ok(!existsSync(digest('one')));
    // While the state cannot be read, nothing is written from it, and its record keeps the digest owed.
    const file = join(data, ...TIMED_STATE);
    const kept = readFileSync(file, 'utf8');
    writeFileSync(file, '{ not json');
    unjam('one');
    await t.look();
    assert.ok(!existsSync(digest('one')), 'not written while the state cannot be read');
    writeFileSync(file, kept);
    jam('one');
    await t.stop();
    // The helper restarts: the next one writes it from the record, and notes it as written.
    const u = timedTools({ root: hub, dataRoot: data, tools: [standIn('left'), standIn('one')], now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR,
      log: (l) => said.push(l), spawnImpl, infoImpl });
    try {
      unjam('one');
      await u.look();
      assert.match(readFileSync(digest('one'), 'utf8'), /^# one made it/, 'written by the next helper');
      const r = stateOf(data).tools.one;
      assert.deepEqual([r.ok, r.unwritten, r.digestOwed], [true, null, null], 'and its record says so');
      assert.equal(spawns, 1, 'the tool was not run again for it');
    } finally { await calm(u, dir); }
  } finally { await calm(t, dir); rmSync(dir, { recursive: true, force: true }); }
});

test('a tool whose last digest is still owed does not run again until it is written, so its record keeps the text for this helper or the next', async () => {
  const { dir, hub, data } = farm();
  const said = [];
  const digest = join(data, 'farm', 'bad', 'bad-digest.md');
  const jam = () => mkdirSync(`${digest}.tmp`, { recursive: true });
  const unjam = () => rmSync(`${digest}.tmp`, { recursive: true, force: true });
  let now = MONDAY, spawns = 0;
  const make = () => timedTools({ root: hub, dataRoot: data, tools: [standIn('bad', { exit: 2 })], now: () => now, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR,
    log: (l) => said.push(l), spawnImpl: (...a) => { spawns++; return spawn(...a); } });
  const t = make();
  let u = null;
  const WAITS = 'bad: its next run waits until its last digest is written';
  try {
    // Its first try fails, and its digest cannot be written: its record keeps it.
    jam();
    await t.look();
    await until(() => stateOf(data).tools.bad?.finished && t.status().running === null);
    const first = stateOf(data).tools.bad;
    assert.deepEqual([first.ok, first.tries, typeof first.digestOwed], [false, 1, 'string'], JSON.stringify(first));
    // An hour later its next try is due, and the digest still cannot be written (ChatGPT's review of hub #618, round 3,
    // Should fix 2): the next try waits, so its record, the only place that keeps the text, is not replaced.
    now += TRY_AGAIN_MS;
    await t.look();
    await t.look();
    assert.deepEqual([spawns, t.status().running], [1, null], 'the next try waits for the digest');
    assert.deepEqual(stateOf(data).tools.bad, first, 'and the record is left as it was');
    assert.equal(said.filter((l) => l === WAITS).length, 1, `said once: ${said.join(' | ')}`);
    await calm(t, dir);
    // The helper restarts, and the digest can be written now: the next helper writes it from the record, and then the
    // next try starts.
    unjam();
    writeFileSync(join(dir, 'life'), '');
    u = make();
    await u.look();
    assert.match(readFileSync(digest, 'utf8'), /did not finish[\s\S]*Tries this week: 1 of/, 'the first try\'s own digest, written by the next helper');
    assert.equal(u.status().running, 'bad', 'then the next try starts');
    await until(() => stateOf(data).tools.bad?.tries === 2 && stateOf(data).tools.bad.running === false && u.status().running === null);
    assert.match(readFileSync(digest, 'utf8'), /Tries this week: 2 of/, 'and its digest is the next try\'s');
    assert.equal(stateOf(data).tools.bad.digestOwed, null);
  } finally {
    unjam();
    if (u) await calm(u, dir);
    await calm(t, dir);
    rmSync(dir, { recursive: true, force: true });
  }
});

test('after a restart, a record that does not say whether its run is going holds every timed tool, and a full Run too', async () => {
  const { dir, hub, data } = farm();
  const spawned = Date.parse('2026-12-07T09:30:00Z');
  const script = join(hub, 'stand-in.mjs');
  // A number without `running`, as a state file removed while a run started could have left it, and no record at all
  // (ChatGPT's review of hub #618, round 2, Must fix 1).
  leftBehind(data, { odd: { pid: 4242, spawned, script }, nul: null });
  const asked = [];
  const t = timedTools({ root: hub, dataRoot: data, tools: [standIn('odd'), standIn('nul'), standIn('next')], now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR,
    infoImpl: async (pid) => { asked.push(pid); return null; } });
  try {
    assert.equal(t.working(), "The Farm's timed tools have not yet checked whether a run of Stand-in odd that the last helper left is still going");
    await t.look();
    assert.deepEqual(asked, [], 'it is not checked by the number it names: what the record means cannot be told');
    assert.equal(t.status().running, null, 'nothing starts');
    assert.equal(stateOf(data).tools.next, undefined);
    assert.deepEqual(stateOf(data).tools.odd, { pid: 4242, spawned, script }, 'and the record is left as it was');
    for (const id of ['odd', 'nul']) {
      assert.match(readFileSync(join(data, 'farm', id, `${id}-digest.md`), 'utf8'),
        /at a time it does not say[\s\S]*cannot tell whether its tool is still running: the last run's record does not say whether it is still running[\s\S]*does not change by itself/, id);
    }
    assert.equal(t.working(), "The Farm's timed tools cannot tell whether a run of Stand-in odd that the last helper left is still going", 'a full Run waits too');
  } finally { await calm(t, dir); rmSync(dir, { recursive: true, force: true }); }
});

test('a run\'s first process is checked by its command line and start time; none is null; what the list does not give is null; a list that cannot be read fails', async () => {
  const { dir, hub } = farm();
  const script = join(hub, 'stand-in.mjs');
  const out = join(dir, 'out');
  const spawned = Date.now();
  const child = spawn(process.execPath, [script, '--out', out, '--exit', '0', '--sleep', '60000'], { stdio: 'ignore' });
  try {
    await until(() => existsSync(join(out, 'made.txt')));
    const info = await processInfo(child.pid);
    const root = { pid: child.pid, script, spawned };
    assert.equal(rootState(info, root).state, 'going', `it is the run: ${JSON.stringify(info)}`);
    assert.equal(rootState(info, { ...root, script: join(hub, 'tree.mjs') }).state, 'gone', 'another tool');
    assert.equal(rootState(info, { ...root, spawned: spawned - 10 * 60000 }).state, 'gone', 'started long after the run: its number went to a later process');
    assert.equal(rootState(info, { ...root, spawned: spawned + 10 * 60000 }).state, 'gone', 'started before the run');
    assert.equal(await processInfo(2147483644), null, 'no such process');
    assert.equal(await processInfo(0), null);
    const answer = (err, out) => (file, args, opts, cb) => cb(err, out);
    const json = (o) => Buffer.from(JSON.stringify(o)).toString('base64');
    const win = (o) => processInfo(1234, { platform: 'win32', execFileImpl: answer(null, `${json(o)}\r\n`) });
    assert.deepEqual(await win({ cmd: 'node x.mjs', created: 5 }), { cmd: 'node x.mjs', created: 5 });
    assert.deepEqual(await win({ cmd: null, created: 5 }), { cmd: null, created: 5 }, 'Windows gives no command line: null, never an empty one');
    assert.deepEqual(await win({ cmd: ' ', created: null }), { cmd: null, created: null }, 'nor a start time');
    assert.deepEqual(await win({ cmd: 'x', created: '5' }), { cmd: 'x', created: null }, 'a start time that is not a number');
    assert.equal(await processInfo(1234, { platform: 'win32', execFileImpl: answer(null, '') }), null, 'Windows lists no such process');
    await assert.rejects(processInfo(1234, { platform: 'win32', execFileImpl: answer(new Error('Invalid class'), '') }), /process list could not be read: Invalid class/);
    assert.equal(await processInfo(1234, { platform: 'linux', execFileImpl: answer(Object.assign(new Error('exit 1'), { code: 1 }), '') }), null, 'ps says nothing: no such process');
    assert.equal(await processInfo(1234, { platform: 'linux', execFileImpl: answer(null, 'Z 5 [node] <defunct>\n') }), null, 'ended, not yet reaped');
    const bare = await processInfo(1234, { platform: 'linux', execFileImpl: answer(null, 'S 5 [node]\n') });
    assert.ok(bare.cmd === null && Number.isFinite(bare.created), 'ps cannot read its arguments: no command line');
    assert.equal((await processInfo(1234, { platform: 'linux', execFileImpl: answer(null, 'S 5 node /x/tool.mjs --out y\n') })).cmd, 'node /x/tool.mjs --out y');
    // A ps that answers late: the start time is a span, from when ps was asked (and a second more, for its whole
    // seconds) to when it answered, so that a slow answer is never read as an exact time (ChatGPT's round 2, Should fix 6).
    const asked = Date.now();
    const late = await processInfo(1234, { platform: 'linux', execFileImpl: (file, args, opts, cb) => setTimeout(() => cb(null, 'S 0 node /x/tool.mjs\n'), 400) });
    assert.ok(late.created >= asked + 390, `its latest is counted from when ps answered: ${late.created - asked} ms after it was asked`);
    assert.ok(late.created - late.earliest >= 1390, `its earliest from when ps was asked, a second more: a span of ${late.created - late.earliest} ms`);
    await assert.rejects(processInfo(1234, { platform: 'linux', execFileImpl: answer(Object.assign(new Error('spawn ps ENOENT'), { code: 'ENOENT' }), '') }), /could not read the process list/);
  } finally {
    child.kill('SIGKILL');
    await ended(child);
    rmSync(dir, { recursive: true, force: true });
  }
});

test('after a restart, a run the last helper left is waited on while its first process goes on, and is over once it has ended', async (tc) => {
  const { dir, hub, data } = farm();
  // A helper of its own, running the tree through the timed tools as the Flash Audit helper does, then stopped from
  // outside the way Startup Star restarts helpers (Process.Kill on Windows).
  writeFileSync(join(hub, 'helper.mjs'), [
    `import { createTimedTools } from ${JSON.stringify(pathToFileURL(join(root, 'scripts', 'timed-tools-20261207.mjs')).href)};`,
    "import { existsSync } from 'node:fs';",
    "import { join } from 'node:path';",
    "import { fileURLToPath } from 'node:url';",
    FIND_LIFE,
    LIVE,
    'const [hub, data] = process.argv.slice(2);',
    "const tool = { id: 'left', name: 'Stand-in left', owner: 'The Farm', when: 'Saturdays, 08:00', day: 6, hour: 8, folder: ['farm', 'left'], script: 'tree.mjs', digest: 'left-digest.md',",
    "  args: ({ folder, stamp }) => ['--out', join(folder, stamp)], finish: async () => ({ ok: true, text: 'x', summary: 'x' }) };",
    `createTimedTools({ root: hub, dataRoot: data, tools: [tool], now: () => ${MONDAY}, tokenOf: () => null, firstMs: 3600000, everyMs: 3600000 }).look();`,
  ].join('\n'));
  const helper = spawn(process.execPath, [join(hub, 'helper.mjs'), hub, data], { stdio: 'ignore' });
  const said = [];
  const u = timedTools({ root: hub, dataRoot: data, tools: [treeTool('left'), standIn('old')], now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR, log: (l) => said.push(l) });
  // The helper is stopped through the handle the test keeps; what its tool started stops itself once the lifeline is gone.
  tc.after(cleanUp(dir, () => calm(u, dir), () => { helper.kill('SIGKILL'); return ended(helper); }, () => reap(dir, [outOf(data, 'left')])));
  await treeUp(data, 'left');
  const tree = treeOf(data, 'left');
  assert.equal(stateOf(data).tools.left.pid, tree.tool);
  // A run noted by a helper from before #618, which noted no process number (#617's record, exactly).
  const s0 = stateOf(data);
  s0.tools.old = { ...LEFT, slot: s0.tools.left.slot, started: '2026-12-07T09:00:00.000Z' };
  writeFileSync(join(data, ...TIMED_STATE), JSON.stringify(s0));
  helper.kill('SIGKILL');
  await ended(helper);
  if (process.platform === 'win32') {
    // Node started the tool inside the helper's own job object, and Windows ended it with the helper.
    await until(() => !running(tree.tool), 15000, 'the tool ended with its helper');
  } else {
    assert.ok(running(tree.tool), 'elsewhere it outlives its helper, in a process group of its own');
    await u.look();
    assert.equal(stateOf(data).tools.left.running, true, 'it is waited on');
    assert.equal(u.status().running, null, 'and nothing starts while it goes on');
    assert.match(readFileSync(join(data, 'farm', 'left', 'left-digest.md'), 'utf8'), /waiting on the last run[\s\S]*is still running/);
    await u.look();
    assert.equal(said.filter((l) => l.startsWith('left: a run the last helper left is still going')).length, 1, 'said once, not at every look');
    await reap(dir, [outOf(data, 'left')]); // now it has ended, with everything it started
  }
  await u.look();
  const s = stateOf(data).tools;
  assert.equal(s.left.running, false);
  assert.equal(s.left.error, 'the helper stopped before the run finished');
  if (process.platform === 'win32') {
    assert.equal(s.old.running, false);
    assert.match(s.old.error, /^the helper stopped before the run finished \(a helper from before hub #618/, 'on Windows a run from before #618 is let go at once');
  } else {
    assert.equal(s.old.running, true, 'elsewhere it waits: it names no process, and its tool may outlive its helper');
    assert.match(readFileSync(join(data, 'farm', 'old', 'old-digest.md'), 'utf8'), /names no process to check/);
  }
  assert.match(readFileSync(join(data, 'farm', 'left', 'left-digest.md'), 'utf8'), /did not finish[\s\S]*Tries this week: 1 of 3/, 'its digest says so');
  assert.equal(u.status().running, null, 'each counts as a try, and the next one waits an hour');
});

test('after a restart, a run whose first process cannot be checked is waited on; one whose number went to another program is over', async () => {
  const { dir, hub, data } = farm();
  const spawned = Date.parse('2026-12-07T09:30:00Z');
  const script = join(hub, 'stand-in.mjs');
  leftBehind(data, { gone: { slot: '2026-12-05T15:00:00.000Z', tries: 1, running: true, started: '2026-12-07T09:30:00.000Z', pid: 4242, spawned, script } });
  let answer = () => Promise.reject(new Error('Access is denied.'));
  const asked = [];
  const t = timedTools({ root: hub, dataRoot: data, tools: [standIn('gone'), standIn('next')], now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR,
    infoImpl: (pid) => { asked.push(pid); return answer(); } });
  const digest = () => readFileSync(join(data, 'farm', 'gone', 'gone-digest.md'), 'utf8');
  try {
    await t.look();
    assert.deepEqual(asked, [4242], 'only the run\'s own first process is looked at');
    assert.equal(stateOf(data).tools.gone.running, true, 'cannot tell: it counts as running');
    assert.equal(t.status().running, null, 'and nothing starts');
    assert.equal(stateOf(data).tools.next, undefined);
    assert.match(digest(), /waiting on the last run[\s\S]*cannot tell whether its tool \(process 4242\) is still running: Access is denied\. Until they can/);
    // A process with its number, started in the minute after the run started it, whose command line Windows does not
    // give (a protected process), or whose start time it does not give: cannot tell, so still waited on.
    answer = async () => ({ cmd: null, created: spawned + 400 });
    await t.look();
    assert.equal(stateOf(data).tools.gone.running, true, 'no command line: still waited on');
    assert.match(digest(), /cannot tell[\s\S]*does not give process 4242's command line/);
    answer = async () => ({ cmd: `node ${script}`, created: null });
    await t.look();
    assert.equal(stateOf(data).tools.gone.running, true, 'no start time: still waited on');
    assert.match(digest(), /does not say when process 4242 started/, 'its digest says why, each time the reason changes');
    assert.equal(t.status().running, null);
    answer = async () => ({ cmd: `"node.exe" "${script}" --out x`, created: spawned + 400 });
    await t.look();
    assert.equal(stateOf(data).tools.gone.running, true, 'still going: still waited on');
    assert.match(digest(), /Its tool \(process 4242\) is still running/);
    assert.equal(t.status().running, null);
    // Its number now belongs to another program; or to this tool again, but started hours later (a run by hand).
    assert.equal(rootState({ cmd: `node ${script}`, created: spawned + 3 * HOUR }, lastRoot(stateOf(data).tools.gone)).state, 'gone');
    answer = async () => ({ cmd: 'notepad.exe', created: spawned + 3 * HOUR });
    // Its end cannot be saved at first: nothing starts until it is, as with a run of this helper's own (ChatGPT's review
    // of hub #618, round 2, Should fix 4).
    const file = join(data, ...TIMED_STATE);
    mkdirSync(`${file}.tmp`, { recursive: true });
    await t.look();
    assert.equal(stateOf(data).tools.gone.running, true, 'its end is not saved yet');
    assert.equal(t.status().running, null, 'so nothing starts');
    assert.equal(t.working(), null, 'though it has ended, so a full Run may start');
    rmSync(`${file}.tmp`, { recursive: true, force: true });
    await t.look();
    const s = stateOf(data).tools.gone;
    assert.deepEqual([s.running, s.ok, s.error], [false, false, 'the helper stopped before the run finished']);
    assert.ok(s.next, 'tried again in an hour');
    assert.match(digest(), /did not finish/, 'its digest no longer says it is waiting');
    assert.equal(t.status().running, 'next', 'once it is over, the next tool starts');
    await until(() => stateOf(data).tools.next?.finished);
  } finally { await calm(t, dir); rmSync(dir, { recursive: true, force: true }); }
});

// Each record shape a helper has noted for a running run: this helper's (before and after its tool's number), two from
// earlier builds of hub #618 (never merged), and #617's (LEFT).
test('after a restart: which records are checked by their process number, which are let go (on Windows only), and the check\'s three answers', () => {
  const spawned = Date.parse('2026-12-07T09:30:00Z');
  const win = { platform: 'win32' }, linux = { platform: 'linux' };
  assert.deepEqual(lastRoot({ ...LEFT, pid: 42, spawned, script: 'C:/farm/tool.mjs' }), { pid: 42, spawned, script: 'C:/farm/tool.mjs' }, 'this helper\'s');
  assert.deepEqual(lastRoot({ ...LEFT, launching: true, pid: 42, spawned, script: 'x' }, linux).pid, 42, 'a number is checked, whatever else the record has');
  assert.deepEqual(lastRoot({ ...LEFT, pid: 42, spawned: '2026-12-07T09:30:00.000Z' }), { pid: 42, spawned, script: null }, 'eae6393e\'s: its time as an ISO time, no script');
  const group = lastRoot({ ...LEFT, box: 'group', group: 43 }, linux);
  assert.ok(group.pid === 43 && Number.isNaN(group.spawned) && group.script === null, 'fced4bc4\'s on Linux: its process group, whose number is its root\'s');
  // The records that name no process: let go at once on Windows, where the tool ended with its helper; elsewhere a tool
  // can outlive its helper, so they wait (ChatGPT's round 1, Must fix 1).
  assert.match(lastRoot({ ...LEFT, launching: true }, win).letGo, /while starting the run, before it noted its process number/, 'this helper\'s own, before its tool\'s number was noted');
  assert.match(lastRoot({ ...LEFT, box: 'job' }, win).letGo, /kept the run in a job object/, 'fced4bc4\'s on Windows: ended with its job');
  assert.match(lastRoot(LEFT, win).letGo, /a helper from before hub #618/, '#617\'s: ended with its helper');
  for (const none of [{ ...LEFT, launching: true }, { ...LEFT, box: 'job' }, LEFT]) {
    const r = lastRoot(none, linux);
    assert.ok(!r.letGo && /names no process to check, and here \(not Windows\) a tool can outlive its helper/.test(r.why), `waits elsewhere: ${JSON.stringify(r)}`);
  }
  // Only those exact shapes: a record with fewer keys, more keys, or keys of the wrong kind waits, on Windows too; so
  // does one whose values are not those of a run that is going, such as a try that is not a number or a run that has
  // ended (ChatGPT's round 2, Must fix 1).
  const { tries, finished, ...noTries } = LEFT;
  const odds = [{ ...LEFT, pid: '42' }, { ...LEFT, pid: -1 }, { ...LEFT, box: 'group' }, { ...LEFT, box: 'job', group: 7 }, { ...LEFT, spawned }, { ...LEFT, script: 'x' },
    { ...LEFT, box: 'tent' }, { ...LEFT, more: 1 }, { ...LEFT, summary: null, next: null }, { running: true }, { slot: LEFT.slot, running: true, started: LEFT.started }, noTries,
    { ...LEFT, running: 'yes' }, { ...LEFT, slot: 5 }, { ...LEFT, launching: 'yes' }, { ...LEFT, launching: true, box: 'job' },
    { ...LEFT, tries: 'bad' }, { ...LEFT, tries: 0 }, { ...LEFT, tries: MAX_TRIES + 1 }, { ...LEFT, tries: 1.5 }, { ...LEFT, finished: '2026-12-07T09:40:00.000Z' },
    { ...LEFT, ok: true }, { ...LEFT, code: 0 }, { ...LEFT, error: 'x' }, { ...LEFT, digest: 5 }, { ...LEFT, digest: '' }, { ...LEFT, log: 5 }, { ...LEFT, log: '' },
    { ...LEFT, started: 'yesterday' }, { ...LEFT, slot: 'soon' }, { ...LEFT, launching: true, tries: 'bad' }, { ...LEFT, box: 'job', ok: true },
    // Times that Date.parse reads, but not as the timed tools write them (toISOString; ChatGPT's round 3, Should fix 6).
    { ...LEFT, started: '0' }, { ...LEFT, slot: '0' }, { ...LEFT, started: '2026-12-07T09:30:00Z' }, { ...LEFT, launching: true, started: 'December 7, 2026' }];
  assert.ok(['0', '2026-12-07T09:30:00Z', 'December 7, 2026'].every((v) => Number.isFinite(Date.parse(v))), 'each of those times is one Date.parse reads');
  for (const odd of odds) {
    for (const where of [win, linux]) {
      const r = lastRoot(odd, where);
      assert.ok(r.why && !r.letGo && !r.pid, `waits on ${where.platform}: ${JSON.stringify(odd)} gave ${JSON.stringify(r)}`);
    }
  }
  const root = { pid: 42, spawned, script: 'C:\\Farm\\Tool.mjs' };
  const at = (ms) => spawned + ms;
  assert.equal(rootState(null, root).state, 'gone', 'no process has its number');
  assert.equal(rootState({ cmd: '"node.exe" c:/farm/tool.mjs --x', created: at(400) }, root).state, 'going', 'its script, started in that minute');
  assert.equal(rootState({ cmd: 'node c:/farm/other.mjs', created: at(400) }, root).state, 'gone', 'another program');
  assert.equal(rootState({ cmd: 'node c:/farm/tool.mjs', created: at(3 * HOUR) }, root).state, 'gone', 'started hours later: the number went to a later process');
  assert.equal(rootState({ cmd: 'node c:/farm/tool.mjs', created: at(-60000) }, root).state, 'gone', 'started before the run');
  assert.equal(rootState({ cmd: null, created: at(3 * HOUR) }, root).state, 'gone', 'no command line, but started hours later');
  assert.equal(rootState({ cmd: 'notepad.exe', created: null }, root).state, 'gone', 'no start time, but another program');
  assert.deepEqual(rootState({ cmd: null, created: at(400) }, root), { state: 'unknown', why: "the process list does not give process 42's command line, so process 42 may still be its tool" });
  assert.match(rootState({ cmd: 'node c:/farm/tool.mjs', created: null }, root).why, /does not say when process 42 started/);
  assert.match(rootState({ cmd: 'node c:/farm/tool.mjs', created: at(400) }, { ...root, script: null }).why, /does not name its tool's script/);
  assert.match(rootState({ cmd: 'node c:/farm/tool.mjs', created: at(400) }, { ...root, spawned: NaN }).why, /does not say when its tool started/);
  assert.equal(rootState({ cmd: 'node c:/farm/tool.mjs', created: at(3 * HOUR) }, { ...root, script: null }).state, 'gone', 'a record without its script: started hours later');
  // On Linux the start time is a span (processInfo): it counts only when all of it is inside the minute, or all of it
  // outside (ChatGPT's round 2, Should fix 6).
  const span = (from, to) => ({ cmd: 'node c:/farm/tool.mjs', created: at(to), earliest: at(from) });
  assert.equal(rootState(span(-1400, 400), root).state, 'going', 'all inside the minute');
  assert.equal(rootState(span(58000, 61000), root).state, 'unknown', 'across its end: a slow ps');
  assert.deepEqual(rootState(span(-6000, -4000), root), { state: 'unknown',
    why: 'the process list answered too slowly to say whether process 42 started in the minute after the run started its tool, so process 42 may still be its tool' }, 'across its start');
  assert.equal(rootState(span(61000, 63000), root).state, 'gone', 'all after it: the number went to a later process');
  assert.equal(rootState(span(-9000, -7000), root).state, 'gone', 'all before it');
  assert.equal(rootState({ ...span(58000, 61000), cmd: 'notepad.exe' }, root).state, 'gone', 'across its end, but another program');
});

test('after a restart, each earlier record is checked by its number or let go for its own reason; a record the timed tools cannot read waits', async () => {
  const { dir, hub, data } = farm();
  const records = {
    iso: { ...LEFT, pid: 4242, spawned: '2026-12-07T09:30:00.000Z' },
    group: { ...LEFT, box: 'group', group: 4343 },
    job: { ...LEFT, box: 'job' },
    old: { ...LEFT },
    launching: { ...LEFT, launching: true },
    odd: { ...LEFT, box: 'tent' },
  };
  leftBehind(data, records);
  let alive = new Set([4242, 4343]);
  const asked = [];
  const infoImpl = async (pid) => { asked.push(pid); return alive.has(pid) ? { cmd: 'node C:/farm/stand-in.mjs', created: Date.parse('2026-12-07T09:30:00.400Z') } : null; };
  const ids = Object.keys(records);
  // As on Windows, where a record that names no process is let go at once. Nothing is started by this test.
  const t = timedTools({ root: hub, dataRoot: data, tools: [...ids.map((id) => standIn(id)), standIn('next')], now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR, infoImpl, platform: 'win32' });
  const digest = (id, at = data) => readFileSync(join(at, 'farm', id, `${id}-digest.md`), 'utf8');
  const elsewhere = join(dir, 'linux');
  const u = timedTools({ root: hub, dataRoot: elsewhere, tools: ids.map((id) => standIn(id)), now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR, infoImpl: async () => null, platform: 'linux' });
  try {
    await t.look();
    const s = stateOf(data).tools;
    assert.deepEqual(asked, [4242, 4343], 'only the records with a number are looked up, by that number');
    assert.deepEqual(ids.map((id) => s[id].running), [true, true, false, false, false, true]);
    assert.match(s.job.error, /kept the run in a job object/);
    assert.match(s.old.error, /a helper from before hub #618/);
    assert.match(s.launching.error, /while starting the run, before it noted its process number/);
    assert.ok(!('launching' in s.launching), 'a run let go is past starting');
    // Elsewhere than Windows the same three wait, and their digests say why: their tools may still run.
    leftBehind(elsewhere, records);
    await u.look();
    const e = stateOf(elsewhere).tools;
    assert.deepEqual(ids.map((id) => e[id].running), [false, false, true, true, true, true], 'the two with a number nobody has are over; the rest wait');
    for (const id of ['job', 'old', 'launching']) assert.match(digest(id, elsewhere), /names no process to check, and here \(not Windows\) a tool can outlive its helper[\s\S]*does not change by itself/);
    assert.equal(u.status().running, null);
    assert.match(digest('iso'), /cannot tell whether its tool \(process 4242\) is still running: the last run's record does not name its tool's script/);
    assert.match(digest('group'), /process 4343[\s\S]*does not say when its tool started/);
    assert.match(digest('odd'), /cannot tell whether its tool is still running: the last run's record is in a shape the timed tools do not read[\s\S]*does not change by itself/);
    assert.equal(t.status().running, null, 'nothing starts');
    alive = new Set();
    await t.look();
    const after = stateOf(data).tools;
    assert.deepEqual([after.iso.running, after.group.running, after.odd.running], [false, false, true], 'once no process has their numbers they are over; the record that cannot be read still waits');
    assert.equal(after.iso.error, 'the helper stopped before the run finished');
    assert.equal(t.status().running, null, 'so nothing starts yet');
  } finally { await calm(t, dir); await calm(u, dir); rmSync(dir, { recursive: true, force: true }); }
});

test('after a restart, a first process that goes on is found by the real process check, waited on, and let go once it has ended', async () => {
  const { dir, hub, data } = farm();
  const script = join(hub, 'stand-in.mjs');
  const out = join(dir, 'out');
  const spawned = Date.now();
  // Started by the test, not by a helper, so that on Windows too it goes on (there a root ends with its helper).
  const child = spawn(process.execPath, [script, '--out', out, '--exit', '0', '--sleep', '120000'], { stdio: 'ignore' });
  leftBehind(data, { live: { ...LEFT, started: new Date(spawned).toISOString(), pid: child.pid, spawned, script } });
  const t = timedTools({ root: hub, dataRoot: data, tools: [standIn('live'), standIn('next')], now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR });
  const digest = () => { try { return readFileSync(join(data, 'farm', 'live', 'live-digest.md'), 'utf8'); } catch { return ''; } };
  try {
    await until(() => existsSync(join(out, 'made.txt')));
    await t.look();
    assert.equal(stateOf(data).tools.live.running, true, `waited on (Get-CimInstance on Windows, ps elsewhere): ${digest()}`);
    assert.match(digest(), new RegExp(`Its tool \\(process ${child.pid}\\) is still running`));
    assert.equal(t.status().running, null, 'nothing starts');
    assert.equal(stateOf(data).tools.next, undefined);
    child.kill('SIGKILL');
    await ended(child);
    await t.look();
    const s = stateOf(data).tools.live;
    assert.deepEqual([s.running, s.error], [false, 'the helper stopped before the run finished']);
    assert.equal(t.status().running, 'next', 'once it has ended, the next tool starts');
    await until(() => stateOf(data).tools.next?.finished);
  } finally {
    child.kill('SIGKILL');
    await ended(child);
    await calm(t, dir);
    rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- The click test ----------

const finding = (verdict, label, extra = {}) => ({ verdict, label, tag: 'a', target: '', why: 'because', effects: [], ...extra });
const page = (name, findings, fix = 'scripts/pet-program-pages-20261018.mjs') => ({ page: `apps/pet-programs/${name}-20261018.html`, clicked: findings.length, findings, fix, own: {} });
const report = (date, pages) => ({ date, label: cc.LABEL, browser: 'Edg/131.0', seconds: 1800, offline: false, pages });

test('the click test\'s digest: counts, causes with their pages and file, what is new and what got fixed, short lines', () => {
  const last = report('20261205', [page('rgbee', [finding('dead-end', 'Open it full screen', { target: 'https://findastra.github.io/x/' }), finding('ok', 'Home')])]);
  const now = report('20261212', [page('rgbee', [finding('nowhere', 'rgbee-system-map: on', { tag: 'button' }), finding('ok', 'Home'), finding('sign-in', 'repo')]),
    page('mail-snail', [finding('nowhere', 'rgbee-system-map: on', { tag: 'button' })])]);
  const text = clickDigestText({ cc, report: now, previous: last, written: '2026-12-12T15:41:00.000Z', run: { started: '2026-12-12T15:00:00.000Z' },
    hub: { branch: 'main', commit: 'abc1234', date: '2026-12-11' }, reportName: '20261212/click-check-20261212.json', previousName: '20261205/click-check-20261205.json' });
  assert.match(text, /Written: Sat, Dec 12, 2026, 8:41 AM Denver/);
  assert.match(text, /2 pages, 4 buttons and links clicked in about 30 minutes/);
  assert.match(text, /branch main at abc1234/);
  assert.match(text, /Broken: 2, from 1 cause \(Goes nowhere 2\)\. Last report: 1, from 1 cause/);
  assert.match(text, /1\. NEW · Goes nowhere ×2: "rgbee-system-map: on": because\. On apps\/pet-programs\/rgbee-20261018\.html, apps\/pet-programs\/mail-snail-20261018\.html\. Fix in: scripts\/pet-program-pages-20261018\.mjs/);
  assert.match(text, /## Fixed or gone since the last report \(1\)\n\n1\. Dead end ×1: "Open it full screen" → https:\/\/findastra\.github\.io\/x\//);
  assert.match(text, /Needs sign-in 1/);
  assert.match(clickDigestText({ cc, report: now, written: '2026-12-12T15:41:00.000Z', hub: { branch: 'claude/x', commit: 'def', date: 'd' } }), /not main: these are that branch's pages/);
  const long = report('20261212', [page('rgbee', [finding('throws', 'x'.repeat(5000), { why: 'y'.repeat(5000), target: 'z'.repeat(5000) })])]);
  for (const line of clickDigestText({ cc, report: long, written: '2026-12-12T15:41:00.000Z' }).split('\n')) assert.ok(line.length < 2000, 'no line the Read tool would cut');
});

test('the click test\'s run: its report stays in Astra\'s PetOS Data, compared with the week before; a run that could not start says why', async () => {
  const { dir, hub, data } = farm();
  try {
    const folder = join(data, ...CLICK.folder);
    for (const [day, r] of [['20261205', report('20261205', [page('rgbee', [finding('dead-end', 'old')])])], ['20261212', report('20261212', [page('rgbee', [finding('ok', 'Home')])])]]) {
      mkdirSync(join(folder, day), { recursive: true });
      writeFileSync(join(folder, day, `click-check-${day}.json`), JSON.stringify(r));
    }
    assert.deepEqual(CLICK.args({ folder, stamp: '20261212' }), ['--out', join(folder, '20261212')], 'its report goes beside the digest, not to Temp');
    const done = await CLICK.finish({ folder, stamp: '20261212', code: 0, log: '', root: hub, started: '2026-12-12T15:00:00.000Z', written: '2026-12-12T15:41:00.000Z' });
    assert.equal(done.ok, true);
    assert.match(done.text, /Report: 20261212.click-check-20261212\.json/);
    assert.match(done.text, /Last report: 20261205.click-check-20261205\.json/);
    assert.match(done.text, /Fixed or gone since the last report \(1\)/);
    const failed = await CLICK.finish({ folder, stamp: '20261219', code: 2, log: 'starting\nNo Edge or Chrome found on this computer.\n', root: hub, written: '2026-12-19T15:01:00.000Z' });
    assert.deepEqual(failed, { ok: false, error: 'No Edge or Chrome found on this computer.' });
    assert.equal(CLICK.token, true, 'the click test gets the GitHub CLI\'s sign-in, as its weekly task did');
    assert.deepEqual(CLICK_CHECK_FOLDER, CLICK.folder);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('the Flash Audit reads the click test\'s report from Astra\'s PetOS Data and from Temp, newest first', () => {
  const dir = mkdtempSync(join(tmpdir(), 'click-dirs-'));
  try {
    const put = (base, folder, date) => { mkdirSync(join(dir, base, folder), { recursive: true }); writeFileSync(join(dir, base, folder, `click-check-${date}.json`), JSON.stringify(report(date, []))); };
    put('data', '20261210', '20261210');
    put('temp', '20261211', '20261211');
    const dirs = [join(dir, 'data'), join(dir, 'temp')];
    const at = Date.parse('2026-12-13T12:00:00Z');
    assert.equal(newestReport({ env: {}, dirs, now: at }).date, '20261211', 'a run by hand in Temp counts too');
    put('data', '20261212', '20261213');
    assert.equal(newestReport({ env: {}, dirs, now: at }).date, '20261213', 'a run past midnight is named by its own date');
    assert.ok(CLICK_CHECK_DIRS[0].replace(/\\/g, '/').endsWith("Astra's PetOS Data/astras-pet-os/click-check"), 'the timed tools\' folder first');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

// ---------- The branch sweep ----------

const row = (group, repo, branch, why = 'because') => ({ delete: group === 'delete', group, owner: 'findastra', repo, repo_id: 1, branch, sha: 'a'.repeat(40), why, url: '' });
const plan = (checked, rows) => ({ schema: PLAN_SCHEMA, label: 'github-aquarium-v1.0-branch-sweeper-v1.0', checked, owner: 'findastra', how: '', rows });

test('the branch sweep\'s digest: new and old safe-to-delete branches, every ask, what is gone, the sweeper\'s notes', async () => {
  const { dir, data } = farm();
  try {
    const folder = join(data, ...SWEEP.folder);
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, 'branch-sweeper-plan-20261206.json'), JSON.stringify(plan('2026-12-06T15:03:00.000Z',
      [row('delete', 'hub', 'old-done'), row('delete', 'hub', 'gone-now'), row('ask', 'hub', 'maybe'), row('keep', 'hub', 'main')])));
    writeFileSync(join(folder, 'branch-sweeper-plan-part-1-20261114.json'), '{}');
    writeFileSync(join(folder, 'branch-sweeper-plan-20261213.json'), JSON.stringify(plan('2026-12-13T15:04:00.000Z',
      [row('delete', 'hub', 'old-done'), row('delete', 'mail-snail', 'fresh-done', 'Everything on it is already on main.'), row('ask', 'hub', 'maybe'),
        row('ask', 'rgbee', 'lonely', 'closed without merging'), row('keep', 'hub', 'main')])));
    const args = SWEEP.args({ folder, stamp: '20261213' });
    assert.deepEqual(args, ['--plan', join(folder, 'branch-sweeper-plan-20261213.json')]);
    assert.ok(!args.includes('--apply') && !args.includes('--undo') && !SWEEP.token, 'list only, and it signs in its own way');
    const log = ['keep list: 25 branches Astra keeps, 25 found on GitHub (file)', '  repos 10/128', 'plan: x', 'page data: y',
      'hub: only the 100 most recently updated of 140 open issues were read for the branches they name.', 'branch-sweeper: 128 repos, 5 branches. Safe to delete 2 · ask Astra 2 · keep 1.'].join('\n');
    const done = await SWEEP.finish({ folder, stamp: '20261213', code: 0, log, written: '2026-12-13T15:05:00.000Z' });
    assert.equal(done.ok, true);
    const t = done.text;
    assert.match(t, /128 repos; 5 branches: safe to delete 2 · ask Astra 2 · keep 1/);
    assert.match(t, /Last week's plan: branch-sweeper-plan-20261206\.json/, 'compares with last week\'s plan, not a split copy');
    assert.match(t, /The sweeper said: keep list: 25 branches Astra keeps/);
    assert.match(t, /The sweeper said: hub: only the 100 most recently updated/);
    assert.doesNotMatch(t, /repos 10\/128|page data:/, 'no progress lines');
    assert.match(t, /## Safe to delete, new since last week \(1\)[\s\S]*- findastra\/mail-snail: fresh-done \(Everything on it is already on main\.\)/);
    assert.match(t, /## Safe to delete, also listed last week \(1\)\n\n- findastra\/hub: old-done/);
    assert.match(t, /## Ask Astra \(2\), every one[\s\S]*- findastra\/hub: maybe: because\n- NEW · findastra\/rgbee: lonely: closed without merging/);
    assert.match(t, /## Gone since last week \(1\): deleted, or no longer on GitHub\n\n- findastra\/hub: gone-now/);
    assert.ok(t.includes(`--apply "${join(folder, 'branch-sweeper-plan-20261213.json')}" --yes`), 'the delete step names the plan, for a chat with her yes');
    for (const line of t.split('\n')) assert.ok(line.length < 2000);
    const failed = await SWEEP.finish({ folder, stamp: '20261220', code: 1, log: 'The keep list x is not valid JSON. Fix it first: nothing was checked or deleted.', written: '2026-12-20T15:01:00.000Z' });
    assert.equal(failed.ok, false);
    assert.match(failed.error, /keep list/);
    assert.match(sweepDigestText({ plan: plan('2026-12-13T15:04:00.000Z', []), written: '2026-12-13T15:05:00.000Z', planName: 'p.json' }), /No earlier plan here yet/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

// ---------- File Kingdom's file scan ----------

test('File Kingdom\'s file scan runs from the file-master folder beside the hub, read only, through File Master\'s own digest tool', async () => {
  assert.deepEqual([FM.id, FM.day, FM.hour, FM.when], ['file-master', 0, 17, 'Sundays, 17:00'], 'two hours before its weekly task reads it (Sundays, 19:00)');
  assert.equal(new Date(slotBefore(MONDAY, FM.day, FM.hour)).toISOString(), '2026-12-07T00:00:00.000Z', 'Sunday 17:00 MST');
  assert.equal(homeOf(FM, root), resolve(root, '..', 'file-master'));
  assert.equal(homeOf(CLICK, root), root, 'the farm\'s own tools run from the hub');
  const { dir, data } = farm();
  try {
    const folder = join(data, ...FM.folder);
    assert.deepEqual(FM.args({ folder, stamp: '20261213' }), ['--scan', '--digest', join(folder, 'file-master-weekly-20261213.md')]);
    assert.ok(!FM.token, 'no GitHub sign-in: the scan reads this PC only');
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, 'file-master-weekly-20261213.md'), "# File Kingdom's weekly file scan\n\n- This scan: 2026-12-13_1700\n");
    const log = 'File Master scan 2026-12-13_1700\nfile-master-weekly: scan 2026-12-13_1700, 920 findings (89 high), 3 new since 2026-12-06_1700; digest: x\n';
    const done = await FM.finish({ folder, stamp: '20261213', code: 0, log, written: '2026-12-14T00:20:00.000Z' });
    assert.equal(done.ok, true);
    assert.match(done.text, /^# File Kingdom's weekly file scan/);
    assert.equal(done.summary, 'scan 2026-12-13_1700, 920 findings (89 high), 3 new since 2026-12-06_1700');
    const failed = await FM.finish({ folder, stamp: '20261220', code: 1, log: 'file-master-weekly: the scan stopped (exit 1). Nothing was written.\n', written: '2026-12-21T00:05:00.000Z' });
    assert.deepEqual(failed, { ok: false, error: 'file-master-weekly: the scan stopped (exit 1). Nothing was written.' });
    const stale = await FM.finish({ folder, stamp: '20261213', code: 1, log: '', written: '2026-12-14T00:20:00.000Z' });
    assert.equal(stale.ok, false, 'a digest left by an earlier try does not count when this run failed');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('a tool from another pet\'s folder runs in that folder, and is skipped where that folder is not on this PC', async () => {
  const { dir, hub, data } = farm();
  const pet = join(dir, 'pet');
  mkdirSync(pet, { recursive: true });
  writeFileSync(join(pet, 'where.mjs'), [
    "import { mkdirSync, writeFileSync } from 'node:fs';",
    "import { join } from 'node:path';",
    "const out = process.argv[process.argv.indexOf('--out') + 1];",
    'mkdirSync(out, { recursive: true });',
    "writeFileSync(join(out, 'cwd.txt'), process.cwd());",
  ].join('\n'));
  const away = { ...standIn('away'), home: '../nowhere' };
  const there = { ...standIn('there'), home: '../pet', script: 'where.mjs',
    finish: async ({ folder, stamp, code }) => (code === 0 ? { ok: true, text: readFileSync(join(folder, stamp, 'cwd.txt'), 'utf8'), summary: 'ran' } : { ok: false, error: String(code) }) };
  const t = timedTools({ root: hub, dataRoot: data, tools: [away, there], now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR });
  try {
    assert.deepEqual(t.status().tools.map((x) => [x.id, x.here]), [['away', false], ['there', true]]);
    t.look();
    assert.equal(t.status().running, 'there', 'the one whose folder is missing is skipped; the next one runs');
    await until(() => stateOf(data).tools.there?.finished);
    assert.equal(readFileSync(join(data, 'farm', 'there', 'there-digest.md'), 'utf8').toLowerCase(), pet.toLowerCase(), 'it ran in its own folder');
    assert.equal(stateOf(data).tools.away, undefined, 'nothing is noted for a tool that is not on this PC');
  } finally { await calm(t, dir); rmSync(dir, { recursive: true, force: true }); }
});

test('a pet folder that is not on this PC is skipped; a folder that is here without its script fails, and its digest says so', async () => {
  const { dir, hub, data } = farm();
  mkdirSync(join(dir, 'pet'), { recursive: true });
  const away = { ...standIn('away'), home: '../nowhere' };
  const broken = { ...standIn('broken'), home: '../pet', script: 'scripts/gone.mjs' };
  const lost = { ...standIn('lost'), script: 'scripts/lost.mjs' };
  const t = timedTools({ root: hub, dataRoot: data, tools: [away, broken, lost], now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR });
  try {
    assert.deepEqual(t.status().tools.map((x) => [x.id, x.here, x.place]), [['away', false, 'absent'], ['broken', false, 'missing'], ['lost', false, 'missing']]);
    // An earlier week's digest, which a broken install must not leave standing.
    mkdirSync(join(data, 'farm', 'broken'), { recursive: true });
    writeFileSync(join(data, 'farm', 'broken', 'broken-digest.md'), '# broken made it\n');
    t.look();
    const s = stateOf(data).tools.broken;
    assert.deepEqual([s.running, s.ok, s.tries], [false, false, 1], 'a failed try, tried again in an hour');
    assert.equal(s.error, 'its script is missing: scripts/gone.mjs in the pet folder');
    assert.match(readFileSync(join(data, 'farm', 'broken', 'broken-digest.md'), 'utf8'), /did not finish[\s\S]*its script is missing: scripts\/gone\.mjs in the pet folder[\s\S]*Tries this week: 1 of 3/);
    assert.equal(t.status().running, null);
    t.look();
    assert.equal(stateOf(data).tools.lost.error, 'its script is missing: scripts/lost.mjs in the hub folder', 'the hub\'s own tools too');
    assert.equal(stateOf(data).tools.away, undefined, 'the absent pet folder: skipped, nothing noted');
  } finally { await calm(t, dir); rmSync(dir, { recursive: true, force: true }); }
});

// ---------- Where they run, and who reads them ----------

test('the Flash Audit helper runs them only when asked, and GET /timed says so', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'timed-helper-'));
  const get = async (server) => (await fetch(`http://127.0.0.1:${server.address().port}/timed`)).json();
  const off = createHelper({ root, data: join(dir, 'off') });
  const on = createHelper({ root, data: join(dir, 'on'), timed: true, timedOptions: { dataRoot: join(dir, 'data'), tools: [], firstMs: HOUR, everyMs: HOUR } });
  try {
    await new Promise((r) => off.server.listen(0, '127.0.0.1', r));
    await new Promise((r) => on.server.listen(0, '127.0.0.1', r));
    const a = await get(off.server);
    assert.equal(a.on, false);
    const b = await get(on.server);
    assert.equal(b.on, true);
    assert.deepEqual(b.tools, []);
    assert.equal(off.timed, null);
  } finally {
    await new Promise((r) => off.server.close(r));
    await new Promise((r) => on.server.close(r));
    rmSync(dir, { recursive: true, force: true });
  }
});

test('a full Flash Audit Run waits while a timed tool runs, and while a run the last helper left may still be going', async (tc) => {
  const { dir, hub, data } = farm();
  // A stand-in auditor that writes an empty ledger at once.
  mkdirSync(join(hub, 'scripts'), { recursive: true });
  writeFileSync(join(hub, 'scripts', 'fake-auditor.mjs'), "import { mkdirSync, writeFileSync } from 'node:fs';\nmkdirSync(process.argv[2], { recursive: true });\nwriteFileSync(process.argv[2] + '/ledger.json', '[]');\n");
  const limit = limitByHand();
  // Its timed tools' runs are started through a spawn that keeps their handles too (calm).
  const kids = [];
  const h = createHelper({ root: hub, data: join(dir, 'audit'), auditor: 'scripts/fake-auditor.mjs', timed: true,
    timedOptions: { dataRoot: data, tools: [standIn('weekly', { sleep: 120000 })], now: () => MONDAY, tokenOf: () => null, after: limit.after, firstMs: HOUR, everyMs: HOUR,
      spawnImpl: keepIn(kids) } });
  Object.assign(h.timed, { kids });
  let left = null;
  tc.after(cleanUp(dir, () => { if (!left) return null; left.kill('SIGKILL'); return ended(left); }, () => calm(h.timed, dir), () => new Promise((r) => h.server.close(r)), () => reap(dir, [outOf(data, 'weekly'), join(dir, 'left')])));
  await new Promise((r) => h.server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${h.server.address().port}`;
  // Asked as a page this PC serves would ask (the helper's own address stands in for it).
  const post = async () => { const r = await fetch(`${base}/run`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: base }, body: JSON.stringify({ check: 'A55' }) }); return { code: r.status, ...(await r.json()) }; };
  const audited = async () => { await until(() => !h.state.running, 30000, 'the full Run finished'); assert.equal(h.state.exit, 0, h.state.error || 'it ran'); };
  // The timed tool first: a full Run waits, and says on what.
  await h.timed.look();
  assert.equal(h.timed.status().running, 'weekly');
  const busy = await post();
  assert.deepEqual([busy.code, busy.ok, busy.busy, busy.running], [409, false, true, false]);
  assert.equal(busy.error, "A full Run cannot start now: The Farm's timed tools are running Stand-in weekly. Press Run again later.");
  assert.equal(h.run('A55'), false, 'run() itself waits too');
  assert.match((await (await fetch(`${base}/timed`)).json()).held, /^The Farm's timed tools are running Stand-in weekly$/, 'GET /timed says why');
  limit.fire();
  await until(() => stateOf(data).tools.weekly?.running === false, 30000, 'the timed run ended');
  assert.equal(h.timed.working(), null);
  assert.equal((await post()).code, 202, 'once it is over, a full Run starts');
  await audited();
  // A run the last helper left, whose first process is still going: a full Run waits before the first look, and after it.
  const script = join(hub, 'stand-in.mjs');
  const spawned = Date.now();
  left = spawn(process.execPath, [script, '--out', join(dir, 'left'), '--exit', '0', '--sleep', '120000'], { stdio: 'ignore' });
  const s = stateOf(data);
  s.tools.weekly = { ...s.tools.weekly, running: true, finished: null, error: null, pid: left.pid, spawned, script };
  writeFileSync(join(data, ...TIMED_STATE), JSON.stringify(s));
  assert.equal(h.timed.working(), "The Farm's timed tools have not yet checked whether a run of Stand-in weekly that the last helper left is still going");
  await h.timed.look();
  assert.equal(h.timed.working(), 'a run of Stand-in weekly that the last helper left is still going');
  assert.match((await post()).error, /^A full Run cannot start now: a run of Stand-in weekly that the last helper left is still going\./);
  left.kill('SIGKILL');
  await ended(left);
  await h.timed.look();
  assert.equal(stateOf(data).tools.weekly.running, false, 'over once it has ended');
  assert.equal((await post()).code, 202, 'and a full Run starts');
  await audited();
  // One decision: a full Run the timed tools let start, starts, and /run says so, even if they would hold the next
  // request (ChatGPT's review of hub #618, round 2, Should fix 8).
  const working = h.timed.working;
  let calls = 0;
  h.timed.working = () => (calls++ === 0 ? null : 'a timed tool that started just after');
  try {
    const started = await post();
    assert.deepEqual([started.code, started.ok, started.running, calls], [202, true, true, 1], 'the timed tools were asked once');
    await audited();
  } finally { h.timed.working = working; }
  // State that cannot be read: whether a run is going cannot be told, so a full Run waits.
  writeFileSync(join(data, ...TIMED_STATE), '{ not json');
  assert.match((await post()).error, /^A full Run cannot start now: The Farm's timed tools cannot read their state/);
  const page = readFileSync(join(root, 'apps', 'flash-audit-control-20261108.js'), 'utf8');
  assert.match(page, /if \(!j\.ok && j\.busy\) \{ button\.disabled = false; say\(id, j\.error/, 'the page shows the helper\'s reason, and Run can be pressed again');
});

test('the weekly click test task only reads the digest; the map and the helper say who runs what, and when', () => {
  const task = readFileSync(join(root, 'scheduled-tasks', 'farm-click-check-weekly', 'SKILL.md'), 'utf8');
  assert.ok(task.includes(CLICK_DIGEST), 'the weekly task reads the digest');
  assert.match(task, /no shell command/i, 'a scheduled run has nobody there to approve one (finding E4)');
  assert.doesNotMatch(task, /Write tool|gh auth token|npm ci|git -c|clone/, 'no file written, no clone, no command');
  const map = JSON.parse(readFileSync(join(root, 'system-map.json'), 'utf8'));
  const node = (id) => map.nodes.find((n) => n.id === id);
  assert.match(node('click-check').cadence, /Saturdays, 08:00/);
  assert.match(node('branch-sweeper').cadence, /Sundays, 08:00/);
  assert.match(node('click-check-round').job, /digest/);
  assert.match(node('branch-sweep-round').job, /digest/);
  assert.match(node('click-check-round').cadence, /Saturdays, 10:00/, 'the trick keeps its own time, two hours after the run');
  const pets = JSON.parse(readFileSync(join(root, 'pets.json'), 'utf8'));
  assert.match(pets.helpers['flash-audit'].job, /click test \(Saturdays, 08:00\), GitHub Aquarium's branch sweep \(Sundays, 08:00\) and File Kingdom's file scan \(Sundays, 17:00\)/);
  assert.match(node('file-scan').cadence, /Sundays, 17:00/);
  assert.match(node('weekly-organizing-proposal').job, /reads only the digest/);
  assert.match(node('weekly-organizing-proposal').does, /reads the digest of that day's 17:00 file scan/, 'its short line, on the program page, too (ChatGPT\'s review of hub #618, round 1)');
  assert.doesNotMatch(node('weekly-organizing-proposal').does, /scans/);
  assert.match(node('weekly-organizing-proposal').cadence, /Sundays, 19:00/, 'the trick keeps its own time, two hours after the scan');
  assert.equal(node('file-scan-digest')?.of, 'file-kingdom', 'File Master\'s digest tool is on the map, under its pet');
  assert.ok([SWEEP_DIGEST, CLICK_DIGEST, FILE_MASTER_DIGEST].every((n) => n.endsWith('-20261207.md')), 'fixed names, dated the day they began');
});

test('a test\'s teardown stops a run still going when its wait is over through the handle the test keeps, never by its number, and then says so', async (tc) => {
  const { dir, hub, data } = farm();
  // A stand-in that never looks for its lifeline, so it goes on once teardown has removed it; it notes itself (reap).
  writeFileSync(join(hub, 'deaf.mjs'), STAND_IN.replace(LIVE, ''));
  const stops = [];
  const t = timedTools({ root: hub, dataRoot: data, tools: [{ ...standIn('deaf', { sleep: 120000 }), script: 'deaf.mjs' }], now: () => MONDAY, tokenOf: () => null,
    firstMs: HOUR, everyMs: HOUR, stopImpl: (pid) => { stops.push(pid); return true; } });
  // If the wait below runs out before it has noted itself, reap sees no process, and it would go on after its folder is
  // removed. So this test's own cleanup is calm's first: it stops that run through its handle, and waits until the run
  // has ended (ChatGPT's review of hub #618, round 5, Should fix 2).
  tc.after(cleanUp(dir, () => calm(t, dir), () => reap(dir, [outOf(data, 'deaf')])));
  await t.look();
  await until(() => notedIn(outOf(data, 'deaf')).length > 0, 30000, 'started, and noted itself');
  // Teardown's wait is over while the run still goes (ChatGPT's review of hub #618, round 4, Should fix 5).
  await assert.rejects(calm(t, dir, 500), (e) => /a run of deaf was still going 0\.5 seconds after the test's lifeline was removed(\n|$)/.test(e.message));
  const [c] = t.kids;
  assert.ok(c.exitCode !== null || c.signalCode !== null, 'its first process was stopped through the handle the test keeps');
  assert.deepEqual(stops, [], 'never by its number: the helper was stopped only once it had noted that run as over');
  assert.deepEqual([t.status().running, stateOf(data).tools.deaf.running], [null, false]);
});

test('a test\'s cleanup removes its folder only once what the test started has ended: while a program may still run in it, the folder stays, and the failure says so', async (tc) => {
  const { dir, hub, data } = farm();
  // A first process that is only an object, which Node's own kill does not reach: it has not ended when teardown's wait
  // for that is over (ChatGPT's review of hub #618, round 6, on round 5's Should fix 2).
  const stops = [], kid = Object.assign(new EventEmitter(), { pid: 4242, exitCode: null, signalCode: null, kill: () => false });
  const exits = () => { kid.signalCode = 'SIGKILL'; kid.emit('exit', null, 'SIGKILL'); };
  const t = timedTools({ root: hub, dataRoot: data, tools: [standIn('stays')], now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR, spawnImpl: () => kid,
    stopImpl: (pid) => { stops.push(pid); return true; } }); // never the real one: that number is not this test's
  // Its run is over by then even if this test fails, so that no time limit's timer keeps the test's process waiting.
  tc.after(async () => { exits(); await t.stop(); rmSync(dir, { recursive: true, force: true }); });
  const steps = [];
  const clean = cleanUp(dir, () => calm(t, dir, 100), () => { steps.push('the next step'); });
  await t.look();
  assert.equal(t.status().running, 'stays');
  const failure = await clean().then(() => null, (e) => e);
  assert.ok(existsSync(hub), 'its folder stays while that program has not ended');
  assert.match(String(failure?.message), /^the test's folder, timed-tools-\w+, stays, since its cleanup failed: a run of stays was still going .* did not end through the handle the test keeps/);
  assert.deepEqual([existsSync(join(dir, 'life')), steps], [false, ['the next step']], 'its lifeline is gone, and the steps after the one that failed ran too');
  // Once it has ended, the same cleanup removes the folder.
  exits();
  await clean();
  assert.deepEqual([existsSync(dir), stops], [false, []]);
});
