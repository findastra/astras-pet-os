// The build stamp (Astra, 2026-12-08, #623 part B and #629: "versions are not being counted"). One small file at the
// top of the hub, build-info-20261208.json, says which version of Astra's PetOS this is (package.json's version), the
// commit the build ran on and the day it ran (Denver). `npm run build` writes it when package.json's version is not
// the stamp's: a new version is a new build, and a pull request that changes no program leaves the stamp alone, so
// two pull requests never fight over it. The installer, Startup Star's menu ("v… built …") and the pet chat helper
// read it instead of keeping a version of their own.
// Claude Opus 5.5 (claude-opus-5-5), 2026-12-08.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const BUILD_INFO = 'build-info-20261208.json';

/** Astra's day (Denver) as YYYYMMDD. */
export function denverDay(now = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Denver', year: 'numeric', month: '2-digit', day: '2-digit' })
    .formatToParts(now).map((x) => [x.type, x.value]));
  return p.year + p.month + p.day;
}

/** The commit the build ran on, or null where there is no git (an installed copy, a zip). */
export function headCommit(root = '.') {
  try {
    const sha = execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    return /^[0-9a-f]{40}$/.test(sha) ? sha : null;
  } catch {
    return null;
  }
}

/** The stamp in `root`, or null when there is none or it does not read. */
export function readBuildInfo(root = '.') {
  const file = join(root, BUILD_INFO);
  if (!existsSync(file)) return null;
  try { return JSON.parse(readFileSync(file, 'utf8')); } catch { return null; }
}

export function makeBuildInfo(version, commit, date) {
  return {
    about: "Astra's PetOS build stamp: the version (package.json's), the commit the build ran on and the day it ran (Denver). npm run build writes it when the version changes; the installer, Startup Star's menu and the pet chat helper read it. Never edit it by hand: raise package.json's version and run npm run build.",
    product: "Astra's PetOS",
    version,
    commit,
    date,
  };
}

/** Writes the stamp when package.json's version is not the stamp's (or there is no stamp). Returns { info, written }. */
export function writeBuildInfo(root = '.', { now = new Date(), commit } = {}) {
  const version = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version;
  const old = readBuildInfo(root);
  if (old && old.version === version) return { info: old, written: false };
  const info = makeBuildInfo(version, commit === undefined ? headCommit(root) : commit, denverDay(now));
  writeFileSync(join(root, BUILD_INFO), `${JSON.stringify(info, null, 2)}\n`);
  return { info, written: true };
}

/** What Startup Star's menu shows (Astra: "v… built …"), e.g. "v0.5.0-beta built 20261208". */
export function buildLine(info) {
  if (!info || typeof info.version !== 'string' || !info.version) return 'Version not recorded';
  return `v${info.version.replace(/^v/, '')}${info.date ? ` built ${info.date}` : ''}`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { info, written } = writeBuildInfo('.');
  console.log(`${buildLine(info)}${info.commit ? ` (${info.commit.slice(0, 7)})` : ''}${written ? `: wrote ${BUILD_INFO}` : ''}`);
}
