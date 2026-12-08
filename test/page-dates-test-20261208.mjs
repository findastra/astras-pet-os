// Every pet program page shows the day it last changed, kept by the build (Astra, 2026-12-08, hub #623: "the dates are
// not getting updated ... we need a systemic change so that happens every time"). Claude Opus 5.5 (claude-opus-5-5),
// 2026-12-08.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { stampDates, fingerprint, LAST_CHANGE, LAST_CHANGE_SHORT, NOT_BUILT, readDates, DATES_FILE } from '../scripts/page-dates-20261208.mjs';
import { readSpawnerSources, spawnerPages, spawnerFiles, pagePath, DATE } from '../scripts/pet-program-pages-20261018.mjs';
import { hubPart } from '../scripts/pet-packs-20261020.mjs';

const root = fileURLToPath(new URL('..', import.meta.url)).replace(/[\\/]$/, '');

test('an unchanged page keeps its day; a changed page gets the build day', () => {
  const page = `<h1>v1.0.0 // ${LAST_CHANGE_SHORT}</h1><dd>last changed ${LAST_CHANGE}</dd>`;
  const record = { pages: { 'a.html': { changed: '2026-11-01', fingerprint: fingerprint(page) } } };
  const kept = stampDates({ 'a.html': page }, record, { day: '2026-12-08' });
  assert.equal(kept.files['a.html'], '<h1>v1.0.0 // 20261101</h1><dd>last changed 2026-11-01</dd>');
  assert.deepEqual(kept.changed, []);
  const edited = stampDates({ 'a.html': `${page}<p>new</p>` }, record, { day: '2026-12-08' });
  assert.equal(edited.files['a.html'], '<h1>v1.0.0 // 20261208</h1><dd>last changed 2026-12-08</dd><p>new</p>');
  assert.deepEqual(edited.changed, ['a.html']);
  assert.equal(edited.record.pages['a.html'].changed, '2026-12-08');
});

test('without a build, a changed page says it was not built, so it differs from the page on disk', () => {
  const out = stampDates({ 'a.html': `x ${LAST_CHANGE}` }, { pages: {} });
  assert.equal(out.files['a.html'], `x ${NOT_BUILT}`);
});

test('a page that is no longer built leaves the record; a page with no date is left alone', () => {
  const out = stampDates({ 'b.html': 'no date here' }, { pages: { 'gone.html': { changed: '2026-11-01', fingerprint: 'x' } } }, { day: '2026-12-08' });
  assert.deepEqual(out.record.pages, {});
  assert.equal(out.files['b.html'], 'no date here');
});

test(`every pet program page has its day in ${DATES_FILE} (run npm run build when this fails)`, () => {
  const record = readDates(root);
  const files = spawnerFiles(readSpawnerSources(root));
  for (const d of spawnerPages(readSpawnerSources(root))) {
    const path = pagePath(d.repo), html = files[path];
    assert.ok(record.pages[path], `${path} has no day in ${DATES_FILE}: run npm run build`);
    assert.ok(!html.includes(NOT_BUILT) && !html.includes('\u0000'), `${path} changed since the last build: run npm run build`);
    const day = record.pages[path].changed;
    assert.ok(html.includes(` // ${day.replace(/-/g, '')}</span></h1>`), `${path}: the title shows the day it last changed, ${day}`);
    assert.ok(html.includes(`<dt>Updated</dt><dd>last changed ${day} `), `${path}: the Pet ID's Updated says ${day}`);
  }
});

test('no page shows a date typed into the spawner, or the day the pet joined as its update', () => {
  const files = spawnerFiles(readSpawnerSources(root));
  for (const [path, html] of Object.entries(files)) {
    assert.ok(!html.includes(`page spawned ${DATE}`), `${path} still says "page spawned ${DATE}"`);
    assert.ok(!/<dt>Updated<\/dt><dd>page spawned/.test(html), `${path}: Updated is the day the page last changed`);
  }
  // The page builder never puts a fixed date beside the version again.
  const spawner = readFileSync(`${root}/scripts/pet-program-pages-20261018.mjs`, 'utf8');
  assert.ok(!spawner.includes('ymd(d.added) || DATE'), 'the title date comes from the build, not from pets.json `added`');
});

test('a pet pack\'s copy of a page shows the day the build recorded, never the marks (Codex\'s review of #628)', () => {
  const src = readSpawnerSources(root), record = readDates(root);
  for (const repo of ['evidence-locker', 'drum-dog']) {
    const path = pagePath(repo), html = String(hubPart(src, repo, root).files.get(path));
    const day = record.pages[path].changed;
    assert.ok(!html.includes('\u0000'), `${repo}: the pack's page still holds a date mark`);
    assert.ok(html.includes(` // ${day.replace(/-/g, '')}</span></h1>`) && html.includes(`last changed ${day} `), `${repo}: the pack's page shows ${day}`);
  }
});
