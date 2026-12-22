// White Hat Lab's page, 2026-12-22 (Astra: "not working, I wanted to see it on the Pet Program too"; "MacAttack should
// be under Devices, and the 3rd party programs section comes before the native tools, and technically all devices I
// have, this thing looks over"). ShadowBroker answers at an address on this PC, so its light and its Open it belong to
// local-services-20261222.js, and the address stays in the gitignored list (docs/local-services-20261014.md).
// Claude Opus 5.5 (claude-opus-5-5), 2026-12-22.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = (repo) => readFileSync(new URL(`../apps/pet-programs/${repo}-20261018.html`, import.meta.url), 'utf8');
const map = JSON.parse(readFileSync(new URL('../system-map.json', import.meta.url), 'utf8'));
const script = readFileSync(new URL('../apps/pet-programs/local-services-20261222.js', import.meta.url), 'utf8');
const whl = page('white-hat-lab');

test('ShadowBroker is installed on White Hat Lab, and opens from this PC\'s own list', () => {
  const node = map.nodes.find((n) => n.id === 'shadowbroker');
  assert.equal(node.state, 'now');
  assert.equal(node.opens, 'local:shadowbroker');
  assert.ok(node.local_start && /Docker Desktop/.test(node.local_start), 'it says how to start it');
  assert.equal(map.links.find((l) => l.from === 'white-hat-lab' && l.to === 'shadowbroker').state, 'now');
  const light = whl.match(/<button[^>]*class="light onoff[^"]*"[^>]*data-item="third-party:shadowbroker"[^>]*>/)[0];
  assert.match(light, /data-local="shadowbroker"/);
  assert.doesNotMatch(light, /data-planned/, 'no longer "not created"');
  assert.match(whl, /<button type="button" class="button" data-open-local="shadowbroker" data-name="ShadowBroker" data-start="[^"]+">Open it<\/button>/);
  assert.match(whl, /<script src="local-services-20261222\.js" data-list="\.\.\/white-hat-lab-local-services-20261014\.js"><\/script>/);
});

test('its words name no address or port', () => {
  const node = map.nodes.find((n) => n.id === 'shadowbroker');
  for (const words of [node.job, node.local_start, map.links.find((l) => l.to === 'shadowbroker').why]) {
    assert.doesNotMatch(words, /127\.0\.0\.1|localhost|\bports?\b\s*\d|:\d{4,5}\b|\b(?:3000|8000)\b/);
  }
});

test('Discord Tower keeps its own local controls, without the new script', () => {
  assert.doesNotMatch(page('discord-tower'), /local-services-20261222\.js/);
});

test('the script opens only an address on this PC, never one from anywhere else', () => {
  const source = script.match(/function loopback\(url\) \{ return (.*?) \? url : null; \}/)[1];
  const loopback = new Function('url', `return (${source}) ? url : null;`);
  const port = 40000 + 7;
  assert.equal(loopback(`http://127.0.0.1:${port}/`), `http://127.0.0.1:${port}/`);
  assert.equal(loopback(`http://localhost:${port}/`), `http://localhost:${port}/`);
  for (const bad of [`http://127.0.0.1:${port}/x`, 'http://example.com/', `https://127.0.0.1:${port}/`, `http://127.0.0.1.example.com:${port}/`, 'javascript:alert(1)', null, 42]) {
    assert.equal(loopback(bad), null, String(bad));
  }
  assert.match(script, /LIST = \/\^\\\.\\\.\\\/\[a-z0-9-\]\+-local-services-20261014\\\.js\$\//, 'only a local services list one folder up');
  assert.doesNotMatch(script, /innerHTML/);
  assert.match(script, /credentials: 'omit', referrerPolicy: 'no-referrer'/);
});

test('White Hat Lab shows its 3rd party programs before its native tools', () => {
  const programs = whl.indexOf('<h3>3rd party programs · '), tools = whl.indexOf('<h3>Native tools · ');
  assert.ok(programs > 0 && tools > 0 && programs < tools);
});

test('MacAttack is under Devices, on its MacBook, and every device Astra has is there', () => {
  assert.doesNotMatch(whl, /data-item="third-party:macattack"/);
  assert.match(whl, /data-item="device:macbook-pro"/);
  assert.match(map.links.find((l) => l.from === 'white-hat-lab' && l.to === 'macbook-pro').why, /^MacAttack: /);
  const linked = new Set(map.links.filter((l) => l.from === 'white-hat-lab').map((l) => l.to));
  const missing = map.nodes.filter((n) => n.type === 'host-machine' && (n.state || 'now') === 'now' && !n.in
    && !['Account', 'PC hardware'].includes(n.category) && !linked.has(n.id)).map((n) => n.id);
  assert.deepEqual(missing, []);
  // A group (the trackers) shows as its members.
  for (const id of ['windows-pc', 'home-router', 'quest-pro', 'vive-tracker-01']) assert.match(whl, new RegExp(`data-item="device:${id}"`));
});
