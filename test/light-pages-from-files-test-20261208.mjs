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
// 2026-12-09 (Astra: "Yes, add that"): a file copy holding saved scenes, lights or devices, which Light Hive's copy
// can't see, stays and offers Export backup until Go on; the last section opens pages with things in their storage.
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
// (tick(ms) moves the clock on and runs what is due). `stored` is what the browser's storage holds for the page's
// address as it opens; `storageFull` makes every write to it fail; `framed` opens it in a tool box (a frame).
function open(file, where, { stored: storedAtStart = {}, storageFull = false, framed = false } = {}) {
  const clock = { now: Date.UTC(2026, 11, 8, 20, 0, 0) }, timers = [];
  class PageDate extends Date {
    constructor(...a) { super(...(a.length ? a : [clock.now])); }
    static now() { return clock.now; }
  }
  const moves = [], fetched = [], streams = [], scripts = [], problems = [], listeners = new Map(), blobs = [], anchors = [];
  const stored = { ...storedAtStart };
  const localStorage = {
    getItem: (k) => (Object.hasOwn(stored, k) ? stored[k] : null),
    setItem: (k, v) => { if (storageFull) throw new Error('QuotaExceededError'); stored[k] = String(v); },
    removeItem: (k) => { delete stored[k]; },
  };
  // A download the page makes: the blob is kept, so a test reads what Export backup saves.
  class PageURL extends URL {
    static createObjectURL(b) { blobs.push(b); return `blob:pretend-${blobs.length}`; }
    static revokeObjectURL() {}
  }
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
    const e = thing(), s = start.get(id), tag = new RegExp(`<[a-zA-Z][^>]*\\bid="${id}"[^>]*>`).exec(html)?.[0];
    e.id = id;
    if (s) { e.value = s.value; if ('checked' in s) e.checked = s.checked; }
    // Hidden as the page's HTML says, and what the page wires to it kept, so a test can press it.
    if (tag && /\shidden(?=[\s>=/])/.test(tag)) e.hidden = true;
    e.addEventListener = (type, f) => { listeners.set(`${id} ${type}`, f); };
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
    createElement: (tag) => {
      const e = thing(), t = String(tag).toLowerCase();
      if (t === 'script') scripts.push(e);
      if (t === 'a') anchors.push(e);
      return e;
    },
    createTextNode: () => thing(), createDocumentFragment: () => thing(),
  };
  const later = (f, ms, every) => { timers.push({ f, at: clock.now + Math.max(0, Number(ms) || 0), every, on: true }); return timers.length; };
  const ctx = {
    document, location, console, Date: PageDate, URL: PageURL, URLSearchParams, AbortController, TextEncoder, TextDecoder, Blob,
    navigator: thing(), performance: { now: () => clock.now }, localStorage,
    sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }), getComputedStyle: () => thing(),
    requestAnimationFrame: () => 0, cancelAnimationFrame: () => {}, devicePixelRatio: 1, innerWidth: 1280, innerHeight: 900,
    setTimeout: (f, ms) => later(f, ms, 0), setInterval: (f, ms) => later(f, ms, Math.max(1, Number(ms) || 1)),
    clearTimeout: (id) => { if (timers[id - 1]) timers[id - 1].on = false; }, clearInterval: (id) => { if (timers[id - 1]) timers[id - 1].on = false; },
    fetch: (url, opts = {}) => { fetched.push(`${opts.method || 'GET'} ${url}`); return new Promise(() => {}); },
    EventSource: class { constructor(url) { streams.push(String(url)); } addEventListener() {} close() {} },
    addEventListener: () => {}, removeEventListener: () => {}, parent: { postMessage: () => {} }, scrollTo: () => {},
  };
  ctx.window = ctx; ctx.self = ctx; ctx.top = framed ? {} : ctx; ctx.globalThis = ctx;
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
  // Presses a control the way a click (or a picked file) reaches what the page wired to it.
  const press = async (id, type = 'click') => {
    const f = listeners.get(`${id} ${type}`);
    assert.equal(typeof f, 'function', `${file}: #${id} does something on ${type}`);
    catching(() => f({ preventDefault() {}, target: document.getElementById(id) }));
    await settle();
  };
  return {
    ctx, moves, fetched, streams, scripts, problems, tick, address, missing, stored, blobs, anchors, press,
    el: (id) => document.getElementById(id), addressFiles: () => scripts.filter((s) => ADDRESS_FILE.test(String(s.src))),
  };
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
// `stored`: what the browser's storage for file pages holds (none at all when left out); `storageFull` makes every
// write to it fail.
function openPetPage({ protocol = 'file:', stored: storedAtStart = null, storageFull = false } = {}) {
  const moves = [], fetched = [], scripts = [], timers = [], made = [], stored = { ...storedAtStart };
  const clock = { now: Date.UTC(2026, 11, 8, 20, 0, 0) };
  // The elements the script makes for its note (a bar, its text, its button) and the page's body it goes into.
  const element = (tag) => {
    const e = {
      tag, style: {}, attrs: {}, kids: [], on: {}, removed: false,
      setAttribute(k, v) { e.attrs[k] = v; }, appendChild(k) { e.kids.push(k); return k; },
      addEventListener(t, f) { e.on[t] = f; }, remove() { e.removed = true; },
      get firstChild() { return e.kids[0] || null; },
    };
    made.push(e);
    return e;
  };
  const body = { kids: [], insertBefore(k) { body.kids.unshift(k); return k; }, get firstChild() { return body.kids[0] || null; } };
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
      head: { appendChild: () => {} }, body,
      getElementById: (id) => body.kids.find((e) => e.id === id && !e.removed) || null,
      createElement: (tag) => { if (tag !== 'script') return element(tag); const s = { tag, remove() {} }; scripts.push(s); return s; },
    },
    location: protocol === 'file:'
      ? { protocol, hostname: '', pathname: '/X:/farm/astras-pet-os/apps/pet-programs/rgbee-20261018.html', search: '?from=the-desktop', hash: '#rgbee-L1-control-panel', replace: (u) => moves.push(u) }
      : { protocol, hostname: 'findastra.github.io', pathname: '/astras-pet-os/apps/pet-programs/rgbee-20261018.html', search: '', hash: '', replace: (u) => moves.push(u) },
    window: { confirm: () => false, scrollX: 0, scrollY: 0 },
    fetch: (u) => { fetched.push(u); return new Promise(() => {}); },
    setTimeout: (f, ms) => { timers.push({ f, ms }); return timers.length; }, clearTimeout: () => {},
    Date: PageDate,
  };
  if (storedAtStart) {
    ctx.localStorage = {
      getItem: (k) => (Object.hasOwn(stored, k) ? stored[k] : null),
      setItem: (k, v) => { if (storageFull) throw new Error('QuotaExceededError'); stored[k] = String(v); },
    };
  }
  vm.runInNewContext(SWITCH_JS, ctx);
  // The address file's own text runs, as its script element would run it, then that element's load.
  const load = (address) => { const s = scripts.at(-1); vm.runInContext(`window.lightHiveHelper = ${JSON.stringify(address)};`, ctx); s.onload(); };
  // What the server writes; `age` is how long ago (negative: "in the future").
  const fresh = (control = CONTROL, age = 1000) => ({ schema: 'light-hive-helper-v1', time: new PageDate(clock.now - age).toISOString(), control });
  return { moves, fetched, scripts, timers, light, load, fresh, stored, made, bar: () => ctx.document.getElementById('light-hive-held'), fail: () => scripts.at(-1).onerror() };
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

