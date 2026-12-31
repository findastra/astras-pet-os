// The Farm's timed tools (card 511, finding E4, 2026-12-07; Astra, 2026-12-07: "do everything else for me"). Two weekly
// Claude scheduled tasks stopped at their first permission prompt every week, the click test on Saturdays (11-21, 11-28,
// 12-05) and the branch sweep on Sundays (11-22, 11-29, 12-06): a scheduled run has nobody there to approve a command.
// So their mechanical part runs here, inside the Flash Audit helper that Startup Star starts at sign-in, the way the
// Friendly Farmer's walk already does the Flash Audit's (hub #476, #567). At its time each week a timed tool runs, list
// only, and writes a digest in short lines; the weekly task only Reads the digest, runs no command and writes no file.
//   click-check   The Farm's click test (scripts/click-check-20261019.mjs), Saturdays 08:00 (its task reads at 10:00).
//                 Its report goes to Documents\Astra's PetOS Data\astras-pet-os\click-check\<day>\, not to Temp, which
//                 Windows empties; the Flash Audit's rows A10, A48 and A59 read it there (flash-click-check-20261203.mjs).
//   branch-sweep  GitHub Aquarium's branch-sweeper (scripts/branch-sweeper-20261114.mjs), list only, Sundays 08:00 (its
//                 task reads at 10:00). The plan and the digest stay in Documents\Astra's PetOS Data\github-aquarium:
//                 they name private repos. It never runs --apply or --undo: deleting waits for Astra's yes in chat.
//   file-master   File Kingdom's file scan, read only, through File Master's own digest tool (file-master
//                 scripts/file-master-weekly-20261207.mjs --scan, run from the file-master folder beside this one),
//                 Sundays 17:00 (its task reads at 19:00). The scan's report stays in file-master's reports\ folder and
//                 the digest in Documents\Astra's PetOS Data\file-master. Git runs with its optional locks off. It moves,
//                 renames and deletes nothing: the plan waits for Astra's yes in chat.
// A tool from another pet's folder runs only where that folder is on this PC; elsewhere it is skipped. A tool whose folder
// is here but whose script is not fails, and its digest says so (Codex's review of hub #618, round 1).
// A tool whose time has passed runs at the next look (every five minutes), so a PC that was off on Saturday morning runs
// it when it is back. One tool at a time, never during a full Flash Audit Run, and a full Run waits for them too
// (working(); ChatGPT's review of hub #618, round 1). A run that fails is tried again an hour
// later, three times at most that week. One that runs past two hours, or is going when the helper stops, is stopped
// with every process below its first one, and the next may start only once that first process has ended; a run that
// a stopped helper left is waited on while its first process is still going, or while the timed tools cannot tell
// ("Stopping a run" below; Codex's review of hub #618, and Astra's answer on it). Only the helper that holds the port
// runs them, and only on the device the walk is placed on, so two computers never both run them. What each run did is
// kept in TIMED_STATE beside The Farm's other files on this PC, never in a repo.
// Developer term: a cron-like scheduler with catch-up (anacron), run in-process by a supervised daemon.
// Node's built-in modules only (AGENTS.md). Claude Opus 5.5 (claude-opus-5-5), 2026-12-07.
import { spawn, execFile, execFileSync } from 'node:child_process';
import { closeSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CLICK_CHECK_FOLDER } from './flash-click-check-20261203.mjs';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// Two folders above the farm, where the helpers keep their files (Documents\Astra's PetOS Data).
export const DATA_ROOT = resolve(ROOT, '..', '..', "Astra's PetOS Data");
export const TIMED_SCHEMA = 'astras-pet-os-timed-tools-v1';
export const TIMED_STATE = ['astras-pet-os', 'timed-tools-20261207.json'];
export const CLICK_DIGEST = 'click-check-digest-20261207.md';
export const SWEEP_DIGEST = 'branch-sweep-digest-20261207.md';
export const FILE_MASTER_DIGEST = 'file-master-digest-20261207.md';
export const ZONE = 'America/Denver';
export const LOOK_EVERY_MS = 5 * 60 * 1000;
export const FIRST_LOOK_MS = 2 * 60 * 1000;
export const TRY_AGAIN_MS = 60 * 60 * 1000;
export const MAX_TRIES = 3;
export const RUN_LIMIT_MS = 2 * 60 * 60 * 1000;
// How long a stopped run's first process may take to end before it is stopped again.
export const STOP_WAIT_MS = 15 * 1000;
const HOUR = 60 * 60 * 1000;
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// ---------- Time, in Astra's time zone ----------

const zoned = (t) => {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: ZONE, weekday: 'short', hour: '2-digit', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(t));
  const get = (k) => p.find((x) => x.type === k).value;
  return { weekday: DAY_NAMES.indexOf(get('weekday')), hour: Number(get('hour')) % 24, stamp: `${get('year')}${get('month')}${get('day')}` };
};
/** The day as YYYYMMDD in Astra's time zone. */
export const denverDay = (t) => zoned(t).stamp;
/** A time in words, in Astra's time zone. */
export const denverWords = (t) => `${new Date(t).toLocaleString('en-US', { timeZone: ZONE, weekday: 'short', dateStyle: undefined, year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })} Denver`;

/** The latest weekly slot (weekday 0 = Sunday, hour 0-23, Denver time) at or before `now`, as a time in ms. Denver's
 *  offsets are whole hours, so its hours begin on UTC's: step back an hour at a time. */
export function slotBefore(now, day, hour) {
  let t = Math.floor(now / HOUR) * HOUR;
  for (let i = 0; i < 24 * 8; i++, t -= HOUR) {
    const z = zoned(t);
    if (z.weekday === day && z.hour === hour) return t;
  }
  return null;
}

/** Whether a timed tool should run now: a new week's slot has come, or this week's run failed and its hour has passed
 *  (three tries at most). `js` is the tool's last run as TIMED_STATE keeps it. */
export function isDue(tool, js = {}, now = Date.now()) {
  const slot = slotBefore(now, tool.day, tool.hour);
  if (slot == null) return false;
  if (js.slot !== new Date(slot).toISOString()) return !js.slot || !(Date.parse(js.slot) > slot);
  if (js.ok || js.running) return false;
  if ((js.tries || 0) >= MAX_TRIES) return false;
  return !js.finished || now - Date.parse(js.finished) >= TRY_AGAIN_MS;
}

// ---------- Small helpers ----------

