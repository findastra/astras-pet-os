// A 3rd party program that answers at an address on this PC (System Map `opens: "local:<name>"`), on any pet program
// page but Discord Tower's, whose presence controls answer its own. First: ShadowBroker on White Hat Lab (Astra,
// 2026-12-22: "not working, I wanted to see it on the Pet Program too"). ShadowBroker's own page refuses to be shown
// inside another page, so this page shows whether it runs and opens it in a tab of its own.
//
// - Its ON/OFF light is green while the address answers. It looks once when the page opens and every 30 s after;
//   pressing the light looks again and says what it found. pet-program-page-20261018.js leaves these lights to this file.
// - Its Open it looks first: if the address answers, it opens there in a new tab; if not, it says so and how to start
//   it (the System Map node's `local_start`), and nothing opens.
//
// The address is never in the page: it comes from the page's gitignored list, `data-list` on this script's tag
// (apps/<repo>-local-services-20261014.js; docs/local-services-20261014.md), read only on a page opened from this PC
// (a file, 127.0.0.1 or localhost). Only `http://127.0.0.1:<port>/` or `http://localhost:<port>/` is used, so an edited
// list cannot send a button anywhere else. A look is a plain GET with no cookies and no referrer, and its answer is
// never read. Text goes in with textContent only; nothing is saved.
// Claude Opus 5.5 (claude-opus-5-5), 2026-12-22.
(function () {
  'use strict';
  var me = document.currentScript;
  var lights = document.querySelectorAll('button.light.onoff[data-local]');
  var opens = document.querySelectorAll('button[data-open-local]');
  if (!lights.length && !opens.length) return;
  var LIST = /^\.\.\/[a-z0-9-]+-local-services-20261014\.js$/;
  var listSrc = me && LIST.test(me.dataset.list || '') ? me.dataset.list : '';
  var here = location.protocol === 'file:' || (location.protocol === 'http:' && /^(127\.0\.0\.1|localhost)$/.test(location.hostname));
  var known = {}, answers = {}, listRead = false, timer;
  function loopback(url) { return typeof url === 'string' && /^http:\/\/(?:127\.0\.0\.1|localhost):\d{2,5}\/$/.test(url) ? url : null; }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }
  function names() {
    var out = [];
    each(lights, function (b) { if (out.indexOf(b.dataset.local) < 0) out.push(b.dataset.local); });
    each(opens, function (b) { if (out.indexOf(b.dataset.openLocal) < 0) out.push(b.dataset.openLocal); });
    return out;
  }
  function startHint(name) {
    var hint = '';
    each(opens, function (b) { if (!hint && b.dataset.openLocal === name && b.dataset.start) hint = b.dataset.start; });
    return hint;
  }

  // What each light shows, said on the light too.
  function paint() {
    each(lights, function (b) {
      var a = answers[b.dataset.local], on = a === true;
      b.classList.toggle('is-off', !on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.setAttribute('aria-label', b.dataset.name + ': ' + (on ? 'running' : a === false ? 'not running' : 'not checked'));
    });
  }
  function look(name) {
    var url = known[name];
    if (!url) return Promise.resolve(false);
    return fetch(url, { mode: 'no-cors', cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(3000) })
      .then(function () { return true; }, function () { return false; });
  }
  function lookAll() {
    clearTimeout(timer);
    var all = names();
    Promise.all(all.map(function (n) { return look(n).then(function (v) { answers[n] = v; }); })).then(function () {
      paint();
      timer = setTimeout(lookAll, 30000);
    });
  }

  // The bubble under a pressed light, like the page's own; a line under an Open it.
  var tip = document.createElement('div'), tipTimer;
  tip.className = 'light-bubble';
  tip.setAttribute('role', 'status');
  tip.hidden = true;
  document.body.appendChild(tip);
  function bubble(b, text) {
    tip.textContent = text;
    tip.hidden = false;
    var r = b.getBoundingClientRect(), width = document.documentElement.clientWidth;
    tip.style.left = (window.scrollX + Math.max(8, Math.min(r.left - 8, width - tip.offsetWidth - 8))) + 'px';
    tip.style.top = (window.scrollY + r.bottom + 8) + 'px';
    clearTimeout(tipTimer);
    tipTimer = setTimeout(function () { tip.hidden = true; }, 6000);
  }
  function line(b, text) {
    var say = b._say;
    if (!say) {
      say = b._say = document.createElement('p');
      say.className = 'small';
      say.setAttribute('aria-live', 'polite');
      b.parentNode.insertAdjacentElement('afterend', say);
    }
    say.textContent = text;
  }
  function why(name, label) {
    if (!here) return label + ' runs on your own PC: open this page there to use it.';
    if (!listRead) return 'Still reading this PC’s list of addresses. Press again in a moment.';
    if (!known[name]) return label + ' has no address on this PC yet: it goes in this page’s local services list (see docs/local-services-20261014.md).';
    var hint = startHint(name);
    return label + ' is not running.' + (hint ? ' ' + hint : '') + ' Then press again.';
  }

  each(lights, function (b) {
    b.title = b.title || 'ON/OFF: green while it answers on this PC.';
    b.addEventListener('click', function () {
      var name = b.dataset.local, label = b.dataset.name;
      if (!here || !listRead || !known[name]) { bubble(b, why(name, label)); return; }
      bubble(b, 'Looking for ' + label + '…');
      look(name).then(function (ok) {
        answers[name] = ok; paint();
        bubble(b, ok ? label + ' is running. Its Open it opens it in a tab of its own.' : why(name, label));
      });
    });
  });
  each(opens, function (b) {
    b.addEventListener('click', function (e) {
      e.preventDefault();
      var name = b.dataset.openLocal, label = b.dataset.name;
      if (!here || !listRead || !known[name]) { line(b, why(name, label)); return; }
      // A tab made inside the click survives popup blockers while the look runs.
      var tab = window.open('about:blank', '_blank');
      if (tab) tab.opener = null;
      line(b, 'Looking for ' + label + '…');
      look(name).then(function (ok) {
        answers[name] = ok; paint();
        if (!ok) { if (tab) tab.close(); line(b, why(name, label)); return; }
        if (tab) tab.location.replace(known[name]); else window.open(known[name], '_blank', 'noopener');
        line(b, label + ' opened in a tab of its own.');
      });
    });
  });

  paint();
  if (!here || !listSrc) { listRead = true; paint(); return; }
  var s = document.createElement('script');
  s.src = listSrc + '?t=' + Date.now();
  s.onload = s.onerror = function () {
    s.remove();
    var list = window.LOCAL_SERVICES || {};
    names().forEach(function (n) { var u = loopback(list[n]); if (u) known[n] = u; });
    listRead = true;
    lookAll();
  };
  document.head.appendChild(s);
})();
