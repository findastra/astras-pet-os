// The Flash Audit takes click-check's results for rows A10, A48 and A59 (Astra's answer 12 to the 2026-12-01 deck,
// 2026-12-03, card 057: "should Flash Audit A10, A48 and A59 run click-check?", yes). Those three rows read files: the
// configured addresses, the page's markup and the registry. click-check (The Farm's tool, scripts/click-check-20261019.mjs,
// `npm run click-check`) clicks every button and link of the pet program pages in a real browser, the way a person does.
// So the auditor (scripts/idle-flash-audit-20261017.mjs) also takes what click-check's newest report found on each
// pet's own pet program page:
//   A10 website route: the link to the pet's app (today's app, `app_url`, or its live page) is a dead end or goes nowhere;
//   A48 paired lights: a light (ON/OFF or maintenance) goes nowhere, throws, forgets, is covered or moves when pressed;
//   A59 pet program and its link: a link goes to the wrong place by the registry's rules (the System Map node, the repo,
//       today's app, another pet's page): click-check's "wrong place".
// It never runs click-check (a browser run takes about 15 minutes); it reads the newest report, at most a week old, from
// CLICK_CHECK_REPORT or click-check's folders (CLICK_CHECK_DIRS), and says which report it took. Since 2026-12-07 The
// Farm's timed tools run click-check every Saturday and keep its report in Documents\Astra's PetOS Data\astras-pet-os\
// click-check\<day>\ (card 511, finding E4: Windows empties the temp folder); a run by hand still writes to the
// computer's temp folder, so both are read, newest first. A report holds no path from the computer. Node's built-in
// modules only. Claude Opus 5.5 (claude-opus-5-5), 2026-12-03; the timed tools' folder 2026-12-07.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

export const CLICK_CHECK_ROWS = { route: 'A10', lights: 'A48', link: 'A59' };
export const MAX_AGE_DAYS = 7;
// click-check's verdicts that are problems (its VERDICTS with problem: true), in its own words.
const PROBLEMS = { nowhere: 'goes nowhere', 'dead-end': 'is a dead end', 'wrong-place': 'goes to the wrong place', throws: 'throws an error',
  forgets: 'forgets (after a reload it is back to how it was)', covered: 'is covered', moves: 'moves when pressed' };
// A light, as the pet program spawner names it for a screen reader: "<item>: on", "<item>: off, not built yet",
// "<item>: report issues", "<item>: checked, and it works", "<item>: not created", "<item>: not seen running" ...
const LIGHT = /^[^:]+: (?:on|off|report issues|checked|not checked|not created|not seen running|an update)/;
// The link to the pet's app on its page (L4's Pet ID: "the app it had before"; older pages said "Open today's app").
const APP = /the app it had before|today'?s app/i;

/** The pet program page of a repo, as click-check names it (repo-relative). */
export const pageOf = (repo) => `apps/pet-programs/${repo}-20261018.html`;

const DAY = 24 * 60 * 60 * 1000;
const dateOf = (yyyymmdd) => (/^\d{8}$/.test(yyyymmdd || '') ? Date.UTC(+yyyymmdd.slice(0, 4), +yyyymmdd.slice(4, 6) - 1, +yyyymmdd.slice(6, 8)) : NaN);

// The timed tools' folder (in Documents\Astra's PetOS Data, two folders above the farm), then the temp folder's.
export const CLICK_CHECK_FOLDER = ['astras-pet-os', 'click-check'];
export const CLICK_CHECK_DIRS = [resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', "Astra's PetOS Data", ...CLICK_CHECK_FOLDER), join(tmpdir(), 'click-check')];

/** Every click-check-<date>.json in the dated folders (<folder>/<day>/) of `dirs`, newest date first. A run that went
 *  past midnight names its report by the day it ended, so the file's own date counts, not its folder's. */
export function reportFiles(dirs) {
  const found = [];
  for (const dir of dirs) {
    if (!existsSync(dir)) continue;
    for (const day of readdirSync(dir).filter((d) => /^\d{8}$/.test(d))) {
      let names = [];
      try { names = readdirSync(join(dir, day)); } catch { continue; }
      for (const n of names) { const m = /^click-check-(\d{8})\.json$/.exec(n); if (m) found.push({ date: m[1], file: join(dir, day, n) }); }
    }
  }
  return found.sort((a, b) => b.date.localeCompare(a.date)).map((x) => x.file);
}

/** The newest click-check report: the file CLICK_CHECK_REPORT names, else the newest click-check-<date>.json in
 *  click-check's folders (`dirs`, or the one `dir`). { report, date } or null: none, unreadable, not click-check's,
 *  or older than `maxAgeDays`. */
export function newestReport({ env = process.env, dir = null, dirs = dir ? [dir] : CLICK_CHECK_DIRS, now = Date.now(), maxAgeDays = MAX_AGE_DAYS } = {}) {
  let files = [];
  if (env.CLICK_CHECK_REPORT) files = [env.CLICK_CHECK_REPORT];
  else files = reportFiles(dirs);
  for (const f of files) {
    let report;
    try { report = JSON.parse(readFileSync(f, 'utf8')); } catch { continue; }
    if (!report || !Array.isArray(report.pages) || !/click-check/.test(report.label || '')) continue;
    const at = dateOf(report.date);
    if (!(now - at <= maxAgeDays * DAY)) return null; // the newest is too old, so every older one is too
    return { report, date: report.date };
  }
  return null;
}

/** The rows click-check's report gives one pet's page: A10, A48 and A59 findings, each a problem a click found there.
 *  `app` is the pet's app address in pets.json (`app_url` or `interface_live_url`), for A10. */
export function clickCheckRows(report, repo, { app = null } = {}) {
  const page = (report?.pages || []).find((p) => p.page === pageOf(repo));
  if (!page) return [];
  const source = `click-check ${report.date}`;
  const rows = [];
  const seen = new Set();
  for (const f of page.findings || []) {
    const what = PROBLEMS[f.verdict];
    const label = String(f.label || '');
    if (!what || label.startsWith('(')) continue; // the page itself, or what it loads: not one of these rows
    const target = String(f.target || f.href || '');
    let check = null;
    if (f.verdict === 'wrong-place') check = CLICK_CHECK_ROWS.link;
    else if (f.tag === 'button' && LIGHT.test(label)) check = CLICK_CHECK_ROWS.lights;
    else if ((f.verdict === 'dead-end' || f.verdict === 'nowhere') && (APP.test(label) || (app && target && target === app))) check = CLICK_CHECK_ROWS.route;
    if (!check) continue;
    const detail = `${source}: "${label.slice(0, 80)}" ${what}${f.why ? `: ${String(f.why).slice(0, 200)}` : ''}.`;
    if (seen.has(check + detail)) continue;
    seen.add(check + detail);
    rows.push({ check, status: 'Incorrect', detail, source });
  }
  return rows;
}
