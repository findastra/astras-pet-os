// The Farm's farm-remote-access-tool (card #682; Astra, 2026-12-14: "cant exactly use from my phone, how to fix? push
// system wide fix on Friendly Farmer?"): pet program pages and pet chat on her own devices, over her tailnet. Runs the
// tool against a pretend pet chat helper (a small local server), a pretend helper page data file with a made-up code,
// a pretend device list and a stand-in for `tailscale whois`. No network, no Tailscale, no AI.
// Claude Opus 5.5 (claude-opus-5-5), 2026-12-14.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  createTool, listenTool, readSettings, readHelper, hider, chatFields, requestPath, servable, tailnetAddress, addDevice, removeDevice,
  serveCommand, places, PORT, HOST, SERVE_PORT, FUNNEL_PORTS, LABEL, SETTINGS_SCHEMA, REMOTE_DATA, CHAT, FARM_PAGE, MAX_BODY,
} from '../scripts/farm-remote-access-tool-20261214.mjs';

const hub = fileURLToPath(new URL('..', import.meta.url));
const read = (f) => readFileSync(join(hub, f), 'utf8');

// ---- a pretend world: all made up ----
const CODE = 'c0ffee'.repeat(8); // 48 hex characters, like the helper's code
const OWNER = 'owner@example.com';
const SITE = 'pc.example-tailnet.ts.net';
const ip = (n) => ['100', '64', '0', String(n)].join('.'); // tailnet addresses
const PHONE = ip(10), STRANGER = ip(11), OTHER_LOGIN = ip(12), TAGGED = ip(13), NOBODY = ip(99);
const PHONE_ID = 'nPhone1234CNTRL';
const WHO = {
  [PHONE]: { login: OWNER, id: PHONE_ID, tags: [], addresses: [`${PHONE}/32`] },
  [STRANGER]: { login: OWNER, id: 'nTablet999CNTRL', tags: [], addresses: [`${STRANGER}/32`] },
  [OTHER_LOGIN]: { login: 'someone@example.com', id: PHONE_ID, tags: [], addresses: [`${OTHER_LOGIN}/32`] },
  [TAGGED]: { login: OWNER, id: PHONE_ID, tags: ['tag:server'], addresses: [`${TAGGED}/32`] },
};
const LIST = { schema: SETTINGS_SCHEMA, on: true, owner_login: OWNER, devices: [{ stable_id: PHONE_ID, name: 'her phone' }] };

const dir = mkdtempSync(join(tmpdir(), 'farm-remote-access-'));
const root = join(dir, 'farm');
const data = join(dir, "Astra's PetOS Data", 'astras-pet-os');
const files = places(data);
const put = (rel, text) => { const f = join(root, ...rel.split('/')); mkdirSync(join(f, '..'), { recursive: true }); writeFileSync(f, text); };
const TRACKED = ['apps/pet-programs/astras-pet-os-20261018.html', 'apps/pet-programs/pet-chat-link-20261103.js', 'art/friendly-farmer-20261013.png',
  'scripts/pet-chat-helper-20261103.cs', 'pets.json', 'system-map-20261012.html'];
const setList = (s) => {
  mkdirSync(join(files.settings, '..'), { recursive: true });
  if (s === null) rmSync(files.settings, { force: true }); else writeFileSync(files.settings, typeof s === 'string' ? s : JSON.stringify(s));
};
const setHelper = (o) => {
  mkdirSync(join(files.helper, '..'), { recursive: true });
  if (o === null) rmSync(files.helper, { force: true });
  else writeFileSync(files.helper, `window.petChatHelper = ${JSON.stringify({ schema: 'astras-pet-os-pet-chat-v1', tool: 'the-farm-v1.0-pet-chat-helper-v1.0', on: true, code: CODE, agents: [], ...o })};\n`);
};

