// Light Hive's rgbee-color-corrector page (Astra, 2026-12-07: "can you make the Automatic/On/Off buttons for this one
// too and default it for automatic?", then "get rid of the Under the desk to Corner by the mirror boxes entirely too",
// "FIND should make it flash so I know what segment it is"). Automatic / On / Off post {"mode"}; Automatic is the
// default; an older server (no "mode" in its reply) still works as On and Off; each section's drop-down posts the new
// list and its Find (blinks it) posts {"section"}. Runs the page's own script against a small pretend page and a pretend
// server at a made-up address (no real lights, no local port). Node's built-in modules only.
// Claude Opus 5.5 (claude-opus-5-5), 2026-12-07.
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

// A pretend Light Hive server: the same reply shape as GET and POST /corrections; `older` leaves out "mode".
function server({ mode = 'auto', lost = {}, older = false, down = false } = {}) {
  const s = { mode, lost: { ...lost }, posts: [], finds: [] };
  s.reply = () => {
    const r = { ok: true, light: 'H619E', sections: 15, on: s.mode !== 'off', lost: { ...s.lost } };
    return older ? r : { ...r, mode: s.mode };
  };
  s.fetch = async (url, opt = {}) => {
    if (down) throw new TypeError('Failed to fetch');
    if (url === ORIGIN + '/find') {
      const b = JSON.parse(opt.body); s.finds.push(b);
      return { json: async () => ({ ok: true, said: 'Section ' + b.section + ' is blinking.' }) };
    }
    assert.equal(url, ORIGIN + '/corrections');
    if (opt.method === 'POST') {
      const b = JSON.parse(opt.body); s.posts.push(b);
      if (!older && typeof b.mode === 'string') s.mode = b.mode;
      if (older && typeof b.on === 'boolean') s.mode = b.on ? 'on' : 'off';
      if (b.lost) s.lost = { ...b.lost };
    }
    const reply = s.reply();
    return { json: async () => reply };
  };
  return s;
}

function boot(srv, { inTool = false } = {}) {
  const ids = { modes: new El('div'), modeSaid: new El('p'), said: new El('p'), sections: new El('section') };
  const chips = [...html.matchAll(/<button class="chip" type="button" data-mode="([a-z]+)" aria-pressed="(true|false)">([^<]+)<\/button>/g)].map(([, mode, pressed, label]) => {
    const b = new El('button'); b.dataset.mode = mode; b.setAttribute('aria-pressed', pressed); b.textContent = label; return b;
  });
  const main = new El('main'), about = new El('details'), posted = [];
  const document = {
    hidden: false, documentElement: new El('html'), head: new El('head'),
    getElementById: (id) => ids[id] || null,
    querySelector: (sel) => (sel === 'main' ? main : sel === '.about' ? about : null),
    querySelectorAll: (sel) => (sel === '#modes [data-mode]' ? chips : []),
    createElement: (tag) => new El(tag),
  };
  const ctx = {
    document, console, fetch: srv.fetch, setInterval: () => 0,
    location: { protocol: 'http:', hostname: 'light-hive.test', origin: ORIGIN, pathname: '/light-hive/apps/rgbee-color-corrector-20261120.html' },
    parent: { postMessage: (m) => posted.push(m) },
  };
  ctx.window = ctx; ctx.self = ctx; ctx.top = inTool ? {} : ctx;
  vm.createContext(ctx);
  vm.runInContext(script, ctx);
  const chip = (m) => chips.find((b) => b.dataset.mode === m);
  const pressed = () => chips.filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.mode);
  const card = (i) => ids.sections.children.find((c) => c.dataset.section === String(i));
  const findOf = (i) => card(i).children.find((c) => c.tagName === 'BUTTON');
  return { ids, chips, chip, pressed, card, findOf, ctx, posted, document };
}
const settle = async () => { for (let i = 0; i < 4; i++) await new Promise((r) => setImmediate(r)); };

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

test('in Light Hive’s tool box the page tells the box its height', async () => {
  const p = boot(server(), { inTool: true });
  await settle();
  assert.ok(p.document.documentElement.classList.contains('in-tool'));
  assert.ok(p.posted.some((m) => m.type === 'tool-panel-height' && m.height > 0));
});
