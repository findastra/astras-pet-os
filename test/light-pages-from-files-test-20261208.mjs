// Light Hive's pages opened from a file go to the server's own copy of themselves. Since Light Hive with OpenRGB
// 1.10.1 (findastra/rgbee#43, installed 2026-12-08) the server refuses every request whose Origin is "null", which a
// page opened from a file sends (and so does a sandboxed frame on any website), so Deck Duck's knob tools and the
// desktop pet's double click, which open files, got 403 on every route. Now a tool page opened from its file reads the
// address the server writes and, while it is fresh, does location.replace(<address>/light-hive/apps/<its file> + its
// ?query and #place), asking the server nothing from the file; RGBee's pet program page does the same through
// server-switch-20261206.js. Each page's own script runs in a pretend page (vm) with a pretend location, opened four
// ways: from its file with a fresh address, from its file with a stale one, served by the server (/light-hive/), and
// from another address on this PC (the editorial preview). Made-up loopback ports (400xx) only, so
// test/public-safety-test-20261014.mjs lists this file with the other tests that drive local controls. Node's built-in
// modules only. Claude Opus 5.5 (claude-opus-5-5), 2026-12-08.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';

const APPS = new URL('../apps/', import.meta.url);
const PAGES = [
  'rgbee-spotify-sync-20261127.html', 'rgbee-dbd-sync-openrgb-20261201.html', 'rgbee-guest-sleeper-tool-20261130.html',
  'rgbee-sync-my-lights-20261108.html', 'rgbee-rainforest-storm-20261108.html', 'rgbee-rgb-experimenter-20261130.html',
  'rgbee-color-corrector-20261120.html', 'rgbee-openrgb-hookup-20261201.html', 'rgbee-apc64-light-player-tool-20261201.html',
];
// rainforest-storm asks the server only when Play is pressed; every other page asks as soon as it opens.
const ASKS_AT_ONCE = PAGES.filter((f) => f !== 'rgbee-rainforest-storm-20261108.html');
const CONTROL = 'http://127.0.0.1:40081';   // a made-up address for Light Hive's server
const PREVIEW = 'http://127.0.0.1:40082';   // a made-up address for another server on this PC (the editorial preview)
const ADDRESS_FILE = /^\.\.\/\.\.\/\.\.\/Astra's PetOS Data\/rgbee\/(openrgb-dbd\/light-hive-openrgb-helper-data|light-hive-helper-data)\.js\?t=\d+$/;
// The one way every page checks the address it read: Light Hive's, on 127.0.0.1 or localhost, and fresh (written in the
// last minute, and not "in the future", which a clock set back would give).
const ADDRESS_CHECK = "d && d.schema === 'light-hive-helper-v1' && writtenLately(d.time) && /^http:\\/\\/(127\\.0\\.0\\.1|localhost):\\d+$/.test(d.control) ? d.control : null";
const WRITTEN_LATELY = 'function writtenLately(time) { const age = Date.now() - new Date(time).getTime(); return age >= 0 && age < 60000; }';
// Where the hub and the server's address file sit on a PC, under Documents: the pages count up from apps/ to there.
const HUB_AT = "file:///X:/Documents/Astra's PetOS/astras-pet-os/";
const DATA_AT = "/X:/Documents/Astra's PetOS Data/rgbee/";
const landsAt = (src, page) => decodeURIComponent(new URL(src, HUB_AT + page).pathname);
const count = (text, part) => text.split(part).length - 1;

const read = (file) => readFileSync(new URL(file, APPS), 'utf8');
const scriptOf = (html) => html.slice(html.lastIndexOf('<script>') + '<script>'.length, html.lastIndexOf('</script>'));

// A pretend thing (an element, a style, a list) that takes every property and call: what it was not given is another
// pretend thing, it lists nothing and reads as 0 or ''. The pages draw their controls at load; here only the address
// file's script element, where the page goes and what it asks of the network matter.
function thing() {
  const own = new Map();
  return new Proxy(function () {}, {
    get(t, k) {
      if (own.has(k)) return own.get(k);
      if (k === Symbol.iterator) return function* () {};
      if (k === Symbol.toPrimitive) return (hint) => (hint === 'number' ? 0 : '');
      if (typeof k === 'symbol' || k === 'then') return undefined;
      if (k === 'length') return 0;
      const v = thing(); own.set(k, v); return v;
    },
    set(t, k, v) { own.set(k, v); return true; },
    has: () => true,
    apply: () => thing(),
    construct: () => thing(),
  });
}

