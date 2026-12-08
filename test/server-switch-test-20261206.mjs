// Light Hive's server really turns off from its ON/OFF light (Astra, 2026-12-06: "make sure these buttons turn it
// on/off, and you cant operate both at once"). Claude Opus 5.5 (claude-opus-5-5), 2026-12-06.
// 2026-12-07: one server is left, light-hive-with-openrgb-server; the first one, light-hive-server, was retired (Astra:
// "can you get rid of the old program without OpenRGB"), so its node, links and light are gone.
// Claude Opus 5.5 (claude-opus-5-5), 2026-12-07.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SERVER_SWITCH, SERVER_SWITCH_JS } from '../scripts/pet-program-pages-20261018.mjs';

const js = readFileSync(new URL(`../apps/pet-programs/${SERVER_SWITCH_JS}`, import.meta.url), 'utf8');
const page = readFileSync(new URL('../apps/pet-programs/rgbee-20261018.html', import.meta.url), 'utf8');
const map = JSON.parse(readFileSync(new URL('../system-map.json', import.meta.url), 'utf8'));

test('Light Hive with OpenRGB\'s server is the only switch; the retired server is gone from the map', () => {
  const nodes = map.nodes.filter((n) => n.server_switch);
  assert.deepEqual(nodes.map((n) => [n.id, n.server_switch]), [['light-hive-with-openrgb-server', 'openrgb']]);
  for (const n of nodes) assert.ok(SERVER_SWITCH.test(n.server_switch), n.id);
  assert.ok(!SERVER_SWITCH.test('original'), 'the retired server is no switch');
  assert.ok(!map.nodes.some((n) => n.id === 'light-hive-server'));
  assert.ok(!map.links.some((l) => l.from === 'light-hive-server' || l.to === 'light-hive-server'));
  const link = map.links.find((l) => l.from === 'rgbee' && l.to === 'light-hive-with-openrgb-server');
  assert.equal(link?.state, 'now', 'the server is built, so its light is not "not built yet"');
});

test('Light Hive\'s page has the one switch and loads the switch script; other pages do not', () => {
  assert.match(page, /data-item="program:light-hive-with-openrgb-server"[^>]*data-server-switch="openrgb"/);
  assert.ok(!page.includes('data-item="program:light-hive-server"'), 'no light for the retired server');
  assert.ok(!page.includes('data-server-switch="original"'));
  assert.ok(page.includes(`<script src="${SERVER_SWITCH_JS}"></script>`));
  const other = readFileSync(new URL('../apps/pet-programs/drum-dog-20261018.html', import.meta.url), 'utf8');
  assert.ok(!other.includes(SERVER_SWITCH_JS));
});

test('the switch script asks only the server that served the page, and follows only to a Light Hive page on this PC', () => {
  const urls = [...js.matchAll(/fetch\(([^,)]+)/g)].map((m) => m[1].trim());
  assert.deepEqual(urls.sort(), ["'/switch'", 'page', 'path'].sort());
  const posts = [...js.matchAll(/post\('([^']+)'/g)].map((m) => m[1]);
  assert.deepEqual(posts.sort(), ['/quit', '/switch']);
  assert.match(js, /SWITCH_PAGE\.test\(a\.page\)\) follow\(/);
  assert.match(js, /SWITCH_PAGE = \/\^http:\\\/\\\/127\\\.0\\\.0\\\.1:/);
  assert.equal((js.match(/location\.href = /g) || []).length, 1);
  assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(|new Function|localStorage|sessionStorage|indexedDB/.test(js));
  assert.match(js, /credentials: 'omit'/);
  assert.match(js, /\/\^openrgb\$\/\.test\(a\.server\)/, 'only Light Hive with OpenRGB\'s server counts as on');
});

test('turning a server off asks first', () => {
  assert.match(js, /if \(!window\.confirm\('Turn ' \+ name \+ ' off\?/);
  assert.doesNotMatch(js, /Neither Light Hive server/);
});
