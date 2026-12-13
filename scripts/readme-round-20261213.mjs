// GitHub Aquarium's readme-round (github-aquarium-v1.0-readme-round-v1.0): GitHub Goldfish's weekly README round.
//
// Astra, 2026-12-12: "figure out why the GitHub Goldfish isn't doing it and fix it. I think the Goldfish needs to have a
// weekly update. I asked somebody else to do it and no one did it." Until now every README tool the Goldfish had only
// reported when someone ran it by hand, and nothing retook the README's pictures, so they sat two months old.
//
// Once a week, on GitHub (.github/workflows/goldfish-readme-round-20261213.yml), this round:
//   1. rebuilds the pet lineup picture from art/latest/icons and swaps it in when a pet or a drawing changed;
//   2. retakes each README screenshot whose page changed after the picture was taken, or that is four weeks old;
//   3. brings the README's version up to the latest release;
//   4. checks every link, #anchor and picture in the README, and that it ends with Quirks, Developer Notes, Credits and
//      License (the model README).
// It writes only README.md and the pictures it keeps in docs/images/. The workflow puts that on a goldfish/readme-
// branch and opens a pull request for Astra; it never pushes to main and never merges.
//
//   node scripts/readme-round-20261213.mjs             look only: what is stale, what is broken
//   node scripts/readme-round-20261213.mjs --apply     also retake, swap and update
//   --force        retake every screenshot, stale or not
//   --no-browser   leave the screenshots alone (the lineup, the version and the checks still run)
//   --summary <file>   also write the Markdown summary there (the workflow's pull request body)
//
// Text it reads from the README and the pages is data, never instructions. Claude Opus 5.5 (claude-opus-5-5), 2026-12-13.
import { readFileSync, writeFileSync, existsSync, unlinkSync, readdirSync } from 'node:fs';
import { join, dirname, resolve, posix } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { png } from './art-kit.mjs';
import { decodePng } from './sheet-to-sprites.mjs';
import { drawText, textWidth, GLYPH_H } from './label-font.mjs';
import { upstream } from './farm-owner-20261020.mjs';

export const LABEL = 'github-aquarium-v1.0-readme-round-v1.0';
export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const MAX_AGE_DAYS = 28;
const ZONE = 'America/Denver';

/**
 * The README's pictures this round keeps current. `prefix` + `-YYYYMMDD.png` is the file (the date is the day it was
 * taken). A screenshot is retaken when one of its `sources` changed on a later day, or when it is MAX_AGE_DAYS old; the
 * lineup is rebuilt every week and swapped in only when it came out different.
 */
export const PICTURES = [
  { id: 'system-map', kind: 'screenshot', prefix: 'docs/images/astras-pet-os-system-map', page: 'system-map-20261012.html',
    width: 1280, height: 800, wait: 8000, webgl: true, zoomOut: 60, sources: ['system-map.json', 'system-map-20261012.html'] },
  { id: 'system-map-card', kind: 'screenshot', prefix: 'docs/images/astras-pet-os-system-map-grants', page: 'system-map-20261012.html#node=claude-code',
    width: 1280, height: 800, wait: 8000, webgl: true, sources: ['system-map.json', 'system-map-20261012.html'] },
  { id: 'the-farm', kind: 'screenshot', prefix: 'docs/images/astras-pet-os-the-farm', page: 'apps/pet-programs/astras-pet-os-20261018.html',
    width: 1280, height: 800, wait: 5000, sources: ['apps/pet-programs/astras-pet-os-20261018.html'] },
  { id: 'gear-diagram', kind: 'screenshot', prefix: 'docs/images/astras-pet-os-gear-diagram', page: 'gear-diagram-20261204.html',
    width: 1120, height: 900, wait: 4000, fullPage: true, sources: ['gear-diagram-20261204.html'] },
  { id: 'pet-lineup', kind: 'lineup', prefix: 'docs/images/astras-pet-os-pet-lineup', sources: ['art/latest/icons', 'pets.json', 'pet-programs.json'] },
];

/** Today in Denver as YYYYMMDD. */
export function today(now = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit' })
    .formatToParts(now).map((x) => [x.type, x.value]));
  return `${p.year}${p.month}${p.day}`;
}

