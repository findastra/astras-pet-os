// GitHub Aquarium's branch-sweeper (Astra, 2026-11-14: "a branch deleter, assessor and deleter", then "Plan is fine,
// build it"). Every branch is sorted into delete, ask or keep; nothing that may still be in use is ever offered;
// deleting needs a plan, --yes and a fresh check, and writes the undo line first. Claude Opus 5.5, 2026-11-14.
// Astra's keep list (branches she decided to keep are never offered for deleting again): Claude Opus 5.5, 2026-11-17.
// --local, the same sweep for a clone's own branches (finding D9 in AI Dashund's agent workflow list, card 511 P3):
// Claude Opus 5.5, 2026-12-02.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyze, apply, checkPlan, keepNotes, keptBy, makePlan, namedInCard, openCardText, pageData, parseKeepList, protects, readKeepList, toMarkdown, undo, verdict, KEEP_FILE, KEEP_SCHEMA, LABEL, LIMITS, PLAN_SCHEMA, RECENT_DAYS, STALE_DAYS } from '../scripts/branch-sweeper-20261114.mjs';
import * as sweeper from '../scripts/branch-sweeper-20261114.mjs';
import { farmOwner } from '../scripts/farm-owner-20261020.mjs';

const NOW = Date.parse('2026-11-14T20:00:00Z');
const ago = (days) => new Date(NOW - days * 86400000).toISOString();
const SHA = 'a'.repeat(40), NEW = 'b'.repeat(40);
const br = (o) => ({ name: 'claude/x', sha: SHA, committedDate: ago(40), aheadBy: 0, prs: [], ...o });
const v = (o, extra = {}) => verdict(br(o), { base: 'main', now: NOW, ...extra });
const merged = (o) => ({ number: 4, state: 'MERGED', merged: true, headRefOid: SHA, url: 'https://github.com/o/r/pull/4', title: 'A change', ...o });

test('main, publishing, release, protected and open-pull-request branches are always kept', () => {
  assert.equal(v({ name: 'main' }).group, 'keep');
  assert.equal(v({ name: 'gh-pages' }).group, 'keep');
  assert.equal(v({ name: 'release/1.0' }).group, 'keep');
  assert.equal(v({ name: 'dev' }, { protections: ['dev'] }).group, 'keep');
  assert.equal(v({ name: 'claude/a' }, { protections: ['claude/*'] }).group, 'keep');
  assert.equal(v({ prs: [merged({ number: 2 }), { number: 9, state: 'OPEN', merged: false }] }).group, 'keep');
});

