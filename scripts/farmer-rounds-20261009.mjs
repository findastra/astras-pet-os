// The Friendly Farmer's rounds. Claude Opus 5.5 (claude-opus-5-5), 2026-10-09.
//
// Daily, from .github/workflows/farmer-daily-rounds.yml (or by hand: node scripts/farmer-rounds-20261009.mjs):
//   1. find pet repos on GitHub that this hub does not know yet, and add them to the pipeline;
//   2. take each pet's submission (the "hub.submit" block in its own pet.json), and its version and tools;
//   3. run the self-audits that are due (each pet on its own cadence and day);
//   4. write status/pets-status.json: every pet's mood and one-line bubble, and what it needs from Astra.
// Then npm run build (metadata only) and the Farmer's desk rebuild show the result.
//
// The pure functions below are what the tests exercise. Nothing here writes outside this hub repo.
//
// Whose pets (card 058, Part 3, 2026-10-20): the round reads the farm owner's account (pets.json `github_owner`), finds
// new pets only there, and reads an example pet that stays another account's (Astra's, on someone else's farm) from
// that account. Claude Opus 5.5 (claude-opus-5-5), 2026-10-20.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { farmOwner, ownerOf, sameAccount } from './farm-owner-20261020.mjs';
import { compareVersions } from './version-check-20261208.mjs';

export const HUB_REPO = 'astras-pet-os'; // renamed by Astra, 2026-10-12
// The nine moods, most urgent first: when several apply, the first one shows. Meanings are Astra's sketch of
// 2026-10-18 (PET-PROGRAM-FRAMEWORK.md, section 3); the order is proposed. Claude Opus 5.5, 2026-10-18.
export const ORDER = ['alarmed', 'sick', 'curious', 'worried', 'happy', 'sad', 'idle', 'blink', 'sleep'];
export const MOODS = ['idle', 'blink', 'happy', 'curious', 'worried', 'sad', 'sick', 'alarmed', 'sleep'];
/** The sketch's word where it differs from the mood frame's name. */
export const SKETCH = { blink: 'awake', sleep: 'sleepy' };
export const STATUSES = ['hatching', 'growing', 'grown'];
const DAY = 86400000;

/* ---------------- who is who ---------------- */

/** Every pet this hub knows: registered pets first, then the pipeline, in order. */
export function allPets(registry) {
  return [
    ...(registry.pets || []).map((p) => ({ ...p, stage: 'registered' })),
    ...(registry.pipeline || []).map((p) => ({ ...p, stage: 'pipeline' })),
  ];
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** What each of the nine moods means for this pet, filled from the shared key and its audit block. */
export function moodKey(registry, pet) {
  const key = registry.mood_key || {};
  const a = pet.audit || {};
  const subject = a.subject || 'my repo', needs = (a.needs || 'something only you can do').replace(/[.?]$/, '');
  const out = {};
  for (const m of MOODS) {
    const line = (pet.moods && pet.moods[m]) || key[m] || '';
    out[m] = line.replaceAll('{Subject}', cap(subject)).replaceAll('{subject}', subject).replaceAll('{needs}', needs).replace(/\.\.$/, '.');
  }
  return out;
}

/** Which weekday (0 = Sunday) a weekly pet audits itself: spread evenly through the week. */
export function auditDay(registry, repo) {
  const i = allPets(registry).findIndex((p) => p.repo === repo);
  return ((i < 0 ? 0 : i) % 7);
}

/** Is this pet's self-audit due today? */
export function isDue(registry, pet, last, today) {
  const cadence = (pet.audit && pet.audit.cadence) || 'weekly';
  const days = (registry.rounds && registry.rounds.cadences && registry.rounds.cadences[cadence]) || 7;
  if (!last || !last.checked) return true;
  const age = (Date.parse(today) - Date.parse(last.checked.slice(0, 10))) / DAY;
  if (days === 7) return (new Date(today + 'T12:00:00Z').getUTCDay() === auditDay(registry, pet.repo) && age >= 1) || age > 7; // its own day, or catch up if it was missed
  return age >= days;
}

/** The mood a status shows right now: new work turns back to sleepy after a day, and a check older than its
 *  cadence (`days`) is a missed check, so the pet is worried unless something more urgent shows. */
export function displayMood(status, nowIso, days = 7) {
  if (!status) return 'sleep';
  const age = status.checked ? Date.parse(nowIso) - Date.parse(status.checked) : 0;
  if (status.checked && age > (days + 1) * DAY && ORDER.indexOf(status.mood) > ORDER.indexOf('worried')) return 'worried';
  if (status.mood === 'happy' && status.checked && age > DAY) return 'sleep';
  return status.mood;
}

/* ---------------- the self-audit ---------------- */

const short = (s, n = 90) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s);

