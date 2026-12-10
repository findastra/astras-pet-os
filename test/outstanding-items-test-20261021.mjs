// GitHub Aquarium's outstanding-items and the Pets Board (Astra, 2026-10-21: "Can we get the GitHub goldfish to check
// the outstanding items on GitHub?", then all recommended in findastra/github-goldfish card 006). The list is sorted by
// the merge-order rank, says who acts on each item, never changes GitHub, and stays on Astra's PC: the panel and the
// Pets Board read one fixed file there and show made-up examples anywhere else. Claude Opus 5.5, 2026-10-21.
// A card named after its pull request is read by that pull request's state, not its wording (finding A4 in AI
// Dashund's agent workflow list, card 511 P3): Claude Opus 5.5, 2026-12-02.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { analyze, boardSnapshot, cardNeed, cardTitles, collect, graphql, pageData, petRows, prState, toMarkdown, BOARD_DATA_PATH, BOARD_SCHEMA, GROUPS, LABEL, PAGE_DATA_PATH, SCHEMA, STALE_DAYS, WAITING_LABEL } from '../scripts/outstanding-items-20261021.mjs';
import { BOARD_DATA_PATH as CONNECTOR_BOARD_PATH, BOARD_SCHEMA as CONNECTOR_BOARD_SCHEMA } from '../mcp/farm-data-20261026.mjs';
import { readSpawnerSources, spawnerFiles, spawnerPages, pagePath, DIR, ASSETS, PET_BOXES, OUTSTANDING_EXAMPLES, OUTSTANDING_GROUPS, OUTSTANDING_TOOL_IDS, OUTSTANDING_BOARD } from '../scripts/pet-program-pages-20261018.mjs';
import { systemMapData } from '../scripts/system-map-20261012.mjs';

const root = fileURLToPath(new URL('..', import.meta.url)).replace(/[\\/]$/, '');
const read = (f) => readFileSync(`${root}/${f}`, 'utf8');
const NOW = Date.parse('2026-10-21T20:00:00Z');
const pr = (o) => ({ number: 1, title: 'A change', url: 'https://github.com/o/r/pull/1', headRefName: 'claude/x', baseRefName: 'main', isDraft: false, mergeable: 'MERGEABLE', checks: 'SUCCESS', createdAt: '2026-10-20T00:00:00Z', updatedAt: '2026-10-21T00:00:00Z', ...o });
const repo = (o) => ({ owner: 'o', name: 'r', private: false, defaultBranch: 'main', prs: [], branches: [], cards: [], jobs: [], ...o });
const one = (r) => analyze({ owner: 'o', repos: [repo(r)] }, { now: NOW }).items;

test('a pull request reads as ready, stacked, conflict, checks failing, checking or draft', () => {
  assert.equal(prState(pr()), 'ready');
  assert.equal(prState(pr({ baseRefName: 'codex/feature' }), 'main'), 'stacked');
  assert.equal(prState(pr({ baseRefName: 'codex/feature' })), 'ready', 'without the default branch, nothing is called stacked');
  assert.equal(prState(pr({ mergeable: 'CONFLICTING' }), 'main'), 'conflict');
  assert.equal(prState(pr({ checks: 'FAILURE' }), 'main'), 'checks failing');
  assert.equal(prState(pr({ mergeable: 'UNKNOWN' }), 'main'), 'checking');
  assert.equal(prState(pr({ isDraft: true }), 'main'), 'draft');
});

test('each item says who acts: you, a chat, close? or nobody yet', () => {
  const group = (o) => one({ prs: [pr(o)] })[0].group;
  assert.equal(group({}), 'you');
  assert.equal(group({ mergeable: 'CONFLICTING' }), 'chat');
  assert.equal(group({ checks: 'ERROR' }), 'chat');
  assert.equal(group({ baseRefName: 'claude/base' }), 'chat');
  assert.equal(group({ mergeable: 'UNKNOWN' }), 'info');
  assert.equal(group({ isDraft: true }), 'info');
  assert.equal(group({ updatedAt: new Date(NOW - (STALE_DAYS + 1) * 86400000).toISOString() }), 'close');
  assert.equal(group({ updatedAt: new Date(NOW - (STALE_DAYS - 1) * 86400000).toISOString() }), 'you', 'a month is the line for stale');
  assert.deepEqual(GROUPS.map(([g]) => g), ['broken', 'you', 'chat', 'close', 'info']);
});