// What a browser gives each control as the page opens: its value (a menu's chosen or first choice) and whether a tick
// box is ticked, from the page's own HTML, so the page's first drawing runs as it does in a browser.
function startingValues(html) {
  const start = new Map(), attr = (a, n) => new RegExp(`\\b${n}="([^"]*)"`).exec(a)?.[1];
  for (const [, a] of html.matchAll(/<input\b([^>]*)>/g)) {
    const id = attr(a, 'id'), type = attr(a, 'type') || 'text';
    if (!id) continue;
    if (type === 'checkbox' || type === 'radio') start.set(id, { checked: /\bchecked\b/.test(a), value: attr(a, 'value') ?? 'on' });
    else start.set(id, { value: attr(a, 'value') ?? (type === 'range' ? '50' : type === 'color' ? '#000000' : '') });
  }
  for (const [, a, inside] of html.matchAll(/<select\b([^>]*)>([\s\S]*?)<\/select>/g)) {
    const id = attr(a, 'id');
    if (!id) continue;
    const options = [...inside.matchAll(/<option\b([^>]*)>([^<]*)/g)].map(([, o, text]) => ({ value: attr(o, 'value') ?? text.trim(), chosen: /\bselected\b/.test(o) }));
    start.set(id, { value: (options.find((o) => o.chosen) || options[0] || { value: '' }).value, select: true });
  }
  for (const [, a, text] of html.matchAll(/<textarea\b([^>]*)>([\s\S]*?)<\/textarea>/g)) if (attr(a, 'id')) start.set(attr(a, 'id'), { value: text });
  return start;
}

// Where the page was opened. A file's address keeps a ?query and a #place, as Deck Duck's knob may give one.
const WHERE = {
  file: (f) => ({ protocol: 'file:', hostname: '', host: '', port: '', origin: 'null', pathname: `/X:/farm/astras-pet-os/apps/${f}`, search: '?tool=from-the-deck', hash: '#here' }),
  served: (f) => ({ protocol: 'http:', hostname: '127.0.0.1', host: '127.0.0.1:40081', port: '40081', origin: CONTROL, pathname: `/light-hive/apps/${f}`, search: '', hash: '' }),
  preview: (f) => ({ protocol: 'http:', hostname: '127.0.0.1', host: '127.0.0.1:40082', port: '40082', origin: PREVIEW, pathname: `/apps/${f}`, search: '', hash: '' }),
};

