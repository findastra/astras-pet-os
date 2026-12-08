// The Farm's timed tools (card 511, finding E4, 2026-12-07): weekly times in Astra's time zone, the due rule, one run at
// a time, tries and the time limit, each run in a box with every process it starts (a job object on Windows, a process
// group elsewhere), the digests, File Kingdom's scan run from its own folder, and the weekly tasks that only read them.
// Stand-in scripts and made-up reports and plans only: no browser, no network, no GitHub, no real scan.
// Claude Opus 5.5 (claude-opus-5-5), 2026-12-07.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as cc from '../scripts/click-check-20261019.mjs';
import { PLAN_SCHEMA } from '../scripts/branch-sweeper-20261114.mjs';
import { CLICK_CHECK_DIRS, CLICK_CHECK_FOLDER, newestReport } from '../scripts/flash-click-check-20261203.mjs';
import { createHelper } from '../scripts/flash-audit-helper-20261108.mjs';
import {
  CLICK_DIGEST, FILE_MASTER_DIGEST, MAX_TRIES, SWEEP_DIGEST, TIMED_SCHEMA, TIMED_STATE, TIMED_TOOLS, TRY_AGAIN_MS,
  clickDigestText, createTimedTools, denverDay, groupAlive, homeOf, isDue, openBox, slotBefore, sweepDigestText,
} from '../scripts/timed-tools-20261207.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(ok, ms = 30000) { for (let t = 0; t < ms && !ok(); t += 25) await wait(25); assert.ok(ok(), 'waited too long'); }
const HOUR = 3600000;
const [CLICK, SWEEP, FM] = TIMED_TOOLS;

// A stand-in for a weekly tool: writes the token it was given into its out folder, and the script policy PowerShell
// would hand its programs, can sleep, and exits as told.
const STAND_IN = [
  "import { mkdirSync, writeFileSync } from 'node:fs';",
  "import { join } from 'node:path';",
  'const arg = (k) => process.argv[process.argv.indexOf(k) + 1];',
  "mkdirSync(arg('--out'), { recursive: true });",
  "writeFileSync(join(arg('--out'), 'made.txt'), process.env.GITHUB_TOKEN || 'none');",
  "writeFileSync(join(arg('--out'), 'policy.txt'), process.env.PSExecutionPolicyPreference || 'unset');",
  "console.error('stand-in says hello');",
  "setTimeout(() => process.exit(Number(arg('--exit'))), Number(arg('--sleep')));",
].join('\n');
// A stand-in that starts processes of its own, as the click test starts Edge and File Master's scan starts PowerShell:
// a node kid that starts a node grandkid (three generations); one more node process, which on Windows is started
// detached, outside Node's own job; and on Windows a PowerShell that starts ping, a program that a program which is not
// Node started. Once all are up it writes their numbers to tree.json, then waits, or ends (--then exit), leaving them.
const TREE = [
  "import { spawn } from 'node:child_process';",
  "import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';",
  "import { join } from 'node:path';",
  "const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };",
  "const out = arg('--out');",
  'mkdirSync(out, { recursive: true });',
  "const win = process.platform === 'win32';",
  "const grandkidFile = join(out, 'grandkid.txt');",
  "const pingFile = join(out, 'ping.txt');",
  "const kid = spawn(process.execPath, ['-e', \"const g = require('node:child_process').spawn(process.execPath, ['-e', 'setTimeout(() => {}, 120000)'], { stdio: 'ignore' }); require('node:fs').writeFileSync(process.argv[1], String(g.pid)); setTimeout(() => {}, 120000);\", grandkidFile], { stdio: 'ignore' });",
  "const far = spawn(process.execPath, ['-e', 'setTimeout(() => {}, 120000)'], { stdio: 'ignore', detached: win });",
  'far.unref();',
  "if (win) spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', \"$p = Start-Process -FilePath ping.exe -ArgumentList '-n','120','127.0.0.1' -NoNewWindow -PassThru; Set-Content -LiteralPath $env:PING_FILE -Value $p.Id; Wait-Process -Id $p.Id\"], { stdio: 'ignore', env: { ...process.env, PING_FILE: pingFile } });",
  "const num = (f) => { try { return Number(readFileSync(f, 'utf8').trim()) || 0; } catch { return 0; } };",
  'const up = setInterval(() => {',
  '  const grandkid = num(grandkidFile), ping = win ? num(pingFile) : -1;',
  '  if (!grandkid || !ping) return;',
  '  clearInterval(up);',
  "  writeFileSync(join(out, 'tree.json'), JSON.stringify({ tool: process.pid, kid: kid.pid, grandkid, far: far.pid, ...(win ? { ping } : {}) }));",
  "  if (arg('--then') === 'exit') process.exit(0); else setTimeout(() => {}, 120000);",
  '}, 25);',
].join('\n');
function farm() {
  const dir = mkdtempSync(join(tmpdir(), 'timed-tools-'));
  const hub = join(dir, 'hub');
  mkdirSync(hub, { recursive: true });
  writeFileSync(join(hub, 'stand-in.mjs'), STAND_IN);
  writeFileSync(join(hub, 'tree.mjs'), TREE);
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
    ? { ok: true, text: `# ${id} made it\ntoken: ${readFileSync(join(folder, stamp, 'made.txt'), 'utf8')}\npolicy: ${readFileSync(join(folder, stamp, 'policy.txt'), 'utf8')}\nlog: ${log.trim()}\n`, summary: 'made' }
    : { ok: false, error: `the stand-in stopped (${code})` }),
});
const stateOf = (data) => { try { return JSON.parse(readFileSync(join(data, ...TIMED_STATE), 'utf8')); } catch { return { tools: {} }; } };
const treeTool = (id, then = null) => ({ ...standIn(id), script: 'tree.mjs',
  args: ({ folder, stamp }) => ['--out', join(folder, stamp), ...(then ? ['--then', then] : [])],
  finish: async ({ code }) => (code === 0 ? { ok: true, text: `# ${id} ended\n`, summary: 'ended' } : { ok: false, error: `the tree stopped (${code})` }) });