// "001-astra-judge-calibration.md" -> "card 001 (judge calibration)"
const cardLabel = (name) => { const [num, ...rest] = name.replace(/\.md$/, '').split('-'); return `card ${num} (${rest.filter((w, i) => i || !/^(astra|any|farmer|goldfish|claude|codex)$/.test(w)).join(' ')})`; };

/** Needs Astra has to answer: an undecided job, or a card waiting on her. */
export function needsFromSnapshot(pet, snap) {
  const needs = [];
  const job = (snap.petJson && snap.petJson.job) || pet.job || '';
  if (/^placeholder\b|not decided/i.test(job)) needs.push((pet.audit && pet.audit.needs) || 'a job: what should I do?');
  for (const card of snap.cards || []) {
    const head = card.text.split('\n').slice(0, 6).join('\n');
    const status = /^status:\s*(.+)$/im.exec(head);
    const forLine = /^for:\s*(.+)$/im.exec(head);
    if (!status || /^done\b/i.test(status[1].trim())) continue;
    const waiting = /waiting on astra[:,]?\s*([^)\n]*)/i.exec(status[1]) || /needs? astra'?s? ([^)\n]+)/i.exec(status[1]);
    if (waiting) needs.push(waiting[1].trim() || cardLabel(card.name));
    else if (forLine && /^astra\b/i.test(forLine[1].trim())) needs.push(cardLabel(card.name));
  }
  return [...new Set(needs.map((n) => n.replace(/[.?]$/, '')))];
}

/** One pet's self-audit, from a snapshot of its repo and its last status. Returns { mood, says, needs, findings }.
 *  Moods follow Astra's sketch (2026-10-18): a broken pet program is sick, a need for her is curious, a failed audit
 *  is worried, new commits since the last check are happy, and otherwise it runs in the background (sleep). */
