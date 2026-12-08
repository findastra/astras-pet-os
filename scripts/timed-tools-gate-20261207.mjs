// The gate a timed tool's run starts through, on Windows (card 511, finding E4; Codex's review of hub #618, round 2).
// The box keeper (scripts/timed-tools-box-20261207.ps1) starts it, puts it in the run's box, and only then writes the
// run to it, as JSON: { log, cwd, script, args, env }. So the tool starts inside the box, and so does everything it
// starts. It runs the tool with node, in its folder, with its output in the run's log, and ends with the tool's exit
// code. `env` puts back what PowerShell changed on the way (PSModulePath, PSExecutionPolicyPreference): the tool gets
// the helper's own environment. With no run (the keeper ended first) it starts nothing.
// Developer term: a launch barrier (the child is held until it is in the job object). Node's built-in modules only
// (AGENTS.md). Claude Opus 5.5 (claude-opus-5-5), 2026-12-07.
import { spawn } from 'node:child_process';
import { openSync, writeSync } from 'node:fs';

let text = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => { text += chunk; });
process.stdin.on('end', () => {
  let run;
  try { run = JSON.parse(text.replace(/^\uFEFF/, '')); } catch { run = null; }
  if (!run || typeof run.script !== 'string' || !Array.isArray(run.args)) { process.exitCode = 2; return; }
  let out = 'ignore';
  try { out = openSync(run.log, 'a'); } catch { /* no log: the run still goes */ }
  // Windows ignores the case of these names, and of two spellings Node would pass on only one: each name has one here.
  const env = { ...process.env };
  for (const [k, v] of Object.entries(run.env || {})) {
    for (const key of Object.keys(env)) if (key.toLowerCase() === k.toLowerCase()) delete env[key];
    if (v != null) env[k] = String(v);
  }
  const child = spawn(process.execPath, [run.script, ...run.args], { cwd: run.cwd, env, windowsHide: true, stdio: ['ignore', out, out] });
  child.on('error', (e) => {
    if (typeof out === 'number') { try { writeSync(out, `timed-tools gate: ${run.script} could not start: ${e.message}\n`); } catch { /* the log is gone */ } }
    process.exitCode = 1;
  });
  child.on('exit', (code) => { process.exitCode = code ?? 1; });
});
