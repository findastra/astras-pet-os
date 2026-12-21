// The Farm: farm-pulse, a read-only health summary of events another pet already records
// (docs/farmer-agent-operations-20261121.md, "New Farmer tools", item 2). Log Lynx (Log Den) owns the events; the
// Farmer only computes a summary from an export Astra gives it. It never collects, stores or sends anything.
// Input: an explicit local JSON file, an array of events (or { events: [...] }):
//   { agent, at (ISO time), kind: "heartbeat" | "task", ok (task only, true/false), ms (task duration), category }
// Log Den's real export format is not in this hub; this shape is an assumption until it is checked against Log Den.
// Usage: node scripts/farm-pulse-20261121.mjs <events.json> [--now ISO] [--stale-minutes N] [--json]
// By Astra. Specified by OpenAI GPT-6 (2026-11-21); written by Claude Opus 5.5 (claude-opus-5-5), 2026-12-01.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

/** Nearest-rank percentile of a sorted list, or null when empty. */
export function percentile(sorted, p) {
  if (!sorted.length) return null;
  return sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1))];
}

/** Summary per agent. Nothing measured is "unknown", never zero or healthy. */
export function pulse(events, { now = new Date(), staleMinutes = 60 } = {}) {
  const list = Array.isArray(events) ? events : (events?.events || []);
  const nowMs = new Date(now).getTime();
  const agents = new Map(), rejected = [];
  for (const [i, e] of list.entries()) {
    const t = Date.parse(e?.at);
    if (typeof e?.agent !== 'string' || !e.agent || Number.isNaN(t) || !['heartbeat', 'task'].includes(e?.kind)) { rejected.push(i); continue; }
    if (!agents.has(e.agent)) agents.set(e.agent, []);
    agents.get(e.agent).push({ ...e, t });
  }
  const summary = [...agents.entries()].map(([agent, evs]) => {
    const beats = evs.filter((e) => e.kind === 'heartbeat').map((e) => e.t);
    const lastBeat = beats.length ? Math.max(...beats) : null;
    const ageMin = lastBeat === null ? null : Math.round((nowMs - lastBeat) / 60000);
    const tasks = evs.filter((e) => e.kind === 'task' && typeof e.ok === 'boolean');
    const failed = tasks.filter((e) => !e.ok);
    const durations = tasks.map((e) => e.ms).filter((m) => Number.isFinite(m) && m >= 0).sort((a, b) => a - b);
    const categories = {};
    for (const e of failed) categories[e.category || 'uncategorized'] = (categories[e.category || 'uncategorized'] || 0) + 1;
    return {
      agent,
      heartbeat: lastBeat === null ? 'unknown' : (ageMin > staleMinutes ? 'stale' : 'fresh'),
      heartbeatAgeMinutes: ageMin,
      lastObservation: new Date(Math.max(...evs.map((e) => e.t))).toISOString(),
      tasks: { sample: tasks.length, completed: tasks.length - failed.length, failed: failed.length,
        completionRatio: tasks.length ? (tasks.length - failed.length) / tasks.length : 'unknown' },
      durationMs: { sample: durations.length, p50: durations.length ? percentile(durations, 50) : 'unknown',
        p95: durations.length ? percentile(durations, 95) : 'unknown' },
      failureCategories: categories,
      missing: [lastBeat === null && 'heartbeat', !tasks.length && 'task results', !durations.length && 'durations'].filter(Boolean),
    };
  }).sort((a, b) => a.agent.localeCompare(b.agent));
  return { schema: 'farm-pulse-v1', provenance: 'supplied event export (Log Lynx owns the events)', computed: true,
    now: new Date(nowMs).toISOString(), staleMinutes, agents: summary, rejectedEvents: rejected.length };
}

const invoked = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invoked) {
  const args = process.argv.slice(2), file = args.find((a, i) => !a.startsWith('--') && !['--now', '--stale-minutes'].includes(args[i - 1]));
  if (!file) { console.error('Usage: node scripts/farm-pulse-20261121.mjs <events.json> [--now ISO] [--stale-minutes N] [--json]'); process.exit(2); }
  const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
  const report = pulse(JSON.parse(readFileSync(file, 'utf8')), { now: opt('--now') || new Date(), staleMinutes: Number(opt('--stale-minutes') || 60) });
  if (args.includes('--json')) console.log(JSON.stringify(report, null, 2));
  else {
    console.log(`Farm pulse (read-only, from ${file}): ${report.agents.length} agents, ${report.rejectedEvents} events not understood`);
    for (const a of report.agents) console.log(`${a.agent}: heartbeat ${a.heartbeat}; tasks ${a.tasks.completed}/${a.tasks.sample}; `
      + `p50 ${a.durationMs.p50} ms, p95 ${a.durationMs.p95} ms${a.missing.length ? '; missing ' + a.missing.join(', ') : ''}`);
  }
}