// Opens `file` as `where` says. Nothing real happens: requests never answer, and timers and the clock are pretend
// (tick(ms) moves the clock on and runs what is due).
function open(file, where) {
  const clock = { now: Date.UTC(2026, 11, 8, 20, 0, 0) }, timers = [];
  class PageDate extends Date {
    constructor(...a) { super(...(a.length ? a : [clock.now])); }
    static now() { return clock.now; }
  }
  const moves = [], fetched = [], streams = [], scripts = [], problems = [];
  const at = WHERE[where](file);
  const location = {
    ...at,
    get href() { return (at.protocol === 'file:' ? 'file://' : at.origin) + at.pathname + at.search + at.hash; },
    set href(u) { moves.push(String(u)); },
    replace: (u) => moves.push(String(u)),
    assign: (u) => moves.push(String(u)),
    reload: () => {},
  };
  const byId = new Map(), html = read(file), start = startingValues(html);
  const element = (id) => {
    const e = thing(), s = start.get(id);
    e.id = id;
    if (s) { e.value = s.value; if ('checked' in s) e.checked = s.checked; }
    // A list the script fills (the DBD page's brands) takes its first option's value, as a browser's <select> does.
    if (s && s.select) {
      const pick = (...kids) => { for (const k of kids) if (e.value === '' && k && typeof k.value === 'string') e.value = k.value; return kids[0]; };
      e.append = pick; e.appendChild = pick; e.add = pick;
    }
    return e;
  };
  const document = {
    hidden: false, visibilityState: 'visible', head: thing(), body: thing(), documentElement: thing(),
    getElementById: (id) => { if (!byId.has(id)) byId.set(id, element(id)); return byId.get(id); },
    querySelector: () => thing(), querySelectorAll: () => [], addEventListener: () => {},
    createElement: (tag) => { const e = thing(); if (String(tag).toLowerCase() === 'script') scripts.push(e); return e; },
    createTextNode: () => thing(), createDocumentFragment: () => thing(),
  };
  const later = (f, ms, every) => { timers.push({ f, at: clock.now + Math.max(0, Number(ms) || 0), every, on: true }); return timers.length; };
  const ctx = {
    document, location, console, Date: PageDate, URL, URLSearchParams, AbortController, TextEncoder, TextDecoder,
    navigator: thing(), performance: { now: () => clock.now }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }), getComputedStyle: () => thing(),
    requestAnimationFrame: () => 0, cancelAnimationFrame: () => {}, devicePixelRatio: 1, innerWidth: 1280, innerHeight: 900,
    setTimeout: (f, ms) => later(f, ms, 0), setInterval: (f, ms) => later(f, ms, Math.max(1, Number(ms) || 1)),
    clearTimeout: (id) => { if (timers[id - 1]) timers[id - 1].on = false; }, clearInterval: (id) => { if (timers[id - 1]) timers[id - 1].on = false; },
    fetch: (url, opts = {}) => { fetched.push(`${opts.method || 'GET'} ${url}`); return new Promise(() => {}); },
    EventSource: class { constructor(url) { streams.push(String(url)); } addEventListener() {} close() {} },
    addEventListener: () => {}, removeEventListener: () => {}, parent: { postMessage: () => {} }, scrollTo: () => {},
  };
  ctx.window = ctx; ctx.self = ctx; ctx.top = ctx; ctx.globalThis = ctx;
  vm.createContext(ctx);
  const catching = (f) => { try { const r = f(); if (r && typeof r.catch === 'function') r.catch((e) => problems.push(e)); } catch (e) { problems.push(e); } };
  catching(() => vm.runInContext(scriptOf(html), ctx, { filename: file }));
  const tick = async (ms) => {
    const end = clock.now + ms;
    for (;;) {
      const due = timers.filter((t) => t.on && t.at <= end).sort((a, b) => a.at - b.at)[0];
      if (!due) break;
      clock.now = Math.max(clock.now, due.at);
      if (due.every) due.at += due.every; else due.on = false;
      catching(() => due.f());
      await settle();
    }
    clock.now = end;
    await settle();
  };
  // The address file the server writes, run as script element number n (the newest by default) runs it, then that
  // element's load. `age` is how long ago the server wrote it; a negative age is a time "in the future".
  const address = async ({ fresh = true, age = fresh ? 1000 : 120000, control = CONTROL, n = scripts.length - 1 } = {}) => {
    const s = scripts[n];
    assert.ok(s && typeof s.onload === 'function', `${file}: the address file's script element is waiting to load`);
    const written = { schema: 'light-hive-helper-v1', time: new Date(clock.now - age).toISOString(), control, helper: 'openrgb-1.10.1-20261207 (light-hive-server 1.88.0-20261201)' };
    vm.runInContext(`window.lightHiveHelper = ${JSON.stringify(written)};`, ctx, { filename: 'light-hive-helper-data.js' });
    catching(() => s.onload());
    await settle();
  };
  // No address file at all (Light Hive is not on this PC): script element n fails to load.
  const missing = async (n = scripts.length - 1) => {
    const s = scripts[n];
    assert.ok(s && typeof s.onerror === 'function', `${file}: the address file's script element handles a missing file`);
    catching(() => s.onerror());
    await settle();
  };
  return { ctx, moves, fetched, streams, scripts, problems, tick, address, missing, addressFiles: () => scripts.filter((s) => ADDRESS_FILE.test(String(s.src))) };
}
const settle = async () => { for (let i = 0; i < 20; i++) await new Promise((r) => setImmediate(r)); };
const toServer = (r) => [...r.fetched, ...r.streams.map((u) => 'STREAM ' + u)];

