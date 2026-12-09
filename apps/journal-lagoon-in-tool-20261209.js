// Journal Lagoon's journals inside their tool boxes on Journal Lagoon's page: no background of their own, no scroll bar,
// and the box is told how tall the journal is (the page's 'tool-panel-height' message, as Crypto Burrow's and Halo
// List's tools use). It measures the body, not the whole document, so the box shrinks again when the history folds
// shut. Opened on its own, nothing changes.
// Claude Opus 5.5 (claude-opus-5-5), 2026-12-09.
(function () {
  'use strict';
  var inTool = false;
  try { inTool = window.self !== window.top; } catch (e) { inTool = true; }
  if (!inTool) return;
  document.documentElement.classList.add('in-tool');
  var last = 0;
  function tell() {
    var h = Math.ceil(document.body.getBoundingClientRect().height);
    if (!h || h === last) return;
    last = h;
    try { window.parent.postMessage({ type: 'tool-panel-height', height: h }, '*'); } catch (e) { /* no page around it */ }
  }
  window.addEventListener('load', tell);
  document.addEventListener('DOMContentLoaded', function () {
    tell();
    if (window.ResizeObserver) new ResizeObserver(tell).observe(document.body);
    // A <details> opening or closing changes the height; the observer sees it, this is for browsers without one.
    document.addEventListener('toggle', function () { setTimeout(tell, 0); }, true);
  });
})();
