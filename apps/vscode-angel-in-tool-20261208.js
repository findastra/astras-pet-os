// Halo List's language learning tools inside their tool box on Halo List's page: no background of their own, no scroll
// bar, and the box is told how tall the page is so it fits exactly (the page's 'tool-panel-height' message, as Crypto
// Burrow's and Bass & Biscuits' tools use). Opened on its own, nothing changes.
// Claude Opus 5.5 (claude-opus-5-5), 2026-12-08.
(function () {
  'use strict';
  var inTool = false;
  try { inTool = window.self !== window.top; } catch (e) { inTool = true; }
  if (!inTool) return;
  document.documentElement.classList.add('in-tool');
  function tell() {
    var h = Math.ceil(document.documentElement.scrollHeight);
    try { window.parent.postMessage({ type: 'tool-panel-height', height: h }, '*'); } catch (e) { /* no page around it */ }
  }
  window.addEventListener('load', tell);
  document.addEventListener('DOMContentLoaded', function () {
    tell();
    if (window.ResizeObserver) new ResizeObserver(tell).observe(document.body);
  });
})();
