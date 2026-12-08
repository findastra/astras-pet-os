// Raise the version (Astra, 2026-12-08, #623 part B and #629: "versions are not being counted"). When a pull request
// changes a pet program's files in this repo, that pet program's version must go up:
//   - The Farm's own files (the hub's scripts, pages, installer, connector, Linux package) raise package.json's version.
//   - A pet's own pages and tools kept here, named after its repo (apps/rgbee-spotify-sync-20261127.html is RGBee's),
//     raise that pet's version in pets.json.
// Small fix: the last number. New feature: the middle number. Docs, cards, tests, data and art are not program files,
// and neither are generated files (the pet program pages, the Farmer's desk, developer words): the build writes those.
// test/version-check-test-20261208.mjs runs it in npm test. Run it by hand: node scripts/version-check-20261208.mjs
// Claude Opus 5.5 (claude-opus-5-5), 2026-12-08.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const HUB = 'astras-pet-os';
const PROGRAM_FOLDERS = ['scripts/', 'apps/', 'installer/', 'linux/', 'mcp/', 'scheduled-tasks/'];
const ROOT_PROGRAM = /^[^/]+\.(?:ps1|cmd|sh|mjs|js)$/;
// Written by npm run build or the Farmer's round, never by hand: they change when the registry or a shared builder
// does, not when the program does. In apps/pet-programs/ that is every page and the Model Pet Program's tool script;
// the page scripts and styles beside them are made by hand, so they count (Codex, #633 round 1). A test checks this
// list against what the page builder writes.
export const GENERATED = [/^apps\/pet-programs\/[^/]+\.html$/, /^apps\/pet-programs\/model-pet-program-tool-\d{8}\.js$/,
  /^apps\/developer-words-\d{8}\.js$/, /^apps\/astras-pet-os-20261008\.html$/];

/** Is this path part of a program (code or a hand-made page), rather than docs, data, tests, art or generated? */
export function isProgramFile(path) {
  if (path === 'package.json') return true;
  if (/\.md$/i.test(path) || /(^|\/)node_modules\//.test(path) || GENERATED.some((re) => re.test(path))) return false;
  return PROGRAM_FOLDERS.some((folder) => path.startsWith(folder)) || ROOT_PROGRAM.test(path);
}

/** The pet program a program file belongs to: the pet whose repo name begins the file's (or its folder's) name, the
 *  longest one; anything else is The Farm's (the hub). */
export function ownerOf(path, repos, hub = HUB) {
  const parts = path.split('/');
  const name = PROGRAM_FOLDERS.some((folder) => path.startsWith(folder)) ? parts[1] : parts[0];
  let best = null;
  for (const repo of repos) if (repo !== hub && name.startsWith(`${repo}-`) && (!best || repo.length > best.length)) best = repo;
  return best || hub;
}

const parse = (v) => {
  const m = /^v?(\d+)\.(\d+)(?:\.(\d+))?(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.exec(String(v ?? '').trim());
  return m && { core: [Number(m[1]), Number(m[2]), Number(m[3] || 0)], pre: m[4] ? m[4].split('.') : [] };
};

/** Semantic version order (semver.org, section 11): 1 when a is newer, -1 when older, 0 when the same, null when
 *  either is not a version. A leading v is allowed; 0.4.0-beta comes before 0.4.0. */
export function compareVersions(a, b) {
  const x = parse(a), y = parse(b);
  if (!x || !y) return null;
  for (let i = 0; i < 3; i++) if (x.core[i] !== y.core[i]) return x.core[i] > y.core[i] ? 1 : -1;
  if (!x.pre.length || !y.pre.length) return x.pre.length === y.pre.length ? 0 : x.pre.length ? -1 : 1;
  for (let i = 0; i < Math.max(x.pre.length, y.pre.length); i++) {
    const p = x.pre[i], q = y.pre[i];
    if (p === undefined) return -1;
    if (q === undefined) return 1;
    const pn = /^\d+$/.test(p), qn = /^\d+$/.test(q);
    if (pn && qn && Number(p) !== Number(q)) return Number(p) > Number(q) ? 1 : -1;
    if (pn !== qn) return pn ? -1 : 1;
    if (!pn && p !== q) return p > q ? 1 : -1;
  }
  return 0;
}

/** The two versions to offer: a small fix raises the last number, a new feature the middle one. A word tag like -beta
 *  is kept; a dated tag (-20261008) is dropped. */
export function nextVersions(version) {
  const m = /^(v?)(\d+)\.(\d+)(?:\.(\d+))?(-[0-9A-Za-z.-]+)?/.exec(String(version ?? '').trim());
  if (!m) return { fix: '0.1.1', feature: '0.2.0' };
  const [, v, major, minor, patch = '0', tag = ''] = m;
  const keep = /^-[A-Za-z]/.test(tag) ? tag : '';
  return { fix: `${v}${major}.${minor}.${Number(patch) + 1}${keep}`, feature: `${v}${major}.${Number(minor) + 1}.0${keep}` };
}

/** Every pet program's version: The Farm's from package.json, each pet's from its pets.json entry. */
export function versionsFrom(packageJson, registry, hub = HUB) {
  const out = {};
  for (const entry of [...(registry?.pets || []), ...(registry?.pipeline || [])]) {
    if (entry && typeof entry.repo === 'string') out[entry.repo] = typeof entry.version === 'string' ? entry.version : null;
  }
  out[hub] = typeof packageJson?.version === 'string' ? packageJson.version : null;
  return out;
}

/** The pet programs whose files changed while their version did not go up. `before` and `after` come from
 *  versionsFrom; a pet that is new in this change starts at whatever version it brings. */
export function versionProblems(changed, before, after, hub = HUB) {
  const repos = Object.keys(after);
  const files = new Map();
  for (const path of changed) {
    if (!isProgramFile(path)) continue;
    const owner = ownerOf(path, repos, hub);
    if (!files.has(owner)) files.set(owner, []);
    files.get(owner).push(path);
  }
  const problems = [];
  for (const [repo, paths] of files) {
    if (!(repo in before)) continue;
    const was = before[repo], now = after[repo] ?? null;
    if (now && (was == null || compareVersions(now, was) === 1)) continue;
    problems.push({ repo, files: paths.sort(), was, now, where: repo === hub ? 'package.json' : 'pets.json' });
  }
  return problems.sort((a, b) => a.repo.localeCompare(b.repo));
}

/** One problem in plain words, starting "raise the version". */
export function problemText(p, names = {}) {
  const who = names[p.repo] || p.repo;
  const shown = p.files.slice(0, 5).join(', ') + (p.files.length > 5 ? ` and ${p.files.length - 5} more` : '');
  if (!p.now) return `raise the version: ${who}'s files changed (${shown}), but it has no version in ${p.where}. Give it one, like 0.1.0.`;
  const { fix, feature } = nextVersions(p.now);
  const where = p.repo === HUB ? 'package.json (and the same number in pet.json and in pets.json\'s astras-pet-os entry, then npm run build)' : `${p.repo}'s entry in pets.json`;
  return `raise the version: ${who}'s files changed (${shown}), but its version is still ${p.now} in ${where}. Small fix: ${fix}. New feature: ${feature}.`;
}

const git = (args, cwd) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 256 * 1024 * 1024 });
const has = (rev, cwd) => { try { git(['cat-file', '-e', `${rev}^{commit}`], cwd); return true; } catch { return false; } };