// The pretend pet chat helper: it checks the code like the real one and says what it got.
const got = [];
let helperServer, helperPort, tool, toolPort;
const asked = [], logLines = [], seen = [];
function pretendHelper(req, res) {
  let body = '';
  req.on('data', (c) => { body += c; });
  req.on('end', () => {
    const route = req.url.slice(1);
    let b = null; try { b = JSON.parse(body); } catch { b = null; }
    got.push({ route, body: b, headers: req.headers });
    // Headers the tool must never pass on: the helper's own, one with the code in it.
    const own = { 'Access-Control-Allow-Origin': '*', 'X-Pet-Chat-Code': CODE };
    if (!b || b.code !== CODE) { res.writeHead(401, { ...own, 'Content-Type': 'application/json' }); return res.end(JSON.stringify({ ok: false, said: `The pet chat's code does not match (${CODE}).` })); }
    if (route === 'hello') { res.writeHead(200, { ...own, 'Content-Type': 'application/json' }); return res.end(JSON.stringify({ ok: true, agents: [{ id: 'codex', name: 'Codex', ready: true }], pet_ok: true, seat: { last_said: `the code is ${CODE}` }, busy: false })); }
    if (route === 'ask') {
      res.writeHead(200, { ...own, 'Content-Type': 'application/x-ndjson; charset=utf-8' });
      const line = JSON.stringify({ type: 'say', text: `Here it is: ${CODE} and ${CODE.toUpperCase()}.` }) + '\n';
      const cut = line.indexOf(CODE) + 20;
      res.write(line.slice(0, cut));
      setTimeout(() => { res.write(line.slice(cut)); res.end(JSON.stringify({ type: 'done', branch: 'codex/pet-chat-learn-python-20261214', changed: ['README.md'], unpushed: 1 }) + '\n'); }, 30);
      return;
    }
    res.writeHead(200, { ...own, 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, said: `${route} done` }));
  });
}

// One request to the tool, as Tailscale Serve would bring it (or not).
function call({ method = 'GET', path = '/', headers = {}, body = null } = {}) {
  return new Promise((done, fail) => {
    const req = http.request({ host: HOST, port: toolPort, method, path, headers, agent: false }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const r = { status: res.statusCode, headers: res.headers, text: Buffer.concat(chunks).toString('utf8') };
        seen.push(r);
        done(r);
      });
    });
    req.on('error', fail);
    req.end(body);
  });
}
const served = (from = PHONE, extra = {}) => ({ host: `${SITE}:${SERVE_PORT}`, 'x-forwarded-host': `${SITE}:${SERVE_PORT}`, 'x-forwarded-proto': 'https',
  'x-forwarded-for': from, 'tailscale-user-login': OWNER, ...extra });
const fromPage = (from = PHONE, extra = {}) => served(from, { 'sec-fetch-site': 'same-origin', origin: `https://${SITE}:${SERVE_PORT}`, 'content-type': 'text/plain', ...extra });
const chat = (route, sent, headers = fromPage()) => call({ method: 'POST', path: CHAT + route, headers, body: JSON.stringify(sent) });
const PAGE = '/apps/pet-programs/astras-pet-os-20261018.html';
const said = (r) => { try { return JSON.parse(r.text).said || ''; } catch { return ''; } };

