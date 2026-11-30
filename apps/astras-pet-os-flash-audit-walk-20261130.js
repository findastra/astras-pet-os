// The Friendly Farmer's Flash Audit walk, The Farm's flash-audit-walk-tool (Astra, 2026-11-30: "I want the farmer to
// always be moving through the flash audit", laid out "the way that Ghost Protocol is set up with tasks"). Every pet
// program as an item in tiers by stage; each opens into the checks he walks, as steps; a progress bar for each pet, each
// tier and the farm; a marker on the pet he is checking now; and the switch that pauses him. It reads only the page
// data the Flash Audit helper writes on this PC (window.flashAuditWalk, schema astras-pet-os-flash-audit-walk-v1) and
// builds the page with textContent only. Inside its tool box on The Farm's page, or on its own.
// Claude Opus 5.5 (claude-opus-5-5), 2026-11-30.
(function () {
  'use strict';
  // From apps/ in Documents\Astra's PetOS\astras-pet-os up to Documents, as the other helpers' pages do.
  var FOLDER = "../../../Astra's PetOS Data/astras-pet-os/flash-audit/";
  var DATA = FOLDER + 'flash-audit-walk-page-data-20261130.js';
  var HELPER_DATA = FOLDER + 'flash-audit-helper-page-data.js';
  var SCHEMA = 'astras-pet-os-flash-audit-walk-v1';
  var REFRESH_MS = 20000;
  // A pet is late when he has not written for this long while walking (three pets' time).
  var LATE_MS = 10 * 60000;
  var TIERS = [
    ['list', '00 · THE WHOLE LIST'], ['registered', '01 · REGISTERED'], ['pipeline', '02 · PIPELINE'],
    ['seed', '03 · SEEDS'], ['roadmap', '04 · ROADMAP'], ['other', '05 · OTHER']];
  var tiersBox = document.querySelector('[data-tiers]');
  var nowLine = document.querySelector('[data-now]');
  var switchButton = document.querySelector('[data-switch]');
  var switchLine = document.querySelector('[data-switch-line]');
  var last = null, helper = null, asking = false;

  // Which tiers and pets are open survives a reload (this tab only; a convenience, nothing depends on it).
  var KEEP = 'astras-pet-os-flash-audit-walk-view';
  var open = { tiers: {}, pets: {} };
  try { var kept = JSON.parse(sessionStorage.getItem(KEEP) || 'null'); if (kept && kept.tiers && kept.pets) open = kept; } catch (e) { /* storage off */ }
  function keep() { try { sessionStorage.setItem(KEEP, JSON.stringify(open)); } catch (e) { /* storage off */ } }

  var inTool = false;
  try { inTool = window.self !== window.top; } catch (e) { inTool = true; }
  if (inTool) document.documentElement.classList.add('in-tool');
  function tell() {
    if (!inTool) return;
    try { window.parent.postMessage({ type: 'tool-panel-height', height: Math.ceil(document.body.getBoundingClientRect().height) }, '*'); } catch (e) { /* no page around it */ }
  }
  if (window.ResizeObserver) new ResizeObserver(tell).observe(document.body);

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function add(parent) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) parent.appendChild(arguments[i]); return parent; }
  function served() { return /^https?:$/.test(location.protocol) && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname); }
  function ago(iso) {
    var t = Date.parse(iso); if (!t) return 'not checked yet';
    var m = Math.round((Date.now() - t) / 60000);
    if (m < 1) return 'just now'; if (m < 60) return m + ' min ago';
    var h = Math.round(m / 60); if (h < 48) return h + ' h ago';
    return Math.round(h / 24) + ' days ago';
  }
  function clock(iso) { var t = Date.parse(iso); return t ? new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : ''; }
  function bar(part, whole, box) {
    var b = box || el('div', 'bar');
    if (!b.firstChild) b.appendChild(el('i'));
    b.classList.toggle('none', !whole);
    b.firstChild.style.width = whole ? Math.round((100 * part) / whole) + '%' : '';
    b.setAttribute('role', 'img');
    b.setAttribute('aria-label', whole ? part + ' of ' + whole : 'nothing to count yet');
    return b;
  }
  function tierOf(p) {
    if (p.number === 1) return 'list';
    return ['registered', 'pipeline', 'seed', 'roadmap'].indexOf(p.stage) >= 0 ? p.stage : 'other';
  }

  // One pet's steps: the checks he walks, in the checklist's order. A check with no finding passes; "Not verified" and
  // anything planned is not a pass. A pet with no repo to read has only its findings (the auditor could read nothing else).
  function stepsOf(data, pet) {
    var rows = (pet && pet.rows) || [];
    var byCheck = {};
    rows.forEach(function (r) { (byCheck[r.check] = byCheck[r.check] || []).push(r); });
    var title = {}, dot = {};
    (data.checks || []).forEach(function (c) { title[c.id] = c.title; dot[c.id] = c.dot; });
    var walked = (data.walked || []).slice();
    var order = (data.checks || []).map(function (c) { return c.id; });
    var ids = pet && pet.audited ? walked : Object.keys(byCheck);
    rows.forEach(function (r) { if (ids.indexOf(r.check) < 0) ids.push(r.check); });
    ids.sort(function (a, b) { var x = order.indexOf(a), y = order.indexOf(b); return (x < 0 ? 999 : x) - (y < 0 ? 999 : y) || (a < b ? -1 : 1); });
    return ids.map(function (id) {
      var found = byCheck[id] || [];
      var kind = !found.length ? 'pass' : found.every(function (r) { return /^Not verified/.test(r.status); }) ? 'unknown' : 'fail';
      return { id: id, title: title[id] || '', dot: dot[id] || '', kind: kind, found: found };
    });
  }
  function scoreOf(data, pet) {
    if (!pet || !pet.audited) return null;
    var steps = stepsOf(data, pet);
    return { pass: steps.filter(function (s) { return s.kind === 'pass'; }).length, of: steps.length, fix: steps.filter(function (s) { return s.kind === 'fail'; }).length };
  }

  function petItem(data, entry, pet) {
    var n = entry.number, here = data.at && data.at.number === n;
    var li = el('li', 'pet' + (here ? ' here' : ''));
    var head = el('button', 'pet-head');
    head.type = 'button';
    var isOpen = !!open.pets[n];
    head.setAttribute('aria-expanded', String(isOpen));
    var name = el('span', 'name');
    add(name, document.createTextNode((pet && pet.icon) || entry.icon || ('Pet program ' + n)), el('small', null, ' · ' + ((pet && pet.program) || entry.program || '')));
    if (here) name.appendChild(el('span', 'here-mark', '◆ CHECKING NOW'));
    var score = scoreOf(data, pet), tag;
    if (!pet) tag = el('span', 'tag none', 'not checked yet');
    else if (!score) tag = el('span', 'tag none', pet.rows && pet.rows.length ? pet.rows.length + ' to note' : n === 1 ? 'nothing to note' : 'no repo yet');
    else if (pet.failed) tag = el('span', 'tag wait', 'last try failed');
    else if (score.fix) tag = el('span', 'tag fix', score.fix + ' to fix');
    else if (score.pass < score.of) tag = el('span', 'tag wait', 'not all verified');
    else tag = el('span', 'tag', 'all ' + score.of + ' pass');
    add(head, el('span', 'num', '#' + n), name, bar(score ? score.pass : 0, score ? score.of : 0), tag);
    li.appendChild(head);
    var body = el('div', 'body');
    body.hidden = !isOpen;
    if (!pet) body.appendChild(el('p', 'empty', 'He has not reached this pet program yet.'));
    else {
      body.appendChild(el('p', 'when', (pet.lap ? 'Checked ' + ago(pet.checked) + ', lap ' + pet.lap : 'From the last full run, ' + ago(pet.checked)) + (pet.audited && pet.audited.ref ? ' · read from its ' + pet.audited.ref + ' branch' + (pet.audited.commit ? ' at ' + String(pet.audited.commit).slice(0, 7) : '') : '')));
      // The last try failed: these are older results, and it says so.
      if (pet.failed) body.appendChild(el('p', 'when', 'Last try ' + ago(pet.failed.at) + ' failed: ' + pet.failed.error + '. The steps below are from before.'));
      var steps = stepsOf(data, pet);
      if (!steps.length) body.appendChild(el('p', 'empty', 'Nothing to note.'));
      var ol = el('ol', 'steps');
      steps.forEach(function (s) {
        var row = el('li', 'step ' + s.kind);
        var text = el('span');
        add(text, el('span', null, (s.dot ? s.dot + ' ' : '') + (s.title || s.id)));
        s.found.forEach(function (r) { text.appendChild(el('span', 'detail', r.status + ': ' + r.detail)); });
        add(row, el('span', 'box', s.kind === 'pass' ? '✓' : s.kind === 'fail' ? '✗' : '?'), el('code', null, s.id), text);
        ol.appendChild(row);
      });
      body.appendChild(ol);
      if (pet.audited) {
        var others = Math.max(0, (data.checks || []).length - steps.length);
        if (others) body.appendChild(el('p', 'note', 'The other ' + others + ' checks are done by hand in this pet program’s own Flash Audit round; the walk never counts them as passing.'));
      } else body.appendChild(el('p', 'note', n === 1 ? 'The whole list: every pet has one number and one pet program. He checks it with the first pet of each lap.' : 'No repo to read yet, so the walk checks only that it is listed right.'));
    }
    li.appendChild(body);
    head.addEventListener('click', function () {
      var now = head.getAttribute('aria-expanded') !== 'true';
      head.setAttribute('aria-expanded', String(now));
      body.hidden = !now;
      if (now) open.pets[n] = true; else delete open.pets[n];
      keep(); tell();
    });
    return li;
  }

  function drawTiers(data) {
    var pets = {};
    (data.pets || []).forEach(function (p) { pets[p.number] = p; });
    var groups = {};
    (data.order || []).forEach(function (entry) {
      var key = tierOf(pets[entry.number] || entry);
      (groups[key] = groups[key] || []).push(entry);
    });
    var frag = document.createDocumentFragment();
    frag.appendChild(el('p', 'how', 'He runs the ' + (data.walked || []).length + ' checks the auditor can do by itself, over every pet program, and saves each pet the moment it is done. Open a pet to see its steps. Laid out like the checklist in Ghost Protocol, Gone Ghost’s site (Am I a Ghost?).'));
    // The tier he is in starts open: the pet he is checking, or else the one he finished last.
    var where = data.at || data.last;
    var hereTier = where ? tierOf(pets[where.number] || (data.order || []).filter(function (e) { return e.number === where.number; })[0] || {}) : null;
    TIERS.forEach(function (t) {
      var list = groups[t[0]];
      if (!list || !list.length) return;
      var pass = 0, of = 0;
      list.forEach(function (e) { var s = scoreOf(data, pets[e.number]); if (s) { pass += s.pass; of += s.of; } });
      var section = el('section', 'tier');
      var head = el('button', 'tier-head');
      head.type = 'button';
      var isOpen = open.tiers[t[0]] != null ? !!open.tiers[t[0]] : t[0] === hereTier;
      head.setAttribute('aria-expanded', String(isOpen));
      add(head, el('span', 'tier-name', t[1]), bar(pass, of), el('span', 'tier-count', list.length + (list.length === 1 ? ' pet' : ' pets') + (of ? ' · ' + Math.round((100 * pass) / of) + '%' : '')));
      var ul = el('ul', 'pets');
      ul.hidden = !isOpen;
      list.forEach(function (e) { ul.appendChild(petItem(data, e, pets[e.number])); });
      head.addEventListener('click', function () {
        var now = head.getAttribute('aria-expanded') !== 'true';
        head.setAttribute('aria-expanded', String(now));
        ul.hidden = !now;
        open.tiers[t[0]] = now;
        keep(); tell();
      });
      add(section, head, ul);
      frag.appendChild(section);
    });
    tiersBox.textContent = '';
    tiersBox.appendChild(frag);
  }

  function nameOf(data, n) {
    var p = (data.pets || []).filter(function (x) { return x.number === n; })[0] || (data.order || []).filter(function (x) { return x.number === n; })[0];
    return '#' + n + (p ? ' ' + p.icon + ' (' + p.program + ')' : '');
  }
  function drawNow(data) {
    var line, cls = '';
    // He is late only once the time he said he would be back has passed (a rest can last up to an hour).
    var due = Math.max(Date.parse(data.written) || 0, Date.parse(data.next) || 0, (data.resting && Date.parse(data.resting.until)) || 0);
    var late = data.walking && Date.now() - due > LATE_MS;
    if (!data.on) { line = 'Paused. Press Start walking to send him out again.'; cls = 'off'; }
    else if (late) { line = 'He has not written anything for ' + ago(data.written).replace(' ago', '') + ': is the Flash Audit helper running? Startup Star starts it at sign-in.'; cls = 'off'; }
    else if (data.resting) { line = 'Resting until ' + clock(data.resting.until) + ': ' + data.resting.why + '.'; cls = 'rest'; }
    else if (!data.walking) { line = 'Not walking right now: the Flash Audit helper is starting or stopped.'; cls = 'quiet'; }
    else if (data.at) line = 'Checking ' + nameOf(data, data.at.number) + ' now · lap ' + data.lap + '.';
    else if (data.next) line = 'Next pet at ' + clock(data.next) + (data.last ? ' · last: ' + nameOf(data, data.last.number) + (data.last.error ? ', not checked (' + data.last.error + ')' : '') : '') + '.';
    else line = 'Waiting for the next pet.';
    nowLine.textContent = line;
    nowLine.className = 'now ' + cls;
  }
  function drawHud(data) {
    var pass = 0, of = 0, fix = 0, pets = 0;
    (data.pets || []).forEach(function (p) { var s = scoreOf(data, p); if (s) { pass += s.pass; of += s.of; fix += s.fix; pets++; } });
    document.querySelector('[data-score]').textContent = of ? Math.round((100 * pass) / of) + '%' : '–';
    bar(pass, of, document.querySelector('[data-score-bar]'));
    document.querySelector('[data-score-line]').textContent = of ? pass + ' of ' + of + ' walked checks pass over ' + pets + ' pet programs · ' + fix + ' to fix' : 'No results yet.';
    // A lap is the pets he checks one by one; the whole-list card (1) comes along with the first of them.
    var order = (data.order || []).map(function (e) { return e.number; }).filter(function (n) { return n !== 1; });
    var lastN = data.at ? data.at.number : data.last ? data.last.number : null;
    var done = lastN == null ? 0 : order.indexOf(lastN) + (data.at ? 0 : 1);
    document.querySelector('[data-lap]').textContent = data.lap ? 'Lap ' + data.lap : '–';
    bar(done, order.length, document.querySelector('[data-lap-bar]'));
    var hours = data.everySeconds ? (order.length * data.everySeconds) / 3600 : 0;
    document.querySelector('[data-lap-line]').textContent = order.length ? done + ' of ' + order.length + ' pet programs' + (hours ? ' · a lap takes about ' + (Math.round(hours * 4) / 4) + ' hours' : '') : '';
    switchButton.textContent = data.on ? 'Pause the walk' : 'Start walking';
    switchButton.classList.toggle('go', !data.on);
    switchButton.disabled = asking || !served();
    if (!asking) switchLine.textContent = served() ? 'One pet every ' + Math.round((data.everySeconds || 180) / 60) + ' minutes.' : 'The switch works on a page this PC serves (an address starting with 127.0.0.1).';
  }

  function draw(data) {
    if (!data) {
      nowLine.textContent = 'The walk runs on Astra’s PC: its results stay there and are never on GitHub.';
      nowLine.className = 'now quiet';
      tiersBox.textContent = '';
      tiersBox.appendChild(el('p', 'empty', 'Open this page on Astra’s PC to see the Farmer’s walk. The Flash Audit helper (started by Startup Star) writes it there.'));
      switchButton.disabled = true;
      tell();
      return;
    }
    last = data;
    drawNow(data); drawHud(data); drawTiers(data);
    tell();
  }

  function load() {
    var s = document.createElement('script');
    s.src = DATA + '?t=' + Date.now();
    s.onload = function () { s.remove(); var d = window.flashAuditWalk; draw(d && d.schema === SCHEMA ? d : null); };
    s.onerror = function () { s.remove(); if (!last) draw(null); };
    document.head.appendChild(s);
  }

  // Where the helper answers comes from the file it writes when it starts, so no published file names a local address.
  function findHelper(then) {
    var s = document.createElement('script');
    s.src = HELPER_DATA + '?t=' + Date.now();
    s.onload = function () {
      s.remove();
      var c = window.flashAuditHelper && window.flashAuditHelper.control;
      helper = typeof c === 'string' && /^http:\/\/(127\.0\.0\.1|localhost):\d{2,5}$/.test(c) ? c : null;
      then();
    };
    s.onerror = function () { s.remove(); helper = null; then(); };
    document.head.appendChild(s);
  }
  switchButton.addEventListener('click', function () {
    if (!last || !served()) return;
    var want = !last.on;
    asking = true; switchButton.disabled = true;
    switchLine.textContent = want ? 'Sending him out…' : 'Asking him to stop after this pet…';
    findHelper(function () {
      if (!helper) { asking = false; switchLine.textContent = 'The Flash Audit helper is not running on this PC. Startup Star starts it at sign-in.'; drawHud(last); return; }
      fetch(helper + '/walk', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ on: want }) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          asking = false;
          if (!j.ok) throw new Error(j.error || 'refused');
          switchLine.textContent = want ? 'He is walking again.' : 'Paused: he stops after the pet in hand.';
          load();
        })
        .catch(function (e) { asking = false; switchLine.textContent = 'The helper did not switch him: ' + e.message; drawHud(last); });
    });
  });

  // The results exist only on Astra's PC: a page opened from a file or served by this PC reads them; the live site
  // says where they are and asks for nothing.
  if (location.protocol === 'file:' || served()) { load(); setInterval(load, REFRESH_MS); } else draw(null);
  window.addEventListener('load', tell);
})();
