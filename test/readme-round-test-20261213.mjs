// GitHub Goldfish's weekly README round (scripts/readme-round-20261213.mjs and its workflow): it shows every numbered
// pet, retakes only what went stale, asks the Goldfish's own tools about the README, never pushes to main and never
// merges, and the Goldfish's code never runs where a token can write. Claude Opus 5.5 (claude-opus-5-5), 2026-12-13.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  PICTURES, today, daysBetween, currentPicture, screenshotVerdict, lineupGroups, buildLineup, nameLines, updateVersion,
  missingPictures, goldfishChecks, goldfishOrWhy, goldfishMarkdown, looksBlank, runRound, summaryMarkdown, cell,
} from '../scripts/readme-round-20261213.mjs';
import { png } from '../scripts/art-kit.mjs';

const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const readme = read('README.md');
const workflow = read('.github/workflows/goldfish-readme-round-20261213.yml');
const programs = JSON.parse(read('pet-programs.json')).programs;

test('the lineup shows every numbered pet, grouped by stage, none left out', () => {
  const groups = lineupGroups();
  const shown = groups.flatMap((g) => g.pets.map((p) => p.number));
  assert.equal(shown.length, programs.length, 'one tile for every pet in pet-programs.json (Astra, 2026-12-13: "85 pets")');
  assert.deepEqual([...shown].sort((a, b) => a - b), programs.map((p) => p.number).sort((a, b) => a - b));
  assert.deepEqual(groups.map((g) => g.key), ['registered', 'pipeline', 'roadmap', 'seed'].filter((k) => programs.some((p) => p.stage === k)));
  for (const g of groups) assert.deepEqual(g.pets.map((p) => p.number), [...g.pets.map((p) => p.number)].sort((a, b) => a - b), `${g.key} in pet program order`);
});

test('the lineup comes out the same twice and is not blank', () => {
  const a = buildLineup(), b = buildLineup();
  assert.ok(a.png.equals(b.png), 'same input, same bytes, so an unchanged farm gives no pull request');
  assert.equal(a.count, programs.length);
  assert.equal(looksBlank(a.png), false);
});

test('a name wraps to at most two lines that fit a tile', () => {
  assert.deepEqual(nameLines('GitHub Goldfish', 11), ['GITHUB', 'GOLDFISH']);
  assert.deepEqual(nameLines('RGBee', 11), ['RGBEE']);
  assert.deepEqual(nameLines('Mommy\'s Mommies', 11), ['MOMMY\'S', 'MOMMIES']);
  assert.equal(nameLines('One Two Three Four Five Six', 7).length, 2);
});

test('every picture the round keeps is in the README, dated, and every picture the README shows is in the repo', () => {
  for (const pic of PICTURES) {
    const cur = currentPicture(readme, pic.prefix);
    assert.ok(cur, `the README shows ${pic.prefix}-YYYYMMDD.png`);
    assert.match(cur.day, /^20\d{6}$/);
  }
  assert.equal(currentPicture('no pictures here', PICTURES[0].prefix), null);
  assert.deepEqual(missingPictures(readme), []);
  assert.deepEqual(missingPictures('![a](docs/images/no-such-picture-20990101.png) <img src="https://example.invalid/x.png"> ```\n![b](inside-code.png)\n```')
    .map((p) => p.target), ['docs/images/no-such-picture-20990101.png']);
});

test('a screenshot is retaken when its page changed after it, or when it is four weeks old', () => {
  assert.equal(screenshotVerdict({ day: '20261212', changed: '20261213', now: '20261214' }).stale, true);
  assert.equal(screenshotVerdict({ day: '20261212', changed: '20261212', now: '20261214' }).stale, false, 'a change the same day may already be in it');
  assert.equal(screenshotVerdict({ day: '20261212', changed: '20261101', now: '20261214' }).stale, false);
  assert.equal(screenshotVerdict({ day: '20261101', changed: null, now: '20261129' }).stale, true, '28 days old');
  assert.equal(screenshotVerdict({ day: '20261101', changed: null, now: '20261128' }).stale, false, '27 days old');
  assert.equal(screenshotVerdict({ day: '20261212', changed: null, now: '20261212', force: true }).stale, true);
  assert.equal(daysBetween('20261231', '20270101'), 1);
});

