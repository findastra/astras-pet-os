// The Friendly Farmer's Flash Audit walk (Astra, 2026-11-30: "I want the farmer to always be moving through the flash
// audit, I think he will never take a break really"; her pick "Flash Audit walk"). Claude Opus 5.5, 2026-11-30.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WALK_EVERY_SECONDS, WALK_RATE_FLOOR, WALK_FILE, WALK_PAGE_DATA, WALK_SCHEMA, WALK_PAGE, WALK_LABEL, WALK_HOST, WALK_OWNER, walkOrder, nextAfter, createWalk, walkPlace, thisDevice, keepPet, oldestDay,
  WALK_DIGEST, WALK_WEEK_SCHEMA, WALK_WEEK_DAYS, weekCopies, weekBase, compareWeek, digestText } from '../scripts/flash-audit-walk-20261130.mjs';
import { createHelper } from '../scripts/flash-audit-helper-20261108.mjs';
import { AUTOMATED } from '../scripts/flash-audit-checks-20261108.mjs';

const root = fileURLToPath(new URL('..', import.meta.url)).replace(/[\\/]$/, '');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// Generous: under load (other chats' tests), starting a node child alone can take a few seconds on Windows.
async function until(ok, ms = 45000) { for (let t = 0; t < ms && !ok(); t += 25) await wait(25); assert.ok(ok(), 'waited too long'); }

// A small farm: pet-programs.json, and a stand-in auditor that writes the asked pets' ledger and notes what it was asked.
// Number 5 is broken: the auditor stops with an error for it. Number 9 never answers. Number 11's GitHub stopped
// answering partway (no commit read). Like the real one, it writes nothing for 1 asked alone, and a full Run (no
// numbers) checks every pet.
function farm(numbers = [1, 2, 3, 5, 7]) {
  const dir = mkdtempSync(join(tmpdir(), 'flash-walk-'));
  mkdirSync(join(dir, 'farm', 'scripts'), { recursive: true });
  const names = { 1: ['Friendly Farmer', 'The Farm'], 2: ['GitHub Goldfish', 'GitHub Aquarium'], 3: ['Data Chip', 'Data Dealer'], 5: ['Broken', 'Broken Pet'], 7: ['Seven', 'Seventh'] };
  writeFileSync(join(dir, 'farm', 'pet-programs.json'), JSON.stringify({ programs: numbers.map((n) => ({ number: n, icon: (names[n] || ['Pet ' + n])[0], program: (names[n] || [, 'Program ' + n])[1] })) }));
  writeFileSync(join(dir, 'farm', 'scripts', 'fake-auditor.mjs'), [
    "import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';",
    'const [out, asked] = [process.argv[2], process.argv[3] || \'all\'];',
    `const numbers = asked === 'all' ? ${JSON.stringify(numbers.filter((n) => n >= 3))} : asked.split(',').map(Number);`,
    `appendFileSync(${JSON.stringify(join(dir, 'calls.txt'))}, asked + '|');`,
    "if (numbers.includes(5)) { console.error('GitHub did not answer'); process.exit(1); }",
    'if (numbers.includes(9)) setTimeout(() => {}, 3600000);',
    'else {',
    'if (numbers.length === 1 && numbers[0] === 1) process.exit(0);',
    'mkdirSync(out, { recursive: true });',
    "writeFileSync(out + '/ledger.json', JSON.stringify(numbers.map((n) => n === 1 ? { number: 1, icon: 'Friendly Farmer', program: 'The Farm', audited: null, rows: [] } : { number: n, icon: 'Pet ' + n, program: 'Program ' + n, stage: 'pipeline', repo: 'pet-' + n, audited: n === 11 ? { ref: 'main' } : { ref: 'main', commit: 'c0ffee' + n }, rows: n === 3 ? [{ check: 'A55', status: 'Missing', detail: '<b>no idle picture</b>' }] : [] })));",
    '}',
  ].join('\n'));
  return dir;
}
const calls = (dir) => (existsSync(join(dir, 'calls.txt')) ? readFileSync(join(dir, 'calls.txt'), 'utf8').split('|').filter(Boolean) : []);
const plenty = async () => ({ remaining: 5000, reset: Date.now() + 3600000 });

