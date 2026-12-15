// The Farm's farm-remote-access-tool (`the-farm-v1.0-farm-remote-access-tool-v0.1.0`, card #682): the pet program pages
// and pet chat on Astra's own devices, over her tailnet.
//
// Astra, 2026-12-14, with a picture of a pet chat panel on her phone: "cant exactly use from my phone, how to fix? push
// system wide fix on Friendly Farmer?" Her answers the same day ("yes to all"): pet chat opens to her own devices over
// her tailnet, through The Farm's new tool, tailnet only; only the devices she names, her phone first, and a device
// added later waits for her yes, on a list kept on the PC, never on GitHub; from another device a seat does what it
// does at the PC (answers, changes files in the pet's own worktree) minus pushing: nothing reaches GitHub until she
// approves the push at the PC; the tool's name is farm-remote-access-tool.
//
// Why a tool was needed: the pet chat helper (scripts/pet-chat-helper-20261103.cs) answers on 127.0.0.1 only, with a
// code a page reads from the farm's data folder, so only a page opened on the PC can reach it. On the phone the page
// comes from GitHub Pages, which can reach neither.
//
// How it works (developer terms: a reverse proxy with an allowlist, behind Tailscale Serve, which makes it an
// identity-aware proxy):
//   1. It answers on 127.0.0.1 only, on PORT. One Tailscale Serve entry (tailnet only, never Funnel, on an HTTPS port
//      Funnel cannot use) brings it to Astra's tailnet. Serve adds who is asking: Tailscale-User-Login (removing any copy
//      the device sent), X-Forwarded-For (the device's tailnet address), X-Forwarded-Host and X-Forwarded-Proto.
//   2. Every request is refused unless: the device list (SETTINGS, in the farm's data folder on the PC) exists, is on and
//      names at least one device; Serve's headers are there and it is not a Funnel request; the site name is this PC's
//      own tailnet name on a port Funnel cannot use; Tailscale-User-Login is the owner's login; `tailscale whois` on the
//      device's address agrees on that login, the device is not tagged, and its Tailscale device id is on the list.
//      Requests that make the seat work also need a page of this same site (Sec-Fetch-Site and Origin), so another
//      site open on her phone cannot send them (CSRF), and a renamed site cannot either (DNS rebinding).
//   3. Read only, it serves the pet program pages and what they load: files git tracks in the farm copy it runs from,
//      in apps/ and art/ and the pages at the top, web files only. Nothing else: no scripts, tests, JSON or notes, no
//      file git ignores (the PC-only address files), and nothing from Astra's PetOS Data. The one exception is a small
//      script it writes itself for the chat (REMOTE_DATA): whether pet chat is on, never an address or a code.
//   4. Pet chat goes to this same site (/farm-remote-access/pet-chat/<hello|ask|stop|new>). The tool reads the helper's
//      address and code from its page data file at every request (both change when the helper restarts), adds the
//      code as the helper expects and forwards only the fields the helper uses. The code never goes back: not in a
//      reply, a header, an error or the log, and an answer that happens to contain it has it hidden. Push and quit are
//      refused from every device: pushing stays at the PC, in the helper's own Windows box.
//
// Files, on the PC only (never a repo):
//   Documents\Astra's PetOS Data\astras-pet-os\farm-remote-access\farm-remote-access-settings-20261214.json   the list
//   Documents\Astra's PetOS Data\astras-pet-os\farm-remote-access\farm-remote-access-tool-20261214.log        what it refused
//   Documents\Astra's PetOS Data\astras-pet-os\pet-chat\pet-chat-page-data.js   the helper's own file, read, never served
//
//   node scripts/farm-remote-access-tool-20261214.mjs                     answer here, printing what it does
//   node scripts/farm-remote-access-tool-20261214.mjs --background        answer here (Startup Star starts it at sign-in)
//   node scripts/farm-remote-access-tool-20261214.mjs --status            the list, the helper and the Serve entry to add
//   node scripts/farm-remote-access-tool-20261214.mjs --add-device <the device's Tailscale address> [--name "her phone"] [--yes]
//   node scripts/farm-remote-access-tool-20261214.mjs --remove-device <its Tailscale device id> [--yes]
// Adding a device is Astra's decision: without --yes it only says what it would add. It never changes Tailscale: the
// Serve entry is added by hand, with her yes (--status prints it).
//
// Known limit: a program running on the PC can reach 127.0.0.1 directly and copy Serve's headers. Programs running as
// Astra can already read the helper's code, so that gives them nothing new; another Windows account on the PC could
// use it (the farm is one person's, on a one-account PC). See changes/farm-remote-access-tool-20261214.md.
// Node's built-in modules only (AGENTS.md). Claude Opus 5.5 (claude-opus-5-5), 2026-12-14.
import http from 'node:http';
import { execFile } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, realpathSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { isIP } from 'node:net';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const TOOL = 'farm-remote-access-tool';
export const LABEL = 'the-farm-v1.0-farm-remote-access-tool-v0.1.0';
/** Where it answers, on 127.0.0.1 only. Picked free beside The Farm's other helpers (the Flash Audit helper's is one
 *  lower), and never written as an address: Serve points at it by number. */
