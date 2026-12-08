// Raise the version (Astra, 2026-12-08, #623 part B and #629): a pull request that changes a pet program's files and
// not its version fails here with "raise the version". Small fix: the last number. New feature: the middle number.
// The rules (what is a program file, who owns it, how versions compare) are in scripts/version-check-20261208.mjs.
// Claude Opus 5.5 (claude-opus-5-5), 2026-12-08.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  HUB, checkRepo, compareVersions, isProgramFile, nextVersions, ownerOf, problemText, versionProblems, versionsFrom,
} from '../scripts/version-check-20261208.mjs';
import { modelProgramAssets, movedFiles, readSpawnerSources, spawnerFiles } from '../scripts/pet-program-pages-20261018.mjs';

test('versions compare the semver way, with or without a v, betas before releases', () => {
  assert.equal(compareVersions('0.4.1-beta', '0.4.0-beta'), 1);
  assert.equal(compareVersions('0.5.0-beta', '0.4.9'), 1);
  assert.equal(compareVersions('0.4.0', '0.4.0-beta'), 1);
  assert.equal(compareVersions('0.4.0-beta', '0.4.0'), -1);
  assert.equal(compareVersions('v0.1.0', '0.1.0'), 0);
  assert.equal(compareVersions('0.1', '0.1.0'), 0);
  assert.equal(compareVersions('0.1.1-20261010', '0.1.1-20261009'), 1);
  assert.equal(compareVersions('1.0.0-beta.2', '1.0.0-beta.11'), -1);
  assert.equal(compareVersions('1.0.0-beta', '1.0.0-alpha'), 1);
  assert.equal(compareVersions('not a version', '0.1.0'), null);
});

test('the next versions it offers: a small fix raises the last number, a new feature the middle one', () => {
  assert.deepEqual(nextVersions('0.4.0-beta'), { fix: '0.4.1-beta', feature: '0.5.0-beta' });
  assert.deepEqual(nextVersions('v0.1.0'), { fix: 'v0.1.1', feature: 'v0.2.0' });
  assert.deepEqual(nextVersions('0.1.1-20261009'), { fix: '0.1.2', feature: '0.2.0' });
});

test('program files are code and hand-made pages; docs, data, tests, art and generated files are not', () => {
  for (const path of ['scripts/build.mjs', 'apps/rgbee-spotify-sync-20261127.html', 'installer/install-astras-pet-os-20261014.ps1',
    'mcp/server-20261026.mjs', 'linux/astras-pet-os-20261019.sh', 'build-desktop-pets-20261011.ps1', 'package.json',
    'scheduled-tasks/farm-click-check-weekly/SKILL.json', 'apps/drum-dog-ableton-20261105/set.js']) assert.ok(isProgramFile(path), path);
  for (const path of ['README.md', 'mcp/README.md', 'docs/x-20261208.md', 'changes/x-20261208.md', 'test/x-test-20261208.mjs',
    'pets.json', 'system-map.json', 'art/icons/rgbee-20261114.png', 'apps/pet-programs/rgbee-20261018.html',
    'apps/developer-words-20261019.js', 'apps/astras-pet-os-20261008.html', 'system-map-20261012.html', 'build-info-20261208.json',
    'mcp/node_modules/x/index.js', 'skills/handoff/SKILL.md']) assert.ok(!isProgramFile(path), path);
  // The page scripts and styles beside the generated pages are made by hand (Codex, #633 round 1).
  for (const path of ['apps/pet-programs/pet-program-page-20261018.js', 'apps/pet-programs/pet-program-page-20261018.css',
    'apps/pet-programs/server-switch-20261206.js', 'apps/pet-programs/pet-chat-link-20261103.js']) assert.ok(isProgramFile(path), path);
  assert.ok(!isProgramFile('apps/pet-programs/model-pet-program-tool-20261102.js'), 'the Model Pet Program\'s tool script is generated');
});

test('in apps/pet-programs, what the page builder writes is generated and everything else there counts', () => {
  const written = new Set(Object.keys({ ...spawnerFiles(readSpawnerSources('.')), ...movedFiles(), ...modelProgramAssets() }));
  const tracked = execFileSync('git', ['ls-files', 'apps/pet-programs'], { encoding: 'utf8' }).split('\n').filter(Boolean);
  assert.ok(tracked.length > 10, 'the pages are there');
  for (const path of tracked) assert.equal(isProgramFile(path), !written.has(path), `${path}: ${written.has(path) ? 'written by the builder' : 'made by hand'}`);
  for (const path of written) if (path.startsWith('apps/pet-programs/')) assert.ok(!isProgramFile(path), `${path} is written by the builder`);
});

