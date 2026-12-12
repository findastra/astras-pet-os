// The Police Station's rules live in the core (issue #658): this checks the file stays well formed and safe to read.
// The matcher itself is tested in findastra/the-police-station. By Astra. Claude Opus 5.5 (claude-opus-5-5), 2026-12-12.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const doc = JSON.parse(fs.readFileSync(new URL('../security/the-police-station-rules-20261212.json', import.meta.url), 'utf8'));
const SLOW = /\((?:[^()\\]|\\.)*[+*}](?:[^()\\]|\\.)*\)\s*(?:[+*]|\{\d+,)/; // nested repeats, as patrol-tool refuses them

test('the police rules file names its format, its threshold and that it lives in the core', () => {
  assert.equal(doc.schema, 'the-police-station-rules-v1');
  assert.match(doc.note, /core/);
  assert.ok(Number.isInteger(doc.thresholds.active_minutes) && doc.thresholds.active_minutes > 0);
});

test('every rule is whole: unique id, title, description, level, logsource, detection with a condition', () => {
  const ids = new Set();
  for (const r of doc.rules) {
    assert.match(r.id, /^[a-z0-9-]+$/, r.id);
    assert.ok(!ids.has(r.id), `duplicate ${r.id}`);
    ids.add(r.id);
    assert.ok(r.title && r.description, r.id);
    assert.ok(['high', 'medium', 'low'].includes(r.level), r.id);
    assert.equal(r.logsource.product, 'astras-pet-os', r.id);
    assert.equal(typeof r.detection.condition, 'string', r.id);
    for (const name of r.detection.condition.match(/[A-Za-z0-9_]+/g)) {
      if (!['and', 'or', 'not'].includes(name)) assert.ok(r.detection[name], `${r.id}: condition names "${name}"`);
    }
  }
  assert.ok(ids.size >= 7);
});

test('every regex compiles and none has nested repeats that could run forever', () => {
  for (const r of doc.rules) {
    for (const [name, sel] of Object.entries(r.detection)) {
      if (name === 'condition') continue;
      for (const [key, value] of Object.entries(sel)) {
        if (!key.split('|').includes('re')) continue;
        for (const v of [value].flat()) {
          new RegExp(v);
          assert.doesNotMatch(v, SLOW, `${r.id}: ${v}`);
        }
      }
    }
  }
});

test('the rules hold no secret, personal path or address, only what to look for', () => {
  const text = JSON.stringify(doc);
  assert.doesNotMatch(text, /[A-Za-z]:\\\\Users\\\\[A-Za-z]/);
  assert.doesNotMatch(text, /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/);
  assert.doesNotMatch(text, /ghp_[A-Za-z0-9]{36}|sk-[A-Za-z0-9]{20}|AKIA[0-9A-Z]{16}/);
});
