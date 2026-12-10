// Journal Lagoon's journal core (Journal Jellyfish, pet program #61): the Dream Journal, the Invisible Strings Journal
// and the Regular Journal share it (Astra, 2026-12-09: "make 3 tools - Dream Journal, Invisible Strings Journal, and
// Regular Journal, make it so I can put entries and expand/collapse the history for all").
// Each journal is one JSON book in this browser's localStorage under its own key, with a schema version
// (journal-lagoon-journal-v1), so it survives updates and moves by Export and Import (PET-PROGRAM-FRAMEWORK.md,
// section 6). Nothing here touches the network. A book is never changed in place: every change returns a new one.
// The same file runs in the page (window.JournalLagoon) and in node --test (module.exports).
// Claude Opus 5.5 (claude-opus-5-5), 2026-12-09.
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.JournalLagoon = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var SCHEMA = 'journal-lagoon-journal-v1';
  var LIMITS = { text: 50000, entries: 20000 };
  // Astra's order. `key` is where the book lives in localStorage; `about` and `placeholder` are what the page shows.
  var JOURNALS = [
    { id: 'dream', name: 'Dream Journal', tool: 'dream-journal-tool', key: 'journal-lagoon-dream-journal',
      about: 'Dreams, written down when you wake. A fragment is enough.',
      placeholder: 'What do you remember? One image counts.' },
    { id: 'invisible-strings', name: 'Invisible Strings Journal', tool: 'invisible-strings-journal-tool',
      key: 'journal-lagoon-invisible-strings-journal', about: '', placeholder: 'Write an entry.' },
    { id: 'regular', name: 'Regular Journal', tool: 'regular-journal-tool', key: 'journal-lagoon-regular-journal',
      about: 'Anything from your day.', placeholder: 'What happened today?' },
  ];
  var ID = /^[A-Za-z0-9_-]{1,100}$/;

  function journalFor(id) {
    for (var i = 0; i < JOURNALS.length; i++) if (JOURNALS[i].id === id) return JOURNALS[i];
    return null;
  }
  function mustJournal(id) {
    var j = journalFor(id);
    if (!j) throw new Error('There is no journal called "' + id + '".');
    return j;
  }
  function emptyBook(id) { mustJournal(id); return { schema: SCHEMA, journal: id, entries: [] }; }

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  /** Today's date where the browser is (Astra's PC: Denver), as YYYY-MM-DD. */
  function todayString(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function isDateString(s) {
    if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    var y = +s.slice(0, 4), m = +s.slice(5, 7), d = +s.slice(8, 10), t = new Date(Date.UTC(y, m - 1, d));
    return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
  }
  function isTime(s) { return typeof s === 'string' && s.length <= 40 && isFinite(Date.parse(s)); }
  function newId() {
    var c = typeof crypto !== 'undefined' ? crypto : null;
    if (c && typeof c.randomUUID === 'function') return c.randomUUID();
    return 'e' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }
  /** The words as written: Windows line ends made plain, spaces trimmed from the ends only. */
  function cleanText(t) { return String(t == null ? '' : t).replace(/\r\n?/g, '\n').trim(); }
  function checkInput(input) {
    var text = cleanText(input && input.text), date = input && input.date;
    if (!text) throw new Error('Write something first.');
    if (text.length > LIMITS.text) throw new Error('This entry is too long: keep it under ' + LIMITS.text.toLocaleString('en-US') + ' characters.');
    if (!isDateString(date)) throw new Error('Pick a real date for this entry.');
    return { text: text, date: date };
  }
  function copy(book) { return { schema: SCHEMA, journal: book.journal, entries: book.entries.slice() }; }

  function addEntry(book, input, now, makeId) {
    var v = checkInput(input);
    if (book.entries.length >= LIMITS.entries) throw new Error('This journal is full (' + LIMITS.entries + ' entries). Export it, then start a new one.');
    var when = (now || new Date()).toISOString(), id = String((makeId || newId)());
    if (!ID.test(id)) throw new Error('Could not make an id for this entry.');
    var entry = { id: id, date: v.date, text: v.text, created: when, updated: when };
    var next = copy(book);
    next.entries.push(entry);
    return { book: next, entry: entry };
  }
  function editEntry(book, id, input, now) {
    var v = checkInput(input), next = copy(book);
    for (var i = 0; i < next.entries.length; i++) {
      if (next.entries[i].id !== id) continue;
      var old = next.entries[i];
      var entry = { id: old.id, date: v.date, text: v.text, created: old.created, updated: (now || new Date()).toISOString() };
      next.entries[i] = entry;
      return { book: next, entry: entry };
    }
    throw new Error('That entry is no longer here: it was deleted in another window.');
  }
  function removeEntry(book, id) {
    var next = copy(book), before = next.entries.length;
    next.entries = next.entries.filter(function (e) { return e.id !== id; });
    return { book: next, removed: next.entries.length !== before };
  }
  /** Newest first: by the entry's own date, then by when it was written. */
  function sortedEntries(book) {
    return book.entries.slice().sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      if (a.created !== b.created) return a.created < b.created ? 1 : -1;
      return a.id < b.id ? 1 : a.id > b.id ? -1 : 0;
    });
  }
  /** The first line with words in it, for the folded history. */
  function firstLine(text, max) {
    max = max || 80;
    var lines = String(text || '').split('\n'), line = '';
    for (var i = 0; i < lines.length; i++) { line = lines[i].trim(); if (line) break; }
    return line.length > max ? line.slice(0, max - 1) + '…' : line;
  }

  /** A book from text (localStorage or an imported file), checked field by field. Fields it does not know are left out. */
  function parseBook(raw, journalId) {
    var j = mustJournal(journalId), data;
    try { data = JSON.parse(raw); } catch (e) { throw new Error('This is not a JSON file the journals can read.'); }
    if (!data || typeof data !== 'object' || data.schema !== SCHEMA) {
      throw new Error('This is not a Journal Lagoon journal (its schema is not ' + SCHEMA + ').');
    }
    if (data.journal !== j.id) {
      var other = journalFor(data.journal);
      throw new Error(other ? 'This backup is the ' + other.name + '\'s. Import it there.' : 'This backup does not say which journal it is.');
    }
    if (!Array.isArray(data.entries)) throw new Error('This backup has no list of entries.');
    if (data.entries.length > LIMITS.entries) throw new Error('This backup has more than ' + LIMITS.entries + ' entries.');
    var seen = {}, entries = [];
    for (var i = 0; i < data.entries.length; i++) {
      var e = data.entries[i] || {};
      if (typeof e.id !== 'string' || !ID.test(e.id)) throw new Error('An entry in this backup has no proper id.');
      if (seen[e.id]) throw new Error('An entry is in this backup twice.');
      seen[e.id] = true;
      if (!isDateString(e.date)) throw new Error('An entry in this backup has no real date.');
      if (typeof e.text !== 'string' || !e.text.trim() || e.text.length > LIMITS.text) throw new Error('An entry in this backup has no words, or too many.');
      if (!isTime(e.created) || !isTime(e.updated)) throw new Error('An entry in this backup has no time it was written.');
      entries.push({ id: e.id, date: e.date, text: e.text, created: e.created, updated: e.updated });
    }
    return { schema: SCHEMA, journal: j.id, entries: entries };
  }
  /** Import: entries with a new id are added, the newer edit of the same entry wins, and nothing is ever deleted. */
  function mergeBooks(mine, theirs) {
    if (mine.journal !== theirs.journal) throw new Error('These are two different journals.');
    var next = copy(mine), at = {}, added = 0, updated = 0;
    next.entries.forEach(function (e, i) { at[e.id] = i; });
    theirs.entries.forEach(function (e) {
      if (!(e.id in at)) { at[e.id] = next.entries.length; next.entries.push(e); added++; return; }
      var i = at[e.id];
      if (Date.parse(e.updated) > Date.parse(next.entries[i].updated)) { next.entries[i] = e; updated++; }
    });
    if (next.entries.length > LIMITS.entries) throw new Error('Together they would be more than ' + LIMITS.entries + ' entries.');
    return { book: next, added: added, updated: updated };
  }

  function exportText(book, now) {
    return JSON.stringify({ schema: SCHEMA, journal: book.journal, exported: (now || new Date()).toISOString(), entries: book.entries }, null, 2);
  }
  function exportName(journalId, now) {
    return mustJournal(journalId).key + '-' + todayString(now).replace(/-/g, '') + '.json';
  }

  // ---- localStorage. A browser can refuse storage (a private window, site data blocked) or run out of room. ----
  function load(storage, key) { try { return { raw: storage.getItem(key) }; } catch (e) { return { blocked: true }; } }
  /** The journal saved in this browser. An unreadable copy is reported and kept, never replaced with an empty one. */
  function loadBook(storage, journalId) {
    var j = mustJournal(journalId), got = load(storage, j.key);
    if (got.blocked) return { book: emptyBook(j.id), error: 'This browser does not let the page keep anything, so entries cannot be saved here.', raw: null, blocked: true };
    if (got.raw == null) return { book: emptyBook(j.id), error: null, raw: null };
    try { return { book: parseBook(got.raw, j.id), error: null, raw: got.raw }; }
    catch (e) { return { book: emptyBook(j.id), error: 'The ' + j.name + ' saved in this browser could not be read (' + e.message + ') Nothing was changed.', raw: got.raw, unreadable: true }; }
  }
  function full(e) { return e && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED' || e.code === 22 || e.code === 1014); }
  function saveBook(storage, book, opts) {
    var j = mustJournal(book.journal), got = load(storage, j.key), readable = true;
    if (got.raw != null) { try { parseBook(got.raw, j.id); } catch (e) { readable = false; } }
    if ((opts && opts.unreadable) || !readable) {
      throw new Error('The copy saved in this browser is unreadable, so nothing is written over it. Download it or set it aside first.');
    }
    try { storage.setItem(j.key, JSON.stringify({ schema: SCHEMA, journal: j.id, entries: book.entries })); }
    catch (e) {
      throw new Error(full(e) ? 'Not saved: this browser has no room left for this site. Export your journals to keep them safe.'
        : 'Not saved: this browser refused to keep it (' + (e && e.message || e) + ').');
    }
  }
  /** Keeps an unreadable copy under another key (never deleted) so the journal can start again. */
  function setAsideUnreadable(storage, journalId, now) {
    var j = mustJournal(journalId), got = load(storage, j.key);
    if (got.blocked || got.raw == null) return null;
    var aside = j.key + '-unreadable-' + (now || new Date()).toISOString().replace(/[^0-9]/g, '').slice(0, 14);
    storage.setItem(aside, got.raw);
    storage.removeItem(j.key);
    return aside;
  }

  // ---- The draft: what is typed but not saved yet, one per journal. ----
  function draftKey(journalId) { return mustJournal(journalId).key + '-draft'; }
  function saveDraft(storage, journalId, draft) {
    var key = draftKey(journalId), text = String(draft && draft.text || '');
    try {
      if (!text.trim()) storage.removeItem(key);
      else storage.setItem(key, JSON.stringify({ date: String(draft.date || ''), text: text.slice(0, LIMITS.text) }));
    } catch (e) { /* a draft is a convenience: nothing to report */ }
  }
  function loadDraft(storage, journalId) {
    try {
      var d = JSON.parse(storage.getItem(draftKey(journalId)));
      return d && typeof d.text === 'string' && d.text.trim() && typeof d.date === 'string' ? { date: d.date, text: d.text } : null;
    } catch (e) { return null; }
  }
  function clearDraft(storage, journalId) { try { storage.removeItem(draftKey(journalId)); } catch (e) { /* nothing to clear */ } }

  return {
    SCHEMA: SCHEMA, LIMITS: LIMITS, JOURNALS: JOURNALS, journalFor: journalFor, emptyBook: emptyBook,
    todayString: todayString, isDateString: isDateString, addEntry: addEntry, editEntry: editEntry,
    removeEntry: removeEntry, sortedEntries: sortedEntries, firstLine: firstLine, parseBook: parseBook,
    mergeBooks: mergeBooks, exportText: exportText, exportName: exportName, loadBook: loadBook, saveBook: saveBook,
    setAsideUnreadable: setAsideUnreadable, draftKey: draftKey, saveDraft: saveDraft, loadDraft: loadDraft,
    clearDraft: clearDraft,
  };
});