export const PORT = 38779;
export const HOST = '127.0.0.1';
/** The HTTPS port suggested for the Serve entry. Funnel can only use 443, 8443 and 10000, so a Serve entry here can
 *  never go public by mistake; requests that arrive on Funnel's ports are refused. */
export const SERVE_PORT = 8446;
export const FUNNEL_PORTS = new Set([443, 8443, 10000]);
export const SETTINGS_SCHEMA = 'astras-pet-os-farm-remote-access-settings-v1';
export const SETTINGS_FILE = 'farm-remote-access-settings-20261214.json';
export const LOG_FILE = 'farm-remote-access-tool-20261214.log';
export const HELPER_SCHEMA = 'astras-pet-os-pet-chat-v1';
export const REMOTE_SCHEMA = 'astras-pet-os-pet-chat-remote-v1';
/** The tool's own paths on the site, beside the pages. */
export const BASE = '/farm-remote-access/';
export const REMOTE_DATA = BASE + 'pet-chat-remote-data.js';
export const CHAT = BASE + 'pet-chat/';
/** What another device may ask the helper; push and quit stay at the PC (Astra's answer 3). */
export const FORWARDED = new Set(['hello', 'ask', 'stop', 'new']);
export const AT_THE_PC = new Set(['push', 'quit']);
/** The helper takes at most 64 KiB (scripts/pet-chat-helper-20261103.cs); so does this tool. */
export const MAX_BODY = 65536;
export const FARM_PAGE = '/apps/pet-programs/astras-pet-os-20261018.html';
/** Web files only, by extension. */
export const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2',
};
const SERVED = /^(?:(?:apps|art)\/[A-Za-z0-9._\/-]+|[a-z0-9][a-z0-9-]*\.html)$/;
const DATA_FOLDER_NAME = "astra's petos data";
export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// Two folders above the farm, where the farm's helpers keep their files (as the pages find the pet chat helper's).
export const DATA = resolve(ROOT, '..', '..', "Astra's PetOS Data", 'astras-pet-os');
export function places(data = DATA) {
  return { settings: join(data, 'farm-remote-access', SETTINGS_FILE), log: join(data, 'farm-remote-access', LOG_FILE), helper: join(data, 'pet-chat', 'pet-chat-page-data.js') };
}

// Every reply: never stored, never sniffed, never framed by another site or loaded by one, no address sent on.
const HEADERS = {
  'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer',
  'Cross-Origin-Resource-Policy': 'same-origin', 'X-Frame-Options': 'SAMEORIGIN',
};
const SAY = {
  none: 'The Farm\'s remote access has no device list yet, so it lets no device in. Astra adds a device at the PC, with her yes: node scripts/farm-remote-access-tool-20261214.mjs --add-device <the device\'s Tailscale address>.',
  off: 'The Farm\'s remote access is switched off on the PC (its device list says "on": false), so it lets no device in.',
  refused: 'This device is not on The Farm\'s remote access list. Pet program pages and pet chat open here only on the devices Astra names, through her tailnet; a new device waits for her yes at the PC.',
  page: 'Only a pet program page of this same site may ask that.',
  push: 'Pushing stays at the PC: press Push in the pet chat on your PC, and say yes in the box there. From this device the seat answers and changes files only on its own branch.',
  helper: 'The pet chat helper is not running on the PC. Startup Star starts it when Astra signs in there.',
  lost: 'The pet chat helper on the PC did not answer.',
  restarted: 'The pet chat helper on the PC has just restarted. Send it again.',
  busy: 'Too many requests at once. Wait a minute and try again.',
  big: 'That message is too long for the pet chat.',
  bad: 'That is not a pet chat request.',
};

