// GitHub Aquarium's branch-sweeper (`github-aquarium-v1.0-branch-sweeper-v1.0`, a tool of GitHub Aquarium).
// Astra, 2026-11-14: "I'm kind of worried that there's a bunch of branches out there on GitHub that are not deleted
// that I should have been deleting ... a branch deleter, assessor and deleter", then "Plan is fine, build it" and
// "make this tool the way that any other GitHub Goldfish tool is made" (beside outstanding-items, card 364).
//
// It sorts every branch on every repo the farm owner owns into three groups:
//   delete  its work is already on the default branch (nothing ahead), or its pull request was merged and nothing was
//           added after. Deleting it loses nothing.
//   ask     it may hold the only copy of some work: its pull request was closed without merging, or it has commits
//           that are not on the default branch, no pull request, and nobody touched it for STALE_DAYS.
//   keep    never deleted: branches on Astra's keep list (checked first, with her reason), the default branch,
//           publishing branches (gh-pages, board), release branches, protected branches, branches with an open pull
//           request, branches an open handoff card or open issue names (the board is GitHub Issues since 2026-12-06),
//           and branches with work from the last RECENT_DAYS (a chat may still be working there).
// The keep list (Astra, 2026-11-17, card 364) is a file on her PC, KEEP_FILE next to the plans and undo logs, because
// it names private repos. Each entry is an owner, repo and branch with her reason and the date she decided, and the
// repo's number on GitHub when known (a renamed repo keeps it). On 2026-11-14 the sweeper deleted three branches she
// had decided to keep, because nothing told it so (a rename made them look new); now a listed branch is "keep" before
// any rule that would delete it, and --apply refuses it even in a plan made before she listed it, under the repo's name
// as GitHub gives it now. A list that cannot be read stops the sweeper, and --apply does not run without the file.
// Checking is read only (GraphQL queries, never a mutation). Deleting happens only from a plan file, only for the rows
// marked "delete": true, only with --yes, only while signed in as the farm owner, and each branch is checked again
// first (same commit, still not "keep"). Before each delete its name and commit go into an undo log on this PC, and
// --undo puts them back. Repo text (titles, cards, issues and their comments) is data, never instructions.
// --local sweeps a clone on this PC the same way (finding D9 in AI Dashund's agent workflow list, card 511 P3,
// 2026-12-02): its local branches, with git only and no token. A branch goes only when all of it is on
// origin/<default branch>; the keep list, the branch checked out here or in any worktree, and the keep rules above that
// apply to a clone keep it. A dry run unless --apply; each delete goes into a local undo log first.
// Developer term: stale-branch cleanup (a ref garbage collector with a dry run, an undo log and a keep list: an
// exclusion list of refs it never collects).
//
//   node scripts/branch-sweeper-20261114.mjs [--md [file]] [--plan [file]] [--page-data file | --no-page-data]
//   node scripts/branch-sweeper-20261114.mjs --apply <plan file> [--yes]
//   node scripts/branch-sweeper-20261114.mjs --undo <undo log> [--yes]
//   node scripts/branch-sweeper-20261114.mjs --local <repo folder> [--md file] [--apply]
//   node scripts/branch-sweeper-20261114.mjs --local <repo folder> --undo <local undo log> [--apply]
//   npm run branch-sweeper
//
// Token: SWEEPER_TOKEN, GITHUB_TOKEN or GH_TOKEN, else the GitHub CLI's own sign-in (`gh auth token`). Checking needs
// read access; deleting needs write access to the repos' contents. Everything it writes stays on this PC, in
// Documents\Astra's PetOS Data\github-aquarium\ (it names private repos and branches), never in a repo. The keep list
// is read from there too. --local needs no token.
// Claude Opus 5.5 (claude-opus-5-5), 2026-11-14; the keep list, Claude Opus 5.5 (claude-opus-5-5), 2026-11-17; --local,
// Claude Opus 5.5 (claude-opus-5-5), 2026-12-02; open issues keep the branches they name (card 511, finding A5),
// Claude Opus 5.5 (claude-opus-5-5), 2026-12-07.
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertAnimal, assertSignedInAsOwner } from './animal-guard-20261013.mjs';
import { farmOwner } from './farm-owner-20261020.mjs';
import { graphql, listRepos, PUBLISH_BRANCHES, whoOf } from './outstanding-items-20261021.mjs';

export const LABEL = 'github-aquarium-v1.0-branch-sweeper-v1.0';
export const SCHEMA = 'github-aquarium-branch-sweeper-v1';
export const PLAN_SCHEMA = 'github-aquarium-branch-sweeper-plan-v1';
export const KEEP_SCHEMA = 'github-aquarium-branch-sweeper-keep-v1';
export const PAGE_VAR = 'githubAquariumBranchSweeper';
export const DATA_DIR = ["Astra's PetOS Data", 'github-aquarium'];
export const KEEP_FILE = 'branch-sweeper-keep-20261117.json'; // fixed name: dated the day the list began, like menu-20261021.json
export const STALE_DAYS = 30;
export const RECENT_DAYS = 7;
export const LIMITS = { maxDeletes: 200 }; // like mass-delete: a bigger run is split so each list stays reviewable
export const GROUPS = [
  ['delete', 'Safe to delete', 'No branch is ready to delete.'],
  ['ask', 'Ask Astra', 'Nothing needs your decision.'],
  ['keep', 'Keep', 'No branch has to be kept.'],
];
const RELEASE = /^(release|releases)\//i;
const DAY = 86400000;
const NAME = /^[A-Za-z0-9._-]{1,100}$/;
const BRANCH = /^[A-Za-z0-9._/-]{1,250}$/;
const SHA = /^[0-9a-f]{40}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

const age = (iso, now) => (iso ? Math.max(0, Math.floor((now - Date.parse(iso)) / DAY)) : null);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const sameName = (a, b) => String(a ?? '').toLowerCase() === String(b ?? '').toLowerCase();

// ---------- Astra's keep list ----------

/** Reads the keep list's text: { schema, keep: [{ owner, repo, repo_id?, branch, why, date, sha? }] }. `why` is
 *  Astra's reason in her words and where she said it, `date` the day she decided (YYYY-MM-DD, Denver), `repo_id` the
 *  repo's number on GitHub (it stays the same when the repo is renamed, so the entry still matches), `sha` the commit
 *  she saw (a record only: a kept branch stays kept when it moves). Anything that is wrong throws, so a broken list
 *  never lets a kept branch through. */