test('dates are Denver dates', () => {
  assert.equal(today(new Date('2026-12-13T06:30:00Z')), '20261212', '23:30 on the 12th in Denver');
  assert.equal(today(new Date('2026-12-13T08:00:00Z')), '20261213');
});

test('the version line follows the latest release and nothing else', () => {
  const text = 'Get v0.4.0-beta (v0.4.0-beta, early beta).\n**Version:** v0.4.0-beta ([latest release](https://example.invalid/r), 2026-12-05). Status: early beta.';
  const v = updateVersion(text, { tag: 'v0.5.0-beta', date: '2026-12-20' });
  assert.equal(v.changed, true);
  assert.match(v.readme, /\*\*Version:\*\* v0\.5\.0-beta \(\[latest release\]\(https:\/\/example\.invalid\/r\), 2026-12-20\)/);
  assert.match(v.readme, /\(v0\.5\.0-beta, early beta\)/);
  assert.match(v.readme, /^Get v0\.4\.0-beta /, 'other mentions of the old tag are left alone');
  assert.equal(updateVersion(text, { tag: 'v0.4.0-beta', date: '2026-12-05' }).changed, false);
  assert.ok(updateVersion('no version line', { tag: 'v1.0.0', date: '2027-01-01' }).problem);
  assert.ok(updateVersion(text, { tag: 'v1; rm -rf /', date: '2027-01-01' }).problem, 'a release name that is not a version is refused');
  assert.match(readme, /\*\*Version:\*\* v[0-9][\w.-]* \(\[latest release\]\([^)\s]+\), \d{4}-\d{2}-\d{2}\)/, 'the README has the line the round updates');
});

// A stand-in for findastra/github-goldfish (private, so the hub's own tests cannot load the real one). Its two files
// have the real files' names and exports; the real ones ran on 2026-12-13 (changes/goldfish-readme-round-20261213.md).
function fakeGoldfish({ todo = [], findings = [] } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'goldfish-'));
  mkdirSync(join(dir, 'scripts'));
  writeFileSync(join(dir, 'scripts/model-readme-checker-20261029.mjs'), `export const TOOL = 'github-aquarium-v1.0-model-readme-checker-v1.0';
export function checkReadme(md, repo, opts) {
  globalThis.__seen = { md, repo, tree: opts.tree };
  return { score: { pass: 7 - ${todo.length}, of: 7 }, todo: ${JSON.stringify(todo)}, could: [] };
}\n`);
  writeFileSync(join(dir, 'scripts/load-engine.mjs'), `export function loadEngine() {
  return {
    async collect(owner, opts) {
      globalThis.__collect = { owner, publicOnly: opts.publicOnly, other: (await opts.fetchFn('https://api.github.com/repos/findastra/some-other-pet/git/trees/main')).status,
        otherRaw: (await opts.fetchFn('https://raw.githubusercontent.com/findastra/some-other-pet/main/README.md')).status,
        hub: (await opts.fetchFn('https://api.github.com/repos/findastra/astras-pet-os/git/trees/main')).status,
        list: (await opts.fetchFn('https://api.github.com/users/findastra/repos?per_page=100')).status };
      return { user: owner, repos: [], notes: ['a note'] };
    },
    audit() { return ${JSON.stringify(findings)}; },
  };
}\n`);
  return dir;
}

