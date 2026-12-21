// The chat window's link to the pet chat helper on this PC (the-farm-v1.0-pet-chat-helper-v1.0, card 283), on every pet
// program page. The page script itself sends nothing; this is the one thing a page talks to, and only that helper.
// Where it listens and its code are in one fixed file in the farm's data folder, two folders above the farm, so only a
// page opened from this PC can read them (the way Rift Rabbit's Launch buttons reach its launcher). Anywhere else it
// does nothing and the chat says why. Claude Opus 5.5 (claude-opus-5-5), 2026-11-03.
// On Astra's own devices (2026-12-14, card #682): when The Farm's farm-remote-access-tool serves the page from the PC
// over her tailnet (https on the PC's own *.ts.net name), the chat talks to the tool on that same site, and the tool
// talks to the helper. The page there never gets the helper's address or code, and Push stays at the PC.
(function () {
  'use strict';
  // From apps/pet-programs/ in Documents\Astra's PetOS\astras-pet-os up to Documents.
  var HELPER = "../../../../Astra's PetOS Data/astras-pet-os/pet-chat/pet-chat-page-data.js";
  // The tool's own paths, on the site it serves.
  var REMOTE = '/farm-remote-access/';
  var onThisPC = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  var remote = !onThisPC && location.protocol === 'https:' && /\.ts\.net$/i.test(location.hostname);
  var helper = null;
  // Read the page data file again each time the chat opens: the helper picks a new port and code at every start.
  // Through the tool, its small script says only whether pet chat is on.
  function load(then) {
    if (!onThisPC && !remote) { helper = null; then(false); return; }
    var script = document.createElement('script');
    script.setAttribute('src', (remote ? REMOTE + 'pet-chat-remote-data.js' : HELPER) + '?t=' + Date.now());
    script.onload = function () {
      script.remove();
      var d = remote ? window.petChatRemote : window.petChatHelper;
      helper = remote
        ? (d && d.schema === 'astras-pet-os-pet-chat-remote-v1' && d.on === true ? { remote: true } : null)
        : (d && d.schema === 'astras-pet-os-pet-chat-v1' && d.on === true && typeof d.code === 'string' && /^http:\/\/127\.0\.0\.1:\d{1,5}\/$/.test(d.url) ? d : null);
      then(!!helper);
    };
    script.onerror = function () { script.remove(); helper = null; then(false); };
    document.head.appendChild(script);
  }
  // Text/plain keeps it a simple request: the helper checks the code and where the page was opened from. Through the
  // tool, the tool adds the code on the PC; push and quit are not sent from another device.
  function ask(path, body) {
    if (!helper) return Promise.reject(new Error('The pet chat helper is not running on this PC.'));
    if (remote && !/^(hello|ask|stop|new)$/.test(path)) return Promise.reject(new Error('Pushing stays at the PC.'));
    var sent = remote ? {} : { code: helper.code };
    for (var k in body || {}) if (k !== 'code') sent[k] = body[k];
    var to = remote ? REMOTE + 'pet-chat/' + path : helper.url + path;
    return fetch(to, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(sent), cache: 'no-store', credentials: 'same-origin' });
  }
  window.PetChatLink = { onThisPC: onThisPC, remote: remote, load: load, ask: ask };
})();