test('a file belongs to the pet whose repo begins its name, the longest one; anything else is The Farm\'s', () => {
  const repos = [HUB, 'rgbee', 'mine-mole', 'drum-dog', 'white-hat-lab', 'white-hat'];
  assert.equal(ownerOf('apps/rgbee-spotify-sync-20261127.html', repos), 'rgbee');
  assert.equal(ownerOf('apps/mine-mole-hash-lab-20261121.html', repos), 'mine-mole');
  assert.equal(ownerOf('scripts/white-hat-lab-server-20261120.mjs', repos), 'white-hat-lab');
  assert.equal(ownerOf('apps/drum-dog-ableton-20261105/set.js', repos), 'drum-dog');
  assert.equal(ownerOf('apps/astras-pet-os-flash-audit-walk-20261130.html', repos), HUB);
  assert.equal(ownerOf('scripts/build.mjs', repos), HUB);
  assert.equal(ownerOf('apps/rgbee.html', repos), HUB, 'the repo name and a dash begin the name');
});

test('a changed program with the same version fails with "raise the version"; a raised one passes', () => {
  const before = { [HUB]: '0.4.0-beta', rgbee: '0.1.0', 'mine-mole': null };
  const changed = ['scripts/build.mjs', 'apps/rgbee-spotify-sync-20261127.html', 'README.md', 'apps/pet-programs/rgbee-20261018.html'];
  const same = versionProblems(changed, before, { ...before });
  assert.deepEqual(same.map((p) => [p.repo, p.files]), [[HUB, ['scripts/build.mjs']], ['rgbee', ['apps/rgbee-spotify-sync-20261127.html']]]);
  assert.match(problemText(same[0], { [HUB]: 'The Farm' }), /^raise the version: The Farm's files changed \(scripts\/build\.mjs\), but its version is still 0\.4\.0-beta in package\.json.*Small fix: 0\.4\.1-beta\. New feature: 0\.5\.0-beta\.$/);
  assert.match(problemText(same[1]), /rgbee's entry in pets\.json\. Small fix: 0\.1\.1\. New feature: 0\.2\.0\.$/);
  assert.deepEqual(versionProblems(changed, before, { ...before, [HUB]: '0.4.1-beta', rgbee: '0.2.0' }), []);
  assert.equal(versionProblems(changed, before, { ...before, [HUB]: '0.3.0' }).length, 2, 'a lower version is not a raise');
  assert.deepEqual(versionProblems(['apps/mine-mole-hash-lab-20261121.html'], before, { ...before, 'mine-mole': '0.1.0' }), [], 'a first version counts');
  assert.match(problemText(versionProblems(['apps/mine-mole-hash-lab-20261121.html'], before, before)[0]), /has no version in pets\.json/);
  assert.deepEqual(versionProblems(['apps/new-pet-tool-20261208.html'], before, { ...before, 'new-pet': '0.1.0' }), [], 'a pet new in this change starts where it starts');
  assert.deepEqual(versionProblems(['README.md', 'pets.json', 'changes/x-20261208.md'], before, before), [], 'docs and data need no new version');
});

test('The Farm\'s version is package.json\'s; each pet\'s is its pets.json entry\'s', () => {
  const registry = { pets: [{ repo: HUB, version: '0.1.0' }, { repo: 'rgbee', version: '0.1.0' }], pipeline: [{ repo: 'mine-mole' }] };
  assert.deepEqual(versionsFrom({ version: '0.4.0-beta' }, registry), { [HUB]: '0.4.0-beta', rgbee: '0.1.0', 'mine-mole': null });
});

test('this change raises the version of every pet program whose files it changes', (t) => {
  const result = checkRepo();
  if (result.skip) { t.skip(`version check skipped: ${result.skip}`); return; }
  if (result.fail) assert.fail(`version check: ${result.fail}`);
  assert.deepEqual(result.problems.map((p) => problemText(p, result.names)), []);
});
