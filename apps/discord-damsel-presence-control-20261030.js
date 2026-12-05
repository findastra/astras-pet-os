// By Astra. OpenAI Codex, 2026-10-30. Fixed local Damsel controls; never saves or clears maintenance reports.
(function () {
  'use strict';
  var box = document.getElementById('discord-damsel-presence-control');
  if (!box) return;
  var note = document.getElementById('presence-control-note');
  // Ableton Live Discord Presence joined as her third app (Claude Opus 5.5, 2026-11-03), the Anthropic and OpenAI IPO
  // countdowns as her fourth and fifth (Claude Opus 5.5, 2026-11-15).
  var keys = ['openai', 'anthropic', 'ableton', 'anthropic-ipo', 'openai-ipo'], data = null, statuses = {}, busy = {}, sequence = 0, connection = 0, timer;
  // Where the apps' controls and Damsel's presence controls listen stays on this PC, in the gitignored
  // apps/findastra-discord-presence-local-services-20261014.js; only loopback addresses are used
  // (docs/local-services-20261014.md; Claude Opus 5.5, 2026-11-03).
  var services = { openai: 'openai-discord-presence', anthropic: 'anthropic-discord-presence', ableton: 'ableton-live-discord-presence',
    'anthropic-ipo': 'anthropic-ipo-countdown', 'openai-ipo': 'openai-ipo-countdown' };
  var controls = {}, presence = null;
  function loopback(url) { return typeof url === 'string' && /^http:\/\/(?:127\.0\.0\.1|localhost):\d{2,5}\/$/.test(url) ? url : null; }
  var lights = document.querySelectorAll('button.onoff[data-presence-managed]');
  // Since discord-tower#12 (Astra's answer K3, 2026-12-03) her presence controls answer only pages served from
  // 127.0.0.1: a page opened from a file is refused, so double-clicking her desktop pet would not help it. Each app's
  // own Open controls link still works from a file. Claude Opus 5.5, 2026-12-03.
  var fromFile = location.protocol === 'file:';
  var refused = 'Discord Damsel’s presence controls answer only pages served from 127.0.0.1, never a page opened from a file. Open this page from 127.0.0.1 for Start and open and Stop sharing; each app’s Open controls link works from here.';
  function description(s) {
    if (!s) return fromFile ? 'Not connected: Discord Damsel’s presence controls answer only pages served from 127.0.0.1.' : 'Not connected to Discord Damsel. Double-click her desktop pet to reconnect.';
    if (s.blocked) return s.message || 'Another installation uses this control port. Nothing was changed.';
    if (!s.installed) return 'Not installed beside Discord Tower.';
    if (!s.running) return 'App stopped. Start and open to run it.';
    if (s.mode === 'off') return 'App running; sharing is off.';
    if (s.published && s.connected) return 'Card published to Discord. Discord chooses which activity appears on your profile.';
    if (s.eligible && s.coordinated) return 'Sharing enabled; waiting for this app’s next display turn.';
    if (s.connected) return 'App running and connected to Discord; no card published yet.';
    return 'App running; no card published. Automatic waits for activity. Open controls for details.';
  }
  function paint() {
    keys.forEach(function (key) {
      var s = statuses[key], card = box.querySelector('[data-presence-card="' + key + '"]');
      card.querySelector('[data-presence-status]').textContent = description(s);
      card.querySelector('[data-presence-start]').disabled = !data || !!busy[key] || !!(s && (s.blocked || !s.installed));
      card.querySelector('[data-presence-stop]').disabled = !data || !!busy[key] || !s || !s.running || s.mode === 'off' || !!s.blocked;
    });
    Array.prototype.forEach.call(lights, function (button) {
      var key = keys.find(function (candidate) { return button.dataset.item === 'program:' + services[candidate]; });
      var s = statuses[key], on = !!(s && s.mode !== 'off' && s.published && s.connected);
      button.classList.toggle('is-off', !on);
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
      button.setAttribute('aria-label', button.dataset.name + ': ' + (on ? 'publishing now' : 'not publishing'));
      button.title = description(s) + ' Click to use the presence controls.';
    });
  }
  function lost(message) {
    sequence++; connection++; data = null; statuses = {}; clearTimeout(timer);
    note.textContent = message || (fromFile ? refused : 'Discord Damsel is not answering. Double-click her desktop pet, then reload this page.');
    paint();
  }
  function ask(path, app) {
    var input = { code: data.code };
    if (app) input.app = app;
    return fetch(data.url + path, { method: 'POST', headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify(input), cache: 'no-store', signal: AbortSignal.timeout(25000) }).then(function (response) {
      return response.json().then(function (result) {
        if (!response.ok || !result.ok) throw new Error(result.error || 'The local control action failed.');
        return result;
      });
    });
  }
  function refresh() {
    if (!data || keys.some(function (key) { return busy[key]; })) return;
    var current = ++sequence;
    ask('/api/status').then(function (result) {
      if (current !== sequence) return;
      statuses = result.apps || {}; paint();
      clearTimeout(timer); timer = setTimeout(refresh, 3000);
    }, function () { if (current === sequence) lost(); });
  }
  function change(key, start) {
    if (!data || busy[key]) return;
    var generation = connection;
    busy[key] = true; sequence++; clearTimeout(timer); paint();
    // A tab created inside this click survives popup blockers while the local app starts.
    var tab = start ? window.open('about:blank', '_blank') : null;
    if (tab) tab.opener = null;
    ask(start ? '/api/start' : '/api/stop', key).then(function (result) {
      if (generation !== connection) { if (tab) tab.close(); return; }
      statuses[key] = result.status;
      note.textContent = start ? 'Started. The controls show the app’s current activity and Discord connection.' : 'Sharing switched off for this app.';
      if (tab && controls[key]) tab.location.replace(controls[key]);
      else if (tab) tab.close();
      else if (start) note.textContent += ' Use its Open controls link if your browser blocked the new tab.';
    }, function (error) {
      if (tab) tab.close();
      if (generation !== connection) return;
      note.textContent = error.message || 'The control action failed. Open its controls or try again.';
    }).finally(function () { busy[key] = false; paint(); refresh(); });
  }
  keys.forEach(function (key) {
    box.querySelector('[data-presence-start="' + key + '"]').addEventListener('click', function () { change(key, true); });
    box.querySelector('[data-presence-stop="' + key + '"]').addEventListener('click', function () { change(key, false); });
  });
  Array.prototype.forEach.call(lights, function (button) {
    button.addEventListener('click', function () {
      box.closest('details').open = true;
      box.scrollIntoView({ behavior: 'smooth', block: 'start' });
      note.textContent = 'Use Start and open or Stop sharing above. These lights show live publishing, and do not save an ON setting.';
    });
  });
  // A tool's Open it starts the real app (Astra, 2026-11-30: "these Open It should open the actual app, not the GitHub
  // repo"). A presence or IPO countdown pill does Start and open; until the controls answer, its link goes to the box
  // above, which says why. Claude Opus 5.5, 2026-11-30.
  var local = {};
  Array.prototype.forEach.call(document.querySelectorAll('a[data-presence-open]'), function (a) {
    a.addEventListener('click', function (e) {
      var key = a.dataset.presenceOpen;
      var section = box.closest('details');
      if (section) section.open = true;
      if (!data || keys.indexOf(key) < 0) return;
      e.preventDefault();
      // Already running: only its page opens. A start would restart it and set it to Automatic.
      var s = statuses[key];
      if (s && s.running && controls[key]) { window.open(controls[key], '_blank', 'noopener'); note.textContent = 'Opened its controls in a new tab.'; return; }
      change(key, true);
    });
  });
  // A local:<name> Open it: its control page from this PC's own list, if something answers there.
  Array.prototype.forEach.call(document.querySelectorAll('button[data-open-local]'), function (b) {
    var say = null;
    b.addEventListener('click', function () {
      if (!say) {
        say = document.createElement('p');
        say.className = 'small';
        say.setAttribute('aria-live', 'polite');
        b.parentNode.insertAdjacentElement('afterend', say);
      }
      var url = local[b.dataset.openLocal], name = b.dataset.name;
      if (!url) { say.textContent = name + ' has no address on this PC. Open this page on your PC, from Startup Star.'; return; }
      var tab = window.open('about:blank', '_blank');
      if (tab) tab.opener = null;
      say.textContent = 'Looking for ' + name + '…';
      fetch(url, { mode: 'no-cors', cache: 'no-store', signal: AbortSignal.timeout(3000) }).then(function () {
        if (tab) tab.location.replace(url); else window.open(url, '_blank', 'noopener');
        say.textContent = name + ' opened in a new tab.';
      }, function () {
        if (tab) tab.close();
        say.textContent = name + ' is not running. Start it with ' + (b.dataset.openLocal === 'cli-proxy-api-manager'
          ? 'tools\\cli-proxy-api\\cli-proxy-api-20261018.cmd in your discord-tower folder' : 'its own start file') + ', then press Open it again.';
      });
    });
  });
  paint();
  if (location.protocol !== 'file:' && !(location.protocol === 'http:' && location.hostname === '127.0.0.1')) {
    note.textContent = 'Open the installed Discord Damsel desktop pet for Start and open and the local control links.';
    return;
  }
  var missing = 'This PC has no address for Discord Damsel’s presence controls (apps/findastra-discord-presence-local-services-20261014.js). Nothing was changed.';
  var list = document.createElement('script');
  list.src = '../findastra-discord-presence-local-services-20261014.js?t=' + Date.now();
  list.onload = function () {
    var known = window.LOCAL_SERVICES || {};
    keys.forEach(function (key) {
      controls[key] = loopback(known[services[key]]);
      if (!controls[key]) return;
      var link = box.querySelector('[data-presence-controls="' + key + '"]');
      link.href = controls[key];
      link.removeAttribute('aria-disabled');
    });
    Array.prototype.forEach.call(document.querySelectorAll('button[data-open-local]'), function (b) {
      var url = loopback(known[b.dataset.openLocal]);
      if (url) local[b.dataset.openLocal] = url;
    });
    presence = loopback(known['discord-damsel-presence-control']);
    if (presence) connect(); else lost(missing);
  };
  list.onerror = function () { lost(missing); };
  document.head.appendChild(list);
  // The bootstrap must name the same presence controls address as this PC's list.
  function connect() {
    var bootstrap = document.createElement('script');
    bootstrap.src = "../../../../Astra's PetOS Data/discord-tower/presence-control-page-data-20261030.js?t=" + Date.now();
    bootstrap.onload = function () {
      var value = window.DiscordDamselPresenceData;
      if (!value || value.url + '/' !== presence || !/^[a-f0-9]{64}$/.test(value.code || '')) { lost(); return; }
      connection++; data = value;
      note.textContent = 'Connected to local presence controls. Your maintenance report is unchanged.';
      refresh();
    };
    bootstrap.onerror = function () { lost(); };
    document.head.appendChild(bootstrap);
  }
})();