// A new copy is written beside the old one and then takes its name, so a reader never sees half a file.
function swapFile(path, text) { mkdirSync(dirname(path), { recursive: true }); const tmp = `${path}.tmp`; writeFileSync(tmp, text); renameSync(tmp, path); }
const readJson = (file) => { let raw = readFileSync(file, 'utf8'); if (raw.charCodeAt(0) === 0xfeff) raw = raw.slice(1); return JSON.parse(raw); };
const clip = (s, n) => { const t = String(s ?? '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1)}…` : t; };
const plural = (n, one, many = `${one}s`) => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`;
const lastLines = (text, n = 3) => String(text || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(-n);

/** The branch and commit the hub folder is on, for "which pages were clicked". Null when git cannot say. */
export function hubAt(root) {
  try {
    const git = (args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 20000, windowsHide: true }).trim();
    return { branch: git(['rev-parse', '--abbrev-ref', 'HEAD']), commit: git(['rev-parse', '--short', 'HEAD']), date: git(['log', '-1', '--format=%cs']) };
  } catch { return null; }
}

/** The GitHub CLI's own sign-in, for the click test to tell a private repo from a missing one (as its weekly task did
 *  with `gh auth token`). Never written anywhere; null when there is none. */
export function ghToken() {
  try { return execFileSync('gh', ['auth', 'token'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 20000, windowsHide: true }).trim() || null; } catch { return null; }
}

// ---------- The click test's digest ----------

/** Every click-check report kept in `folder` (its dated subfolders), newest first: [{ day, file }]. */
export function clickReports(folder) {
  if (!existsSync(folder)) return [];
  const out = [];
  for (const d of readdirSync(folder).filter((n) => /^\d{8}$/.test(n))) {
    let names = [];
    try { names = readdirSync(join(folder, d)); } catch { continue; }
    for (const n of names) { const m = /^click-check-(\d{8})\.json$/.exec(n); if (m) out.push({ day: m[1], folder: d, file: join(folder, d, n) }); }
  }
  return out.sort((a, b) => b.day.localeCompare(a.day) || b.folder.localeCompare(a.folder));
}

const causeKey = (g) => [g.verdict, g.label, g.target, g.why, g.fix].join('\u0000');

/** The digest the click test's weekly task reads: this run against the report before it. `cc` is click-check's own
 *  module (summarize, VERDICTS, ORDER, isProblem), so the counting is the tool's own. */
export function clickDigestText({ cc, report, previous = null, written, run = {}, hub = null, reportName = '', previousName = '' }) {
  const s = cc.summarize(report);
  const p = previous ? cc.summarize(previous) : null;
  const was = new Set((p?.groups || []).map(causeKey));
  const now = new Set(s.groups.map(causeKey));
  const verdictWords = (counts, wanted) => cc.ORDER.filter((v) => wanted(v) && counts[v]).map((v) => `${cc.VERDICTS[v].name} ${counts[v]}`).join(', ');
  const lines = ["# The Farm's weekly click test", '',
    "Written by The Farm's timed tools, inside the Flash Audit helper, after the click test they run every Saturday at 08:00",
    "(finding E4). The Farm's weekly task reads this file whole; the full report is beside it.", '',
    `- Written: ${denverWords(written)}.`];
  const minutes = Math.max(1, Math.round((report.seconds || 0) / 60));
  lines.push(`- This run: started ${run.started ? denverWords(run.started) : 'at a time it does not say'}; ${plural(s.pages, 'page')}, ${plural(s.clicked, 'button and link', 'buttons and links')} clicked in about ${plural(minutes, 'minute')} (${clip(report.browser, 60) || 'a browser'}, headless, a throwaway profile). Nothing was sent anywhere.`);
  if (hub) lines.push(`- Pages from: the hub folder on this PC, branch ${hub.branch} at ${hub.commit} (${hub.date})${hub.branch === 'main' ? '.' : ', not main: these are that branch\'s pages, and Live Sync does not update a folder left on another branch (finding E2).'}`);
  lines.push(`- Report: ${reportName} (and its .md, and the .html with pictures), beside this file.`);
  lines.push(previous ? `- Last report: ${previousName} (${previous.date}), compared below.` : '- No earlier report here yet, so nothing to compare with.');
  lines.push(`- Broken: ${s.broken ? `${s.broken}, from ${plural(s.groups.length, 'cause')} (${verdictWords(s.counts, cc.isProblem)})` : 'nothing'}.${p ? ` Last report: ${p.broken ? `${p.broken}, from ${plural(p.groups.length, 'cause')}` : 'nothing'}.` : ''}`);
  const notes = verdictWords(s.counts, (v) => !cc.isProblem(v) && v !== 'ok');
  if (notes) lines.push(`- Notes, not the page's fault or not checked: ${notes}. Works: ${s.counts.ok || 0}.`);
  lines.push(`- The Flash Audit's rows A10, A48 and A59 read this report for seven days after ${report.date}.`);
  const cause = (g, n, mark = '') => `${n}. ${mark}${cc.VERDICTS[g.verdict].name} ×${g.where.length}: "${clip(g.label, 120)}"${g.target ? ` → ${clip(g.target, 160)}` : ''}: ${clip(g.why, 240)}. On ${g.where.slice(0, 5).map((w) => w.page).join(', ')}${g.where.length > 5 ? ` and ${g.where.length - 5} more` : ''}. Fix in: ${clip(g.fix, 160)}`;
  lines.push('', '## Broken now, by cause', '');
  if (!s.groups.length) lines.push('Nothing broken.');
  s.groups.forEach((g, i) => lines.push(cause(g, i + 1, p && !was.has(causeKey(g)) ? 'NEW · ' : '')));
  if (p) {
    const gone = p.groups.filter((g) => !now.has(causeKey(g)));
    lines.push('', `## Fixed or gone since the last report (${gone.length})`, '');
    if (!gone.length) lines.push('None.');
    gone.forEach((g, i) => lines.push(cause(g, i + 1)));
  }
  return `${lines.join('\n')}\n`;
}

// ---------- The branch sweep's digest ----------

const PLAN = /^branch-sweeper-plan-(\d{8})\.json$/;
/** The branch-sweeper's weekly plans in `folder`, newest first (not the split or answered copies). */
export function sweepPlans(folder) {
  if (!existsSync(folder)) return [];
  return readdirSync(folder).map((n) => ({ n, m: PLAN.exec(n) })).filter((x) => x.m).map((x) => ({ day: x.m[1], name: x.n, file: join(folder, x.n) }))
    .sort((a, b) => b.day.localeCompare(a.day));
}

const rowKey = (r) => `${r.owner}/${r.repo}/${r.branch}`.toLowerCase();
const PROGRESS = /^(repos \d+\/\d+|plan: |page data: )/;

/** The digest the branch sweep's weekly task reads: the plan's three groups against last week's plan, with the
 *  sweeper's own notes (its keep list line and anything it could not read). */
export function sweepDigestText({ plan, previous = null, written, run = {}, planName = '', planFile = '', previousName = '', log = '' }) {
  const rows = plan.rows || [];
  const by = (g) => rows.filter((r) => r.group === g);
  const before = new Map((previous?.rows || []).map((r) => [rowKey(r), r]));
  const nowKeys = new Set(rows.map(rowKey));
  const del = by('delete'), ask = by('ask'), keep = by('keep');
  const newDel = del.filter((r) => before.get(rowKey(r))?.group !== 'delete');
  const oldDel = del.filter((r) => before.get(rowKey(r))?.group === 'delete');
  const gone = previous ? (previous.rows || []).filter((r) => !nowKeys.has(rowKey(r))) : [];
  const said = String(log).split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !PROGRESS.test(l));
  const total = said.find((l) => l.startsWith('branch-sweeper:'));
  const repos = /(\d+) repos/.exec(total || '')?.[1];
  const lines = ["# GitHub Aquarium's weekly branch sweep", '',
    "Written by The Farm's timed tools, inside the Flash Audit helper, after the branch sweep they run every Sunday at 08:00",
    '(finding E4). List only: nothing was deleted. The weekly task reads this file whole.', '',
    `- Written: ${denverWords(written)}.`,
    `- Checked: ${plan.checked ? denverWords(plan.checked) : 'at a time it does not say'}${repos ? `, ${repos} repos` : ''}; ${plural(rows.length, 'branch', 'branches')}: safe to delete ${del.length} · ask Astra ${ask.length} · keep ${keep.length}.`,
    `- Plan: ${planName}, beside this file.`,
    previous ? `- Last week's plan: ${previousName} (checked ${previous.checked ? denverWords(previous.checked) : '?'}), compared below.` : '- No earlier plan here yet, so nothing to compare with.'];
  for (const l of said.filter((x) => x !== total)) lines.push(`- The sweeper said: ${clip(l, 400)}`);
  const byRepo = (list) => {
    const m = new Map();
    for (const r of list) { const k = `${r.owner}/${r.repo}`; if (!m.has(k)) m.set(k, []); m.get(k).push(r.branch); }
    return [...m].map(([k, b]) => `- ${k}: ${clip(b.join(', '), 900)}`);
  };
  lines.push('', `## Safe to delete, new${previous ? ' since last week' : ''} (${newDel.length})`, '', 'Their work is already on the main branch, or their pull request merged with nothing added after.', '');
  if (!newDel.length) lines.push('None.');
  for (const r of newDel.slice(0, 150)) lines.push(`- ${r.owner}/${r.repo}: ${clip(r.branch, 200)} (${clip(r.why, 200)})`);
  if (newDel.length > 150) lines.push(`- and ${newDel.length - 150} more in the plan.`);
  if (previous) {
    lines.push('', `## Safe to delete, also listed last week (${oldDel.length})`, '');
    lines.push(...(oldDel.length ? byRepo(oldDel) : ['None.']));
  }
  lines.push('', `## Ask Astra (${ask.length}), every one`, '', 'Each may hold the only copy of some work.', '');
  if (!ask.length) lines.push('None.');
  for (const r of ask) lines.push(`- ${previous && !before.has(rowKey(r)) ? 'NEW · ' : ''}${r.owner}/${r.repo}: ${clip(r.branch, 200)}: ${clip(r.why, 300)}`);
  if (previous) {
    lines.push('', `## Gone since last week (${gone.length}): deleted, or no longer on GitHub`, '');
    lines.push(...(gone.length ? byRepo(gone) : ['None.']));
  }
  lines.push('', '## Deleting', '', 'Only with Astra\'s yes in chat, for the rows she names. A chat with her yes marks them in the plan and runs, in the',
    `hub folder: npm run branch-sweeper -- --apply "${planFile || planName}" --yes. It checks each branch again (same commit, still`,
    'not "keep") and writes an undo log first. Branches on her keep list are never offered.');
  return `${lines.join('\n')}\n`;
}

// ---------- Stopping a run, and a run the last helper left ----------

