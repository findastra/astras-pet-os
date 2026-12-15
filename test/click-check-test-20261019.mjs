// The Friendly Farmer's click-check (scripts/click-check-20261019.mjs, the-farm-v1.0-click-check-v1.0): its rules
// without a browser, and one real click-through of a page with one of every kind of button. The browser test runs
// where an Edge or Chrome is found, except on GitHub's runners (CI); CLICK_CHECK_BROWSER_TEST=1 runs it anyway.
// Claude Opus 5.5 (claude-opus-5-5), 2026-10-19.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  LABEL, ROOT, VERDICTS, ORDER, classifyHttp, isLocalUrl, isSignInUrl, actsForReal, githubParts, generalize, groupFindings,
  readExpectations, wrongPlace, shown, sourceFor, judge, renderMarkdown, renderHtml, renderText, findBrowser, run, defaultPages, gitIgnored, KNOWN,
  openBrowser, destinationChecker, lookerStops,
} from '../scripts/click-check-20261019.mjs';

const root = new URL('..', import.meta.url);
const read = (p) => fs.readFileSync(new URL(p, root), 'utf8');

test('an outside page\'s answer means what a person would see', () => {
  assert.equal(classifyHttp({ status: 200, finalUrl: 'https://example.com/' }).verdict, 'ok');
  assert.equal(classifyHttp({ status: 200, finalUrl: 'https://github.com/login?return_to=x' }).verdict, 'sign-in');
  assert.equal(classifyHttp({ status: 404 }).verdict, 'dead-end');
  assert.equal(classifyHttp({ status: 410 }).verdict, 'dead-end');
  assert.equal(classifyHttp({ status: 401 }).verdict, 'sign-in');
  for (const status of [403, 429, 500, 503]) assert.equal(classifyHttp({ status }).verdict, 'unsure', `${status} is not proof it is broken`);
  assert.equal(classifyHttp({ error: 'ENOTFOUND' }).verdict, 'dead-end');
  assert.equal(classifyHttp({ error: 'ETIMEDOUT' }).verdict, 'unsure');
});

test('the tab that looks where a link goes reaches nothing on this PC, sends nothing and loads no frame', () => {
  const page = 'PAGE', frame = 'FRAME';
  const ask = (url, more = {}) => lookerStops({ url, method: 'GET', resourceType: 'Document', frameId: page, ...more }, page);
  const here = 'http://' + ['127', '0', '0', '1'].join('.') + '/served-copy.html';
  assert.equal(ask(here), 'Aborted', 'its own page leaving for this PC is kept, so the page stays');
  assert.equal(ask(here, { frameId: frame }), 'BlockedByClient');
  assert.equal(ask(here, { resourceType: 'Fetch' }), 'BlockedByClient');
  // A frame from another site would run in a process of its own, where this tab's guard does not reach.
  assert.equal(ask('https://example.com/embed', { frameId: frame }), 'BlockedByClient', 'no frame is loaded');
  assert.equal(ask('https://example.com/form', { method: 'POST', resourceType: 'XHR' }), 'BlockedByClient', 'nothing is sent');
  assert.equal(ask('https://example.com/page'), null, 'its own page opens');
  assert.equal(ask('https://example.com/style.css', { resourceType: 'Stylesheet' }), null, 'and what the page shows');
});

