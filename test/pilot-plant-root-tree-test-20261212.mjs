// The Pilot Plant's Root Tree (Flowsheet Flamingo, pet program #87; Astra, 2026-12-12: "lets do root tree as a tool for
// me in an existing pet", then "Pilot Plant" and "Graph + reps"). Checks that every word grows from roots that exist,
// that every root is used, that each word has its meaning, pronunciation and hook, that the tool is one native tool of
// The Pilot Plant in its own tool box, and that the page loads nothing from the internet and puts text on screen with
// textContent only. No network, no AI. Claude Opus 5.5 (claude-opus-5-5), 2026-12-12.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
const require = createRequire(import.meta.url);

const PAGE = 'apps/the-pilot-plant-root-tree-20261212.html';
const DATA = 'apps/the-pilot-plant-root-tree-words-20261212.js';
const IN_TOOL = 'apps/the-pilot-plant-in-tool-20261212.js';
const LIVE = 'https://findastra.github.io/astras-pet-os/';
const data = () => require(fileURLToPath(new URL(DATA, root)));

test('the page, its word list and its tool-box script exist', () => {
  for (const f of [PAGE, DATA, IN_TOOL]) assert.ok(existsSync(new URL(f, root)), `${f} is missing`);
});

test('every word has its parts and grows from roots that exist; every root grows a word', () => {
  const { ROOTS, WORDS, MASTERED_AT } = data();
  assert.equal(MASTERED_AT, 10);
  const ids = new Set();
  for (const r of ROOTS) {
    assert.match(r.id, /^[a-z]+$/, `bad root id ${r.id}`);
    assert.ok(!ids.has(r.id), `root ${r.id} is listed twice`);
    ids.add(r.id);
    for (const k of ['root', 'lang', 'meaning']) assert.ok(String(r[k] || '').trim(), `root ${r.id} has no ${k}`);
    assert.ok(Array.isArray(r.family), `root ${r.id} family must be a list`);
  }
  const words = new Set();
  const used = new Set();
  for (const w of WORDS) {
    assert.match(w.word, /^[a-z]+$/, `bad word ${w.word}`);
    assert.ok(!words.has(w.word), `${w.word} is listed twice`);
    words.add(w.word);
    for (const k of ['say', 'meaning', 'hook', 'round', 'added']) assert.ok(String(w[k] || '').trim(), `${w.word} has no ${k}`);
    assert.ok(w.roots.length >= 1, `${w.word} has no root`);
    for (const r of w.roots) { assert.ok(ids.has(r), `${w.word} grows from unknown root ${r}`); used.add(r); }
  }
  for (const id of ids) assert.ok(used.has(id), `root ${id} grows none of the words`);
});

test('coined words name who coined them (PAC: provenance)', () => {
  const { ROOTS, WORDS } = data();
  const coined = new Set(ROOTS.filter((r) => r.lang === 'Coined').map((r) => r.id));
  for (const w of WORDS.filter((x) => x.roots.some((r) => coined.has(r)))) {
    assert.match(w.hook, /Koenig|Tennov/, `${w.word} is coined but its hook does not say by whom`);
  }
});

test('Root Tree is one native tool of The Pilot Plant that works in its own tool box', () => {
  const map = JSON.parse(read('system-map.json'));
  const n = map.nodes.find((x) => x.id === 'root-tree-tool');
  assert.ok(n, 'root-tree-tool is not on the System Map');
  assert.equal(n.of, 'program-87');
  assert.equal(n.type, 'tool');
  assert.equal(n.label, 'the-pilot-plant-v1.0-root-tree-tool-v1.0');
  assert.equal(n.embed, `${LIVE}${PAGE}`);
  assert.equal(n.in_pill, true);
  assert.ok(n.does && n.job);
});

test('the page loads nothing remote, keeps text as text, and keeps reps in the browser only', () => {
  const html = read(PAGE);
  assert.ok(!/<(script|link|img|iframe)[^>]+(src|href)=["']https?:/i.test(html), 'the page loads something from the internet');
  assert.ok(!/fetch\(|XMLHttpRequest|innerHTML|insertAdjacentHTML|eval\(/.test(html), 'the page must not fetch, eval or write HTML');
  assert.match(html, /localStorage/);
  assert.match(html, /try \{ localStorage\.setItem/, 'storage writes must be wrapped in try');
  for (const f of [DATA, IN_TOOL]) assert.ok(html.includes(f.replace('apps/', '')), `the page does not load ${f}`);
  assert.ok(!/fetch\(|innerHTML/.test(read(DATA)), 'the word list is data only');
});