// Astra's answer on hub #618 (2026-12-07): keep this simple ("Just make sure this makes sense"). The timed tools watch
// only their own run's first process, its root:
//   Stopping a run, past its time limit or when the helper stops: taskkill /pid <root> /t /f, the way Pet Chat's helper
//     stops its agent (scripts/pet-chat-helper-20261103.cs, Run.Kill). It tries to stop the root and every process
//     below it that is still running, found through the parent each process keeps. When taskkill has finished or
//     failed and the root goes on, Node stops the root alone, through the handle it holds. Elsewhere (only the tests on
//     GitHub) the root is started in a process group of its own, and the group is stopped. The run is noted as over
//     only once its root has ended; until then it is stopped again, and nothing else starts. Stop requests go one at a
//     time (ChatGPT's review of hub #618, round 1): the next is sent only after the last one has been answered, then
//     STOP_WAIT_MS later, and none once the root has ended. A root that ends while a request is out is noted once that
//     request is answered (STOP_WAIT_MS at most), and the run's note says only what is known (round 2): unless taskkill
//     said it stopped everything, programs the tool started may still be running; Node is named only when its own stop
//     reached the root.
//   After a helper restart: only the saved root is checked, by its number, then its start time and the tool's script
//     on its command line (rootState). Three answers:
//       ended         no process has the number; or the one that has it started outside the minute after the run
//                     started its root; or its command line can be read and lacks the script. The run is over, and
//                     nothing is stopped.
//       still going   it started in that minute, with the script on its command line.
//       cannot tell   the process list, or that process's start time or command line, cannot be read; or the record
//                     lacks the start time or the script to compare it with.
//     Still going or cannot tell: the run stays "running", nothing starts, and the tool's digest says it is waiting on
//     the last run, and why. A record that does not say whether its run is going (`running` neither true nor false) is
//     read as one that may be (round 2). Which records are checked, and which are let go at once: lastRoot. On
//     Windows the root ends with its helper anyway: Node starts it inside the helper's own job object, and Windows
//     ends what is in that job when the helper ends. So there, and only there, a record that names no process is let
//     go at once: this helper's own before its tool's number is noted (`launching`), and two older shapes, each by its
//     exact keys and the kind of value each key holds (times exactly as toISOString writes them).
//   Saving (ChatGPT's review of hub #618, rounds 1 to 3): a run's record is saved before its tool starts, and nothing
//     starts unless it was. Its tool's number is noted only in that same record, still marked as starting; a run whose
//     number cannot be noted is stopped. Only a state file that is not there yet starts a new schedule: one that cannot
//     be read holds every timed tool. A run's end is saved whole, and only over its own record (its start time and its
//     number): a record another run put there since stays as it is, and so does that run's digest. An end that cannot
//     be saved, of a run that finished or of one the last helper left, is saved at a later look, and nothing starts
//     until it is. An end that a look makes for a run the last helper left gives way to one saved for that run since. A
//     digest that cannot be written waits in its run's record, so that this helper or the next writes it at a later
//     look, and its tool does not run again until it is written.
// Known gaps and limits:
//   - A root that ends, by itself or with its helper, can leave running a program it started, or one that program
//     started, and the timed tools do not track it. Kernel Grove's leftover watch and PC Master Race's Process
//     Explorer (the process tree tool, in C:\Program Files\Sysinternals, on the farm since 11-03) show it, and Kernel
//     Grove's Stop button stops it.
//   - taskkill works from process numbers, not from the handle this helper holds, which gives it two limits (Pet Chat's
//     helper has the same). It finds a process's children by the parent number each one keeps, so an older process
//     whose parent once had the root's number could be stopped with it. And it looks the root up by number a moment
//     after the helper starts it, so if the root ends in that moment and Windows gives its number to a new process at
//     once, that process could be stopped instead (Codex's review of hub #618, round 4). With one request at a time,
//     that moment is only the one request that is out when the root ends.
//   - After a restart, a process that took the root's number within that minute, with the script on its command line,
//     reads as the run: the run waits until it ends, and nothing is stopped. A tool that rewrote its own command line
//     (Linux) would read as ended; none of the timed tools' tools does (none sets process.title).

const system32 = () => join(process.env.SystemRoot || process.env.windir || 'C:/Windows', 'System32');
// What a stopped run's note adds when no stop request said it stopped everything below the root (ChatGPT's review of
// hub #618, round 2, Should fix 5): with Node's own stop when that reached the root, or without.
const UNSURE = 'taskkill did not say it stopped everything, so programs it started may still be running';
const ALONE = 'taskkill did not say it stopped everything, so Node stopped its first process itself, and programs it started may still be running';

/** Tries to stop a run's root and every process below it (above). Settles once the stop is sent: on Windows when
 *  taskkill has finished, failed or run out of time (STOP_WAIT_MS), elsewhere at once. It settles with whether it
 *  worked: true when taskkill said so (or, elsewhere, the process group was signalled), false otherwise. It never
 *  fails: whether the root ended is what counts, and a root that goes on is stopped by Node itself (launch). */
export function stopTool(pid, { platform = process.platform, execFileImpl = execFile } = {}) {
  return new Promise((done) => {
    if (!(pid > 0)) { done(false); return; }
    if (platform !== 'win32') {
      try { process.kill(-pid, 'SIGKILL'); done(true); } catch { done(false); /* it ended, or it is stopped again */ }
      return;
    }
    try {
      execFileImpl(join(system32(), 'taskkill.exe'), ['/pid', String(pid), '/t', '/f'], { windowsHide: true, timeout: STOP_WAIT_MS }, (err) => done(!err));
    } catch { done(false); }
  });
}

// One process from Windows' own process list (no administrator needed): its command line and when it started, each
// null when Windows does not give it (it gives no command line for some processes it protects). Written as base64, so a
// path with letters outside ASCII is not changed by PowerShell's console code page.
const PS_ONE = (pid) => String.raw`$ErrorActionPreference='Stop'; $p = Get-CimInstance Win32_Process -Filter 'ProcessId=${pid}'; if ($p) { $made = $null; if ($p.CreationDate) { $made = ([DateTimeOffset]$p.CreationDate).ToUnixTimeMilliseconds() }; $j = [pscustomobject]@{ cmd = $p.CommandLine; created = $made } | ConvertTo-Json -Compress; [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($j)) }`;

/** The process numbered `pid` now: { cmd (its command line), created (when it started, in ms) }, or null when there is
 *  none (on Linux an ended process that is not yet reaped counts as none). `cmd` or `created` is null when the process
 *  list does not give it; then rootState says "cannot tell", unless another part it can read rules the process out (it
 *  started outside the minute, or its command line lacks the script). It rejects when the process list cannot be read,
 *  and the run waits then too. On Linux ps gives how long ago the process started, in whole seconds, at some moment
 *  between when it was asked and when it answered, so the start time is a span: `created` is the latest it can be
 *  (counted back from when ps answered) and `earliest` the earliest (from when it was asked, a second more for the
 *  whole seconds). A slow ps makes the span wide, and rootState cannot tell when the span crosses its minute's edge
 *  (ChatGPT's review of hub #618, rounds 1 and 2). Windows gives the start time itself: no `earliest`. */
export function processInfo(pid, { platform = process.platform, execFileImpl = execFile } = {}) {
  return new Promise((done, fail) => {
    if (!(Number.isInteger(pid) && pid > 0)) { done(null); return; }
    const opts = { encoding: 'utf8', windowsHide: true, timeout: 60000, maxBuffer: 1024 * 1024 };
    try {
      if (platform === 'win32') {
        execFileImpl(join(system32(), 'WindowsPowerShell', 'v1.0', 'powershell.exe'), ['-NoProfile', '-NonInteractive', '-Command', PS_ONE(pid)], opts, (err, out) => {
          if (err) { fail(new Error(`Windows' process list could not be read: ${clip(err.message, 200)}`)); return; }
          const text = String(out || '').trim();
          if (!text) { done(null); return; }
          try {
            const j = JSON.parse(Buffer.from(text, 'base64').toString('utf8'));
            done({ cmd: typeof j?.cmd === 'string' && j.cmd.trim() ? j.cmd : null, created: Number.isFinite(j?.created) ? j.created : null });
          } catch { fail(new Error(`Windows' process list said: ${clip(text, 200)}`)); }
        });
        return;
      }
      const asked = Date.now();
      execFileImpl('ps', ['-ww', '-o', 'stat=,etimes=,args=', '-p', String(pid)], opts, (err, out) => {
        const at = Date.now();
        const text = String(out || '').trim();
        // ps ends with 1, and says nothing, when there is no such process.
        if (err && !(err.code === 1 && !text)) { fail(new Error(`ps could not read the process list: ${clip(err.message, 200)}`)); return; }
        if (!text) { done(null); return; }
        const m = /^(\S+)\s+(\d+)\s*([\s\S]*)$/.exec(text);
        if (!m) { fail(new Error(`ps said: ${clip(text, 200)}`)); return; }
        // ps gives the program's name in brackets when it cannot read a process's arguments.
        const args = m[3].trim();
        const ago = Number(m[2]) * 1000;
        done(m[1].startsWith('Z') ? null : { cmd: args && !/^\[.*\]$/.test(args) ? args : null, created: at - ago, earliest: asked - ago - 1000 });
      });
    } catch (e) { fail(e); }
  });
}

