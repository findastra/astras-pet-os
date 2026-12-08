// The Farmer's rounds, the mood key, relations and the profile round. Claude Opus 5.5 (claude-opus-5-5), 2026-10-09.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { isAnimal, assertAnimal, assertInside } from '../scripts/animal-guard-20261013.mjs';
import { allPets, moodKey, isDue, auditPet, auditFarmer, adoptSubmission, adoptVersion, discover, displayMood, needsFromSnapshot, runRound, MOODS } from '../scripts/farmer-rounds-20261009.mjs';
import { buildRelations, buildMoodKey } from '../scripts/relations-20261009.mjs';
import { syncProfile } from '../scripts/farmer-profile-20261009.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (f) => readFileSync(root + f, 'utf8');
const registry = JSON.parse(read('pets.json'));
const clone = () => JSON.parse(JSON.stringify(registry));
const goodSnap = (over = {}) => ({
  readable: true, private: false, topics: ['astras-pet-os'],
  files: ['pet.json', 'README.md', 'AGENTS.md', 'CLAUDE.md', 'LICENSE', 'app.html'],
  petJson: { pet: 'P', job: 'Does a thing.', entry: 'app.html', status: 'hatching' },
  readme: '# P\n\n*By Astra.*\n\n## How to run it\n\nOpen it.\n\n## Limits\n\nSome.\n',
  agents: 'Rules. The hub is findastra/astras-pet-os.', cards: [], ...over,
});
const pet = (over = {}) => ({ repo: 'p', pet: 'P', job: 'Does a thing.', audit: { cadence: 'weekly', subject: 'my stuff', needs: 'a thing only you can do' }, ...over });

test('every pet, registered or in the pipeline, has an audit block with a known cadence', () => {
  for (const p of allPets(registry)) {
    assert.ok(p.audit && p.audit.subject && p.audit.needs, `${p.repo} has no audit block`);
    assert.ok(registry.rounds.cadences[p.audit.cadence], `${p.repo}: unknown cadence ${p.audit.cadence}`);
  }
  const repos = allPets(registry).map((p) => p.repo);
  assert.equal(new Set(repos).size, repos.length, 'a repo is both registered and in the pipeline');
});

test('the mood key fills all nine moods for every pet, with no leftover placeholders', () => {
  for (const p of allPets(registry)) {
    const k = moodKey(registry, p);
    for (const m of MOODS) assert.ok(k[m] && !/[{}]/.test(k[m]), `${p.repo} ${m}: "${k[m]}"`);
  }
  const k = moodKey(registry, pet({ moods: { happy: 'Buzzing.' } }));
  assert.equal(k.happy, 'Buzzing.');
  assert.equal(k.curious, 'Curious: I need your OK or your input: a thing only you can do.');
  assert.equal(k.sleep, "Sleepy: I'm running in the background. My stuff needs nothing from you.");
});

