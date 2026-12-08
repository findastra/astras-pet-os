// Light Hive's rgbee-color-corrector page (Astra, 2026-12-07: "can you make the Automatic/On/Off buttons for this one
// too and default it for automatic?", then "get rid of the Under the desk to Corner by the mirror boxes entirely too",
// "FIND should make it flash so I know what segment it is"). Automatic / On / Off post {"mode"}; Automatic is the
// default; an older server (no "mode" in its reply) still works as On and Off; each section's drop-down posts the new
// list and its Find (blinks it) posts {"section"}. Runs the page's own script against a small pretend page and a pretend
// server at a made-up address (no real lights, no local port). Node's built-in modules only.
// Claude Opus 5.5 (claude-opus-5-5), 2026-12-07.
// Round 2 of Codex's review of hub #622, same night: the pretend server holds requests until a test lets them go, and
// the page's clock and timers are pretend, so no test waits for a length of time; new tests for a first ask that tells
// nothing, a request that never answers and a press whose answer is lost. Round 3: the page opened the way the preview
// opens it (Light Hive's address read from the helper file), with made-up loopback ports (400xx), so
// test/public-safety-test-20261014.mjs lists this file with the other tests that drive local controls.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('../apps/rgbee-color-corrector-20261120.html', import.meta.url), 'utf8');
const script = html.slice(html.lastIndexOf('<script>') + '<script>'.length, html.lastIndexOf('</script>'));
const body = html.slice(html.indexOf('<body>'), html.indexOf('<script>', html.indexOf('<body>')));
const ORIGIN = 'http://light-hive.test';

class El {
  constructor(tag = 'div') {
    this.tagName = tag.toUpperCase(); this.attrs = {}; this.dataset = {}; this.children = []; this.listeners = {};
    this.cls = new Set(); this.textContent = ''; this.value = ''; this.disabled = false; this.title = ''; this.type = '';
  }
  get className() { return [...this.cls].join(' '); }
  set className(v) { this.cls = new Set(String(v).split(' ').filter(Boolean)); }
  get classList() { const c = this.cls; return { add: (x) => c.add(x), contains: (x) => c.has(x) }; }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
  addEventListener(type, f) { (this.listeners[type] ||= []).push(f); }
  appendChild(c) { this.children.push(c); return c; }
  append(...cs) { this.children.push(...cs); }
  replaceChildren(...cs) { this.children = cs; }
  querySelector(sel) { return sel === 'select' ? this.children.find((c) => c.tagName === 'SELECT') || null : null; }
  getBoundingClientRect() { return { height: 400 }; }
  remove() {}
  set innerHTML(_) { throw new Error('Page text must never be rendered as HTML.'); }
  async fire(type) { for (const f of this.listeners[type] || []) await f({ type, target: this }); }
}

// A pretend Light Hive server: the same reply shape as GET and POST /corrections; `older` leaves out "mode"; `refuse`
// answers {"ok": false} (a server from before corrections). `hold(body)` keeps a request waiting until the test lets it
// go with release() (body is null for a look), so each test decides the order answers arrive in, with no real waiting:
// a look's answer is what the server held when the look arrived; a press is saved when it is let go. A held request the
// page calls off (its signal aborts) is never saved. `drop(body)` saves a press but loses its answer, like a connection
// cut just after the server did it. `sent` is every press that reached the server; `posts` is the ones it saved.
function server({ mode = 'auto', lost = {}, older = false, down = false, refuse = false, hold = () => false, drop = () => false, origin = ORIGIN } = {}) {
  const s = { mode, lost: { ...lost }, sent: [], posts: [], finds: [], gets: 0, postsOut: 0, mostPostsOut: 0, held: [], aborted: [] };
  s.reply = () => {
    if (refuse) return { ok: false, said: 'Not found.' };
    const r = { ok: true, light: 'H619E', sections: 15, on: s.mode !== 'off', lost: { ...s.lost } };
    return older ? r : { ...r, mode: s.mode };
  };
  const wait = (body, signal) => new Promise((go, no) => {
    const h = { body, go };
    s.held.push(h);
    if (signal) signal.addEventListener('abort', () => {
      const i = s.held.indexOf(h);
      if (i < 0) return;
      s.held.splice(i, 1); s.aborted.push(body); no(new Error('The page called the request off.'));
    });
  });
  s.release = () => { const h = s.held.shift(); assert.ok(h, 'a request is waiting to be let go'); h.go(); };
  s.fetch = async (url, opt = {}) => {
    if (down) throw new TypeError('Failed to fetch');
    if (url === origin + '/find') {
      const b = JSON.parse(opt.body); s.finds.push(b);
      return { json: async () => ({ ok: true, said: 'Section ' + b.section + ' is blinking.' }) };
    }
    assert.equal(url, origin + '/corrections');
    const b = opt.method === 'POST' ? JSON.parse(opt.body) : null;
    if (!b) {
      s.gets++; const at = s.reply();
      if (hold(null)) await wait(null, opt.signal);
      return { json: async () => at };
    }
    s.sent.push(b);
    s.postsOut++; s.mostPostsOut = Math.max(s.mostPostsOut, s.postsOut);
    try { if (hold(b)) await wait(b, opt.signal); } finally { s.postsOut--; }
    if (!refuse) {
      s.posts.push(b);
      if (!older && typeof b.mode === 'string') s.mode = b.mode;
      if (older && typeof b.on === 'boolean') s.mode = b.on ? 'on' : 'off';
      if (b.lost) s.lost = { ...b.lost };
    }
    if (drop(b)) throw new TypeError('Failed to fetch');   // saved, but the answer never arrives
    const reply = s.reply();
    return { json: async () => reply };
  };
  return s;
}