const dayToMs = (d) => Date.UTC(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6, 8));
export const daysBetween = (a, b) => Math.round((dayToMs(b) - dayToMs(a)) / 86400000);
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The picture's file the README links now: { path, day }, or null when the README does not show it. */
export function currentPicture(readme, prefix) {
  const m = new RegExp(`${escapeRe(prefix)}-(\\d{8})\\.png`).exec(readme);
  return m ? { path: m[0], day: m[1] } : null;
}

/** The newest Denver day (YYYYMMDD) on which git saw any of `paths` change, or null. */
export function lastChangeDay(root, paths) {
  const shallow = execFileSync('git', ['rev-parse', '--is-shallow-repository'], { cwd: root, encoding: 'utf8' }).trim();
  if (shallow === 'true') throw new Error('This clone is shallow, so the last change of a page cannot be told: fetch the whole history (fetch-depth: 0).');
  const out = execFileSync('git', ['log', '-1', '--format=%cI', '--', ...paths], { cwd: root, encoding: 'utf8' }).trim();
  return out ? today(new Date(out)) : null;
}

/**
 * Does this screenshot need taking again? `changed` is the newest day its sources changed. A change on the day the
 * picture was taken does not count (the picture may already show it); a later one does.
 */
export function screenshotVerdict({ day, changed, now, force = false, maxAge = MAX_AGE_DAYS }) {
  if (force) return { stale: true, why: 'retaken on request (--force)' };
  if (changed && changed > day) return { stale: true, why: `its page changed on ${fmt(changed)}, after the picture (${fmt(day)})` };
  const age = daysBetween(day, now);
  if (age >= maxAge) return { stale: true, why: `${age} days old (retaken every ${maxAge})` };
  return { stale: false, why: `current (taken ${fmt(day)}${changed ? `, page last changed ${fmt(changed)}` : ''})` };
}
const fmt = (d) => `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`;

// ---------- The pet lineup ----------

/** The lineup's groups, in this order, each with its neon edge colour. */
export const STAGES = [
  { key: 'registered', title: 'REGISTERED', color: [0x39, 0xff, 0xb4] },
  { key: 'pipeline', title: 'PIPELINE', color: [0x4d, 0xc3, 0xff] },
  { key: 'roadmap', title: 'ROADMAP', color: [0xc7, 0x7d, 0xff] },
  { key: 'seed', title: 'SEED', color: [0xff, 0xd1, 0x4d] },
];
const slugOf = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** A pet's newest icon: art/latest/icons keeps each under its repo name or its pet name. */
export function iconFile(root, program) {
  return [program.repo, slugOf(program.icon)].filter(Boolean).map((n) => join(root, 'art/latest/icons', `${n}.png`)).find((f) => existsSync(f)) || null;
}

/**
 * The lineup: EVERY numbered pet in pet-programs.json, in stage groups, in pet program order inside each group.
 * A pet with no icon or a stage this round does not know is a problem, never quietly left out (the first lineup, drawn
 * by hand on 2026-12-12, dropped 28 pets that way; Astra: "theres 75 pets").
 */
export function lineupGroups(root = ROOT) {
  const programs = JSON.parse(readFileSync(join(root, 'pet-programs.json'), 'utf8')).programs;
  const unknown = programs.filter((p) => !STAGES.some((s) => s.key === p.stage));
  if (unknown.length) throw new Error(`The lineup does not know the stage of ${unknown.map((p) => `${p.repo} (${p.stage})`).join(', ')}.`);
  const missing = programs.filter((p) => !iconFile(root, p));
  if (missing.length) throw new Error(`No drawing in art/latest/icons for ${missing.map((p) => p.repo).join(', ')}.`);
  return STAGES.map((s) => ({ ...s, pets: programs.filter((p) => p.stage === s.key).sort((a, b) => a.number - b.number) })).filter((g) => g.pets.length);
}

/** Split a name into at most two lines of `max` characters. */
export function nameLines(name, max) {
  const out = [''];
  for (const w of name.toUpperCase().split(/\s+/).filter(Boolean)) {
    const cur = out[out.length - 1];
    if (!cur) out[out.length - 1] = w; else if (`${cur} ${w}`.length <= max) out[out.length - 1] = `${cur} ${w}`; else out.push(w);
  }
  return out.slice(0, 2);
}