// The processes a tree stand-in started, once all are up (its out folder is Monday's), and which of them still run.
const treeOf = (data, id) => { try { return JSON.parse(readFileSync(join(data, 'farm', id, '20261207', 'tree.json'), 'utf8')); } catch { return null; } };
const stillUp = (tree) => Object.entries(tree || {}).filter(([, pid]) => running(pid)).map(([name]) => name);
const reap = (tree) => { for (const pid of Object.values(tree || {})) if (pid > 0 && running(pid)) { try { process.kill(pid, 'SIGKILL'); } catch { /* gone */ } } };
// The time limit, fired by the test once everything is up, instead of by a clock that may beat a slow start.
const limitByHand = () => { const timer = { fire: null, after: (ms, fn) => { timer.fire = fn; return () => { timer.fire = null; }; } }; return timer; };
const BOX = process.platform === 'win32' ? 'job' : 'group';
// Monday 2026-12-07, 02:42 in Denver: Saturday's and Sunday's times have passed.
const MONDAY = Date.parse('2026-12-07T09:42:00Z');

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
  const t = createTimedTools({ root: hub, dataRoot: data, tools: [standIn('one')], now: () => MONDAY, tokenOf: () => 'tok', firstMs: HOUR, everyMs: HOUR });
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
    assert.ok(digest.includes(`policy: ${process.env.PSExecutionPolicyPreference || 'unset'}`),
      'the tool gets the helper\'s own environment, not the one PowerShell gives the box keeper');
    assert.ok(existsSync(join(data, 'farm', 'one', 'one-run-20261207.log')), 'its log stays beside it');
    t.look();
    assert.equal(t.status().running, null, 'done this week: not again');
  } finally { await t.stop(); rmSync(dir, { recursive: true, force: true }); }
});