// What a copy opened from its file saved (Astra, 2026-12-09, hub #638: "Yes, add that"). Light Hive's copy keeps its
// own storage, so sync my lights' scenes and lights and the DBD page's device list, saved in a file copy, stay with
// the file copy. Such a copy stays while the server runs, says what it holds and offers Export backup; Go on marks what
// it held (the same things never stop it again) and goes. RGBee's pet page does the same for its tools' boxes.
const CARRIED = 'light-hive-carried:';
const SERVED = (file) => `${CONTROL}/light-hive/apps/${file}?tool=from-the-deck#here`;
const HOLDS = {
  'rgbee-sync-my-lights-20261108.html': {
    stored: {
      'light-hive-sync:scenes': JSON.stringify([{ id: 'rave1', name: 'Rave', color: '#ff2bd6' }, { id: 'calm2', name: 'Calm', color: '#127a3c' }]),
      'light-hive-sync:lights': JSON.stringify([{ id: 'lava3', name: 'Lava lamp' }]),
    },
    says: '2 scenes and 1 light of your own', there: 'More details',
    backup: (d) => d.schema === 'light-hive-sync-backup-v1' && d.scenes.map((s) => s.name).join() === 'Rave,Calm' && d.lights.map((l) => l.name).join() === 'Lava lamp',
    named: /^light-hive-backup-\d{8}\.json$/,
  },
  'rgbee-dbd-sync-openrgb-20261201.html': {
    stored: { 'light-hive-dbd-sync-openrgb-devices': JSON.stringify([['Govee H6047', 'light bar'], ['Nanoleaf Lines', 'lamp']]) },
    says: '2 devices on your list', there: '+ Add your own device',
    backup: (d) => d.schema === 'light-hive-dbd-devices-backup-v1' && JSON.stringify(d.devices) === JSON.stringify([['Govee H6047', 'light bar'], ['Nanoleaf Lines', 'lamp']]),
    named: /^light-hive-dbd-devices-\d{8}\.json$/,
  },
};
// Every look at the address file the page has made, answered: the server runs.
const answerAll = async (p) => { for (let n = 0; n < p.scripts.length; n++) if (typeof p.scripts[n].onload === 'function' && ADDRESS_FILE.test(String(p.scripts[n].src))) await p.address({ n }); };
const marked = (stored) => ({ ...stored, ...Object.fromEntries(Object.entries(stored).map(([k, v]) => [CARRIED + k, v])) });

