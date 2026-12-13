// GitHub Goldfish's weekly README round (scripts/readme-round-20261213.mjs and its workflow): it shows every numbered
// pet, retakes only what went stale, never pushes to main and never merges. Claude Opus 5.5 (claude-opus-5-5), 2026-12-13.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  PICTURES, today, daysBetween, currentPicture, screenshotVerdict, lineupGroups, buildLineup, nameLines, updateVersion,
  slug, anchors, linkTargets, brokenLinks, endSectionProblem, looksBlank, runRound, summaryMarkdown, ROOT,
} from '../scripts/readme-round-20261213.mjs';
import { png } from '../scripts/art-kit.mjs';

const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const readme = read('README.md');
const workflow = read('.github/workflows/goldfish-readme-round-20261213.yml');
const programs = JSON.parse(read('pet-programs.json')).programs;

test('the lineup shows every numbered pet, grouped by stage, none left out', () => {
  const groups = lineupGroups();
  const shown = groups.flatMap((g) => g.pets.map((p) => p.number));
  assert.equal(shown.length, programs.length, 'one tile for every pet in pet-programs.json (Astra, 2026-12-13: "theres 75 pets")');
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

test('every picture the round keeps is in the README, dated', () => {
  for (const pic of PICTURES) {
    const cur = currentPicture(readme, pic.prefix);
    assert.ok(cur, `the README shows ${pic.prefix}-YYYYMMDD.png`);
    assert.match(cur.day, /^20\d{6}$/);
  }
  assert.equal(currentPicture('no pictures here', PICTURES[0].prefix), null);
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
  assert.ok(VERSION_IN(readme), 'the README has the version line the round updates');
});
const VERSION_IN = (t) => /\*\*Version:\*\* v[0-9][\w.-]* \(\[latest release\]\([^)\s]+\), \d{4}-\d{2}-\d{2}\)/.test(t);

test('anchors are made the way GitHub makes them', () => {
  assert.equal(slug('How it fits together'), 'how-it-fits-together');
  assert.equal(slug('Meet the pets'), 'meet-the-pets');
  assert.equal(slug('What it does to your PC'), 'what-it-does-to-your-pc');
  assert.equal(slug('L1–L4: who does what'), 'l1l4-who-does-what');
  const a = anchors('# A\n## Quirks\n```\n## Not a heading\n```\n## Quirks\n');
  assert.ok(a.has('quirks') && a.has('quirks-1') && !a.has('not-a-heading'));
  assert.deepEqual(linkTargets('[a](INSTALL.md) ![b](docs/x.png "t") <img src="y.png"> `[c](nope.md)`'), ['INSTALL.md', 'docs/x.png', 'y.png']);
});

test('the README has no broken links, anchors or pictures, and ends in the model order', () => {
  assert.deepEqual(brokenLinks(readme), []);
  assert.equal(endSectionProblem(readme), null);
  const bad = brokenLinks('[gone](no-such-file-20990101.md) [nowhere](#no-such-heading) [ok](#install)\n## Install\n', ROOT);
  assert.deepEqual(bad.map((b) => b.target), ['no-such-file-20990101.md', '#no-such-heading']);
  assert.match(endSectionProblem('## Credits\n## License\n'), /should end with/);
});

test('a page that did not draw counts as blank', () => {
  assert.equal(looksBlank(png(64, 64, Buffer.alloc(64 * 64 * 4, 255))), true);
});

test('a look-only round changes nothing and says what it found', async () => {
  const before = readFileSync(new URL('../README.md', import.meta.url));
  const result = await runRound({ apply: false, browser: false, changedDay: () => null, release: async () => null, now: '20261213' });
  assert.ok(readFileSync(new URL('../README.md', import.meta.url)).equals(before), 'README untouched');
  assert.deepEqual(result.written, []);
  assert.deepEqual(result.removed, []);
  assert.equal(result.rows.length, PICTURES.length);
  assert.match(summaryMarkdown(result), /GitHub Goldfish's weekly README round/);
});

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
  assert.doesNotMatch(workflow, /gh pr merge|--auto|--admin/, 'it never merges its own pull request');
  assert.match(workflow, /git add README\.md docs\/images$/m, 'it commits only the README and its pictures');
  assert.match(workflow, /cron: '\d+ \d+ \* \* 1'/, 'weekly, on Mondays');
  assert.match(workflow, /workflow_dispatch:/);
});

test('the weekly round has only the permissions it needs, and its actions are pinned by commit SHA', () => {
  const perms = /^permissions:\n((?:  .+\n)+)/m.exec(workflow);
  assert.ok(perms);
  assert.deepEqual(perms[1].trim().split('\n').map((l) => l.trim()).sort(), ['contents: write', 'pull-requests: write']);
  assert.equal((workflow.match(/^\s*permissions:/gm) || []).length, 1, 'no job widens them');
  assert.doesNotMatch(workflow, /secrets\.(?!GITHUB_TOKEN\b)/, 'no other secret');
  assert.doesNotMatch(workflow, /pull_request_target|\$\{\{\s*github\.event\./, 'nothing from outside the repo reaches a shell');
  const uses = [...workflow.matchAll(/uses:\s*(\S+)/g)].map((m) => m[1]);
  assert.ok(uses.length >= 2);
  for (const u of uses) assert.match(u, /^[\w.-]+\/[\w.-]+@[0-9a-f]{40}$/, `pinned by SHA: ${u}`);
});