// The keys a helper from before hub #618 (#617) writes in the record of a run that is going, exactly (its launch();
// `summary` and `next` come only once the run is over). Every build since writes them too, and adds its own.
const RUN_KEYS = ['slot', 'tries', 'running', 'started', 'finished', 'code', 'ok', 'error', 'digest', 'log'];
// Why a run from a helper older than hub #618 is let go at once: that helper noted no process number, and it started
// its tool inside its own job object, so Windows ended the tool with it (hub #617).
const OLD_RUN = 'the helper stopped before the run finished (a helper from before hub #618, which noted no process number; Windows ended its tool with it)';
// The same for a run noted by an earlier build of hub #618 (fced4bc4, never merged; `box: 'job'`): it kept each run in
// a job object that ended everything in it when closed, held only by a keeper that ended with its helper.
const JOB_RUN = 'the helper stopped before the run finished (a helper that kept the run in a job object and noted no process number; Windows ended the run with that job)';
// The same for this helper's own record before its tool's number is noted (`launching`): the helper stopped while it
// was starting the run, before it noted the number, and Windows ended the tool with it (or nothing had started yet).
const LAUNCH_RUN = 'the helper stopped before the run finished (it stopped while starting the run, before it noted its process number; Windows ended the tool with it)';
// Why those records wait elsewhere than Windows: there a tool can outlive its helper, and they name no process to check.
const NO_NUMBER = "the last run's record names no process to check, and here (not Windows) a tool can outlive its helper";
// Whether a record has exactly these keys, each with the kind of value those helpers wrote for a run that is going (its
// launch()): a running record with its week's time, its start time, its try, and nothing of an end (ChatGPT's review of
// hub #618, round 2, Must fix 1).
// A time exactly as the timed tools write one (toISOString): Date.parse also reads text no helper wrote, such as "0"
// (ChatGPT's review of hub #618, round 3, Should fix 6).
const iso = (v) => typeof v === 'string' && Number.isFinite(Date.parse(v)) && new Date(v).toISOString() === v;
const shaped = (js, keys) => {
  const k = Object.keys(js);
  return k.length === keys.length && keys.every((x) => Object.hasOwn(js, x)) && js.running === true && iso(js.slot) && iso(js.started)
    && Number.isInteger(js.tries) && js.tries >= 1 && js.tries <= MAX_TRIES && js.finished === null && js.code === null && js.ok === false
    && js.error === null && typeof js.digest === 'string' && js.digest !== '' && (js.log === null || (typeof js.log === 'string' && js.log !== ''));
};
// A record whose run is over says so (`running: false`); every helper since #617 writes it so. Any other record, one
// that does not say or is not a record at all, may be of a run that is still going: it holds every timed tool, and a
// full Run too, until a chat looks at it (ChatGPT's review of hub #618, round 2, Must fix 1).
const isOver = (js) => js !== null && typeof js === 'object' && !Array.isArray(js) && js.running === false;
const UNCLEAR = "the last run's record does not say whether it is still running";
// What the log says when a run's record is another run's by the time its end is saved (closeRun; round 3, Must fix 1);
// and when that is found only after its digest was written (payDigest; round 5, Should fix 1). What became of a digest
// that could not be written: it is written now, or its run's record, the only place that keeps its text, is no longer
// there or no longer owes it (followUp; round 6, Should fix 2). What a run's end says of its digest until it is written:
// its end is saved first, and its digest only then (round 4, Should fix 3). And what the log says when a record changed
// while a look checked its run (look), and when an end gives way to one saved for the same run since (putEnd; both
// round 5).
const NOT_OWN = "its record is another run's now: that record stays as it is, and neither this run's end nor its digest is saved";
const LATE = "its digest was written once its end was saved, but its record is another run's now: that record stays as it is";
const WRITTEN = 'its digest is written now';
const LOST = 'its digest could not be written, and its record has changed or was removed since, so that digest is not tried again';
const OWED_FIRST = 'its end is saved first, and its digest is written next';
const CHANGED = 'its record changed or was removed while its run was checked: nothing is written for it in this look';
const SINCE = 'its end has been saved since: that end stays as it is';

/** What a record of a run the last helper left gives the check after a restart:
 *  - { pid, spawned, script }: that process is checked (rootState). `spawned` is when the run started it, in ms (NaN
 *    when not noted), and `script` the tool's script (null when not noted). This helper notes all three. Earlier builds
 *    of hub #618 (never merged) noted the number with its time as an ISO time and no script (eae6393e), or on Linux a
 *    process group, whose number is its root's (fced4bc4, `box: 'group'`).
 *  - { letGo: why }: on Windows only, a record that names no process, in one of three shapes exactly, by its keys and
 *    the kind of value each holds (shaped):
 *    this helper's own before its tool's number is noted (`launching`; LAUNCH_RUN), #617's (OLD_RUN), and fced4bc4's
 *    (`box: 'job'`; JOB_RUN). On Windows the tool ended with its helper (ChatGPT's review of hub #618, round 1).
 *  - { why }: the record cannot be read, or it names no process and this is not Windows, so the run waits. */
export function lastRoot(js, { platform = process.platform } = {}) {
  const spawned = typeof js.spawned === 'number' ? js.spawned : typeof js.spawned === 'string' ? Date.parse(js.spawned) : NaN;
  const script = typeof js.script === 'string' && js.script ? js.script : null;
  const at = (n) => (Number.isInteger(n) && n > 0 ? { pid: n, spawned, script } : { why: "the last run's record has a process number the timed tools cannot read" });
  if ('pid' in js) return at(js.pid);
  if (js.box === 'group') return at(js.group);
  const ended = (why) => (platform === 'win32' ? { letGo: why } : { why: NO_NUMBER });
  if (js.launching === true && shaped(js, [...RUN_KEYS, 'launching'])) return ended(LAUNCH_RUN);
  if (js.box === 'job' && shaped(js, [...RUN_KEYS, 'box'])) return ended(JOB_RUN);
  if (shaped(js, RUN_KEYS)) return ended(OLD_RUN);
  return { why: "the last run's record is in a shape the timed tools do not read" };
}

/** What `info`, the process numbered root.pid now (processInfo), says about the run noted in `root` (lastRoot), as
 *  { state, why } ("Stopping a run" above):
 *  - 'gone': no process has the number; or the one that has it started outside the minute after the run started its
 *    root (five seconds before, too, for clocks that round), so the number went to a later process; or its command line
 *    can be read and lacks the tool's script.
 *  - 'going': it started in that minute, with the script on its command line.
 *  - 'unknown', and why: its start time or command line cannot be read, or the record lacks the start time or the
 *    script to compare it with; or (a slow ps on Linux) the span its start time lies in reaches both inside the minute
 *    and outside it. The run waits then, as it does when the process list cannot be read. */
export function rootState(info, root) {
  if (!info) return { state: 'gone', why: null };
  const plain = (s) => String(s).replace(/\\/g, '/').toLowerCase();
  // When it started: a moment (Windows), or a span (Linux; processInfo): inside the minute, outside it, or both may be
  // (ChatGPT's review of hub #618, round 2, Should fix 6).
  const latest = info.created;
  const earliest = Number.isFinite(info.earliest) ? Math.min(info.earliest, latest) : latest;
  const timed = Number.isFinite(latest) && Number.isFinite(root.spawned);
  const lined = typeof info.cmd === 'string' && info.cmd.length > 0;
  const from = root.spawned - 5000, to = root.spawned + 60000;
  const when = !timed ? null : earliest >= from && latest <= to ? true : latest < from || earliest > to ? false : null;
  const what = lined && root.script ? plain(info.cmd).includes(plain(root.script)) : null;
  if (when === false || what === false) return { state: 'gone', why: null };
  if (when && what) return { state: 'going', why: null };
  const missing = [
    !Number.isFinite(root.spawned) && "the last run's record does not say when its tool started",
    !root.script && "the last run's record does not name its tool's script",
    !Number.isFinite(info.created) && `the process list does not say when process ${root.pid} started`,
    timed && when === null && `the process list answered too slowly to say whether process ${root.pid} started in the minute after the run started its tool`,
    !lined && `the process list does not give process ${root.pid}'s command line`,
  ].filter(Boolean);
  return { state: 'unknown', why: `${missing.join('; ')}, so process ${root.pid} may still be its tool` };
}

// ---------- The timed tools ----------