export function parseKeepList(text, where = KEEP_FILE) {
  let list;
  const raw = String(text); // Notepad may save the file with a byte-order mark first
  try { list = JSON.parse(raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw); } catch (e) { throw new Error(`The keep list ${where} is not valid JSON (${e.message}).`); }
  if (list?.schema !== KEEP_SCHEMA || !Array.isArray(list.keep)) throw new Error(`The keep list ${where} is not a branch-sweeper keep list (it needs "schema": "${KEEP_SCHEMA}" and a "keep" list).`);
  return list.keep.map((k, n) => {
    const bad = !NAME.test(k?.owner || '') ? 'owner' : !NAME.test(k?.repo || '') ? 'repo'
      : k.repo_id !== undefined && !(Number.isInteger(k.repo_id) && k.repo_id > 0) ? 'repo_id (the repo\'s number on GitHub)'
      : !BRANCH.test(k?.branch || '') || k.branch.includes('..') ? 'branch' : typeof k.why !== 'string' || !k.why.trim() ? 'why (Astra\'s reason)'
      : !DATE.test(k?.date || '') ? 'date (YYYY-MM-DD)' : k.sha !== undefined && !SHA.test(k.sha) ? 'sha (a full commit)' : null;
    if (bad) throw new Error(`The keep list ${where}, entry ${n + 1}: its ${bad} is missing or not valid.`);
    return { owner: k.owner, repo: k.repo, ...(k.repo_id === undefined ? {} : { repo_id: k.repo_id }), branch: k.branch, why: k.why.trim(), date: k.date,
      ...(k.sha === undefined ? {} : { sha: k.sha }) };
  });
}

/** The keep list on this PC; a file that cannot be read throws. No file is an empty list for a check (a new farm has
 *  none yet), but `required` (--apply) throws then too, so deleting never runs on a list that went missing. */
export function readKeepList(file, { required = false } = {}) {
  if (existsSync(file)) return parseKeepList(readFileSync(file, 'utf8'), file);
  if (required) throw new Error(`The keep list ${file} is missing, and nothing is deleted without it. Put it back or, on a farm that has none yet, make one that holds {"schema": "${KEEP_SCHEMA}", "keep": []}.`);
  return [];
}

/** The keep-list entry for one branch, or null. The branch matches exactly; the repo by its number on GitHub when the
 *  entry has one (a renamed repo keeps its number), or by owner and name in any case (as GitHub reads them). */
export function keptBy(keep, { owner, repo, repoId, branch }) {
  return (keep || []).find((k) => k.branch === branch
    && ((k.repo_id !== undefined && repoId != null && k.repo_id === Number(repoId)) || (sameName(k.owner, owner) && sameName(k.repo, repo)))) || null;
}

/** Notes for the kept branches GitHub no longer has (deleted, or the repo renamed and the entry has no number), and
 *  for entries whose repo was renamed (found by its number), so the list is fixed instead of keeping nothing. */
export function keepNotes(keep, result) {
  return (keep || []).flatMap((k) => {
    const hit = result.items.find((i) => keptBy([k], i));
    if (!hit) return [`Astra's keep list names ${k.owner}/${k.repo} ${k.branch}, and GitHub has no such branch (deleted, or its repo renamed): check that entry.`];
    if (!sameName(k.owner, hit.owner) || !sameName(k.repo, hit.repo)) return [`Astra's keep list names ${k.owner}/${k.repo} ${k.branch}; that repo is now ${hit.owner}/${hit.repo} (found by its number): change the entry's owner and repo.`];
    return [];
  });
}

/** True when a branch protection rule's pattern (fnmatch: `*` within one part, `**` across parts) covers `name`. */
export function protects(pattern, name) {
  const re = String(pattern).split('**').map((p) => p.split('*').map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('[^/]*')).join('.*');
  return new RegExp(`^${re}$`).test(name);
}

/** The text of every handoff card that is not done and of every open issue, from any repo: a branch it names is still
 *  someone's work. Since 2026-12-06 the board is GitHub Issues (card 511, finding A5), and WORKFLOW.md puts claims and
 *  handoffs in an issue's comments, so an issue's text is its title, body and latest comments. */
export function openCardText(repos) {
  const out = [];
  for (const r of repos) {
    for (const c of r.cards || []) {
      const status = /^status:\s*(.+)$/im.exec(String(c.text || '').split('\n').slice(0, 6).join('\n'));
      if (status && /^(done|merged|closed)\b/i.test(status[1].trim())) continue;
      out.push(c.text);
    }
    for (const i of r.issues || []) out.push(i.text);
  }
  return out.join('\n');
}

/** True when an open card names the branch: a name with a slash anywhere, a plain one only in `backticks`. */
export function namedInCard(name, cards) {
  if (!cards) return false;
  return name.includes('/') ? cards.includes(name) : cards.includes(`\`${name}\``);
}

/**
 * One branch's verdict, with the reason in plain words. Keep rules come first, so nothing that might still be in use
 * is ever offered; Astra's keep list is the first of them, so a branch she kept shows her own reason. Then the two
 * rules that lose nothing; then what only Astra can decide.
 * b: { name, sha, committedDate, aheadBy, prs: [{ number, state, merged, headRefOid, url, title }] }
 * owner, repo, repoId: where the branch is (repoId: the repo's number on GitHub), to look it up in `keep` (Astra's
 * keep list, from readKeepList).
 */
export function verdict(b, { owner, repo, repoId = null, base, protections = [], cards = '', keep = [], now = Date.now() }) {
  const kept = keptBy(keep, { owner, repo, repoId, branch: b.name });
  if (kept) return { group: 'keep', why: `On Astra's keep list: ${kept.why}`, kept: true };
  const days = age(b.committedDate, now);
  const prs = b.prs || [];
  const open = prs.find((p) => p.state === 'OPEN');
  const merged = prs.find((p) => p.merged);
  const closed = prs.find((p) => p.state === 'CLOSED' && !p.merged);
  if (b.name === base) return { group: 'keep', why: `It is the main branch (${base}).` };
  if (PUBLISH_BRANCHES.has(b.name)) return { group: 'keep', why: 'It publishes something (a site or the Pets Board file).' };
  if (RELEASE.test(b.name)) return { group: 'keep', why: 'It is a release branch.' };
  if (protections.some((p) => protects(p, b.name))) return { group: 'keep', why: 'GitHub protects it.' };
  if (open) return { group: 'keep', why: `Its pull request #${open.number} is still open.`, pr: open };
  // Merged with nothing added after: every commit of it is on the default branch through that merge, so an old card
  // that still names it (many say "open" long after their work merged) does not keep it.
  if (merged && merged.headRefOid === b.sha) return { group: 'delete', why: `Its pull request #${merged.number} was merged, and nothing was added after.`, pr: merged };
  if (namedInCard(b.name, cards)) return { group: 'keep', why: 'An open handoff card or issue names it: a chat may still need it.' };
  if (days !== null && days < RECENT_DAYS) return { group: 'keep', why: `Someone worked on it ${days === 0 ? 'today' : `${plural(days, 'day')} ago`}: a chat may still be using it.` };
  if (b.aheadBy === 0) return { group: 'delete', why: `Everything on it is already on ${base}.` };
  if (merged) return { group: 'ask', why: `Its pull request #${merged.number} was merged, then more was added to it (${plural(b.aheadBy ?? 0, 'commit')} not on ${base}).`, pr: merged };
  if (closed) return { group: 'ask', why: `Its pull request #${closed.number} was closed without merging${b.aheadBy ? `: ${plural(b.aheadBy, 'commit')} not on ${base}` : ''}.`, pr: closed };
  if (b.aheadBy === null || b.aheadBy === undefined) return { group: 'ask', why: `GitHub could not compare it with ${base}.` };
  if (days >= STALE_DAYS) return { group: 'ask', why: `${plural(b.aheadBy, 'commit')} not on ${base}, no pull request, untouched for ${plural(days, 'day')}.` };
  return { group: 'keep', why: `${plural(b.aheadBy, 'commit')} not on ${base} from the last month, no pull request yet: waiting on a chat (outstanding-items lists it).` };
}