// served: false opens the page the way the preview on this PC does (not from Light Hive's server), so it reads Light
// Hive's address from the helper file through a script element; `scripts` holds those elements.
function boot(srv, { inTool = false, served = true } = {}) {
  const ids = { modes: new El('div'), modeSaid: new El('p'), said: new El('p'), sections: new El('section') };
  const chips = [...html.matchAll(/<button class="chip" type="button" data-mode="([a-z]+)" aria-pressed="(true|false)">([^<]+)<\/button>/g)].map(([, mode, pressed, label]) => {
    const b = new El('button'); b.dataset.mode = mode; b.setAttribute('aria-pressed', pressed); b.textContent = label; return b;
  });
  const main = new El('main'), about = new El('details'), posted = [], scripts = [];
  const document = {
    hidden: false, documentElement: new El('html'), head: new El('head'),
    getElementById: (id) => ids[id] || null,
    querySelector: (sel) => (sel === 'main' ? main : sel === '.about' ? about : null),
    querySelectorAll: (sel) => (sel === '#modes [data-mode]' ? chips : []),
    createElement: (tag) => { const e = new El(tag); if (tag === 'script') scripts.push(e); return e; },
  };
  // The page's clock and timers are pretend too: tick(ms) moves the clock on and runs the timers that are due (the page's
  // 10-second limit on a request), so nothing waits in real time.
  const clock = { now: 1e6 }, timers = [];
  class PageDate extends Date { static now() { return clock.now; } }
  const ctx = {
    document, console, fetch: srv.fetch, setInterval: () => 0, AbortController, Date: PageDate,
    setTimeout: (f, ms = 0) => timers.push({ f, at: clock.now + ms, on: true }),
    clearTimeout: (id) => { if (timers[id - 1]) timers[id - 1].on = false; },
    location: served ? { protocol: 'http:', hostname: 'light-hive.test', origin: ORIGIN, pathname: '/light-hive/apps/rgbee-color-corrector-20261120.html' }
      : { protocol: 'http:', hostname: '127.0.0.1', origin: 'http://127.0.0.1:40043', pathname: '/apps/rgbee-color-corrector-20261120.html' },   // a made-up port
    parent: { postMessage: (m) => posted.push(m) },
  };
  ctx.window = ctx; ctx.self = ctx; ctx.top = inTool ? {} : ctx;
  vm.createContext(ctx);
  vm.runInContext(script, ctx);
  const chip = (m) => chips.find((b) => b.dataset.mode === m);
  const pressed = () => chips.filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.mode);
  const card = (i) => ids.sections.children.find((c) => c.dataset.section === String(i));
  const findOf = (i) => card(i).children.find((c) => c.tagName === 'BUTTON');
  const tick = async (ms) => {
    clock.now += ms;
    for (const t of timers) if (t.on && t.at <= clock.now) { t.on = false; t.f(); }
    await settle();
  };
  const due = () => timers.filter((t) => t.on).map((t) => t.at - clock.now);   // ms left on each timer still set
  return { ids, chips, chip, pressed, card, findOf, ctx, posted, document, tick, due, scripts, now: () => clock.now };
}
// Runs what the page and the pretend server have ready, a few turns of the event loop (no timers are real).
const settle = async () => { for (let i = 0; i < 10; i++) await new Promise((r) => setImmediate(r)); };
// Waits turn by turn until cond() is true: the tests wait for something to happen, never for a length of time.
async function until(cond, what) {
  for (let i = 0; i < 500; i++) { if (cond()) return; await new Promise((r) => setImmediate(r)); }
  assert.fail('never happened: ' + what);
}