for (const [file, h] of Object.entries(HOLDS)) {
  test(`${file}: from its file with the server running, a copy holding saved things stays, says what, offers Export backup and goes on when asked`, async () => {
    const p = open(file, 'file', { stored: h.stored });
    await settle();
    await p.address({ n: 0 });
    assert.deepEqual(p.moves, [], 'it stays');
    assert.equal(p.el('held').hidden, false, 'it says so');
    assert.equal(p.el('heldSaid').textContent, `Opened from its file. Light Hive is on, but its own copy of this page can’t see the ${h.says} saved here. Export them, go on, then Import backup there (${h.there}).`);
    assert.equal(p.el('goOn').hidden, false);
    // Later looks, and every press that asks the server, still find it running: the page still stays and asks nothing.
    for (let i = 0; i < 3; i++) { await p.tick(16000); await answerAll(p); }
    assert.deepEqual(p.moves, []);
    assert.deepEqual(toServer(p), [], 'nothing is asked from the file, so the server never sees "null"');
    // Export backup on the note saves what the page's own Export backup saves, and goes nowhere.
    await p.press('heldExport');
    assert.equal(p.blobs.length, 1);
    assert.ok(h.backup(JSON.parse(await p.blobs[0].text())), 'the backup holds what this copy saved');
    assert.match(String(p.anchors.at(-1).download), h.named);
    assert.deepEqual(p.moves, []);
    // Go on marks what it held and goes once, keeping the ?query and #place; what it saved stays saved.
    await p.press('goOn');
    assert.equal(p.el('held').hidden, true);
    for (const [k, v] of Object.entries(h.stored)) assert.equal(p.stored[CARRIED + k], v, `${k} is marked`);
    await p.address();
    assert.deepEqual(p.moves, [SERVED(file)]);
    for (let i = 0; i < 2; i++) { await p.tick(16000); await answerAll(p); }
    assert.equal(p.moves.length, 1, 'it goes once');
    assert.deepEqual(toServer(p), []);
    for (const [k, v] of Object.entries(h.stored)) assert.equal(p.stored[k], v, `${k} is still there`);
    noProblems(p, file);
  });

  test(`${file}: from its file, what went on before lets it go at once; anything saved since stops it again`, async () => {
    let p = open(file, 'file', { stored: marked(h.stored) });
    await settle(); await p.address({ n: 0 });
    assert.deepEqual(p.moves, [SERVED(file)], 'the same things: it goes at once');
    assert.equal(p.el('held').hidden, true);
    noProblems(p, file);
    const [key, value] = Object.entries(h.stored)[0], more = JSON.parse(value);
    more.push(more[0]);                         // one more saved since (a copy of the first will do)
    p = open(file, 'file', { stored: { ...marked(h.stored), [key]: JSON.stringify(more) } });
    await settle(); await p.address({ n: 0 });
    assert.deepEqual(p.moves, [], 'something saved since: it stays');
    assert.equal(p.el('held').hidden, false);
    noProblems(p, file);
  });

  test(`${file}: from its file, an empty, broken or odd saved list holds nothing, so it goes as before`, async () => {
    for (const odd of ['[]', 'not json', '{"scenes":[1]}', '"some text"', '42', 'null']) {
      const p = open(file, 'file', { stored: Object.fromEntries(Object.keys(h.stored).map((k) => [k, odd])) });
      await settle(); await p.address({ n: 0 });
      assert.deepEqual(p.moves, [SERVED(file)], odd);
      noProblems(p, `${file} (${odd})`);
    }
  });

  test(`${file}: where the browser can't keep the mark, Go on still goes; after the server stopped, it stays a file copy`, async () => {
    let p = open(file, 'file', { stored: h.stored, storageFull: true });
    await settle(); await p.address({ n: 0 });
    assert.deepEqual(p.moves, []);
    await p.press('goOn');
    await p.address();
    assert.deepEqual(p.moves, [SERVED(file)], 'nothing could be marked, and it goes all the same');
    assert.equal(Object.keys(p.stored).some((k) => k.startsWith(CARRIED)), false);
    noProblems(p, file);
    p = open(file, 'file', { stored: h.stored });
    await settle(); await p.address({ n: 0 });
    await p.press('goOn');
    await p.address({ fresh: false });          // the server stopped while the note showed
    assert.deepEqual(p.moves, []);
    assert.equal(p.el('held').hidden, true, 'the note is gone: it is a file copy like any other while the server is off');
    noProblems(p, file);
  });

  test(`${file}: in a tool box (RGBee's pet page opened from its file), it says so and leaves going on to the page around it`, async () => {
    const p = open(file, 'file', { stored: h.stored, framed: true });
    await settle(); await p.address({ n: 0 });
    assert.deepEqual(p.moves, []);
    assert.equal(p.el('held').hidden, false);
    assert.equal(p.el('goOn').hidden, true, 'no Go on of its own');
    assert.equal(p.el('heldSaid').textContent, `Opened from its file. Light Hive is on, but its own copy of this page can’t see the ${h.says} saved here. Export them before you go on to Light Hive’s copy.`);
    assert.deepEqual(toServer(p), []);
    noProblems(p, file);
  });

  test(`${file}: served by the server or the editorial preview, saved things never stop it or show the note`, async () => {
    for (const where of ['served', 'preview']) {
      const p = open(file, where, { stored: h.stored });
      await settle(); await answerAll(p); await p.tick(1000);
      assert.deepEqual(p.moves, [], where);
      assert.equal(p.el('held').hidden, true, where);
      noProblems(p, `${file} (${where})`);
    }
  });
}

