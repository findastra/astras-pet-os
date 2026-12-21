// The Farm: farm-reliability-lab, a read-only scorecard of test results another pet already produced
// (docs/farmer-agent-operations-20261121.md, "New Farmer tools", item 3). Agent Ant (Agent Colony) and each pet run the
// tests; the Farmer only reports them. It never runs a test, never promotes a model or template, and never sends data.
// Input: an explicit local JSON file, an array of receipts (or { receipts: [...] }):
//   { agent, version, suite, attempt, result: "pass" | "fail", model, template, evidence (link or path), checker }
// A receipt with no evidence is counted apart: it is reported, never counted as a verified pass or fail.
// Usage: node scripts/farm-reliability-lab-20261121.mjs <receipts.json> [--baseline <version>] [--json]
// By Astra. Specified by OpenAI GPT-6 (2026-11-21); written by Claude Opus 5.5 (claude-opus-5-5), 2026-12-01.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

/** Scorecard grouped by agent and version, with regressions against a baseline version when one is named. */
export function scorecard(receipts, { baseline } = {}) {
  const list = Array.isArray(receipts) ? receipts : (receipts?.receipts || []);
  const groups = new Map(), rejected = [];
  for (const [i, r] of list.entries()) {
    if (typeof r?.agent !== 'string' || typeof r?.version !== 'string' || !['pass', 'fail'].includes(r?.result)) { rejected.push(i); continue; }
    const key = `${r.agent}\u0000${r.version}`;
    if (!groups.has(key)) groups.set(key, { agent: r.agent, version: r.version, receipts: [] });
    groups.get(key).receipts.push(r);
  }
  const rows = [...groups.values()].map(({ agent, version, receipts: rs }) => {
    const verified = rs.filter((r) => typeof r.evidence === 'string' && r.evidence.trim());
    const pass = verified.filter((r) => r.result === 'pass').length;
    const suites = {};
    for (const r of verified) {
      const s = (suites[r.suite || 'unnamed'] ||= { pass: 0, fail: 0 });
      s[r.result] += 1;
    }
    return { agent, version, verified: verified.length, pass, fail: verified.length - pass,
      passRate: verified.length ? pass / verified.length : 'unknown', missingEvidence: rs.length - verified.length,
      models: [...new Set(rs.map((r) => r.model).filter(Boolean))].sort(),
      templates: [...new Set(rs.map((r) => r.template).filter(Boolean))].sort(),
      checkers: [...new Set(verified.map((r) => r.checker).filter(Boolean))].sort(), suites };
  }).sort((a, b) => a.agent.localeCompare(b.agent) || a.version.localeCompare(b.version));
  // A regression: a suite that passed every verified attempt on the baseline and failed at least once on a later version.
  const regressions = [];
  if (baseline) for (const base of rows.filter((r) => r.version === baseline)) {
    for (const other of rows.filter((r) => r.agent === base.agent && r.version !== baseline)) {
      for (const [suite, s] of Object.entries(other.suites)) {
        const b = base.suites[suite];
        if (b && b.pass > 0 && b.fail === 0 && s.fail > 0) regressions.push({ agent: base.agent, suite, from: baseline, to: other.version, failed: s.fail });
      }
    }
  }
  return { schema: 'farm-reliability-lab-v1', provenance: 'supplied test receipts (Agent Ant and each pet run the tests)',
    computed: true, promotes: false, baseline: baseline || null, rows, regressions, rejectedReceipts: rejected.length };
}

const invoked = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invoked) {
  const args = process.argv.slice(2), file = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--baseline');
  if (!file) { console.error('Usage: node scripts/farm-reliability-lab-20261121.mjs <receipts.json> [--baseline <version>] [--json]'); process.exit(2); }
  const report = scorecard(JSON.parse(readFileSync(file, 'utf8')), { baseline: args.includes('--baseline') ? args[args.indexOf('--baseline') + 1] : undefined });
  if (args.includes('--json')) console.log(JSON.stringify(report, null, 2));
  else {
    console.log(`Farm reliability lab (read-only report, from ${file}; promotes nothing): ${report.rows.length} agent versions`);
    for (const r of report.rows) console.log(`${r.agent} ${r.version}: ${r.pass}/${r.verified} verified passes`
      + `${r.missingEvidence ? '; ' + r.missingEvidence + ' without evidence' : ''}`);
    for (const g of report.regressions) console.log(`Regression: ${g.agent} ${g.suite} ${g.from} -> ${g.to} (${g.failed} failed)`);
  }
}