// ---- the device list (Astra's, on the PC only) ----
/** The list, checked. Never throws; `why` is none, off, broken or empty when it lets nobody in. */
export function readSettings(file) {
  let text;
  try { text = readFileSync(file, 'utf8'); } catch { return { ok: false, why: 'none' }; }
  let s;
  try { s = JSON.parse(text.replace(/^\uFEFF/, '')); } catch { return { ok: false, why: 'broken' }; }
  if (!s || typeof s !== 'object' || s.schema !== SETTINGS_SCHEMA) return { ok: false, why: 'broken' };
  if (s.on !== true) return { ok: false, why: 'off' };
  if (typeof s.owner_login !== 'string' || !/^[^\s\x00-\x1f\x7f]{3,254}$/.test(s.owner_login)) return { ok: false, why: 'broken' };
  const devices = new Map();
  for (const d of Array.isArray(s.devices) ? s.devices : []) {
    if (d && typeof d.stable_id === 'string' && /^[A-Za-z0-9]{4,64}$/.test(d.stable_id)) devices.set(d.stable_id, typeof d.name === 'string' ? d.name.slice(0, 80) : 'a device');
  }
  if (!devices.size) return { ok: false, why: 'empty' };
  return { ok: true, owner: s.owner_login, devices };
}

// ---- the pet chat helper's address and code, read again at every request ----
/** The helper's page data file (`window.petChatHelper = {...};`), checked like the page's link checks it. The code is
 *  only ever used to forward a request; no error says anything about it. */
export function readHelper(file) {
  let text;
  try { if (statSync(file).size > 262144) return { ok: false }; text = readFileSync(file, 'utf8'); } catch { return { ok: false }; }
  const a = text.indexOf('{'), b = text.lastIndexOf('}');
  if (a < 0 || b <= a) return { ok: false };
  let d;
  try { d = JSON.parse(text.slice(a, b + 1)); } catch { return { ok: false }; }
  if (!d || d.schema !== HELPER_SCHEMA || d.on !== true) return { ok: false };
  const m = /^http:\/\/127\.0\.0\.1:(\d{1,5})\/$/.exec(typeof d.url === 'string' ? d.url : '');
  const port = m ? Number(m[1]) : 0;
  if (!port || port > 65535 || typeof d.code !== 'string' || !/^[0-9A-Fa-f]{16,128}$/.test(d.code)) return { ok: false };
  return { ok: true, port, code: d.code };
}

// ---- Tailscale, read only: who is asking, and this PC's own tailnet name ----
const TAILSCALE = process.platform === 'win32' && process.env.ProgramFiles ? join(process.env.ProgramFiles, 'Tailscale', 'tailscale.exe') : 'tailscale';
function run(file, args) {
  return new Promise((done, fail) => execFile(file, args, { timeout: 8000, windowsHide: true, maxBuffer: 4 << 20 }, (e, out) => (e ? fail(e) : done(out))));
}
/** The two read-only questions it asks Tailscale. The test gives its own. */
export function tailscaleCli(bin = TAILSCALE) {
  return {
    async whois(ip) {
      const j = JSON.parse(await run(bin, ['whois', '--json', ip]));
      return { login: j && j.UserProfile ? j.UserProfile.LoginName : null, id: j && j.Node ? j.Node.StableID : null,
        tags: j && j.Node && Array.isArray(j.Node.Tags) ? j.Node.Tags : [], addresses: j && j.Node && Array.isArray(j.Node.Addresses) ? j.Node.Addresses : [] };
    },
    async selfName() {
      const j = JSON.parse(await run(bin, ['status', '--json', '--peers=false']));
      return String((j && j.Self && j.Self.DNSName) || '').replace(/\.$/, '').toLowerCase();
    },
  };
}
/** A tailnet address: Tailscale's IPv4 range (the shared address space of RFC 6598: first number 100, second 64 to
 *  127), or its own IPv6 range (the /48 below). */
export function tailnetAddress(ip) {
  if (typeof ip !== 'string') return false;
  if (isIP(ip) === 4) { const [a, b] = ip.split('.').map(Number); return a === 100 && b >= 64 && b <= 127; }
  return isIP(ip) === 6 && /^fd7a:115c:a1e0:/i.test(ip);
}

// ---- what may be served ----
/** The repo path a request names, or null for anything odd: no backslash, colon, NUL, percent sign, empty, dot or
 *  dot-dot part, and no part ending in a dot or space (Windows drops those). Exact case: git's list decides. */