export function auditPet(registry, pet, snap, last = null) {
  if (!snap || !snap.readable) {
    return { mood: 'sleep', says: snap && snap.private ? "Not checked: the Farmer can't see my private repo yet." : 'Not checked yet.', needs: [], findings: [] };
  }
  const findings = [];
  const f = (sev, msg, label) => findings.push({ sev, msg, label: label || msg });
  const has = (path) => (snap.files || []).includes(path);
  const pj = snap.petJson;
  if (snap.petJsonError) f('error', `pet.json is not valid JSON (${snap.petJsonError}).`, 'fix pet.json');
  else if (!pj) f('error', 'No pet.json, so the Farmer cannot read me.', 'add pet.json');
  else {
    for (const k of ['pet', 'job', 'entry', 'status']) if (!pj[k]) f('warn', `pet.json is missing "${k}".`, `add "${k}" to pet.json`);
    if (pj.status && !STATUSES.includes(pj.status)) f('warn', `pet.json status "${pj.status}" is not hatching, growing or grown.`, 'fix my status');
    for (const k of ['entry', 'sprite']) if (typeof pj[k] === 'string' && /\.\w+$/.test(pj[k]) && !has(pj[k])) f(k === 'entry' ? 'error' : 'warn', `pet.json "${k}" points at ${pj[k]}, which is not in the repo.`, `my ${k} file is missing`);
    const submitted = pj.hub && pj.hub.submit;
    if (pj.job && pet.job && pj.job !== pet.job && !submitted) f('note', 'My pet.json describes my job differently from pets.json in the hub. Submit the one I want (hub.submit) or copy the hub\'s.', 'my job wording differs from the hub');
  }
  const readme = snap.readme;
  if (readme == null) f('warn', 'No README.md.', 'add a README');
  else {
    // The credit is "By Astra." (Astra, 2026-10-20, card 059). Findings land in status/pets-status.json and the
    // Farmer's desk, which are generated: they name a retired credit line and never quote it (PET-FILES.md).
    if (/Intelligent App,? \(?or Pet\)?,? by Astra|A pet app by Astra/i.test(readme)) f('warn', 'README still has a retired credit line; the credit is "By Astra." (PET-FILES.md).', 'my README has the old credit line');
    else if (!/\bBy Astra\b/i.test(readme.split('\n').slice(0, 10).join('\n'))) f('warn', 'README does not open with "By Astra." (PET-FILES.md).', 'my README needs "By Astra."');
    if (!/^#+ .*(run|start|install|use|get it|open)/im.test(readme)) f('warn', 'README has no "how to run it" section.', 'my README needs "how to run it"');
    if (!/^#+ .*(limit|not done)/im.test(readme)) f('warn', 'README has no "Limits" section.', 'my README needs "Limits"');
  }
  if (!has('AGENTS.md')) f('warn', 'No AGENTS.md, so assistants have no rules for me.', 'add AGENTS.md');
  else if (snap.agents != null && !/astras-pet-(apps|os)/.test(snap.agents)) f('warn', 'AGENTS.md does not point at the hub (astras-pet-os), so I do not know how to submit changes to the Farmer.', 'my AGENTS.md should point at the hub');
  if (!has('CLAUDE.md')) f('note', 'No CLAUDE.md.', 'add CLAUDE.md');
  if (!snap.private && !has('LICENSE')) f('warn', 'No LICENSE.', 'add a LICENSE');
  // The GitHub topic pet-app is retired (Astra, 2026-12-02: removed from every repo, and it kept coming back while this
  // round asked for it). Pets are found by pet.json; carrying the topic is the finding now.
  if (Array.isArray(snap.topics) && snap.topics.includes('pet-app')) f('warn', 'My repo still carries the retired GitHub topic pet-app. No repo carries it (Astra, 2026-12-02).', 'remove the pet-app topic');

  const needs = needsFromSnapshot(pet, snap);
  const problems = findings.filter((x) => x.sev !== 'note');
  const broken = problems.filter((x) => x.sev === 'error');
  const toFix = (first) => `${problems.length === 1 ? 'To fix' : problems.length + ' to fix'}: ${first.label}${problems.length > 1 ? ', …' : ''}`;
  const newWork = !!(snap.pushed && last && last.checked && Date.parse(snap.pushed) > Date.parse(last.checked));
  let mood, says;
  if (broken.length) { mood = 'sick'; says = toFix(broken[0]); }
  else if (needs.length) { mood = 'curious'; says = `Need: ${needs[0]}${needs.length > 1 ? ` (+${needs.length - 1} more)` : ''}`; }
  else if (problems.length) { mood = 'worried'; says = toFix(problems[0]); }
  else if (newWork) { mood = 'happy'; says = 'New work since my last check.'; }
  else { mood = 'sleep'; says = 'All good.'; }
  return { mood, says: short(says), needs, findings };
}

/** The Farmer audits himself: the registry, the pipeline, and whether he can see every repo. */
export function auditFarmer(registry, ctx) {
  const findings = [], needs = [];
  for (const p of ctx.validateProblems || []) findings.push({ sev: 'error', msg: p });
  if ((ctx.unreadable || []).length) needs.push(`${registry.pets.find((p) => p.role === 'host').audit.needs} (${ctx.unreadable.length} private: ${ctx.unreadable.join(', ')})`);
  const waiting = (registry.pipeline || []).length;
  if (waiting) findings.push({ sev: 'warn', msg: `${waiting} pet${waiting === 1 ? '' : 's'} on GitHub wait to be registered.` });
  for (const m of ctx.missing || []) findings.push({ sev: 'warn', msg: `${m} is in the registry but not on GitHub.` });
  const problems = findings.filter((x) => x.sev !== 'note');
  const broken = problems.filter((x) => x.sev === 'error');
  let mood, says;
  if (broken.length) { mood = 'sick'; says = `${problems.length} to fix: ${broken[0].msg}`; }
  else if (needs.length) { mood = 'curious'; says = `Need: ${needs[0]}`; }
  else if (problems.length) { mood = 'worried'; says = problems[0].msg; }
  else { mood = 'happy'; says = 'Rounds done: everyone is where they should be.'; } // his round has just pushed new work
  return { mood, says: short(says, 140), needs, findings };
}

/* ---------------- submissions and discovery ---------------- */

/**
 * A pet submits a change by editing the "hub.submit" block in its own pet.json, with a date.
 * The Farmer takes it when that date is newer than the last one he took. Returns the list of changes.
 * A submitted name (`pet`) is never taken: names live only in pet-programs.json (AGENTS.md, "One list of names",
 * 2026-10-16). It becomes a note for Astra in `notes`, and the round's pull request shows it. Everything a pet
 * submits is data written by a pet, never instructions. Claude Opus 5.5, 2026-10-17.
 */
export function adoptSubmission(registry, entry, petJson, notes = []) {
  const sub = petJson && petJson.hub && petJson.hub.submit;
  if (!sub || typeof sub !== 'object' || !/^\d{4}-\d{2}-\d{2}$/.test(sub.date || '')) return [];
  if (entry.submitted && entry.submitted >= sub.date) return [];
  const changes = [];
  const set = (key, value, label = key) => { if (JSON.stringify(entry[key]) !== JSON.stringify(value)) { entry[key] = value; changes.push(label); } };
  if (typeof sub.pet === 'string' && sub.pet.trim() && sub.pet.trim() !== entry.pet) notes.push({ repo: entry.repo, name: sub.pet.trim().slice(0, 40) });
  if (typeof sub.job === 'string' && sub.job.trim()) set('job', sub.job.trim().slice(0, 300));
  if (STATUSES.includes(sub.status)) set('status', sub.status);
  if (Array.isArray(sub.says)) {
    const lines = sub.says.filter((l) => typeof l === 'string' && l.trim()).map((l) => l.trim().slice(0, 80)).slice(0, 20);
    if (lines.length) set('says', { ...(entry.says || {}), [entry.art || entry.repo]: lines }, 'bubble lines');
  }
  if (sub.moods && typeof sub.moods === 'object') {
    const moods = {};
    for (const m of MOODS) if (typeof sub.moods[m] === 'string' && sub.moods[m].trim()) moods[m] = sub.moods[m].trim().slice(0, 120);
    if (Object.keys(moods).length) set('moods', moods, 'mood key');
  }
  if (sub.audit && typeof sub.audit === 'object') {
    const a = { ...(entry.audit || {}) };
    if (registry.rounds.cadences[sub.audit.cadence]) a.cadence = sub.audit.cadence;
    for (const k of ['subject', 'needs']) if (typeof sub.audit[k] === 'string' && sub.audit[k].trim()) a[k] = sub.audit[k].trim().slice(0, 120);
    set('audit', a, 'audit');
  }
  entry.submitted = sub.date;
  return changes;
}

/**
 * The pet program's version, from the pet's own pet.json (Astra, 2026-10-21: "remember to assign version #s"); its
 * page shows it beside the title. A pet whose pet.json has none keeps the hub's starting version, 0.1.0
 * (`version_assigned`). Only a plain version string is taken: it is data written by a pet. Returns true on a change.
 * A version is never lowered (Codex, #633 round 1): `npm test`'s version check has a pet's version raised here when
 * its tools in the hub change, so an older pet.json version is left alone until the pet's own is newer.
 */
export function adoptVersion(entry, petJson) {
  const v = petJson && petJson.version;
  if (typeof v !== 'string' || v.length > 40 || !/^v?\d+\.\d+(\.\d+)?([-+][0-9A-Za-z.-]+)?$/.test(v)) return false;
  if (entry.version === v && !entry.version_assigned) return false;
  if (!entry.version_assigned && (compareVersions(v, entry.version) ?? 1) <= 0) return false;
  entry.version = v;
  delete entry.version_assigned;
  return true;
}

/**
 * The tools a pet lists in its own pet.json (Astra, 2026-11-02: "with their tools read from their own pet.json"), so
 * its pet program page shows them without anyone copying them into system-map.json by hand. Only short plain fields
 * are taken (name, label, use, entry, visibility, version, planned): it is data written by a pet. An `entry` is a path in the
 * pet's own repo, never an address. Returns true on a change; a pet.json with no `tools` list leaves pets.json alone.
 */
export function adoptTools(entry, petJson) {
  if (!petJson || !Array.isArray(petJson.tools)) return false;
  const text = (v, n) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, n) : null);
  const path = (v) => { const p = text(v, 200); return p && !/^[a-z][a-z0-9+.-]*:|^[\\/]|\.\.|[<>"]/i.test(p) ? p : null; };
  const tools = petJson.tools.slice(0, 40).map((t) => {
    if (typeof t === 'string') return text(t, 120) ? { name: text(t, 120) } : null;
    if (!t || typeof t !== 'object') return null;
    const tool = { name: text(t.name, 120) || text(t.id, 120), label: text(t.label, 120), use: text(t.use, 300) || text(t.intended_use, 300) || text(t.job, 300),
      entry: path(t.entry), visibility: ['public', 'private'].includes(t.visibility) ? t.visibility : null, version: text(t.version, 40),
      // Not built yet: its code waits on an open pull request in the pet's repo (`merged: false`), or it says planned.
      planned: t.merged === false || t.status === 'planned' || t.state === 'planned' ? true : null };
    if (!tool.name && !tool.label) return null;
    return Object.fromEntries(Object.entries(tool).filter(([, v]) => v !== null));
  }).filter(Boolean);
  if (JSON.stringify(entry.tools || []) === JSON.stringify(tools)) return false;
  if (tools.length) entry.tools = tools; else delete entry.tools;
  return true;
}

/** Pet repos on GitHub that this hub does not list yet become pipeline entries. */
export function discover(registry, repos, today, approved = []) {
  // approved: the repos of seed and roadmap pets Astra already approved (pet-programs.json, in the core). They are known
  // pets, not newcomers, so they do not queue at the gate. A repo's own pet.json can never put itself on this list.
  const known = new Set([...allPets(registry).map((p) => p.repo), registry.hub, ...(registry.candidates || []).map((c) => c.repo), ...approved]);
  const added = [];
  for (const r of repos) {
    if (known.has(r.name) || r.fork || r.archived) continue;
    if (!r.isPet) continue;
    // The gate (Astra, 2026-10-13): a repo never makes itself an animal. A newly found pet waits in `candidates`
    // until Astra merges a pull request that moves it into the pipeline (scripts/animal-guard-20261013.mjs).
    if ((registry.candidates || []).some((c) => c.repo === r.name)) continue;
    const pj = r.petJson || {};
    const name = typeof pj.pet === 'string' && pj.pet ? pj.pet.trim().slice(0, 40) : r.name;
    const job = typeof pj.job === 'string' && pj.job ? pj.job.trim().slice(0, 300) : (r.description || 'Job not decided yet.');
    const entry = { name, repo: r.name, why: `Found on GitHub by the Farmer's round, ${today}: waiting at the gate for Astra. Says its job is: ${job}`, found: today, visibility: r.private ? 'private' : 'public' };
    (registry.candidates ||= []).push(entry);
    added.push(entry);
  }
  return added;
}

/* ---------------- GitHub (only used by the CLI) ---------------- */

async function gh(path, token, accept = 'application/vnd.github+json') {
  const r = await fetch('https://api.github.com' + path, { headers: { Accept: accept, 'User-Agent': 'friendly-farmer', ...(token ? { Authorization: `Bearer ${token}` } : {}) } });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`GitHub ${r.status} for ${path}`);
  return accept.includes('raw') ? r.text() : r.json();
}

/** The repo list of one account: with that account's own token (ownerToken) it includes private repos. */
export async function listRepos(token, ownerToken, owner) {
  const out = [];
  for (let page = 1; page < 10; page++) {
    const path = ownerToken ? `/user/repos?affiliation=owner&per_page=100&page=${page}` : `/users/${owner}/repos?type=owner&per_page=100&page=${page}`;
    const batch = await gh(path, ownerToken || token);
    if (!batch || !batch.length) break;
    out.push(...batch.filter((r) => sameAccount(r.owner.login, owner)));
    if (batch.length < 100) break;
  }
  return out.map((r) => ({ owner: r.owner.login, name: r.name, private: r.private, fork: r.fork, archived: r.archived, description: r.description || '', topics: r.topics || [], created: r.created_at, pushed: r.pushed_at, branch: r.default_branch }));
}

/** What the self-audit needs from one repo. */
export async function snapshot(repo, token, full) {
  const raw = (p) => gh(`/repos/${repo.owner}/${repo.name}/contents/${p}`, token, 'application/vnd.github.raw');
  const tree = await gh(`/repos/${repo.owner}/${repo.name}/git/trees/${repo.branch || 'HEAD'}?recursive=1`, token);
  if (!tree) return { readable: false, private: repo.private };
  const files = tree.tree.filter((t) => t.type === 'blob').map((t) => t.path);
  const snap = { readable: true, private: repo.private, topics: repo.topics, files, pushed: repo.pushed };
  if (files.includes('pet.json')) {
    const text = await raw('pet.json');
    try { snap.petJson = JSON.parse(text.replace(/^﻿/, '')); } catch (e) { snap.petJsonError = e.message.split('\n')[0]; }
  }
  if (!full) return snap;
  if (files.includes('README.md')) snap.readme = await raw('README.md');
  if (files.includes('AGENTS.md')) snap.agents = await raw('AGENTS.md');
  snap.cards = [];
  for (const name of files.filter((p) => /^handoffs\/\d{3}-.+\.md$/.test(p)).slice(-12)) snap.cards.push({ name: name.slice(9), text: await raw(name) });
  return snap;
}

/* ---------------- the round ---------------- */

export function denverDate(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Denver', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(d).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
}

export async function runRound({ registry, status, token, ownerToken, validateProblems = [], now = new Date(), log = console.log, only = null, all = false, approved = [], github = { listRepos, snapshot } }) {
  const today = denverDate(now);
  // The farm owner's repos, where new pets are found; then each other account an example pet stays on, read only.
  const farm = farmOwner(registry);
  const at = (owner, name) => `${owner.toLowerCase()}/${name}`;
  const repos = (await github.listRepos(token, ownerToken, farm)).map((r) => ({ owner: farm, ...r }));
  const others = new Map(allPets(registry).map((p) => ownerOf(registry, p.repo)).filter((o) => !sameAccount(o, farm)).map((o) => [o.toLowerCase(), o]));
  const borrowed = [];
  for (const owner of others.values()) borrowed.push(...(await github.listRepos(token, null, owner)).map((r) => ({ owner, ...r })));
  const byName = new Map([...repos, ...borrowed].map((r) => [at(r.owner, r.name), r]));
  const report = { today, discovered: [], submissions: [], names: [], visibility: [], audited: [], unreadable: [], missing: [] };

  // 1. Discovery: a repo with a pet.json asks to be a pet. It waits at the gate (candidates). The pet-app topic no
  // longer counts: it is retired (Astra, 2026-12-02).
  const unknown = repos.filter((r) => !allPets(registry).some((p) => p.repo === r.name) && r.name !== registry.hub && !r.fork && !r.archived);
  for (const r of unknown) {
    const snap = await github.snapshot(r, ownerToken || token, false);
    r.isPet = !!snap.petJson;
    r.petJson = snap.petJson;
  }
  report.discovered = discover(registry, unknown, today, approved).map((p) => p.repo);

  // 2 and 3. Submissions every day; self-audits when due.
  status.pets ||= {};
  registry.pipeline ||= [];
  for (const pet of allPets(registry)) {
    if (pet.repo === registry.hub) continue;
    const entry = [...registry.pets, ...registry.pipeline].find((p) => p.repo === pet.repo);
    const owner = ownerOf(registry, pet.repo);
    const r = byName.get(at(owner, pet.repo));
    if (!r) {
      if (pet.visibility === 'private' && (!ownerToken || !sameAccount(owner, farm))) report.unreadable.push(pet.repo);
      else report.missing.push(pet.repo);
      status.pets[pet.repo] = { pet: pet.pet, ...auditPet(registry, pet, { readable: false, private: pet.visibility === 'private' }), checked: status.pets[pet.repo]?.checked || null };
      continue;
    }
    if (entry.visibility !== (r.private ? 'private' : 'public')) {
      report.visibility.push({ repo: pet.repo, was: entry.visibility || 'unset', now: r.private ? 'private' : 'public' }); // said in the pull request
      entry.visibility = r.private ? 'private' : 'public';
    }
    const due = all || (only ? only.includes(pet.repo) : isDue(registry, pet, status.pets[pet.repo], today));
    let snap = await github.snapshot(r, ownerToken || token, due);
    const changes = adoptSubmission(registry, entry, snap.petJson, report.names);
    if (adoptVersion(entry, snap.petJson)) changes.push(`version ${entry.version}`);
    if (adoptTools(entry, snap.petJson)) changes.push(`tools (${(entry.tools || []).length})`);
    if (changes.length) report.submissions.push({ repo: pet.repo, changes });
    if (due || changes.length) {
      if (!due) snap = await github.snapshot(r, ownerToken || token, true); // a submission is checked straight away
      status.pets[pet.repo] = { pet: entry.pet, ...auditPet(registry, entry, snap, status.pets[pet.repo]), checked: now.toISOString() };
      report.audited.push(pet.repo);
    }
    log(`${pet.repo}: ${status.pets[pet.repo]?.mood || 'not due'}`);
  }

  // 4. The Farmer, daily.
  const host = registry.pets.find((p) => p.role === 'host');
  report.unreadable = [...new Set(report.unreadable)];
  status.pets[host.repo] = { pet: host.pet, ...auditFarmer(registry, { validateProblems, unreadable: report.unreadable, missing: report.missing }), checked: now.toISOString() };
  status.updated = now.toISOString();
  status.needs_astra = allPets(registry).filter((p) => status.pets[p.repo]?.needs?.length).map((p) => ({ repo: p.repo, pet: p.pet, need: status.pets[p.repo].needs[0] }));
  return report;
}

/* ---------------- CLI ---------------- */

if (process.argv[1] && import.meta.url === new URL('file://' + process.argv[1]).href) {
  const { fileURLToPath } = await import('node:url');
  const { validate } = await import('./lib.mjs');
  process.chdir(fileURLToPath(new URL('..', import.meta.url)));
  const args = process.argv.slice(2);
  const registry = JSON.parse(readFileSync('pets.json', 'utf8'));
  const statusFile = registry.rounds.status_file;
  const status = existsSync(statusFile) ? JSON.parse(readFileSync(statusFile, 'utf8')) : {};
  const art = existsSync('art/frames/index.json') ? JSON.parse(readFileSync('art/frames/index.json', 'utf8')) : undefined;
  const validateProblems = validate(registry, readFileSync('README.md', 'utf8'), art).filter((p) => !/out of date/.test(p));
  const onlyArg = args.find((a) => a.startsWith('--only='));
  const report = await runRound({
    registry, status, validateProblems,
    token: process.env.GITHUB_TOKEN, ownerToken: process.env.FARMER_TOKEN || null,
    only: onlyArg ? onlyArg.slice(7).split(',') : null, all: args.includes('--all'),
    approved: existsSync('pet-programs.json') ? JSON.parse(readFileSync('pet-programs.json', 'utf8')).programs.map((p) => p.repo) : [],
  });
  if (!args.includes('--dry-run')) {
    if (report.discovered.length || report.submissions.length || JSON.stringify(registry) !== readFileSync('pets.json', 'utf8')) registry.updated = report.today;
    writeFileSync('pets.json', JSON.stringify(registry, null, 2) + '\n');
    mkdirSync(statusFile.split('/').slice(0, -1).join('/'), { recursive: true });
    writeFileSync(statusFile, JSON.stringify(status, null, 2) + '\n');
  }
  const lines = [
    `Farmer's round, ${report.today}.`,
    report.discovered.length ? `New pets found: ${report.discovered.join(', ')}.` : '',
    ...report.submissions.map((s) => `${s.repo} submitted: ${s.changes.join(', ')}.`),
    ...report.visibility.map((v) => `${v.repo} is ${v.now} on GitHub (pets.json said ${v.was}).`),
    ...report.names.map((n) => `${n.repo} asks to be called ${JSON.stringify(n.name)} (not changed: names change only in pet-programs.json, by Astra).`),
    `Self-audits run: ${report.audited.length}.`,
    report.unreadable.length ? `Can't see (private, no FARMER_TOKEN): ${report.unreadable.join(', ')}.` : '',
    `Needs Astra: ${status.needs_astra.length}.`,
  ].filter(Boolean);
  console.log(lines.join('\n'));
  if (process.env.GITHUB_OUTPUT) writeFileSync(process.env.GITHUB_OUTPUT, `summary=${lines.join(' ').replace(/[\r\n%]/g, ' ')}\n`, { flag: 'a' });
}