test('the page is Automatic, On and Off on its title row (Automatic first and pressed) and the sections; nothing else', () => {
  assert.match(html, /<div class="top"><h1 class="alone">rgbee-color-corrector<\/h1><div class="chips" id="modes" role="group"/);
  const modes = [...html.matchAll(/data-mode="([a-z]+)" aria-pressed="(true|false)">([^<]+)</g)].map((m) => [m[1], m[2], m[3]]);
  assert.deepEqual(modes, [['auto', 'true', 'Automatic'], ['on', 'false', 'On'], ['off', 'false', 'Off']]);
  assert.doesNotMatch(html, /id="on"|type="checkbox"|Correct colou?rs/, 'the old tick box is gone');
  assert.doesNotMatch(html, /guess/i, 'no guess button, code or text');
  assert.doesNotMatch(body, /Under the desk|Corner by the mirror|class="spots?"|twin/, 'no spot boxes and no twin line');
  assert.match(script, /find\.textContent = 'Find \(blinks it\)'/);
  assert.doesNotMatch(script, /innerHTML|insertAdjacentHTML|outerHTML/, 'server text goes in with textContent');
});

test('More details: over every tool but the guest sleeper, no cloud, and Light Hive with OpenRGB as the source', () => {
  const about = html.slice(html.indexOf('<details class="about">'), html.indexOf('</details>'));
  assert.match(about, /on top of every Light Hive tool; only the guest sleeper’s dark guest-room end wins over it/);
  assert.match(about, /over the home network and Bluetooth, not Govee’s cloud/);
  assert.match(about, /<dt>Where it comes from<\/dt><dd>Light Hive with OpenRGB’s server on this PC \(findastra\/rgbee <code>openrgb-server\/<\/code>\)/);
  assert.doesNotMatch(about, /light-hive-server|<code>server\/<\/code>|colour/);
  assert.deepEqual([...about.matchAll(/<dt>([^<]+)<\/dt>/g)].map((m) => m[1]), ['How it works', 'Where it comes from', 'Your rules', 'Not built yet']);
});

test('Automatic is pressed before the server answers, with its line under the buttons', () => {
  const p = boot(server());
  assert.deepEqual(p.pressed(), ['auto']);
  // Says what really happens: the broken LEDs can't make the lost color, so the section matches the spot (coordinator,
  // 2026-12-07: "fixes the broken sections" made Astra expect the broken spot to turn white).
  assert.equal(p.ids.modeSaid.textContent, 'Automatic: each marked section takes the color its broken spot can still show, so the whole section matches the spot (the twin section on the other half changes too). It leaves a section alone when that would leave almost nothing lit, like Dead by Daylight’s dim red on the section that lost red.');
  assert.doesNotMatch(html, /fixes the broken|decides how it is fixed/);
  assert.equal(p.ids.sections.children.length, 15);
  assert.equal(p.card(1).children[0].textContent, 'Section 1 (plug)');
  assert.equal(p.findOf(1).textContent, 'Find (blinks it)');
});

test('the server’s mode and list show on the buttons and the drop-downs', async () => {
  const srv = server({ mode: 'off', lost: { 4: 'red', 11: 'green' } });
  const p = boot(srv);
  await settle();
  assert.deepEqual(p.pressed(), ['off']);
  assert.equal(p.ids.modeSaid.textContent, 'Off: no fixing; every section shows the color it’s sent.');
  assert.equal(p.card(4).dataset.lost, 'red'); assert.equal(p.card(4).querySelector('select').value, 'red');
  assert.equal(p.card(11).dataset.lost, 'green'); assert.equal(p.card(5).dataset.lost, '');
  srv.lost = { 4: 'red', 5: 'blue', 11: 'green' };      // changed somewhere else (her phone, another page)
  await p.ctx.look(); await settle();
  assert.equal(p.card(5).dataset.lost, 'blue'); assert.equal(p.card(5).querySelector('select').value, 'blue');
});

