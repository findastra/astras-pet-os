// By Astra. OpenAI Codex, 2026-10-30. Browser actions use a fake local adapter, never Discord.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { readSpawnerSources, spawnerFiles } from '../scripts/pet-program-pages-20261018.mjs';

const source = readFileSync('apps/discord-damsel-presence-control-20261030.js', 'utf8');
// Made-up ports in the 400xx range: the real addresses stay in this PC's gitignored local services list
// (docs/local-services-20261014.md), and the public-safety test allows loopback addresses here only on 400xx ports.
const OPENAI = 'http://127.0.0.1:40001/', ANTHROPIC = 'http://127.0.0.1:40002/', ABLETON = 'http://127.0.0.1:40003/';
const ANTHROPIC_IPO = 'http://127.0.0.1:40005/', OPENAI_IPO = 'http://127.0.0.1:40006/';
const PRESENCE = 'http://127.0.0.1:40004';
const SERVICES = { 'openai-discord-presence': OPENAI, 'anthropic-discord-presence': ANTHROPIC,
  'ableton-live-discord-presence': ABLETON, 'anthropic-ipo-countdown': ANTHROPIC_IPO, 'openai-ipo-countdown': OPENAI_IPO,
  'discord-damsel-presence-control': PRESENCE + '/' };
const flush = async () => { for (let i = 0; i < 6; i++) await new Promise(resolve => setImmediate(resolve)); };
function node() {
  return { textContent: '', disabled: false, listeners: {}, attrs: {}, classes: new Set(),
    addEventListener(name, fn) { this.listeners[name] = fn; },
    setAttribute(name, value) { this.attrs[name] = value; },
    removeAttribute(name) { delete this.attrs[name]; },
    classList: { toggle() {} } };
}
function browser(protocol = 'file:', holdStart = false, hostname = '') {
  const note = node(), cards = {}, lights = [], posts = [], scripts = [], tabs = [];
  let failure = false, finishStart;
  const status = { openai: { installed: true, running: false, mode: null, connected: false, published: false },
    anthropic: { installed: true, running: true, mode: 'off', connected: false, published: false },
    ableton: { installed: true, running: true, mode: 'auto', connected: true, published: true },
    'anthropic-ipo': { installed: true, running: true, mode: 'manual', connected: true, published: true },
    'openai-ipo': { installed: false, running: false, mode: null, connected: false, published: false } };
  for (const key of ['openai', 'anthropic', 'ableton', 'anthropic-ipo', 'openai-ipo']) {
    const parts = { '[data-presence-status]': node(), '[data-presence-start]': node(), '[data-presence-stop]': node(), '[data-presence-controls]': node() };
    cards[key] = { querySelector: selector => parts[selector], parts };
    const app = { openai: 'openai-discord-presence', anthropic: 'anthropic-discord-presence', ableton: 'ableton-live-discord-presence', 'anthropic-ipo': 'anthropic-ipo-countdown', 'openai-ipo': 'openai-ipo-countdown' }[key];
    const light = node(); light.dataset = { item: 'program:' + app, name: key };
    light.classList.toggle = (name, on) => on ? light.classes.add(name) : light.classes.delete(name);
    lights.push(light);
  }
  const box = { closest: () => ({}), scrollIntoView() {}, querySelector(selector) {
    const key = /"([^"]+)"/.exec(selector)[1];
    if (selector.includes('card')) return cards[key];
    return cards[key].parts[selector.includes('start') ? '[data-presence-start]' : selector.includes('controls') ? '[data-presence-controls]' : '[data-presence-stop]'];
  } };
  const win = { open(url) { const tab = { url, opener: 'original', closed: false, location: { replace(next) { tab.url = next; } }, close() { this.closed = true; } }; tabs.push(tab); return tab; } };
  const document = { getElementById: id => id === 'discord-damsel-presence-control' ? box : note,
    querySelectorAll: () => lights, createElement: () => ({}), head: { appendChild: script => scripts.push(script) } };
  const context = { window: win, document, location: { protocol, hostname }, AbortSignal, Date, setTimeout: () => 1, clearTimeout() {},
    localStorage: { getItem() { throw new Error('The companion must not touch saved reports.'); }, setItem() { throw new Error('The companion must not write saved reports.'); } },
    fetch: async (url, options) => {
      if (failure) throw new Error('offline');
      const input = JSON.parse(options.body); posts.push({ url, input });
      if (url.endsWith('/api/status')) return { ok: true, json: async () => ({ ok: true, apps: structuredClone(status) }) };
      if (holdStart && url.endsWith('/api/start')) return new Promise(resolve => { finishStart = () => resolve({ ok: true, json: async () => ({ ok: true, app: input.app, status: { installed: true, running: true, mode: 'auto', connected: true, published: true } }) }); });
      status[input.app] = { installed: true, running: true, mode: url.endsWith('/start') ? 'auto' : 'off',
        connected: url.endsWith('/start'), published: url.endsWith('/start') };
      return { ok: true, json: async () => ({ ok: true, app: input.app, status: structuredClone(status[input.app]) }) };
    } };
  vm.runInNewContext(source, context);
  return { cards, lights, note, posts, scripts, tabs, status, offline() { failure = true; }, finishStart() { finishStart(); },
    services(list = SERVICES) { win.LOCAL_SERVICES = list; scripts[0].onload(); },
    connect(value = { url: PRESENCE, code: 'a'.repeat(64) }) { if (scripts.length === 1) this.services(); win.DiscordDamselPresenceData = value; scripts[1].onload(); } };
}