test('one tool at a time, never during a full Flash Audit Run', async () => {
  const { dir, hub, data } = farm();
  let busy = true;
  const t = createTimedTools({ root: hub, dataRoot: data, tools: [standIn('a', { sleep: 400 }), standIn('b')], now: () => MONDAY, tokenOf: () => null, busy: () => busy, firstMs: HOUR, everyMs: HOUR });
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
  } finally { await t.stop(); rmSync(dir, { recursive: true, force: true }); }
});

test('a run that fails leaves a note for the weekly task, and is tried again an hour later, three times at most', async () => {
  const { dir, hub, data } = farm();
  let now = MONDAY;
  const t = createTimedTools({ root: hub, dataRoot: data, tools: [standIn('bad', { exit: 2 })], now: () => now, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR });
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
  } finally { await t.stop(); rmSync(dir, { recursive: true, force: true }); }
});

// ---------- Each run in a box, with every process it starts ----------

test('a run past its time limit is stopped with everything in its box, before it is noted as done', async () => {
  const { dir, hub, data } = farm();
  const limit = limitByHand();
  const t = createTimedTools({ root: hub, dataRoot: data, tools: [treeTool('slow')], now: () => MONDAY, tokenOf: () => null, after: limit.after, firstMs: HOUR, everyMs: HOUR });
  let tree = null;
  try {
    t.look();
    assert.equal(stateOf(data).tools.slow.box, BOX, 'a box of its own: a job object on Windows, a process group elsewhere');
    await until(() => treeOf(data, 'slow'));
    tree = treeOf(data, 'slow');
    assert.deepEqual(stillUp(tree), Object.keys(tree), 'the tool and everything it started are running');
    limit.fire(); // only once all of it is up
    await until(() => stateOf(data).tools.slow?.finished);
    const s = stateOf(data).tools.slow;
    assert.equal(s.running, false);
    assert.match(s.error, /still going after/);
    assert.deepEqual(stillUp(tree), [], 'all of it had stopped before the run was noted as done');
    assert.equal(t.status().running, null);
  } finally { await t.stop(); reap(tree); rmSync(dir, { recursive: true, force: true }); }
});

test('stopping the helper stops a run with everything in its box', async () => {
  const { dir, hub, data } = farm();
  const t = createTimedTools({ root: hub, dataRoot: data, tools: [treeTool('cut')], now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR });
  let tree = null;
  try {
    t.look();
    await until(() => treeOf(data, 'cut'));
    tree = treeOf(data, 'cut');
    await t.stop();
    assert.deepEqual(stillUp(tree), [], 'all of it stopped before the run was noted');
    const s = stateOf(data).tools.cut;
    assert.equal(s.running, false);
    assert.match(s.error, /helper stopped, so the run was stopped too/);
  } finally { await t.stop(); reap(tree); rmSync(dir, { recursive: true, force: true }); }
});

test('a tool that ends but leaves programs running: they are stopped before the run is noted, and its own exit code counts', async () => {
  const { dir, hub, data } = farm();
  const said = [];
  const t = createTimedTools({ root: hub, dataRoot: data, tools: [treeTool('leaves', 'exit')], now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR, log: (l) => said.push(l) });
  let tree = null;
  try {
    t.look();
    await until(() => stateOf(data).tools.leaves?.finished);
    tree = treeOf(data, 'leaves');
    assert.ok(tree, 'everything was up before the tool ended');
    assert.deepEqual(stillUp(tree), [], 'nothing it left was still running when the run was noted');
    assert.ok(said.some((l) => /^leaves: it ended, and .+ still running; .+ stopped with its box$/.test(l)), said.join('\n'));
    const s = stateOf(data).tools.leaves;
    assert.deepEqual([s.running, s.ok, s.code], [false, true, 0], 'it ended well by itself; what it left does not make it fail');
  } finally { await t.stop(); reap(tree); rmSync(dir, { recursive: true, force: true }); }
});