export function requestPath(pathname) {
  let p;
  try { p = decodeURIComponent(pathname); } catch { return null; }
  if (!p.startsWith('/') || p.length > 400 || /[\\:\x00-\x1f%]/.test(p)) return null;
  const rel = p.slice(1);
  if (!rel) return '';
  const parts = rel.split('/');
  if (parts.some((x) => !x || x === '.' || x === '..' || /[. ]$/.test(x))) return null;
  return rel;
}
/** Whether a repo path may be served: git tracks it, it is a web file, and it is in apps/, art/ or a page at the top. */
export function servable(rel, tracked) {
  return typeof rel === 'string' && SERVED.test(rel) && Object.hasOwn(TYPES, extname(rel).toLowerCase()) && tracked.has(rel) && !/-local-(services|tools)-/.test(rel);
}
function gitTracked(root) {
  return run('git', ['-C', root, 'ls-files', '-z']).then((out) => new Set(out.split('\0').filter(Boolean)));
}

// ---- answers that carry nothing of the helper's ----
/** Hides the helper's code in a stream of bytes, even split across chunks. */
export function hider(secret, mark = '[code hidden]') {
  const needle = String(secret).toLowerCase(), keep = needle.length - 1;
  let carry = '';
  const lower = (t) => t.replace(/[A-Z]+/g, (x) => x.toLowerCase());
  function scan(text, last) {
    const low = lower(text);
    let out = '', i = 0, j;
    while ((j = low.indexOf(needle, i)) >= 0) { out += text.slice(i, j) + mark; i = j + needle.length; }
    const rest = text.slice(i);
    if (last) return out + rest;
    const cut = Math.max(0, rest.length - keep);
    carry = rest.slice(cut);
    return out + rest.slice(0, cut);
  }
  return {
    push(chunk) { const t = carry + Buffer.from(chunk).toString('latin1'); carry = ''; return Buffer.from(scan(t, false), 'latin1'); },
    end() { const t = carry; carry = ''; return Buffer.from(scan(t, true), 'latin1'); },
  };
}
/** The fields the helper uses, from what the page sent: the pet, the seat, the message. Anything else is dropped,
 *  a `code` above all. Null when it is not a pet chat request. */
export function chatFields(route, sent) {
  if (!sent || typeof sent !== 'object' || Array.isArray(sent)) return null;
  if (typeof sent.pet !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/.test(sent.pet)) return null;
  const out = { pet: sent.pet };
  if (sent.agent !== undefined) {
    if (typeof sent.agent !== 'string' || !/^[a-z0-9][a-z0-9-]{0,39}$/.test(sent.agent)) return null;
    out.agent = sent.agent;
  }
  if (route === 'ask') {
    if (!out.agent || typeof sent.text !== 'string' || !sent.text.trim()) return null;
    out.text = sent.text;
  }
  return out;
}