test('the DBD page\'s Import backup adds the devices not on the list yet, up to the 40 it keeps, and says when a file is not a backup', async () => {
  const f = 'rgbee-dbd-sync-openrgb-20261201.html', key = 'light-hive-dbd-sync-openrgb-devices';
  const pick = async (p, text) => { p.el('listImport').files = [{ text: async () => text }]; await p.press('listImport', 'change'); };
  const p = open(f, 'file', { stored: { [key]: JSON.stringify([['Govee H6047', 'light bar']]) } });
  await settle(); await p.missing(0);          // Light Hive is off: the file copy is the page
  await pick(p, JSON.stringify({ app: 'light-hive-dbd-sync', devices: [['GOVEE h6047', 'light bar'], ['Nanoleaf Lines', 'lamp'], ['Bad\u0007Name ', 'x\u0000y'], [42], 'no', ['Nanoleaf lines', 'lamp']] }));
  assert.deepEqual(JSON.parse(p.stored[key]), [['Govee H6047', 'light bar'], ['Nanoleaf Lines', 'lamp'], ['BadName', 'xy']]);
  assert.equal(p.el('said').textContent, '2 added from the backup.');
  await pick(p, JSON.stringify({ devices: [['Govee H6047', 'light bar']] }));
  assert.equal(p.el('said').textContent, 'Every device in that backup is on your list already.');
  for (const wrong of ['not json', '{"scenes":[]}', 'null']) {
    await pick(p, wrong);
    assert.equal(p.el('said').textContent, 'That file isn’t a backup of your device list.', wrong);
  }
  assert.equal(JSON.parse(p.stored[key]).length, 3, 'a wrong file changes nothing');
  noProblems(p, f);
  const full = open(f, 'file', { stored: { [key]: JSON.stringify(Array.from({ length: 40 }, (_, i) => [`Lamp ${i}`, 'lamp'])) } });
  await settle(); await full.missing(0);
  await pick(full, JSON.stringify({ devices: [['Lamp 3', 'lamp'], ['New one', 'fan'], ['Other one', 'fan']] }));
  assert.equal(full.el('said').textContent, '0 added from the backup, 2 left out: the list keeps 40.');
  assert.equal(JSON.parse(full.stored[key]).length, 40);
  noProblems(full, f);
});

