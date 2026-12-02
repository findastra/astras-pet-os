// The GitHub topic pet-app is retired (Astra, 2026-12-02). She had it taken off every repo because it kept coming back
// while the Farmer's round, `npm run check`, the Idle Flash Audit and the Goldfish asked for it. Nothing asks for it
// now, a repo that carries it is a finding, and pets are found by pet.json alone.
// Claude Opus 5.5 (claude-opus-5-5), 2026-12-02.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { auditPet, runRound } from '../scripts/farmer-rounds-20261009.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (f) => readFileSync(root + f, 'utf8');
const registry = JSON.parse(read('pets.json'));
const clone = () => JSON.parse(JSON.stringify(registry));
const snap = (topics, over = {}) => ({
  readable: true, private: false, topics,
  files: ['pet.json', 'README.md', 'AGENTS.md', 'CLAUDE.md', 'LICENSE', 'app.html'],
  petJson: { pet: 'P', job: 'Does a thing.', entry: 'app.html', status: 'hatching' },
  readme: '# P\n\n*By Astra.*\n\n## How to run it\n\nOpen it.\n\n## Limits\n\nSome.\n',
  agents: 'Rules. The hub is findastra/astras-pet-os.', cards: [], ...over,
});
const pet = { repo: 'p', pet: 'P', job: 'Does a thing.', audit: { cadence: 'weekly', subject: 'my stuff', needs: 'a thing only you can do' } };

test('the round flags a repo that still carries the retired pet-app topic, public or private', () => {
  for (const priv of [false, true]) {
    const a = auditPet(registry, pet, snap(['astras-pet-os', 'pet-app'], { private: priv }));
    assert.equal(a.says, 'To fix: remove the pet-app topic', `private: ${priv}`);
  }
});

test('the round never asks for the topic: a pet without it, or with no topics at all, is fine', () => {
  for (const topics of [['astras-pet-os'], []]) {
    const a = auditPet(registry, pet, snap(topics));
    assert.ok(!a.findings.some((x) => /topic/i.test(x.msg)), JSON.stringify(a.findings));
  }
});

test('discovery goes by pet.json: a repo with only the retired topic is not a new pet', async () => {
  const github = {
    listRepos: async () => [
      { name: 'topic-only', private: false, topics: ['pet-app'], description: '' },
      { name: 'has-pet-json', private: false, topics: [], description: '' },
    ],
    snapshot: async (repo) => (repo.name === 'has-pet-json'
      ? { readable: true, files: ['pet.json'], petJson: { pet: 'Newt', job: 'Watches newts.' } }
      : { readable: true, files: ['README.md'] }),
  };
  const report = await runRound({ registry: clone(), status: {}, github, token: null, ownerToken: null, now: new Date('2026-12-02T13:00:00Z'), log: () => {}, only: [] });
  assert.deepEqual(report.discovered, ['has-pet-json']);
});

test('no script adds the pet-app topic or asks for it, and the checks flag it instead', () => {
  for (const f of readdirSync(root + 'scripts').filter((n) => /\.m?js$/.test(n))) {
    const s = read('scripts/' + f);
    assert.ok(!/['"]--add-topic['"],\s*['"]pet-app['"]/.test(s), `${f} adds the pet-app topic`);
    assert.ok(!/add the (GitHub )?(topic )?pet-app( topic)?\b/i.test(s), `${f} asks for the pet-app topic`);
  }
  const audit = read('scripts/idle-flash-audit-20261017.mjs');
  assert.match(audit, /retired pet-app topic/, 'A14 flags the retired topic');
  assert.doesNotMatch(audit, /without the pet-app topic/, 'A14 no longer asks for it');
  assert.match(read('scripts/check-pets-20261018.mjs'), /remove the retired GitHub topic pet-app/);
  const goldfish = read('apps/github-goldfish-20261008.html');
  assert.doesNotMatch(goldfish, /add topic pet-app/i, "the hub's Goldfish page asks for the topic");
  assert.match(goldfish, /retired GitHub topic "pet-app"/, "the hub's Goldfish page flags the topic");
});

test('the setup docs no longer tell anyone to add the topic', () => {
  const asks = /topics `astras-pet-os` and `pet-app`|the `pet-app` topic, README|applicable pet-app topic|The `pet-app` topic on a public pet repo|or the `pet-app` topic\)/;
  for (const doc of ['PET-FILES.md', 'docs/flash-audit-20261014.md', 'docs/idle-flash-audit-20261017.md']) {
    assert.doesNotMatch(read(doc), asks, `${doc} still asks for the topic`);
  }
});