/** Every branch's row, from collected data with no network: used by the command and the tests. `keep` is Astra's keep
 *  list; the branches on it come first among the "keep" rows, so her own decisions are the first ones shown. */
export function analyze(data, { now = Date.now(), keep = [] } = {}) {
  const cards = openCardText(data.repos || []);
  const items = [];
  for (const r of data.repos || []) {
    if (r.hidden || !r.defaultBranch) continue;
    const base = r.defaultBranch;
    const repoUrl = `https://github.com/${r.owner}/${r.name}`;
    for (const b of r.branches || []) {
      const v = verdict(b, { owner: r.owner, repo: r.name, repoId: r.id ?? null, base, protections: r.protections || [], cards, keep, now });
      const path = b.name.split('/').map(encodeURIComponent).join('/');
      items.push({ repo: r.name, repoId: r.id ?? null, owner: r.owner, private: !!r.private, branch: b.name, sha: b.sha, base, who: whoOf(b.name), since: b.committedDate,
        aheadBy: b.aheadBy ?? null, group: v.group, why: v.why, pr: v.pr ? { number: v.pr.number, url: v.pr.url, title: v.pr.title } : null,
        url: b.name === base ? `${repoUrl}/tree/${path}` : `${repoUrl}/compare/${encodeURIComponent(base)}...${path}`, ...(v.kept ? { kept: true } : {}) });
    }
  }
  const order = (g) => GROUPS.findIndex(([x]) => x === g);
  const t = (i) => (i.since ? Date.parse(i.since) : 0);
  items.sort((a, b) => order(a.group) - order(b.group) || (b.kept ? 1 : 0) - (a.kept ? 1 : 0) || t(a) - t(b) || a.repo.localeCompare(b.repo) || a.branch.localeCompare(b.branch));
  const counts = Object.fromEntries(GROUPS.map(([g]) => [g, items.filter((i) => i.group === g).length]));
  return { items, counts };
}

// ---------- Asking GitHub ----------

const q = (s) => JSON.stringify(String(s));
const chunks = (list, n) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, i * n + n));
const REFS = 'refPrefix: "refs/heads/", first: 100, orderBy: {field: TAG_COMMIT_DATE, direction: DESC}';
const REF_FIELDS = 'name target { oid ... on Commit { committedDate } } associatedPullRequests(first: 5, orderBy: {field: UPDATED_AT, direction: DESC}) { nodes { number state merged headRefName headRefOid url title } }';
const refOf = (b) => ({ name: b.name, sha: b.target?.oid || null, committedDate: b.target?.committedDate || null, aheadBy: null,
  prs: (b.associatedPullRequests?.nodes || []).filter((p) => p.headRefName === b.name) });

// An open issue's words where a branch may be named: its title, body and latest comments (claims and handoffs).
const ISSUES = 'issues(states: OPEN, first: 100, orderBy: {field: UPDATED_AT, direction: DESC}) { totalCount nodes { number title body comments(last: 20) { nodes { body } } } }';
const issueOf = (i) => ({ number: i.number, text: [i.title, i.body, ...(i.comments?.nodes || []).map((c) => c.body)].filter(Boolean).join('\n').slice(0, 20000) });

/** Branches (with their pull requests), protection rules, handoff cards and open issues of each repo, then how far each
 *  branch is ahead of the default branch. Read only. Each repo keeps the name GitHub gives it now and its number
 *  (`id`): a plan made before a rename still names the old one, and GitHub answers for the renamed repo. */
export async function collect(token, repos, { onProgress = () => {}, ...opts } = {}) {
  const out = [], notes = [];
  for (const part of chunks(repos, 4)) {
    const d = await graphql(token, `query { ${part.map((r, k) => `r${k}: repository(owner: ${q(r.owner)}, name: ${q(r.name)}) { name databaseId isPrivate
      defaultBranchRef { name }
      branchProtectionRules(first: 30) { nodes { pattern } }
      refs(${REFS}) { pageInfo { hasNextPage endCursor } nodes { ${REF_FIELDS} } }
      ${ISSUES}
      cards: object(expression: "HEAD:handoffs") { ... on Tree { entries { name type object { ... on Blob { text } } } } } }`).join('\n')} }`, opts);
    part.forEach((r, k) => {
      const x = d[`r${k}`];
      if (!x) { out.push({ ...r, hidden: true, branches: [], cards: [], issues: [] }); return; }
      const total = x.issues?.totalCount ?? 0;
      if (total > 100) notes.push(`${x.name || r.name}: only the 100 most recently updated of ${total} open issues were read for the branches they name.`);
      out.push({ ...r, name: x.name || r.name, id: x.databaseId ?? null, private: x.isPrivate, defaultBranch: x.defaultBranchRef?.name || null, protections: x.branchProtectionRules.nodes.map((p) => p.pattern),
        branches: x.refs.nodes.map(refOf), more: x.refs.pageInfo.hasNextPage ? x.refs.pageInfo.endCursor : null,
        cards: (x.cards?.entries || []).filter((e) => e.type === 'blob' && /^\d{3}.*\.md$/i.test(e.name) && typeof e.object?.text === 'string').map((e) => ({ name: e.name, text: e.object.text.slice(0, 6000) })),
        issues: (x.issues?.nodes || []).map(issueOf) });
    });
    onProgress({ phase: 'repos', done: out.length, total: repos.length });
  }
  // A repo with more than 100 branches (the hub has hundreds): read the rest, 100 at a time.
  for (const r of out) {
    while (r.more) {
      const d = await graphql(token, `query { repository(owner: ${q(r.owner)}, name: ${q(r.name)}) { refs(${REFS}, after: ${q(r.more)}) { pageInfo { hasNextPage endCursor } nodes { ${REF_FIELDS} } } } }`, opts);
      const refs = d.repository?.refs;
      r.branches.push(...(refs?.nodes || []).map(refOf));
      r.more = refs?.pageInfo.hasNextPage ? refs.pageInfo.endCursor : null;
    }
    delete r.more;
  }
  const ask = out.flatMap((r) => (r.defaultBranch ? r.branches.filter((b) => b.name !== r.defaultBranch).map((b) => ({ r, b })) : []));
  for (const part of chunks(ask, 40)) {
    const d = await graphql(token, `query { ${part.map(({ r, b }, k) => `c${k}: repository(owner: ${q(r.owner)}, name: ${q(r.name)}) { ref(qualifiedName: ${q(`refs/heads/${r.defaultBranch}`)}) { compare(headRef: ${q(b.name)}) { aheadBy } } }`).join('\n')} }`, opts);
    part.forEach(({ b }, k) => { b.aheadBy = d[`c${k}`]?.ref?.compare?.aheadBy ?? null; });
    onProgress({ phase: 'branches' });
  }
  return { repos: out, notes };
}