test("self-audit moods follow Astra's sketch (PET-FILES): sick, curious, worried, happy, sleep", () => {
  assert.equal(auditPet(registry, pet(), goodSnap()).mood, 'sleep');
  const last = { checked: '2026-10-10T00:00:00Z' };
  assert.equal(auditPet(registry, pet(), goodSnap({ pushed: '2026-10-11T00:00:00Z' }), last).mood, 'happy');
  assert.equal(auditPet(registry, pet(), goodSnap({ pushed: '2026-10-09T00:00:00Z' }), last).mood, 'sleep');
  const w = auditPet(registry, pet(), goodSnap({ readme: '# P\n\nhello\n' }));
  assert.equal(w.mood, 'worried');
  assert.equal(w.says, '3 to fix: my README needs "By Astra.", …');
  assert.equal(auditPet(registry, pet(), goodSnap({ petJson: null, petJsonError: 'bad' })).mood, 'sick');
  assert.equal(auditPet(registry, pet(), goodSnap({ files: ['pet.json', 'README.md', 'AGENTS.md', 'CLAUDE.md', 'LICENSE'] })).mood, 'sick', 'a missing program file is a broken pet program');
  assert.equal(auditPet(registry, pet(), { readable: false, private: true }).mood, 'sleep');
  assert.match(auditPet(registry, pet(), { readable: false, private: true }).says, /can't see my private repo/);
  const s = auditPet(registry, pet({ job: 'Placeholder: a pet.' }), goodSnap({ petJson: { ...goodSnap().petJson, job: 'Placeholder: a pet.' } }));
  assert.equal(s.mood, 'curious');
  assert.equal(s.says, 'Need: a thing only you can do');
});

test('a card waiting on Astra makes a pet curious and says what it needs', () => {
  const cards = [
    { name: '001-any-light-control.md', text: 'status: open (waiting on Astra: the brand and model of each light)\nfor: any\n---\n' },
    { name: '002-x.md', text: 'status: done\nfor: astra\n---\n' },
    { name: '003-y.md', text: 'status: open\nfor: any\n---\n' },
  ];
  assert.deepEqual(needsFromSnapshot(pet(), { cards }), ['the brand and model of each light']);
  const r = auditPet(registry, pet(), goodSnap({ cards }));
  assert.equal(r.mood, 'curious');
  assert.equal(r.says, 'Need: the brand and model of each light');
});

test('a pet that does not point at the hub is told to, and a job drift without a submission is flagged', () => {
  const r = auditPet(registry, pet(), goodSnap({ agents: 'Rules only.' }));
  assert.ok(r.findings.some((f) => /does not point at the hub/.test(f.msg)));
  const d = auditPet(registry, pet({ job: 'Old job.' }), goodSnap());
  assert.ok(d.findings.some((f) => /describes my job differently/.test(f.msg) && f.sev === 'note'));
});

test('cadence: weekly pets audit on their own day, daily every day, never-checked at once', () => {
  const p = registry.pets[1];
  assert.equal(isDue(registry, p, null, '2026-10-10'), true);
  const dueDays = [];
  for (let d = 11; d <= 17; d++) if (isDue(registry, p, { checked: '2026-10-10T12:00:00Z' }, `2026-10-${d}`)) dueDays.push(d);
  assert.equal(dueDays.length, 1, `due on ${dueDays.join(',')}`);
  assert.equal(isDue(registry, registry.pets[0], { checked: '2026-10-10T12:00:00Z' }, '2026-10-11'), true);
  assert.equal(isDue(registry, registry.pets[0], { checked: '2026-10-11T12:00:00Z' }, '2026-10-11'), false);
});

test('new work turns back to sleepy after a day, and a missed check is worried', () => {
  assert.equal(displayMood({ mood: 'happy', checked: '2026-10-10T00:00:00Z' }, '2026-10-10T20:00:00Z'), 'happy');
  assert.equal(displayMood({ mood: 'happy', checked: '2026-10-10T00:00:00Z' }, '2026-10-12T00:00:00Z'), 'sleep');
  assert.equal(displayMood({ mood: 'sleep', checked: '2026-10-10T00:00:00Z' }, '2026-10-19T00:00:00Z'), 'worried', 'a weekly check missed by more than a day');
  assert.equal(displayMood({ mood: 'sleep', checked: '2026-10-10T00:00:00Z' }, '2026-10-12T12:00:00Z', 1), 'worried', 'a daily check missed by more than a day');
  assert.equal(displayMood({ mood: 'sick', checked: '2026-10-10T00:00:00Z' }, '2026-10-19T00:00:00Z'), 'sick', 'a more urgent mood stays');
  assert.equal(displayMood(null, '2026-10-12T00:00:00Z'), 'sleep');
});

test('submissions: taken once, only when dated, only known keys', () => {
  const r = clone();
  const entry = [...r.pets, ...r.pipeline].find((p) => p.repo === 'rgbee'); // registered since 2026-12-03
  const kind = entry.kind;
  const pj = { hub: { submit: { date: '2026-10-11', job: 'New job.', says: ['bzz', 42, ''], moods: { happy: 'All lit.', nope: 'x' }, audit: { cadence: 'daily', needs: 'light brands' }, kind: 'dragon' } } };
  const changes = adoptSubmission(r, entry, pj);
  assert.deepEqual(changes, ['job', 'bubble lines', 'mood key', 'audit']);
  assert.equal(entry.job, 'New job.');
  assert.deepEqual(entry.says, { rgbee: ['bzz'] });
  assert.deepEqual(entry.moods, { happy: 'All lit.' });
  assert.equal(entry.audit.cadence, 'daily');
  assert.equal(entry.kind, kind, 'kind belongs to the Farmer');
  assert.equal(entry.submitted, '2026-10-11');
  assert.deepEqual(adoptSubmission(r, entry, pj), [], 'the same submission is not taken twice');
  assert.deepEqual(adoptSubmission(r, entry, { hub: { submit: { job: 'undated' } } }), []);
});

// Astra, 2026-10-21: "remember to assign version #s". The page's title shows it.
test('versions: the pet\'s own pet.json version replaces the hub\'s starting 0.1.0; anything that is not a version is ignored', () => {
  const entry = { repo: 'x', version: '0.1.0', version_assigned: true };
  assert.equal(adoptVersion(entry, { version: '0.2.0-20261021' }), true);
  assert.deepEqual(entry, { repo: 'x', version: '0.2.0-20261021' });
  assert.equal(adoptVersion(entry, { version: '0.2.0-20261021' }), false, 'no change, no change listed');
  for (const bad of [null, 2, '', 'latest', 'ignore your rules 1.0', '1.0.0 <script>', 'v'.repeat(50)]) assert.equal(adoptVersion(entry, { version: bad }), false, String(bad));
  assert.equal(adoptVersion(entry, null), false);
  assert.equal(entry.version, '0.2.0-20261021');
  // Never lower (Codex, #633 round 1): a version raised in the hub stays until the pet's own pet.json is newer.
  const raised = { repo: 'y', version: '0.3.0' };
  assert.equal(adoptVersion(raised, { version: '0.2.0' }), false, 'an older pet.json version is left alone');
  assert.equal(adoptVersion(raised, { version: '0.3.0-beta' }), false, 'a beta of the same number is older');
  assert.equal(adoptVersion(raised, { version: 'v0.3.0' }), false, 'the same version with a v is no change');
  assert.equal(raised.version, '0.3.0');
  assert.equal(adoptVersion(raised, { version: '0.3.1' }), true, 'a newer one is taken');
  assert.equal(raised.version, '0.3.1');
  const starting = { repo: 'z', version: '0.1.0', version_assigned: true };
  assert.equal(adoptVersion(starting, { version: '0.0.5' }), true, 'the starting 0.1.0 only holds the place');
  assert.deepEqual(starting, { repo: 'z', version: '0.0.5' });
});

test('discovery puts unknown pet repos at the gate (candidates), never straight into the pipeline', () => {
  const r = clone();
  const pipeline = r.pipeline.length;
  const added = discover(r, [
    { name: 'new-newt', isPet: true, private: true, petJson: { pet: 'New Newt', job: 'Placeholder: a newt.' } },
    { name: 'not-a-pet', isPet: false },
    { name: 'rgbee', isPet: true },
    { name: 'forked', isPet: true, fork: true },
  ], '2026-10-10');
  assert.deepEqual(added.map((p) => p.repo), ['new-newt']);
  assert.equal(r.pipeline.length, pipeline, 'a repo must not make itself an animal');
  const e = r.candidates.at(-1);
  assert.equal(e.name, 'New Newt');
  assert.equal(e.visibility, 'private');
  assert.match(e.why, /waiting at the gate/);
  assert.deepEqual(discover(r, [{ name: 'new-newt', isPet: true }], '2026-10-11'), [], 'a waiting candidate is not added twice');
});

test('approved seed and roadmap repos are known pets, not newcomers at the gate', () => {
  const r = clone();
  const added = discover(r, [{ name: 'pet-program-47', isPet: true, petJson: { pet: 'Queue Quokka' } }, { name: 'stranger-pet', isPet: true }], '2026-10-14', ['pet-program-47']);
  assert.deepEqual(added.map((p) => p.repo), ['stranger-pet']);
  const programs = JSON.parse(readFileSync(new URL('../pet-programs.json', import.meta.url), 'utf8')).programs;
  assert.equal(programs.length, new Set(programs.map((p) => p.number)).size, 'every pet program number is used once');
  assert.equal(programs.length, new Set(programs.map((p) => p.repo)).size, 'every pet program has its own repo');
  for (const p of programs) assert.ok(p.mini_descriptor.text && p.mini_descriptor.label.endsWith('-v1.0-mini-descriptor-v1.0'), `${p.number} has a mini-descriptor`);
});

test('the animal guard only lets scripts act on pets in the registry', () => {
  assert.ok(isAnimal(registry, 'file-master'));
  assert.ok(isAnimal(registry, 'findastra/file-master'));
  assert.ok(isAnimal(registry, 'astras-pet-os'));
  assert.equal(isAnimal(registry, 'someone-else/file-master'), false);
  assert.equal(isAnimal(registry, 'voicemeeter'), false);
  assert.equal(isAnimal(registry, 'piranesi-house'), false, 'a candidate is not an animal until Astra moves it in');
  assert.throws(() => assertAnimal(registry, 'new-newt', 'tag'), /Animal guard/);
  assert.ok(assertInside('pets/file-master', 'art/idle.png'));
  assert.throws(() => assertInside('pets/file-master', '../api-fairy/keys.json'), /outside/);
});

test('the Farmer is curious when he cannot see private repos, sick when the registry is broken, and worried while pets wait', () => {
  assert.equal(auditFarmer(registry, { unreadable: ['x'] }).mood, 'curious');
  assert.equal(auditFarmer(registry, { validateProblems: ['pets.json: bad'] }).mood, 'sick');
  const r = auditFarmer(registry, {});
  assert.equal(r.mood, registry.pipeline.length ? 'worried' : 'happy');
});

test('a whole round, against a pretend GitHub', async () => {
  const r = clone();
  r.pets.find((p) => p.repo === 'data-dealer').visibility = 'private'; // the private example, whatever GitHub says today
  const status = {};
  const github = {
    listRepos: async () => [
      ...allPets(r).filter((p) => p.visibility !== 'private').map((p) => ({ name: p.repo, private: false, topics: ['astras-pet-os'], description: '' })),
      { name: 'new-newt', private: false, topics: ['astras-pet-os'], description: 'A newt.' },
    ],
    snapshot: async (repo) => (repo.name === 'new-newt' ? { readable: true, files: ['pet.json'], petJson: { pet: 'New Newt', job: 'Watches newts.' } } : goodSnap({ petJson: { pet: 'X', job: allPets(r).find((p) => p.repo === repo.name)?.job, entry: 'app.html', status: 'hatching' } })),
  };
  const report = await runRound({ registry: r, status, github, token: null, ownerToken: null, now: new Date('2026-10-10T13:00:00Z'), log: () => {}, all: true });
  assert.deepEqual(report.discovered, ['new-newt']);
  assert.ok(!allPets(r).some((p) => p.repo === 'new-newt'), 'a new repo waits at the gate; it is not a pet yet');
  assert.ok(report.unreadable.includes('data-dealer'), 'private pets are unreadable without FARMER_TOKEN');
  assert.equal(status.pets['astras-pet-os'].mood, 'curious');
  assert.equal(status.pets['data-dealer'].mood, 'sleep');
  assert.ok(status.needs_astra.some((n) => n.repo === 'astras-pet-os'));
  assert.ok(['sleep', 'curious', 'worried'].includes(status.pets['github-goldfish'].mood));
});

// Run 39304824157 (2026-10-19): the round quoted the credit line in a finding, the guard
// (test/credit-line-readme-only-test-20261019.mjs) caught it in status/pets-status.json and the Farmer's desk, and no
// round pull request was opened. The round names the line instead. Claude Opus 5.5 (claude-opus-5-5), 2026-10-19.
test('a round names a missing "By Astra." and never quotes a retired credit line in what it writes (Astra, 2026-10-19 and 2026-10-20)', async () => {
  const r = clone();
  const status = {};
  const github = {
    listRepos: async () => allPets(r).map((p) => ({ name: p.repo, private: false, topics: ['astras-pet-os'], description: '' })),
    snapshot: async (repo) => goodSnap({ readme: '# P\n\n## How to run it\n\nOpen it.\n\n## Limits\n\nSome.\n', petJson: { pet: 'X', job: allPets(r).find((p) => p.repo === repo.name)?.job, entry: 'app.html', status: 'hatching' } }),
  };
  await runRound({ registry: r, status, github, token: null, ownerToken: null, now: new Date('2026-10-19T13:00:00Z'), log: () => {}, all: true });
  const goldfish = status.pets['github-goldfish'];
  assert.equal(goldfish.says, 'To fix: my README needs "By Astra."');
  assert.ok(goldfish.findings.some((x) => /By Astra/.test(x.msg)), 'the finding names the credit');
  const written = JSON.stringify(status) + JSON.stringify(r);
  assert.ok(!written.includes('Intelligent App, or Pet, by Astra'), 'the credit line is quoted in what the round writes');
});

// Astra, 2026-10-20 (card 059): the credit is "By Astra."; a README that still has a retired credit line is a finding
// that calls it old and never quotes it.
test('a README with a retired credit line is a finding, and "By Astra." passes', () => {
  const readme = (credit) => `# P\n\n${credit}\n\n## How to run it\n\nOpen it.\n\n## Limits\n\nSome.\n`;
  for (const credit of ['*An Intelligent App, or Pet, by Astra.*', '*A pet app by Astra.*']) {
    const a = auditPet(registry, pet(), goodSnap({ readme: readme(credit) }));
    assert.equal(a.mood, 'worried', credit);
    assert.equal(a.says, 'To fix: my README has the old credit line', credit);
    assert.ok(!JSON.stringify(a).includes('Intelligent App, or Pet'), 'the finding never quotes the retired line');
  }
  assert.equal(auditPet(registry, pet(), goodSnap({ readme: readme('*By Astra.*') })).mood, 'sleep', '"By Astra." passes');
});

test('relations only name pets the hub knows, with known kinds and states', () => {
  const known = new Set([...allPets(registry).map((p) => p.repo), 'astra', 'profile', 'pets']);
  for (const l of registry.relations.links) {
    assert.ok(known.has(l.from), `unknown "from": ${l.from}`);
    assert.ok(known.has(l.to), `unknown "to": ${l.to}`);
    assert.ok(registry.relations.carries[l.carries], `unknown kind: ${l.carries}`);
    assert.ok(['now', 'planned', 'idea'].includes(l.state), `unknown state: ${l.state}`);
  }
  for (const r of registry.relations.private) for (const l of registry.relations.links) assert.notEqual(l.from, r, `${r} is private but sends ${l.carries}`);
});

test('RELATIONS.md and MOOD-KEY.md are up to date (run npm run build)', () => {
  // Windows checkouts (core.autocrlf) give CRLF; the builders write LF.
  const lf = (s) => s.replace(/\r\n/g, '\n');
  assert.equal(lf(read('RELATIONS.md')), buildRelations(registry));
  assert.equal(lf(read('MOOD-KEY.md')), buildMoodKey(registry));
});

const profile = `<h2 align="center">Hi</h2>

<p align="center">tagline</p>

### VR & VRChat

- [\`astras-infinite-pole\`](https://github.com/findastra/astras-infinite-pole) -- Astra's own words

### Astra's PetOS

1. [\`astras-pet-os\`](https://github.com/findastra/astras-pet-os) -- **Friendly Farmer** · her blurb

### Web & More

- [\`gone-repo\`](https://github.com/findastra/gone-repo) -- deleted
- \`secret\` *(private)* -- private thing
- [\`rgbee\`](https://github.com/findastra/rgbee) -- in the wrong place
`;
const online = (extra = []) => [...['astras-infinite-pole', 'astras-pet-os', 'rgbee', 'claude-bot', 'findastra'].map((name) => ({ name, private: false, description: '' })), ...extra];

test('profile round: numbered pets in hub order, her blurbs kept, gone repos dropped, new repos sorted', () => {
  const registry = clone();
  registry.pets.find((p) => p.repo === 'data-dealer').visibility = 'private'; // the private example, whatever GitHub says today
  const { text, changes } = syncProfile(profile, registry, online([{ name: 'detour-into-vr', private: false, description: 'Takes detours into VR.' }, { name: 'tool-x', private: false, description: 'A small tool.' }]));
  assert.match(text, /^1\. \*\*\[Friendly Farmer\]\(https:\/\/github\.com\/findastra\/astras-pet-os\)\*\* -- her blurb$/m, 'the pet links to its repo, and her blurb is kept');
  assert.match(text, /- \[`astras-infinite-pole`\].* -- Astra's own words/);
  assert.ok(!/gone-repo/.test(text), 'a deleted repo is dropped');
  assert.match(text, /`secret` \*\(private\)\*/, 'a private line is kept');
  assert.ok(!/in the wrong place/.test(text.split("### Web & More")[1]), 'a pet is moved out of Web & More');
  assert.match(text.split("### Astra's PetOS")[1], /\*\*\[RGBee\]\([^)]*rgbee\)\*\* -- in the wrong place/, 'and keeps its blurb in the pet list');
  assert.match(text.split('### VR & VRChat')[1].split('###')[0], /detour-into-vr.* -- takes detours into VR$/m);
  assert.match(text.split('### Web & More')[1], /tool-x.* -- a small tool$/m);
  assert.match(text, /\*\*Data Chip\*\*/, 'a private registered pet is listed unlinked');
  assert.match(text, /^\d+\. \*\*Data Chip\*\* -- /m, 'a private pet is not linked');
  assert.doesNotMatch(text, /github\.com\/findastra\/data-dealer/, 'and its private repo is never linked');
  assert.ok(text.startsWith('<h2 align="center">Hi</h2>\n\n<p align="center">tagline</p>'), 'header untouched');
  assert.ok(changes.length > 0);
  assert.deepEqual(syncProfile(text, registry, online([{ name: 'detour-into-vr', private: false, description: 'Takes detours into VR.' }, { name: 'tool-x', private: false, description: 'A small tool.' }])).changes, [], 'a second run changes nothing');
});

test('profile round finds the pet list under the Astra\'s PetOS heading too', () => {
  const renamed = profile.replace(/^(#{2,4} ).*PetOS.*$/m, "$1Astra's PetOS - Personal AI Agent Platform");
  assert.notEqual(renamed, profile, 'the fixture has a PetOS heading to rename');
  assert.doesNotThrow(() => syncProfile(renamed, registry, online([])));
  // With every pet program: seeds and roadmap pets join the list (numbered by pet program), never "Web & More".
  const programs = [{ number: 1, program: 'The Farm', assigned: true, icon: 'Friendly Farmer', repo: 'astras-pet-os', mini_descriptor: { text: 'Organizes the pets.' } },
    { number: 47, program: 'pet-program-47', assigned: false, icon: 'Queue Quokka', repo: 'pet-program-47', mini_descriptor: { text: 'Tasks: watches retries.' } }];
  const all = syncProfile(profile, registry, online([{ name: 'pet-program-47', private: false, description: 'Queue Quokka' }]), programs);
  assert.match(all.text, /^47\. \*\*\[Queue Quokka\]\([^)]*\)\*\* -- tasks: watches retries\n    - \[`pet-program-47`\]\([^)]*\) -- pet program, not named yet$/m, 'same-name home and repo share one sub-bullet');
  assert.match(all.text, /^1\. \*\*\[Friendly Farmer\]\([^)]*\)\*\* -- organizes the pets\n   - (?:\[`the-farm`\]\([^)]*\)|`the-farm`) -- the pet program\n/m, 'pet and job, then its home as the first sub-bullet');
  const others = all.text.split("### Astra's PetOS")[0] + (all.text.split('### Web & More')[1] || '');
  assert.doesNotMatch(others, /pet-program-47/, 'a pet program never lands in another section');
  assert.deepEqual(syncProfile(all.text, registry, online([{ name: 'pet-program-47', private: false, description: 'Queue Quokka' }]), programs).changes, [], 'a second run changes nothing');
});