test('a drop-down saves the new list, and back to OK takes the section out', async () => {
  const srv = server({ mode: 'on', lost: { 4: 'red', 11: 'green' } });
  const p = boot(srv);
  await settle();
  const pick = p.card(11).querySelector('select');
  pick.value = 'blue'; await pick.fire('change'); await settle();
  assert.deepEqual(srv.posts.at(-1), { lost: { 4: 'red', 11: 'blue' } });
  assert.equal(p.card(11).dataset.lost, 'blue');
  assert.equal(p.ids.said.textContent, 'Correcting 2 sections.');
  pick.value = ''; await pick.fire('change'); await settle();
  assert.deepEqual(srv.posts.at(-1), { lost: { 4: 'red' } });
  assert.equal(p.card(11).dataset.lost, '');
});

test('Find (blinks it) asks the server for that section and shows its answer', async () => {
  const srv = server();
  const p = boot(srv);
  await settle();
  await p.findOf(7).fire('click'); await settle();
  assert.deepEqual(srv.finds, [{ section: 7 }]);
  assert.equal(p.ids.said.textContent, 'Section 7 is blinking.');
});

test('Automatic, On and Off post {"mode"} and only the pressed one is lit', async () => {
  const srv = server({ mode: 'auto' });
  const p = boot(srv);
  await settle();
  await p.chip('on').fire('click'); await settle();
  assert.deepEqual(srv.posts.at(-1), { mode: 'on' });
  assert.deepEqual(p.pressed(), ['on']);
  assert.equal(p.ids.modeSaid.textContent, 'On: always leaves the lost color out, even when that turns the whole section dark.');
  await p.chip('off').fire('click'); await settle();
  assert.deepEqual(srv.posts.at(-1), { mode: 'off' });
  assert.equal(p.ids.said.textContent, 'Corrections off.');
  await p.chip('auto').fire('click'); await settle();
  assert.deepEqual(srv.posts.at(-1), { mode: 'auto' });
  assert.deepEqual(p.pressed(), ['auto']);
  assert.equal(srv.posts.some((b) => 'lost' in b), false, 'a mode never changes the list');
});

test('an older server (no "mode") works as On and Off, with Automatic disabled and a short note', async () => {
  const srv = server({ mode: 'on', older: true });
  const p = boot(srv);
  await settle();
  assert.deepEqual(p.pressed(), ['on']);
  assert.equal(p.chip('auto').disabled, true);
  assert.equal(p.chip('on').disabled, false);
  assert.match(p.ids.modeSaid.textContent, /^On: .+ This server is older, so only On and Off work\.$/);
  await p.chip('off').fire('click'); await settle();
  assert.deepEqual(srv.posts.at(-1), { on: false });
  assert.deepEqual(p.pressed(), ['off']);
});

test('with no server the page still previews, Automatic pressed', async () => {
  const p = boot(server({ down: true }));
  await settle();
  assert.deepEqual(p.pressed(), ['auto']);
  assert.equal(p.ids.said.textContent, 'Live page: preview only.');
  await p.chip('off').fire('click'); await settle();
  assert.deepEqual(p.pressed(), ['auto'], 'nothing changes that the server did not save');
});

// Codex's review of #622 (round 1, 2026-12-07): presses raced each other, looks could land backwards, a press before the
// first answer sent "mode" to an older server, and two drop-down changes could undo each other.
test('two quick presses reach the server one at a time, in order, and the last one stays', async () => {
  // Sent together, the two could be saved in either order; here each waits until the test lets it go.
  const srv = server({ mode: 'auto', hold: (b) => !!b });
  const p = boot(srv);
  await settle();
  p.chip('off').fire('click'); p.chip('on').fire('click');
  await until(() => srv.held.length === 1, 'Off on its way');
  await settle();
  assert.deepEqual(srv.sent, [{ mode: 'off' }], 'On waits until Off is answered');
  srv.release();
  await until(() => srv.held.length === 1, 'On on its way');
  assert.deepEqual(srv.sent, [{ mode: 'off' }, { mode: 'on' }]);
  srv.release();
  await until(() => p.pressed()[0] === 'on', 'On lit');
  assert.deepEqual(srv.posts, [{ mode: 'off' }, { mode: 'on' }]);
  assert.equal(srv.mostPostsOut, 1, 'never two presses on their way at once');
  assert.equal(srv.mode, 'on');
  assert.deepEqual(p.pressed(), ['on']);
});