// Every exception the page's script threw, in the sandbox, as it opened or later: none is allowed.
const noProblems = (p, what) => assert.deepEqual(p.problems.map((e) => String((e && e.stack) || e).split('\n')[0]), [], `${what}: the page's script runs without errors`);

test('every page that reads the server\'s address file goes to its own served copy when opened from a file', () => {
  const readers = readdirSync(APPS).filter((f) => f.endsWith('.html') && /light-hive(-openrgb)?-helper-data\.js/.test(read(f)));
  assert.deepEqual(readers.sort(), [...PAGES].sort(), 'a new page that reads the address file needs the same step');
  for (const f of PAGES) {
    const html = read(f);
    assert.ok(html.includes(`const SERVED_COPY = '/light-hive/apps/${f}';`), `${f}: its served copy is itself`);
    assert.equal(count(html, ADDRESS_CHECK), 1, `${f}: the address it reads is checked one way`);
    assert.ok(html.includes(WRITTEN_LATELY), `${f}: fresh means written in the last minute, never "in the future"`);
    assert.equal(count(html, 'servedCopy('), 2, `${f}: servedCopy is made once and used once`);
    assert.match(html, /location\.replace\(control \+ SERVED_COPY \+ location\.search \+ location\.hash\)/);
    assert.match(html, /if \(location\.protocol === 'file:'\) findHelper\(\);/, `${f}: a file page looks at once`);
  }
});

test('from where the hub sits on a PC, every page reaches the address file the server writes', () => {
  for (const f of PAGES) {
    const p = open(f, 'file');
    const at = landsAt(String(p.addressFiles()[0]?.src || ''), `apps/${f}`);
    assert.ok(at === `${DATA_AT}light-hive-helper-data.js` || at === `${DATA_AT}openrgb-dbd/light-hive-openrgb-helper-data.js`, `${f}: ${at}`);
  }
});

for (const file of PAGES) {
  test(`${file}: opened from its file with the server running, it goes to the server's copy once and asks the file nothing`, async () => {
    const p = open(file, 'file');
    await settle();
    assert.equal(p.addressFiles().length >= 1, true, 'it reads the address file at once');
    assert.deepEqual(p.moves, []);
    await p.address({ n: 0 });
    assert.deepEqual(p.moves, [`${CONTROL}/light-hive/apps/${file}?tool=from-the-deck#here`]);
    // Later looks (each page's own, every few seconds) still find the server; it never goes twice and never asks.
    for (let i = 0; i < 3; i++) {
      await p.tick(16000);
      for (let n = 0; n < p.scripts.length; n++) if (typeof p.scripts[n].onload === 'function' && ADDRESS_FILE.test(String(p.scripts[n].src))) await p.address({ n });
    }
    assert.equal(p.moves.length, 1, 'it goes once');
    assert.deepEqual(toServer(p), [], 'nothing is asked from the file, so the server never sees "null"');
    noProblems(p, file);
  });

  test(`${file}: opened from its file with a stale address, one "from the future" or none at all, it stays and asks nothing`, async () => {
    for (const how of ['stale', 'from the future', 'no file']) {
      const p = open(file, 'file');
      await settle();
      if (how === 'no file') await p.missing(0);
      else await p.address({ n: 0, age: how === 'stale' ? 120000 : -120000 });
      await p.tick(16000);
      assert.deepEqual(p.moves, [], how);
      assert.deepEqual(toServer(p), [], how);
      noProblems(p, `${file} (${how})`);
    }
  });

  test(`${file}: served by the server, it asks its own address and never moves`, async () => {
    const p = open(file, 'served');
    await settle(); await p.tick(1000);
    assert.deepEqual(p.moves, []);
    assert.deepEqual(p.addressFiles(), [], 'no address file is read');
    assert.ok(toServer(p).every((r) => r.includes(CONTROL + '/')), toServer(p).join(', '));
    if (ASKS_AT_ONCE.includes(file)) assert.ok(toServer(p).length > 0, 'it asks the server as it opens');
    noProblems(p, file);
  });

  test(`${file}: on another address on this PC (the editorial preview), it asks the server from there and never moves`, async () => {
    const p = open(file, 'preview');
    await settle();
    assert.ok(p.addressFiles().length >= (ASKS_AT_ONCE.includes(file) ? 1 : 0));
    for (let n = 0; n < p.scripts.length; n++) if (typeof p.scripts[n].onload === 'function' && ADDRESS_FILE.test(String(p.scripts[n].src))) await p.address({ n });
    await p.tick(1000);
    assert.deepEqual(p.moves, []);
    assert.ok(toServer(p).every((r) => r.includes(CONTROL + '/')), toServer(p).join(', '));
    if (ASKS_AT_ONCE.includes(file)) assert.ok(toServer(p).length > 0, 'it asks the server at the address file\'s address');
    noProblems(p, file);
  });
}