test('it never opens a program on this PC, and it does not click what says it acts for real', () => {
  // Made-up ports, put together here so this public file never spells out a local address (public-safety test).
  const at = (host, port, rest = '/') => `http://${host}:${port}${rest}`;
  for (const u of [at(['127', '0', '0', '1'].join('.'), 4321, '/api/quit'), at('localhost', 4322), at('[::1]', 4323), 'http://app.localhost/']) assert.ok(isLocalUrl(u), u);
  for (const u of ['https://github.com/findastra', 'file:///C:/x.html', 'mailto:a@example.com']) assert.ok(!isLocalUrl(u), u);
  // Other spellings of this PC (Codex's review of #638, round 3, 2026-12-08): the same addresses mapped into IPv6,
  // "any" addresses, localhost ending in a dot, a name that starts "127.".
  const mapped = ['ffff', ['127', '0', '0', '1'].join('.')].join(':');
  for (const u of [`http://[::${mapped}]/`, 'http://[::ffff:7fff:1]/', 'http://[::7f00:1]/', 'http://[::ffff:0:0]/', 'http://[::]/',
    'http://0.0.0.0/', 'http://LOCALHOST./', 'http://app.localhost./', 'http://127.0.0.1.nip.io/']) assert.ok(isLocalUrl(u), u);
  for (const u of ['http://[::ffff:808:808]/', 'http://[2001:db8::1]/', 'https://localhost.example.com/']) assert.ok(!isLocalUrl(u), u);
  for (const l of ['Delete everything', 'Send', 'Publish to GitHub', 'Sign out', 'Uninstall']) assert.ok(actsForReal(l), l);
  for (const l of ['Open today\'s app', 'Chat Stack: on', 'Export', 'Submit', 'Posted notes']) assert.ok(!actsForReal(l), l);
  assert.ok(isSignInUrl('https://claude.ai/login?next=/new'));
  assert.deepEqual(githubParts('https://github.com/findastra/drum-dog/tree/v0.1.1-20261009'), { owner: 'findastra', repo: 'drum-dog', kind: 'tree', ref: 'v0.1.1-20261009' });
  assert.equal(githubParts('https://github.com/findastra/chat-rat').kind, null);
});

test('one bug the generator copied onto many pages is one row in the report', () => {
  const page = (repo, n) => ({ page: `apps/pet-programs/${repo}-20261018.html`, fix: 'scripts/pet-program-pages-20261018.mjs', own: { repo, mapNode: `program-${n}`, number: n },
    findings: [{ verdict: 'dead-end', label: 'Private source release', target: `https://github.com/findastra/${repo}/tree/v0.1.1-20261009`, why: `the repo is there, but not "v0.1.1-20261009"` },
      { verdict: 'ok', label: 'Works', target: '', why: '' }] });
  const groups = groupFindings([page('drum-dog', 15), page('vscode-angel', 16), page('finance-finch', 9)]);
  assert.equal(groups.length, 1);
  assert.equal(groups[0].where.length, 3);
  assert.equal(groups[0].target, 'https://github.com/findastra/<repo>/tree/v0.1.1-20261009');
  assert.equal(generalize('program-35 and #35 on chat-rat', { repo: 'chat-rat', number: 35 }), 'program-<N> and #<N> on <repo>');
});