/** The tool's server. Everything it reads from outside comes in here, so the test gives stand-ins. */
export function createTool({ root = ROOT, data = DATA, tailscale = tailscaleCli(), tracked = null, log = () => {}, now = () => Date.now() } = {}) {
  const files = places(data);
  const rootReal = realpathSync(root);
  // git's list of the farm's files, refreshed every two minutes; without it nothing is served.
  let known = tracked instanceof Set ? tracked : new Set(), knownAt = tracked instanceof Set ? Infinity : 0, knowing = null;
  function trackedFiles() {
    if (now() - knownAt > 120000 && !knowing) {
      knowing = gitTracked(root).then((s) => { known = s; knownAt = now(); }, () => { knownAt = now() - 60000; }).finally(() => { knowing = null; });
    }
    return knownAt === 0 && knowing ? knowing.then(() => known) : Promise.resolve(known);
  }
  // Tailscale's answers, briefly remembered: whois for a minute, this PC's name for ten.
  const whoisSeen = new Map();
  let self = { name: null, at: 0 };
  async function selfName(force) {
    if (!self.name || force || now() - self.at > 600000) {
      try { self = { name: await tailscale.selfName(), at: now() }; } catch { self = { name: null, at: now() }; }
    }
    return self.name;
  }
  async function whois(ip) {
    const seen = whoisSeen.get(ip);
    if (seen && now() - seen.at < 60000) return seen.who;
    let who = null;
    try { who = await tailscale.whois(ip); } catch { who = null; }
    if (whoisSeen.size > 256) whoisSeen.clear();
    whoisSeen.set(ip, { who, at: now() });
    return who;
  }
  // What it refused, once a minute per reason, never with an address, a login or a code.
  const told = new Map();
  function note(why) {
    const at = told.get(why) || 0;
    if (now() - at >= 60000) { told.set(why, now()); log(`refused: ${why}`); }
  }
  // At most 60 pet chat requests and 3000 requests a minute.
  let windowAt = 0, chats = 0, all = 0;
  function tooMany(isChat) {
    if (now() - windowAt >= 60000) { windowAt = now(); chats = 0; all = 0; }
    all++; if (isChat) chats++;
    return all > 3000 || (isChat && chats > 60);
  }

  // ---- who may come in ----
  async function admit(req) {
    const s = readSettings(files.settings);
    if (!s.ok) return { ok: false, why: `list ${s.why}`, say: s.why === 'off' ? SAY.off : s.why === 'none' || s.why === 'empty' ? SAY.none : SAY.refused };
    const h = req.headers, host = String(h.host || '').toLowerCase();
    const xff = h['x-forwarded-for'], login = h['tailscale-user-login'];
    if (typeof xff !== 'string' || typeof login !== 'string' || typeof h['x-forwarded-host'] !== 'string' || h['x-forwarded-proto'] !== 'https') return { ok: false, why: 'not through Tailscale Serve' };
    if (h['tailscale-funnel-request'] !== undefined) return { ok: false, why: 'a Funnel request' };
    const m = /^([a-z0-9-]+(?:\.[a-z0-9-]+)+):(\d{1,5})$/.exec(host);
    if (!m || FUNNEL_PORTS.has(Number(m[2])) || String(h['x-forwarded-host']).toLowerCase() !== host) return { ok: false, why: 'another site name or port' };
    let name = await selfName(false);
    if (name && name !== m[1] && now() - self.at > 60000) name = await selfName(true);
    if (!name) return { ok: false, why: 'Tailscale did not say this PC\'s name' };
    if (name !== m[1]) return { ok: false, why: 'another site name' };
    const ip = xff.trim();
    if (!tailnetAddress(ip)) return { ok: false, why: 'not a tailnet address' };
    if (login !== s.owner) return { ok: false, why: 'another Tailscale login' };
    const who = await whois(ip);
    if (!who) return { ok: false, why: 'Tailscale could not say who it is' };
    if (who.login !== s.owner) return { ok: false, why: 'the login and Tailscale disagree' };
    if (who.tags.length) return { ok: false, why: 'a tagged device' };
    if (!who.addresses.some((a) => String(a).split('/')[0].toLowerCase() === ip.toLowerCase())) return { ok: false, why: 'the address and Tailscale disagree' };
    if (typeof who.id !== 'string' || !s.devices.has(who.id)) return { ok: false, why: 'a device not on the list' };
    return { ok: true, origin: `https://${host}` };
  }

  // ---- replies ----
  function send(res, status, type, body, extra = {}) {
    if (res.headersSent) { res.destroy(); return; }
    const buf = Buffer.isBuffer(body) ? body : Buffer.from(String(body));
    res.writeHead(status, { ...HEADERS, 'Content-Type': type, 'Content-Length': buf.length, ...extra });
    res.end(res.req && res.req.method === 'HEAD' ? undefined : buf);
  }
  const json = (res, status, o) => send(res, status, 'application/json; charset=utf-8', JSON.stringify(o));
  function refuse(req, res, status, said) {
    const page = String(req.headers['sec-fetch-dest'] || '') === 'document' || /text\/html/.test(String(req.headers.accept || ''));
    if (!page) return json(res, status, { ok: false, said });
    const html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<title>The Farm\'s remote access</title></head><body style="font:16px/1.5 system-ui,sans-serif;margin:16px;max-width:40em">' +
      '<h1 style="font-size:1.2em">The Farm\'s remote access</h1><p>' + said.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]) + '</p></body></html>';
    return send(res, status, 'text/html; charset=utf-8', html);
  }
  // The chat's own script for pages on this site: on or off, never where the helper listens or its code.
  function remoteData(res) {
    const on = readHelper(files.helper).ok;
    const d = { schema: REMOTE_SCHEMA, tool: LABEL, on, why: on ? null : SAY.helper, time: new Date(now()).toISOString(),
      about: 'Written by The Farm\'s farm-remote-access-tool for pet program pages on this site. The pet chat helper\'s address and code stay on the PC.' };
    send(res, 200, 'text/javascript; charset=utf-8', `window.petChatRemote = ${JSON.stringify(d).replace(/</g, '\\u003c')};\n`);
  }
  // At most MAX_BODY bytes are kept; the rest of a longer body is read and dropped, then refused.
  function readBody(req) {
    return new Promise((done) => {
      const chunks = []; let size = 0;
      req.on('data', (c) => { size += c.length; if (size <= MAX_BODY) chunks.push(c); });
      req.on('end', () => done(size > MAX_BODY ? { over: true } : { text: Buffer.concat(chunks).toString('utf8') }));
      req.on('error', () => done({ over: true }));
    });
  }
  async function chat(req, res, route, origin) {
    if (req.method !== 'POST') return json(res, 405, { ok: false, said: SAY.bad });
    if (req.headers['sec-fetch-site'] !== 'same-origin' || req.headers.origin !== origin) { note('a chat request from another site'); return json(res, 403, { ok: false, said: SAY.page }); }
    if (AT_THE_PC.has(route)) { note(`${route} from another device`); return json(res, 403, { ok: false, said: SAY.push }); }
    if (!FORWARDED.has(route) || !/^text\/plain(;|$)/i.test(String(req.headers['content-type'] || ''))) return json(res, 400, { ok: false, said: SAY.bad });
    const got = await readBody(req);
    if (got.over) return json(res, 413, { ok: false, said: SAY.big });
    let sent = null;
    try { sent = JSON.parse(got.text); } catch { sent = null; }
    const fields = chatFields(route, sent);
    if (!fields) return json(res, 400, { ok: false, said: SAY.bad });
    const helper = readHelper(files.helper);
    if (!helper.ok) return json(res, 503, { ok: false, said: SAY.helper });
    const body = Buffer.from(JSON.stringify({ code: helper.code, ...fields }), 'utf8');
    if (body.length > MAX_BODY) return json(res, 413, { ok: false, said: SAY.big });
    log(`pet chat: ${route}`);
    await new Promise((done) => {
      const up = http.request({ host: HOST, port: helper.port, path: '/' + route, method: 'POST', agent: false,
        headers: { 'Content-Type': 'text/plain', 'Content-Length': body.length, Connection: 'close' } });
      up.setTimeout(30 * 60000, () => up.destroy(new Error('timeout')));
      up.on('response', (r) => {
        if (r.statusCode === 401) { r.resume(); json(res, 503, { ok: false, said: SAY.restarted }); return done(); }
        const stream = /ndjson/i.test(String(r.headers['content-type'] || ''));
        const status = r.statusCode >= 200 && r.statusCode < 600 ? r.statusCode : 502;
        res.writeHead(status, { ...HEADERS, 'Content-Type': stream ? 'application/x-ndjson; charset=utf-8' : 'application/json; charset=utf-8' });
        const hide = hider(helper.code);
        r.on('data', (c) => { const out = hide.push(c); if (out.length) res.write(out); });
        r.on('end', () => { res.end(hide.end()); done(); });
        r.on('error', () => { res.destroy(); done(); });
      });
      up.on('error', () => { if (!res.headersSent) json(res, 502, { ok: false, said: SAY.lost }); else res.destroy(); done(); });
      // The page went away (her phone locked, the tab closed): the helper sees the same as when a tab on the PC closes.
      res.on('close', () => { if (!res.writableFinished) up.destroy(); });
      up.end(body);
    });
  }
  async function file(req, res, rel) {
    if (req.method !== 'GET' && req.method !== 'HEAD') return json(res, 405, { ok: false, said: 'Read only.' });
    const list = await trackedFiles();
    if (!servable(rel, list)) return json(res, 404, { ok: false, said: 'Not here.' });
    let buf;
    try {
      const real = realpathSync(join(root, ...rel.split('/')));
      if (!real.startsWith(rootReal + sep)) return json(res, 404, { ok: false, said: 'Not here.' });
      if (statSync(real).size > 25 << 20) return json(res, 404, { ok: false, said: 'Not here.' });
      buf = readFileSync(real);
    } catch { return json(res, 404, { ok: false, said: 'Not here.' }); }
    send(res, 200, TYPES[extname(rel).toLowerCase()], buf);
  }

  const server = http.createServer(async (req, res) => {
    try {
      let url;
      try { url = new URL(req.url, 'http://farm-remote-access.invalid'); } catch { return json(res, 400, { ok: false, said: SAY.bad }); }
      const isChat = url.pathname.startsWith(CHAT);
      if (tooMany(isChat)) return json(res, 429, { ok: false, said: SAY.busy });
      const gate = await admit(req);
      if (!gate.ok) { note(gate.why); return refuse(req, res, 403, gate.say || SAY.refused); }
      if (req.method === 'OPTIONS') return json(res, 405, { ok: false, said: SAY.bad });
      if (isChat) return await chat(req, res, url.pathname.slice(CHAT.length), gate.origin);
      if (url.pathname === REMOTE_DATA) {
        if (req.headers['sec-fetch-site'] !== 'same-origin') { note('the chat script asked for by another site'); return json(res, 403, { ok: false, said: SAY.page }); }
        return remoteData(res);
      }
      if (url.pathname.startsWith(BASE)) return json(res, 404, { ok: false, said: 'Not here.' });
      const rel = requestPath(url.pathname);
      if (rel === null) { note('an odd path'); return json(res, 404, { ok: false, said: 'Not here.' }); }
      // Astra's PetOS Data stays on the PC: the pages find their private lists there only when opened on the PC.
      if (rel.toLowerCase().startsWith(DATA_FOLDER_NAME + '/') || rel.toLowerCase() === DATA_FOLDER_NAME) { note('the data folder'); return json(res, 404, { ok: false, said: 'Not here.' }); }
      if (rel === '') { res.writeHead(302, { ...HEADERS, Location: FARM_PAGE, 'Content-Length': 0 }); return res.end(); }
      return await file(req, res, rel);
    } catch {
      if (!res.headersSent) json(res, 500, { ok: false, said: 'Something went wrong on the PC.' }); else res.destroy();
    }
  });
  server.headersTimeout = 15000;
  server.requestTimeout = 120000;
  server.maxHeadersCount = 64;
  return { server, admit, files };
}