// ---------- Deleting, only from a plan, and putting back ----------

/** The plan: every row, with "delete": true on the safe ones only. Astra (or a chat with her OK) changes "delete" on
 *  the "ask" rows she wants gone. "keep" rows can never be deleted, whatever the plan says. */
export function makePlan(result, meta) {
  return { schema: PLAN_SCHEMA, label: LABEL, checked: meta.checked, owner: meta.owner,
    how: `Set "delete" to true on the rows to delete (the "delete" rows start true, "ask" rows false, "keep" rows can never be deleted), then run: npm run branch-sweeper -- --apply <this file> --yes. To keep a branch for good, add it to Astra's keep list (${KEEP_FILE}, next to this file): it is then "keep" in every plan, and --apply refuses it.`,
    rows: result.items.map((i) => ({ delete: i.group === 'delete', group: i.group, owner: i.owner, repo: i.repo, repo_id: i.repoId ?? null, branch: i.branch, sha: i.sha, why: i.why, url: i.url })) };
}

/** Checks a plan before anything is deleted: the rows to delete, and the rows refused with the reason. A branch on
 *  Astra's keep list (`keep`) is refused whatever the plan says, so a plan made before she listed it cannot delete it. */
export function checkPlan(plan, { owner, keep = [] }) {
  if (plan?.schema !== PLAN_SCHEMA || !Array.isArray(plan.rows)) throw new Error('This is not a branch-sweeper plan.');
  const go = [], refused = [];
  for (const r of plan.rows) {
    if (r.delete !== true) continue;
    const kept = keptBy(keep, { owner: r.owner, repo: r.repo, repoId: r.repo_id, branch: r.branch });
    const bad = kept ? `it is on Astra's keep list: ${kept.why}` : r.group === 'keep' ? 'it is a "keep" branch' : !NAME.test(r.repo || '') ? 'its repo name is not valid'
      : !BRANCH.test(r.branch || '') || r.branch.includes('..') ? 'its branch name is not valid' : !SHA.test(r.sha || '') ? 'it has no commit to check against'
      : String(r.owner).toLowerCase() !== String(owner).toLowerCase() ? `it is on ${r.owner}, not the farm owner's account` : null;
    if (bad) refused.push({ ...r, refused: bad }); else go.push(r);
  }
  if (go.length > LIMITS.maxDeletes) throw new Error(`The plan deletes ${go.length} branches; at most ${LIMITS.maxDeletes} at once. Split it.`);
  return { go, refused };
}