test('the tools and RGBee\'s pet page read and mark the same saved lists', () => {
  const heldKeys = (code) => [...(/(?:const|var) HELD = \[([\s\S]*?)\];/.exec(code)?.[1] || '').matchAll(/\['([^']+)'/g)].map((m) => m[1]);
  const sync = read('rgbee-sync-my-lights-20261108.html'), dbd = read('rgbee-dbd-sync-openrgb-20261201.html');
  assert.deepEqual(heldKeys(sync), ['light-hive-sync:scenes', 'light-hive-sync:lights']);
  assert.match(sync, /localStorage\.setItem\('light-hive-sync:' \+ k, v\)/, 'sync my lights saves under light-hive-sync:');
  for (const k of ['scenes', 'lights']) assert.match(sync, new RegExp(`save\\('${k}', JSON\\.stringify\\(`), `sync my lights saves its ${k} so`);
  assert.deepEqual(heldKeys(dbd), [/const DEVICES_KEY = '([^']+)';/.exec(dbd)[1]], 'the DBD page reads the key its list is saved under');
  assert.deepEqual(heldKeys(SWITCH_JS), [...heldKeys(sync), ...heldKeys(dbd)], 'RGBee\'s pet page reads every tool\'s keys');
  for (const [name, code] of [['sync my lights', sync], ['the DBD page', dbd], ['server-switch', SWITCH_JS]]) {
    assert.equal(count(code, `'${CARRIED}' + `), 2, `${name} reads the mark once and writes it once`);
  }
});

const PET_HOLDS = {
  'light-hive-sync:scenes': JSON.stringify([{ id: 'rave1', name: 'Rave', color: '#ff2bd6' }, { id: 'calm2', name: 'Calm', color: '#127a3c' }]),
  'light-hive-sync:lights': JSON.stringify([{ id: 'lava3', name: 'Lava lamp' }]),
  'light-hive-dbd-sync-openrgb-devices': JSON.stringify([['Govee H6047', 'light bar']]),
};
const PET_SERVED = `${CONTROL}/light-hive/apps/pet-programs/rgbee-20261018.html?from=the-desktop#rgbee-L1-control-panel`;

test('RGBee\'s pet page from its file stays while its tools hold saved things, says which, and goes on when asked', () => {
  const p = openPetPage({ stored: PET_HOLDS });
  p.load(p.fresh());
  assert.deepEqual(p.moves, [], 'it stays');
  const bar = p.bar();
  assert.ok(bar, 'it says so at the top of the page');
  assert.equal(bar.attrs.role, 'note');
  assert.equal(bar.kids[0].textContent, 'Opened from its file. Light Hive is on, but its own copy of this page can’t see what was saved here: 2 scenes and 1 light of your own in Sync my lights; 1 device on your list in DBD Survivor LED Sync. Press Export backup in those boxes below, go on, then Import backup there.');
  assert.equal(bar.kids[1].textContent, 'Go to Light Hive’s copy');
  assert.deepEqual(p.timers, [], 'it waits for Go on and does not look again');
  bar.kids[1].on.click();
  assert.equal(bar.removed, true);
  for (const [k, v] of Object.entries(PET_HOLDS)) assert.equal(p.stored[CARRIED + k], v, `${k} is marked`);
  p.load(p.fresh());
  assert.deepEqual(p.moves, [PET_SERVED]);
  assert.deepEqual(p.fetched, [], 'nothing is asked from the file');
});

test('RGBee\'s pet page: what went on before lets it go at once, anything saved since stops it again, and Go on goes even where nothing can be marked', () => {
  let p = openPetPage({ stored: marked(PET_HOLDS) });
  p.load(p.fresh());
  assert.deepEqual(p.moves, [PET_SERVED]);
  assert.equal(p.bar(), null);
  p = openPetPage({ stored: { ...marked(PET_HOLDS), 'light-hive-dbd-sync-openrgb-devices': JSON.stringify([['Govee H6047', 'light bar'], ['Nanoleaf Lines', 'lamp']]) } });
  p.load(p.fresh());
  assert.deepEqual(p.moves, []);
  assert.match(p.bar().kids[0].textContent, /saved here: 2 devices on your list in DBD Survivor LED Sync\. /, 'only what is new is named');
  for (const odd of ['[]', 'not json', '{"a":1}']) {
    p = openPetPage({ stored: Object.fromEntries(Object.keys(PET_HOLDS).map((k) => [k, odd])) });
    p.load(p.fresh());
    assert.deepEqual(p.moves, [PET_SERVED], odd);
  }
  p = openPetPage({ stored: PET_HOLDS, storageFull: true });
  p.load(p.fresh());
  p.bar().kids[1].on.click();
  p.load(p.fresh());
  assert.deepEqual(p.moves, [PET_SERVED], 'nothing could be marked, and it goes all the same');
  p = openPetPage({ stored: PET_HOLDS });
  p.load(p.fresh());
  p.bar().kids[1].on.click();
  p.load(p.fresh(CONTROL, 120000));            // the server stopped while the note showed
  assert.deepEqual(p.moves, []);
  assert.deepEqual(p.timers.map((t) => t.ms), [5000], 'it waits for the server again');
  p.timers.shift().f();
  p.load(p.fresh());
  assert.deepEqual(p.moves, [PET_SERVED]);
});
