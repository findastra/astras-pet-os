// Halo List's language learning tools (VSCode Angel, pet program #16): one tool per coding language Astra's repos use
// (Astra, 2026-12-08: "a tool for each programming language. Call it said coding language learning tool ... a list of
// commands and what they do. And then the top has a summary"). Checks that every language in the System Map's code
// audit has a tool, that each tool has its summary and its command list, that each is a native tool of vscode-angel
// working inside its own tool box, and that the page loads nothing from the internet. No network, no AI.
// Claude Opus 5.5 (claude-opus-5-5), 2026-12-08.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
const require = createRequire(import.meta.url);

const PAGE = 'apps/vscode-angel-language-learning-20261208.html';
const DATA = 'apps/vscode-angel-languages-20261208.js';
const IN_TOOL = 'apps/vscode-angel-in-tool-20261208.js';
const LIVE = 'https://findastra.github.io/astras-pet-os/';
const langs = () => require(fileURLToPath(new URL(DATA, root))).LANGUAGES;

// GitHub's language names (the System Map's code audit) and the tool that teaches each.
const GITHUB_NAME = { Batchfile: 'batch', Shell: 'bash', 'C#': 'csharp' };
const idFor = (name) => GITHUB_NAME[name] || name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

test('the page, its language list and its tool-box script exist', () => {
  for (const f of [PAGE, DATA, IN_TOOL]) assert.ok(existsSync(new URL(f, root)), `${f} is missing`);
});

test('every language in the code audit has a learning tool', () => {
  const map = JSON.parse(read('system-map.json'));
  const ids = new Set(langs().map((l) => l.id));
  for (const [repo, v] of Object.entries(map.code.repos)) {
    for (const l of v.languages) assert.ok(ids.has(idFor(l.language)), `${l.language} (in ${repo}) has no learning tool`);
  }
});

test('each language has its summary and at least 75 commands (the whole language, not a sample), each with what it does and an example', () => {
  const seen = new Set();
  for (const l of langs()) {
    assert.match(l.id, /^[a-z0-9-]+$/, `bad id ${l.id}`);
    assert.ok(!seen.has(l.id), `${l.id} is listed twice`);
    seen.add(l.id);
    for (const k of ['name', 'kind', 'year', 'madeBy', 'usedFor', 'common', 'runsOn', 'files', 'style', 'hello', 'run', 'learnNext', 'tip', 'docs', 'youUse']) {
      assert.ok(l[k] != null && String(l[k]).trim(), `${l.id} has no ${k}`);
    }
    assert.ok(Number.isInteger(l.difficulty) && l.difficulty >= 1 && l.difficulty <= 5, `${l.id} difficulty must be 1 to 5`);
    assert.ok(['Very common', 'Common', 'Less common', 'Rare'].includes(l.commonTier), `${l.id} commonTier`);
    assert.match(String(l.year), /^\d{4}$/, `${l.id} year`);
    assert.match(l.docs, /^https:\/\//, `${l.id} docs link`);
    assert.ok(Array.isArray(l.commands) && l.commands.length >= 75, `${l.id} has only ${l.commands?.length} commands`);
    for (const c of l.commands) {
      assert.equal(c.length, 4, `${l.id}: each command is [group, command, what it does, example]`);
      for (const part of c) assert.ok(typeof part === 'string' && part.trim(), `${l.id}: empty part in ${JSON.stringify(c)}`);
    }
  }
});

test('all languages are one native tool of vscode-angel that works in its own tool box', () => {
  // Astra, 2026-12-08: "Why are you still making other pages for the tools? We want them all to be on one page."
  const map = JSON.parse(read('system-map.json'));
  const id = 'coding-language-learning-tool';
  const n = map.nodes.find((x) => x.id === id);
  assert.ok(n, `${id} is not on the System Map`);
  assert.equal(n.of, 'vscode-angel');
  assert.equal(n.type, 'tool');
  assert.equal(n.label, `halo-list-v1.0-${id}-v1.0`);
  assert.equal(n.embed, `${LIVE}${PAGE}`);
  assert.equal(n.in_pill, true);
  assert.ok(n.does && n.job, `${id} needs does and job`);
  const others = map.nodes.filter((x) => x.of === 'vscode-angel' && x.id !== id && String(x.embed || '').includes(PAGE));
  assert.deepEqual(others.map((x) => x.id), [], 'only one tool box may hold the language page');
});

test('the languages Astra does not use yet but her testing, auditing and infrastructure pets need are there', () => {
  const ids = new Set(langs().map((l) => l.id));
  for (const id of ['regex', 'git', 'json-schema', 'jq', 'docker', 'systemd', 'sigma', 'yara', 'rust']) {
    assert.ok(ids.has(id), `${id} is missing`);
  }
});

test('the page loads nothing from the internet, never writes data as HTML and says who wrote it', () => {
  // The page's own code is checked; the language list is data shown with textContent, and it rightly teaches
  // commands such as innerHTML and <script src="https://...">, so it is checked as data below.
  for (const f of [PAGE, IN_TOOL]) {
    const src = read(f);
    assert.doesNotMatch(src, /<script[^>]+src=["']https?:/i, `${f} loads a remote script`);
    assert.doesNotMatch(src, /<link[^>]+href=["']https?:/i, `${f} loads a remote stylesheet`);
    assert.doesNotMatch(src, /innerHTML|outerHTML|insertAdjacentHTML|document\.write/, `${f} writes HTML from data`);
    assert.match(src, /claude-opus-5-5/, `${f} does not say who wrote it`);
  }
  assert.match(read(DATA), /claude-opus-5-5/, `${DATA} does not say who wrote it`);
  // Outside its quoted strings, the list holds no code that runs (no eval, no new Function, no fetch).
  const code = read(DATA).replace(/"(?:[^"\\]|\\.)*"/g, '""').replace(/'(?:[^'\\]|\\.)*'/g, "''").replace(/\/\/.*$/gm, '');
  assert.doesNotMatch(code, /\beval\s*\(|new Function|\bfetch\s*\(|XMLHttpRequest/, `${DATA} must stay data`);
  const html = read(PAGE);
  assert.match(html, /vscode-angel-languages-20261208\.js/);
  assert.match(html, /vscode-angel-in-tool-20261208\.js/);
});
