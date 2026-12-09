// A server that really switches: the ON/OFF light of a pet's one-at-a-time servers (Astra, 2026-12-06, Light Hive's
// two servers: "make sure these buttons turn it on/off, and you cant operate both at once, so if you turn one on and the
// other is on, the other automatically switches off"). Loaded only on a page with such a light (System Map
// `server_switch`); pet-program-page-20261018.js leaves these lights to this file.
//
// Only the server that served this page is asked, by relative address: GET /switch says which one it is, POST /switch
// {"to": ...} starts the other one's program (which switches this one off as it starts), POST /quit turns this one off.
// The answer names the other server's copy of this page; it must be a Light Hive page on 127.0.0.1 before the page
// goes there. A page opened from its file goes to the server's own copy of itself (below); a page on the website shows
// both off and only says so. Text goes in with textContent only, and nothing is saved.
// Claude Opus 5.5 (claude-opus-5-5), 2026-12-06.
// 2026-12-07: Light Hive has one server now, light-hive-with-openrgb-server ("openrgb"); the first one ("original",
// light-hive-server) was retired (Astra: "can you get rid of the old program without OpenRGB"). Its light is green
// while that server runs and turns it off; the switching code stays for any pet that has two servers again.
// Later 2026-12-07 (Codex's review of hub #622): "off" only once the server has stopped answering; after round 2, only
// after two misses in a row, with one more look 5 s later that turns the light back on if the server answers again.
(function () {
  'use strict';
  var lights = document.querySelectorAll('button.light.onoff[data-server-switch]');
  if (!lights.length) return;
  var served = /^https?:$/.test(location.protocol) && /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var SWITCH_PAGE = /^http:\/\/127\.0\.0\.1:\d{2,5}\/light-hive\/apps\/pet-programs\/[a-z0-9-]+\.html$/;
  var switchOn = null; // the one on: 'openrgb', '' for none answering this page, null while checking
  var tipTimer;

  // A page opened from its file (the desktop pet's double click opens RGBee's page so) can't ask the server: Light Hive
  // with OpenRGB 1.10.1 refuses the "null" Origin a file sends, since a sandboxed frame on any website sends it too. So
  // the page reads the address the server writes for pages on this PC (fresh for a minute) and goes to the server's own
  // copy of itself, keeping its ?query and #place, where this light and every tool box work. While the server is off it
  // looks again every 5 s. Claude Opus 5.5 (claude-opus-5-5), 2026-12-08.
  var ADDRESS_FILE = "../../../../Astra's PetOS Data/rgbee/light-hive-helper-data.js"; // from apps/pet-programs/ up to Documents
  // Fresh means the server wrote the address in the last minute, and not "in the future" (a clock set back since).
  function writtenLately(time) { var age = Date.now() - new Date(time).getTime(); return age >= 0 && age < 60000; }
  function goToServer() {
    var s = document.createElement('script');
    s.src = ADDRESS_FILE + '?t=' + Date.now();
    s.onload = function () {
      s.remove();
      var d = window.lightHiveHelper, name = location.pathname.split('/').pop();
      var page = d && d.schema === 'light-hive-helper-v1' && writtenLately(d.time) && typeof d.control === 'string'
        ? d.control + '/light-hive/apps/pet-programs/' + name : '';
      if (SWITCH_PAGE.test(page)) location.replace(page + location.search + location.hash);
      else setTimeout(goToServer, 5000);
    };
    s.onerror = function () { s.remove(); setTimeout(goToServer, 5000); };
    document.head.appendChild(s);
  }

  // The page's own bubble (pet-program-page-20261018.js makes it), placed under the light the same way.
  function sayAt(b, text) {
    var tip = document.querySelector('.light-bubble');
    if (!tip) { b.title = text; return; }
    tip.textContent = text;
    tip.hidden = false;
    var r = b.getBoundingClientRect(), width = document.documentElement.clientWidth;
    tip.style.left = (window.scrollX + Math.max(8, Math.min(r.left - 8, width - tip.offsetWidth - 8))) + 'px';
    tip.style.top = (window.scrollY + r.bottom + 8) + 'px';
    clearTimeout(tipTimer);
    tipTimer = setTimeout(function () { tip.hidden = true; }, 6000);
  }
  function sayLight(b, text) { sayAt(b, b.dataset.name + ': ' + text); }

  function paint() {
    Array.prototype.forEach.call(lights, function (b) {
      var on = !!switchOn && switchOn === b.dataset.serverSwitch;
      b.classList.toggle('is-off', !on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.setAttribute('aria-label', b.dataset.name + ': ' + (switchOn === null ? 'checking' : on ? 'on' : 'off'));
    });
  }
  function askSwitch() { return fetch('/switch', { cache: 'no-store', credentials: 'omit' }); }
  function check() {
    if (!served) { switchOn = ''; paint(); if (location.protocol === 'file:') goToServer(); return; }
    askSwitch()
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (a) { switchOn = a && a.ok === true && /^openrgb$/.test(a.server) ? a.server : ''; paint(); },
        function () { switchOn = ''; paint(); });
  }
  function post(path, body) {
    return fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : '', cache: 'no-store', credentials: 'omit' })
      .then(function (r) { return r.json().catch(function () { return null; }); });
  }
  // Waits for the other server to answer (it starts in a second or two), then opens its copy of this page.
  function follow(b, page, name) {
    var tries = 0;
    (function again() {
      fetch(page, { mode: 'no-cors', cache: 'no-store', credentials: 'omit' }).then(function () {
        sayAt(b, name + ' is on. Opening its page…');
        location.href = page;
      }, function () {
        if (++tries < 60) setTimeout(again, 500);
        else sayAt(b, name + ' did not answer within 30 s. Press its light again, or start it from Startup Star.');
      });
    })();
  }
  function press(b) {
    var want = b.dataset.serverSwitch, name = b.dataset.name;
    if (switchOn === null) { sayLight(b, 'still checking which server is on. Press again in a moment.'); return; }
    if (!switchOn) { sayLight(b, 'no Light Hive server served this page, so there is nothing here to switch. Open Light Hive from its Stream Deck key, or start it from Startup Star, then press again.'); return; }
    if (switchOn === want) {
      if (!window.confirm('Turn ' + name + ' off? Light Hive stops driving the lights, and this page loses its server until you start it again (Startup Star starts it at sign-in).')) return;
      sayAt(b, 'Turning ' + name + ' off…');
      // Off only once it has really stopped (2026-12-07, Codex's review of hub #622: "off" was said even when /quit
      // failed). The server answers /quit before it exits, so the page asks /switch every 250 ms: two misses in a row
      // are off (one miss can be a blip, round 2 of the review); still answering at the twelfth look (about 3 s) is
      // still on; a refusal ({"ok": false}) is still on at once. Five seconds after "off" it asks once more, and if the
      // server answers again (it was started again, or never stopped), the light goes back on and says so.
      var stillOn = function () { switchOn = want; paint(); sayAt(b, name + ' is still on: it did not stop. Press its light again, or quit it from Startup Star.'); };
      var lookAgainLater = function () {
        askSwitch()
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (a) {
            if (switchOn !== '' || !a || a.ok !== true || a.server !== want) return;
            switchOn = want; paint(); sayAt(b, name + ' is on again: it answered after it seemed to stop. To keep it off, quit it from Startup Star.');
          }, function () {});
      };
      var offOnceGone = function () {
        var looks = 0, misses = 0;
        (function look() {
          looks++;
          askSwitch().then(function () { misses = 0; if (looks < 12) setTimeout(look, 250); else stillOn(); },
            function () {
              if (++misses < 2) { setTimeout(look, 250); return; }
              switchOn = ''; paint(); sayAt(b, name + ' is off.');
              setTimeout(lookAgainLater, 5000);
            });
        })();
      };
      post('/quit').then(function (a) { if (a && a.ok === false) stillOn(); else offOnceGone(); }, offOnceGone);
      return;
    }
    sayAt(b, 'Turning ' + name + ' on; the other server switches off…');
    post('/switch', { to: want }).then(function (a) {
      if (!a || a.ok !== true) { sayAt(b, a && typeof a.said === 'string' ? a.said.slice(0, 300) : name + ' did not start.'); return; }
      if (typeof a.page === 'string' && SWITCH_PAGE.test(a.page)) follow(b, a.page, name);
      else sayAt(b, typeof a.said === 'string' ? a.said.slice(0, 300) : 'Switching.');
    }, function () { sayAt(b, 'The server did not answer. Wait a moment and press again.'); });
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button.light.onoff[data-server-switch]');
    if (!b) return;
    e.preventDefault();
    press(b);
  });
  paint();
  check();
})();