test('his pace leaves GitHub for everyone else: under a fifth of the hourly allowance, a lap a few hours long', () => {
  // Measured 2026-11-30 on pet program 67: 47 GitHub requests and 35 seconds for one pet; GitHub allows 5,000 an hour.
  const perPet = 47, allowance = 5000, pets = walkOrder(JSON.parse(readFileSync(`${root}/pet-programs.json`, 'utf8')).programs).length;
  const perHour = (perPet * 3600) / WALK_EVERY_SECONDS;
  assert.ok(perHour <= allowance / 5, `${Math.round(perHour)} requests an hour is more than a fifth of ${allowance}`);
  assert.ok(WALK_EVERY_SECONDS >= 35, 'never faster than one pet takes');
  const lapHours = (pets * WALK_EVERY_SECONDS) / 3600;
  assert.ok(lapHours >= 1 && lapHours <= 8, `a lap takes ${lapHours.toFixed(1)} hours`);
  assert.ok(WALK_RATE_FLOOR >= 500 && WALK_RATE_FLOOR < allowance, 'he rests before the allowance runs out');
});

test('he walks the auditor\'s own list in number order, 3 and up, then a new lap', () => {
  assert.deepEqual(walkOrder([{ number: 7 }, { number: 2 }, { number: 1 }, { number: 3 }, { number: 3 }, {}]), [3, 7]);
  assert.deepEqual(nextAfter([3, 7], null), { number: 3, newLap: true });
  assert.deepEqual(nextAfter([3, 7], 3), { number: 7, newLap: false });
  assert.deepEqual(nextAfter([3, 7], 7), { number: 3, newLap: true });
  assert.deepEqual(nextAfter([3, 7], 5), { number: 7, newLap: false }, 'a pet taken off the list is stepped over');
  assert.equal(nextAfter([], 3), null);
});