test('a run whose box will not empty stays running, each look tries again, and nothing else starts until it is empty', async () => {
  const { dir, hub, data } = farm();
  const said = [];
  const limit = limitByHand();
  // The box itself is a stand-in here: its processes "will not stop" until the test says they have.
  let held = null;
  const boxImpl = (opts, on) => {
    if (!opts.script.endsWith('tree.mjs')) return openBox(opts, on);
    held = { on, stops: 0, retries: 0 };
    on.started();
    return { kind: BOX, group: null, stop() { held.stops++; on.stuck(2); }, retry() { held.retries++; on.stuck(2); } };
  };
  const t = createTimedTools({ root: hub, dataRoot: data, tools: [treeTool('stuck'), standIn('next')], now: () => MONDAY, tokenOf: () => null, after: limit.after, firstMs: HOUR, everyMs: HOUR,
    log: (l) => said.push(l), boxImpl });
  try {
    t.look();
    limit.fire();
    assert.equal(held.stops, 1, 'the time limit stopped it');
    assert.ok(said.includes('stuck: 2 processes of the run would not stop yet; nothing else starts until its box is empty'), said.join('\n'));
    assert.equal(stateOf(data).tools.stuck.running, true, 'still running while its box is not empty');
    t.look();
    assert.equal(held.retries, 1, 'each look tries again');
    assert.equal(t.status().running, 'stuck', 'the next tool waits');
    assert.equal(stateOf(data).tools.next, undefined);
    held.on.stopped(); // now nothing of it is left
    await until(() => stateOf(data).tools.stuck.running === false);
    assert.match(stateOf(data).tools.stuck.error, /still going after/);
    t.look();
    assert.equal(t.status().running, 'next', 'and the next tool may start');
    await until(() => stateOf(data).tools.next?.finished);
  } finally { await t.stop(); rmSync(dir, { recursive: true, force: true }); }
});