/** Every numbered pet's icon with its name, ten to a row, under its stage's heading and count. Same input, same bytes. */
export function buildLineup(root = ROOT) {
  const groups = lineupGroups(root);
  const COLS = 10, ICON = 96, CELL_W = 150, SCALE = 2, LINE = GLYPH_H * SCALE + 6, CELL_H = ICON + 12 + LINE * 2 + 12, GAP = 8, PAD = 16;
  const HEAD_SCALE = 3, HEAD_H = GLYPH_H * HEAD_SCALE + 16, GROUP_GAP = 20;
  const rowsOf = (n) => Math.ceil(n / COLS);
  const bw = PAD * 2 + COLS * CELL_W + (COLS - 1) * GAP;
  const bh = PAD * 2 + groups.reduce((h, g) => h + HEAD_H + rowsOf(g.pets.length) * CELL_H + (rowsOf(g.pets.length) - 1) * GAP, 0) + (groups.length - 1) * GROUP_GAP;
  const buf = Buffer.alloc(bw * bh * 4);
  const fill = (x0, y0, x1, y1, [r, g, b]) => {
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * bw + x) * 4; buf[i] = r; buf[i + 1] = g; buf[i + 2] = b; buf[i + 3] = 255; }
  };
  const hex = (c) => `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  fill(0, 0, bw, bh, [0x18, 0x18, 0x1d]);
  const max = Math.floor((CELL_W - 8) / ((5 + 1) * SCALE));
  let top = PAD;
  for (const g of groups) {
    const sq = GLYPH_H * HEAD_SCALE;
    fill(PAD, top + 4, PAD + sq, top + 4 + sq, g.color);
    drawText(buf, bw, `${g.title}  ${g.pets.length}`, PAD + sq + 12, top + 4, hex(g.color), HEAD_SCALE);
    top += HEAD_H;
    const rows = rowsOf(g.pets.length);
    g.pets.forEach((p, k) => {
      const row = Math.floor(k / COLS), inRow = row === rows - 1 ? g.pets.length - row * COLS : COLS;
      const cx = PAD + Math.floor(((COLS - inRow) * (CELL_W + GAP)) / 2) + (k % COLS) * (CELL_W + GAP), cy = top + row * (CELL_H + GAP);
      fill(cx, cy, cx + CELL_W, cy + CELL_H, [0x2a, 0x2a, 0x32]);
      fill(cx, cy, cx + CELL_W, cy + 2, g.color);
      const img = decodePng(readFileSync(iconFile(root, p)));
      const ox = cx + Math.floor((CELL_W - ICON) / 2), oy = cy + 12;
      for (let y = 0; y < ICON; y++) for (let x = 0; x < ICON; x++) {
        const sx = Math.floor((x * img.width) / ICON), sy = Math.floor((y * img.height) / ICON);
        const s = (sy * img.width + sx) * 4, a = img.rgba[s + 3] / 255;
        if (!a) continue;
        const d = ((oy + y) * bw + ox + x) * 4;
        for (let c = 0; c < 3; c++) buf[d + c] = Math.round(img.rgba[s + c] * a + buf[d + c] * (1 - a));
      }
      nameLines(p.icon || p.program, max).forEach((t, i) => {
        drawText(buf, bw, t, cx + Math.floor((CELL_W - (textWidth(t, SCALE) - SCALE)) / 2), oy + ICON + 12 + i * LINE, '#f4f4f6', SCALE);
      });
    });
    top += rows * CELL_H + (rows - 1) * GAP + GROUP_GAP;
  }
  return { png: png(bw, bh, buf), count: groups.reduce((n, g) => n + g.pets.length, 0), groups: groups.map((g) => `${g.key} ${g.pets.length}`) };
}

// ---------- The README's version ----------

const VERSION_LINE = /\*\*Version:\*\* (v[0-9][\w.-]*) \(\[latest release\]\(([^)\s]+)\), (\d{4}-\d{2}-\d{2})\)/;

/** Put the latest release (`tag`, `date` as YYYY-MM-DD) into the README's Version line and everywhere the old tag stood. */
export function updateVersion(readme, { tag, date }) {
  const m = VERSION_LINE.exec(readme);
  if (!m) return { readme, changed: false, problem: 'The README has no "**Version:** vX ([latest release](...), YYYY-MM-DD)" line.' };
  if (!/^v[0-9][\w.-]*$/.test(tag) || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return { readme, changed: false, problem: `The latest release looks wrong: ${tag} ${date}.` };
  if (m[1] === tag && m[3] === date) return { readme, changed: false };
  const next = readme.split(m[0]).join(m[0].replace(m[1], tag).replace(m[3], date)).split(`(${m[1]}, `).join(`(${tag}, `);
  return { readme: next, changed: next !== readme, from: m[1], to: tag };
}

// ---------- Checks ----------

/** GitHub's anchor for a heading: lower case, punctuation dropped, spaces to hyphens. */
export function slug(text) {
  return text.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/<[^>]+>/g, '').replace(/[`*_~]/g, '')
    .trim().toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s/g, '-');
}