test('two drop-down changes made before either is saved both stay saved', async () => {
  const srv = server({ mode: 'on', hold: (b) => !!b });
  const p = boot(srv);
  await settle();
  const four = p.card(4).querySelector('select'), eleven = p.card(11).querySelector('select');
  four.value = 'red'; four.fire('change');
  eleven.value = 'green'; eleven.fire('change');
  await until(() => srv.held.length === 1, 'the first change on its way');
  srv.release();
  await until(() => srv.held.length === 1, 'the second change on its way');
  assert.deepEqual(srv.sent, [{ lost: { 4: 'red' } }, { lost: { 4: 'red', 11: 'green' } }], 'the second is built from the first one’s answer');
  srv.release();
  await until(() => p.card(11).dataset.lost === 'green', 'both drawn');
  assert.deepEqual(srv.lost, { 4: 'red', 11: 'green' });
  assert.equal(p.card(4).dataset.lost, 'red');
});

test('a press made before the first answer sends an older server {"on"}, never "mode"', async () => {
  const srv = server({ mode: 'on', older: true, hold: (b) => !b });   // looks wait until let go
  const p = boot(srv);
  await until(() => srv.held.length === 1, 'the first look on its way');
  p.chip('off').fire('click');                         // the first look has not answered yet
  await until(() => srv.held.length === 2, 'the press asks first');
  assert.deepEqual(srv.sent, [], 'nothing is sent before the server is known');
  srv.release(); srv.release();
  await until(() => p.pressed()[0] === 'off', 'Off lit');
  assert.deepEqual(srv.posts, [{ on: false }]);
  assert.equal(srv.mode, 'off');
});

test('a look that answers after a press never draws the older state', async () => {
  const srv = server({ mode: 'auto', hold: (b) => !b });   // looks wait, presses don't
  const p = boot(srv);
  await until(() => srv.held.length === 1, 'the first look');
  srv.release(); await settle();
  const late = p.ctx.look();                           // holds "auto", on its way
  await until(() => srv.held.length === 1, 'the late look on its way');
  await p.chip('off').fire('click');
  assert.deepEqual(p.pressed(), ['off']);
  srv.release(); await late; await settle();
  assert.deepEqual(p.pressed(), ['off'], 'the look that left before the press is ignored');
});

test('only one look is out at a time', async () => {
  const srv = server({ hold: (b) => !b });
  const p = boot(srv);
  await until(() => srv.held.length === 1, 'the first look');
  srv.release(); await settle();
  const before = srv.gets;
  const looks = [p.ctx.look(), p.ctx.look(), p.ctx.look()];
  await settle();
  assert.equal(srv.gets - before, 1);
  srv.release(); await Promise.all(looks);
});

// Round 2 of the review (2026-12-07): a press after a first ask that told nothing still sent "mode", one request that
// never answered held up every press and look behind it, and a press whose answer was lost left the next press building
// on an old list (it could erase what the server had saved).
test('a server whose answer has no corrections gets nothing from a press', async () => {
  const srv = server({ refuse: true });
  const p = boot(srv);
  await settle();
  assert.equal(p.ids.said.textContent, 'This server is older: rebuild it for corrections.');
  await p.chip('off').fire('click'); await settle();
  assert.deepEqual(srv.sent, [], 'no {"mode"} and no {"on"}');
  assert.equal(srv.gets, 2, 'the press asked first');
  assert.equal(p.ids.said.textContent, 'This server is older: rebuild it for corrections.');
  assert.deepEqual(p.pressed(), ['auto']);
});

test('a press whose first ask never answers sends nothing, gives up after 10 s, and the next press still goes', async () => {
  let looks = 0;
  const srv = server({ mode: 'on', older: true, hold: (b) => !b && ++looks <= 2 });   // the first two looks never answer
  const p = boot(srv);
  await until(() => srv.held.length === 1, 'the first look');
  p.chip('off').fire('click');
  await until(() => srv.held.length === 2, 'the press asks first');
  assert.deepEqual(p.due(), [10000, 10000], 'each request has 10 s');
  await p.tick(10000);
  assert.deepEqual(srv.aborted, [null, null], 'both asks were called off');
  assert.deepEqual(srv.sent, [], 'nothing sent: this could be an older server');
  assert.equal(p.ids.said.textContent, 'Live page: preview only.');
  assert.deepEqual(p.pressed(), ['auto']);
  await p.chip('off').fire('click'); await settle();
  assert.deepEqual(srv.posts, [{ on: false }], 'the next press asks first, then sends what this server knows');
  assert.deepEqual(p.pressed(), ['off']);
});