/** The folder a tool runs from: the hub, or (with `home`) a pet's folder beside it, such as ../file-master. */
export const homeOf = (tool, root = ROOT) => (tool.home ? resolve(root, tool.home) : root);
const scriptOf = (tool, root) => join(homeOf(tool, root), tool.script);
/** Whether a tool can run on this PC: 'here'; 'absent' when it runs from another pet's folder and that folder is not on
 *  this PC (it is skipped, and nothing is noted); 'missing' when its folder is here but its script is not (it fails,
 *  and its digest says so). */
export function placeOf(tool, root = ROOT) {
  if (existsSync(scriptOf(tool, root))) return 'here';
  return tool.home && !existsSync(homeOf(tool, root)) ? 'absent' : 'missing';
}

/** The weekly tools, in the order they are looked at. `args` and `finish` get the run's context. */
export const TIMED_TOOLS = [
  {
    id: 'click-check', name: "The Farm's click test", owner: 'The Farm', trick: 'click-check-round', task: 'farm-click-check-weekly',
    day: 6, hour: 8, when: 'Saturdays, 08:00', folder: CLICK_CHECK_FOLDER, script: 'scripts/click-check-20261019.mjs', digest: CLICK_DIGEST, token: true,
    args: ({ folder, stamp }) => ['--out', join(folder, stamp)],
    async finish({ folder, stamp, code, log, root, started, written }) {
      const out = join(folder, stamp);
      const mine = clickReports(folder).filter((r) => r.folder === stamp);
      if (code === 2 || !mine.length) return { ok: false, error: lastLines(log, 1)[0] || `click-check stopped (${code})` };
      const cc = await import('./click-check-20261019.mjs');
      const report = readJson(mine[0].file);
      const prev = clickReports(folder).find((r) => r.folder !== stamp && r.day <= report.date);
      let previous = null;
      try { previous = prev ? readJson(prev.file) : null; } catch { previous = null; }
      const s = cc.summarize(report);
      const text = clickDigestText({ cc, report, previous, written, run: { started }, hub: hubAt(root),
        reportName: join(stamp, basename(mine[0].file)), previousName: prev ? join(prev.folder, basename(prev.file)) : '' });
      return { ok: true, text, summary: `${s.pages} pages, ${s.clicked} clicked, ${s.broken} broken from ${s.groups.length} causes`, out };
    },
  },
  {
    id: 'branch-sweep', name: "GitHub Aquarium's branch sweep", owner: 'GitHub Aquarium', trick: 'branch-sweep-round', task: 'github-aquarium-branch-sweep-weekly',
    day: 0, hour: 8, when: 'Sundays, 08:00', folder: ['github-aquarium'], script: 'scripts/branch-sweeper-20261114.mjs', digest: SWEEP_DIGEST,
    args: ({ folder, stamp }) => ['--plan', join(folder, `branch-sweeper-plan-${stamp}.json`)],
    async finish({ folder, stamp, code, log, written }) {
      const name = `branch-sweeper-plan-${stamp}.json`;
      const file = join(folder, name);
      if (code !== 0 || !existsSync(file)) return { ok: false, error: lastLines(log, 1)[0] || `the sweeper stopped (${code})` };
      const { PLAN_SCHEMA } = await import('./branch-sweeper-20261114.mjs');
      const plan = readJson(file);
      if (plan?.schema !== PLAN_SCHEMA || !Array.isArray(plan.rows)) return { ok: false, error: `${name} is not a branch-sweeper plan` };
      const prev = sweepPlans(folder).find((p) => p.day < stamp);
      let previous = null;
      try { previous = prev ? readJson(prev.file) : null; } catch { previous = null; }
      if (previous && (previous.schema !== PLAN_SCHEMA || !Array.isArray(previous.rows))) previous = null;
      const text = sweepDigestText({ plan, previous, written, planName: name, planFile: file, previousName: prev?.name || '', log });
      const c = (g) => plan.rows.filter((r) => r.group === g).length;
      return { ok: true, text, summary: `${plan.rows.length} branches: delete ${c('delete')}, ask ${c('ask')}, keep ${c('keep')}` };
    },
  },
  {
    id: 'file-master', name: "File Kingdom's file scan", owner: 'File Kingdom', trick: 'weekly-organizing-proposal', task: 'file-master-weekly',
    day: 0, hour: 17, when: 'Sundays, 17:00', folder: ['file-master'], home: '../file-master', script: 'scripts/file-master-weekly-20261207.mjs', digest: FILE_MASTER_DIGEST,
    // File Master's own digest tool runs the read-only scan first; this keeps a dated copy of each week's digest.
    args: ({ folder, stamp }) => ['--scan', '--digest', join(folder, `file-master-weekly-${stamp}.md`)],
    async finish({ folder, stamp, code, log }) {
      const file = join(folder, `file-master-weekly-${stamp}.md`);
      if (code !== 0 || !existsSync(file)) return { ok: false, error: lastLines(log, 1)[0] || `File Master's scan stopped (${code})` };
      const said = String(log).split(/\r?\n/).map((l) => l.trim()).find((l) => l.startsWith('file-master-weekly:'));
      return { ok: true, text: readFileSync(file, 'utf8'), summary: clip((said || 'file-master-weekly: digest written').replace(/^file-master-weekly:\s*/, '').replace(/; digest: .*$/, ''), 200) };
    },
  },
];

/** What a failed run leaves for the weekly task to read, so it never reads last week's digest as this week's. */
export function failedDigestText(tool, { error, written, tries, next }) {
  return [`# ${tool.name}: this week's run did not finish`, '',
    `- Written: ${denverWords(written)}.`,
    `- The timed tools ran it (${tool.when}, inside the Flash Audit helper), and it stopped: ${clip(error, 400)}`,
    `- Tries this week: ${tries} of ${MAX_TRIES}.${next ? ` The next try: about ${denverWords(next)}.` : ' No more tries this week; it runs again at its next time.'}`,
    '- Its last full digest was replaced by this note; the reports and plans from earlier weeks are still beside this file.', ''].join('\n');
}

/** What the weekly task reads while a run the last helper left is still going, or while the timed tools cannot tell
 *  (`why`: what keeps them from telling). `pid` is null when the record names no process they can check. */
export function waitingDigestText(tool, { written, started, pid = null, why = null }) {
  const its = pid ? `its tool (process ${pid})` : 'its tool';
  return [`# ${tool.name}: waiting on the last run`, '',
    `- Written: ${denverWords(written)}.`,
    `- The last run started ${started ? denverWords(started) : 'at a time it does not say'}, and the Flash Audit helper restarted before it finished.`,
    why
      ? `- The timed tools cannot tell whether ${its} is still running: ${clip(why, 300).replace(/\.$/, '')}. Until they can, it counts as running, and nothing else starts.`
      : `- ${its[0].toUpperCase()}${its.slice(1)} is still running, so the timed tools wait for it: nothing else starts until it ends.`,
    pid
      ? '- When it ends, the run counts as one that did not finish, and this file is written again.'
      : `- This does not change by itself: the timed tools check no process for this record. A chat can look at it in the timed tools' state file (${TIMED_STATE.join('\\')}, in Astra's PetOS Data).`,
    ''].join('\n');
}

/**
 * The timed tools' clock: every `everyMs` it looks whether a tool is due and runs it (one at a time), then writes its
 * digest. `busy()` holds a run back (a full Flash Audit Run is going), and working() says why a full Run should wait
 * for them. `now`, `tokenOf`, `tools`, `after` (the timer for
 * a run's time limit), `spawnImpl`, `stopImpl` (stopTool), `infoImpl` (processInfo), `stopWaitMs` and `platform` are
 * for the test. start() begins looking (the helper calls it once it holds its port); stop() ends it and stops a run
 * that is going, and what it returns settles once that run is noted.
 */
