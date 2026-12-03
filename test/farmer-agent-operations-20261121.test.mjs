// Tests for the Farmer's four read-only tools (docs/farmer-agent-operations-20261121.md, "Acceptance before UI
// integration"). No network, no AI, no files written. Claude Opus 5.5 (claude-opus-5-5), 2026-12-01.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { analyze } from '../scripts/farm-dependency-impact-20261121.mjs';
import { buildView, checkSections, score, SECTIONS_PATH } from '../scripts/flash-audit-priority-20261121.mjs';
import { readMatrix } from '../scripts/flash-matrix-20261018.mjs';
import { pulse, percentile } from '../scripts/farm-pulse-20261121.mjs';
import { scorecard } from '../scripts/farm-reliability-lab-20261121.mjs';

const need = (repo, how = 'required') => ({ repo, how });
const registry = {
  pets: [
    { repo: 'a', needs: { pets: [need('b')] } },
    { repo: 'b', needs: { pets: [need('c')], core: [{ part: 'node', how: 'required' }] } },
    { repo: 'c', needs: { pets: [need('d', 'optional')] } },
  ],
  pipeline: [{ repo: 'd', needs: { pets: [need('ghost')] } }, { repo: 'e' }],
  seeds: { about: 'x', pets: [{ repo: 'f', needs: { pets: [need('a')] } }, { pet: 'No Repo Yet' }] },
};

test('dependency impact: transitive required dependents, optional edges do not propagate', () => {
  const r = analyze(registry);
  const by = Object.fromEntries(r.impact.map((p) => [p.repo, p]));
  assert.deepEqual(by.c.transitiveDependents, ['a', 'b', 'f']);
  assert.deepEqual(by.d.transitiveDependents, []);
  assert.deepEqual(by.b.directlyRequiredBy, ['a']);
});

test('dependency impact: seeds is an object in pets.json and its pets are read; entries with no repo are counted', () => {
  const r = analyze(registry);
  assert.ok(r.impact.some((p) => p.repo === 'f' && p.stage === 'seeds'));
  assert.equal(r.totals.skippedWithoutRepo, 1);
});

test('dependency impact: unregistered targets and missing needs are warnings, never invented links', () => {
  const r = analyze(registry);
  assert.ok(r.warnings.some((w) => w.kind === 'unregistered-pet-dependency' && w.target === 'ghost'));
  assert.ok(r.warnings.some((w) => w.kind === 'no-needs-record' && w.repo === 'e'));
  assert.equal(r.impact.find((p) => p.repo === 'ghost'), undefined);
});

test('dependency impact: cycles are found', () => {
  const r = analyze({ pets: [{ repo: 'x', needs: { pets: [need('y')] } }, { repo: 'y', needs: { pets: [need('x')] } }] });
  assert.equal(r.cycles.length, 1);
});

test('dependency impact: the real pets.json loads with no cycles', () => {
  const r = analyze(JSON.parse(readFileSync(new URL('../pets.json', import.meta.url), 'utf8')));
  assert.ok(r.totals.pets > 0);
  assert.deepEqual(r.cycles, []);
});

test('flash audit view: every matrix row is in exactly one section of the real sections file', () => {
  const { order } = readMatrix();
  const config = JSON.parse(readFileSync(SECTIONS_PATH, 'utf8'));
  assert.deepEqual(checkSections(order, config.sections), []);
  assert.equal(config.sections.length, 5);
});

test('flash audit view: a missing or partial rating is unassessed, never scored low', () => {
  assert.equal(score(undefined, 3), null);
  assert.equal(score({ severity: 5, likelihood: 5 }, 3), null);
  assert.equal(score({ severity: 0, likelihood: 1, detectability: 1 }, 0), null);
  assert.equal(score({ severity: 2, likelihood: 3, detectability: 4 }, 1), 48);
  assert.equal(score({ severity: 1, likelihood: 1, detectability: 1 }, 50, 10), 11);
});

const matrix = { order: ['A01', 'A02', 'A03', 'A04'], dot: { A01: '⚪', A02: '⚪', A03: '🔵', A04: '⚪' },
  title: { A01: 'one', A02: 'two', A03: 'three', A04: 'four' } };