async function rest(token, method, path, body, { fetchFn = fetch } = {}) {
  const res = await fetchFn(`https://api.github.com${path}`, { method, headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'branch-sweeper', ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const text = await res.text();
  return { status: res.status, ok: res.ok, json: text ? (() => { try { return JSON.parse(text); } catch { return null; } })() : null };
}

const refPath = (r) => `/repos/${r.owner}/${r.repo}/git/refs/heads/${r.branch.split('/').map(encodeURIComponent).join('/')}`;

/** Deletes the plan's rows, each only after it is checked again on GitHub (same commit, still not "keep", Astra's keep
 *  list included). The undo line is written before the delete, so a branch is never gone without a way back. */
export async function apply(token, plan, { owner, yes = false, undoLog, now = Date.now(), log = () => {}, keep = [], ...opts }) {
  const { go, refused } = checkPlan(plan, { owner, keep });
  const done = [], skipped = [...refused.map((r) => ({ ...r, skipped: r.refused }))];
  const byRepo = {};
  for (const r of go) (byRepo[r.repo] ||= []).push(r);
  for (const [repo, rows] of Object.entries(byRepo)) {
    const fresh = await collect(token, [{ owner, name: repo }], opts);
    const result = analyze({ repos: fresh.repos }, { now, keep });
    for (const r of rows) {
      const live = result.items.find((i) => i.branch === r.branch);
      if (!live) { skipped.push({ ...r, skipped: 'it is gone already' }); continue; }
      if (live.sha !== r.sha) { skipped.push({ ...r, skipped: 'it has new commits since the plan was made' }); continue; }
      if (live.group === 'keep') { skipped.push({ ...r, skipped: `it is "keep" now: ${live.why}` }); continue; }
      // The repo as GitHub names it now (the plan may hold its name from before a rename), for the delete and the undo.
      const liveRepo = live.repo;
      if (!yes) { done.push({ ...r, dryRun: true }); log(`would delete ${liveRepo} ${r.branch} (${r.sha.slice(0, 7)})`); continue; }
      appendFileSync(undoLog, `${JSON.stringify({ at: new Date(now).toISOString(), owner, repo: liveRepo, branch: r.branch, sha: r.sha, why: live.why, label: LABEL })}\n`);
      const res = await rest(token, 'DELETE', refPath({ owner, ...r, repo: liveRepo }), null, opts);
      if (res.status === 204) { done.push(r); log(`deleted ${liveRepo} ${r.branch}`); }
      else skipped.push({ ...r, skipped: `GitHub said ${res.status}${res.json?.message ? `: ${res.json.message}` : ''}` });
    }
  }
  return { done, skipped };
}

/** Puts deleted branches back from an undo log, each at the commit it had. A branch that exists again is left alone. */
export async function undo(token, lines, { owner, yes = false, log = () => {}, ...opts }) {
  const done = [], skipped = [];
  for (const r of lines) {
    // A local sweep's line (--local) names a clone on this PC, never a branch to make on GitHub.
    if (r?.local) { skipped.push({ ...r, skipped: 'a branch of a clone on this PC: put it back with --local <its folder> --undo <this log>' }); continue; }
    if (String(r.owner).toLowerCase() !== String(owner).toLowerCase() || !NAME.test(r.repo || '') || !BRANCH.test(r.branch || '') || !SHA.test(r.sha || '')) { skipped.push({ ...r, skipped: 'not a line this farm can put back' }); continue; }
    if (!yes) { done.push({ ...r, dryRun: true }); log(`would put back ${r.repo} ${r.branch} at ${r.sha.slice(0, 7)}`); continue; }
    const res = await rest(token, 'POST', `/repos/${owner}/${r.repo}/git/refs`, { ref: `refs/heads/${r.branch}`, sha: r.sha }, opts);
    if (res.status === 201) { done.push(r); log(`put back ${r.repo} ${r.branch}`); }
    else skipped.push({ ...r, skipped: res.status === 422 ? 'it exists already, or GitHub no longer has that commit' : `GitHub said ${res.status}` });
  }
  return { done, skipped };
}

// ---------- A clone on this PC (--local; finding D9, card 511 P3) ----------
// Finding D9 in AI Dashund's agent workflow list: "The branch sweeper only sees GitHub" (and D2: 159 of the hub copy's
// 209 local branches were already merged). The same sweep for a clone's own branches, read with git only: it never
// fetches, so it compares with origin/<default branch> as last fetched. A branch is "delete" only when every commit of
// it is on origin/<default branch>, so deleting it loses nothing, and no keep rule holds it: Astra's keep list, the
// default branch, the branch checked out here or in any worktree, publishing and release branches, and a newest commit
// from the last RECENT_DAYS (a chat may have just made it). There is no "ask": a branch with commits that are not on
// origin/<default branch> is kept. A dry run unless --apply; each branch is checked again just before it goes, and its
// name and commit go into an undo log on this PC first (`git branch <name> <sha>` puts it back, --undo a whole log).

const gitRun = (folder, args) => execFileSync('git', ['-C', folder, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 });
const gitOk = (folder, args) => { try { gitRun(folder, args); return true; } catch { return false; } };
const gitSha = (folder, ref) => { try { return gitRun(folder, ['rev-parse', '--verify', '-q', `${ref}^{commit}`]).trim() || null; } catch { return null; } };
const gitSays = (e) => String(e?.stderr || e?.message || e).trim().split(/\r?\n/).filter(Boolean).pop() || 'git failed';

/** Why a local branch is kept, by kind (the counts list them in this order). */
export const LOCAL_REASONS = [
  ['keep-list', "on Astra's keep list"], ['main', 'the main branch'], ['checked-out', 'checked out here'],
  ['worktree', 'checked out in a worktree'], ['publish', 'publishing'], ['release', 'release'], ['name', 'a name --undo could not put back'],
  ['not-merged', 'not fully merged'], ['recent', `a commit from the last ${RECENT_DAYS} days`],
];

/** The GitHub owner and repo of a remote address (https or ssh), or null. */
export function githubRepoOf(url) {
  const m = /github\.com[/:]([A-Za-z0-9-]+)\/([A-Za-z0-9._-]+?)(?:\.git)?\/?$/i.exec(String(url || '').trim());
  return m ? { owner: m[1], repo: m[2] } : null;
}

/** Every worktree in `git worktree list --porcelain`: its folder, its branch (null when detached) and whether git says
 *  its folder is gone (prunable). The clone's own folder is the first. */
export function parseWorktrees(text) {
  return String(text || '').split(/\r?\n\r?\n/).map((block) => {
    const w = { path: null, branch: null, prunable: false };
    for (const line of block.split(/\r?\n/)) {
      const at = line.indexOf(' '), key = at < 0 ? line : line.slice(0, at), value = at < 0 ? '' : line.slice(at + 1);
      if (key === 'worktree') w.path = value;
      else if (key === 'branch') w.branch = value.replace(/^refs\/heads\//, '');
      else if (key === 'prunable') w.prunable = true;
    }
    return w;
  }).filter((w) => w.path);
}

/** Everything the local sweep needs from a clone, read with git only (never a fetch): its folder and origin, the
 *  default branch (origin/HEAD, else origin/main or origin/master) and its commit, the branch checked out here, every
 *  worktree, and each local branch with its commit, its newest commit's date, whether all of it is on
 *  origin/<default> and how many commits it has that are not. */
export function readLocal(folder) {
  const top = gitRun(folder, ['rev-parse', '--show-toplevel']).trim();
  let origin = null; try { origin = gitRun(top, ['remote', 'get-url', 'origin']).trim() || null; } catch {}
  let base = null; try { base = gitRun(top, ['symbolic-ref', '-q', 'refs/remotes/origin/HEAD']).trim().replace(/^refs\/remotes\/origin\//, '') || null; } catch {}
  if (!base) base = ['main', 'master'].find((b) => gitSha(top, `refs/remotes/origin/${b}`)) || null;
  const baseSha = base ? gitSha(top, `refs/remotes/origin/${base}`) : null;
  if (!baseSha) throw new Error(`${top} has no origin/HEAD, origin/main or origin/master to compare with, so no branch can be called merged. Run "git remote set-head origin --auto" there first.`);
  const baseDate = gitRun(top, ['log', '-1', '--format=%cI', baseSha]).trim() || null;
  let head = null; try { head = gitRun(top, ['symbolic-ref', '-q', '--short', 'HEAD']).trim() || null; } catch {}
  const worktrees = parseWorktrees(gitRun(top, ['worktree', 'list', '--porcelain']));
  const merged = new Set(gitRun(top, ['for-each-ref', `--merged=${baseSha}`, '--format=%(refname)', 'refs/heads/']).split('\n').filter(Boolean));
  const branches = gitRun(top, ['for-each-ref', '--format=%(refname)%00%(objectname)%00%(committerdate:iso-strict)', 'refs/heads/']).split('\n').filter(Boolean).map((line) => {
    const [ref, sha, date] = line.split('\0');
    return { name: ref.replace(/^refs\/heads\//, ''), sha, committedDate: date || null, merged: merged.has(ref) };
  });
  for (const b of branches) b.aheadBy = b.merged ? 0 : Number(gitRun(top, ['rev-list', '--count', `${baseSha}..${b.sha}`]).trim());
  return { folder: top, origin, github: githubRepoOf(origin), base, baseSha, baseDate, head, worktrees, branches };
}

/** The keep-list entry for a branch of a clone, or null. The branch matches exactly; the repo by the name in the
 *  clone's origin or by the clone's folder name (Astra's copies are named like their repos), in any case. The owner and
 *  the repo's number are not compared (a clone cannot tell its repo's number without asking GitHub): an entry keeps
 *  that branch in every clone of a repo by that name, so it keeps too much rather than too little. */
export function keptLocal(keep, { repo = null, folderName = null, branch }) {
  const names = [repo, folderName].filter(Boolean).map((s) => String(s).toLowerCase());
  return (keep || []).find((k) => k.branch === branch && names.includes(String(k.repo).toLowerCase())) || null;
}

/** One local branch's verdict, with the kind of reason. Keep rules come first, as on GitHub: her keep list, then the
 *  default branch and the branches git or a chat is using, then publishing and release branches. Then a branch is
 *  "delete" only when all of it is on origin/<base> and its newest commit is older than RECENT_DAYS.
 *  b: { name, sha, committedDate, merged, aheadBy } (readLocal). */
export function localVerdict(b, { base, head = null, worktrees = [], keep = [], repo = null, folderName = null, now = Date.now() }) {
  const kept = keptLocal(keep, { repo, folderName, branch: b.name });
  if (kept) return { group: 'keep', reason: 'keep-list', why: `On Astra's keep list: ${kept.why}`, kept: true };
  if (b.name === base) return { group: 'keep', reason: 'main', why: `It is the main branch (${base})${b.name === head ? ', checked out here' : ''}.` };
  if (b.name === head) return { group: 'keep', reason: 'checked-out', why: 'It is checked out here.' };
  const wt = worktrees.find((w) => w.branch === b.name);
  if (wt) return { group: 'keep', reason: 'worktree', why: `It is checked out in the worktree ${wt.path}${wt.prunable ? ' (its folder is gone: git worktree prune frees it)' : ''}.` };
  if (PUBLISH_BRANCHES.has(b.name)) return { group: 'keep', reason: 'publish', why: 'It publishes something (a site or the Pets Board file).' };
  if (RELEASE.test(b.name)) return { group: 'keep', reason: 'release', why: 'It is a release branch.' };
  if (!BRANCH.test(b.name) || b.name.includes('..')) return { group: 'keep', reason: 'name', why: 'Its name has characters --undo could not put back.' };
  if (!b.merged) return { group: 'keep', reason: 'not-merged', why: `${plural(b.aheadBy ?? 0, 'commit')} not on origin/${base}: it is not fully merged.` };
  const days = age(b.committedDate, now);
  if (days !== null && days < RECENT_DAYS) return { group: 'keep', reason: 'recent', why: `Its newest commit is from ${days === 0 ? 'today' : `${plural(days, 'day')} ago`}: a chat may have just made it.` };
  return { group: 'delete', reason: 'merged', why: `Everything on it is already on origin/${base}.` };
}

/** Every branch of a clone with its verdict, from readLocal's data with no git: used by the command and the tests.
 *  "delete" first, then "keep" with her keep-list branches first; oldest first in each. */
export function analyzeLocal(data, { keep = [], now = Date.now() } = {}) {
  const folderName = basename(String(data.folder || '').replace(/[\\/]+$/, '')) || null;
  const items = (data.branches || []).map((b) => {
    const v = localVerdict(b, { base: data.base, head: data.head, worktrees: data.worktrees || [], keep, repo: data.github?.repo || null, folderName, now });
    return { branch: b.name, sha: b.sha, since: b.committedDate, aheadBy: b.aheadBy ?? null, group: v.group, reason: v.reason, why: v.why, ...(v.kept ? { kept: true } : {}) };
  });
  const t = (i) => (i.since ? Date.parse(i.since) : 0);
  items.sort((a, b) => (a.group === 'delete' ? 0 : 1) - (b.group === 'delete' ? 0 : 1) || (b.kept ? 1 : 0) - (a.kept ? 1 : 0) || t(a) - t(b) || a.branch.localeCompare(b.branch));
  const counts = { delete: items.filter((i) => i.group === 'delete').length, keep: items.filter((i) => i.group === 'keep').length };
  const reasons = Object.fromEntries(LOCAL_REASONS.map(([r]) => [r, items.filter((i) => i.reason === r).length]));
  return { items, counts, reasons };
}

/** Deletes a clone's "delete" rows (analyzeLocal), at most LIMITS.maxDeletes at once, each checked again just before:
 *  same commit, and still all on origin/<base>. Git itself refuses a branch checked out anywhere. The undo line (the
 *  clone's folder, the branch, its commit and the git command that puts it back) is written before the delete, so a
 *  branch is never gone without a way back. Without `apply` nothing changes. */
export function deleteLocal(data, rows, { apply = false, undoLog, now = Date.now(), log = () => {} } = {}) {
  const done = [], skipped = [];
  let going = 0;
  for (const r of rows) {
    if (r.group !== 'delete') { skipped.push({ ...r, skipped: `it is "keep": ${r.why}` }); continue; }
    if (going >= LIMITS.maxDeletes) { skipped.push({ ...r, skipped: `more than ${LIMITS.maxDeletes} in one run: run it again` }); continue; }
    const sha = gitSha(data.folder, `refs/heads/${r.branch}`);
    if (!sha) { skipped.push({ ...r, skipped: 'it is gone already' }); continue; }
    if (sha !== r.sha) { skipped.push({ ...r, skipped: 'it has new commits since it was checked' }); continue; }
    if (!gitOk(data.folder, ['merge-base', '--is-ancestor', sha, `refs/remotes/origin/${data.base}`])) { skipped.push({ ...r, skipped: `it is not all on origin/${data.base} any more` }); continue; }
    going += 1;
    if (!apply) { done.push({ ...r, dryRun: true }); log(`would delete ${r.branch} (${sha.slice(0, 7)})`); continue; }
    appendFileSync(undoLog, `${JSON.stringify({ at: new Date(now).toISOString(), local: true, folder: data.folder, origin: data.github ? `${data.github.owner}/${data.github.repo}` : data.origin,
      branch: r.branch, sha, why: r.why, label: LABEL, restore: `git -C "${data.folder}" branch ${r.branch} ${sha}` })}\n`);
    try { gitRun(data.folder, ['branch', '-D', r.branch]); done.push(r); log(`deleted ${r.branch} (${sha.slice(0, 7)})`); }
    catch (e) { skipped.push({ ...r, skipped: `git said: ${gitSays(e)}` }); }
  }
  return { done, skipped };
}

/** Puts a clone's deleted branches back from a local undo log, each at its commit (`git branch <name> <sha>`): only
 *  the lines for this clone. A branch that exists again, or a commit the clone no longer has, is left alone. Without
 *  `apply` nothing changes. */
export function undoLocal(folder, lines, { apply = false, log = () => {} } = {}) {
  const top = gitRun(folder, ['rev-parse', '--show-toplevel']).trim();
  const norm = (p) => { const s = resolve(String(p)).replace(/\\/g, '/').replace(/\/+$/, ''); return process.platform === 'win32' ? s.toLowerCase() : s; };
  const done = [], skipped = [];
  for (const r of lines) {
    if (r?.local !== true || typeof r.folder !== 'string' || !BRANCH.test(r.branch || '') || r.branch.includes('..') || !SHA.test(r.sha || '')) { skipped.push({ ...r, skipped: 'not a line of a local sweep' }); continue; }
    if (norm(r.folder) !== norm(top)) { skipped.push({ ...r, skipped: `it is from another clone (${r.folder})` }); continue; }
    if (gitSha(top, `refs/heads/${r.branch}`)) { skipped.push({ ...r, skipped: 'it exists already' }); continue; }
    if (!gitOk(top, ['cat-file', '-e', `${r.sha}^{commit}`])) { skipped.push({ ...r, skipped: 'this clone no longer has that commit' }); continue; }
    if (!apply) { done.push({ ...r, dryRun: true }); log(`would put back ${r.branch} at ${r.sha.slice(0, 7)}`); continue; }
    try { gitRun(top, ['branch', r.branch, r.sha]); done.push(r); log(`put back ${r.branch} at ${r.sha.slice(0, 7)}`); }
    catch (e) { skipped.push({ ...r, skipped: `git said: ${gitSays(e)}` }); }
  }
  return { done, skipped };
}

// ---------- What it writes ----------

const cell = (s) => String(s ?? '').replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
const day = (iso) => (iso ? String(iso).slice(0, 10) : '—');

export function toMarkdown(result, meta) {
  const L = ['# Branches: delete, ask or keep', '',
    `Checked ${meta.checkedWords || day(meta.checked)} on ${meta.owner}'s ${meta.repoCount} repos by GitHub Aquarium's branch-sweeper (\`${LABEL}\`). Checking changed nothing.`, ''];
  for (const [g, title, empty] of GROUPS) {
    const mine = result.items.filter((i) => i.group === g);
    L.push(`## ${title} (${mine.length})`, '');
    if (!mine.length) { L.push(empty, ''); continue; }
    L.push('| # | Repo | Branch | Why | Last commit | Link |', '|--:|---|---|---|---|---|');
    mine.forEach((i, n) => L.push(`| ${n + 1} | ${cell(i.repo)}${i.private ? ' (private)' : ''} | \`${cell(i.branch)}\` | ${cell(i.why)} | ${day(i.since)} | ${i.url} |`));
    L.push('');
  }
  if (meta.notes?.length) L.push('## Not covered', '', ...meta.notes.map((n) => `- ${n}`), '');
  return L.join('\n');
}

/** A local sweep's list as Markdown (--local): what goes and what stays in one clone, with each reason. */
export function toMarkdownLocal(result, meta) {
  const L = ['# Local branches: delete or keep', '',
    `Checked ${meta.checkedWords || day(meta.checked)} in ${meta.folder}${meta.repo ? ` (${meta.repo})` : ''}, against origin/${meta.base} as last fetched (its newest commit: ${day(meta.baseDate)}), by GitHub Aquarium's branch-sweeper (\`${LABEL}\`, --local). It never fetches, and checking changed nothing.`, ''];
  for (const [g, title, empty] of GROUPS.filter(([x]) => x !== 'ask')) {
    const mine = result.items.filter((i) => i.group === g);
    L.push(`## ${title} (${mine.length})`, '');
    if (!mine.length) { L.push(empty, ''); continue; }
    L.push('| # | Branch | Why | Last commit |', '|--:|---|---|---|');
    mine.forEach((i, n) => L.push(`| ${n + 1} | \`${cell(i.branch)}\` | ${cell(i.why)} | ${day(i.since)} |`));
    L.push('');
  }
  return L.join('\n');
}

/** One line with a local sweep's counts, and why the kept branches stay. */
export function localSummary(result, meta) {
  const why = LOCAL_REASONS.filter(([r]) => result.reasons[r]).map(([r, words]) => `${words} ${result.reasons[r]}`).join(' · ');
  return `branch-sweeper --local: ${result.items.length} branches in ${meta.folder}. Safe to delete ${result.counts.delete} · keep ${result.counts.keep}${why ? ` (${why})` : ''}.`;
}

/** The day in Denver, YYYYMMDD, for a file name: Astra's day, not UTC's (card 364 found the undo log's name in UTC). */
export function denverStamp(ms = Date.now()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Denver', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return `${p.year}${p.month}${p.day}`;
}

/** The file GitHub Aquarium's page reads on this PC: one global, never fetched from anywhere else. */
export function pageData(result, meta) {
  // The main branches are left out: every repo has one, and listing them would bury the branches that matter.
  const items = result.items.filter((i) => i.group !== 'keep' || i.branch !== i.base);
  const counts = Object.fromEntries(GROUPS.map(([g]) => [g, items.filter((i) => i.group === g).length]));
  const data = { schema: SCHEMA, label: LABEL, checked: meta.checked, owner: meta.owner, repos: meta.repoCount, counts, notes: meta.notes || [], items };
  return `// Written by ${LABEL} on this PC. Private: never commit it.\nwindow.${PAGE_VAR} = ${JSON.stringify(data)};\n`;
}

export const dataFile = (name) => join(homedir(), 'Documents', ...DATA_DIR, name);

function token() {
  const t = process.env.SWEEPER_TOKEN || process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (t) return t;
  try { return execFileSync('gh', ['auth', 'token'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return null; }
}

const isMain = () => { try { return !!process.argv[1] && realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1]); } catch { return false; } };

if (isMain()) {
  const args = process.argv.slice(2);
  const opt = (name) => { const i = args.indexOf(name); return i < 0 ? undefined : args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true; };
  const registry = JSON.parse(readFileSync(new URL('../pets.json', import.meta.url), 'utf8'));
  const owner = farmOwner(registry);
  const yes = args.includes('--yes');
  // Astra's keep list, read before GitHub is asked anything. A list that cannot be read stops here, so a typo in it
  // never lets a kept branch into a plan or a delete, and --apply also stops when the file is missing. (--undo only
  // puts branches back, so it does not need it.)
  const keepFile = dataFile(KEEP_FILE);
  const loadKeep = (required = false) => {
    try { return readKeepList(keepFile, { required }); } catch (e) { console.error(`${e.message} Fix it first: nothing was checked or deleted.`); process.exit(1); }
  };
  const keepLine = (keep, found, where = 'on GitHub') => console.error(existsSync(keepFile)
    ? `keep list: ${keep.length} ${keep.length === 1 ? 'branch' : 'branches'} Astra keeps${found === undefined ? '' : `, ${found} found ${where}`} (${keepFile})`
    : `keep list: none, no file at ${keepFile} (--apply does not run without one)`);
  if (args.includes('--local')) {
    // A clone on this PC (finding D9): git only, no token and no network. A dry run unless --apply.
    const folder = opt('--local');
    if (typeof folder !== 'string') { console.error('--local needs a clone\'s folder: --local <repo folder>'); process.exit(1); }
    if (typeof opt('--apply') === 'string') { console.error('With --local, --apply takes no plan file: it deletes what the dry run lists. Nothing was changed.'); process.exit(1); }
    const go = args.includes('--apply');
    const log = (s) => console.error(`  ${s}`);
    if (typeof opt('--undo') === 'string') {
      const lines = readFileSync(opt('--undo'), 'utf8').split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l));
      const r = undoLocal(folder, lines, { apply: go, log });
      for (const s of r.skipped) console.error(`  skipped ${s.branch}: ${s.skipped}`);
      console.error(`${go ? 'Done' : 'Dry run (nothing changed; add --apply)'}: ${r.done.length} put back, ${r.skipped.length} skipped.`);
      process.exit(0);
    }
    const keep = loadKeep(go); // like --apply on GitHub, deleting does not run without the keep list
    let data;
    try { data = readLocal(folder); } catch (e) { console.error(`${gitSays(e)} Nothing was changed.`); process.exit(1); }
    if (go) {
      // The animal guard (AGENTS.md: a script that acts on a repo calls it first): only a clone of one of this farm's
      // animals, by its GitHub origin.
      try {
        if (!data.github) throw new Error(`Animal guard: refusing to delete branches in ${data.folder}: its origin (${data.origin || 'none'}) is not a repo on GitHub.`);
        assertAnimal(registry, `${data.github.owner}/${data.github.repo}`, 'delete branches in a clone of');
      } catch (e) { console.error(`${e.message} Nothing was deleted.`); process.exit(1); }
    }
    const now = Date.now();
    const result = analyzeLocal(data, { keep, now });
    const meta = { folder: data.folder, repo: data.github ? `${data.github.owner}/${data.github.repo}` : data.origin, base: data.base, baseDate: data.baseDate, checked: new Date(now).toISOString(),
      checkedWords: new Date(now).toLocaleString('en-US', { timeZone: 'America/Denver', dateStyle: 'medium', timeStyle: 'short' }) + ' Denver' };
    if (typeof opt('--md') === 'string') writeFileSync(opt('--md'), toMarkdownLocal(result, meta));
    else process.stdout.write(toMarkdownLocal(result, meta));
    keepLine(keep, result.items.filter((i) => i.kept).length, 'in this clone');
    console.error(localSummary(result, meta));
    if (!go) { console.error('Dry run: nothing changed. Add --apply to delete the "Safe to delete" branches; each is written to an undo log first.'); process.exit(0); }
    const undoLog = dataFile(`branch-sweeper-local-undo-${denverStamp(now)}.jsonl`);
    mkdirSync(dirname(undoLog), { recursive: true });
    const r = deleteLocal(data, result.items.filter((i) => i.group === 'delete'), { apply: true, undoLog, now, log });
    for (const s of r.skipped) console.error(`  skipped ${s.branch}: ${s.skipped}`);
    console.error(`Done: ${r.done.length} deleted, ${r.skipped.length} skipped.`);
    if (r.done.length) console.error(`undo log: ${undoLog} (put them back: npm run branch-sweeper -- --local "${data.folder}" --undo "${undoLog}" --apply)`);
    process.exit(0);
  }
  const t = token();
  if (!t) { console.error('No GitHub token: sign in with `gh auth login`, or set GITHUB_TOKEN.'); process.exit(1); }
  const writing = typeof opt('--apply') === 'string' || typeof opt('--undo') === 'string';
  if (writing) {
    const keep = typeof opt('--apply') === 'string' ? loadKeep(true) : [];
    const me = (await graphql(t, 'query { viewer { login } }')).viewer.login;
    assertSignedInAsOwner(registry, me);
    const log = (s) => console.error(`  ${s}`);
    let r;
    if (typeof opt('--apply') === 'string') {
      keepLine(keep);
      const undoLog = dataFile(`branch-sweeper-undo-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}.jsonl`);
      mkdirSync(dirname(undoLog), { recursive: true });
      r = await apply(t, JSON.parse(readFileSync(opt('--apply'), 'utf8')), { owner, yes, undoLog, log, keep });
      if (yes && r.done.length) console.error(`undo log: ${undoLog} (put them back: npm run branch-sweeper -- --undo "${undoLog}" --yes)`);
    } else {
      const lines = readFileSync(opt('--undo'), 'utf8').split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l));
      r = await undo(t, lines, { owner, yes, log });
    }
    for (const s of r.skipped) console.error(`  skipped ${s.repo} ${s.branch}: ${s.skipped}`);
    console.error(`${yes ? 'Done' : 'Dry run (nothing changed; add --yes)'}: ${r.done.length} ${typeof opt('--apply') === 'string' ? 'deleted' : 'put back'}, ${r.skipped.length} skipped.`);
    process.exit(0);
  }
  const keep = loadKeep();
  const repos = await listRepos(t, owner);
  const got = await collect(t, repos, { onProgress: (p) => p.phase === 'repos' && process.stderr.write(`  repos ${p.done}/${p.total}\n`) });
  const data = { owner, checked: new Date().toISOString(), ...got };
  const result = analyze(data, { keep });
  const lost = keepNotes(keep, result);
  keepLine(keep, result.items.filter((i) => i.kept).length);
  for (const n of lost) console.error(`  ${n}`);
  const shown = data.repos.filter((r) => !r.hidden);
  const meta = { owner, checked: data.checked, repoCount: shown.length, notes: [...data.notes, ...lost],
    checkedWords: new Date(data.checked).toLocaleString('en-US', { timeZone: 'America/Denver', dateStyle: 'medium', timeStyle: 'short' }) + ' Denver' };
  const md = opt('--md');
  if (md === true) process.stdout.write(toMarkdown(result, meta));
  else if (typeof md === 'string') writeFileSync(md, toMarkdown(result, meta));
  const plan = opt('--plan');
  if (plan) {
    const file = typeof plan === 'string' ? plan : dataFile(`branch-sweeper-plan-${data.checked.slice(0, 10).replace(/-/g, '')}.json`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify(makePlan(result, meta), null, 1));
    console.error(`plan: ${file}`);
  }
  if (!args.includes('--no-page-data')) {
    const file = typeof opt('--page-data') === 'string' ? opt('--page-data') : dataFile('branch-sweeper-page-data.js');
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, pageData(result, meta));
    console.error(`page data: ${file}${existsSync(file) ? '' : ' (not written)'}`);
  }
  const c = result.counts;
  console.error(`branch-sweeper: ${meta.repoCount} repos, ${result.items.length} branches. Safe to delete ${c.delete} · ask Astra ${c.ask} · keep ${c.keep}.`);
  process.exit(0);
}
