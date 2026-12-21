// The day each page last changed, kept by the build (Astra, 2026-12-08, hub #623: "the dates are not getting updated
// ... we need a systemic change so that happens every time"). Before this, a pet program's title showed the day the pet
// joined pets.json (`added`) and its Pet ID said "page spawned 20261018", a date typed into the spawner, so neither ever
// moved.
//
// How it works: the spawner writes LAST_CHANGE wherever a page shows its date. This file fingerprints each page with
// that mark still in it (so the date itself never counts as a change), and compares the fingerprint with the one in
// status/page-dates-20261208.json. Same fingerprint: the page keeps its recorded day. New fingerprint: the page changed,
// so it gets today's date and the record is updated. npm run build writes the record; the tests read it and fail when a
// page changed and the build was not run. Nobody types a date. Claude Opus 5.5 (claude-opus-5-5), 2026-12-08.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

export const DATES_FILE = 'status/page-dates-20261208.json';
/** Where a page shows the day it last changed: LAST_CHANGE as 2026-12-08, LAST_CHANGE_SHORT as 20261208 (the title's
 *  `v0.4.0 // 20261208`). Replaced by stampDates; never left in a written page. */
export const LAST_CHANGE = '\u0000last-change\u0000';
export const LAST_CHANGE_SHORT = '\u0000last-change-short\u0000';
const MARKS = /\u0000last-change(-short)?\u0000/g;
/** What a page shows when the record has no day for it and no build is running (only in tests: the page then differs
 *  from the one on disk, and the test says to run npm run build). */
export const NOT_BUILT = 'date not stamped: run npm run build';

const ABOUT = 'The day each generated page last changed, written by npm run build (scripts/page-dates-20261208.mjs). '
  + 'Never edit it by hand: a page whose fingerprint changed gets the day it was built.';

/** A page with a stand-in day in place of its marks, for checks that read a page before the build dates it (the Flash
 *  Audit's page checks on The Farm's page). */
export const withSampleDate = (text) => text.replace(MARKS, (_, short) => (short ? '20000101' : '2000-01-01'));

export const fingerprint = (text) => createHash('sha256').update(text).digest('hex').slice(0, 16);

/** Today on this computer, as YYYY-MM-DD. PETOS_TODAY sets it for tests. */
export function today() {
  if (process.env.PETOS_TODAY) return process.env.PETOS_TODAY;
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function readDates(root = '.') {
  const p = `${root}/${DATES_FILE}`;
  return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : { about: ABOUT, pages: {} };
}

export function writeDates(root, record) {
  const pages = Object.fromEntries(Object.keys(record.pages).sort().map((k) => [k, record.pages[k]]));
  writeFileSync(`${root}/${DATES_FILE}`, `${JSON.stringify({ about: ABOUT, pages }, null, 2)}\n`);
}

/**
 * Put each page's day in place of its marks. `files` is { path: text }; only texts holding a mark are dated.
 * With `day` (a build), a changed page gets that day; without it (a test), it shows NOT_BUILT.
 * Returns { files, record, changed: [paths whose day moved] }.
 */
export function stampDates(files, record, { day = null } = {}) {
  const pages = { ...(record?.pages || {}) };
  const out = {}, changed = [];
  for (const [path, text] of Object.entries(files)) {
    if (!text.includes(LAST_CHANGE) && !text.includes(LAST_CHANGE_SHORT)) { out[path] = text; continue; }
    const print = fingerprint(text), was = pages[path];
    let when = was && was.fingerprint === print ? was.changed : null;
    if (!when && day) { when = day; pages[path] = { changed: day, fingerprint: print }; changed.push(path); }
    out[path] = text.replace(MARKS, (_, short) => (!when ? NOT_BUILT : short ? when.replace(/-/g, '') : when));
  }
  // A page that is no longer built leaves the record.
  for (const path of Object.keys(pages)) if (!(path in files)) delete pages[path];
  return { files: out, record: { about: ABOUT, pages }, changed };
}