test('a run that cannot start in a box fails, says why, and is tried again an hour later', async () => {
  const { dir, hub, data } = farm();
  const t = createTimedTools({ root: hub, dataRoot: data, node: join(dir, 'no-such-node.exe'), tools: [standIn('boxless')], now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR });
  try {
    t.look();
    await until(() => stateOf(data).tools.boxless?.finished);
    const s = stateOf(data).tools.boxless;
    assert.deepEqual([s.running, s.ok, s.tries], [false, false, 1]);
    assert.match(s.error, process.platform === 'win32' ? /^the run's box could not be made: the gate could not start/ : /ENOENT/);
    assert.ok(s.next, 'tried again in an hour');
    assert.match(readFileSync(join(data, 'farm', 'boxless', 'boxless-digest.md'), 'utf8'), /did not finish/);
    assert.ok(!existsSync(join(data, 'farm', 'boxless', '20261207', 'made.txt')), 'nothing of it ran');
  } finally { await t.stop(); rmSync(dir, { recursive: true, force: true }); }
});

test('a run never outlives its helper on Windows; elsewhere the next helper waits until what is left of it ends', async () => {
  const { dir, hub, data } = farm();
  // A helper of its own, running the tree through the timed tools as the Flash Audit helper does, then stopped from
  // outside the way Startup Star restarts helpers (Process.Kill on Windows).
  writeFileSync(join(hub, 'helper.mjs'), [
    `import { createTimedTools } from ${JSON.stringify(pathToFileURL(join(root, 'scripts', 'timed-tools-20261207.mjs')).href)};`,
    "import { join } from 'node:path';",
    'const [hub, data] = process.argv.slice(2);',
    "const tool = { id: 'left', name: 'Stand-in left', owner: 'The Farm', when: 'Saturdays, 08:00', day: 6, hour: 8, folder: ['farm', 'left'], script: 'tree.mjs', digest: 'left-digest.md',",
    "  args: ({ folder, stamp }) => ['--out', join(folder, stamp)], finish: async () => ({ ok: true, text: 'x', summary: 'x' }) };",
    `createTimedTools({ root: hub, dataRoot: data, tools: [tool], now: () => ${MONDAY}, tokenOf: () => null, firstMs: 3600000, everyMs: 3600000 }).look();`,
    'setInterval(() => {}, 60000);',
  ].join('\n'));
  const helper = spawn(process.execPath, [join(hub, 'helper.mjs'), hub, data], { stdio: 'ignore' });
  const u = createTimedTools({ root: hub, dataRoot: data, tools: [treeTool('left'), standIn('old')], now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR });
  let tree = null, group = 0;
  try {
    await until(() => treeOf(data, 'left'));
    tree = treeOf(data, 'left');
    group = stateOf(data).tools.left.group || 0;
    // A run noted by a helper from before boxes, too.
    const s0 = stateOf(data);
    s0.tools.old = { slot: s0.tools.left.slot, tries: 1, running: true, started: '2026-12-07T09:00:00.000Z' };
    writeFileSync(join(data, ...TIMED_STATE), JSON.stringify(s0));
    helper.kill('SIGKILL');
    if (process.platform === 'win32') {
      // Node's own job ended the box keeper with the helper, and Windows ended the box with its keeper.
      await until(() => stillUp(tree).length === 0, 15000);
      u.look();
    } else {
      await new Promise((r) => helper.on('exit', r));
      assert.ok(running(tree.tool) && groupAlive(group), 'its own process group outlives the helper');
      u.look();
      assert.equal(stateOf(data).tools.left.running, true, 'it is left alone');
      assert.equal(u.status().running, null, 'and nothing starts while it goes on');
      process.kill(-group, 'SIGKILL');
      await until(() => !groupAlive(group));
      u.look();
    }
    const s = stateOf(data).tools;
    assert.deepEqual([s.left.running, s.old.running], [false, false]);
    assert.equal(s.left.error, process.platform === 'win32' ? 'the helper stopped before the run finished, and Windows ended the run with its box' : 'the helper stopped before the run finished');
    assert.equal(s.old.error, 'the helper stopped before the run finished', 'a run noted before boxes is just noted');
    assert.equal(u.status().running, null, 'each counts as a try, and the next one waits an hour');
  } finally {
    await u.stop();
    try { helper.kill('SIGKILL'); } catch { /* gone */ }
    if (group && process.platform !== 'win32') { try { process.kill(-group, 'SIGKILL'); } catch { /* gone */ } }
    reap(tree);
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
  const t = createTimedTools({ root: hub, dataRoot: data, tools: [away, there], now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR });
  try {
    assert.deepEqual(t.status().tools.map((x) => [x.id, x.here]), [['away', false], ['there', true]]);
    t.look();
    assert.equal(t.status().running, 'there', 'the one whose folder is missing is skipped; the next one runs');
    await until(() => stateOf(data).tools.there?.finished);
    assert.equal(readFileSync(join(data, 'farm', 'there', 'there-digest.md'), 'utf8').toLowerCase(), pet.toLowerCase(), 'it ran in its own folder');
    assert.equal(stateOf(data).tools.away, undefined, 'nothing is noted for a tool that is not on this PC');
  } finally { await t.stop(); rmSync(dir, { recursive: true, force: true }); }
});

test('a pet folder that is not on this PC is skipped; a folder that is here without its script fails, and its digest says so', async () => {
  const { dir, hub, data } = farm();
  mkdirSync(join(dir, 'pet'), { recursive: true });
  const away = { ...standIn('away'), home: '../nowhere' };
  const broken = { ...standIn('broken'), home: '../pet', script: 'scripts/gone.mjs' };
  const lost = { ...standIn('lost'), script: 'scripts/lost.mjs' };
  const t = createTimedTools({ root: hub, dataRoot: data, tools: [away, broken, lost], now: () => MONDAY, tokenOf: () => null, firstMs: HOUR, everyMs: HOUR });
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
  } finally { await t.stop(); rmSync(dir, { recursive: true, force: true }); }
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
  assert.match(node('weekly-organizing-proposal').cadence, /Sundays, 19:00/, 'the trick keeps its own time, two hours after the scan');
  assert.equal(node('file-scan-digest')?.of, 'file-kingdom', 'File Master\'s digest tool is on the map, under its pet');
  assert.ok([SWEEP_DIGEST, CLICK_DIGEST, FILE_MASTER_DIGEST].every((n) => n.endsWith('-20261207.md')), 'fixed names, dated the day they began');
});