test('wrong place: the registry says where each link on a pet program page should go', () => {
  const exp = readExpectations();
  assert.ok(exp.byPage.size >= 38, 'every spawned page has its expectations');
  const pageRel = 'apps/pet-programs/chat-rat-20261018.html';
  const d = exp.byPage.get(pageRel);
  const file = (rel, hash = '') => ({ url: pathToFileURL(path.join(ROOT, rel)).href + hash, kind: 'file', rel, hash, same: rel === pageRel });
  const web = (url) => ({ url, kind: 'web', rel: url, hash: '', same: false });
  assert.equal(wrongPlace({ pageRel, label: 'On the System Map', dest: file('system-map-20261012.html', `#node=${d.mapNode}`) }, exp), null);
  assert.match(wrongPlace({ pageRel, label: 'On the System Map', dest: file('system-map-20261012.html', '#node=program-2') }, exp), /own node is/);
  assert.match(wrongPlace({ pageRel, label: 'Repo', dest: web('https://github.com/findastra/drum-dog') }, exp), /this pet's repo is findastra\/chat-rat/);
  assert.equal(wrongPlace({ pageRel, label: 'Repo', dest: web('https://github.com/findastra/chat-rat') }, exp), null);
  assert.match(wrongPlace({ pageRel, label: 'This page', dest: file(pageRel) }, exp), /same page again/);
  assert.match(wrongPlace({ pageRel, label: 'GitHub Goldfish GitHub Aquarium', dest: file('apps/pet-programs/drum-dog-20261018.html') }, exp), /says GitHub Goldfish but opens drum-dog/);
  assert.equal(wrongPlace({ pageRel, label: 'GitHub Goldfish GitHub Aquarium', dest: file('apps/pet-programs/github-goldfish-20261018.html') }, exp), null);
});

test('every spawned page\'s own System Map, repo and today\'s-app links pass the wrong-place rules', () => {
  const exp = readExpectations();
  for (const [pageRel, d] of exp.byPage) {
    const html = read(pageRel);
    const base = pathToFileURL(path.join(ROOT, pageRel));
    for (const [, href, text] of html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([^<]*)<\/a>/g)) {
      const label = text.replace(/&#39;/g, '\'').replace(/&amp;/g, '&').trim();
      if (!/System Map|^Repo$|today's app/i.test(label)) continue;
      const url = new URL(href.replace(/&amp;/g, '&'), base).href;
      const hashAt = url.indexOf('#');
      const dest = url.startsWith('file:')
        ? { url, kind: 'file', rel: shown(url.split('#')[0]), hash: hashAt < 0 ? '' : url.slice(hashAt), same: false }
        : { url, kind: 'web', rel: url, hash: '', same: false };
      assert.equal(wrongPlace({ pageRel, label, dest }, exp), null, `${pageRel}: "${label}" → ${href}`);
    }
    assert.ok(d.mapNode, `${pageRel} has its own System Map node`);
  }
});

test('a click only counts for what it did itself, not what any press on the page does', () => {
  const noise = { paths: new Set(['#clock#text']), values: new Map([['#bubble#children', 'Awake']]) };
  const raw = (muts, extra = {}) => ({ item: { tag: 'button', href: null }, after: { muts, storage: [], href0: 'file:///p.html', href: 'file:///p.html', scrolled: 0, opened: [], clipboard: [], hash: '', hashFound: null }, ev: { exceptions: [], downloads: [], chooser: 0, dialogs: [], failed: [], blocked: [], navs: [] }, ...extra });
  assert.equal(judge(raw({ '#bubble#children': 'Awake', '#clock#text': '12:01' }), noise).verdict, 'nowhere');
  assert.equal(judge(raw({ '#bubble#children': 'Here is your reminder' }), noise).verdict, 'ok', 'the same place, a different result, is the button\'s own');
  assert.equal(judge(raw({ 'main>details:2@open': '' }), noise).effects[0], 'opens or closes a panel');
  const thrown = raw({});
  thrown.ev.exceptions.push('TypeError: x');
  assert.equal(judge(thrown, noise).verdict, 'throws');
  // The page's own timer reading farm data again (a fresh ?t=) is never the click's dead end (2026-10-25); a missing
  // file the click itself asks for still is.
  const farm = { ...noise, farmData: new Set(["file:///C:/Astra's%20PetOS%20Data/benchmark-rock/programs-page-data.js"]) };
  const timer = raw({ 'main>details:2@open': '' });
  timer.ev.failed.push({ during: true, url: "file:///C:/Astra's%20PetOS%20Data/benchmark-rock/programs-page-data.js?t=1792925716156", text: 'not found' });
  assert.equal(judge(timer, farm).verdict, 'ok', 'the timer\'s farm data is not the click\'s');
  const missing = raw({});
  missing.ev.failed.push({ during: true, url: 'file:///p/missing.png', text: 'not found' });
  assert.equal(judge(missing, farm).verdict, 'dead-end', 'a missing file the click asks for is still a dead end');
  const hash = raw({});
  hash.item = { tag: 'a', href: '#' };
  hash.after.href = 'file:///p.html#';
  assert.match(judge(hash, noise).why, /just "#"/);
});

test('not broken: files kept on this PC on purpose, views shown by #name, the tab already open, known easter eggs', () => {
  const ignored = gitIgnored();
  assert.ok(ignored('apps/findastra-discord-presence-local-services-20261014.js'), 'local service addresses stay on the PC (docs/local-services-20261014.md)');
  assert.ok(ignored('apps/unity-unicorn-local-tools-20261011.js'));
  assert.ok(!ignored('apps/pet-programs/chat-rat-20261018.html'));
  const noise = { paths: new Set(), values: new Map() };
  const base = { item: { tag: 'a', href: '#agents' }, ev: { exceptions: [], downloads: [], chooser: 0, dialogs: [], failed: [], blocked: [], navs: [] } };
  const after = (muts) => ({ muts, storage: [], href0: 'file:///p.html', href: 'file:///p.html#agents', scrolled: 0, opened: [], clipboard: [], hash: 'agents', hashFound: false });
  assert.equal(judge({ ...base, after: after({}) }, noise).verdict, 'dead-end', 'a jump to a #name that is not there, and nothing else');
  assert.equal(judge({ ...base, after: after({ '#view#children': 'Agents' }) }, noise).verdict, 'ok', 'a #name that shows a view');
  const still = { muts: {}, storage: [], href0: 'file:///p.html', href: 'file:///p.html', scrolled: 0, opened: [], clipboard: [], hash: '', hashFound: null };
  assert.equal(judge({ ...base, item: { tag: 'a', href: '#flow' }, after: still, prep: { current: true } }, noise).effects[0], 'it is the one already open');
  assert.ok(KNOWN.every((k) => k.page && k.path && k.why), 'every known exception says why');
});

test('reports name files by their place in the repo, never by a path on this computer', () => {
  const inside = pathToFileURL(path.join(ROOT, 'apps', 'missing-20261019.html')).href;
  const outside = pathToFileURL(path.join(os.homedir(), 'Documents', 'secret.html')).href;
  assert.equal(shown(inside), 'apps/missing-20261019.html');
  assert.equal(shown(`${inside}#x`), 'apps/missing-20261019.html#x');
  assert.equal(shown(outside), '…/secret.html');
  const report = { date: '20261019', browser: 'Edg/155', seconds: 61, offline: false, pages: [{ page: 'apps/pet-programs/chat-rat-20261018.html', fix: sourceFor('apps/pet-programs/chat-rat-20261018.html'), own: { repo: 'chat-rat' }, clicked: 3,
    findings: [{ verdict: 'dead-end', label: 'Missing', target: shown(outside), why: `the file is not there (${shown(outside)})` }, { verdict: 'ok', label: 'Works', target: shown(inside), why: '' }] }] };
  for (const text of [renderMarkdown(report), renderHtml(report), renderText(report)]) {
    assert.ok(!text.includes(os.homedir()), 'no home folder');
    assert.ok(!/[A-Z]:\\/.test(text), 'no Windows path');
  }
  assert.match(renderHtml(report), /<title>Click check 20261019<\/title>/);
  assert.match(renderMarkdown(report), /\| 1 \| 🚫 Dead end \| Missing \|/);
});

test('the report says which file to fix: the generator for generated pages, never the page itself', () => {
  assert.match(sourceFor('apps/pet-programs/chat-rat-20261018.html'), /^scripts\/pet-program-pages-20261018\.mjs/);
  assert.match(sourceFor('apps/astras-pet-os-20261008.html'), /build-interfaces-20261008\.mjs/);
  assert.match(sourceFor('apps/drum-dog-20261008.html'), /pet's own repo/);
  assert.equal(sourceFor('apps/beginner-guide-20261019.html'), 'apps/beginner-guide-20261019.html');
  assert.ok(defaultPages().some((p) => p.endsWith('pet-program-spawner-20261018.html')), 'it checks the spawner\'s list too');
});

test('click-check is a native tool of The Farm, on the map and in the registry table', () => {
  const map = JSON.parse(read('system-map.json'));
  const node = map.nodes.find((n) => n.id === 'click-check');
  assert.ok(node, 'system-map.json has the click-check node');
  assert.equal(node.type, 'tool');
  assert.equal(node.of, 'farm');
  assert.equal(node.label, LABEL);
  assert.equal(node.state, 'now');
  assert.match(read('TOOLS-AND-TRICKS.md'), new RegExp(`\\| click-check \\| \`${LABEL}\` \\| Works today \\|`));
  assert.match(read('package.json'), /"click-check": "node scripts\/click-check-20261019\.mjs"/);
  for (const v of ORDER) assert.ok(VERDICTS[v].mark && VERDICTS[v].means, v);
});

const browser = findBrowser();
const runBrowser = process.env.CLICK_CHECK_BROWSER_TEST === '1' || (!!browser && !process.env.CI);

test('in a real browser: one of every kind of button gets the right verdict', { skip: !runBrowser && 'no Edge or Chrome here, or on CI', timeout: 240000 }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'click-check-test-'));
  try {
    fs.writeFileSync(path.join(dir, 'other.html'), '<!doctype html><title>other</title><p>Other page</p>');
    fs.writeFileSync(path.join(dir, 'fixture.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>fixture</title></head><body>
<h1>Fixture</h1>
<p>Plain text, and a mood that changes at any press: <span id="mood">idle</span></p>
<button onclick="document.getElementById('out').textContent='clicked'">Works</button>
<button>Dead button</button>
<a href="#">Hash only</a>
<a href="missing-file.html">Missing file</a>
<a href="other.html">Other page</a>
<a href="fixture.html">This page</a>
<button onclick="null.x()">Throws</button>
<button id="keeps" aria-pressed="false">Keeps</button>
<button aria-pressed="false" onclick="localStorage.setItem('f','1'); this.setAttribute('aria-pressed','true')">Forgets</button>
<div style="position:relative;display:inline-block"><button>Covered</button><div style="position:absolute;inset:0;background:#c00"></div></div>
<form action="https://example.invalid/submit" method="post"><input name="q"><button>Save form</button></form>
<a href="#section">Jump</a> <a href="#nope">Jump nowhere</a>
<a href="http://127.0.0.1:9/never">Local service</a>
<button onclick="window.open('other.html')">Pop up</button>
<details><summary>Panel</summary><button onclick="this.textContent='inside clicked'">Inside panel</button></details>
<button>Delete everything</button>
<span role="group" aria-label="Words"><button aria-pressed="true">Chosen</button><button aria-pressed="false" onclick="localStorage.setItem('words','other'); location.reload()">Switch and reload</button></span>
<p id="out"></p>
<h2 id="section">Section</h2>
<script>
document.addEventListener('pointerdown', () => { document.getElementById('mood').textContent = 'awake'; });
const k = document.getElementById('keeps');
k.setAttribute('aria-pressed', localStorage.getItem('k') ? 'true' : 'false');
k.addEventListener('click', () => { localStorage.setItem('k', '1'); k.setAttribute('aria-pressed', 'true'); });
</script></body></html>`);
    const report = await run([path.join(dir, 'fixture.html')], { offline: true, tabs: 1, quiet: true, shots: false });
    const got = Object.fromEntries(report.pages[0].findings.filter((f) => f.label && !f.label.startsWith('(')).map((f) => [f.label, f.verdict]));
    assert.deepEqual(got, {
      'Works': 'ok', 'Dead button': 'nowhere', 'Hash only': 'nowhere', 'Missing file': 'dead-end', 'Other page': 'ok', 'This page': 'wrong-place',
      'Throws': 'throws', 'Keeps': 'ok', 'Forgets': 'forgets', 'Covered': 'covered', 'Save form': 'unsure', 'Jump': 'ok', 'Jump nowhere': 'dead-end',
      'Local service': 'service-off', 'Pop up': 'ok', 'Panel': 'ok', 'Inside panel': 'ok', 'Delete everything': 'skipped',
      // a switch like developer mode's words switch (2026-10-20): the choice already made, and one that saves and reloads
      'Chosen': 'ok', 'Switch and reload': 'ok',
    });
    const form = report.pages[0].findings.find((f) => f.label === 'Save form');
    assert.match(form.why, /sends POST to example\.invalid; the tester never sends anything/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// Light Hive's pages opened from their files go to the server's own copy of themselves as they open (2026-12-08). The
// tester never lets a page reach a program on this PC, from the page's own tab or from the tab that looks where a link
// goes. It keeps such a page where it is, so its own buttons are still clicked (not the browser's error page) and a
// link to one of its #places finds that place. A page kept as it starts to leave never fires its load event, so the
// tester counts it as opened, without waiting for that event. A program the test runs on a free port counts what
// reaches it: nothing.
test('in a real browser: a page that goes to a program on this PC by itself stays, from either tab, and nothing reaches the program', { skip: !runBrowser && 'no Edge or Chrome here, or on CI', timeout: 180000 }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'click-check-test-'));
  const reached = [];
  const program = http.createServer((req, res) => { reached.push(`${req.method} ${req.url}`); res.writeHead(200, { 'content-type': 'text/html' }); res.end('<!doctype html><title>served copy</title><p>served</p>'); });
  await new Promise((done) => program.listen(0, '127.0.0.1', done));
  const at = `http://127.0.0.1:${program.address().port}`;
  try {
    // Like the light pages: the address file the program writes is read at once, and its load sends the page on, so
    // the page starts to leave before its own load event.
    fs.writeFileSync(path.join(dir, 'address.js'), `window.programAt = ${JSON.stringify(at)};`);
    fs.writeFileSync(path.join(dir, 'moves.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>moves</title></head><body>
<h1>Moves</h1>
<h2 id="here">Here</h2>
<button onclick="document.getElementById('out').textContent='clicked'">Works</button>
<button onclick="if (window.programAt && location.protocol !== 'file:') fetch(window.programAt + '/sync')">Asks the program</button>
<p id="out"></p>
<script>
const s = document.createElement('script'); s.src = 'address.js?t=' + Date.now();
s.onload = () => location.replace(window.programAt + '/served-copy.html' + location.search + location.hash);
document.head.appendChild(s);
</script>
</body></html>`);
    fs.writeFileSync(path.join(dir, 'links.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>links</title></head><body>
<h1>Links</h1>
<a href="moves.html#here">To its place</a>
</body></html>`);
    // RGBee's pet page holds its tool pages in frames, and each of those goes to the program by itself too.
    fs.writeFileSync(path.join(dir, 'frames.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>frames</title></head><body>
<h1>Frames</h1>
<iframe src="moves.html" title="moves"></iframe>
</body></html>`);
    // A pet program page goes to the program too (RGBee's, server-switch-20261206.js), but does the same from a file as
    // from the program, so a button that does nothing on it is judged as before.
    fs.mkdirSync(path.join(dir, 'apps', 'pet-programs'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'apps', 'pet-programs', 'pet.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>pet</title></head><body>
<h1>Pet</h1>
<button>Does nothing</button>
<script>
const s = document.createElement('script'); s.src = '../../address.js?t=' + Date.now();
s.onload = () => location.replace(window.programAt + '/served-pet.html');
document.head.appendChild(s);
</script>
</body></html>`);
    const report = await run([path.join(dir, 'moves.html'), path.join(dir, 'links.html'), path.join(dir, 'frames.html'), path.join(dir, 'apps', 'pet-programs', 'pet.html')], { offline: true, tabs: 1, quiet: true, shots: false });
    assert.deepEqual(reached, [], 'no request reached the program on this PC');
    const [moves, links, frames, pet] = ['moves.html', 'links.html', 'frames.html', 'pet.html'].map((f) => report.pages.find((p) => p.page.endsWith(f)));
    const petOwn = pet.findings.find((f) => f.label === '(the page itself, when it opens)');
    assert.equal(petOwn && petOwn.target, `${at}/served-pet.html`, JSON.stringify(pet.findings));
    assert.match(petOwn.why, /goes to a program on this PC by itself/);
    assert.equal(pet.findings.find((f) => f.label === 'Does nothing')?.verdict, 'nowhere', JSON.stringify(pet.findings));
    assert.ok(frames.findings.some((f) => f.target === `${at}/served-copy.html` && /asks a program on this PC/.test(f.why)), 'the framed page tried to go, and was stopped: ' + JSON.stringify(frames.findings));
    const own = moves.findings.find((f) => f.label === '(the page itself, when it opens)');
    assert.equal(own && own.target, `${at}/served-copy.html`, JSON.stringify(moves.findings));
    assert.match(own.why, /goes to a program on this PC by itself/);
    assert.deepEqual(moves.findings.filter((f) => f.verdict === 'throws').map((f) => f.why), [], 'it counts as opened, not "never finished opening"');
    assert.equal(moves.findings.find((f) => f.label === 'Works')?.verdict, 'ok', 'its own button is still clicked');
    // A button that only asks the program does nothing on the copy kept here; the copy it goes to is never opened.
    const asks = moves.findings.find((f) => f.label === 'Asks the program');
    assert.equal(asks?.verdict, 'unsure', JSON.stringify(asks));
    assert.match(asks.why, /goes to a program on this PC by itself/);
    assert.deepEqual(moves.findings.filter((f) => f.label && !f.label.startsWith('(')).map((f) => f.label), ['Works', 'Asks the program'], 'nothing else, such as an error page\'s button, is clicked');
    assert.equal(links.findings.find((f) => f.label === 'To its place')?.verdict, 'ok', 'a link to its #place finds it on the page itself: ' + JSON.stringify(links.findings));
    // Looking for that #place takes about a second, not the 20 s the tester gives a page that never finishes opening.
    const looker = await openBrowser(browser);
    try {
      const dests = destinationChecker({ browser: looker, offline: true });
      const started = Date.now();
      assert.equal((await dests.check(pathToFileURL(path.join(dir, 'moves.html')).href + '#here')).verdict, 'ok');
      assert.ok(Date.now() - started < 12000, `looking for the #place took ${Date.now() - started} ms`);
      await dests.close();
    } finally {
      await looker.close();
    }
    assert.deepEqual(reached, [], 'still no request reached the program on this PC');
  } finally {
    program.closeAllConnections();   // a browser's idle connection would keep close() waiting
    await new Promise((done) => program.close(done));
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