test('a branch with all its work on main, or merged with nothing added after, is safe to delete', () => {
  assert.equal(v({ aheadBy: 0 }).group, 'delete');
  const m = v({ aheadBy: 3, prs: [merged()] }); // a squash merge leaves the branch "ahead", but the work is on main
  assert.equal(m.group, 'delete');
  assert.match(m.why, /#4 was merged, and nothing was added after/);
  assert.equal(v({ aheadBy: 3, committedDate: ago(1), prs: [merged()] }).group, 'delete', 'merged today is still safe');
});

test('recent work and branches an open card names are kept, so a working chat never loses its branch', () => {
  assert.equal(v({ committedDate: ago(RECENT_DAYS - 1) }).group, 'keep', 'a new empty branch a chat just made');
  assert.equal(v({ aheadBy: 2, committedDate: ago(STALE_DAYS - 1) }).group, 'keep');
  const cards = openCardText([{ cards: [{ name: '001-a.md', text: 'status: open\n---\nbranch `claude/x`' }] }]);
  assert.equal(v({}, { cards }).group, 'keep');
  assert.equal(v({ prs: [merged()] }, { cards }).group, 'delete', 'a merged branch is safe even if an old card names it');
  assert.equal(openCardText([{ cards: [{ name: '002-a.md', text: 'status: done\nclaude/x' }, { name: '003-a.md', text: 'status: merged\nclaude/x' }] }]), '');
  assert.equal(namedInCard('dev', 'we develop'), false, 'a plain name counts only in backticks');
  assert.equal(namedInCard('dev', 'branch `dev`'), true);
});

// Card 511, finding A5 (2026-12-07): since 2026-12-06 the board is GitHub Issues, so an open issue keeps a branch it
// names, as an open card does. Claude Opus 5.5 (claude-opus-5-5).
test('a branch an open issue names is kept too: the board is GitHub Issues since 2026-12-06', () => {
  const text = openCardText([{ cards: [], issues: [{ number: 9, text: 'Handoff: the work is on claude/x' }] }]);
  const kept = v({}, { cards: text });
  assert.equal(kept.group, 'keep');
  assert.match(kept.why, /open handoff card or issue names it/);
  assert.equal(v({ prs: [merged()] }, { cards: text }).group, 'delete', 'a merged branch is still safe to delete');
  assert.equal(v({}, { cards: openCardText([{ issues: [{ number: 9, text: 'about claude/y' }] }]) }).group, 'delete', 'another branch is not kept');
});

test('collect reads each repo\'s open issues with their latest comments, and says when a repo has more than 100', async () => {
  const gh = fakeGitHub([br({ name: 'main' }), br({ name: 'claude/x' })], { issues: { total: 130, nodes: [
    { number: 3, title: 'A task', body: 'The plan.', comments: { nodes: [{ body: 'Claimed by Claude.' }, { body: 'Handoff: `claude/x` has the first half.' }] } },
    { number: 4, title: 'Another task', body: null, comments: { nodes: [] } },
  ] } });
  const got = await sweeper.collect('t', [{ owner: 'o', name: 'r' }], { fetchFn: gh.fetchFn });
  assert.deepEqual(got.repos[0].issues.map((i) => i.number), [3, 4]);
  assert.equal(got.repos[0].issues[0].text, 'A task\nThe plan.\nClaimed by Claude.\nHandoff: `claude/x` has the first half.');
  assert.equal(got.repos[0].issues[1].text, 'Another task');
  assert.match(got.notes.join(' '), /r: only the 100 most recently updated of 130 open issues were read/);
  const { items } = analyze({ owner: 'o', ...got }, { now: NOW });
  const row = items.find((i) => i.branch === 'claude/x');
  assert.equal(row.group, 'keep', 'the comment names it, so it is kept');
  const none = await sweeper.collect('t', [{ owner: 'o', name: 'r' }], { fetchFn: fakeGitHub([br({ name: 'main' })]).fetchFn });
  assert.deepEqual(none.repos[0].issues, [], 'a repo GitHub gives no issues for has none');
  assert.deepEqual(none.notes, []);
});

test('what only Astra can decide is "ask": closed unmerged, more added after a merge, or old work with no pull request', () => {
  assert.equal(v({ aheadBy: 2, prs: [{ number: 5, state: 'CLOSED', merged: false }] }).group, 'ask');
  assert.equal(v({ aheadBy: 2, sha: NEW, prs: [merged()] }).group, 'ask');
  assert.match(v({ aheadBy: 7, committedDate: ago(STALE_DAYS + 5) }).why, /7 commits not on main, no pull request, untouched for 35 days/);
  assert.equal(v({ aheadBy: null }).group, 'ask');
});

test('protection patterns match like GitHub: * inside one part, ** across parts', () => {
  assert.equal(protects('release/*', 'release/1'), true);
  assert.equal(protects('release/*', 'release/a/b'), false);
  assert.equal(protects('release/**', 'release/a/b'), true);
  assert.equal(protects('main', 'mainline'), false);
});

const data = { owner: 'o', repos: [{ owner: 'o', name: 'r', private: true, defaultBranch: 'main', protections: [], cards: [],
  branches: [br({ name: 'main' }), br({ name: 'claude/done' }), br({ name: 'codex/old', aheadBy: 4 })] }] };

test('the list sorts delete, ask, keep, and the page data leaves out the main branches and stays private', () => {
  const r = analyze(data, { now: NOW });
  assert.deepEqual(r.items.map((i) => [i.branch, i.group]), [['claude/done', 'delete'], ['codex/old', 'ask'], ['main', 'keep']]);
  assert.deepEqual(r.counts, { delete: 1, ask: 1, keep: 1 });
  assert.match(r.items[0].url, /^https:\/\/github\.com\/o\/r\/compare\/main\.\.\.claude\/done$/);
  const js = pageData(r, { owner: 'o', checked: ago(0), repoCount: 1 });
  assert.match(js, new RegExp(`^// Written by ${LABEL.replace(/\./g, '\\.')} on this PC\\. Private: never commit it\\.\\nwindow\\.githubAquariumBranchSweeper = \\{`));
  assert.ok(!js.includes('"branch":"main"'));
});

test('a plan starts with only the safe rows ticked and can never delete a "keep" row', () => {
  const plan = makePlan(analyze(data, { now: NOW }), { owner: 'o', checked: ago(0) });
  assert.equal(plan.schema, PLAN_SCHEMA);
  assert.deepEqual(plan.rows.filter((r) => r.delete).map((r) => r.branch), ['claude/done']);
  plan.rows.forEach((r) => { r.delete = true; });
  const { go, refused } = checkPlan(plan, { owner: 'o' });
  assert.deepEqual(go.map((r) => r.branch), ['claude/done', 'codex/old']);
  assert.deepEqual(refused.map((r) => [r.branch, r.refused]), [['main', 'it is a "keep" branch']]);
  assert.equal(checkPlan({ ...plan, rows: plan.rows.map((r) => ({ ...r, owner: 'someone-else' })) }, { owner: 'o' }).go.length, 0, 'never another account');
  assert.equal(checkPlan({ ...plan, rows: [{ ...plan.rows[0], branch: '../x' }] }, { owner: 'o' }).go.length, 0);
  const big = { ...plan, rows: Array.from({ length: LIMITS.maxDeletes + 1 }, (_, i) => ({ ...plan.rows[0], branch: `claude/b${i}` })) };
  assert.throws(() => checkPlan(big, { owner: 'o' }), /at most 200/);
});

/** A pretend GitHub: answers the sweeper's queries from `branches` for one repo (its name and number now: a renamed
 *  repo answers under its new name), records every write. */
function fakeGitHub(branches, { name = 'r', id = 7, issues } = {}) {
  const writes = [];
  const fetchFn = async (url, init) => {
    const reply = (status, body) => ({ ok: status < 300, status, json: async () => body, text: async () => (body ? JSON.stringify(body) : '') });
    if (url.endsWith('/graphql')) {
      const { query } = JSON.parse(init.body);
      assert.ok(!/mutation/.test(query), 'checking never writes');
      if (/compare/.test(query)) return reply(200, { data: Object.fromEntries(branches.filter((b) => b.name !== 'main').map((b, k) => [`c${k}`, { ref: { compare: { aheadBy: b.aheadBy } } }])) });
      return reply(200, { data: { r0: { name, databaseId: id, isPrivate: true, defaultBranchRef: { name: 'main' }, branchProtectionRules: { nodes: [] }, cards: null,
        ...(issues ? { issues: { totalCount: issues.total ?? issues.nodes.length, nodes: issues.nodes } } : {}),
        refs: { pageInfo: { hasNextPage: false }, nodes: branches.map((b) => ({ name: b.name, target: { oid: b.sha, committedDate: b.committedDate }, associatedPullRequests: { nodes: [] } })) } } } });
    }
    writes.push([init.method, url, init.body || null]);
    return reply(init.method === 'DELETE' ? 204 : 201, null);
  };
  return { fetchFn, writes };
}

test('deleting re-checks each branch, does nothing without --yes, and writes the undo line before the delete', async () => {
  const plan = { schema: PLAN_SCHEMA, rows: [
    { delete: true, group: 'delete', owner: 'o', repo: 'r', branch: 'claude/done', sha: SHA },
    { delete: true, group: 'delete', owner: 'o', repo: 'r', branch: 'claude/moved', sha: SHA },
    { delete: true, group: 'delete', owner: 'o', repo: 'r', branch: 'claude/gone', sha: SHA },
  ] };
  const live = [br({ name: 'main' }), br({ name: 'claude/done' }), br({ name: 'claude/moved', sha: NEW })];
  const undoLog = join(mkdtempSync(join(tmpdir(), 'sweeper-')), 'undo.jsonl');
  const dry = fakeGitHub(live);
  const d = await apply('t', plan, { owner: 'o', undoLog, now: NOW, fetchFn: dry.fetchFn });
  assert.equal(dry.writes.length, 0, 'a dry run changes nothing');
  assert.deepEqual(d.done.map((r) => r.branch), ['claude/done']);
  assert.deepEqual(d.skipped.map((r) => [r.branch, r.skipped]).sort(), [['claude/gone', 'it is gone already'], ['claude/moved', 'it has new commits since the plan was made']]);
  const real = fakeGitHub(live);
  const r = await apply('t', plan, { owner: 'o', yes: true, undoLog, now: NOW, fetchFn: real.fetchFn });
  assert.deepEqual(real.writes, [['DELETE', 'https://api.github.com/repos/o/r/git/refs/heads/claude/done', null]]);
  assert.equal(r.done.length, 1);
  const line = JSON.parse(readFileSync(undoLog, 'utf8').trim());
  assert.deepEqual([line.repo, line.branch, line.sha], ['r', 'claude/done', SHA]);
  // A branch that became "keep" since the plan (someone pushed to it today) is left alone.
  const busy = fakeGitHub([br({ name: 'claude/done', committedDate: ago(0), aheadBy: 1 })]);
  const b = await apply('t', { ...plan, rows: [plan.rows[0]] }, { owner: 'o', yes: true, undoLog, now: NOW, fetchFn: busy.fetchFn });
  assert.equal(busy.writes.length, 0);
  assert.match(b.skipped[0].skipped, /^it is "keep" now/);
  // Undo puts it back at the same commit.
  const back = fakeGitHub([]);
  const u = await undo('t', [line], { owner: 'o', yes: true, fetchFn: back.fetchFn });
  assert.equal(u.done.length, 1);
  assert.deepEqual(back.writes, [['POST', 'https://api.github.com/repos/o/r/git/refs', JSON.stringify({ ref: 'refs/heads/claude/done', sha: SHA })]]);
});

// Astra's keep list (2026-11-17): a branch she decided to keep never goes into a delete plan again. On 2026-11-14 the
// sweeper deleted three branches she had decided to keep, because nothing told it so (card 364). The real list names
// private repos and stays on her PC; these names are made up.
const KEPT = { owner: 'o', repo: 'r', branch: 'claude/kept', why: 'Astra 2026-11-14: these branches stay. Restored 2026-11-16.', date: '2026-11-14', sha: SHA };
const keepText = (keep = [KEPT]) => JSON.stringify({ schema: KEEP_SCHEMA, keep });
const HER_REASON = `On Astra's keep list: ${KEPT.why}`;
/** One repo as collect() reads it: main, a kept branch that would be "delete" without the list, and a done branch. */
const listed = (id) => ({ owner: 'o', repos: [{ owner: 'o', name: 'r', ...(id ? { id } : {}), private: true, defaultBranch: 'main', protections: [], cards: [],
  branches: [br({ name: 'main', committedDate: ago(90) }), br({ name: 'claude/kept', committedDate: ago(40), prs: [merged()] }), br({ name: 'claude/done' })] }] });
const tmpLog = () => join(mkdtempSync(join(tmpdir(), 'sweeper-')), 'undo.jsonl');

test('a branch on Astra\'s keep list is "keep" with her reason, before every rule that would delete it', () => {
  const keep = parseKeepList(keepText());
  const at = { owner: 'o', repo: 'r', keep };
  // Merged with nothing added after, and all its work on main: both are "delete" without the list.
  assert.deepEqual(v({ name: 'claude/kept', aheadBy: 3, prs: [merged()] }, at), { group: 'keep', why: HER_REASON, kept: true });
  assert.equal(v({ name: 'claude/kept', aheadBy: 0 }, at).group, 'keep');
  assert.equal(v({ name: 'claude/kept', aheadBy: 2, prs: [{ number: 5, state: 'CLOSED', merged: false }] }, at).group, 'keep', 'never "ask" either');
  assert.equal(v({ name: 'claude/kept', aheadBy: 0 }, { ...at, owner: 'O', repo: 'R' }).group, 'keep', 'owner and repo in any case, as GitHub reads them');
  // Only that branch, in that repo, on that account.
  assert.equal(v({ name: 'claude/Kept', aheadBy: 0 }, at).group, 'delete', 'a branch name is exact');
  assert.equal(v({ name: 'claude/kept', aheadBy: 0 }, { ...at, repo: 'other' }).group, 'delete');
  assert.equal(v({ name: 'claude/kept', aheadBy: 0 }, { ...at, owner: 'someone-else' }).group, 'delete');
  assert.equal(v({ name: 'claude/kept', aheadBy: 0 }).group, 'delete', 'no list, nothing kept by it');
  assert.equal(keptBy(keep, { owner: 'O', repo: 'r', branch: 'claude/kept' }), keep[0]);
  assert.equal(keptBy(keep, { owner: 'o', repo: 'r', branch: 'claude/other' }), null);
});

test('the keep list must be whole: no file yet is an empty list, and anything wrong in it stops the sweeper', () => {
  assert.equal(KEEP_FILE, 'branch-sweeper-keep-20261117.json');
  const dir = mkdtempSync(join(tmpdir(), 'sweeper-keep-'));
  const file = join(dir, KEEP_FILE);
  assert.deepEqual(readKeepList(file), [], 'a farm with no keep list yet');
  writeFileSync(file, String.fromCharCode(0xfeff) + keepText()); // Notepad saves a byte-order mark
  assert.deepEqual(readKeepList(file), [KEPT]);
  assert.deepEqual(parseKeepList(keepText([{ ...KEPT, sha: undefined }])).map((k) => 'sha' in k), [false], 'the commit is optional');
  assert.throws(() => parseKeepList('{ "schema": '), /is not valid JSON/);
  assert.throws(() => parseKeepList(JSON.stringify({ keep: [KEPT] })), /is not a branch-sweeper keep list/);
  for (const [field, value] of [['owner', ''], ['repo', 'a b'], ['repo_id', '7'], ['repo_id', -1], ['repo_id', 1.5], ['branch', '../x'], ['why', ' '], ['date', '11/14/2026'], ['sha', 'abc']]) {
    assert.throws(() => parseKeepList(keepText([KEPT, { ...KEPT, [field]: value }])), new RegExp(`entry 2: its ${field}`), `${field} ${value}`);
  }
  assert.deepEqual(parseKeepList(keepText([{ ...KEPT, repo_id: 7 }]))[0].repo_id, 7);
  // --apply reads it with `required`: a list that went missing stops the deleting, where a check just has none.
  assert.throws(() => readKeepList(join(dir, 'gone.json'), { required: true }), /is missing, and nothing is deleted without it/);
  assert.deepEqual(readKeepList(join(dir, 'gone.json')), []);
});

test('a renamed repo keeps its kept branches: an entry with the repo\'s number matches it under any name', () => {
  const keep = parseKeepList(keepText([{ ...KEPT, repo: 'old-name', repo_id: 7 }]));
  assert.equal(v({ name: 'claude/kept', aheadBy: 0 }, { owner: 'o', repo: 'r', repoId: 7, keep }).group, 'keep');
  assert.equal(v({ name: 'claude/kept', aheadBy: 0 }, { owner: 'o', repo: 'r', repoId: 8, keep }).group, 'delete', 'another repo, another number');
  assert.equal(v({ name: 'claude/kept', aheadBy: 0 }, { owner: 'o', repo: 'old-name', repoId: 8, keep }).group, 'keep', 'the name still counts');
  const row = { delete: true, group: 'delete', owner: 'o', repo: 'r', repo_id: 7, branch: 'claude/kept', sha: SHA };
  assert.deepEqual(checkPlan({ schema: PLAN_SCHEMA, rows: [row] }, { owner: 'o', keep }).refused.map((x) => x.branch), ['claude/kept']);
  const r = analyze(listed(7), { now: NOW, keep });
  assert.equal(makePlan(r, { owner: 'o', checked: ago(0) }).rows.find((x) => x.branch === 'claude/kept').repo_id, 7, 'plans carry the number');
  assert.deepEqual(keepNotes(keep, r),
    ['Astra\'s keep list names o/old-name claude/kept; that repo is now o/r (found by its number): change the entry\'s owner and repo.']);
});

test('a plan made before a rename cannot delete a kept branch: --apply checks the repo under the name GitHub gives now', async () => {
  // The plan says "r"; the repo is "renamed" now (GitHub answers the old name with it); the list names the new name.
  const keep = parseKeepList(keepText([{ ...KEPT, repo: 'renamed' }]));
  const old = { schema: PLAN_SCHEMA, rows: [{ delete: true, group: 'delete', owner: 'o', repo: 'r', branch: 'claude/kept', sha: SHA }] };
  assert.equal(checkPlan(old, { owner: 'o', keep }).go.length, 1, 'the plan alone cannot tell');
  const gh = fakeGitHub([br({ name: 'claude/kept' })], { name: 'renamed' });
  const a = await apply('t', old, { owner: 'o', yes: true, undoLog: tmpLog(), now: NOW, keep, fetchFn: gh.fetchFn });
  assert.deepEqual([gh.writes, a.skipped.map((x) => x.skipped)], [[], [`it is "keep" now: ${HER_REASON}`]]);
  // A branch that is not kept is deleted under the repo's name now, and its undo line says that name.
  const log = tmpLog();
  const done = fakeGitHub([br({ name: 'claude/done' })], { name: 'renamed' });
  await apply('t', { ...old, rows: [{ ...old.rows[0], branch: 'claude/done' }] }, { owner: 'o', yes: true, undoLog: log, now: NOW, keep, fetchFn: done.fetchFn });
  assert.deepEqual(done.writes, [['DELETE', 'https://api.github.com/repos/o/renamed/git/refs/heads/claude/done', null]]);
  assert.equal(JSON.parse(readFileSync(log, 'utf8')).repo, 'renamed');
});

test('the list, the page and the plan show a kept branch as "keep" with her reason, her branches first', () => {
  const keep = parseKeepList(keepText());
  const r = analyze(listed(), { now: NOW, keep });
  assert.deepEqual(r.items.map((i) => [i.branch, i.group]), [['claude/done', 'delete'], ['claude/kept', 'keep'], ['main', 'keep']], 'before the older main branch');
  const row = r.items.find((i) => i.branch === 'claude/kept');
  assert.deepEqual([row.why, row.kept], [HER_REASON, true]);
  assert.equal(r.items.find((i) => i.branch === 'main').kept, undefined);
  assert.match(toMarkdown(r, { owner: 'o', checked: ago(0), repoCount: 1 }), /\| 1 \| r \(private\) \| `claude\/kept` \| On Astra's keep list: Astra 2026-11-14: these branches stay\. Restored 2026-11-16\. \|/);
  const js = pageData(r, { owner: 'o', checked: ago(0), repoCount: 1 });
  const page = JSON.parse(js.slice(js.indexOf(' = ') + 3, js.lastIndexOf(';')));
  assert.deepEqual(page.items.map((i) => [i.branch, i.group, i.why]), [['claude/done', 'delete', 'Everything on it is already on main.'], ['claude/kept', 'keep', HER_REASON]]);
  assert.deepEqual(page.counts, { delete: 1, ask: 0, keep: 1 }, 'the main branch is left out, her branch is not');
  const plan = makePlan(r, { owner: 'o', checked: ago(0) });
  assert.deepEqual(plan.rows.filter((x) => x.delete).map((x) => x.branch), ['claude/done'], 'a kept row starts unticked');
  assert.match(plan.how, /keep list/);
});

test('--apply refuses a kept branch like any other "keep" row, even from a plan made before she listed it', async () => {
  const keep = parseKeepList(keepText());
  // A plan made with the list: ticking the kept row does not help.
  const plan = makePlan(analyze(listed(), { now: NOW, keep }), { owner: 'o', checked: ago(0) });
  plan.rows.forEach((x) => { x.delete = true; });
  const checked = checkPlan(plan, { owner: 'o', keep });
  assert.deepEqual(checked.go.map((x) => x.branch), ['claude/done']);
  assert.deepEqual(checked.refused.map((x) => [x.branch, x.refused]), [['claude/kept', `it is on Astra's keep list: ${KEPT.why}`], ['main', 'it is a "keep" branch']]);
  // The plan of 2026-11-14 said "delete" before the list existed: refused before GitHub is asked anything.
  const old = { schema: PLAN_SCHEMA, rows: [
    { delete: true, group: 'delete', owner: 'o', repo: 'r', branch: 'claude/kept', sha: SHA },
    { delete: true, group: 'delete', owner: 'o', repo: 'r', branch: 'claude/done', sha: SHA },
  ] };
  const gh = fakeGitHub([br({ name: 'main' }), br({ name: 'claude/kept' }), br({ name: 'claude/done' })]);
  const undoLog = join(mkdtempSync(join(tmpdir(), 'sweeper-')), 'undo.jsonl');
  const a = await apply('t', old, { owner: 'o', yes: true, undoLog, now: NOW, keep, fetchFn: gh.fetchFn });
  assert.deepEqual(gh.writes, [['DELETE', 'https://api.github.com/repos/o/r/git/refs/heads/claude/done', null]], 'only the branch that is not kept');
  assert.deepEqual(a.skipped.map((x) => [x.branch, x.skipped]), [['claude/kept', `it is on Astra's keep list: ${KEPT.why}`]]);
  assert.deepEqual(readFileSync(undoLog, 'utf8').trim().split('\n').map((l) => JSON.parse(l).branch), ['claude/done'], 'no undo line for a branch it left alone');
  // Its dry run says the same, and the same branch with the list gone would be deleted: the list is what keeps it.
  const one = { ...old, rows: [old.rows[0]] };
  const dry = await apply('t', one, { owner: 'o', undoLog, now: NOW, keep, fetchFn: fakeGitHub([br({ name: 'claude/kept' })]).fetchFn });
  assert.deepEqual([dry.done.length, dry.skipped.map((x) => x.branch)], [0, ['claude/kept']]);
  const none = await apply('t', one, { owner: 'o', undoLog, now: NOW, fetchFn: fakeGitHub([br({ name: 'claude/kept' })]).fetchFn });
  assert.deepEqual(none.done.map((x) => [x.branch, x.dryRun]), [['claude/kept', true]]);
});

test('a kept branch that is not on GitHub any more is reported, so a renamed repo or a lost branch is noticed', () => {
  const keep = parseKeepList(keepText([KEPT, { ...KEPT, branch: 'claude/lost' }, { ...KEPT, repo: 'renamed' }]));
  const r = analyze(listed(), { now: NOW, keep });
  assert.deepEqual(keepNotes(keep, r), [
    'Astra\'s keep list names o/r claude/lost, and GitHub has no such branch (deleted, or its repo renamed): check that entry.',
    'Astra\'s keep list names o/renamed claude/kept, and GitHub has no such branch (deleted, or its repo renamed): check that entry.',
  ]);
  assert.deepEqual(keepNotes([], r), []);
});

test('GitHub Aquarium\'s page has the branch-sweeper tool box with made-up examples, and the map lists the tool', () => {
  const page = readFileSync(new URL('../apps/pet-programs/github-goldfish-20261018.html', import.meta.url), 'utf8');
  assert.match(page, /<div class="toolbox branch-sweeper">/);
  assert.match(page, /id="branch-sweeper"/);
  assert.match(page, /<script type="application\/json" id="branch-sweeper-examples">/);
  assert.equal((page.match(/toolbox-name" aria-expanded="true">branch-sweeper</g) || []).length, 1, 'listed once, not again in the plain tool list');
  const map = JSON.parse(readFileSync(new URL('../system-map.json', import.meta.url), 'utf8'));
  const node = map.nodes.find((n) => n.id === 'branch-sweeper');
  assert.deepEqual([node.of, node.type, node.label], ['program-2', 'tool', LABEL]);
  assert.ok(map.access.grants.some((g) => g.subjects.includes('id:branch-sweeper') && g.w === 'yes' && g.status === 'written'), 'its write grant is asked for, not enforced');
});

// --local (finding D9, card 511 P3, 2026-12-02): "The branch sweeper only sees GitHub". These run real git on a pretend
// clone in a temporary folder: origin is a made-up GitHub address that is never contacted, origin/main is set by hand,
// and git's global and system settings are left out, so this PC's own git setup changes nothing here.
const LOCAL_KEEP = [{ owner: 'o', repo: 'r', branch: 'claude/kept', why: 'Astra: keep it (a made-up reason).', date: '2026-11-17' }];
const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();

function makeClone() {
  const dir = mkdtempSync(join(tmpdir(), 'sweeper-local-'));
  const folder = join(dir, 'r');
  mkdirSync(folder);
  const env = { ...process.env, GIT_CONFIG_GLOBAL: join(dir, 'no-global-git-config'), GIT_CONFIG_NOSYSTEM: '1',
    GIT_AUTHOR_NAME: 'Sweeper test', GIT_AUTHOR_EMAIL: 'sweeper-test', GIT_COMMITTER_NAME: 'Sweeper test', GIT_COMMITTER_EMAIL: 'sweeper-test' };
  const git = (args, when) => execFileSync('git', ['-C', folder, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: when ? { ...env, GIT_AUTHOR_DATE: when, GIT_COMMITTER_DATE: when } : env }).trim();
  const commit = (message, when) => { git(['commit', '-q', '--allow-empty', '-m', message], when); return git(['rev-parse', 'HEAD']); };
  git(['init', '-q', '-b', 'main']);
  git(['remote', 'add', 'origin', 'https://github.com/o/r.git']);
  const old = daysAgo(40); // one moment, so the order below is by name where the commit date is the same
  const A = commit('A', old), B = commit('B', old);
  git(['checkout', '-q', '-b', 'codex/unmerged']);
  const C = commit('C: work that is only on this PC', daysAgo(30));
  git(['checkout', '-q', 'main']);
  const E = commit('E', daysAgo(1));
  git(['update-ref', 'refs/remotes/origin/main', E]);
  git(['symbolic-ref', 'refs/remotes/origin/HEAD', 'refs/remotes/origin/main']);
  for (const [name, at] of [['claude/done', A], ['claude/merged-tip', B], ['claude/fresh', E], ['claude/kept', A], ['gh-pages', A], ['release/1.0', A],
    ['claude/odd+name', A], ['claude/in-worktree', A], ['claude/gone-worktree', A]]) git(['branch', name, at]);
  git(['worktree', 'add', '-q', join(dir, 'wt'), 'claude/in-worktree']);
  git(['worktree', 'add', '-q', join(dir, 'wt-gone'), 'claude/gone-worktree']);
  rmSync(join(dir, 'wt-gone'), { recursive: true, force: true }); // git now calls that worktree prunable
  git(['checkout', '-q', '-b', 'claude/here', A]);
  return { dir, folder, git, env, A, B, C, E };
}

test('--local: only branches all on origin/main go; the checked-out, worktree, unmerged, kept and newest ones stay', () => {
  const { folder, A, B, C, E } = makeClone();
  const data = sweeper.readLocal(folder);
  assert.deepEqual([data.base, data.baseSha, data.head, data.github], ['main', E, 'claude/here', { owner: 'o', repo: 'r' }]);
  assert.deepEqual(data.worktrees.map((w) => [w.branch, w.prunable]), [['claude/here', false], ['claude/in-worktree', false], ['claude/gone-worktree', true]]);
  assert.deepEqual(data.branches.find((b) => b.name === 'codex/unmerged'), { name: 'codex/unmerged', sha: C, committedDate: data.branches.find((b) => b.name === 'codex/unmerged').committedDate, merged: false, aheadBy: 1 });
  const r = sweeper.analyzeLocal(data, { keep: LOCAL_KEEP });
  assert.deepEqual(r.items.map((i) => [i.branch, i.group, i.reason]), [
    ['claude/done', 'delete', 'merged'], ['claude/merged-tip', 'delete', 'merged'],
    ['claude/kept', 'keep', 'keep-list'],
    // then oldest first, by name when the commit is the same
    ['claude/gone-worktree', 'keep', 'worktree'], ['claude/here', 'keep', 'checked-out'], ['claude/in-worktree', 'keep', 'worktree'], ['claude/odd+name', 'keep', 'name'],
    ['gh-pages', 'keep', 'publish'], ['release/1.0', 'keep', 'release'], ['codex/unmerged', 'keep', 'not-merged'],
    ['claude/fresh', 'keep', 'recent'], ['main', 'keep', 'main'],
  ]);
  assert.deepEqual([r.items[0].sha, r.items[1].sha], [A, B]);
  assert.deepEqual(r.counts, { delete: 2, keep: 10 });
  assert.deepEqual(r.reasons, { 'keep-list': 1, main: 1, 'checked-out': 1, worktree: 2, publish: 1, release: 1, name: 1, 'not-merged': 1, recent: 1 });
  const why = (b) => r.items.find((i) => i.branch === b).why;
  assert.equal(why('claude/done'), 'Everything on it is already on origin/main.');
  assert.equal(why('claude/kept'), `On Astra's keep list: ${LOCAL_KEEP[0].why}`);
  assert.equal(why('codex/unmerged'), '1 commit not on origin/main: it is not fully merged.');
  assert.match(why('claude/gone-worktree'), /^It is checked out in the worktree .*wt-gone \(its folder is gone: git worktree prune frees it\)\.$/);
  assert.equal(why('claude/fresh'), 'Its newest commit is from 1 day ago: a chat may have just made it.');
  assert.equal(why('main'), 'It is the main branch (main).');
  assert.equal(sweeper.analyzeLocal(data).items.find((i) => i.branch === 'claude/kept').group, 'delete', 'without the keep list it would go');
  const md = sweeper.toMarkdownLocal(r, { folder: data.folder, repo: 'o/r', base: 'main', baseDate: data.baseDate, checked: daysAgo(0) });
  assert.match(md, /^# Local branches: delete or keep\n/);
  assert.match(md, /## Safe to delete \(2\)\n\n\| # \| Branch \| Why \| Last commit \|\n\|--:\|---\|---\|---\|\n\| 1 \| `claude\/done` \| Everything on it is already on origin\/main\. \|/);
  assert.match(md, /## Keep \(10\)/);
  assert.doesNotMatch(md, /## Ask Astra/);
  assert.equal(sweeper.localSummary(r, { folder: 'r' }), "branch-sweeper --local: 12 branches in r. Safe to delete 2 · keep 10 (on Astra's keep list 1 · the main branch 1 · checked out here 1 · checked out in a worktree 2 · publishing 1 · release 1 · a name --undo could not put back 1 · not fully merged 1 · a commit from the last 7 days 1).");
  assert.ok(sweeper.readLocal(folder).branches.length === 12, 'checking changed nothing');
});

test('--local deleting: re-checks each branch, writes the undo line first, and git branch <name> <sha> puts it back', async () => {
  const { dir, folder, git, A, C, E } = makeClone();
  const data = sweeper.readLocal(folder);
  const rows = sweeper.analyzeLocal(data, { keep: LOCAL_KEEP }).items;
  const go = rows.filter((i) => i.group === 'delete');
  const has = (b) => git(['branch', '--list', b]) !== '';
  const dry = sweeper.deleteLocal(data, go, {});
  assert.deepEqual(dry.done.map((x) => [x.branch, x.dryRun]), [['claude/done', true], ['claude/merged-tip', true]]);
  assert.ok(has('claude/done') && has('claude/merged-tip'), 'a dry run deletes nothing');
  // Since the check: one branch moved, one is gone; a forged row for unmerged work, a kept one and a checked-out one.
  git(['branch', '-f', 'claude/merged-tip', E]);
  const forged = [...go,
    { branch: 'claude/vanished', sha: A, group: 'delete', why: 'made up' },
    { branch: 'codex/unmerged', sha: C, group: 'delete', why: 'made up' },
    { ...rows.find((i) => i.branch === 'claude/kept'), delete: true },
    { branch: 'claude/in-worktree', sha: A, group: 'delete', why: 'made up' }];
  const undoLog = join(dir, 'undo.jsonl');
  const d = sweeper.deleteLocal(data, forged, { apply: true, undoLog });
  assert.deepEqual(d.done.map((x) => x.branch), ['claude/done']);
  assert.deepEqual(d.skipped.map((x) => [x.branch, x.skipped.replace(/: .*/s, ':')]), [
    ['claude/merged-tip', 'it has new commits since it was checked'], ['claude/vanished', 'it is gone already'],
    ['codex/unmerged', 'it is not all on origin/main any more'], ['claude/kept', 'it is "keep":'], ['claude/in-worktree', 'git said:'],
  ]);
  assert.ok(!has('claude/done') && has('claude/merged-tip') && has('codex/unmerged') && has('claude/kept') && has('claude/in-worktree'), 'git itself refused the worktree branch');
  const lines = readFileSync(undoLog, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  assert.deepEqual(lines.map((l) => [l.branch, l.sha]), [['claude/done', A], ['claude/in-worktree', A]], 'each line is written before its delete');
  assert.deepEqual([lines[0].local, lines[0].folder, lines[0].origin, lines[0].label], [true, data.folder, 'o/r', LABEL]);
  assert.equal(lines[0].restore, `git -C "${data.folder}" branch claude/done ${A}`);
  // GitHub's --undo never makes a branch on GitHub from a local line.
  const gh = await undo('t', lines, { owner: 'o', yes: true, fetchFn: () => { throw new Error('must not ask GitHub'); } });
  assert.deepEqual(gh.skipped.map((x) => x.skipped.slice(0, 31)), ['a branch of a clone on this PC:', 'a branch of a clone on this PC:']);
  // --local --undo: only this clone's lines; one that exists already is left alone.
  const other = { ...lines[0], folder: join(dir, 'another-clone') };
  const u0 = sweeper.undoLocal(folder, [...lines, other, { branch: 'x', sha: A }], {});
  assert.deepEqual(u0.done.map((x) => [x.branch, x.dryRun]), [['claude/done', true]]);
  assert.deepEqual(u0.skipped.map((x) => x.skipped.slice(0, 22)), ['it exists already', 'it is from another clo', 'not a line of a local ']);
  assert.ok(!has('claude/done'), 'its dry run changes nothing');
  const u = sweeper.undoLocal(folder, lines, { apply: true });
  assert.deepEqual(u.done.map((x) => x.branch), ['claude/done']);
  assert.equal(git(['rev-parse', 'refs/heads/claude/done']), A, 'back at the same commit');
});

test('--local reads GitHub addresses and worktrees, and matches the keep list by origin or folder name', () => {
  assert.deepEqual(sweeper.githubRepoOf('https://github.com/findastra/astras-pet-os.git'), { owner: 'findastra', repo: 'astras-pet-os' });
  assert.deepEqual(sweeper.githubRepoOf('git@github.com:o/r.git'), { owner: 'o', repo: 'r' });
  assert.deepEqual(sweeper.githubRepoOf('https://github.com/o/r'), { owner: 'o', repo: 'r' });
  assert.equal(sweeper.githubRepoOf('https://example.com/o/r.git'), null);
  assert.equal(sweeper.githubRepoOf(null), null);
  assert.deepEqual(sweeper.parseWorktrees('worktree C:/a/r\nHEAD 1\nbranch refs/heads/main\n\nworktree C:/a/b c\nHEAD 2\ndetached\n\nworktree /x\nHEAD 3\nbranch refs/heads/claude/y\nprunable gitdir file points to non-existent location\n'),
    [{ path: 'C:/a/r', branch: 'main', prunable: false }, { path: 'C:/a/b c', branch: null, prunable: false }, { path: '/x', branch: 'claude/y', prunable: true }]);
  const keep = parseKeepList(keepText([{ ...KEPT, repo: 'Astras-Pet-OS' }]));
  assert.ok(sweeper.keptLocal(keep, { repo: 'astras-pet-os', branch: 'claude/kept' }), 'by the origin\'s repo name, in any case');
  assert.ok(sweeper.keptLocal(keep, { repo: 'old-name', folderName: 'astras-pet-os', branch: 'claude/kept' }), 'or by the folder\'s name');
  assert.equal(sweeper.keptLocal(keep, { repo: 'astras-pet-os', branch: 'claude/Kept' }), null, 'the branch name is exact');
  assert.equal(sweeper.keptLocal(keep, { repo: 'other', folderName: 'other', branch: 'claude/kept' }), null);
  assert.equal(sweeper.denverStamp(Date.parse('2026-12-02T05:00:00Z')), '20261201', '10 PM in Denver is still the day before');
});

test('the command: --local needs no token, is a dry run unless --apply, refuses a repo that is not an animal, and --undo puts back', () => {
  const { dir, folder, git, A, B } = makeClone();
  const home = join(dir, 'home');
  const data = join(home, 'Documents', "Astra's PetOS Data", 'github-aquarium');
  mkdirSync(data, { recursive: true });
  const script = fileURLToPath(new URL('../scripts/branch-sweeper-20261114.mjs', import.meta.url));
  // --local is answered before any token is looked up, so it never asks GitHub anything (and a copy of the command
  // without --local is stopped here, before it could start a real check of GitHub).
  const src = readFileSync(script, 'utf8');
  const localAt = src.indexOf("if (args.includes('--local'))"), tokenAt = src.indexOf('const t = token();');
  assert.ok(localAt > 0 && tokenAt > localAt, '--local comes before the GitHub token');
  const env = { ...process.env, HOME: home, USERPROFILE: home, GIT_CONFIG_GLOBAL: join(dir, 'no-global-git-config'), GIT_CONFIG_NOSYSTEM: '1' };
  for (const k of ['SWEEPER_TOKEN', 'GITHUB_TOKEN', 'GH_TOKEN']) delete env[k];
  const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', env });
  const has = (b) => git(['branch', '--list', b]) !== '';
  const dry = run('--local', folder);
  assert.equal(dry.status, 0, dry.stderr);
  assert.match(dry.stdout, /^# Local branches: delete or keep\n/);
  assert.match(dry.stdout, /## Safe to delete \(3\)/, 'no keep list on this pretend PC: claude/kept goes too');
  assert.match(dry.stderr, /keep list: none, no file at /);
  assert.match(dry.stderr, /branch-sweeper --local: 12 branches in .*\. Safe to delete 3 · keep 9 /);
  assert.match(dry.stderr, /Dry run: nothing changed\. Add --apply/);
  assert.ok(has('claude/done') && has('claude/kept'));
  const noList = run('--local', folder, '--apply');
  assert.equal(noList.status, 1);
  assert.match(noList.stderr, /is missing, and nothing is deleted without it/);
  writeFileSync(join(data, KEEP_FILE), JSON.stringify({ schema: KEEP_SCHEMA, keep: LOCAL_KEEP }));
  const notAnimal = run('--local', folder, '--apply');
  assert.equal(notAnimal.status, 1);
  assert.match(notAnimal.stderr, /Animal guard: refusing to delete branches in a clone of "o\/r"\..* Nothing was deleted\./);
  assert.equal(run('--local', folder, '--apply', 'plan.json').status, 1, '--apply takes no plan with --local');
  assert.ok(has('claude/done'), 'nothing deleted by the refusals');
  // A clone of the farm's own hub is an animal (its folder is still named "r", so the keep list still finds claude/kept).
  const registry = JSON.parse(readFileSync(new URL('../pets.json', import.meta.url), 'utf8'));
  git(['remote', 'set-url', 'origin', `https://github.com/${farmOwner(registry)}/${registry.hub}.git`]);
  const go = run('--local', folder, '--apply');
  assert.equal(go.status, 0, go.stderr);
  assert.match(go.stderr, /keep list: 1 branch Astra keeps, 1 found in this clone/);
  assert.match(go.stderr, /Done: 2 deleted, 0 skipped\./);
  assert.ok(!has('claude/done') && !has('claude/merged-tip') && has('claude/kept') && has('claude/here') && has('main'));
  const undoLog = join(data, `branch-sweeper-local-undo-${sweeper.denverStamp()}.jsonl`);
  assert.ok(existsSync(undoLog), 'the undo log is on this (pretend) PC, next to the keep list');
  assert.match(go.stderr, /put them back: npm run branch-sweeper -- --local ".*" --undo ".*" --apply/);
  const back0 = run('--local', folder, '--undo', undoLog);
  assert.match(back0.stderr, /Dry run \(nothing changed; add --apply\): 2 put back, 0 skipped\./);
  assert.ok(!has('claude/done'));
  const back = run('--local', folder, '--undo', undoLog, '--apply');
  assert.match(back.stderr, /Done: 2 put back, 0 skipped\./);
  assert.deepEqual([git(['rev-parse', 'refs/heads/claude/done']), git(['rev-parse', 'refs/heads/claude/merged-tip'])], [A, B]);
});