test('the order is the merge-order rank: security, broken jobs, what others build on, oldest first, stale last', () => {
  const items = analyze({ owner: 'o', repos: [repo({
    prs: [
      pr({ number: 5, title: 'Newer change', createdAt: '2026-10-20T00:00:00Z' }),
      pr({ number: 4, title: 'Older change', createdAt: '2026-10-10T00:00:00Z' }),
      pr({ number: 3, title: 'Fix a security finding', createdAt: '2026-10-19T00:00:00Z' }),
      pr({ number: 2, title: 'The base', headRefName: 'claude/base', createdAt: '2026-10-18T00:00:00Z' }),
      pr({ number: 1, title: 'Built on the base', baseRefName: 'claude/base', createdAt: '2026-10-11T00:00:00Z' }),
      pr({ number: 9, title: 'Forgotten', updatedAt: '2026-09-01T00:00:00Z', createdAt: '2026-09-01T00:00:00Z' }),
    ],
    jobs: [{ name: 'Daily round', event: 'schedule', status: 'completed', conclusion: 'failure', url: 'https://github.com/o/r/actions/runs/1', createdAt: '2026-10-21T17:00:00Z' }],
  })] }, { now: NOW }).items;
  assert.deepEqual(items.map((i) => i.number || i.kind), ['job', 3, 2, 4, 5, 1, 9]);
  assert.equal(items[0].group, 'broken');
  assert.equal(items.find((i) => i.number === 2).note, 'other pull requests are built on it');
  assert.match(items.find((i) => i.number === 1).note, /built on claude\/base/);
});

test('jobs: only a finished run that failed on the default branch is broken', () => {
  const job = (o) => ({ name: 'Build', event: 'push', status: 'completed', conclusion: 'failure', url: 'https://github.com/o/r/actions/runs/2', createdAt: '2026-10-21T00:00:00Z', ...o });
  assert.equal(one({ jobs: [job()] }).length, 1);
  for (const o of [{ conclusion: 'success' }, { conclusion: 'cancelled' }, { conclusion: 'skipped' }, { status: 'in_progress', conclusion: null }]) assert.equal(one({ jobs: [job(o)] }).length, 0, JSON.stringify(o));
});

test('cards: only an open card that waits on the owner, with its own words as data', () => {
  assert.deepEqual(cardNeed('status: open (waiting on Astra: a name for the tool)\nfor: any\n---'), { status: 'open (waiting on Astra: a name for the tool)', need: 'a name for the tool' });
  assert.equal(cardNeed('status: open, waits on Astra: merge (#155)\nfor: any').need, 'merge (#155)');
  assert.equal(cardNeed('status: open (waiting on Astra: three decisions (slides))\nfor: any').need, 'three decisions (slides)');
  assert.ok(cardNeed('status: open\nfor: astra\n---'), 'a card for Astra waits on her');
  assert.equal(cardNeed('status: done 2026-10-20 (waiting on Astra earlier)\nfor: any'), null, 'done is done');
  assert.equal(cardNeed('status: open: any assistant\nfor: any'), null);
  assert.equal(cardNeed('no status line, waiting on Astra'), null);
  assert.deepEqual(cardTitles('| [066: Unity Stable notes](066-any-notes-20261021.md) | any | open |'), { '066-any-notes-20261021.md': '066: Unity Stable notes' });
  const items = one({ cards: [{ name: '066-any-notes-20261021.md', text: 'status: open, waits on Astra: three answers\nfor: any' }, { name: '065-any-done-20261020.md', text: 'status: done\nfor: any' }],
    cardsReadme: '| [066: Unity Stable notes](066-any-notes-20261021.md) | any | open |' });
  assert.equal(items.length, 1);
  assert.equal(items[0].group, 'you');
  assert.equal(items[0].title, '066: Unity Stable notes');
  assert.equal(items[0].url, 'https://github.com/o/r/blob/main/handoffs/066-any-notes-20261021.md');
});

// Finding A4 (card 511 P3, 2026-12-02): the list took cards at their word, so cards whose pull request merged weeks ago
// still showed as asks, and cards that say "waiting for Astra" (cards 273-287) never showed.
test('cards that say "waiting for Astra" wait on her too, and "Astra\'s merge" needs "merge"', () => {
  assert.equal(cardNeed('status: open (waiting for Astra: a name for the tool)\nfor: any')?.need, 'a name for the tool');
  assert.equal(cardNeed('status: open, waits for Astra\nfor: any')?.need, '');
  assert.equal(cardNeed('status: open (waiting for L4: an OK)\nfor: any')?.need, 'an OK');
  assert.equal(cardNeed('status: open (hub part waits on Astra\'s merge, rgbee part not started)\nfor: any')?.need, 'merge, rgbee part not started');
  assert.equal(cardNeed('status: done 2026-11-06 (waiting for Astra earlier)\nfor: any'), null, 'done is done');
  assert.equal(cardNeed('status: open: waiting for a chat\nfor: any'), null);
});

const MERGED_460 = { number: 460, state: 'MERGED', merged: true, mergedAt: '2026-11-29T03:10:00Z', url: 'https://github.com/o/r/pull/460', addedCard: true };
const CARD_460 = { name: '460-any-light-hive-server-20261128.md', text: 'status: open (hub part waits on Astra\'s merge)\nfor: any', pr: MERGED_460 };