before(async () => {
  helperServer = http.createServer(pretendHelper);
  await new Promise((r) => helperServer.listen(0, HOST, r));
  helperPort = helperServer.address().port;
  put('apps/pet-programs/astras-pet-os-20261018.html', '<!doctype html><title>The Farm</title><p>Friendly Farmer</p>');
  put('apps/pet-programs/pet-chat-link-20261103.js', '// the link');
  put('art/friendly-farmer-20261013.png', Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  put('scripts/pet-chat-helper-20261103.cs', '// the helper\'s source');
  put('pets.json', '{"secret-ish":"not served"}');
  put('system-map-20261012.html', '<!doctype html><title>System Map</title>');
  // Not tracked by git, so never served: an address file kept on the PC only, and a secrets file.
  put('apps/findastra-discord-presence-local-services-20261014.js', "window.LOCAL_SERVICES = { a: 'a-local-address' };");
  put('.env', 'SECRET=not-served');
  setHelper({ url: `http://${HOST}:${helperPort}/` });
  const tailscale = { selfName: async () => SITE, whois: async (x) => { asked.push(x); if (!WHO[x]) throw new Error('no such device'); return WHO[x]; } };
  tool = createTool({ root, data, tailscale, tracked: new Set(TRACKED), log: (l) => logLines.push(l) });
  toolPort = (await listenTool(tool.server, 0)).port;
});
after(() => { tool.server.close(); helperServer.close(); rmSync(dir, { recursive: true, force: true }); });

test('it answers on 127.0.0.1 only, on its own fixed port, and its Serve entry can never be a Funnel one', () => {
  assert.equal(tool.server.address().address, '127.0.0.1');
  assert.equal(HOST, '127.0.0.1');
  assert.equal(PORT, 38779, 'a fixed port, picked free beside the Flash Audit helper');
  const src = read('scripts/farm-remote-access-tool-20261214.mjs');
  assert.ok(!src.includes('0.0.0.0') && !/listen\([^)]*'::'/.test(src), 'never every address');
  assert.match(src, /server\.listen\(port, HOST,/, 'the one listen, on HOST');
  assert.ok(!FUNNEL_PORTS.has(SERVE_PORT), 'Funnel can only use 443, 8443 and 10000');
  assert.equal(serveCommand(), `tailscale serve --bg --https=${SERVE_PORT} ${PORT}`);
  assert.ok(!/funnel/i.test(serveCommand()));
});

test('with no device list, an empty one, a broken one or one switched off, it lets no device in, and says how to add one', async () => {
  for (const [list, words] of [[null, /--add-device/], [{ ...LIST, devices: [] }, /--add-device/], [{ ...LIST, on: false }, /switched off/], ['{not json', /not on The Farm's remote access list/]]) {
    setList(list);
    const r = await call({ path: PAGE, headers: served() });
    assert.equal(r.status, 403);
    assert.match(said(r), words);
    const c = await chat('hello', { pet: 'learn-python' });
    assert.equal(c.status, 403);
    const html = await call({ path: PAGE, headers: served(PHONE, { accept: 'text/html', 'sec-fetch-dest': 'document' }) });
    assert.equal(html.status, 403);
    assert.match(html.headers['content-type'], /^text\/html/);
    assert.match(html.text, words);
  }
  assert.equal(got.length, 0, 'nothing reached the helper');
  assert.equal(asked.length, 0, 'Tailscale was not even asked');
  setList(LIST);
});

test('a request that did not come through Tailscale Serve, or came through Funnel, another site name or port, is refused', async () => {
  setList(LIST);
  const cases = [
    { host: `${SITE}:${SERVE_PORT}` },
    { ...served(), 'x-forwarded-proto': 'http' },
    (({ 'tailscale-user-login': _, ...rest }) => rest)(served()),
    (({ 'x-forwarded-for': _, ...rest }) => rest)(served()),
    served(PHONE, { 'tailscale-funnel-request': '?1' }),
    served(PHONE, { host: SITE, 'x-forwarded-host': SITE }),
    served(PHONE, { host: `${SITE}:443`, 'x-forwarded-host': `${SITE}:443` }),
    served(PHONE, { host: `${SITE}:8443`, 'x-forwarded-host': `${SITE}:8443` }),
    served(PHONE, { host: `rebound.example.com:${SERVE_PORT}`, 'x-forwarded-host': `rebound.example.com:${SERVE_PORT}` }),
    served(PHONE, { 'x-forwarded-host': `other.example-tailnet.ts.net:${SERVE_PORT}` }),
    served(['203', '0', '113', '5'].join('.')),
    served(`${PHONE}, ${STRANGER}`),
  ];
  for (const headers of cases) {
    const r = await call({ path: PAGE, headers });
    assert.equal(r.status, 403, JSON.stringify(Object.keys(headers)));
    assert.match(said(r), /not on The Farm's remote access list/);
  }
  assert.equal(got.length, 0);
});

test('the wrong login, a login Tailscale disagrees with, a tagged device and a device not on the list are refused alike', async () => {
  setList(LIST);
  const cases = [served(PHONE, { 'tailscale-user-login': 'someone@example.com' }), served(OTHER_LOGIN), served(TAGGED), served(STRANGER), served(NOBODY)];
  const texts = new Set();
  for (const headers of cases) {
    const r = await call({ path: PAGE, headers });
    assert.equal(r.status, 403);
    texts.add(r.text);
    const c = await chat('hello', { pet: 'learn-python' }, { ...headers, 'sec-fetch-site': 'same-origin', origin: `https://${SITE}:${SERVE_PORT}`, 'content-type': 'text/plain' });
    assert.equal(c.status, 403);
  }
  assert.equal(texts.size, 1, 'one answer for every refusal: it never says which check failed');
  assert.equal(got.length, 0, 'nothing reached the helper');
});

test('a device on the list gets the pages, read only', async () => {
  setList(LIST);
  const r = await call({ path: PAGE, headers: served() });
  assert.equal(r.status, 200);
  assert.match(r.headers['content-type'], /^text\/html/);
  assert.match(r.text, /Friendly Farmer/);
  for (const [k, v] of Object.entries({ 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'cross-origin-resource-policy': 'same-origin', 'referrer-policy': 'no-referrer' })) assert.equal(r.headers[k], v, k);
  assert.equal((await call({ path: '/art/friendly-farmer-20261013.png', headers: served() })).headers['content-type'], 'image/png');
  assert.equal((await call({ path: '/system-map-20261012.html', headers: served() })).status, 200, 'the System Map, which the pages link to');
  const head = await call({ method: 'HEAD', path: PAGE, headers: served() });
  assert.equal(head.status, 200);
  assert.equal(head.text, '');
  const home = await call({ path: '/', headers: served() });
  assert.equal(home.status, 302);
  assert.equal(home.headers.location, FARM_PAGE);
  for (const method of ['PUT', 'DELETE', 'POST']) assert.equal((await call({ method, path: PAGE, headers: served(), body: method === 'DELETE' ? null : 'x' })).status, 405, method);
});

test('Astra\'s PetOS Data, files git does not track, files that are not web files and every odd path are refused', async () => {
  setList(LIST);
  const paths = [
    "/Astra's%20PetOS%20Data/astras-pet-os/pet-chat/pet-chat-page-data.js",
    "/astra's%20petos%20data/astras-pet-os/farm-remote-access/farm-remote-access-settings-20261214.json",
    "/apps/pet-programs/../../../Astra's%20PetOS%20Data/astras-pet-os/pet-chat/pet-chat-page-data.js",
    "/apps/pet-programs/%2e%2e/%2e%2e/%2e%2e/Astra's%20PetOS%20Data/astras-pet-os/pet-chat/pet-chat-page-data.js",
    '/apps%2f..%2f..%2fscripts/pet-chat-helper-20261103.cs',
    '/apps/pet-programs/astras-pet-os-20261018.html%5c..%5c..%5cpets.json',
    '/apps/pet-programs/astras-pet-os-20261018.html::$DATA',
    '/apps/pet-programs/astras-pet-os-20261018.html.',
    '/apps/pet-programs/astras-pet-os-20261018.html%20',
    '/APPS/pet-programs/astras-pet-os-20261018.html',
    '/apps/findastra-discord-presence-local-services-20261014.js',
    '/.env', '/.git/config', '/pets.json', '/scripts/pet-chat-helper-20261103.cs',
    '/apps/pet-programs/%00.html', '/%E0%A4%A', '/apps/pet-programs/astras-pet-os-20261018.html%2500',
    '/farm-remote-access/farm-remote-access-settings-20261214.json',
  ];
  for (const path of paths) {
    const r = await call({ path, headers: served() });
    assert.ok([400, 404].includes(r.status), `${path}: ${r.status}`);
    assert.ok(!r.text.includes(CODE) && !r.text.includes('a-local-address') && !r.text.includes('not-served') && !r.text.includes(OWNER), path);
  }
  assert.equal(requestPath('/apps/a%2f..%2fb'), null);
  assert.equal(requestPath('/apps/a\\b'), null);
  assert.equal(requestPath('/apps/./b'), null);
  assert.equal(requestPath('/apps//b'), null);
  assert.equal(requestPath('/apps/b.html'), 'apps/b.html');
  const t = new Set(['apps/a-20261018.html', 'apps/x-local-services-20261014.js', 'scripts/a.mjs', 'art/b.json', 'gear-diagram-20261204.html']);
  assert.equal(servable('apps/a-20261018.html', t), true);
  assert.equal(servable('gear-diagram-20261204.html', t), true);
  for (const rel of ['apps/x-local-services-20261014.js', 'scripts/a.mjs', 'art/b.json', 'apps/untracked.html']) assert.equal(servable(rel, t), false, rel);
  assert.equal(got.length, 0);
});

test('the chat\'s own script says only whether pet chat is on: no address, no code, and only for a page of this site', async () => {
  setList(LIST);
  const r = await call({ path: REMOTE_DATA, headers: served(PHONE, { 'sec-fetch-site': 'same-origin' }) });
  assert.equal(r.status, 200);
  assert.match(r.headers['content-type'], /^text\/javascript/);
  assert.match(r.text, /^window\.petChatRemote = /);
  const d = JSON.parse(r.text.slice(r.text.indexOf('{'), r.text.lastIndexOf('}') + 1));
  assert.equal(d.schema, 'astras-pet-os-pet-chat-remote-v1');
  assert.equal(d.tool, LABEL);
  assert.equal(d.on, true);
  assert.ok(!r.text.includes(CODE) && !r.text.includes(String(helperPort)) && !r.text.includes(HOST), 'no code, no address');
  for (const site of [undefined, 'cross-site', 'same-site', 'none']) {
    const x = await call({ path: REMOTE_DATA, headers: served(PHONE, site ? { 'sec-fetch-site': site } : {}) });
    assert.equal(x.status, 403, String(site));
  }
  setHelper({ url: `http://${HOST}:${helperPort}/`, on: false });
  assert.equal(JSON.parse((await call({ path: REMOTE_DATA, headers: served(PHONE, { 'sec-fetch-site': 'same-origin' }) })).text.replace(/^[^{]*|;\s*$/g, '')).on, false);
  setHelper({ url: `http://${HOST}:${helperPort}/` });
});

test('pet chat from a device on the list reaches the helper with its code added; a code the page sends is dropped, and none comes back', async () => {
  setList(LIST);
  got.length = 0;
  const r = await chat('hello', { pet: 'learn-python', code: 'not-the-code', extra: 'dropped' });
  assert.equal(r.status, 200);
  assert.deepEqual(got.map((g) => g.route), ['hello']);
  assert.deepEqual(got[0].body, { code: CODE, pet: 'learn-python' }, 'the helper\'s code, added on the PC; nothing else of the page\'s');
  assert.equal(got[0].headers['content-type'], 'text/plain');
  assert.equal(got[0].headers.origin, undefined, 'the helper sees no other site');
  const d = JSON.parse(r.text);
  assert.equal(d.pet_ok, true);
  assert.equal(d.seat.last_said, 'the code is [code hidden]');
  assert.equal(r.headers['x-pet-chat-code'], undefined, 'none of the helper\'s headers');
  assert.equal(r.headers['access-control-allow-origin'], undefined);
  for (const route of ['stop', 'new']) {
    const x = await chat(route, { pet: 'learn-python' });
    assert.equal(x.status, 200, route);
    assert.deepEqual(got.at(-1).body, { code: CODE, pet: 'learn-python' });
  }
});

test('an answer streams through as it comes, with the code hidden even split across pieces or in capitals', async () => {
  setList(LIST);
  got.length = 0;
  const r = await chat('ask', { pet: 'learn-python', agent: 'codex', text: 'Fix the README' });
  assert.equal(r.status, 200);
  assert.match(r.headers['content-type'], /^application\/x-ndjson/);
  assert.deepEqual(got[0].body, { code: CODE, pet: 'learn-python', agent: 'codex', text: 'Fix the README' });
  const lines = r.text.trim().split('\n').map((l) => JSON.parse(l));
  assert.equal(lines[0].text, 'Here it is: [code hidden] and [code hidden].');
  assert.equal(lines[1].type, 'done');
  assert.ok(!r.text.toLowerCase().includes(CODE));
});

test('push and quit are refused from every device and never reach the helper; Push stays at the PC', async () => {
  setList(LIST);
  got.length = 0;
  for (const route of ['push', 'quit']) {
    const r = await chat(route, { pet: 'learn-python' });
    assert.equal(r.status, 403, route);
    assert.match(said(r), /Pushing stays at the PC/);
  }
  for (const route of ['hello2', 'push/x', '', 'ask%2f..%2fpush']) assert.ok([400, 404].includes((await chat(route, { pet: 'learn-python' })).status), route);
  assert.ok(!got.some((g) => /push|quit/.test(g.route)), 'the helper never got push or quit');
});

test('a chat request from another site, without a page of this site, or not as a simple text request is refused', async () => {
  setList(LIST);
  got.length = 0;
  const bad = [
    fromPage(PHONE, { 'sec-fetch-site': 'cross-site' }), fromPage(PHONE, { 'sec-fetch-site': 'same-site' }),
    (({ 'sec-fetch-site': _, ...rest }) => rest)(fromPage()), fromPage(PHONE, { origin: 'https://example.com' }),
    (({ origin: _, ...rest }) => rest)(fromPage()),
  ];
  for (const headers of bad) assert.equal((await chat('hello', { pet: 'learn-python' }, headers)).status, 403);
  assert.equal((await chat('hello', { pet: 'learn-python' }, fromPage(PHONE, { 'content-type': 'application/json' }))).status, 400);
  assert.equal((await call({ path: CHAT + 'hello', headers: fromPage() })).status, 405, 'never by GET');
  for (const sent of [{}, { pet: '../x' }, { pet: 'learn-python', agent: 'Codex!' }, [1], 'text']) assert.equal((await chat('hello', sent)).status, 400, JSON.stringify(sent));
  assert.equal((await chat('ask', { pet: 'learn-python', agent: 'codex' })).status, 400, 'ask needs a message');
  assert.equal(got.length, 0);
});

test('a message too long for the helper is refused before it reaches it', async () => {
  setList(LIST);
  got.length = 0;
  const r = await chat('ask', { pet: 'learn-python', agent: 'codex', text: 'x'.repeat(MAX_BODY) });
  assert.equal(r.status, 413);
  assert.equal(got.length, 0);
});

test('when the helper is not running, has moved or has restarted, the page is told so, without its code', async () => {
  setList(LIST);
  setHelper(null);
  assert.equal((await chat('hello', { pet: 'learn-python' })).status, 503);
  const gone = http.createServer();
  await new Promise((r) => gone.listen(0, HOST, r));
  const closed = gone.address().port;
  await new Promise((r) => gone.close(r));
  setHelper({ url: `http://${HOST}:${closed}/` });
  const lost = await chat('hello', { pet: 'learn-python' });
  assert.equal(lost.status, 502);
  assert.match(said(lost), /did not answer/);
  setHelper({ url: `http://${HOST}:${helperPort}/`, code: 'ab'.repeat(24) });
  const restarted = await chat('hello', { pet: 'learn-python' });
  assert.equal(restarted.status, 503, 'the helper\'s own 401 is not passed on');
  assert.match(said(restarted), /just restarted/);
  assert.ok(!restarted.text.includes(CODE) && !restarted.text.includes('ab'.repeat(24)));
  setHelper({ url: `http://${HOST}:${helperPort}/` });
});

test('the helper\'s file, the device list, the hider and the chat fields are checked by code', () => {
  const f = join(dir, 'page-data-check.js');
  for (const text of ['', 'window.petChatHelper = null;', `window.petChatHelper = ${JSON.stringify({ schema: 'astras-pet-os-pet-chat-v1', on: true, url: 'http://example.com:1/', code: CODE })};`,
    `window.petChatHelper = ${JSON.stringify({ schema: 'astras-pet-os-pet-chat-v1', on: true, url: `http://${HOST}:99999/`, code: CODE })};`,
    `window.petChatHelper = ${JSON.stringify({ schema: 'astras-pet-os-pet-chat-v1', on: true, url: `http://${HOST}:4000/`, code: 'not hex' })};`]) {
    writeFileSync(f, text);
    assert.equal(readHelper(f).ok, false, text);
  }
  writeFileSync(f, `window.petChatHelper = ${JSON.stringify({ schema: 'astras-pet-os-pet-chat-v1', on: true, url: `http://${HOST}:4000/`, code: CODE })};`);
  assert.deepEqual(readHelper(f), { ok: true, port: 4000, code: CODE });
  const s = join(dir, 'list-check.json');
  writeFileSync(s, JSON.stringify({ ...LIST, owner_login: 'has space@example.com' }));
  assert.equal(readSettings(s).why, 'broken');
  writeFileSync(s, JSON.stringify({ ...LIST, devices: [{ stable_id: 'bad id!' }] }));
  assert.equal(readSettings(s).why, 'empty');
  writeFileSync(s, '﻿' + JSON.stringify(LIST));
  assert.equal(readSettings(s).ok, true, 'a list saved with a byte order mark still reads');
  for (let cut = 0; cut <= 60; cut++) {
    const text = `before ${CODE} after ${CODE.toUpperCase()}!`, h = hider(CODE);
    const out = Buffer.concat([h.push(Buffer.from(text.slice(0, cut))), h.push(Buffer.from(text.slice(cut))), h.end()]).toString();
    assert.equal(out, 'before [code hidden] after [code hidden]!', String(cut));
  }
  const word = hider(CODE);
  assert.equal(Buffer.concat([word.push(Buffer.from('café ✓ ')), word.end()]).toString(), 'café ✓ ', 'other text passes as it is');
  assert.deepEqual(chatFields('hello', { pet: 'learn-python', code: 'x' }), { pet: 'learn-python' });
  assert.deepEqual(chatFields('ask', { pet: 'learn-python', agent: 'claude-code', text: 'hi', code: 'x' }), { pet: 'learn-python', agent: 'claude-code', text: 'hi' });
  assert.equal(chatFields('ask', { pet: 'learn-python', text: 'hi' }), null);
  assert.equal(tailnetAddress(PHONE), true);
  assert.equal(tailnetAddress(['100', '128', '0', '1'].join('.')), false);
  assert.equal(tailnetAddress(['10', '0', '0', '1'].join('.')), false);
  assert.equal(tailnetAddress('fd7a:115c:a1e0::1'), true);
  assert.equal(tailnetAddress('fe80::1'), false);
});

test('adding a device needs --yes and Astra\'s yes, never prints a login or an address, and refuses a tagged device or another account', async () => {
  const file = join(dir, 'add', 'farm-remote-access-settings-20261214.json');
  const tailscale = { whois: async (x) => { if (!WHO[x]) throw new Error('no such device'); return WHO[x]; } };
  const dry = await addDevice({ ip: PHONE, name: 'her phone', file, tailscale });
  assert.equal(dry.ok, true);
  assert.match(dry.lines.join('\n'), /Would add "her phone" \(Tailscale device id nPhone1234CNTRL\)/);
  assert.equal(existsSync(file), false, 'nothing written without --yes');
  const yes = await addDevice({ ip: PHONE, name: 'her phone', yes: true, file, tailscale, today: '2026-12-14' });
  assert.equal(yes.ok, true);
  const list = JSON.parse(readFileSync(file, 'utf8'));
  assert.equal(list.owner_login, OWNER);
  assert.equal(list.on, true);
  assert.deepEqual(list.devices, [{ stable_id: PHONE_ID, name: 'her phone', added: '2026-12-14' }]);
  assert.equal(readSettings(file).ok, true);
  for (const r of [dry, yes]) assert.ok(!r.lines.join('\n').includes(OWNER) && !r.lines.join('\n').includes(PHONE), 'no login, no address');
  assert.equal((await addDevice({ ip: TAGGED, yes: true, file, tailscale })).ok, false, 'a tagged device');
  assert.equal((await addDevice({ ip: OTHER_LOGIN, yes: true, file, tailscale })).ok, false, 'another Tailscale account');
  assert.equal((await addDevice({ ip: ['192', '0', '2', '1'].join('.'), yes: true, file, tailscale })).ok, false, 'not a tailnet address');
  assert.match((await addDevice({ ip: PHONE, yes: true, file, tailscale })).lines[0], /Already on the list/);
  assert.equal(removeDevice({ id: PHONE_ID, file }).ok, true);
  assert.equal(JSON.parse(readFileSync(file, 'utf8')).devices.length, 1, 'nothing taken off without --yes');
  removeDevice({ id: PHONE_ID, yes: true, file });
  assert.equal(readSettings(file).why, 'empty', 'an empty list lets nobody in');
});

test('the code, the owner\'s login and the devices\' addresses are never in any reply, header or log line', () => {
  assert.ok(seen.length > 60, 'every reply above was kept');
  for (const r of seen) {
    const all = (r.text + JSON.stringify(r.headers)).toLowerCase();
    assert.ok(!all.includes(CODE), `the code in a ${r.status} reply`);
    assert.ok(!all.includes(OWNER), `the login in a ${r.status} reply`);
    for (const x of [PHONE, STRANGER, OTHER_LOGIN, TAGGED]) assert.ok(!all.includes(x), `an address in a ${r.status} reply`);
  }
  assert.ok(logLines.length > 0);
  for (const l of logLines) {
    // The site's name is looked for by splitting, not includes(): CodeQL reads includes() on a host name as a URL check
    // (js/incomplete-url-substring-sanitization), and this line only proves the log never names the site.
    assert.ok(!l.toLowerCase().includes(CODE) && !l.includes(OWNER) && l.split(SITE).length === 1, l);
    for (const x of [PHONE, STRANGER, OTHER_LOGIN, TAGGED]) assert.ok(!l.includes(x), l);
  }
});

test('in step with the farm: Startup Star starts it on the desktop PC, and the System Map has its tool box and Iron Gates\' grant', () => {
  const star = read('scripts/desktop-pets-20261011.cs');
  assert.ok(star.includes('Path.Combine(PetFiles.Root,"scripts","farm-remote-access-tool-20261214.mjs")'), 'the star runs the hub\'s own script');
  assert.match(star, /AlsoAtSignIn=\{[^}]*"farm-remote-access"/, 'at sign-in');
  const pets = JSON.parse(read('pets.json'));
  assert.deepEqual(pets.helpers['farm-remote-access'] && [pets.helpers['farm-remote-access'].owner, pets.helpers['farm-remote-access'].host, pets.helpers['farm-remote-access'].kind], ['astras-pet-os', 'windows-pc', 'tool']);
  const map = JSON.parse(read('system-map.json'));
  const node = map.nodes.find((n) => n.id === 'farm-remote-access-tool');
  assert.ok(node && node.type === 'tool' && node.of === 'farm' && node.label === LABEL, 'its tool box on The Farm');
  const grant = map.access.grants.find((g) => g.id === 'farm-remote-access-own-devices');
  assert.ok(grant, 'Iron Gates\' grant for her devices');
  assert.equal(grant.status, 'written', 'written only until it runs behind the Serve entry on her PC');
  assert.ok(grant.resources.includes('id:pet-chat-helper'));
  assert.equal(grant.w, 'no');
});