const config = { sections: [{ id: 's1', title: 'S1', checks: ['A01', 'A02'] }, { id: 's2', title: 'S2', checks: ['A03', 'A04'] }],
  ratings: { A04: { severity: 5, likelihood: 5, detectability: 5 } } };
const ledger = { date: '20261201', pets: [
  { audited: true, repo: 'p1', rows: [{ check: 'A02', status: 'Missing' }] },
  { audited: true, repo: 'p2', rows: [{ check: 'A02', status: 'Incorrect' }, { check: 'A01', status: 'Pass' }] },
] };

test('flash audit view: risk mode puts the rated, failing and high-blast checks first; never renumbers', () => {
  const v = buildView({ matrix, config, ledger, impact: [{ repo: 'p1', transitiveDependents: ['q1', 'q2'] }], mode: 'risk' });
  assert.equal(v.derived, true);
  assert.deepEqual(v.sections.map((s) => s.id), ['s2', 's1']);
  assert.deepEqual(v.sections[1].rows.map((r) => r.id), ['A02', 'A01']);
  const a02 = v.sections[1].rows[0];
  assert.deepEqual(a02.failingPets, ['p1', 'p2']);
  assert.equal(a02.downstream, 2);
  assert.deepEqual(v.sections.flatMap((s) => s.rows.map((r) => r.id)).sort(), matrix.order);
});

test('flash audit view: canonical mode is the matrix order exactly', () => {
  const v = buildView({ matrix, config, ledger, impact: [], mode: 'canonical' });
  assert.deepEqual(v.sections.flatMap((s) => s.rows.map((r) => r.id)), matrix.order);
});

test('flash audit view: with no saved run the failing count is unknown, not zero', () => {
  const v = buildView({ matrix, config, ledger: null, impact: [], mode: 'risk' });
  assert.ok(v.sections.flatMap((s) => s.rows).every((r) => r.failingPets === null));
});

test('flash audit view: a section file that misses a matrix row is refused', () => {
  assert.throws(() => buildView({ matrix, config: { sections: [config.sections[0]] }, ledger: null, impact: [] }), /in no section/);
});

test('farm pulse: unknown and stale are said, never guessed', () => {
  const now = '2026-12-01T12:00:00Z';
  const r = pulse([
    { agent: 'log-den', at: '2026-12-01T11:50:00Z', kind: 'heartbeat' },
    { agent: 'log-den', at: '2026-12-01T11:00:00Z', kind: 'task', ok: true, ms: 100 },
    { agent: 'log-den', at: '2026-12-01T11:01:00Z', kind: 'task', ok: false, ms: 300, category: 'timeout' },
    { agent: 'quiet', at: '2026-12-01T08:00:00Z', kind: 'heartbeat' },
    { agent: 'bad', at: 'not a date', kind: 'heartbeat' },
  ], { now, staleMinutes: 60 });
  const by = Object.fromEntries(r.agents.map((a) => [a.agent, a]));
  assert.equal(by['log-den'].heartbeat, 'fresh');
  assert.equal(by['log-den'].tasks.completionRatio, 0.5);
  assert.deepEqual(by['log-den'].failureCategories, { timeout: 1 });
  assert.equal(by.quiet.heartbeat, 'stale');
  assert.equal(by.quiet.tasks.completionRatio, 'unknown');
  assert.equal(by.quiet.durationMs.p95, 'unknown');
  assert.equal(r.rejectedEvents, 1);
  assert.equal(percentile([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 95), 10);
});

test('reliability lab: missing evidence is counted apart, regressions found, nothing promoted', () => {
  const r = scorecard([
    { agent: 'chip', version: '1.0', suite: 'unit', result: 'pass', evidence: 'ci/1' },
    { agent: 'chip', version: '1.1', suite: 'unit', result: 'fail', evidence: 'ci/2' },
    { agent: 'chip', version: '1.1', suite: 'unit', result: 'pass' },
    { agent: 'chip', result: 'pass' },
  ], { baseline: '1.0' });
  const v11 = r.rows.find((x) => x.version === '1.1');
  assert.equal(v11.verified, 1);
  assert.equal(v11.missingEvidence, 1);
  assert.equal(r.rejectedReceipts, 1);
  assert.deepEqual(r.regressions, [{ agent: 'chip', suite: 'unit', from: '1.0', to: '1.1', failed: 1 }]);
  assert.equal(r.promotes, false);
});