test('the round asks GitHub Goldfish\'s own tools, about the hub only, and counts only missing parts and errors', async () => {
  const findings = [
    { repo: 'astras-pet-os', where: 'README.md', line: 3, sev: 'error', cat: 'Blatant', msg: 'Doubled word.' },
    { repo: 'astras-pet-os', where: 'README.md', line: null, sev: 'warn', cat: 'Document control', msg: 'No limits section.' },
    { repo: 'astras-pet-os', where: 'PET-WORDS.md', line: 9, sev: 'error', cat: 'Blatant', msg: 'Not the README.' },
    { repo: 'some-other-pet', where: 'README.md', line: 1, sev: 'error', cat: 'Blatant', msg: 'Not the hub.' },
  ];
  const dir = fakeGoldfish({ todo: ['Credits'], findings });
  try {
    const calls = [];
    const g = await goldfishChecks({ dir, readme: '# Astra\'s PetOS\n', token: 't', fetchFn: async (url) => { calls.push(String(url)); return new Response('[]', { status: 200 }); } });
    assert.equal(globalThis.__seen.md, '# Astra\'s PetOS\n', 'the model-readme-checker reads the README');
    assert.equal(globalThis.__seen.repo.name, 'astras-pet-os');
    assert.ok(globalThis.__seen.tree.has('README.md'), 'with the repo\'s file list');
    assert.equal(globalThis.__collect.publicOnly, true);
    assert.deepEqual([globalThis.__collect.other, globalThis.__collect.otherRaw], [404, 404], 'other repos\' files are never read');
    assert.deepEqual([globalThis.__collect.hub, globalThis.__collect.list], [200, 200], 'the hub and the repo list are');
    assert.ok(calls.every((u) => !u.includes('some-other-pet')));
    assert.deepEqual(g.findings.map((x) => x.msg), ['Doubled word.', 'No limits section.'], 'only the hub README\'s findings');
    assert.deepEqual(g.problems.map((p) => p.target), ['README.md', 'README.md:3'], 'a missing part and an error; a warning is not a problem');
    const md = goldfishMarkdown(g);
    assert.match(md, /6 of 7 parts; missing: Credits/);
    assert.match(md, /1 error, 1 warn, 0 notes/);
    assert.match(md, /Not covered: a note/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('without a copy of the Goldfish the round says its checks did not run, and that is not a problem', async () => {
  assert.match((await goldfishOrWhy(null, readme)).skipped, /no copy of findastra\/github-goldfish/);
  assert.match((await goldfishOrWhy(tmpdir(), readme)).skipped, /not a copy of findastra\/github-goldfish/);
  assert.match(goldfishMarkdown({ skipped: 'x' }), /Not checked: x\./);
  process.env.GOLDFISH_MISSING = 'this repo has no FARMER_TOKEN secret yet';
  try { assert.match((await goldfishOrWhy(null, readme)).skipped, /^this repo has no FARMER_TOKEN secret yet$/, 'the workflow says why'); }
  finally { delete process.env.GOLDFISH_MISSING; }
});

test('a summary table cell cannot break the table', () => {
  assert.equal(cell('a|b\\c\nd'), 'a\\|b\\\\c d', 'backslash first, then pipe, then line break');
  assert.equal(cell(42), '42');
});

test('a page that did not draw counts as blank', () => {
  assert.equal(looksBlank(png(64, 64, Buffer.alloc(64 * 64 * 4, 255))), true);
});

test('a look-only round changes nothing and says what it found', async () => {
  const before = readFileSync(new URL('../README.md', import.meta.url));
  const result = await runRound({ apply: false, browser: false, goldfish: false, changedDay: () => null, release: async () => null, now: '20261213' });
  assert.ok(readFileSync(new URL('../README.md', import.meta.url)).equals(before), 'README untouched');
  assert.deepEqual(result.written, []);
  assert.deepEqual(result.removed, []);
  assert.deepEqual(result.problems, []);
  assert.equal(result.rows.length, PICTURES.length);
  assert.match(summaryMarkdown(result), /GitHub Goldfish's weekly README round/);
});

// The workflow, read as text (no YAML parser: Node's built-in modules only).
const job = (name) => {
  const m = new RegExp(`^  ${name}:\\n((?:    .*\\n|\\n)+)`, 'm').exec(workflow);
  assert.ok(m, `a job named ${name}`);
  return m[1];
};

test('the weekly round never pushes to main: it pushes a dated goldfish/readme- branch and opens a pull request', () => {
  const lines = workflow.split('\n').map((l) => l.trim()).filter((l) => !l.startsWith('#'));
  const pushes = lines.filter((l) => /\bgit\s+push\b/.test(l));
  assert.equal(pushes.length, 1);
  assert.match(pushes[0], /refs\/heads\/\$BRANCH"?$/);
  assert.doesNotMatch(pushes[0], /\bmain\b|--force|\s-f\b|--mirror|--all/);
  assert.match(workflow, /DAY="goldfish\/readme-\$\(TZ=America\/Denver date \+%Y%m%d\)"/);
  assert.match(workflow, /while git ls-remote --exit-code --heads origin "\$BRANCH"/, 'a second round the same day never overwrites');
  assert.doesNotMatch(workflow, /HEAD:main|origin\s+main|git\s+pull/);
  assert.match(workflow, /gh pr create --base "\$BASE" --head "\$BRANCH"/);
  const trial = workflow.indexOf('elif [ "$BASE" != "main" ]; then'), push = workflow.indexOf('git push');
  assert.ok(trial > 0 && trial < push, 'a round started on another branch is a trial and stops before it pushes');
  assert.doesNotMatch(workflow, /gh pr merge|--auto|--admin/, 'it never merges its own pull request');
  assert.match(workflow, /git add README\.md docs\/images$/m, 'it commits only the README and its pictures');
  assert.match(workflow, /cron: '\d+ \d+ \* \* 1'/, 'weekly, on Mondays');
  assert.match(workflow, /workflow_dispatch:/);
  assert.match(workflow, /CLICK_CHECK_BROWSER: \/usr\/bin\/google-chrome$/m, 'Google Chrome on the runner, not its chromium');
  assert.ok(workflow.indexOf('fonts-noto-cjk') > 0 && workflow.indexOf('fonts-noto-cjk') < workflow.indexOf('--apply --no-goldfish'), 'fonts go in before the pictures are taken');
});

test('the Goldfish\'s code runs only in a job that cannot write, and the job that writes never runs it', () => {
  assert.match(workflow, /^permissions:\n  contents: read\n/m, 'everything starts read-only');
  const gold = job('goldfish'), write = job('readme');
  assert.doesNotMatch(gold, /permissions:|: write/, 'the Goldfish\'s job keeps read-only');
  assert.match(gold, /repository: findastra\/github-goldfish\n\s+ref: main/);
  assert.equal((gold.match(/persist-credentials: false/g) || []).length, 2, 'neither checkout leaves a token behind');
  assert.match(gold, /--goldfish-only --goldfish \.goldfish/);
  assert.match(write, /permissions:\n\s+contents: write\n\s+pull-requests: write\n/);
  assert.match(write, /--apply --no-goldfish/, 'the writing job never loads the Goldfish\'s code');
  assert.doesNotMatch(write, /findastra\/github-goldfish|FARMER_TOKEN|--goldfish |path: \.goldfish/, "it only reads the Goldfish job's outputs");
  assert.equal((workflow.match(/^\s*permissions:/gm) || []).length, 2, 'the top block and the writing job only');
});

test('the weekly round uses only GITHUB_TOKEN and the read-only FARMER_TOKEN, pinned actions, and no expression in a shell', () => {
  const secrets = [...workflow.matchAll(/secrets\.(\w+)/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(secrets)].sort(), ['FARMER_TOKEN', 'GITHUB_TOKEN']);
  assert.doesNotMatch(workflow, /pull_request_target|github\.event\./, 'nothing from outside the repo');
  for (const line of workflow.split('\n').filter((l) => l.includes('${{'))) {
    assert.match(line, /^\s*(-\s*)?[\w-]+:\s*\$\{\{[^}]*\}\}\s*$/, `an expression only as a whole env, with or if value, never inside a script: ${line.trim()}`);
  }
  const uses = [...workflow.matchAll(/uses:\s*(\S+)/g)].map((m) => m[1]);
  assert.ok(uses.length >= 4);
  for (const u of uses) assert.match(u, /^[\w.-]+\/[\w.-]+@[0-9a-f]{40}$/, `pinned by SHA: ${u}`);
});