test('a card named after its pull request goes to Close? once that pull request merged, saying when', () => {
  const result = analyze({ owner: 'o', repos: [repo({ cards: [CARD_460] })] }, { now: NOW });
  assert.deepEqual(result.counts, { broken: 0, you: 0, chat: 0, close: 1, info: 0 });
  const [card] = result.items;
  assert.equal(card.kind, 'card');
  assert.equal(card.group, 'close');
  assert.equal(card.rank, 5, 'with the stale pull requests, last');
  // 03:10 UTC on the 29th is the evening of the 28th in Denver.
  assert.equal(card.does, 'Close? Its pull request #460 merged on 2026-11-28: close the card or say what is left');
  assert.equal(card.note, 'merge', 'the card\'s own words stay beside it, as data');
  assert.deepEqual(card.pr, { number: 460, url: 'https://github.com/o/r/pull/460', mergedAt: '2026-11-29T03:10:00Z' });
  assert.ok(!('number' in card), 'the page and the Pets Board put "#number" only before a pull request\'s title');
  assert.equal(card.url, 'https://github.com/o/r/blob/main/handoffs/460-any-light-hive-server-20261128.md');
  const md = toMarkdown(result, { owner: 'o', checked: '2026-12-02T09:00:00Z', repoCount: 1, privateCount: 0 });
  assert.match(md, /## Waiting on you \(0\)/);
  assert.match(md, /## Close\? \(1\)\n\n\| # \| Do this \| What \| Repo \| Since \| Link \|\n\|--:\|---\|---\|---\|---\|---\|\n\| 1 \| Close\? Its pull request #460 merged on 2026-11-28: close the card or say what is left \| 460 any light hive server \(merge\) \| r \| 2026-11-28 \| https:\/\/github\.com\/o\/r\/blob\/main\/handoffs\/460-any-light-hive-server-20261128\.md \|/);
  const js = pageData(result, { owner: 'o', checked: '2026-12-02T09:00:00Z', repoCount: 1, privateCount: 0 }, []);
  assert.equal(JSON.parse(js.slice(js.indexOf('= ') + 2).replace(/;\n$/, '')).items[0].pr.number, 460);
});

test('only the merged pull request that added the card closes it; older cards keep the wording rule', () => {
  const ask = 'status: open (waiting on Astra: a decision)\nfor: any';
  const group = (name, pr) => analyze({ owner: 'o', repos: [repo({ cards: [{ name, text: ask, pr }] })] }, { now: NOW }).items[0].group;
  assert.equal(group('460-any-x-20261128.md', MERGED_460), 'close');
  assert.equal(group('460-any-x-20261128.md', undefined), 'you', 'nothing read from GitHub: its words');
  assert.equal(group('066-any-x-20261021.md', { ...MERGED_460, number: 66 }), 'you', 'dated before 2026-10-22: numbered before the rule');
  assert.equal(group('004-farmer-register-rgbee.md', { ...MERGED_460, number: 4 }), 'you', 'no date in the name');
  assert.equal(group('460-any-x-20261128.md', { ...MERGED_460, addedCard: false }), 'you', 'a pet repo that numbers its cards 001, 002, ...: #N is some other pull request');
  assert.equal(group('460-any-x-20261128.md', { ...MERGED_460, addedCard: null }), 'you', 'too many files to tell');
  assert.equal(group('460-any-x-20261128.md', { ...MERGED_460, number: 459 }), 'you', 'another pull request');
  assert.equal(group('460-any-x-20261128.md', { ...MERGED_460, state: 'OPEN', merged: false, mergedAt: null }), 'you', 'still open: it waits on her merge');
  assert.equal(group('460-any-x-20261128.md', { ...MERGED_460, state: 'CLOSED', merged: false, mergedAt: null }), 'you');
  assert.equal(analyze({ owner: 'o', repos: [repo({ cards: [{ name: '460-any-x-20261128.md', text: 'status: done 2026-11-29\nfor: any', pr: MERGED_460 }] })] }, { now: NOW }).items.length, 0, 'a done card is not listed');
});

/** A pretend GitHub for collect(): repo "hub" with cards of every kind, repo "pet" with one undated card, and pull
 *  requests by number. Records every query; `down` answers the card query with a gateway's HTML page. */
function fakeGitHub({ prs = {}, down = false, issues = null } = {}) {
  const queries = [];
  const reply = (body) => ({ ok: true, status: 200, json: async () => body });
  const cards = (list) => ({ entries: list.map(([name, text]) => ({ name, type: 'blob', object: { text } })) });
  const repoData = (name, list) => ({ name, isPrivate: false, pushedAt: '2026-12-01T00:00:00Z', defaultBranchRef: { name: 'main', target: { committedDate: '2026-12-01T00:00:00Z' } },
    pullRequests: { totalCount: 0, nodes: [] }, refs: { totalCount: 0, nodes: [] }, cards: cards(list) });
  const fetchFn = async (url, init) => {
    assert.equal(url, 'https://api.github.com/graphql');
    const { query } = JSON.parse(init.body);
    assert.doesNotMatch(query, /\bmutation\b/);
    queries.push(query);
    if (/pullRequest\(number:/.test(query)) {
      if (down) return { ok: false, status: 502, json: async () => { throw new SyntaxError('Unexpected token \'<\', "<html>" is not valid JSON'); } };
      return reply({ data: { repository: Object.fromEntries([...query.matchAll(/(k\d+): pullRequest\(number: (\d+)\)/g)].map(([, k, n]) => [k, prs[n] || null])) } });
    }
    return reply({ data: {
      r0: { ...repoData('hub', [
        ['460-any-light-hive-server-20261128.md', 'status: open (hub part waits on Astra\'s merge)\nfor: any'],
        ['319-any-mcp-assessment-20261109.md', 'status: open (waiting on Astra: a question, on the 2026-12-01 deck)\nfor: any'],
        ['511-any-agent-workflow-fixes-20261201.md', 'status: taken by a chat\nfor: any'],
        ['060-any-developer-mode-20261019.md', 'status: open (waiting on Astra: a release)\nfor: any'],
        ['386-any-key-name-20261119.md', 'status: done 2026-12-01\nfor: any'],
        ['README.md', '# Handoffs'],
      ]), ...(issues ? { issues } : {}) },
      r1: repoData('pet', [['001-any-decide-the-job.md', 'status: open (waiting on Astra: the job)\nfor: any']]),
    } });
  };
  return { fetchFn, queries };
}
const REPOS = [{ owner: 'o', name: 'hub' }, { owner: 'o', name: 'pet' }];
const NO_WAIT = { branches: false, jobs: false, wait: async () => {} };

test('collect asks GitHub once per repo with such cards how each card\'s pull request went, and which files it changed', async () => {
  const files = (n, card) => ({ totalCount: n, nodes: [...Array.from({ length: Math.min(n, 100) - (card ? 1 : 0) }, (_, i) => ({ path: `apps/page-${i}.html` })), ...(card ? [{ path: `handoffs/${card}` }] : [])] });
  const gh = fakeGitHub({ prs: {
    460: { number: 460, state: 'MERGED', merged: true, mergedAt: '2026-11-29T03:10:00Z', url: 'https://github.com/o/hub/pull/460', files: files(6, '460-any-light-hive-server-20261128.md') },
    319: { number: 319, state: 'MERGED', merged: true, mergedAt: '2026-11-10T18:00:00Z', url: 'https://github.com/o/hub/pull/319', files: files(150, null) },
  } });
  const got = await collect('t', REPOS, { ...NO_WAIT, fetchFn: gh.fetchFn });
  assert.equal(gh.queries.length, 2, 'the repos, then one query for the hub\'s cards; none for the pet repo, whose card has no date');
  const asked = [...gh.queries[1].matchAll(/pullRequest\(number: (\d+)\)/g)].map((m) => Number(m[1])).sort((a, b) => a - b);
  assert.deepEqual(asked, [319, 460], 'only cards that still wait on the owner and are dated 2026-10-22 or later');
  assert.match(gh.queries[1], /repository\(owner: "o", name: "hub"\)/);
  assert.match(gh.queries[1], /files\(first: 100\) \{ totalCount nodes \{ path \} \}/);
  const hub = got.repos.find((r) => r.name === 'hub');
  const card = (name) => hub.cards.find((c) => c.name.startsWith(name));
  assert.deepEqual(card('460').pr, { number: 460, state: 'MERGED', merged: true, mergedAt: '2026-11-29T03:10:00Z', url: 'https://github.com/o/hub/pull/460', addedCard: true });
  assert.equal(card('319').pr.addedCard, null, 'the card was not among the first 100 of 150 files');
  assert.match(got.notes.join('\n'), /hub: card 319-any-mcp-assessment-20261109\.md was read by its words only: its pull request #319 changed more files than GitHub listed/);
  for (const c of ['511', '060', '386']) assert.equal(card(c).pr, undefined, `card ${c} is not asked about`);
  assert.equal(got.repos.find((r) => r.name === 'pet').cards[0].pr, undefined);
  const items = analyze({ owner: 'o', ...got }, { now: NOW }).items.filter((i) => i.kind === 'card');
  assert.deepEqual(items.map((i) => [i.repo, i.title.slice(0, 3), i.group]).sort(), [['hub', '060', 'you'], ['hub', '319', 'you'], ['hub', '460', 'close'], ['pet', '001', 'you']]);
});

test('when GitHub does not answer about the cards, they keep the wording rule and the list says why', async () => {
  const gh = fakeGitHub({ down: true });
  const got = await collect('t', REPOS, { ...NO_WAIT, fetchFn: gh.fetchFn });
  assert.equal(gh.queries.length, 2);
  assert.match(got.notes.join('\n'), /^hub: GitHub did not say how the pull requests behind its handoff cards went \(.*\), so its cards were read by their words only\.$/m);
  const items = analyze({ owner: 'o', ...got }, { now: NOW }).items;
  assert.deepEqual(items.filter((i) => i.kind === 'card').map((i) => i.group), ['you', 'you', 'you', 'you']);
});

test('branches: work with no pull request, never a publishing branch, an open pull request or a merged branch', () => {
  const items = one({ prs: [pr({ headRefName: 'claude/open' })], branches: [
    { name: 'main', aheadBy: 0 }, { name: 'board', aheadBy: 12 }, { name: 'claude/open', aheadBy: 3 },
    { name: 'claude/merged', aheadBy: 0 }, { name: 'codex/left', aheadBy: 2, committedDate: '2026-10-15T00:00:00Z' }, { name: 'claude/unknown', aheadBy: null },
  ] });
  const branches = items.filter((i) => i.kind === 'branch');
  assert.deepEqual(branches.map((b) => b.branch), ['codex/left']);
  assert.equal(branches[0].group, 'chat');
  assert.equal(branches[0].url, 'https://github.com/o/r/compare/main...codex/left');
});

test('the Markdown is one numbered chart per group, each row with its link', () => {
  const result = analyze({ owner: 'o', repos: [repo({ prs: [pr({ number: 7, title: 'Ready | now' })] })] }, { now: NOW });
  const md = toMarkdown(result, { owner: 'o', checked: '2026-10-21T20:00:00Z', repoCount: 1, privateCount: 0, notes: ['r: only the oldest 50 were read.'] });
  assert.match(md, /^# What waits on you on GitHub/);
  assert.match(md, /## Waiting on you \(1\)\n\n\| # \| Do this \| What \| Repo \| Since \| Link \|/);
  assert.match(md, /\| 1 \| Merge: say OK in a chat \| #7 Ready \\\| now \| r \| 2026-10-20 \| https:\/\/github\.com\/o\/r\/pull\/1 \|/);
  assert.match(md, /## Broken on the main branch \(0\)\n\nNothing is failing on a main branch\./);
  assert.match(md, /## Not covered\n\n- r: only the oldest 50 were read\./);
  assert.ok(md.includes(LABEL));
});

test('the page data is one global with its schema, for this PC only', () => {
  const result = analyze({ owner: 'o', repos: [repo({ prs: [pr()] })] }, { now: NOW });
  const js = pageData(result, { owner: 'o', checked: '2026-10-21T20:00:00Z', repoCount: 1, privateCount: 0 }, []);
  assert.match(js, /^\/\/ Written by github-aquarium-v1\.0-outstanding-items-v1\.0 on this PC\. Private: never commit it\.\nwindow\.githubAquariumOutstandingItems = \{/);
  const d = JSON.parse(js.slice(js.indexOf('= ') + 2).replace(/;\n$/, ''));
  assert.equal(d.schema, SCHEMA);
  assert.equal(d.items.length, 1);
  assert.deepEqual(PAGE_DATA_PATH, ["Astra's PetOS Data", 'github-aquarium', 'outstanding-items-page-data.js']);
});

test('it only reads GitHub: queries and GETs, never a mutation, the token to api.github.com only', async () => {
  await assert.rejects(graphql('t', 'mutation { deleteRef(input: {}) { clientMutationId } }', { fetchFn: () => { throw new Error('must not be sent'); } }), /only reads GitHub/);
  const src = read('scripts/outstanding-items-20261021.mjs');
  assert.deepEqual([...src.matchAll(/method: '([A-Z]+)'/g)].map((m) => m[1]).sort(), ['GET', 'POST'], 'one POST (GraphQL queries) and one GET');
  const calls = [...src.matchAll(/fetchFn\(([^,]+),/g)].map((m) => m[1]);
  assert.equal(calls.length, 2, 'two requests in the whole tool');
  for (const c of calls) assert.match(c, /^[`']https:\/\/api\.github\.com[/$]/, `${c}: only api.github.com gets the token`);
  assert.doesNotMatch(src.replace(/\/\*\*[\s\S]*?\*\/|\/\/.*$/gm, ''), /\bmutation\s*\{|writeFileSync\([^)]*(?:pets\.json|system-map)/);
  assert.match(read('scripts/pets-board-20261018.mjs'), /import \{ collect, petRows, prState, whoOf, LABEL \} from '\.\/outstanding-items-20261021\.mjs'/, 'the Pets Board reads GitHub through this tool, one copy');
  assert.doesNotMatch(read('scripts/pets-board-20261018.mjs'), /api\.github\.com/);
});

test('it is GitHub Aquarium\'s tool on the map, with the Pets Board as its native program', () => {
  const map = JSON.parse(read('system-map.json'));
  const tool = map.nodes.find((n) => n.id === 'outstanding-items');
  const board = map.nodes.find((n) => n.id === 'pets-board');
  assert.equal(tool.of, 'program-2'); assert.equal(tool.type, 'tool'); assert.equal(tool.label, LABEL);
  assert.equal(board.of, 'program-2'); assert.equal(board.type, 'own-program'); assert.equal(board.label, 'github-aquarium-v1.0-pets-board-v1.0');
  assert.ok(map.links.some((l) => l.from === 'outstanding-items' && l.to === 'github'));
  // A native program shows on its pet program page only through a link from the program (2026-10-21: without it the
  // page said "Native programs · 0").
  assert.ok(map.links.some((l) => l.from === 'program-2' && l.to === 'pets-board' && l.carries === 'opens'), 'GitHub Aquarium opens its Pets Board');
  const page = spawnerFiles(readSpawnerSources(root))[pagePath('github-goldfish')];
  assert.match(page, /<h3>Native programs · 1<\/h3>[\s\S]*?class="item-name"[^>]*>Pets Board<\/(a|span)>/, 'the page lists the Pets Board as a native program');
  assert.ok(systemMapData, 'the map builds from it');
  assert.match(read('package.json'), /"outstanding-items": "node scripts\/outstanding-items-20261021\.mjs"/);
});

test('GitHub Aquarium\'s five groups are tools in its L1 control panel; no other page has them', () => {
  const files = spawnerFiles(readSpawnerSources(root));
  const page = files[pagePath('github-goldfish')];
  // Astra, 2026-10-29: "All of those things are tools ... put them in the right spot": Native tools, inside L1.
  const l1 = page.indexOf('>github-goldfish-L1-control-panel<'), l2 = page.indexOf('>github-goldfish-L2-control-panel<');
  assert.ok(!page.includes('outstanding-items-tool-panel'), 'no separate panel above the four levels any more');
  for (const [id, label] of OUTSTANDING_GROUPS) {
    const at = page.indexOf(`<div class="toolbox outstanding-group g-${id}"><div class="toolbox-head">`);
    assert.ok(at > l1 && at < l2, `${label} is a tool box in L1`);
    assert.ok(page.slice(at, at + 1500).includes(`data-item="tool:${label}"`), `${label} has its lights, keyed by its map id`);
    assert.ok(page.slice(at, at + 1500).includes(`aria-expanded="true">${label}</button>`), `${label} has its name`);
  }
  assert.doesNotMatch(page, /class="[^"]*\boutstanding-group (?:broken|you|chat|close|info)\b/, 'no bare group class: `chat` is the chat pill\'s');
  const at = page.indexOf('id="outstanding-items"');
  assert.ok(at > l1 && at < l2 && page.indexOf(`href="${OUTSTANDING_BOARD}"`) > at, 'the Open button goes to the Pets Board, next to the tools');
  assert.equal(PET_BOXES['github-goldfish'], undefined, 'not a pet panel of its own any more');
  for (const d of spawnerPages(readSpawnerSources(root))) if (d.repo !== 'github-goldfish') assert.ok(!files[pagePath(d.repo)].includes('id="outstanding-items"'), `${d.repo} has no outstanding items`);
  const m = page.match(/<script type="application\/json" id="outstanding-examples">([^<]*)<\/script>/);
  assert.deepEqual(JSON.parse(m[1]), OUTSTANDING_EXAMPLES);
  for (const e of OUTSTANDING_EXAMPLES) { assert.equal(e.example, true); assert.match(e.title, /^Example: /); assert.match(e.repo, /^example-/); assert.match(e.url, /^https:\/\//); }
});

test('the five are GitHub Aquarium\'s important tools: on the map, first under Native tools, listed once', () => {
  // Astra, 2026-10-29: "make these important tools for the goldfish".
  const map = JSON.parse(read('system-map.json'));
  assert.deepEqual(OUTSTANDING_TOOL_IDS, OUTSTANDING_GROUPS.map(([, label]) => label));
  for (const id of OUTSTANDING_TOOL_IDS) {
    const n = map.nodes.find((x) => x.id === id);
    assert.ok(n, `${id} is on the map`);
    assert.equal(n.of, 'program-2'); assert.equal(n.type, 'tool'); assert.equal(n.layer, 6);
    assert.equal(n.label, `github-aquarium-v1.0-${id}-v1.0`);
    assert.match(n.job, /^An important tool of GitHub Aquarium/);
  }
  const page = spawnerFiles(readSpawnerSources(root))[pagePath('github-goldfish')];
  const tools = map.nodes.filter((n) => n.of === 'program-2' && n.type === 'tool').length;
  const head = page.indexOf(`<h3>Native tools · ${tools}</h3>`);
  assert.ok(head > 0, `Native tools counts all ${tools}, the five included`);
  // The Flash Audit moved to The Farm (2026-11-08), so another of Goldfish's tools marks where the others start.
  assert.ok(page.indexOf('id="outstanding-items"') > head && page.indexOf('id="outstanding-items"') < page.indexOf('data-item="tool:project-image-generator"'), 'the five come before the other tools');
  for (const id of OUTSTANDING_TOOL_IDS) assert.equal(page.split(`data-item="tool:${id}"`).length - 1, 2, `${id} is listed once (two lights)`);
});

test('the panel and the Pets Board read the list only from one fixed file on Astra\'s PC, and only there', () => {
  const js = read(`${DIR}/${ASSETS.js}`);
  const board = read('apps/pets-board-20261021.html');
  assert.match(js, /var LOCAL_ITEMS = "\.\.\/\.\.\/\.\.\/\.\.\/Astra's PetOS Data\/github-aquarium\/outstanding-items-page-data\.js";/);
  assert.match(board, /var LOCAL_LIST = "\.\.\/\.\.\/\.\.\/Astra's PetOS Data\/github-aquarium\/outstanding-items-page-data\.js";/);
  assert.match(js, /script\.setAttribute\('src', LOCAL_ITEMS\)/);
  assert.match(board, /script\.setAttribute\('src', LOCAL_LIST\)/);
  for (const [name, src] of [['page script', js], ['Pets Board', board]]) {
    assert.match(src, /var onThisPC = location\.protocol === 'file:' \|\| \/\^\(localhost\|127\\\.0\\\.0\\\.1\|\\\[::1\\\]\)\$\/\.test\(location\.hostname\);/, `${name}: on this PC only`);
    assert.match(src, /d\.schema !== 'github-aquarium-outstanding-items-v1'/, `${name}: checks the list before it shows it`);
    assert.match(src, /new URL\(u\)\.protocol === 'https:'/, `${name}: only https links become links`);
    assert.doesNotMatch(src, /innerHTML|outerHTML|insertAdjacentHTML|document\.write|XMLHttpRequest/, `${name}: textContent only`);
    // Only a program light's request to program-watch on this PC (test/program-buttons-test-20261107.mjs); the list is never fetched.
    assert.equal((src.match(/fetch\(/g) || []).length, name === 'page script' ? 1 : 0, `${name}: the list is never fetched`);
  }
  const ex = JSON.parse(board.match(/<script type="application\/json" id="examples">([\s\S]*?)<\/script>/)[1]);
  assert.equal(ex.example, true);
  for (const i of ex.items) { assert.equal(i.example, true); assert.match(i.title, /^Example: /); }
  assert.doesNotMatch(board, /(?:href=|"url":)"https:\/\/github\.com\/[^/"]+\/(?!astras-pet-os\/blob\/main\/skills\/)/, 'the public page links no repo but the skills it explains');
});

// ---------- The board (card 511 P4, 2026-12-06: GitHub Issues; finding A5) ----------
const issue = (o) => ({ number: 575, title: 'A decision for the deck', url: 'https://github.com/o/r/issues/575', createdAt: '2026-12-06T20:00:00Z',
  updatedAt: '2026-12-06T21:00:00Z', labels: [], assignees: [], ...o });

test('board issues: an open issue labeled waiting-on-astra waits on the owner, a security one first', () => {
  const result = analyze({ owner: 'o', repos: [repo({ issues: [
    issue({ labels: [WAITING_LABEL, 'pet:rgbee'] }),
    issue({ number: 576, title: 'Work for a chat', labels: ['for:claude'] }),
    issue({ number: 19, title: 'A follow-up', labels: [WAITING_LABEL, 'security'], url: 'https://github.com/o/r/issues/19' }),
  ] })] }, { now: NOW, pets: [{ repo: 'rgbee', pet: 'RGBee', program: 'Light Hive', number: 9 }] });
  assert.deepEqual(result.items.map((i) => [i.kind, i.number, i.group, i.rank]), [['issue', 19, 'you', 1], ['issue', 575, 'you', 4]], 'an issue nobody waits on is not listed');
  const [, mine] = result.items;
  assert.equal(mine.pet, 'RGBee', 'a pet: label names the pet it is about');
  assert.equal(mine.does, 'Answer or decide: the issue waits on you');
  assert.equal(mine.url, 'https://github.com/o/r/issues/575');
  assert.equal(result.prs, 0, 'issues are not pull requests');
  const md = toMarkdown(result, { owner: 'o', checked: '2026-12-06T22:00:00Z', repoCount: 1, privateCount: 0 });
  assert.match(md, /## Waiting on you \(2\)/);
  assert.match(md, /\| 2 \| Answer or decide: the issue waits on you \| #575 A decision for the deck \| r \| 2026-12-06 \| https:\/\/github\.com\/o\/r\/issues\/575 \|/);
});

test('the Pets Board puts a waiting issue beside the pet it names, from public repos only', () => {
  const programs = [{ number: 1, icon: 'Friendly Farmer', program: 'The Farm', repo: 'astras-pet-os' }, { number: 9, icon: 'RGBee', program: 'Light Hive', repo: 'rgbee' }];
  const repos = {
    'astras-pet-os': repo({ name: 'astras-pet-os', issues: [
      issue({ title: 'Pick the lights theme', labels: [WAITING_LABEL, 'pet:rgbee'] }),
      issue({ number: 602, title: 'Mail Snail\'s job', labels: [WAITING_LABEL] }),
      issue({ number: 570, title: 'Nobody waits on this', labels: ['for:claude'] }),
    ] }),
    'white-hat-lab': repo({ name: 'white-hat-lab', private: true, issues: [issue({ number: 19, title: 'Private security work', labels: [WAITING_LABEL, 'security', 'pet:rgbee'] })] }),
  };
  const rows = petRows({ programs, registry: { pets: [] }, status: null, repos });
  assert.deepEqual(rows.map((r) => [r.repo, r.needs]), [['astras-pet-os', ['Mail Snail\'s job']], ['rgbee', ['Pick the lights theme']]]);
});

test('collect reads each repo\'s open issues with their labels, and says when it could not read them all', async () => {
  const gh = fakeGitHub({ issues: { totalCount: 101, nodes: [{ number: 609, title: 'Agent workflow fixes', url: 'https://github.com/o/hub/issues/609', createdAt: '2026-12-06T20:00:00Z',
    updatedAt: '2026-12-06T21:00:00Z', labels: { nodes: [{ name: WAITING_LABEL }] }, assignees: { nodes: [{ login: 'o' }] } }] } });
  const got = await collect('t', REPOS, { ...NO_WAIT, fetchFn: gh.fetchFn });
  assert.match(gh.queries[0], /issues\(states: OPEN, first: 100, orderBy: \{field: CREATED_AT, direction: ASC\}\) \{ totalCount nodes \{ number title url createdAt updatedAt labels\(first: 20\) \{ nodes \{ name \} \} assignees\(first: 5\) \{ nodes \{ login \} \} \} \}/);
  const hub = got.repos.find((r) => r.name === 'hub');
  assert.deepEqual(hub.issues, [{ number: 609, title: 'Agent workflow fixes', url: 'https://github.com/o/hub/issues/609', createdAt: '2026-12-06T20:00:00Z',
    updatedAt: '2026-12-06T21:00:00Z', labels: [WAITING_LABEL], assignees: ['o'] }]);
  assert.equal(hub.issueCount, 101);
  assert.deepEqual(got.repos.find((r) => r.name === 'pet').issues, [], 'a repo GitHub sent no issues for has none');
  assert.match(got.notes.join('\n'), /^hub: only the oldest 100 of 101 open issues were read\.$/m);
});

test('the board copy for the PetOS connector: only the hub\'s open issues, and never an empty copy from an older snapshot', () => {
  const hub = repo({ name: 'astras-pet-os', issues: [issue({ number: 609, labels: [WAITING_LABEL, 'for:claude'], assignees: ['o'] })], issueCount: 1 });
  const b = boardSnapshot({ owner: 'o', checked: '2026-12-06T22:00:00Z', repos: [hub, repo({ name: 'white-hat-lab', private: true, issues: [issue({ number: 19 })] })] });
  assert.deepEqual(b, { schema: BOARD_SCHEMA, label: LABEL, checked: '2026-12-06T22:00:00Z', repo: 'o/astras-pet-os', url: 'https://github.com/o/astras-pet-os/issues', count: 1, total: 1,
    issues: [{ number: 609, title: 'A decision for the deck', url: 'https://github.com/o/r/issues/575', labels: [WAITING_LABEL, 'for:claude'], assignees: ['o'],
      created: '2026-12-06T20:00:00Z', updated: '2026-12-06T21:00:00Z' }] });
  assert.equal(boardSnapshot({ owner: 'o', repos: [repo({ name: 'astras-pet-os' })] }), null, 'no issues read (an older --snapshot): no copy, so the last one stays');
  assert.equal(boardSnapshot({ owner: 'o', repos: [{ ...hub, hidden: true }] }), null);
  assert.equal(boardSnapshot({ owner: 'o', repos: [{ ...hub, owner: 'someone-else' }] }), null, 'only the farm owner\'s own hub');
  // The connector reads this same file in this same shape, and never asks GitHub itself (mcp/farm-data-20261026.mjs).
  assert.deepEqual(BOARD_DATA_PATH, CONNECTOR_BOARD_PATH);
  assert.equal(BOARD_SCHEMA, CONNECTOR_BOARD_SCHEMA);
  assert.deepEqual(BOARD_DATA_PATH.slice(0, 2), PAGE_DATA_PATH.slice(0, 2), 'beside the page data, on this PC only');
});
