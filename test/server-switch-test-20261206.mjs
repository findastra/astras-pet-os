// Light Hive's server really turns off from its ON/OFF light (Astra, 2026-12-06: "make sure these buttons turn it
// on/off, and you cant operate both at once"). Claude Opus 5.5 (claude-opus-5-5), 2026-12-06.
// 2026-12-07: one server is left, light-hive-with-openrgb-server; the first one, light-hive-server, was retired (Astra:
// "can you get rid of the old program without OpenRGB"), so its node, links and light are gone.
// Claude Opus 5.5 (claude-opus-5-5), 2026-12-07.
// Later 2026-12-07 (Codex's review of hub #622: the tests read the source, so they missed "off" being said after a
// failed /quit): the script also runs against a pretend server, in a pretend page.
// Round 2 of that review: pretend timers that record each wait (250 ms between looks, 5 s to the last look), one missed
// look that is not off, and a server that answers again after "off".
// 2026-12-09 (hub #638): the script may read the lists Light Hive's tools save for pages opened from their files, and
// write only Go on's mark; test/light-pages-from-files-test-20261208.mjs tests what it does with them.
// Claude Opus 5.5 (claude-opus-5-5), 2026-12-09.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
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
  assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(|new Function|sessionStorage|indexedDB/.test(js));
  // Storage, since 2026-12-09 (hub #638, Astra: "Yes, add that"), where it used none: on a page opened from its file it
  // reads the lists Light Hive's tools save there and their marks, and writes only a mark (a copy of a list it held)
  // when Go on is pressed. These four calls and no other.
  assert.deepEqual([...js.matchAll(/localStorage\.\w+\([^)]*\)/g)].map((m) => m[0]), [
    'localStorage.getItem(h[0])', "localStorage.getItem('light-hive-carried:' + h[0])",
    'localStorage.getItem(h[0])', "localStorage.setItem('light-hive-carried:' + h[0], raw)",
  ]);
  assert.equal(js.split('localStorage').length - 1, 4, 'no other use of storage');
  assert.match(js, /credentials: 'omit'/);
  assert.match(js, /\/\^openrgb\$\/\.test\(a\.server\)/, 'only Light Hive with OpenRGB\'s server counts as on');
});