// The color corrector lets only its newest look that is not over set the address (Codex's review of #622, round 3), so
// only that look may send a file page on (Codex's review of #638).
test('the color corrector from its file: an older look that a newer one replaced never moves the page', async () => {
  const f = 'rgbee-color-corrector-20261120.html';
  const p = open(f, 'file');
  await settle();
  p.ctx.findHelper();                          // a newer look starts while the first one's file is still loading
  await settle();
  assert.equal(p.addressFiles().length, 2);
  await p.address({ n: 0 });                   // the older look's file answers: the server runs
  assert.deepEqual(p.moves, [], 'the older look moves nothing');
  await p.address({ n: 1, fresh: false });     // the newer look's file says it stopped
  assert.deepEqual(p.moves, []);
  p.ctx.findHelper();
  await settle();
  await p.address({ n: 2 });                   // the next look finds it running again
  assert.deepEqual(p.moves, [`${CONTROL}/light-hive/apps/${f}?tool=from-the-deck#here`]);
  assert.deepEqual(toServer(p), []);
  noProblems(p, f);
});

// RGBee's pet program page, opened from its file by the desktop pet's double click: server-switch-20261206.js reads the
// address file and goes to the server's copy of the page, so the server's light and every tool box in it work.
const SWITCH_JS = readFileSync(new URL('../apps/pet-programs/server-switch-20261206.js', import.meta.url), 'utf8');
function openPetPage({ protocol = 'file:' } = {}) {
  const moves = [], fetched = [], scripts = [], timers = [];
  const clock = { now: Date.UTC(2026, 11, 8, 20, 0, 0) };
  class PageDate extends Date {
    constructor(...a) { super(...(a.length ? a : [clock.now])); }
    static now() { return clock.now; }
  }
  const light = {
    dataset: { serverSwitch: 'openrgb', name: 'light-hive-with-openrgb-server' }, attrs: {},
    classList: { toggle() {} }, setAttribute(k, v) { light.attrs[k] = v; },
  };
  const ctx = {
    document: {
      querySelectorAll: (q) => (q === 'button.light.onoff[data-server-switch]' ? [light] : []),
      querySelector: () => null, addEventListener: () => {}, documentElement: { clientWidth: 1200 },
      head: { appendChild: () => {} },
      createElement: (tag) => { const s = { tag, remove() {} }; scripts.push(s); return s; },
    },
    location: protocol === 'file:'
      ? { protocol, hostname: '', pathname: '/X:/farm/astras-pet-os/apps/pet-programs/rgbee-20261018.html', search: '?from=the-desktop', hash: '#rgbee-L1-control-panel', replace: (u) => moves.push(u) }
      : { protocol, hostname: 'findastra.github.io', pathname: '/astras-pet-os/apps/pet-programs/rgbee-20261018.html', search: '', hash: '', replace: (u) => moves.push(u) },
    window: { confirm: () => false, scrollX: 0, scrollY: 0 },
    fetch: (u) => { fetched.push(u); return new Promise(() => {}); },
    setTimeout: (f, ms) => { timers.push({ f, ms }); return timers.length; }, clearTimeout: () => {},
    Date: PageDate,
  };
  vm.runInNewContext(SWITCH_JS, ctx);
  // The address file's own text runs, as its script element would run it, then that element's load.
  const load = (address) => { const s = scripts.at(-1); vm.runInContext(`window.lightHiveHelper = ${JSON.stringify(address)};`, ctx); s.onload(); };
  // What the server writes; `age` is how long ago (negative: "in the future").
  const fresh = (control = CONTROL, age = 1000) => ({ schema: 'light-hive-helper-v1', time: new PageDate(clock.now - age).toISOString(), control });
  return { moves, fetched, scripts, timers, light, load, fresh, fail: () => scripts.at(-1).onerror() };
}