/** What to compare with. On GitHub, a pull request's checkout is its merge commit: its first parent is the branch it
 *  goes into (hub-tests fetches 2 commits for this). Elsewhere in GitHub Actions (main, the Farmer's round) there is
 *  nothing to compare. On a PC, where this branch left origin/main, with uncommitted work included. Returns { base,
 *  saved } (saved: compare commits only), { skip } or { fail }. PETOS_VERSION_BASE names another base. */
export function findBase(env = process.env, cwd = '.') {
  if (env.PETOS_VERSION_BASE) return has(env.PETOS_VERSION_BASE, cwd) ? { base: env.PETOS_VERSION_BASE, saved: false } : { fail: `PETOS_VERSION_BASE ${env.PETOS_VERSION_BASE} is not a commit here.` };
  if (env.GITHUB_ACTIONS === 'true') {
    if (env.GITHUB_EVENT_NAME !== 'pull_request') return { skip: `not a pull request (GitHub Actions: ${env.GITHUB_EVENT_NAME || 'unknown event'})` };
    const parents = git(['rev-list', '--parents', '-n', '1', 'HEAD'], cwd).trim().split(/\s+/);
    if (parents.length < 3) return { fail: 'the checkout is not the pull request\'s merge commit, so there is nothing to compare with.' };
    if (!has(parents[1], cwd)) return { fail: 'the branch this pull request goes into was not fetched: the checkout in .github/workflows/hub-tests-20261202.yml needs fetch-depth: 2.' };
    return { base: parents[1], saved: true };
  }
  if (!has('origin/main', cwd)) return { skip: 'no origin/main here to compare with' };
  return { base: git(['merge-base', 'HEAD', 'origin/main'], cwd).trim(), saved: false };
}

/** The files that differ from `base`: the committed ones, and on a PC also work not saved yet. */
export function changedFiles(base, saved, cwd = '.') {
  const split = (text) => text.split('\0').filter(Boolean);
  const out = split(git(['diff', '--name-only', '--no-renames', '-z', base, ...(saved ? ['HEAD'] : [])], cwd));
  if (!saved) out.push(...split(git(['ls-files', '--others', '--exclude-standard', '-z'], cwd)));
  return [...new Set(out)];
}

/** The whole check on this repo. Returns { skip } or { base, changed, problems, names }. */
export function checkRepo(env = process.env, cwd = '.') {
  const where = findBase(env, cwd);
  if (where.skip || where.fail) return where;
  const at = (file) => JSON.parse(git(['show', `${where.base}:${file}`], cwd));
  const now = (file) => JSON.parse(readFileSync(join(cwd, file), 'utf8'));
  const changed = changedFiles(where.base, where.saved, cwd);
  const registry = now('pets.json');
  const names = Object.fromEntries([...(registry.pets || []), ...(registry.pipeline || [])].map((e) => [e.repo, e.pet]));
  names[HUB] = 'The Farm';
  const problems = versionProblems(changed, versionsFrom(at('package.json'), at('pets.json')), versionsFrom(now('package.json'), registry));
  return { base: where.base, changed, problems, names };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const result = checkRepo();
  if (result.skip) console.log(`Version check skipped: ${result.skip}.`);
  else if (result.fail) { console.error(`Version check: ${result.fail}`); process.exitCode = 1; }
  else if (!result.problems.length) console.log(`Versions OK: ${result.changed.length} changed files since ${result.base.slice(0, 7)}.`);
  else { for (const p of result.problems) console.error(problemText(p, result.names)); process.exitCode = 1; }
}