test('a press that never answers is given up after 10 s, and the press behind it still goes', async () => {
  const srv = server({ mode: 'auto', hold: (b) => !!b && b.mode === 'off' });   // Off never answers
  const p = boot(srv);
  await settle();
  p.chip('off').fire('click'); p.chip('on').fire('click');
  await until(() => srv.held.length === 1, 'Off on its way');
  await p.tick(10000);
  await until(() => p.pressed()[0] === 'on', 'On lit');
  assert.deepEqual(srv.aborted, [{ mode: 'off' }], 'Off was called off, so the server never saved it');
  assert.deepEqual(srv.posts, [{ mode: 'on' }]);
  assert.equal(srv.mode, 'on');
});

test('a press whose answer is lost makes the next press ask first, so it never erases what the server saved', async () => {
  let drops = 0;
  const srv = server({ mode: 'on', drop: () => ++drops === 1 });   // the first press is saved; its answer is lost
  const p = boot(srv);
  await settle();
  const four = p.card(4).querySelector('select'), eleven = p.card(11).querySelector('select');
  four.value = 'red'; await four.fire('change'); await settle();
  assert.deepEqual(srv.lost, { 4: 'red' }, 'the server saved it');
  assert.equal(p.ids.said.textContent, 'Live page: preview only.');
  await p.tick(5001);                                  // a lost server is looked for again after 5 s
  eleven.value = 'green'; await eleven.fire('change'); await settle();
  assert.deepEqual(srv.sent.at(-1), { lost: { 4: 'red', 11: 'green' } }, 'built from what the server holds, not the old list');
  assert.deepEqual(srv.lost, { 4: 'red', 11: 'green' });
  assert.equal(p.card(4).dataset.lost, 'red'); assert.equal(p.card(11).dataset.lost, 'green');
});

// Round 3 of the review (2026-12-07): on the preview, a look for Light Hive's address that ran out of time, or whose
// file failed late, could undo a newer look that had found the server.
test('a look for the server’s address that runs out of time never undoes a newer one that found it', async () => {
  const CONTROL = 'http://127.0.0.1:40042';           // a made-up address
  const srv = server({ mode: 'on', origin: CONTROL });
  const p = boot(srv, { served: false });
  await until(() => p.scripts.length === 1, 'the first look reads the helper file');   // it never loads
  await p.tick(6000);                                  // over 5 s: a press may look again
  p.chip('off').fire('click');
  await until(() => p.scripts.length === 2, 'the press reads the helper file again');
  p.ctx.lightHiveHelper = { schema: 'light-hive-helper-v1', time: new Date(p.now()).toISOString(), control: CONTROL };
  p.scripts[1].onload();
  await until(() => p.pressed()[0] === 'off', 'Off saved through the address it found');
  await p.tick(4000);                                  // the first look's 10 s are up
  if (p.scripts[0].onerror) p.scripts[0].onerror();    // and its file fails late
  await settle();
  const before = srv.gets;
  await p.ctx.look(); await settle();
  assert.equal(srv.gets, before + 1, 'the page still asks the server it found');
  assert.equal(p.ids.said.textContent, 'Corrections off.');
});

test('the line under the buttons is written only when it changes, so a screen reader doesn’t repeat it', async () => {
  const srv = server({ mode: 'on' });
  const p = boot(srv);
  let writes = 0, text = '';
  Object.defineProperty(p.ids.modeSaid, 'textContent', { get: () => text, set: (v) => { writes++; text = v; } });
  await settle();
  const after = writes;
  await p.ctx.look(); await p.ctx.look(); await settle();
  assert.equal(writes, after, 'answers that change nothing leave the line alone');
  srv.mode = 'off'; await p.ctx.look(); await settle();
  assert.equal(writes, after + 1);
  assert.match(text, /^Off: /);
});

test('each Find button names its section for screen readers', async () => {
  const p = boot(server());
  await settle();
  assert.equal(p.findOf(7).getAttribute('aria-label'), 'Find section 7 (blinks it)');
  assert.equal(p.findOf(7).textContent, 'Find (blinks it)');
});

test('in Light Hive’s tool box the page tells the box its height', async () => {
  const p = boot(server(), { inTool: true });
  await settle();
  assert.ok(p.document.documentElement.classList.contains('in-tool'));
  assert.ok(p.posted.some((m) => m.type === 'tool-panel-height' && m.height > 0));
});
