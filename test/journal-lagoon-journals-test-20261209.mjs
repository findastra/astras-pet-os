// Journal Lagoon's three journals (Journal Jellyfish, pet program #61). Astra, 2026-12-09: "make 3 tools - Dream
// Journal, Invisible Strings Journal, and Regular Journal, make it so I can put entries and expand/collapse the history
// for all". Checks that each journal is a native tool of Journal Lagoon working inside its own tool box, that the page
// loads nothing from the internet and sends nothing anywhere, and that the shared journal core keeps entries safe: new,
// edited, deleted, sorted, saved, read back, exported and merged without losing any. No network, no AI.
// Claude Opus 5.5 (claude-opus-5-5), 2026-12-09.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
const require = createRequire(import.meta.url);

const PAGE = 'apps/journal-lagoon-journals-20261209.html';
const CORE = 'apps/journal-lagoon-journals-core-20261209.js';
const IN_TOOL = 'apps/journal-lagoon-in-tool-20261209.js';
const LIVE = 'https://findastra.github.io/astras-pet-os/';
// Astra's order: Dream Journal, Invisible Strings Journal, Regular Journal.
const TOOLS = [
  ['dream-journal-tool', 'dream'],
  ['invisible-strings-journal-tool', 'invisible-strings'],
  ['regular-journal-tool', 'regular'],
];
const core = () => require(fileURLToPath(new URL(CORE, root)));

// A Storage stand-in with the same calls as the browser's localStorage.
function memoryStorage(seed = {}) {
  const m = new Map(Object.entries(seed));
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    dump: () => Object.fromEntries(m),
  };
}
const at = (iso) => new Date(iso);
let n = 0;
const ids = () => `entry-${++n}`;

test('the page, its journal core and its tool-box script exist', () => {
  for (const f of [PAGE, CORE, IN_TOOL]) assert.ok(existsSync(new URL(f, root)), `${f} is missing`);
});

test('each journal is a native tool of Journal Lagoon that works in its own tool box, in Astra\'s order', () => {
  const map = JSON.parse(read('system-map.json'));
  const positions = [];
  for (const [id, journal] of TOOLS) {
    const i = map.nodes.findIndex((x) => x.id === id);
    assert.ok(i >= 0, `${id} is not on the System Map`);
    const t = map.nodes[i];
    positions.push(i);
    assert.equal(t.type, 'tool');
    assert.equal(t.of, 'program-61', `${id} belongs to Journal Lagoon (program-61)`);
    assert.equal(t.state, 'now');
    assert.equal(t.label, `journal-lagoon-v1.0-${id}-v1.0`);
    assert.equal(t.embed, `${LIVE}${PAGE}?journal=${journal}`);
    assert.equal(t.url, t.embed);
    assert.equal(t.in_pill, true);
    assert.equal(t.frame, 'wide');
    assert.ok(t.does && t.job, `${id} needs does and job`);
  }
  assert.deepEqual([...positions].sort((a, b) => a - b), positions, 'Dream, then Invisible Strings, then Regular');
});

test('the journals in the core match the tools on the map, each with its own storage key', () => {
  const C = core();
  assert.deepEqual(C.JOURNALS.map((j) => j.id), TOOLS.map(([, j]) => j));
  assert.deepEqual(C.JOURNALS.map((j) => j.tool), TOOLS.map(([id]) => id));
  assert.deepEqual(C.JOURNALS.map((j) => j.name), ['Dream Journal', 'Invisible Strings Journal', 'Regular Journal']);
  const keys = C.JOURNALS.map((j) => j.key);
  assert.equal(new Set(keys).size, 3, 'each journal saves under its own key');
  for (const k of keys) assert.match(k, /^journal-lagoon-[a-z-]+-journal$/);
  assert.equal(C.journalFor('dream').name, 'Dream Journal');
  assert.equal(C.journalFor('nope'), null);
});

