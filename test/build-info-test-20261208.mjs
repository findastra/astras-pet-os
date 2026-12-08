// The build stamp (Astra, 2026-12-08, #623 part B and #629): build-info-20261208.json says the version, the commit the
// build ran on and the day. npm run build writes it when package.json's version changes; the installer, Startup Star's
// menu ("v… built …") and the pet chat helper read it instead of keeping their own version.
// Claude Opus 5.5 (claude-opus-5-5), 2026-12-08.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { BUILD_INFO, buildLine, denverDay, readBuildInfo, writeBuildInfo } from '../scripts/build-info-20261208.mjs';

const read = (file) => readFileSync(file, 'utf8');
const json = (file) => JSON.parse(read(file));

test('npm run build writes the stamp when the version changes, and leaves it alone when it does not', () => {
  const dir = mkdtempSync(join(tmpdir(), 'build-info-'));
  try {
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ version: '0.5.0-beta' }));
    const first = writeBuildInfo(dir, { now: new Date('2026-12-08T07:00:00Z'), commit: 'a'.repeat(40) });
    assert.equal(first.written, true);
    assert.deepEqual([first.info.version, first.info.commit, first.info.date], ['0.5.0-beta', 'a'.repeat(40), '20261208']);
    assert.deepEqual(readBuildInfo(dir), first.info);
    const again = writeBuildInfo(dir, { now: new Date('2026-12-20T18:00:00Z'), commit: 'b'.repeat(40) });
    assert.equal(again.written, false, 'the same version keeps its stamp, so pull requests do not fight over it');
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ version: '0.5.1-beta' }));
    const next = writeBuildInfo(dir, { now: new Date('2026-12-20T18:00:00Z'), commit: null });
    assert.deepEqual([next.written, next.info.version, next.info.commit, next.info.date], [true, '0.5.1-beta', null, '20261220']);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('the day is Astra\'s day in Denver, and the menu line reads "v… built …"', () => {
  assert.equal(denverDay(new Date('2026-12-08T06:30:00Z')), '20261207', '23:30 in Denver is still the 7th');
  assert.equal(buildLine({ version: '0.5.0-beta', date: '20261208' }), 'v0.5.0-beta built 20261208');
  assert.equal(buildLine({ version: 'v1.2.3' }), 'v1.2.3');
  assert.equal(buildLine(null), 'Version not recorded');
});

test('the stamp in the hub matches package.json (raise the version, then npm run build)', () => {
  const info = json(BUILD_INFO), pkg = json('package.json');
  assert.equal(info.version, pkg.version, `${BUILD_INFO} says ${info.version} but package.json says ${pkg.version}: run npm run build`);
  assert.match(info.date, /^\d{8}$/);
  assert.ok(info.commit === null || /^[0-9a-f]{40}$/.test(info.commit), 'commit is a full commit id or null');
  assert.equal(info.product, "Astra's PetOS");
});

test('The Farm has one version: package.json, pet.json and its pets.json entry say the same', () => {
  const pkg = json('package.json').version, pet = json('pet.json').version;
  const entry = [...json('pets.json').pets, ...json('pets.json').pipeline].find((e) => e.repo === 'astras-pet-os');
  assert.equal(pet, pkg, 'pet.json\'s version must be package.json\'s');
  assert.equal(entry.version, pkg, 'pets.json\'s astras-pet-os version must be package.json\'s');
});

test('npm run build writes the stamp', () => {
  assert.match(read('scripts/build.mjs'), /writeBuildInfo\('\.'\)/);
});

test('the installer takes its version from the stamp, not a number of its own', () => {
  const ps = read('installer/install-astras-pet-os-20261014.ps1');
  assert.doesNotMatch(ps, /\$Version\s*=\s*'v\d/, 'no version written into the installer');
  assert.match(ps, /build-info-20261208\.json/);
  assert.match(ps, /\$Version\s*=/);
  assert.match(ps, /built\s*=\s*\$Built/, 'the install receipt records the build day');
});

test('Startup Star\'s menu shows "v… built …" from the stamp', () => {
  const cs = read('scripts/desktop-pets-20261011.cs');
  assert.match(cs, /BuildInfoFile="build-info-20261208\.json"/);
  assert.match(cs, /" built "/);
  assert.match(cs, /new ToolStripMenuItem\(PetFiles\.BuildLine\(\)\) \{ Enabled=false \}/);
});

test('the pet chat helper shows its version and build day from the stamp in its menu and its page data', () => {
  const cs = read('scripts/pet-chat-helper-20261103.cs');
  assert.match(cs, /build-info-20261208\.json/);
  assert.match(cs, /\{ "text", BuildLine\(places\) \}/);
  assert.match(cs, /\{ "version", /);
});