test('turning a server off asks first', () => {
  assert.match(js, /if \(!window\.confirm\('Turn ' \+ name \+ ' off\?/);
  assert.doesNotMatch(js, /Neither Light Hive server/);
});

// The script in a pretend page served by Light Hive with OpenRGB on 127.0.0.1. quit is what POST /quit does: 'stops'
// (answers ok; the first look still finds the server, then nothing answers), 'refuses' (answers {"ok": false}), 'stays'
// (answers ok and keeps answering) or 'drops' (the connection closes mid-answer, then nothing answers). probes(n), when
// given, says whether the nth look at /switch after the press is answered. The page's timers are pretend: each one runs
// when the page has nothing else to do, earliest first, and `waits` lists their lengths in that order (the bubble's 6 s
// hide timer never runs). Nothing waits in real time. Returns what the bubble said.
async function turnOff(quit, { confirm = true, probes } = {}) {
  const answers = probes || { stops: (n) => n === 1, drops: () => false, stays: () => true, refuses: () => true }[quit];
  let pressed = false, looks = 0, now = 0;
  const said = [], calls = [], timers = [], waits = [];
  const light = {
    dataset: { serverSwitch: 'openrgb', name: 'light-hive-with-openrgb-server' }, attrs: {}, off: null,
    classList: { toggle(c, v) { if (c === 'is-off') light.off = v; } },
    setAttribute(k, v) { light.attrs[k] = v; },
    getBoundingClientRect: () => ({ left: 10, bottom: 20 }),
  };
  const tip = { hidden: true, style: {}, offsetWidth: 100, set textContent(t) { said.push(t); }, get textContent() { return said.at(-1); } };
  let click = null;
  const answer = (body) => Promise.resolve({ ok: true, json: () => Promise.resolve(body) });
  const fetch = (path, opts = {}) => {
    calls.push((opts.method || 'GET') + ' ' + path);
    if (path === '/switch' && !opts.method) {
      const up = !pressed || answers(++looks);
      return up ? answer({ ok: true, server: 'openrgb' }) : Promise.reject(new TypeError('Failed to fetch'));
    }
    if (path === '/quit') {
      if (quit === 'refuses') return answer({ ok: false, said: 'Not from this page.' });
      if (quit === 'drops') return Promise.reject(new TypeError('Failed to fetch'));
      return answer({ ok: true, said: 'Light Hive with OpenRGB is stopping.' });
    }
    return Promise.reject(new Error('unexpected ' + path));
  };
  const context = {
    document: {
      querySelectorAll: (q) => (q === 'button.light.onoff[data-server-switch]' ? [light] : []),
      querySelector: (q) => (q === '.light-bubble' ? tip : null),
      addEventListener: (type, fn) => { if (type === 'click') click = fn; },
      documentElement: { clientWidth: 1200 },
    },
    location: { protocol: 'http:', hostname: '127.0.0.1' },
    window: { confirm: () => confirm, scrollX: 0, scrollY: 0 },
    fetch, setTimeout: (f, ms) => timers.push({ f, ms, at: now + ms, done: false }), clearTimeout: () => {},
  };
  vm.runInNewContext(js, context);
  const flush = async () => { for (let i = 0; i < 3; i++) await new Promise((r) => setImmediate(r)); };
  const run = async () => {
    for (let i = 0; i < 100; i++) {
      await flush();
      const next = timers.filter((t) => !t.done && t.ms !== 6000).sort((a, b) => a.at - b.at)[0];
      if (!next) return;
      next.done = true; now = next.at; waits.push(next.ms); next.f();
    }
    assert.fail('the page kept setting timers');
  };
  await run();
  assert.equal(light.attrs['aria-pressed'], 'true', 'the light starts on: the server answers /switch');
  pressed = true;
  click({ target: { closest: () => light }, preventDefault() {} });
  await run();
  return { said, calls, light, waits };
}
const looksAt = (calls) => calls.filter((c) => c === 'GET /switch').length - 1;   // after the first check

test('the light says off only once the server has stopped answering, two misses in a row', async () => {
  const { said, light, calls, waits } = await turnOff('stops');
  assert.equal(said.at(-1), 'light-hive-with-openrgb-server is off.');
  assert.equal(light.attrs['aria-pressed'], 'false');
  assert.equal(light.off, true);
  assert.deepEqual(waits, [250, 250, 5000], 'looks 250 ms apart, then one more look 5 s after "off"');
  assert.equal(looksAt(calls), 3 + 1);
});

test('a refused /quit leaves the light on and says so', async () => {
  const { said, light, calls, waits } = await turnOff('refuses');
  assert.ok(!said.some((t) => / is off\.$/.test(t)), 'never says off');
  assert.match(said.at(-1), /is still on: it did not stop/);
  assert.equal(light.attrs['aria-pressed'], 'true');
  assert.equal(looksAt(calls), 0, 'no looking after a refusal');
  assert.deepEqual(waits, []);
});

test('a server that answers /quit but keeps running stays on after about 3 s of looking', async () => {
  const { said, light, calls, waits } = await turnOff('stays');
  assert.ok(!said.some((t) => / is off\.$/.test(t)));
  assert.match(said.at(-1), /is still on/);
  assert.equal(light.attrs['aria-pressed'], 'true');
  assert.equal(looksAt(calls), 12, 'twelve looks');
  assert.deepEqual(waits, Array(11).fill(250), '250 ms apart');
});

test('a /quit whose answer is cut off still counts as off once nothing answers', async () => {
  const { said, light, waits } = await turnOff('drops');
  assert.equal(said.at(-1), 'light-hive-with-openrgb-server is off.');
  assert.equal(light.attrs['aria-pressed'], 'false');
  assert.deepEqual(waits, [250, 5000]);
});

// Round 2 of the review (2026-12-07): one failed look turned the light off for good, even with the server still running.
test('one missed look is not off: a server still running stays on', async () => {
  const { said, light, calls } = await turnOff('stays', { probes: (n) => n !== 3 });
  assert.ok(!said.some((t) => / is off\.$/.test(t)), 'never says off');
  assert.match(said.at(-1), /is still on/);
  assert.equal(light.attrs['aria-pressed'], 'true');
  assert.equal(looksAt(calls), 12);
});

test('a server that answers again 5 s after "off" turns the light back on and says so', async () => {
  const { said, light } = await turnOff('stops', { probes: (n) => n === 1 || n >= 4 });   // gone for looks 2 and 3
  assert.ok(said.includes('light-hive-with-openrgb-server is off.'));
  assert.equal(said.at(-1), 'light-hive-with-openrgb-server is on again: it answered after it seemed to stop. To keep it off, quit it from Startup Star.');
  assert.equal(light.attrs['aria-pressed'], 'true');
  assert.equal(light.off, false);
});

test('saying no to the question changes nothing', async () => {
  const { said, calls, light } = await turnOff('stops', { confirm: false });
  assert.deepEqual(said, []);
  assert.ok(!calls.includes('POST /quit'));
  assert.equal(light.attrs['aria-pressed'], 'true');
});