test('the page loads nothing from the internet, sends nothing, never writes data as HTML and says who wrote it', () => {
  for (const f of [PAGE, CORE, IN_TOOL]) {
    const src = read(f);
    assert.doesNotMatch(src, /<script[^>]+src=["']https?:/i, `${f} loads a remote script`);
    assert.doesNotMatch(src, /<link[^>]+href=["']https?:/i, `${f} loads a remote stylesheet`);
    assert.doesNotMatch(src, /innerHTML|outerHTML|insertAdjacentHTML|document\.write/, `${f} writes HTML from data`);
    assert.doesNotMatch(src, /\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/, `${f} talks to the network`);
    assert.match(src, /claude-opus-5-5/, `${f} does not say who wrote it`);
  }
  const html = read(PAGE);
  assert.match(html, /journal-lagoon-journals-core-20261209\.js/);
  assert.match(html, /journal-lagoon-in-tool-20261209\.js/);
  // The history folds open and shut with real disclosure widgets, and has Expand all and Collapse all.
  assert.match(html, /<details[^>]*class="history"/);
  assert.match(html, /Expand all/);
  assert.match(html, /Collapse all/);
});

test('a new entry keeps its date, its words and when it was written; an empty one or a bad date is refused', () => {
  const C = core();
  const empty = C.emptyBook('dream');
  assert.equal(empty.schema, C.SCHEMA);
  assert.equal(empty.journal, 'dream');
  assert.deepEqual(empty.entries, []);
  const { book, entry } = C.addEntry(empty, { date: '2026-12-09', text: '  Something about a candy apple.\r\n' }, at('2026-12-09T14:36:00Z'), ids);
  assert.equal(book.entries.length, 1);
  assert.equal(empty.entries.length, 0, 'the old book is not changed');
  assert.equal(entry.text, 'Something about a candy apple.');
  assert.equal(entry.date, '2026-12-09');
  assert.equal(entry.created, '2026-12-09T14:36:00.000Z');
  assert.equal(entry.updated, entry.created);
  assert.match(entry.id, /^[A-Za-z0-9_-]+$/);
  assert.throws(() => C.addEntry(book, { date: '2026-12-09', text: '   ' }, at('2026-12-09T15:00:00Z'), ids), /Write something/);
  assert.throws(() => C.addEntry(book, { date: '2026-02-30', text: 'x' }, at('2026-12-09T15:00:00Z'), ids), /date/);
  assert.throws(() => C.addEntry(book, { date: '2026-12-09', text: 'x'.repeat(C.LIMITS.text + 1) }, at('2026-12-09T15:00:00Z'), ids), /long/);
});

test('the history is newest first: by the entry\'s date, then by when it was written', () => {
  const C = core();
  let b = C.emptyBook('regular');
  b = C.addEntry(b, { date: '2026-12-01', text: 'older day' }, at('2026-12-09T10:00:00Z'), ids).book;
  b = C.addEntry(b, { date: '2026-12-09', text: 'today, first' }, at('2026-12-09T08:00:00Z'), ids).book;
  b = C.addEntry(b, { date: '2026-12-09', text: 'today, second' }, at('2026-12-09T09:00:00Z'), ids).book;
  assert.deepEqual(C.sortedEntries(b).map((e) => e.text), ['today, second', 'today, first', 'older day']);
});

test('editing changes only that entry and marks when; deleting removes only that one', () => {
  const C = core();
  let b = C.emptyBook('invisible-strings');
  const a = C.addEntry(b, { date: '2026-12-08', text: 'first' }, at('2026-12-08T20:00:00Z'), ids);
  const c = C.addEntry(a.book, { date: '2026-12-09', text: 'second' }, at('2026-12-09T20:00:00Z'), ids);
  b = c.book;
  const edited = C.editEntry(b, a.entry.id, { date: '2026-12-07', text: 'first, fixed' }, at('2026-12-09T21:00:00Z'));
  assert.equal(edited.entry.text, 'first, fixed');
  assert.equal(edited.entry.date, '2026-12-07');
  assert.equal(edited.entry.created, '2026-12-08T20:00:00.000Z');
  assert.equal(edited.entry.updated, '2026-12-09T21:00:00.000Z');
  assert.equal(edited.book.entries.find((e) => e.id === c.entry.id).text, 'second');
  assert.throws(() => C.editEntry(b, 'missing', { date: '2026-12-09', text: 'x' }, at('2026-12-09T21:00:00Z')), /no longer/);
  const removed = C.removeEntry(edited.book, c.entry.id);
  assert.equal(removed.removed, true);
  assert.deepEqual(removed.book.entries.map((e) => e.id), [a.entry.id]);
  assert.equal(C.removeEntry(removed.book, 'missing').removed, false);
});

test('a saved journal reads back the same, and an unreadable one is never written over', () => {
  const C = core();
  const s = memoryStorage();
  assert.deepEqual(C.loadBook(s, 'dream').book.entries, []);
  const b = C.addEntry(C.emptyBook('dream'), { date: '2026-12-09', text: 'saved' }, at('2026-12-09T14:00:00Z'), ids).book;
  C.saveBook(s, b);
  const back = C.loadBook(s, 'dream');
  assert.equal(back.error, null);
  assert.deepEqual(back.book, b);
  assert.equal(C.loadBook(s, 'regular').book.entries.length, 0, 'journals never share entries');

  const broken = memoryStorage({ 'journal-lagoon-dream-journal': '{not json' });
  const r = C.loadBook(broken, 'dream');
  assert.ok(r.error, 'an unreadable journal says so');
  assert.equal(r.raw, '{not json', 'the unreadable copy is kept to download');
  assert.throws(() => C.saveBook(broken, b, { unreadable: true }), /unreadable/);
  assert.equal(broken.getItem('journal-lagoon-dream-journal'), '{not json', 'nothing was written over it');
});

test('a backup is checked before it is used: its schema, its journal and every entry', () => {
  const C = core();
  const b = C.addEntry(C.emptyBook('dream'), { date: '2026-12-09', text: 'kept' }, at('2026-12-09T14:00:00Z'), ids).book;
  const text = C.exportText(b, at('2026-12-09T15:00:00Z'));
  const back = C.parseBook(text, 'dream');
  assert.deepEqual(back.entries, b.entries);
  assert.throws(() => C.parseBook(text, 'regular'), /Dream Journal/);
  assert.throws(() => C.parseBook('{"schema":"something-else","journal":"dream","entries":[]}', 'dream'), /schema/);
  assert.throws(() => C.parseBook('not json', 'dream'), /JSON/);
  const twice = JSON.stringify({ ...b, entries: [b.entries[0], b.entries[0]] });
  assert.throws(() => C.parseBook(twice, 'dream'), /twice/);
  const badDate = JSON.stringify({ ...b, entries: [{ ...b.entries[0], date: 'yesterday' }] });
  assert.throws(() => C.parseBook(badDate, 'dream'), /date/);
  // Fields the journal does not know are left out, so nothing unexpected is kept.
  const extra = JSON.stringify({ ...b, entries: [{ ...b.entries[0], html: '<b>x</b>' }] });
  assert.deepEqual(Object.keys(C.parseBook(extra, 'dream').entries[0]).sort(), ['created', 'date', 'id', 'text', 'updated']);
  assert.equal(C.exportName('invisible-strings', at('2026-12-09T15:00:00Z')).slice(0, 47), 'journal-lagoon-invisible-strings-journal-202612');
  assert.match(C.exportName('dream', new Date(2026, 11, 9, 8, 0)), /^journal-lagoon-dream-journal-20261209\.json$/);
});

test('importing merges by entry id and never deletes: new ones are added, the newer edit of the same one wins', () => {
  const C = core();
  const one = C.addEntry(C.emptyBook('regular'), { date: '2026-12-01', text: 'one' }, at('2026-12-01T10:00:00Z'), ids);
  const two = C.addEntry(one.book, { date: '2026-12-02', text: 'two' }, at('2026-12-02T10:00:00Z'), ids);
  const mine = two.book;
  const elsewhere = C.editEntry(one.book, one.entry.id, { date: '2026-12-01', text: 'one, edited on the phone' }, at('2026-12-03T10:00:00Z')).book;
  const three = C.addEntry(elsewhere, { date: '2026-12-04', text: 'three' }, at('2026-12-04T10:00:00Z'), ids).book;
  const merged = C.mergeBooks(mine, three);
  assert.equal(merged.added, 1);
  assert.equal(merged.updated, 1);
  assert.deepEqual(C.sortedEntries(merged.book).map((e) => e.text), ['three', 'two', 'one, edited on the phone']);
  const again = C.mergeBooks(merged.book, three);
  assert.equal(again.added + again.updated, 0, 'importing the same file twice adds nothing');
  const older = C.mergeBooks(merged.book, one.book);
  assert.equal(older.updated, 0, 'an older copy never undoes a newer edit');
  assert.equal(older.book.entries.length, 3);
});

test('an unsaved draft is kept per journal until the entry is saved', () => {
  const C = core();
  const s = memoryStorage();
  C.saveDraft(s, 'dream', { date: '2026-12-09', text: 'half a dream' });
  assert.deepEqual(C.loadDraft(s, 'dream'), { date: '2026-12-09', text: 'half a dream' });
  assert.equal(C.loadDraft(s, 'regular'), null);
  C.clearDraft(s, 'dream');
  assert.equal(C.loadDraft(s, 'dream'), null);
  assert.equal(C.loadDraft(memoryStorage({ 'journal-lagoon-dream-journal-draft': 'nonsense' }), 'dream'), null);
});

test('the first line of an entry names it in the folded history', () => {
  const C = core();
  assert.equal(C.firstLine('\n\n  Something about a candy apple.\nMore'), 'Something about a candy apple.');
  assert.equal(C.firstLine('x'.repeat(200), 20), `${'x'.repeat(19)}…`);
  assert.equal(C.todayString(new Date(2026, 11, 9, 23, 59)), '2026-12-09');
});