/** It only ever answers on 127.0.0.1: Tailscale Serve is the way in. */
export function listenTool(server, port = PORT) {
  return new Promise((done, fail) => { server.once('error', fail); server.listen(port, HOST, () => { server.off('error', fail); done(server.address()); }); });
}

/** The Serve entry Astra adds by hand, with her yes: tailnet only, never Funnel. */
export function serveCommand(port = PORT, https = SERVE_PORT) {
  return `tailscale serve --bg --https=${https} ${port}`;
}

/** Adds a device to the list (Astra's decision): without yes it only says what it would add. Never prints a login or
 *  an address. Returns the lines to print. */
export async function addDevice({ ip, name = 'a device', yes = false, file, tailscale = tailscaleCli(), today = new Date().toISOString().slice(0, 10) }) {
  if (!tailnetAddress(ip)) return { ok: false, lines: ['That is not a Tailscale address. `tailscale status` lists each device with its Tailscale address.'] };
  let who = null;
  try { who = await tailscale.whois(ip); } catch { who = null; }
  if (!who || typeof who.id !== 'string' || !/^[A-Za-z0-9]{4,64}$/.test(who.id) || typeof who.login !== 'string') return { ok: false, lines: ['Tailscale does not know a device at that address.'] };
  if (who.tags.length) return { ok: false, lines: ['That device is tagged: Tailscale Serve says no one is signed in on it, so the tool would refuse it anyway.'] };
  let s = null;
  if (existsSync(file)) {
    try { s = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, '')); } catch { return { ok: false, lines: ['The device list is not readable JSON; fix or move it first.'] }; }
    if (!s || s.schema !== SETTINGS_SCHEMA || !Array.isArray(s.devices)) return { ok: false, lines: ['The device list is not one of this tool\'s; fix or move it first.'] };
    if (s.owner_login !== who.login) return { ok: false, lines: ['That device is signed in to another Tailscale account than the list\'s owner.'] };
    if (s.devices.some((d) => d && d.stable_id === who.id)) return { ok: true, lines: [`Already on the list (Tailscale device id ${who.id}).`] };
  }
  const label = String(name).slice(0, 80);
  const lines = [`${yes ? 'Added' : 'Would add'} "${label}" (Tailscale device id ${who.id}) to ${s ? 'the list' : 'a new list, owned by the Tailscale login signed in on it (not shown)'}.`];
  if (!yes) return { ok: true, lines: [...lines, 'Nothing is written without --yes, which needs Astra\'s yes.'] };
  const next = s || { schema: SETTINGS_SCHEMA, about: 'The devices Astra lets reach pet program pages and pet chat through The Farm\'s farm-remote-access-tool (card #682). On this PC only, never in a repo.', on: true, owner_login: who.login, devices: [] };
  next.devices.push({ stable_id: who.id, name: label, added: today });
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file + '.new', JSON.stringify(next, null, 2) + '\n');
  renameSync(file + '.new', file);
  return { ok: true, lines };
}