export function createTimedTools({ root = ROOT, dataRoot = DATA_ROOT, node = process.execPath, log = () => {}, busy = () => false, tools = TIMED_TOOLS,
  now = () => Date.now(), spawnImpl = spawn, tokenOf = ghToken, everyMs = LOOK_EVERY_MS, firstMs = FIRST_LOOK_MS, limitMs = RUN_LIMIT_MS,
  after = (ms, fn) => { const t = setTimeout(fn, ms); return () => clearTimeout(t); },
  stopImpl = stopTool, infoImpl = processInfo, stopWaitMs = STOP_WAIT_MS, platform = process.platform } = {}) {
  const stateFile = join(dataRoot, ...TIMED_STATE);
  // `run` is the run going now: { id, halting, halt(why), done }. `pending` settles once the last run is noted.
  let first = null, timer = null, run = null, current = null, looking = false, stopped = false, pending = Promise.resolve();
  // What a look found and said of a run the last helper left, for each tool that waits on one: { js, found, logged,
  // noted }. `found`: what the last look found ('going', or 'unknown': cannot tell), for working(). `logged` and `noted`:
  // what the log and the tool's digest last said of it, so that each says it once, not at every look. All of it is of the
  // run in the record `js` alone, and a look forgets it once that is not the tool's record any more, or the run is let
  // go: another run, whose record took its place since, is checked, logged and noted as itself (ChatGPT's review of hub
  // #618, round 6, Should fix 1).
  const waits = new Map();
  // The end of a run whose record could not be saved yet, as { end, from } (putEnd): saved at each look until it is, and
  // until then nothing else starts (ChatGPT's review of hub #618, round 1, Must fix 2).
  const endsOwed = new Map();
  // What the log last said about the state, so it says each trouble once, not at every look.
  let said = null;
  const say = (line) => { if (line !== said) { said = line; log(line); } };
  const where = TIMED_STATE.join('\\');
  // Their state. Only a file that is not there yet starts a new schedule. One that cannot be read, or is not the timed
  // tools' state, holds every timed tool (null), so a run a helper noted is never forgotten (round 1, Must fix 2).
  const read = () => {
    let s;
    try { s = readJson(stateFile); } catch (e) {
      if (e.code === 'ENOENT') return { schema: TIMED_SCHEMA, tools: {} };
      say(`timed tools hold: their state (${where}) could not be read: ${clip(e.message, 200)}`);
      return null;
    }
    if (s?.schema === TIMED_SCHEMA && s.tools && typeof s.tools === 'object' && !Array.isArray(s.tools)) return s;
    say(`timed tools hold: their state (${where}) is not the timed tools' state`);
    return null;
  };
  // Saves the state: false when it could not be saved (the log says why, once).
  const write = (s) => {
    try { swapFile(stateFile, JSON.stringify(s, null, 1)); said = null; return true; }
    catch (e) { say(`timed tools could not save their state (${where}): ${clip(e.message, 200)}`); return false; }
  };
  // Whether two readings of a tool's record say the same.
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  // Whether two records are of the same run: one start time and one process number (none, before that was noted).
  const sameRun = (a, b) => same([a?.started, a?.pid], [b?.started, b?.pid]);
  // Whether `js`, the record now in the state, is still the run's own that `end` ends: none is there (its record, or the
  // whole state file, was removed), or it is of that same run. A record another run put there since is never replaced
  // (ChatGPT's review of hub #618, round 3, Must fix 1).
  const owns = (js, end) => js === undefined || (js !== null && typeof js === 'object' && !Array.isArray(js) && sameRun(js, end));
  // Saves a run's end, whole, over its own record (owns): 'saved'; 'other' when another run's record is there now, which
  // stays as it is; or 'unsaved' when the state could not be read or saved. `from` is the record that the end was made
  // from: an end saved for the same run in that record's place since stays too ('since'). It is null for the end that the
  // helper that ran the tool gives its own run: that helper knows how the run ended, so its end replaces one that a look
  // gave it (found while fixing ChatGPT's round 5 of hub #618).
  const putEnd = (id, end, from = null) => {
    const s = read();
    if (!s) return 'unsaved';
    const js = s.tools[id];
    if (!owns(js, end)) return 'other';
    if (from && isOver(js) && !same(js, from)) return 'since';
    s.tools[id] = end;
    return write(s) ? 'saved' : 'unsaved';
  };
  // Notes a started tool's process number in its run's record, which must still be the one saved just before it started:
  // marked as starting (`launching`), with this run's start time (ChatGPT's review of hub #618, round 2, Must fix 1).
  // Null once noted; else 'changed' (that record is gone, or is another), or 'unsaved' (the state could not be read or
  // saved).
  const noteNumber = (id, started, fields) => {
    const s = read();
    if (!s) return 'unsaved';
    const js = s.tools[id];
    if (!(js !== null && typeof js === 'object' && js.launching === true && js.started === started)) return 'changed';
    const { launching, ...was } = js;
    s.tools[id] = { ...was, ...fields };
    return write(s) ? null : 'unsaved';
  };
  // The digest that could not be written, for each tool that has one: { js, why }, the record of the run it is of, and
  // why. The log says why once, and what became of it once, and both of that run's digest only: the one another run
  // writes in its place is not said to be it (ChatGPT's review of hub #618, round 6, Should fix 2).
  const unwrote = new Map();
  // Says what became of that digest, now that the tool's record is `js`. While its run goes on, its record still owes its
  // digest, or its end waits here to be saved with it (endedHere), it is still to be written. A record of that run that
  // says its digest is written (`unwritten` is null, as payDigest notes it): another helper has written it. Otherwise it
  // is not tried again: another run's record is there, or none, or a chat has changed the run's own by hand (a waiting
  // note asks for a look at it). A run that was only starting is still the same one once its process number is noted.
  const followUp = (tool, js) => {
    const was = unwrote.get(tool.id);
    if (!was || endedHere(tool.id, js)) return;
    const its = sameRun(was.js, js) || (was.js?.launching === true && was.js.started === js?.started);
    if (its && (!isOver(js) || typeof js.digestOwed === 'string')) return;
    unwrote.delete(tool.id);
    log(`${tool.id}: ${its && js.unwritten === null ? WRITTEN : LOST}`);
  };
  // Writes a tool's digest, of the run in the record `js`: null when it is written, else why not (the log says it once,
  // until it is written). A run's digest that cannot be written waits in the run's record (`digestOwed`; `unwritten` says
  // why), and look() writes it at a later look, this helper or the next, without running the tool again, so the weekly
  // task never reads an older one as this week's (ChatGPT's review of hub #618, round 1, Should fix 5, and round 2,
  // Should fix 3).
  const writeDigest = (tool, text, js) => {
    followUp(tool, js);
    try { swapFile(join(dataRoot, ...tool.folder, tool.digest), text); } catch (e) {
      const why = clip(e.message, 200);
      if (unwrote.get(tool.id)?.why !== why) { unwrote.set(tool.id, { js, why }); log(`${tool.id}: could not write its digest: ${why}`); }
      return why;
    }
    if (unwrote.delete(tool.id)) log(`${tool.id}: ${WRITTEN}`);
    return null;
  };
  // Writes the digest a tool's record owes (`digestOwed`), if it owes one, then notes that it is written, or why it is
  // not yet (`unwritten`), only over that same record (putEnd). The record is read here, just before its digest is
  // written, and never handed over by a caller that read it earlier: what is written is what that record owes now, so a
  // digest put in place since is not written over (ChatGPT's review of hub #618, round 5, on round 4's Should fix 3).
  // Until it is written the record keeps the text, so that a helper started later writes it too. A reason already noted
  // is not saved again. Once another run's record is in its place, a digest that could not be written is not tried again.
  const payDigest = (tool) => {
    const s = read();
    if (!s) return; // read() said why
    const js = s.tools[tool.id];
    followUp(tool, js);
    if (!isOver(js) || typeof js.digestOwed !== 'string') return;
    const unwritten = writeDigest(tool, js.digestOwed, js);
    if (unwritten && unwritten === js.unwritten) return;
    const came = putEnd(tool.id, unwritten ? { ...js, unwritten } : { ...js, unwritten: null, digestOwed: null }, js);
    if (came === 'since') log(`${tool.id}: ${SINCE}`);
    if (came === 'other') { unwrote.delete(tool.id); log(`${tool.id}: ${unwritten ? LOST : LATE}`); }
  };
  // Ends a run, one this helper started or one the last helper left: saves its end, whole, with its digest owed in it
  // (owing), and only over its own record (putEnd). Only once its end is saved is its digest written (payDigest): a run
  // whose record is another run's by then writes neither its end nor its digest over that run's (ChatGPT's review of hub
  // #618, round 3, Must fix 1, and round 4, Should fix 3). An end that cannot be saved yet waits here (endsOwed), with its
  // digest: it is saved at a later look, and nothing starts until it is (round 1, Must fix 2). `from`: see putEnd. Says
  // what came of it: 'saved'; 'owed' (it waits here); 'other' (another run's record is there now, and stays as it is); or
  // 'since' (so does an end saved for this run since).
  const closeRun = (id, end, from = null) => {
    const came = putEnd(id, end, from);
    if (came === 'unsaved') { endsOwed.set(id, { end, from }); return 'owed'; }
    endsOwed.delete(id);
    if (came !== 'saved') { log(`${id}: ${came === 'since' ? SINCE : NOT_OWN}`); return came; }
    const tool = tools.find((t) => t.id === id);
    if (tool) payDigest(tool);
    return 'saved';
  };
  // What a run's end says of its digest before it is saved: owed, with its text (none for a tool the timed tools do not
  // know).
  const owing = (digest) => (typeof digest === 'string' ? { unwritten: OWED_FIRST, digestOwed: digest } : { unwritten: null, digestOwed: null });
  // Whether `js`, a tool's record now, is that of a run whose end only waits here to be saved (endsOwed): that run has
  // ended. A record another run put there since is not, and may be of a run that is still going (ChatGPT's review of hub
  // #618, round 4, Must fix 2).
  const endedHere = (id, js) => endsOwed.has(id) && owns(js, endsOwed.get(id).end);
  // Whether every record in `s`, the state, says its run is over. Only then may a tool start.
  const quiet = (s) => Object.values(s.tools).every((js) => isOver(js));
  // Whether a tool's last digest is still owed in `s`: its next run waits until that digest is written, since its run's
  // record is the only place that keeps the text, and a new run's record would replace it (ChatGPT's review of hub #618,
  // round 3, Should fix 2). It is tried again at each look (payDigest). The log says it once for each tool.
  const owedSaid = new Set();
  const owes = (s, t) => {
    const js = s.tools[t.id];
    if (!(isOver(js) && typeof js.digestOwed === 'string')) { owedSaid.delete(t.id); return false; }
    if (!owedSaid.has(t.id)) { owedSaid.add(t.id); log(`${t.id}: its next run waits until its last digest is written`); }
    return true;
  };

  function launch(tool, at) {
    const s = read();
    if (!s) return; // read() said why
    // look() chose it in the state it read just before. Here it is checked again, in the state its own record is saved
    // into: nothing starts while that state shows a run that may be going, and a new run's record replaces only a record
    // that is due and owes no digest (ChatGPT's review of hub #618, round 4, Should fix 4).
    if (!quiet(s) || !isDue(tool, s.tools[tool.id], at) || owes(s, tool)) {
      log(`${tool.id}: not started, since the timed tools' state changed while it was chosen; it is looked at again at the next look`);
      return;
    }
    const slot = new Date(slotBefore(at, tool.day, tool.hour)).toISOString();
    const before = s.tools[tool.id] || {};
    const tries = before.slot === slot ? (before.tries || 0) + 1 : 1;
    const stamp = denverDay(at);
    const folder = join(dataRoot, ...tool.folder);
    const home = homeOf(tool, root);
    const ctx = { root, home, folder, stamp, started: new Date(at).toISOString() };
    const logName = `${tool.id}-run-${stamp}.log`;
    // Its record is saved before anything else, with a key of its own (`launching`), so that a helper started later
    // never reads it as #617's (lastRoot). Nothing starts unless it was saved (round 1, Must fixes 1 and 2). `base` is
    // that record without the key, its tool's number added once noted: its end is saved whole from it (round 2).
    const base = { slot, tries, running: true, started: ctx.started, finished: null, code: null, ok: false, error: null, digest: join(...tool.folder, tool.digest), log: logName };
    s.tools[tool.id] = { ...base, launching: true };
    if (!write(s)) { log(`${tool.id}: not started, since its record could not be saved`); return; }
    let fd = null, logFile = null;
    try {
      mkdirSync(folder, { recursive: true });
      fd = openSync(join(folder, logName), 'w');
      logFile = join(folder, logName);
    } catch (e) { log(`${tool.id}: could not open its log: ${e.message}`); }
    const env = { ...process.env };
    if (tool.token) { const t = tokenOf(); if (t) env.GITHUB_TOKEN = t; }
    let over = false, cancel = null, again = null, slow = false, stopping = false, settle = null, child = null;
    // What is known of a stopped run's end (ChatGPT's review of hub #618, round 2, Should fix 5): whether a stop request
    // is out (`asking`), whether one said it stopped everything (`confirmed`), whether Node's own stop reached the root
    // (`byNode`), and whether the root ended while a request was out (`exited`): its note then waits for that answer,
    // STOP_WAIT_MS at most (`answer`).
    let asking = false, confirmed = false, byNode = false, exited = false, answer = null;
    const mine = { id: tool.id, halting: null, halt() {}, done: new Promise((r) => { settle = r; }) };
    pending = mine.done;
    const end = (code, why = null) => {
      if (over) return;
      over = true;
      if (cancel) cancel();
      if (again) clearTimeout(again);
      if (answer) clearTimeout(answer);
      run = null;
      if (fd !== null) { try { closeSync(fd); } catch { /* already closed */ } }
      finishRun(tool, ctx, code, why, logFile, base).then(settle, settle);
    };
    // A stopped run's note: why it was stopped; and, unless taskkill said it stopped everything, that programs the tool
    // started may still be running. Node is named only when its own stop reached the root.
    const stoppedNote = () => (confirmed ? mine.halting : `${mine.halting}; ${byNode ? ALONE : UNSURE}`);
    // Its folder is on this PC (look() skips a pet's folder that is not), so a missing script is a failure to report.
    const script = join(home, tool.script);
    if (!existsSync(script)) { end(-1, `its script is missing: ${tool.script} in the ${tool.home ? `${basename(home)} folder` : 'hub folder'}`); return; }
    log(`${tool.id}: started (${tool.when}, try ${tries} of ${MAX_TRIES})`);
    current = tool.id;
    run = mine;
    const spawned = Date.now();
    try {
      // Elsewhere than Windows the root gets a process group of its own, so that stopping it reaches what it started.
      child = spawnImpl(node, [script, ...tool.args(ctx)], { cwd: home, env, windowsHide: true, detached: platform !== 'win32', stdio: ['ignore', fd ?? 'ignore', fd ?? 'ignore'] });
    } catch (e) { end(-1, `it could not start: ${e.message}`); return; }
    child.on('error', (e) => { if (!(child.pid > 0)) end(-1, `it could not start: ${e.message}`); });
    // The run is over, and the next may start, only once its root has ended. A stopped root that ends while a stop
    // request is out is noted once that request is answered, or STOP_WAIT_MS later (stoppedNote).
    child.on('exit', (code) => {
      if (!mine.halting) { end(code ?? -1); return; }
      if (asking) { exited = true; answer = setTimeout(() => end(-1, stoppedNote()), stopWaitMs); return; }
      end(-1, stoppedNote());
    });
    if (!(child.pid > 0)) return; // its 'error' says why
    // Stop requests go one at a time, and none once the root has ended (ChatGPT's review of hub #618, round 1, Must fix
    // 3): the next is sent only after the last one has been answered, STOP_WAIT_MS later, and only while the root goes on.
    mine.halt = (why) => {
      if (over) return;
      if (mine.halting === null) mine.halting = why;
      if (stopping) return; // already being stopped, until it ends
      stopping = true;
      const ask = () => {
        if (over) return;
        asking = true;
        new Promise((r) => r(stopImpl(child.pid, { platform }))).catch(() => false).then((worked) => {
          asking = false;
          if (over) return;
          if (worked === true) confirmed = true;
          if (exited) { end(-1, stoppedNote()); return; }
          // As Pet Chat's helper does: a root that taskkill did not end, Node stops itself, through the handle it holds
          // (never by its number). The note names it only when it reached the root and taskkill had not said it worked.
          try { if (child.kill('SIGKILL') && !confirmed) byNode = true; } catch { /* it ended */ }
          again = setTimeout(() => {
            again = null;
            if (over) return;
            if (!slow) log(`${tool.id}: it has not ended since it was stopped, so it is stopped again until it ends; nothing else starts until then`);
            slow = true;
            ask();
          }, stopWaitMs);
        });
      };
      ask();
    };
    // Noted, so that a helper started later can tell whether this run's root is still going, and only in this run's own
    // record (noteNumber). A run whose number cannot be noted is stopped at once: a helper started later could not check
    // it (round 1, Must fix 2; round 2, Must fix 1).
    const unnoted = noteNumber(tool.id, ctx.started, { pid: child.pid, spawned, script });
    if (unnoted) {
      const what = unnoted === 'changed' ? 'its record was changed or removed while it was starting' : 'its process number could not be saved';
      log(`${tool.id}: ${what}, so it is stopped`);
      mine.halt(`${what}, so it was stopped (a helper started later could not have checked it)`);
      return;
    }
    Object.assign(base, { pid: child.pid, spawned, script });
    const minutes = Math.round(limitMs / 60000);
    cancel = after(limitMs, () => {
      log(`${tool.id}: still going after ${minutes} minutes, so it is stopped with everything it started`);
      mine.halt(`it was still going after ${minutes} minutes, so it was stopped`);
    });
  }

  async function finishRun(tool, ctx, code, why, logFile, base) {
    let text = '';
    try { text = logFile && existsSync(logFile) ? readFileSync(logFile, 'utf8') : ''; } catch { text = ''; }
    const written = new Date(now()).toISOString();
    let result;
    try { result = why ? { ok: false, error: why } : await tool.finish({ ...ctx, code, log: text, written }); } catch (e) { result = { ok: false, error: e.message }; }
    const { tries } = base;
    const next = !result.ok && tries < MAX_TRIES ? new Date(Date.parse(written) + TRY_AGAIN_MS).toISOString() : null;
    const digest = result.ok ? result.text : failedDigestText(tool, { error: result.error, written, tries, next });
    // Its end, saved whole, then its digest (closeRun): a later look must not read this run as one the last helper left.
    const end = { ...base, running: false, finished: written, code, ok: !!result.ok, error: result.ok ? null : clip(result.error, 400), summary: result.summary || null, next,
      log: logFile ? basename(logFile) : null, ...owing(digest) };
    closeRun(tool.id, end);
    current = null;
    log(`${tool.id}: ${result.ok ? `done, ${result.summary}` : `did not finish: ${clip(result.error, 200)}`}`);
  }

  // A run the last helper left is over: it counts as a try that did not finish, and its digest says so. `js` is its
  // record, which says it is running. Its end is saved as finishRun saves one (closeRun): whole, only over that same
  // record, and one that cannot be saved now is saved at a later look, with nothing started until then (ChatGPT's review
  // of hub #618, round 2, Should fix 4, and round 3, Must fix 1). Says what came of it (closeRun), so that a look that
  // finds another run's record in its place starts nothing (round 4, Must fix 1).
  function letGo(id, js, why) {
    const written = new Date(now()).toISOString();
    const tries = Number.isInteger(js.tries) && js.tries > 0 ? js.tries : 1;
    const next = tries < MAX_TRIES ? new Date(Date.parse(written) + TRY_AGAIN_MS).toISOString() : null;
    const tool = tools.find((t) => t.id === id);
    const { launching, ...was } = js;
    log(`${id}: ${why}`);
    return closeRun(id, { ...was, running: false, finished: written, ok: false, error: why, next, ...owing(tool ? failedDigestText(tool, { error: why, written, tries, next }) : null) }, js);
  }

  /** One look. A run the last helper left "running" is checked, only its root ("Stopping a run"; lastRoot, rootState):
   *  still going, or cannot tell, and nothing starts; gone, and it is over. Then the first due tool starts. A tool from
   *  another pet's folder that is not on this PC is skipped. What it returns settles once the look is done. */
  async function look() {
    if (looking || run || current) return;
    looking = true;
    try {
      // What this helper could not save or write before (ChatGPT's review of hub #618, round 2, Should fixes 3 and 4).
      // First the ends not saved yet, once the state can be read: each end only over the run's own record, and then its
      // digest (closeRun).
      for (const [id, { end, from }] of [...endsOwed]) {
        if (!read()) break; // read() said why
        closeRun(id, end, from);
      }
      // Then the digests that saved records still owe, each as its record is by then (payDigest). Their text is in the
      // record, so a helper started later writes them too; if the record cannot be saved now, it keeps the text, and both
      // are done again at a later look.
      for (const tool of tools) payDigest(tool);
      const s0 = read();
      if (!s0) return; // read() said why: every timed tool holds
      // What was found and said of a run is forgotten once its record is another one, or none (waits).
      for (const [id, w] of waits) if (!same(w.js, s0.tools[id])) waits.delete(id);
      let held = false;
      for (const [id, js] of Object.entries(s0.tools)) {
        if (isOver(js) || endedHere(id, js)) continue;
        // A record that does not say whether its run is going may be of one that is: it is waited on (isOver). A run
        // found over is let go; if its record is another run's by then, that run holds the timed tools, as any run that
        // may still be going does, and it is checked at the next look (ChatGPT's review of hub #618, round 4, Must fix 1).
        const left = js?.running === true ? lastRoot(js, { platform }) : { why: UNCLEAR };
        let state = 'unknown', why = left.why || null;
        if (left.pid) {
          try { ({ state, why } = rootState(await infoImpl(left.pid, { platform }), left)); } catch (e) { state = 'unknown'; why = e.message || String(e); }
        }
        // Looking a process up takes a while, this one or an earlier record's, so the record is read again before
        // anything is written for it. One that is no longer what this look read (another run's, or its own run's end)
        // stays as it is, and so does its digest: it holds the timed tools in this look, and is checked at the next
        // (found while fixing ChatGPT's round 5 of hub #618).
        const s1 = read();
        if (!s1) return; // read() said why: every timed tool holds
        // What was found and said of it holds while it is waited on: it is kept again below, if it still is.
        const w = waits.get(id) ?? { js };
        waits.delete(id);
        if (!same(s1.tools[id], js)) { log(`${id}: ${CHANGED}`); held = true; continue; }
        if (left.letGo) { if (letGo(id, js, left.letGo) === 'other') held = true; continue; }
        if (state === 'gone') { if (letGo(id, js, 'the helper stopped before the run finished') === 'other') held = true; continue; }
        held = true;
        waits.set(id, w);
        w.found = state;
        // Its digest is written when what it says changes, not at every look; what is said is remembered only once it
        // is written, so a note that could not be written is written at the next look (round 1, Should fix 5).
        const says = `${state}: ${why || ''}`;
        if (w.noted === says) continue;
        if (w.logged !== says) {
          w.logged = says;
          log(state === 'going' ? `${id}: a run the last helper left is still going (process ${left.pid}); nothing starts until it ends`
            : `${id}: cannot tell whether a run the last helper left is still going (${clip(why, 200)}); nothing starts until it can`);
        }
        const tool = tools.find((t) => t.id === id);
        if (tool && writeDigest(tool, waitingDigestText(tool, { written: new Date(now()).toISOString(), started: iso(js?.started) ? js.started : null, pid: left.pid || null, why: state === 'going' ? null : why }), js)) continue;
        w.noted = says;
      }
      // An end that waits to be saved holds them too, as a run that may still be going does.
      if (held || endsOwed.size > 0 || stopped || busy()) return;
      const at = now();
      const s = read();
      // Nothing starts while the state shows a run that may still be going, such as one whose record was put there while
      // the records above were checked: it is checked at the next look. A tool whose last digest is still owed waits
      // (owes), and launch() checks its record again before it replaces it.
      if (!s || !quiet(s)) return;
      const tool = tools.find((t) => isDue(t, s.tools[t.id], at) && placeOf(t, root) !== 'absent' && !owes(s, t));
      if (tool) launch(tool, at);
    } catch (e) { log(`timed tools could not look: ${e.message}`); } finally { looking = false; }
  }

  function start() {
    if (timer) return;
    stopped = false;
    first = setTimeout(look, firstMs);
    timer = setInterval(look, everyMs);
  }
  function stop() {
    clearTimeout(first);
    clearInterval(timer);
    first = timer = null;
    stopped = true;
    if (run) run.halt('the Flash Audit helper stopped, so the run was stopped too');
    return pending;
  }
  /** Why a full Flash Audit Run should not start now, or null: the Run checks the timed tools as they check it
   *  (ChatGPT's review of hub #618, round 1, Should fix 7). A timed tool is running; or a run the last helper left may
   *  still be going (not checked yet, still going, or cannot tell; a record that does not say whether its run is over
   *  counts too); or their state cannot be read, so that cannot be told. A run whose end only waits to be saved has
   *  ended, and does not count while its record is still its own; another run's record in its place counts (round 4,
   *  Must fix 2). */
  function working() {
    const nameOf = (id) => tools.find((t) => t.id === id)?.name || id;
    if (current) return `The Farm's timed tools are running ${nameOf(current)}`;
    const s = read();
    if (!s) return "The Farm's timed tools cannot read their state, so they cannot tell whether a run is going";
    const id = Object.keys(s.tools).find((k) => !isOver(s.tools[k]) && !endedHere(k, s.tools[k]));
    if (!id) return null;
    const what = `a run of ${nameOf(id)} that the last helper left`;
    // Of that very run, if a look has checked it (waits).
    const found = same(waits.get(id)?.js, s.tools[id]) ? waits.get(id).found : null;
    return found === 'going' ? `${what} is still going`
      : found === 'unknown' ? `The Farm's timed tools cannot tell whether ${what} is still going`
        : `The Farm's timed tools have not yet checked whether ${what} is still going`;
  }
  /** For GET /timed: each tool's time and its last run, and why a full Run would wait now (working). */
  function status() {
    const s = read();
    return { running: current, held: working(), tools: tools.map((t) => {
      const place = placeOf(t, root);
      // A digest a record still owes stays in the state file; GET /timed says only that it is not written yet.
      const rec = s?.tools[t.id];
      const last = rec !== null && typeof rec === 'object' && !Array.isArray(rec) ? { ...rec, digestOwed: undefined } : rec ?? null;
      return { id: t.id, name: t.name, owner: t.owner, when: t.when, task: t.task, digest: join(...t.folder, t.digest), here: place === 'here', place, last };
    }) };
  }
  return { start, stop, look, status, working, stateFile };
}