test('RGBee\'s pet page opened from its file goes to the server\'s copy of itself, keeping its ?query and #place', () => {
  const p = openPetPage();
  assert.equal(p.scripts.length, 1);
  assert.match(p.scripts[0].src, /^\.\.\/\.\.\/\.\.\/\.\.\/Astra's PetOS Data\/rgbee\/light-hive-helper-data\.js\?t=\d+$/);
  assert.equal(landsAt(p.scripts[0].src, 'apps/pet-programs/rgbee-20261018.html'), `${DATA_AT}light-hive-helper-data.js`, 'from where the hub sits, it reaches the server\'s file');
  assert.equal(p.light.attrs['aria-pressed'], 'false', 'off until the page is on the server');
  p.load(p.fresh());
  assert.deepEqual(p.moves, [`${CONTROL}/light-hive/apps/pet-programs/rgbee-20261018.html?from=the-desktop#rgbee-L1-control-panel`]);
  assert.deepEqual(p.fetched, [], 'nothing is asked from the file');
});

test('RGBee\'s pet page from its file waits for the server: a stale, "future" or missing address file is read again in 5 s', () => {
  const p = openPetPage();
  p.load(p.fresh(CONTROL, 120000));            // written two minutes ago: the server stopped
  assert.deepEqual(p.moves, []);
  assert.deepEqual(p.timers.map((t) => t.ms), [5000]);
  p.timers.shift().f();
  p.load(p.fresh(CONTROL, -120000));           // "written" two minutes from now: the clock was set back since
  assert.deepEqual(p.moves, []);
  assert.deepEqual(p.timers.map((t) => t.ms), [5000]);
  p.timers.shift().f();
  p.fail();                                   // the file is not there at all
  assert.deepEqual(p.moves, []);
  assert.deepEqual(p.timers.map((t) => t.ms), [5000]);
  p.timers.shift().f();
  p.load(p.fresh());                          // the server started
  assert.equal(p.moves.length, 1);
  assert.deepEqual(p.fetched, []);
});

test('RGBee\'s pet page goes only to a Light Hive page on 127.0.0.1', () => {
  for (const control of ['http://light-hive.test:40081', 'http://localhost', 'https://127.0.0.1:40081', 'http://127.0.0.1:40081/elsewhere', 'http://127.0.0.1:40081@light-hive.test']) {
    const p = openPetPage();
    p.load(p.fresh(control));
    assert.deepEqual(p.moves, [], control);
    assert.deepEqual(p.timers.map((t) => t.ms), [5000], control + ': it looks again later');
  }
});

test('RGBee\'s pet page on the website never reads the address file and never moves', () => {
  const p = openPetPage({ protocol: 'https:' });
  assert.deepEqual(p.scripts, []);
  assert.deepEqual(p.moves, []);
  assert.deepEqual(p.fetched, []);
});

// The server lets any website open its pages (a GET under /light-hive/) because none of them acts on its address's
// ?query or #place (findastra/rgbee, changes/razers-on-openrgb-20261206.md). The move above keeps both, so the pages
// may read them only to carry them along.
test('the pages act on no ?query or #place: they read them only to carry them to the server\'s copy', () => {
  for (const file of [...PAGES, 'pet-programs/server-switch-20261206.js']) {
    const code = read(file);
    const carried = code.match(/location\.replace\([^;]*\+ location\.search \+ location\.hash\)/g) || [];
    const reads = code.match(/location\.(search|hash)\b|URLSearchParams|document\.URL\b|location\.href\b(?!\s*=[^=])|location\s*\+|String\(location\)/g) || [];
    assert.equal(carried.length, 1, `${file} carries its ?query and #place once`);
    assert.deepEqual(reads, ['location.search', 'location.hash'], `${file} reads its address only to carry it`);
  }
});