/** Takes a device off the list, by its Tailscale device id. */
export function removeDevice({ id, yes = false, file }) {
  let s;
  try { s = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, '')); } catch { return { ok: false, lines: ['There is no readable device list.'] }; }
  const before = Array.isArray(s.devices) ? s.devices.length : 0;
  const kept = (s.devices || []).filter((d) => !(d && d.stable_id === id));
  if (kept.length === before) return { ok: false, lines: ['No device with that Tailscale device id is on the list.'] };
  if (!yes) return { ok: true, lines: [`Would take the device ${id} off the list. Nothing is written without --yes.`] };
  s.devices = kept;
  writeFileSync(file + '.new', JSON.stringify(s, null, 2) + '\n');
  renameSync(file + '.new', file);
  return { ok: true, lines: [`Took the device ${id} off the list${kept.length ? '' : ': the list is empty, so no device gets in'}.`] };
}

function answers(port) {
  return new Promise((done) => {
    const r = http.request({ host: HOST, port, path: '/', method: 'HEAD', timeout: 2000 }, (x) => { x.resume(); done(true); });
    r.on('error', () => done(false)); r.on('timeout', () => { r.destroy(); done(false); }); r.end();
  });
}

// Started by Startup Star (--background) or by hand. Compare real paths: the farm folder may be reached through a link.
const self = fileURLToPath(import.meta.url);
const isMain = (() => { try { return !!process.argv[1] && realpathSync(process.argv[1]) === realpathSync(self); } catch { return false; } })();
if (isMain) {
  const args = process.argv.slice(2), files = places();
  const value = (flag) => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : undefined; };
  const print = (lines) => process.stdout.write(lines.join('\n') + '\n');
  if (args.includes('--add-device')) {
    const r = await addDevice({ ip: value('--add-device'), name: value('--name') || 'a device', yes: args.includes('--yes'), file: files.settings });
    print(r.lines); process.exitCode = r.ok ? 0 : 1;
  } else if (args.includes('--remove-device')) {
    const r = removeDevice({ id: value('--remove-device'), yes: args.includes('--yes'), file: files.settings });
    print(r.lines); process.exitCode = r.ok ? 0 : 1;
  } else if (args.includes('--status')) {
    const s = readSettings(files.settings);
    print([
      `${LABEL}: ${await answers(PORT) ? 'answering' : 'not running'} on this PC (port ${PORT}, 127.0.0.1 only).`,
      `Device list: ${s.ok ? `${s.devices.size} device${s.devices.size === 1 ? '' : 's'} (${[...s.devices.values()].join(', ')})` : { none: 'none yet', off: 'switched off', broken: 'not readable', empty: 'empty' }[s.why]}.`,
      `Pet chat helper: ${readHelper(files.helper).ok ? 'on' : 'not running'}.`,
      `The Serve entry to add by hand, with Astra's yes (tailnet only, never Funnel): ${serveCommand()}`,
      'Check it with `tailscale serve status`; take it away with `tailscale serve --https=' + SERVE_PORT + ' off`.',
    ]);
  } else {
    const background = args.includes('--background');
    const log = (line) => {
      const text = `${new Date().toISOString()} ${line}\n`;
      try {
        mkdirSync(dirname(files.log), { recursive: true });
        try { if (statSync(files.log).size > 1 << 20) renameSync(files.log, files.log + '.old'); } catch { /* no log yet */ }
        appendFileSync(files.log, text);
      } catch { /* the tool still answers */ }
      if (!background) process.stdout.write(text);
    };
    const { server } = createTool({ log });
    try {
      await listenTool(server, PORT);
      log(`answering on 127.0.0.1, port ${PORT}, for the Tailscale Serve entry (${serveCommand()})`);
    } catch (e) {
      log(e && e.code === 'EADDRINUSE' ? `already running (port ${PORT})` : `could not start: ${e && e.message}`);
      process.exit(e && e.code === 'EADDRINUSE' ? 0 : 1);
    }
  }
}