test('one pet at a time, saved as soon as it is done; a broken pet is noted and passed; laps go on', async () => {
  const dir = farm();
  const data = join(dir, 'data');
  const seen = [];
  const walk = createWalk({ root: join(dir, 'farm'), data, auditor: 'scripts/fake-auditor.mjs', every: 40, rate: plenty, walked: AUTOMATED,
    matrix: [{ id: 'A55', title: 'Idle picture', dot: '⚪' }], onLedger: (pets, date) => seen.push({ pets, date }), log: () => {} });
  try {
    walk.start();
    await until(() => walk.state.lap >= 2 && walk.state.last && walk.state.last.number === 3);
    walk.stop();
    assert.deepEqual(calls(dir).slice(0, 4), ['1,3', '5', '7', '1,3'], 'never 2, in order, the whole-list card with the first pet of each lap');
    assert.equal(walk.state.pets['5'], undefined, 'a pet the auditor could not finish has no result');
    assert.ok(seen.length >= 3 && /^\d{8}$/.test(seen.at(-1).date), 'The Farm\'s pills get each new result');
    const page = readFileSync(join(data, WALK_PAGE_DATA), 'utf8');
    assert.match(page, /^window\.flashAuditWalk = \{/);
    assert.ok(!page.includes('<b>'), 'no raw < reaches the page data');
    const shown = JSON.parse(page.slice('window.flashAuditWalk = '.length).trim().replace(/;$/, ''));
    assert.equal(shown.schema, WALK_SCHEMA);
    assert.deepEqual(shown.order.map((p) => p.number), [1, 3, 5, 7]);
    assert.deepEqual(shown.order[3], { number: 7, icon: 'Seven', program: 'Seventh' }, 'named, so the page lists pets he has not reached');
    assert.deepEqual(shown.pets.map((p) => p.number), [1, 3, 7], 'every pet he finished, in his order');
    assert.ok(shown.pets.every((p) => p.checked && p.lap >= 1), 'each says when he checked it, and in which lap');
    assert.equal(shown.pets[1].rows[0].check, 'A55');
    assert.deepEqual(shown.checks, [{ id: 'A55', title: 'Idle picture', dot: '⚪' }]);
    assert.deepEqual(shown.walked, AUTOMATED);
    // The weekly task's digest: many short lines, and this week's copy kept beside it.
    const digest = readFileSync(join(data, WALK_DIGEST), 'utf8');
    assert.match(digest, /#3 Pet 3 \(Program 3\), checked [^\n]*: A55 Missing/);
    assert.ok(digest.split('\n').length > 10 && digest.split('\n').every((l) => l.length < 2000), 'short lines a Read tool takes whole');
    assert.equal(weekCopies(data).length, 1, 'this week\'s copy is kept');
    const saved = JSON.parse(readFileSync(join(data, WALK_FILE), 'utf8'));
    assert.equal(saved.last.number, 3);
    // A restart starts again after the last pet he finished, in the same lap.
    const again = createWalk({ root: join(dir, 'farm'), data, auditor: 'scripts/fake-auditor.mjs', every: 40, rate: plenty });
    assert.equal(again.state.lap, saved.lap);
    assert.equal(nextAfter([3, 5, 7], again.state.last.number).number, 5);
  } finally { walk.stop(); rmSync(dir, { recursive: true, force: true }); }
});

test('when GitHub\'s allowance for the hour runs low he rests, and asks nothing', async () => {
  const dir = farm();
  const walk = createWalk({ root: join(dir, 'farm'), data: join(dir, 'data'), auditor: 'scripts/fake-auditor.mjs', every: 40,
    rate: async () => ({ remaining: WALK_RATE_FLOOR - 1, reset: Date.now() + 60000 }) });
  try {
    walk.start();
    await until(() => walk.state.resting);
    await wait(150);
    assert.deepEqual(calls(dir), [], 'no pet checked while resting');
    assert.ok(Date.parse(walk.state.resting.until) > Date.now() + 60000, 'until the allowance comes back, and a little after');
    assert.match(walk.state.resting.why, /GitHub/);
  } finally { walk.stop(); rmSync(dir, { recursive: true, force: true }); }
});

test('switched off he stops after the pet in hand, and stays off after a restart', async () => {
  const dir = farm();
  const data = join(dir, 'data');
  const walk = createWalk({ root: join(dir, 'farm'), data, auditor: 'scripts/fake-auditor.mjs', every: 40, rate: plenty });
  try {
    walk.start();
    await until(() => calls(dir).length >= 1);
    walk.setOn(false);
    // The pet in hand finishes, and any child already started has written its call.
    await until(() => walk.state.at === null);
    await wait(1500);
    const done = calls(dir).length;
    await wait(1500);
    assert.equal(calls(dir).length, done, 'no new pet once he is switched off');
    assert.equal(walk.state.at, null);
    assert.equal(walk.state.next, null, 'nothing waiting to start');
    assert.equal(walk.status().walking, false);
    walk.stop();
    const again = createWalk({ root: join(dir, 'farm'), data, auditor: 'scripts/fake-auditor.mjs', every: 40, rate: plenty });
    assert.equal(again.state.on, false, 'the choice is kept');
  } finally { walk.stop(); rmSync(dir, { recursive: true, force: true }); }
});

test('he never starts a pet while switched off, while a full Run goes, or when one starts while he asks GitHub', async () => {
  const dir = farm();
  const slow = async () => { await wait(150); return plenty(); };
  const off = createWalk({ root: join(dir, 'farm'), data: join(dir, 'a'), auditor: 'scripts/fake-auditor.mjs', every: 40, rate: slow });
  let running = false;
  const during = createWalk({ root: join(dir, 'farm'), data: join(dir, 'b'), auditor: 'scripts/fake-auditor.mjs', every: 40, rate: slow, busy: () => running });
  const runGoing = createWalk({ root: join(dir, 'farm'), data: join(dir, 'c'), auditor: 'scripts/fake-auditor.mjs', every: 40, rate: plenty, busy: () => true });
  try {
    off.start(); during.start(); runGoing.start();
    await wait(20);
    off.setOn(false);   // switched off while he waits for GitHub's answer
    running = true;     // a Run starts while he waits for GitHub's answer
    await wait(400);
    assert.deepEqual(calls(dir), [], 'no pet started');
    assert.equal(runGoing.state.at, null);
    assert.ok(Date.parse(runGoing.state.next) > Date.now() + 20000, 'he waits for the Run, about half a minute at a time');
  } finally { off.stop(); during.stop(); runGoing.stop(); rmSync(dir, { recursive: true, force: true }); }
});

test('a pet that never answers is noted and passed after the time limit; a half-read pet is not kept', async () => {
  const dir = farm([3, 9, 11, 13]);
  // The limit is long enough for a child to start under load, and far shorter than 9's hour.
  const walk = createWalk({ root: join(dir, 'farm'), data: join(dir, 'data'), auditor: 'scripts/fake-auditor.mjs', every: 40, limit: 8000, rate: plenty });
  try {
    walk.start();
    await until(() => walk.state.last && walk.state.last.number === 13, 90000);
    walk.stop();
    assert.deepEqual(calls(dir).slice(0, 4), ['3', '9', '11', '13'], 'he went on after 9');
    assert.equal(walk.state.pets['9'], undefined);
    assert.equal(walk.state.pets['11'], undefined, 'checks that found nothing on empty input never pass for real ones');
    assert.ok(walk.state.pets['13'].audited.commit, 'the next pet is kept, with its commit');
  } finally { walk.stop(); rmSync(dir, { recursive: true, force: true }); }
});

test('an older result whose new try failed is kept but marked, so it never passes for a new one', async () => {
  const dir = farm([3, 5]);
  const data = join(dir, 'data');
  try {
    mkdirSync(data, { recursive: true });
    writeFileSync(join(data, 'ledger-latest.json'), JSON.stringify({ date: '20261116', pets: [{ number: 5, icon: 'Broken', audited: { ref: 'main', commit: 'old' }, rows: [] }] }));
    const walk = createWalk({ root: join(dir, 'farm'), data, auditor: 'scripts/fake-auditor.mjs', every: 40, rate: plenty });
    walk.start();
    await until(() => walk.state.last && walk.state.last.number === 5);
    walk.stop();
    assert.equal(walk.state.pets['5'].audited.commit, 'old');
    assert.match(walk.state.pets['5'].failed.error, /GitHub did not answer/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('stopped mid-pet, he starts that same pet again in the same lap; a file he cannot write never stops him', async () => {
  const dir = farm();
  const data = join(dir, 'data');
  try {
    mkdirSync(data, { recursive: true });
    writeFileSync(join(data, WALK_FILE), JSON.stringify({ schema: WALK_SCHEMA, on: true, lap: 4, lapStarted: null, at: { number: 5, started: 'x', card: false },
      last: { number: 3 }, next: null, resting: null, pets: {} }));
    // Something holds his page file: the new copy cannot be written.
    mkdirSync(join(data, `${WALK_PAGE_DATA}.tmp`));
    const walk = createWalk({ root: join(dir, 'farm'), data, auditor: 'scripts/fake-auditor.mjs', every: 40, rate: plenty, log: () => {} });
    walk.start();
    // At this pace he may already be on the next lap's first pet, so read the lap 7 was checked in.
    await until(() => walk.state.pets['7']);
    walk.stop();
    assert.deepEqual(calls(dir).slice(0, 2), ['5', '7'], 'the pet he was on, then the next');
    assert.equal(walk.state.pets['7'].lap, 4, 'no lap skipped');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('a full Run joins the walk', async () => {
  const dir = farm([1, 2, 3, 7]);
  try {
    const { server, state, run, walk } = createHelper({ root: join(dir, 'farm'), data: join(dir, 'data'), auditor: 'scripts/fake-auditor.mjs', walk: true,
      walkOptions: { every: 600000, rate: async () => ({ remaining: 1, reset: Date.now() + 3600000 }) } });
    assert.ok(run('A10'));
    await until(() => !state.running);
    assert.equal(state.exit, 0, state.error || 'the run finished');
    assert.deepEqual(Object.keys(walk.state.pets).sort(), ['3', '7'], 'every pet the Run checked');
    const pills = JSON.parse(readFileSync(join(dir, 'data', 'ledger-latest.json'), 'utf8'));
    assert.deepEqual(pills.pets.map((p) => p.number), [3, 7], 'and The Farm\'s checks read them');
    server.close();
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('the first time, he starts from the last full run, so the page is never empty', () => {
  const dir = farm();
  const data = join(dir, 'data');
  try {
    mkdirSync(data, { recursive: true });
    writeFileSync(join(data, 'ledger-latest.json'), JSON.stringify({ date: '20261116', pets: [{ number: 3, icon: 'Data Chip', repo: 'data-dealer', audited: { ref: 'main' }, rows: [] }] }));
    const walk = createWalk({ root: join(dir, 'farm'), data, rate: plenty });
    assert.equal(walk.state.pets['3'].icon, 'Data Chip');
    assert.match(walk.state.pets['3'].checked, /^2026-11-16T/, 'dated by that run, so the page shows how old it is');
    assert.equal(walk.state.pets['3'].lap, 0, 'not one of his laps');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('he walks only on Astra\'s farm, on the one device he is placed on', () => {
  const dir = mkdtempSync(join(tmpdir(), 'flash-walk-place-'));
  const farmWith = (owner, hosts, mine) => {
    writeFileSync(join(dir, 'pets.json'), JSON.stringify({ github_owner: owner, hosts: { about: 'x', ...Object.fromEntries(hosts.map((h) => [h, { os: 'windows' }])) } }));
    rmSync(join(dir, 'farm-host-20261128.json'), { force: true });
    if (mine) writeFileSync(join(dir, 'farm-host-20261128.json'), JSON.stringify({ schema: 'astras-pet-os-farm-host-v1', host: mine }));
    return walkPlace(dir);
  };
  try {
    assert.equal(farmWith('findastra', [WALK_HOST], null).ok, true, 'a one-device farm needs no farm-host file');
    assert.equal(farmWith('findastra', [WALK_HOST, 'home-server'], WALK_HOST).ok, true);
    assert.match(farmWith('someone-else', [WALK_HOST], null).why, /not findastra's/, 'never on a beta tester\'s farm');
    assert.match(farmWith('findastra', [WALK_HOST, 'home-server'], 'home-server').why, /this computer is home-server/, 'never on a second device');
    assert.equal(farmWith('findastra', [WALK_HOST, 'home-server'], null).ok, false, 'two devices and no farm-host file: nobody walks');
    // A farm-host file that is there but unreadable joins nothing, as Startup Star decides.
    farmWith('findastra', [WALK_HOST], null);
    writeFileSync(join(dir, 'farm-host-20261128.json'), '');
    assert.equal(walkPlace(dir).ok, false, 'a broken farm-host file is no device');
    assert.equal(thisDevice(dir, { hosts: { about: 'x', [WALK_HOST]: {} } }), null);
    // Where the Flash Audit helper is placed (pets.json `helpers`) is where he walks.
    const placedOn = (host, mine) => {
      writeFileSync(join(dir, 'pets.json'), JSON.stringify({ github_owner: 'findastra', hosts: { about: 'x', [WALK_HOST]: {}, 'home-server': {} }, helpers: { 'flash-audit': { host } } }));
      writeFileSync(join(dir, 'farm-host-20261128.json'), JSON.stringify({ schema: 'astras-pet-os-farm-host-v1', host: mine }));
      return walkPlace(dir).ok;
    };
    assert.equal(placedOn('home-server', 'home-server'), true, 'placed on the home server, he walks there');
    assert.equal(placedOn('home-server', WALK_HOST), false, 'and not here');
    assert.equal(placedOn('every-device', 'home-server'), false, 'never on every device at once: then he stays on ' + WALK_HOST);
    const hub = JSON.parse(readFileSync(`${root}/pets.json`, 'utf8'));
    assert.ok(Object.keys(hub.hosts).includes(WALK_HOST), 'he is placed on one of the farm\'s devices');
    assert.equal(WALK_OWNER, 'findastra');
    assert.match(readFileSync(`${root}/scripts/idle-flash-audit-20261017.mjs`, 'utf8'), new RegExp(`const OWNER = '${WALK_OWNER}'`), 'the same account the auditor checks');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('each result keeps the commit it read, and The Farm\'s pills are dated by the oldest result', () => {
  const kept = keepPet({ number: 3, icon: 'Data Chip', audited: { ref: 'main', commit: 'abc1234def' }, rows: [{ check: 'A10', status: 'Missing', detail: 'x', fix: { type: 'y' } }] }, '2026-11-30T10:00:00Z', 2);
  assert.deepEqual(kept.audited, { ref: 'main', commit: 'abc1234def' });
  assert.deepEqual(kept.rows, [{ check: 'A10', status: 'Missing', detail: 'x' }], 'only what the pages show');
  assert.equal(oldestDay([{ checked: '2026-11-30T10:00:00' }, { checked: '2026-11-16T12:00:00' }, { checked: null }], 'x'), '20261116');
  assert.equal(oldestDay([], '20261130'), '20261130');
});

test('the week\'s comparison: new, gone and changed findings, and a pet not checked again keeps its old ones', () => {
  const copy = { written: '2026-11-28T12:00:00Z', lap: 3, pets: [
    { number: 3, rows: [{ check: 'A10', status: 'Missing', detail: '3× old words' }, { check: 'A55', status: 'Missing', detail: 'no idle picture' }] },
    { number: 7, rows: [{ check: 'A16', status: 'Missing', detail: 'x' }] },
    { number: 9, rows: [{ check: 'A17', status: 'Incorrect', detail: '1 branch(es): a (+1)' }] }] };
  const pets = [
    { number: 3, icon: 'Data Chip', checked: '2026-12-04T10:00:00Z', rows: [{ check: 'A10', status: 'Missing', detail: '4× old words' }, { check: 'A09', status: 'Missing', detail: 'new one' }] },
    { number: 7, icon: 'Seven', checked: '2026-11-20T10:00:00Z', rows: [] },
    { number: 9, icon: 'Nine', checked: '2026-12-04T10:00:00Z', rows: [{ check: 'A17', status: 'Missing', detail: '2 branch(es): a (+1), b (+3)' }] }];
  const week = compareWeek(pets, copy);
  assert.deepEqual(week.added.map((x) => `${x.pet.number} ${x.row.check}`), ['3 A09'], 'a count in the words is the same finding');
  assert.deepEqual(week.gone.map((x) => `${x.pet.number} ${x.row.check}`), ['3 A55']);
  assert.deepEqual(week.changed.map((x) => `${x.pet.number} ${x.row.check} ${x.was}>${x.row.status}`), ['9 A17 Incorrect>Missing'], 'the same check in new words is not new');
  assert.deepEqual(week.unchecked.map((p) => p.number), [7], 'not checked since the copy: never "fixed"');
});

test('a week copy every seven days, and the digest never compares with a copy from today', () => {
  const data = mkdtempSync(join(tmpdir(), 'flash-week-'));
  const pets = [{ number: 3, icon: 'Data Chip', checked: '2026-12-05T10:00:00Z', rows: [] }];
  try {
    assert.equal(WALK_WEEK_DAYS, 7);
    assert.deepEqual(weekBase(data, pets, new Date(2026, 11, 5, 19), 26), { copy: null, copyName: null }, 'the first copy is today\'s: nothing to compare with yet');
    assert.deepEqual(weekCopies(data).map((c) => c.day), ['20261205']);
    assert.equal(weekBase(data, pets, new Date(2026, 11, 6, 9), 27).copyName, 'flash-audit-week-20261205.json');
    assert.equal(weekBase(data, pets, new Date(2026, 11, 11, 9), 50).copyName, 'flash-audit-week-20261205.json');
    assert.deepEqual(weekCopies(data).map((c) => c.day), ['20261205'], 'no new copy before seven days');
    const later = weekBase(data, pets, new Date(2026, 11, 12, 13, 3), 60);
    assert.deepEqual(weekCopies(data).map((c) => c.day), ['20261205', '20261212'], 'one each week');
    assert.equal(later.copyName, 'flash-audit-week-20261205.json', 'compared with last week\'s, not today\'s');
    assert.equal(later.copy.lap, 26);
    const kept = JSON.parse(readFileSync(join(data, 'flash-audit-week-20261212.json'), 'utf8'));
    assert.equal(kept.schema, WALK_WEEK_SCHEMA);
    assert.equal(kept.date, '20261212');
    assert.equal(kept.lap, 60);
    assert.deepEqual(kept.pets[0], { number: 3, icon: 'Data Chip', checked: '2026-12-05T10:00:00Z', rows: [] });
    // A week copy that cannot be read is named as such, never taken for "no copy yet".
    writeFileSync(join(data, 'flash-audit-week-20261212.json'), '{ half a file');
    const broken = weekBase(data, pets, new Date(2026, 11, 13, 9), 61);
    assert.deepEqual(broken, { copy: null, copyName: 'flash-audit-week-20261212.json' });
    const said = digestText({ status: { on: true, lap: 61 }, written: '2026-12-13T16:00:00Z', pets, ...broken });
    assert.match(said, /flash-audit-week-20261212\.json could not be read/);
    assert.doesNotMatch(said, /No week copy from before today yet/);
  } finally { rmSync(data, { recursive: true, force: true }); }
});

test('the digest is short lines a Read tool takes whole, and says plainly when there is nothing to compare with', () => {
  const status = { on: true, lap: 4, lapStarted: '2026-12-05T10:00:00Z', last: { number: 7, finished: '2026-12-05T11:00:00Z', error: null }, resting: null };
  const pets = [{ number: 3, icon: 'Data Chip', program: 'Data Dealer', checked: '2026-12-05T10:30:00Z', lap: 4,
    rows: [{ check: 'A55', status: 'Missing', detail: `line one\nline two ${'x'.repeat(5000)}` }, { check: 'A56', status: 'Incorrect', detail: 'a' }, { check: 'A56', status: 'Incorrect', detail: 'b' }] }];
  const first = digestText({ status, written: '2026-12-05T11:01:00Z', pets, checks: [{ id: 'A55', title: 'Idle picture' }] });
  assert.match(first, /No week copy from before today yet/);
  assert.doesNotMatch(first, /## New since/, 'no comparison without a copy');
  assert.match(first, /- A55 Idle picture: 1\n/);
  assert.match(first, /#3 Data Chip \(Data Dealer\), checked [^\n]*: A55 Missing, A56 Incorrect ×2/);
  const copy = { written: '2026-11-28T11:00:00Z', lap: 1, pets: [{ number: 3, rows: [{ check: 'A10', status: 'Missing', detail: 'gone now' }] }] };
  const text = digestText({ status, written: '2026-12-05T11:01:00Z', pets, checks: [], copy, copyName: 'flash-audit-week-20261128.json' });
  assert.match(text, /## New since the week copy \(3\)/);
  assert.match(text, /## Gone since the week copy[^\n]*\(1\)\n- #3 Data Chip \(Data Dealer\): A10 Missing: gone now/);
  assert.match(text, /- A10: 0 \(1\)/, 'each check now, and at the copy');
  for (const line of text.split('\n')) assert.ok(line.length < 2000, 'no line the Read tool would cut');
  assert.ok(!text.includes('line one\nline two'), 'words from a repo stay on their own line');
});

test('the helper walks only when asked, and only a page this PC serves can switch him', async () => {
  const dir = farm();
  try {
    const plain = createHelper({ root: join(dir, 'farm'), data: join(dir, 'plain'), auditor: 'scripts/fake-auditor.mjs' });
    assert.equal(plain.walk, null, 'started by hand without --walk, he does not walk');
    const { server, walk } = createHelper({ root: join(dir, 'farm'), data: join(dir, 'data'), auditor: 'scripts/fake-auditor.mjs', walk: true,
      walkOptions: { every: 60000, rate: plenty } });
    await new Promise((r) => server.listen(0, '127.0.0.1', r));
    const base = `http://127.0.0.1:${server.address().port}`;
    await until(() => calls(dir).length >= 1);
    const post = (origin, body) => fetch(`${base}/walk`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(origin ? { Origin: origin } : {}) }, body });
    assert.equal((await post('https://findastra.github.io', '{"on":false}')).status, 403, 'another site cannot switch him');
    assert.equal((await post(null, '{"on":false}')).status, 403, 'nor a request with no page behind it');
    assert.equal((await post('http://127.0.0.1:40080', '{"on":"no"}')).status, 400);
    const off = await post('http://127.0.0.1:40080', '{"on":false}');
    assert.equal(off.status, 200);
    assert.equal((await off.json()).on, false);
    const now = await (await fetch(`${base}/walk`)).json();
    assert.equal(now.on, false);
    assert.equal(now.everySeconds, 60);
    assert.equal(walk.state.on, false);
    server.close();
    walk.stop();
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('his page reads only the file the helper writes on this PC, with textContent, and names no address', () => {
  const html = readFileSync(`${root}/${WALK_PAGE}`, 'utf8');
  const js = readFileSync(`${root}/${WALK_PAGE.replace(/\.html$/, '.js')}`, 'utf8');
  const script = WALK_PAGE.split('/').pop().replace(/\.html$/, '.js');
  assert.ok(html.includes(`<script src="${script}"></script>`), 'the page loads its own script');
  assert.ok(js.includes(WALK_PAGE_DATA), 'his page data');
  assert.ok(js.includes('flash-audit-helper-page-data.js'), 'the helper\'s address comes from the file it writes');
  assert.doesNotMatch(js + html, /innerHTML|outerHTML|insertAdjacentHTML|document\.write/, 'words go in with textContent only');
  assert.doesNotMatch(js + html, /127\.0\.0\.1:\d|localhost:\d|:38778\b/, 'no local address in a published file');
});

test('the walk is The Farm\'s timed tool on the System Map, with its cadence and its page', () => {
  const map = JSON.parse(readFileSync(`${root}/system-map.json`, 'utf8'));
  const node = map.nodes.find((n) => n.id === 'flash-audit-walk-tool');
  assert.ok(node, 'on the map');
  assert.equal(node.of, 'farm');
  assert.equal(node.type, 'tool');
  assert.equal(node.label, WALK_LABEL);
  assert.match(node.cadence, /3 minutes/);
  assert.ok(node.url.endsWith(WALK_PAGE), 'its page');
  const round = map.nodes.find((n) => n.id === 'flash-audit-round');
  assert.match(round.job, /walk/, 'the weekly round reads the walk');
  const task = readFileSync(`${root}/scheduled-tasks/farm-flash-audit-weekly/SKILL.md`, 'utf8');
  assert.ok(task.includes(WALK_DIGEST), 'the weekly task reads his digest');
  assert.match(task, /no shell command/i, 'a scheduled run has nobody there to approve one (finding E4)');
  assert.doesNotMatch(task, /Write tool/, 'and writes no file: the walk keeps the week copies');
});
