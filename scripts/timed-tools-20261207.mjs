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
// A tool from another pet's folder runs only where that folder is on this PC; elsewhere it is skipped.
// A tool whose time has passed runs at the next look (every five minutes), so a PC that was off on Saturday morning runs
// it when it is back. One tool at a time, never during a full Flash Audit Run. A run that fails is tried again an hour
// later, three times at most that week; one that runs past two hours is stopped and noted. Only the helper that holds
// the port runs them, and only on the device the walk is placed on, so two computers never both run them. What each run
// did is kept in TIMED_STATE beside The Farm's other files on this PC, never in a repo.
// Developer term: a cron-like scheduler with catch-up (anacron), run in-process by a supervised daemon.
// Node's built-in modules only (AGENTS.md). Claude Opus 5.5 (claude-opus-5-5), 2026-12-07.
import { spawn, execFileSync } from 'node:child_process';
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

// ---------- The timed tools ----------

/** The folder a tool runs from: the hub, or (with `home`) a pet's folder beside it, such as ../file-master. */
export const homeOf = (tool, root = ROOT) => (tool.home ? resolve(root, tool.home) : root);
const scriptOf = (tool, root) => join(homeOf(tool, root), tool.script);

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

/**
 * The timed tools' clock: every `everyMs` it looks whether a tool is due and runs it (one at a time), then writes its
 * digest. `busy()` holds a run back (a full Flash Audit Run is going). `spawnImpl`, `now`, `tokenOf` and `tools` are for
 * the test. start() begins looking (the helper calls it once it holds its port); stop() ends it and stops a run.
 */
export function createTimedTools({ root = ROOT, dataRoot = DATA_ROOT, node = process.execPath, log = () => {}, busy = () => false, tools = TIMED_TOOLS,
  now = () => Date.now(), spawnImpl = spawn, tokenOf = ghToken, everyMs = LOOK_EVERY_MS, firstMs = FIRST_LOOK_MS, limitMs = RUN_LIMIT_MS } = {}) {
  const stateFile = join(dataRoot, ...TIMED_STATE);
  let first = null, timer = null, child = null, current = null, looking = false;
  const read = () => {
    try { const s = readJson(stateFile); if (s?.schema === TIMED_SCHEMA && s.tools && typeof s.tools === 'object') return s; } catch { /* a new one */ }
    return { schema: TIMED_SCHEMA, tools: {} };
  };
  const write = (s) => { try { swapFile(stateFile, JSON.stringify(s, null, 1)); } catch (e) { log(`timed tools could not save: ${e.message}`); } };

  function launch(tool, at) {
    const s = read();
    const slot = new Date(slotBefore(at, tool.day, tool.hour)).toISOString();
    const before = s.tools[tool.id] || {};
    const tries = before.slot === slot ? (before.tries || 0) + 1 : 1;
    const stamp = denverDay(at);
    const folder = join(dataRoot, ...tool.folder);
    const home = homeOf(tool, root);
    const ctx = { root, home, folder, stamp, started: new Date(at).toISOString() };
    let fd = null, logFile = null;
    try {
      mkdirSync(folder, { recursive: true });
      logFile = join(folder, `${tool.id}-run-${stamp}.log`);
      fd = openSync(logFile, 'w');
    } catch (e) { log(`${tool.id}: could not open its log: ${e.message}`); }
    const env = { ...process.env };
    if (tool.token) { const t = tokenOf(); if (t) env.GITHUB_TOKEN = t; }
    s.tools[tool.id] = { slot, tries, running: true, started: ctx.started, finished: null, code: null, ok: false, error: null, digest: join(...tool.folder, tool.digest), log: logFile ? basename(logFile) : null };
    write(s);
    log(`${tool.id}: started (${tool.when}, try ${tries} of ${MAX_TRIES})`);
    let done = false, limit = null;
    const end = (code, why = null) => {
      if (done) return;
      done = true;
      if (limit) clearTimeout(limit);
      child = null;
      if (fd !== null) { try { closeSync(fd); } catch { /* already closed */ } }
      finishRun(tool, ctx, code, why, logFile, tries);
    };
    try {
      child = spawnImpl(node, [join(home, tool.script), ...tool.args(ctx)], { cwd: home, windowsHide: true, stdio: ['ignore', fd ?? 'ignore', fd ?? 'ignore'], env });
    } catch (e) { end(-1, e.message); return; }
    current = tool.id;
    limit = setTimeout(() => { log(`${tool.id}: still going after ${Math.round(limitMs / 60000)} minutes, stopped`); try { child?.kill(); } catch { /* gone */ } end(-1, `it was still going after ${Math.round(limitMs / 60000)} minutes, so it was stopped`); }, limitMs);
    child.on('error', (e) => end(-1, e.message));
    child.on('exit', (code) => end(code));
  }

  async function finishRun(tool, ctx, code, why, logFile, tries) {
    let text = '';
    try { text = logFile && existsSync(logFile) ? readFileSync(logFile, 'utf8') : ''; } catch { text = ''; }
    const written = new Date(now()).toISOString();
    let result;
    try { result = why ? { ok: false, error: why } : await tool.finish({ ...ctx, code, log: text, written }); } catch (e) { result = { ok: false, error: e.message }; }
    const s = read();
    const next = !result.ok && tries < MAX_TRIES ? new Date(Date.parse(written) + TRY_AGAIN_MS).toISOString() : null;
    try {
      swapFile(join(dataRoot, ...tool.folder, tool.digest), result.ok ? result.text : failedDigestText(tool, { error: result.error, written, tries, next }));
    } catch (e) { log(`${tool.id}: could not write its digest: ${e.message}`); }
    s.tools[tool.id] = { ...(s.tools[tool.id] || {}), running: false, finished: written, code, ok: !!result.ok, error: result.ok ? null : clip(result.error, 400), summary: result.summary || null, next };
    write(s);
    current = null;
    log(`${tool.id}: ${result.ok ? `done, ${result.summary}` : `did not finish: ${clip(result.error, 200)}`}`);
  }

  /** One look: a run left "running" by a helper that stopped is noted; then the first due tool starts. A tool whose
   *  script is not on this PC (another pet's folder that is not here) is skipped. */
  function look() {
    if (looking || child || current) return;
    looking = true;
    try {
      const s = read();
      let changed = false;
      for (const [id, js] of Object.entries(s.tools)) {
        if (!js?.running) continue;
        s.tools[id] = { ...js, running: false, finished: new Date(now()).toISOString(), ok: false, error: 'the helper stopped before the run finished' };
        changed = true;
      }
      if (changed) write(s);
      if (busy()) return;
      const at = now();
      const tool = tools.find((t) => isDue(t, s.tools[t.id], at) && existsSync(scriptOf(t, root)));
      if (tool) launch(tool, at);
    } catch (e) { log(`timed tools could not look: ${e.message}`); } finally { looking = false; }
  }

  function start() {
    if (timer) return;
    first = setTimeout(look, firstMs);
    timer = setInterval(look, everyMs);
  }
  function stop() {
    clearTimeout(first);
    clearInterval(timer);
    first = timer = null;
    if (child) { try { child.kill(); } catch { /* gone */ } }
  }
  /** For GET /timed: each tool's time and its last run. */
  function status() {
    const s = read();
    return { running: current, tools: tools.map((t) => ({ id: t.id, name: t.name, owner: t.owner, when: t.when, task: t.task, digest: join(...t.folder, t.digest), here: existsSync(scriptOf(t, root)), last: s.tools[t.id] || null })) };
  }
  return { start, stop, look, status, stateFile };
}