test('Damsel generated page has visible start/open/stop controls and verified-live power hooks', () => {
  const files = spawnerFiles(readSpawnerSources('.'));
  const html = files['apps/pet-programs/discord-tower-20261018.html'];
  for (const [key, port] of [['openai', 38761], ['anthropic', 38762]]) {
    assert.match(html, new RegExp(`data-presence-start="${key}" disabled`));
    assert.match(html, new RegExp(`data-presence-controls="${key}" aria-disabled="true"`));
    assert.match(html, new RegExp(`data-presence-stop="${key}" disabled`));
    assert.match(html, new RegExp(`class="light onoff is-off" data-item="program:${key}-discord-presence"[^>]*data-presence-managed="1"`));
  }
  for (const what of ['data-presence-start="ableton" disabled', 'data-presence-controls="ableton" aria-disabled="true"', 'data-presence-stop="ableton" disabled', 'Ableton Live Discord Presence']) assert.ok(html.includes(what), what);
  // Every presence app has all three buttons (Astra, 2026-11-15: "all of these buttons on her for each of these
  // Discord presences. All of them."), the IPO countdowns included.
  for (const [key, title] of [['anthropic-ipo', 'Anthropic IPO Countdown'], ['openai-ipo', 'OpenAI IPO Countdown']]) {
    for (const what of [`data-presence-start="${key}" disabled`, `data-presence-controls="${key}" aria-disabled="true"`, `data-presence-stop="${key}" disabled`, `<legend>${title}</legend>`]) assert.ok(html.includes(what), what);
  }
  assert.equal(html.match(/data-presence-card="/g).length, 5);
  assert.equal(html.match(/data-presence-managed="1"/g).length, 5);
  // In its own tool box in L1 since 2026-11-02 (Astra: "No special panels").
  assert.ok(html.indexOf('id="discord-damsel-presence-control"') > html.indexOf('discord-damsel-L1-control-panel'));
  assert.ok(html.indexOf('id="discord-damsel-presence-control"') < html.indexOf('discord-damsel-L2-control-panel'));
  assert.match(html, /src="\.\.\/discord-damsel-presence-control-20261030.js"/);
  for (const [path, page] of Object.entries(files)) if (!path.includes('discord-tower-')) assert.doesNotMatch(page, /src="\.\.\/discord-damsel-presence-control/);
});
test('editorial loopback connects through the same private bootstrap as installed pages', async () => {
  const b = browser('http:', false, '127.0.0.1');
  b.connect(); await flush();
  assert.ok(b.posts.length > 0);
  assert.match(b.note.textContent, /Connected/);
  const remote = browser('http:', false, 'example.com');
  assert.equal(remote.scripts.length, 0);
  assert.equal(remote.posts.length, 0);
});

test('hosted pages make no local requests and keep honest disconnected lights', () => {
  const b = browser('https:');
  assert.equal(b.scripts.length, 0); assert.equal(b.posts.length, 0);
  assert.equal(b.cards.openai.parts['[data-presence-start]'].disabled, true);
  assert.equal(b.lights[0].attrs['aria-pressed'], 'false');
  assert.match(b.note.textContent, /installed Discord Damsel/);
});
test('local controls show actual stopped/off/published states and never touch saved reports', async () => {
  const b = browser(); b.connect(); await flush();
  assert.equal(b.cards.openai.parts['[data-presence-controls]'].href, OPENAI);
  assert.match(b.cards.openai.parts['[data-presence-status]'].textContent, /App stopped/);
  assert.match(b.cards.anthropic.parts['[data-presence-status]'].textContent, /sharing is off/);
  b.cards.openai.parts['[data-presence-start]'].listeners.click(); await flush();
  assert.equal(b.tabs[0].url, OPENAI); assert.equal(b.tabs[0].opener, null);
  assert.equal(b.lights[0].attrs['aria-pressed'], 'true');
  assert.match(b.cards.openai.parts['[data-presence-status]'].textContent, /Card published/);
  assert.equal(b.posts.find(p => p.url.endsWith('/api/start')).input.app, 'openai');
  b.cards.openai.parts['[data-presence-stop]'].listeners.click(); await flush();
  assert.equal(b.lights[0].attrs['aria-pressed'], 'false');
  assert.match(b.cards.openai.parts['[data-presence-status]'].textContent, /sharing is off/);
});
test('Ableton Live has its own card: its own controls link, start and stop for it alone', async () => {
  const b = browser(); b.connect(); await flush();
  assert.equal(b.lights[2].attrs['aria-pressed'], 'true');
  assert.equal(b.lights[3].attrs['aria-pressed'], 'true');
  assert.equal(b.lights[4].attrs['aria-pressed'], 'false');
  assert.equal(b.cards.ableton.parts['[data-presence-controls]'].href, ABLETON);
  assert.match(b.cards.ableton.parts['[data-presence-status]'].textContent, /Card published/);
  b.cards.ableton.parts['[data-presence-stop]'].listeners.click(); await flush();
  assert.equal(b.posts.find(p => p.url.endsWith('/api/stop')).input.app, 'ableton');
  b.cards.ableton.parts['[data-presence-start]'].listeners.click(); await flush();
  assert.equal(b.tabs[0].url, ABLETON);
  // The AI apps' lights are unchanged by Ableton's buttons.
  assert.equal(b.lights.length, 5);
  assert.equal(b.lights[0].attrs['aria-pressed'], 'false');
});
test('the addresses come from this PC only: no list, or one that is not loopback, makes no request', async () => {
  const none = browser(); none.scripts[0].onerror(); await flush();
  assert.equal(none.scripts.length, 1); assert.equal(none.posts.length, 0);
  assert.match(none.note.textContent, /no address for Discord Damsel/);
  const elsewhere = browser(); elsewhere.services({ ...SERVICES, 'openai-discord-presence': 'https://example.com/', 'discord-damsel-presence-control': 'https://example.com/' }); await flush();
  assert.equal(elsewhere.scripts.length, 1); assert.equal(elsewhere.posts.length, 0);
  assert.equal(elsewhere.cards.openai.parts['[data-presence-controls]'].href, undefined);
  assert.equal(elsewhere.cards.anthropic.parts['[data-presence-controls]'].href, ANTHROPIC);
  assert.match(elsewhere.note.textContent, /no address for Discord Damsel/);
  const other = browser(); other.connect({ url: 'http://127.0.0.1:40009', code: 'a'.repeat(64) }); await flush();
  assert.equal(other.posts.length, 0);
});
test('invalid bootstrap makes no request; connection loss clears stale publishing', async () => {
  const invalid = browser(); invalid.connect({ url: 'https://example.com', code: 'a'.repeat(64) }); await flush();
  assert.equal(invalid.posts.length, 0);
  const b = browser('http:', false, '127.0.0.1'); b.connect(); await flush();
  b.offline(); b.cards.openai.parts['[data-presence-start]'].listeners.click(); await flush();
  assert.equal(b.tabs[0].closed, true);
  assert.equal(b.cards.openai.parts['[data-presence-start]'].disabled, true);
  assert.equal(b.lights[0].attrs['aria-pressed'], 'false');
  assert.match(b.note.textContent, /not answering/);
});
// Since discord-tower#12 (Astra's answer K3, 2026-12-03) her presence controls refuse a page opened from a file, so a
// file page that loses them says that, never "double-click her desktop pet, then reload".
test('a page opened from a file is told the presence controls answer only 127.0.0.1 pages', async () => {
  const b = browser(); b.connect(); await flush();
  b.offline(); b.cards.openai.parts['[data-presence-start]'].listeners.click(); await flush();
  assert.match(b.note.textContent, /answer only pages served from 127\.0\.0\.1/);
  assert.doesNotMatch(b.note.textContent, /Double-click|reload/);
  assert.match(b.cards.openai.parts['[data-presence-status]'].textContent, /only pages served from 127\.0\.0\.1/);
  assert.equal(b.cards.openai.parts['[data-presence-controls]'].href, OPENAI, 'each app\'s own controls link still works');
  const local = browser('http:', false, '127.0.0.1'); local.connect(); await flush();
  local.offline(); local.cards.openai.parts['[data-presence-start]'].listeners.click(); await flush();
  assert.doesNotMatch(local.note.textContent, /only pages served/);
});
test('a late start reply after losing the connection cannot restore publishing or navigate its tab', async () => {
  const b = browser('file:', true); b.connect(); await flush();
  b.cards.openai.parts['[data-presence-start]'].listeners.click(); await flush();
  b.connect({ url: 'https://example.com', code: 'a'.repeat(64) });
  b.finishStart(); await flush();
  assert.equal(b.tabs[0].closed, true);
  assert.equal(b.tabs[0].url, 'about:blank');
  assert.equal(b.lights[0].attrs['aria-pressed'], 'false');
  assert.equal(b.cards.openai.parts['[data-presence-start]'].disabled, true);
});
test('the Anthropic and OpenAI IPO countdowns each have their own controls link, and start and stop for themselves alone', async () => {
  const b = browser(); b.connect(); await flush();
  assert.equal(b.cards['anthropic-ipo'].parts['[data-presence-controls]'].href, ANTHROPIC_IPO);
  assert.equal(b.cards['openai-ipo'].parts['[data-presence-controls]'].href, OPENAI_IPO);
  assert.match(b.cards['anthropic-ipo'].parts['[data-presence-status]'].textContent, /Card published/);
  assert.match(b.cards['openai-ipo'].parts['[data-presence-status]'].textContent, /Not installed/);
  b.cards['anthropic-ipo'].parts['[data-presence-stop]'].listeners.click(); await flush();
  assert.equal(b.posts.find(p => p.url.endsWith('/api/stop')).input.app, 'anthropic-ipo');
  b.cards['anthropic-ipo'].parts['[data-presence-start]'].listeners.click(); await flush();
  assert.equal(b.tabs[0].url, ANTHROPIC_IPO);
  assert.equal(b.posts.filter(p => p.url.endsWith('/api/start')).map(p => p.input.app).join(), 'anthropic-ipo');
});
