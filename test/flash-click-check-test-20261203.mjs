// The Flash Audit's rows A10, A48 and A59 take click-check's results (Astra's answer 12 to the 2026-12-01 deck,
// 2026-12-03, card 057). Made-up reports only: no browser, no network. Claude Opus 5.5 (claude-opus-5-5), 2026-12-03.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { clickCheckRows, newestReport, pageOf, CLICK_CHECK_ROWS, MAX_AGE_DAYS } from '../scripts/flash-click-check-20261203.mjs';
import { VERDICTS, LABEL } from '../scripts/click-check-20261019.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const finding = (verdict, label, extra = {}) => ({ verdict, label, tag: 'a', target: '', why: 'because', effects: [], ...extra });
const report = (findings, date = '20261203', page = pageOf('rgbee')) => ({ date, label: LABEL, browser: 'Edge', seconds: 1, pages: [{ page, clicked: findings.length, findings }] });

test('the three rows are the ones Astra named, and the problems are click-check\'s own', () => {
  assert.deepEqual(Object.values(CLICK_CHECK_ROWS).sort(), ['A10', 'A48', 'A59']);
  const problems = Object.entries(VERDICTS).filter(([, v]) => v.problem).map(([k]) => k);
  for (const v of problems) {
    const rows = clickCheckRows(report([finding(v, 'rgbee-system-map: on', { tag: 'button' })]), 'rgbee');
    assert.ok(rows.length === 1, `${v} on a light is a finding`);
  }
  for (const v of Object.keys(VERDICTS).filter((k) => !problems.includes(k))) {
    assert.deepEqual(clickCheckRows(report([finding(v, 'rgbee-system-map: on', { tag: 'button' })]), 'rgbee'), [], `${v} is a note, never a finding`);
  }
});

test('a light that a click shows broken is A48; a wrong place is A59; the app link that leads nowhere is A10', () => {
  const rows = clickCheckRows(report([
    finding('forgets', 'spotify-sync: report issues', { tag: 'button', why: 'after a reload it is back to how it was' }),
    finding('wrong-place', 'Open Light Hive with OpenRGB on the System Map', { why: 'it opens node deck-duck, not rgbee' }),
    finding('dead-end', 'the app it had before', { target: 'https://findastra.github.io/rgbee/', why: 'the page is not there (404)' }),
    finding('dead-end', 'a link to something else', { target: 'https://example.com/x' }),
    finding('throws', '(the page itself)', { why: 'when it opens: TypeError' }),
  ]), 'rgbee', { app: 'https://findastra.github.io/rgbee/' });
  assert.deepEqual(rows.map((r) => r.check), ['A48', 'A59', 'A10']);
  for (const r of rows) {
    assert.equal(r.status, 'Incorrect');
    assert.equal(r.source, 'click-check 20261203');
    assert.match(r.detail, /^click-check 20261203: "/);
  }
  assert.match(rows[0].detail, /spotify-sync: report issues" forgets/);
  // The app link is also found by its address, whatever its label.
  const byAddress = clickCheckRows(report([finding('nowhere', 'Open', { target: 'https://x.example/app' })]), 'rgbee', { app: 'https://x.example/app' });
  assert.deepEqual(byAddress.map((r) => r.check), ['A10']);
});

test('only the pet\'s own pet program page counts, and the same finding twice is one row', () => {
  const other = report([finding('wrong-place', 'Repo')], '20261203', pageOf('deck-duck'));
  assert.deepEqual(clickCheckRows(other, 'rgbee'), []);
  const twice = report([finding('wrong-place', 'Repo', { why: 'x' }), finding('wrong-place', 'Repo', { why: 'x' })]);
  assert.equal(clickCheckRows(twice, 'rgbee').length, 1);
  assert.deepEqual(clickCheckRows(null, 'rgbee'), []);
});

test('the newest report from the last week is taken; an older one, a broken one or none is not', () => {
  const dir = mkdtempSync(join(tmpdir(), 'click-check-test-'));
  try {
    const put = (date, body) => { mkdirSync(join(dir, date), { recursive: true }); writeFileSync(join(dir, date, `click-check-${date}.json`), body); };
    const now = Date.UTC(2026, 11, 3, 12);
    assert.equal(newestReport({ env: {}, dir, now }), null, 'no report yet');
    put('20261120', JSON.stringify(report([], '20261120')));
    assert.equal(newestReport({ env: {}, dir, now }), null, `older than ${MAX_AGE_DAYS} days`);
    put('20261201', JSON.stringify(report([], '20261201')));
    put('20261202', '{ not json');
    assert.equal(newestReport({ env: {}, dir, now }).date, '20261201', 'a broken file is passed over');
    put('20261203', JSON.stringify({ ...report([]), label: 'something else' }));
    assert.equal(newestReport({ env: {}, dir, now }).date, '20261201', 'a file that is not click-check\'s is passed over');
    const named = join(dir, '20261201', 'click-check-20261201.json');
    assert.equal(newestReport({ env: { CLICK_CHECK_REPORT: named }, dir: join(dir, 'nowhere'), now }).date, '20261201', 'CLICK_CHECK_REPORT names one');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('the auditor takes the report for those rows, and never runs a browser itself', () => {
  const auditor = readFileSync(join(root, 'scripts/idle-flash-audit-20261017.mjs'), 'utf8');
  assert.match(auditor, /import \{ newestReport, clickCheckRows \} from '\.\/flash-click-check-20261203\.mjs'/);
  assert.equal((auditor.match(/\.\.\.clickRows\(reg, prog\.repo\)/g) || []).length, 2, 'both kinds of pet: with a repo, and without one');
  assert.doesNotMatch(auditor, /click-check-20261019\.mjs/, 'the auditor imports no browser code');
  const matrix = readFileSync(join(root, 'docs/flash-audit-20261014.md'), 'utf8');
  for (const id of Object.values(CLICK_CHECK_ROWS)) {
    const row = matrix.split('\n').find((l) => l.startsWith(`| ⚪ ${id} |`) || l.startsWith(`| 🔵 ${id} |`));
    assert.ok(row && /click-check/.test(row), `${id}'s row in the matrix says it takes click-check's results`);
  }
});
