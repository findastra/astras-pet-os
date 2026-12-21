// The Farm: flash-audit-impact-view, a DERIVED risk-first view of the Flash Audit
// (docs/farmer-agent-operations-20261121.md, "New Farmer tools", item 6, and "Proposed audit sections").
// It reads the matrix (scripts/flash-matrix-20261018.mjs), the section map and Astra's ratings
// (docs/flash-audit-sections-20261201.json), the newest saved run (scripts/flash-audit-checks-20261108.mjs latestLedger)
// and the dependency graph (scripts/farm-dependency-impact-20261121.mjs). It NEVER changes the matrix, a check ID, its
// dot, a ledger, a page or a button. Read-only, Node built-ins, no network.
// Usage: node scripts/flash-audit-priority-20261121.mjs [--mode risk|quick|canonical] [--json]
// By Astra. Specified by OpenAI GPT-6 (2026-11-21); written by Claude Opus 5.5 (claude-opus-5-5), 2026-12-01.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, dirname, join } from 'node:path';
import { readMatrix } from './flash-matrix-20261018.mjs';
import { latestLedger, checkResults, AUTOMATED } from './flash-audit-checks-20261108.mjs';
import { analyze } from './farm-dependency-impact-20261121.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const SECTIONS_PATH = join(root, 'docs', 'flash-audit-sections-20261201.json');
export const MODES = ['risk', 'quick', 'canonical'];
const FACTORS = ['severity', 'likelihood', 'detectability'];

/** A rating is assessed only when all three factors are whole numbers 1 to 5; anything else is unassessed. */
export function score(rating, downstream, cap = 10) {
  if (!rating || !FACTORS.every((f) => Number.isInteger(rating[f]) && rating[f] >= 1 && rating[f] <= 5)) return null;
  return rating.severity * rating.likelihood * rating.detectability * (1 + Math.min(downstream, cap));
}

/** Every matrix ID must sit in exactly one section, and every section ID must be a matrix row. Returns problems. */
export function checkSections(order, sections) {
  const seen = new Map(), problems = [];
  for (const s of sections) for (const id of s.checks) {
    if (seen.has(id)) problems.push(`${id} is in both ${seen.get(id)} and ${s.id}`);
    seen.set(id, s.id);
    if (!order.includes(id)) problems.push(`${id} (section ${s.id}) is not in the matrix`);
  }
  for (const id of order) if (!seen.has(id)) problems.push(`${id} is in the matrix but in no section`);
  return problems;
}

/**
 * Build the view. matrix: { order, dot, title }; config: the sections file; ledger: latestLedger() or null;
 * impact: analyze(pets.json).impact. Each row: id, title, dot, position (canonical), failingPets, downstream, score.
 */
export function buildView({ matrix, config, ledger, impact, mode = 'risk' }) {
  if (!MODES.includes(mode)) throw new Error(`Unknown mode: ${mode} (use ${MODES.join(', ')})`);
  const problems = checkSections(matrix.order, config.sections);
  if (problems.length) throw new Error('Flash Audit sections: ' + problems.join('; '));
  const dependents = new Map((impact || []).map((p) => [p.repo, p.transitiveDependents]));
  const cap = config.propagation_cap ?? 10;
  const row = (id) => {
    const results = ledger ? checkResults(ledger, id) : null;
    const failingPets = results ? [...new Set(results.findings.map((f) => f.repo))].sort() : null;
    const reach = new Set();
    for (const repo of failingPets || []) for (const d of dependents.get(repo) || []) if (!failingPets.includes(d)) reach.add(d);
    const downstream = reach.size;
    const s = score(config.ratings?.[id], downstream, cap);
    return { id, title: matrix.title[id], dot: matrix.dot[id], position: matrix.order.indexOf(id),
      automated: AUTOMATED.includes(id), failingPets, downstream, score: s, assessed: s !== null };
  };
  // Canonical position is the stable tie-breaker everywhere, so equal rows keep the matrix's order.
  const byCanonical = (a, b) => a.position - b.position;
  const byRisk = (a, b) => (b.assessed - a.assessed) || ((b.score ?? 0) - (a.score ?? 0))
    || ((b.failingPets?.length ?? 0) - (a.failingPets?.length ?? 0)) || (b.downstream - a.downstream) || byCanonical(a, b);
  const byQuick = (a, b) => (b.automated - a.automated) || byRisk(a, b);
  const sort = { risk: byRisk, quick: byQuick, canonical: byCanonical }[mode];
  const sections = config.sections.map((s, i) => ({ id: s.id, title: s.title, listed: i, rows: s.checks.map(row).sort(sort) }));
  if (mode !== 'canonical') sections.sort((a, b) => sort(a.rows[0], b.rows[0]) || a.listed - b.listed);
  else sections.sort((a, b) => a.rows[0].position - b.rows[0].position);
  const all = sections.flatMap((s) => s.rows);
  return {
    schema: 'flash-audit-impact-view-v1', derived: true, mode,
    provenance: { matrix: 'docs/flash-audit-20261014.md', sections: 'docs/flash-audit-sections-20261201.json',
      ledger: ledger ? `docs/flash-audit-rounds-${ledger.date}/ledger-main.json` : null, graph: 'pets.json needs' },
    totals: { checks: all.length, assessed: all.filter((r) => r.assessed).length, unassessed: all.filter((r) => !r.assessed).length },
    sections: sections.map(({ listed, ...s }) => s),
  };
}

const invoked = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invoked) {
  const args = process.argv.slice(2);
  const mode = args.includes('--mode') ? args[args.indexOf('--mode') + 1] : 'risk';
  const view = buildView({
    matrix: readMatrix(), config: JSON.parse(readFileSync(SECTIONS_PATH, 'utf8')), ledger: latestLedger(root),
    impact: analyze(JSON.parse(readFileSync(join(root, 'pets.json'), 'utf8'))).impact, mode,
  });
  if (args.includes('--json')) console.log(JSON.stringify(view, null, 2));
  else {
    console.log(`Flash Audit, ${mode} view (derived; the matrix order is authoritative). ${view.totals.checks} checks, `
      + `${view.totals.assessed} rated, ${view.totals.unassessed} unassessed. Last run: ${view.provenance.ledger || 'none saved'}`);
    for (const s of view.sections) {
      console.log(`\n${s.title}`);
      for (const r of s.rows) console.log(`  ${r.dot} ${r.id} ${r.title}: ${r.assessed ? 'score ' + r.score : 'unassessed'}, `
        + `${r.failingPets === null ? 'no run' : r.failingPets.length + ' pets failing'}, ${r.downstream} downstream`);
    }
  }
}
