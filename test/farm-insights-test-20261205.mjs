// The Farm's two insight tools: their page data and their place on The Farm's page (Astra, 2026-12-05).
// No network, no AI. Claude Opus 5.5 (claude-opus-5-5), 2026-12-05.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { assertPublic } from '../scripts/public-safety-20261014.mjs';
import { buildFarmInsights, farmInsightsScript, INSIGHTS_DATA, INSIGHTS_SCHEMA } from '../scripts/farm-insights-20261205.mjs';

const root = new URL('..', import.meta.url).pathname;
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('farm insights: the committed page data is what the build writes now (run npm run build)', () => {
  assert.equal(read(INSIGHTS_DATA), farmInsightsScript(buildFarmInsights(root)));
});

test('farm insights: deterministic, no clock', () => {
  assert.equal(JSON.stringify(buildFarmInsights(root)), JSON.stringify(buildFarmInsights(root)));
});

test('farm insights: every order holds every Flash Audit check exactly once; matrix order is canonical', () => {
  const d = buildFarmInsights(root);
  assert.equal(d.schema, INSIGHTS_SCHEMA);
  const all = d.flash.sections.flatMap((s) => s.rows.map((r) => r.id)).sort();
  for (const mode of ['risk', 'quick', 'canonical']) {
    assert.deepEqual(d.flash.orders[mode].flatMap((s) => s.rows).sort(), all, mode);
  }
  const byPos = Object.fromEntries(d.flash.sections.flatMap((s) => s.rows).map((r) => [r.id, r.position]));
  const canonical = d.flash.orders.canonical.flatMap((s) => s.rows).map((id) => byPos[id]);
  for (const sec of d.flash.orders.canonical) {
    const pos = sec.rows.map((id) => byPos[id]);
    assert.deepEqual(pos, [...pos].sort((a, b) => a - b));
  }
  assert.equal(canonical.length, d.flash.totals.checks);
});

test('farm insights: every pet in the dependency data has a name, and no private path is published', () => {
  const d = buildFarmInsights(root);
  for (const p of d.deps.impact) assert.ok(d.names[p.repo], p.repo);
  assert.doesNotThrow(() => assertPublic(read(INSIGHTS_DATA), INSIGHTS_DATA));
});

test('farm insights: both pages load the data and stylesheet, and sit on The Farm page as tools', () => {
  const farm = read('apps/pet-programs/astras-pet-os-20261018.html');
  for (const [page, tool] of [['apps/astras-pet-os-flash-audit-impact-20261205.html', 'flash-audit-impact-view'],
    ['apps/astras-pet-os-dependency-impact-20261205.html', 'farm-dependency-impact']]) {
    const html = read(page);
    assert.match(html, /<script src="farm-insights-data-20261205\.js"><\/script>/);
    assert.match(html, /<link rel="stylesheet" href="farm-insights-20261205\.css">/);
    assert.ok(farm.includes(`data-name="${tool}"`), tool);
    assert.ok(farm.includes(page.slice('apps/'.length)), page);
  }
  const map = JSON.parse(read('system-map.json'));
  const nodes = JSON.stringify(map);
  for (const id of ['flash-audit-impact-view', 'farm-dependency-impact']) assert.ok(nodes.includes(`"id":"${id}"`), id);
});