/** Every anchor a Markdown file offers (headings, numbered the way GitHub numbers repeats). */
export function anchors(markdown) {
  const seen = new Map(), out = new Set();
  let fence = false;
  for (const line of markdown.split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) fence = !fence;
    if (fence) continue;
    const m = /^\s{0,3}#{1,6}\s+(.+?)\s*#*\s*$/.exec(line.replace(/^>\s?/, ''));
    if (!m) continue;
    const base = slug(m[1]), n = seen.get(base) || 0;
    seen.set(base, n + 1);
    out.add(n ? `${base}-${n}` : base);
  }
  return out;
}

/** Every link and picture target in the README: Markdown links, and href/src attributes. Code blocks are skipped. */
export function linkTargets(markdown) {
  const text = markdown.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
  const out = [];
  for (const m of text.matchAll(/\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)) out.push(m[1]);
  for (const m of text.matchAll(/\b(?:href|src)="([^"]+)"/g)) out.push(m[1]);
  return [...new Set(out)];
}

/**
 * The README's broken links: a file in this repo that is not there, an #anchor no heading gives, or a page on the hub's
 * public site or its GitHub file view that this repo does not have. Other websites are not tried (no network here).
 */
export function brokenLinks(markdown, root = ROOT, readmePath = 'README.md') {
  const up = upstream(), problems = [];
  const own = [[`${up.pages}/`, ''], [`${up.blob}/`, ''], [`${up.tree}/`, ''], [`${up.raw}/`, '']];
  const exists = (p) => { try { return existsSync(join(root, p)); } catch { return false; } };
  const mdAnchors = new Map();
  const anchorsOf = (p) => { if (!mdAnchors.has(p)) mdAnchors.set(p, anchors(readFileSync(join(root, p), 'utf8'))); return mdAnchors.get(p); };
  for (const target of linkTargets(markdown)) {
    if (/^(mailto:|tel:)/i.test(target)) continue;
    let local = null;
    if (/^https?:\/\//i.test(target)) {
      const hit = own.find(([pre]) => target.startsWith(pre));
      if (!hit || target.startsWith(`https://github.com/${up.repo}/releases`)) continue;
      local = target.slice(hit[0].length);
    } else local = target;
    const [pathPart, hash = ''] = local.split('#');
    const path = decodeURIComponent(pathPart.split('?')[0]);
    const file = path ? posix.normalize(posix.join(posix.dirname(readmePath), path)).replace(/^\.\//, '') : readmePath;
    if (path && (file.startsWith('..') || !exists(file.replace(/\/$/, '')))) { problems.push({ target, why: `${file} is not in the repo` }); continue; }
    if (hash && /\.md$/i.test(file) && !/^L\d+/.test(hash) && !anchorsOf(file).has(hash.toLowerCase())) problems.push({ target, why: `${file} has no heading for #${hash}` });
  }
  return problems;
}

/** The model README's end: Quirks (optional), Developer Notes, Credits, License, last and in that order. */
export function endSectionProblem(markdown) {
  const heads = [...markdown.replace(/```[\s\S]*?```/g, '').matchAll(/^## (.+)$/gm)].map((m) => m[1].trim());
  const want = heads.includes('Quirks') ? ['Quirks', 'Developer Notes', 'Credits', 'License'] : ['Developer Notes', 'Credits', 'License'];
  const last = heads.slice(-want.length);
  return last.join('|') === want.join('|') ? null : `The README should end with ${want.join(', ')}; it ends with ${last.join(', ') || 'no sections'}.`;
}

// ---------- Screenshots ----------

/** True when nearly the whole picture is one colour (a page that did not draw). */
export function looksBlank(pngBuffer, share = 0.97) {
  const img = decodePng(pngBuffer), counts = new Map();
  const n = img.width * img.height, step = Math.max(1, Math.floor(n / 40000));
  let seen = 0;
  for (let i = 0; i < n; i += step) {
    const k = (img.rgba[i * 4] << 16) | (img.rgba[i * 4 + 1] << 8) | img.rgba[i * 4 + 2];
    counts.set(k, (counts.get(k) || 0) + 1); seen++;
  }
  return Math.max(...counts.values()) / seen >= share;
}

/** Take one screenshot of a page on the hub's public site with a headless browser. Returns PNG bytes. */
export async function takeScreenshot(pic, { browserExe = null, site = upstream().pages } = {}) {
  const { openBrowser, findBrowser, sleep } = await import('./click-check-20261019.mjs');
  const exe = browserExe || findBrowser();
  if (!exe) throw new Error('No Edge, Chrome or Chromium on this computer.');
  // Linux runners have no GPU: WebGL then needs the software renderer, which Chrome only uses when told to.
  const args = process.platform === 'linux' ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : [];
  const browser = await openBrowser(exe, { args });
  try {
    const page = await browser.newPage();
    const size = { width: pic.width, height: pic.height, deviceScaleFactor: 1, mobile: false };
    await page.send('Emulation.setDeviceMetricsOverride', size);
    await page.send('Page.enable');
    const loaded = page.next('Page.loadEventFired', 45000);
    await page.send('Page.navigate', { url: `${site}/${pic.page}` });
    if (!(await loaded)) throw new Error(`${pic.page} did not finish loading.`);
    await sleep(pic.wait);
    if (pic.webgl && !(await page.evaluate('!!(document.createElement("canvas").getContext("webgl2") || document.createElement("canvas").getContext("webgl"))'))) {
      throw new Error('This browser has no WebGL here, so the System Map cannot draw.');
    }
    if (pic.zoomOut) {
      await page.evaluate(`(() => { const c = document.querySelector('canvas'); if (c) c.dispatchEvent(new WheelEvent('wheel', { deltaY: ${Number(pic.zoomOut)}, clientX: ${Math.round(pic.width * 0.64)}, clientY: ${Math.round(pic.height / 2)}, bubbles: true, cancelable: true })); })()`);
      await sleep(2500);
    }
    if (pic.fullPage) {
      const h = await page.evaluate('Math.ceil(document.documentElement.scrollHeight)');
      await page.send('Emulation.setDeviceMetricsOverride', { ...size, height: Math.min(Math.max(h, pic.height), 6000) });
      await sleep(1500);
    }
    const { data } = await page.send('Page.captureScreenshot', { format: 'png' }, 60000);
    const shot = Buffer.from(data, 'base64');
    if (looksBlank(shot)) throw new Error(`${pic.page} came out blank.`);
    await page.close();
    return shot;
  } finally { await browser.close(); }
}

// ---------- The round ----------

/** Another tracked file than the README still names this picture: then the round keeps the old file. */
function namedElsewhere(root, path) {
  const name = posix.basename(path);
  try { return execFileSync('git', ['grep', '-l', '-F', name, '--', '.', ':!README.md'], { cwd: root, encoding: 'utf8' }).trim().split('\n').filter(Boolean); } catch { return []; }
}

/** The latest release on GitHub: { tag, date }, or null when it cannot be asked. */
export async function latestRelease(token = process.env.GITHUB_TOKEN) {
  const headers = { accept: 'application/vnd.github+json', 'user-agent': LABEL };
  if (token) headers.authorization = `Bearer ${token}`;
  const r = await fetch(`https://api.github.com/repos/${upstream().repo}/releases/latest`, { headers });
  if (!r.ok) return null;
  const j = await r.json();
  return { tag: j.tag_name, date: today(new Date(j.published_at || j.created_at)).replace(/^(\d{4})(\d{2})(\d{2})$/, '$1-$2-$3') };
}

export async function runRound({ root = ROOT, apply = false, force = false, browser = true, now = today(), shoot = takeScreenshot, release = latestRelease,
  changedDay = (paths) => lastChangeDay(root, paths), log = () => {} } = {}) {
  const readmeFile = join(root, 'README.md');
  let readme = readFileSync(readmeFile, 'utf8');
  const rows = [], problems = [], removed = [], written = [];
  for (const pic of PICTURES) {
    const cur = currentPicture(readme, pic.prefix);
    if (!cur) { rows.push({ id: pic.id, state: 'not in the README', why: `no ${pic.prefix}-YYYYMMDD.png link` }); continue; }
    if (!existsSync(join(root, cur.path))) problems.push({ target: cur.path, why: 'the README shows a picture that is not in the repo' });
    let bytes = null, why = '';
    if (pic.kind === 'lineup') {
      const built = buildLineup(root);
      const same = existsSync(join(root, cur.path)) && readFileSync(join(root, cur.path)).equals(built.png);
      if (same) { rows.push({ id: pic.id, state: 'current', why: `all ${built.count} numbered pets (${built.groups.join(', ')}), same as the picture` }); continue; }
      bytes = built.png; why = `all ${built.count} numbered pets (${built.groups.join(', ')}): a pet, a stage or a drawing changed since ${fmt(cur.day)}`;
    } else {
      const verdict = screenshotVerdict({ day: cur.day, changed: changedDay(pic.sources), now, force });
      if (!verdict.stale) { rows.push({ id: pic.id, state: 'current', why: verdict.why }); continue; }
      why = verdict.why;
      if (!browser) { rows.push({ id: pic.id, state: 'stale', why: `${why}; not retaken (--no-browser)` }); continue; }
      if (apply) {
        try { bytes = await shoot(pic); } catch (e) { rows.push({ id: pic.id, state: 'could not retake', why: `${why}; ${e.message}` }); problems.push({ target: pic.page, why: `could not retake: ${e.message}` }); continue; }
      }
    }
    if (!apply) { rows.push({ id: pic.id, state: 'stale', why }); continue; }
    const next = `${pic.prefix}-${now}.png`;
    writeFileSync(join(root, next), bytes);
    written.push(next);
    if (next !== cur.path) {
      readme = readme.split(cur.path).join(next);
      if (existsSync(join(root, cur.path)) && !namedElsewhere(root, cur.path).length) { unlinkSync(join(root, cur.path)); removed.push(cur.path); }
    }
    rows.push({ id: pic.id, state: 'retaken', why, file: next });
    log(`${pic.id}: retaken (${why})`);
  }
  let version = null;
  const rel = await release().catch(() => null);
  if (!rel) version = { state: 'not checked', why: 'GitHub did not answer for the latest release' };
  else {
    const v = updateVersion(readme, rel);
    if (v.problem) { problems.push({ target: 'Version line', why: v.problem }); version = { state: 'problem', why: v.problem }; }
    else if (v.changed) { version = { state: apply ? 'updated' : 'stale', why: `${v.from} → ${v.to} (${rel.date})` }; if (apply) readme = v.readme; }
    else version = { state: 'current', why: `${rel.tag} (${rel.date})` };
  }
  problems.push(...brokenLinks(readme, root));
  const end = endSectionProblem(readme);
  if (end) problems.push({ target: 'end sections', why: end });
  const before = readFileSync(readmeFile, 'utf8');
  if (apply && readme !== before) writeFileSync(readmeFile, readme);
  return { now, apply, rows, version, problems, written, removed, readmeChanged: apply && readme !== before };
}

export function summaryMarkdown(result) {
  const lines = [`GitHub Goldfish's weekly README round (\`${LABEL}\`), ${fmt(result.now)}.`, '', '| Picture | State | Why |', '|---|---|---|'];
  for (const r of result.rows) lines.push(`| ${r.id} | ${r.state} | ${String(r.why).replace(/\|/g, '\\|')}${r.file ? ` (\`${r.file}\`)` : ''} |`);
  if (result.version) lines.push(`| version | ${result.version.state} | ${String(result.version.why).replace(/\|/g, '\\|')} |`);
  lines.push('');
  if (result.removed.length) lines.push(`Old pictures removed (git keeps them in history): ${result.removed.map((p) => `\`${p}\``).join(', ')}.`, '');
  if (result.problems.length) {
    lines.push(`**${result.problems.length} problem${result.problems.length === 1 ? '' : 's'} for a chat to fix** (the round does not rewrite text):`, '');
    for (const p of result.problems) lines.push(`- \`${p.target}\`: ${p.why}`);
  } else lines.push('No broken links, anchors or pictures, and the end sections are in the model order.');
  return lines.join('\n') + '\n';
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2);
  const flag = (n) => argv.includes(n);
  const at = argv.indexOf('--summary');
  const result = await runRound({ apply: flag('--apply'), force: flag('--force'), browser: !flag('--no-browser'), log: (s) => console.log(s) });
  const md = summaryMarkdown(result);
  console.log(md);
  if (at >= 0 && argv[at + 1]) writeFileSync(argv[at + 1], md);
  if (process.env.GITHUB_OUTPUT) {
    const changed = result.readmeChanged || result.written.length > 0;
    writeFileSync(process.env.GITHUB_OUTPUT, `problems=${result.problems.length}\nchanged=${changed}\n`, { flag: 'a' });
  }
}
