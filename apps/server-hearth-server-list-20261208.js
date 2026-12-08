// Server Hearth's server-list-tool: every server on this computer. The farm's own servers (each pet's server and the
// helpers Startup Star starts), whether each is running, and every other program answering on a port; what is new this
// week and what went away. Inside its tool box on Server Hearth's pet program page, or on its own. It reads only the
// page data Server Salamander's server watch writes on this computer (window.serverHearthServerList, schema
// server-hearth-server-list-v1) and builds the page with textContent only.
// Astra, 2026-12-08: "I want to see all the servers that I run on my computer there, including the ones my pets make,
// and some kind of thing that automatically checks for servers." Issue #630.
// Claude Opus 5.5 (claude-opus-5-5), 2026-12-08.
(function () {
  'use strict';
  // The farm's own copy sits in Documents\Astra's PetOS\astras-pet-os; a branch worktree in Astra's PetOS Data\worktrees.
  var SOURCES = ["../../../Astra's PetOS Data/server-hearth/server-list-page-data-20261208.js", '../../../server-hearth/server-list-page-data-20261208.js'];
  var SCHEMA = 'server-hearth-server-list-v1';
  var REFRESH_MS = 60000;
  var box = document.querySelector('[data-list]');
  var checkedLine = document.querySelector('[data-checked]');
  var KEEP = 'server-hearth-server-list-view';
  var open = {};
  var filter = 'all';
  var last = null;
  try { var kept = JSON.parse(sessionStorage.getItem(KEEP) || 'null'); if (kept) { open = kept.open || {}; filter = kept.filter || 'all'; } } catch (e) { /* storage off */ }
  function keep() { try { sessionStorage.setItem(KEEP, JSON.stringify({ open: open, filter: filter })); } catch (e) { /* storage off */ } }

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
  function tag(kind, text) { return el('span', 'tag ' + kind, text); }
  function ago(iso) {
    var t = Date.parse(iso); if (!t) return 'unknown';
    var m = Math.round((Date.now() - t) / 60000);
    if (m < 1) return 'just now'; if (m < 60) return m + ' min ago';
    var h = Math.round(m / 60); if (h < 48) return h + ' h ago';
    return Math.round(h / 24) + ' days ago';
  }
  function when(iso) { var t = Date.parse(iso); return t ? new Date(t).toLocaleString() : 'unknown'; }
  function portWords(ports) { return (ports || []).map(function (p) { return p.port + (p.reach ? ' (' + p.reach + ')' : ''); }).join(', '); }

  var KINDS = { petos: 'Our own (PetOS)', preview: 'Chat preview', app: 'App', windows: 'Windows' };
  var FILTERS = [['all', 'Everything'], ['down', 'Should be running'], ['running', 'Running'], ['others', 'Other programs'], ['new', 'New this week']];

  function stateTag(f) {
    if (f.state === 'running') return tag('ok', 'Running');
    if (f.state === 'done') return tag('dim', 'Done');
    if (f.state === 'unknown') return tag('dim', 'Unknown');
    if (f.inside) return tag('you', 'Host is down');
    return f.at_sign_in === false ? tag('dim', 'Off until asked') : tag('you', 'Down');
  }
  function isDown(f) { return f.state === 'stopped' && f.at_sign_in !== false; }

  function farmDetail(f) {
    var d = el('div', 'detail');
    add(d, el('h3', null, 'What it is'),
      el('p', null, f.name + ' · ' + (f.pet ? 'looked after by ' + f.pet : 'part of the farm') + (f.kind ? ' · ' + f.kind : '')),
      el('p', null, f.words + '.'));
    if (f.pids && f.pids.length) d.appendChild(el('p', 'meta', 'Process ' + f.pids.join(', ') + (f.since ? ' · started ' + ago(f.since) : '')));
    d.appendChild(el('h3', null, 'Ports'));
    d.appendChild(f.ports && f.ports.length ? el('p', null, portWords(f.ports)) : el('p', 'empty', 'No port: it works on its own, nobody connects to it.'));
    if (f.seen) d.appendChild(el('p', 'meta', 'First seen ' + when(f.seen.first) + ' · last seen ' + ago(f.seen.last) + '.'));
    d.appendChild(el('h3', null, 'Starting and stopping'));
    var how = f.runs_once ? 'It runs once when you sign in and then finishes. Nothing to do.'
      : f.inside ? 'It has no program of its own: it starts and stops with its host.'
      : f.at_sign_in === false ? 'Startup Star does not start it at sign-in; its pet starts it when you ask.'
      : 'Startup Star starts it when you sign in. If it is down, right-click Startup Star → ' + (f.pet || 'its pet') + ' to start it again.';
    d.appendChild(el('p', 'how', how));
    return d;
  }

  function otherDetail(o) {
    var d = el('div', 'detail');
    add(d, el('h3', null, 'What it is'),
      el('p', null, o.label + (o.pet ? ' · looked after by ' + o.pet : '')),
      el('p', 'meta', 'Program: ' + o.program + ' (process ' + o.pid + ')' + (o.started ? ' · started ' + ago(o.started) : '')));
    if (o.command) { var c = el('p'); c.appendChild(el('code', null, o.command)); d.appendChild(c); }
    add(d, el('h3', null, 'Ports'), el('p', null, portWords(o.ports)));
    if (o.seen) d.appendChild(el('p', 'meta', 'First seen ' + when(o.seen.first) + ' · last seen ' + ago(o.seen.last) + '.'));
    d.appendChild(el('h3', null, 'Closing it'));
    d.appendChild(el('p', 'how', o.kind === 'windows' ? 'Part of Windows: leave it running.'
      : o.leftover ? 'White Hat Weasel thinks it is left over. To close it: right-click Startup Star → White Hat Weasel → Close ' + o.ports[0].port + '.'
      : 'Server Salamander stops nothing. Quit ' + o.label + ' itself if you don’t need it, or stop it with Kernel Koala’s process sweep.'));
    return d;
  }

  function row(key, num, title, small, tags, cls, detail) {
    var wrap = el('div', 'srv' + (cls ? ' ' + cls : ''));
    var b = el('button'); b.type = 'button'; b.setAttribute('aria-expanded', open[key] ? 'true' : 'false');
    var name = el('span', 'name', title); name.appendChild(el('small', null, small));
    var t = el('span'); tags.forEach(function (x) { t.appendChild(x); });
    add(b, el('span', 'num', num), name, t);
    b.addEventListener('click', function () { open[key] = !open[key]; keep(); draw(last); });
    wrap.appendChild(b);
    if (open[key]) wrap.appendChild(detail());
    return wrap;
  }

  function hostName(id) { var h = (last && last.farm || []).filter(function (x) { return x.id === id; })[0]; return h ? h.name : id; }
  function farmRow(f) {
    var tags = [stateTag(f)];
    if (f.runs_once) tags.unshift(tag('dim', 'Once'));
    return row('farm:' + f.id, f.ports && f.ports.length ? String(f.ports[0].port) : '—', f.name,
      (f.pet || 'The farm') + (f.inside ? ' · inside ' + hostName(f.inside) : ''), tags, isDown(f) ? 'down' : '', function () { return farmDetail(f); });
  }
  function otherRow(o) {
    var tags = [];
    if (o.leftover) tags.push(tag('you', 'Left over'));
    tags.push(tag(o.kind === 'windows' ? 'dim' : o.kind === 'petos' ? 'ok' : 'check', KINDS[o.kind] || 'App'));
    return row('other:' + o.pid, String(o.ports[0].port), o.label, o.program + (o.ports.length > 1 ? ' · ' + o.ports.length + ' ports' : ''), tags, '', function () { return otherDetail(o); });
  }

  function section(title, sub) { var s = el('section', 'box'); add(s, el('h2', null, title), sub ? el('p', 'meta', sub) : null); return s; }
  function list(items, make, empty) {
    var rows = el('div', 'rows');
    items.forEach(function (x) { rows.appendChild(make(x)); });
    if (!rows.children.length) rows.appendChild(el('p', 'empty', empty));
    return rows;
  }

  function draw(d) {
    last = d;
    box.textContent = '';
    if (!d || d.schema !== SCHEMA) {
      var s = section('Server list');
      s.appendChild(el('p', null, 'The server list is private: it shows only on Astra’s computer, where Server Salamander’s server watch writes it every 10 minutes. It is never on GitHub.'));
      box.appendChild(s); if (checkedLine) checkedLine.textContent = ''; tell(); return;
    }
    var stale = Date.now() - Date.parse(d.checked) > 3 * d.every_minutes * 60000;
    if (checkedLine) checkedLine.textContent = 'Last look ' + ago(d.checked) + ', every ' + d.every_minutes + ' minutes' + (d.device ? ', on ' + d.device : '') + '.';
    var c = d.counts || {};
    var farm = d.farm || [], others = d.others || [];
    var newKeys = {}; (d['new'] || []).forEach(function (n) { newKeys[n.key] = true; });

    var top = section(c.down ? 'Server Salamander says: ' + c.down + ' server' + (c.down === 1 ? ' is' : 's are') + ' down' : 'Server Salamander says: everything that should run is running');
    add(top,
      el('p', null, c.running + ' of ' + c.farm + ' farm servers running · ' + c.others + ' other program' + (c.others === 1 ? '' : 's') + ' answering on a port, plus ' + c.windows + ' of Windows’ own · ' + c['new'] + ' new and ' + c.gone + ' gone this week.'),
      stale ? el('p', 'how', 'This list is old: the server watch has not looked for ' + ago(d.checked).replace(' ago', '') + '. Right-click Startup Star → Server Salamander to start it.') : null,
      d.ports && !d.ports.ok ? el('p', 'meta', 'Ports not known: ' + d.ports.why + '. Ports come from White Hat Weasel’s port watch.') : null);
    if (c.down) top.classList.add('ask');
    box.appendChild(top);

    var chips = el('div', 'chips');
    var n = { all: farm.length + others.length, down: farm.filter(isDown).length, running: farm.filter(function (f) { return f.state === 'running'; }).length, others: others.length, 'new': (d['new'] || []).length };
    FILTERS.forEach(function (f) {
      var b = el('button', null, f[1] + ' (' + n[f[0]] + ')'); b.type = 'button'; b.setAttribute('aria-pressed', filter === f[0] ? 'true' : 'false');
      b.addEventListener('click', function () { filter = f[0]; keep(); draw(last); });
      chips.appendChild(b);
    });

    top.appendChild(chips);

    var showFarm = farm.filter(function (f) {
      if (filter === 'others') return false;
      if (filter === 'down') return isDown(f);
      if (filter === 'running') return f.state === 'running';
      if (filter === 'new') return newKeys['farm:' + f.id];
      return true;
    });
    var showOthers = others.filter(function (o) {
      if (filter === 'down' || filter === 'running') return false;
      if (filter === 'new') return newKeys['other:' + o.program.toLowerCase() + '|' + o.label];
      return true;
    });

    var fs = section('The farm’s servers', 'Each pet’s server and the helpers Startup Star starts. Click one to read what it is and how to start it.');
    fs.appendChild(list(showFarm, farmRow, 'None in this group right now.'));
    box.appendChild(fs);

    var os = section('Every other server on this computer', d.ports && d.ports.ok ? 'Programs answering on a port, from White Hat Weasel’s look ' + ago(d.ports.checked) + '.' : 'Not known until White Hat Weasel’s port watch writes its list.');
    os.appendChild(list(showOthers, otherRow, d.ports && d.ports.ok ? 'None in this group right now.' : 'Not known yet.'));
    box.appendChild(os);

    if ((d.gone || []).length) {
      var gs = section('Gone this week', 'Seen before, not running now.');
      var ul = el('ul');
      d.gone.forEach(function (g) { ul.appendChild(el('li', null, g.label + ' · last seen ' + ago(g.last))); });
      gs.appendChild(ul);
      box.appendChild(gs);
    }
    box.appendChild(el('p', 'meta', d.how || ''));
    tell();
  }

  function load(i) {
    i = i || 0;
    if (i >= SOURCES.length) { if (!last) draw(null); return; }
    var s = document.createElement('script');
    s.src = SOURCES[i] + '?t=' + Date.now();
    s.onload = function () { s.remove(); if (window.serverHearthServerList && window.serverHearthServerList.schema === SCHEMA) draw(window.serverHearthServerList); else load(i + 1); };
    s.onerror = function () { s.remove(); load(i + 1); };
    document.head.appendChild(s);
  }
  load();
  setInterval(function () { load(); }, REFRESH_MS);
  window.addEventListener('load', tell);
})();
