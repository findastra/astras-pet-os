// By Astra. OpenAI Codex (GPT-6), 2026-10-20.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readSpawnerSources,spawnerFiles} from '../scripts/pet-program-pages-20261018.mjs';
test('Damsel archive remains a native program with a compact launcher and no private data', () => {
  const sources=readSpawnerSources('.');
  const node=sources.extra.nodes.find(n=>n.id==='dm-archive-review');
  assert.equal(node.type,'own-program'); assert.equal(node.of,'program-13');
  assert.equal(node.state,'planned');
  const html=spawnerFiles(sources)['apps/pet-programs/discord-tower-20261018.html'];
  // A tool box in L1 since 2026-11-02 (Astra: "No special panels"), not a panel above the levels.
  assert.match(html,/<div class="toolbox pet-box dm-archive">/);
  assert.ok(html.indexOf('<div class="toolbox pet-box dm-archive">') > html.indexOf('discord-damsel-L1-control-panel'));
  assert.match(html,/adoption pending/);
  const box=(page)=>page.slice(page.indexOf('<div class="toolbox pet-box dm-archive">'),page.indexOf('</fieldset>',page.indexOf('<div class="toolbox pet-box dm-archive">')));
  const launcher=box(html);
  assert.doesNotMatch(launcher,/type="file"/);
  // Planned, so no button: the viewer's page is not in discord-tower on any branch, and the click test found the
  // button a dead end (2026-12-08, #629). Claude Opus 5.5 (claude-opus-5-5).
  assert.ok(!launcher.includes('id="dm-archive-open"'),'no button to a page that does not exist');
  assert.match(launcher,/Not built yet: the viewer is planned/);
  // Once the map says the viewer is built, the button comes back with the node's link.
  const built=readSpawnerSources('.');
  const ready=built.extra.nodes.find(n=>n.id==='dm-archive-review');
  ready.state='now';
  const after=box(spawnerFiles(built)['apps/pet-programs/discord-tower-20261018.html']);
  assert.ok(after.includes(`id="dm-archive-open" href="${ready.url}"`));
  assert.match(after,/Source prepared/);
});
test('public launcher keeps a source link; file pages open the sibling pet without requests', () => {
  const js=readFileSync('apps/discord-damsel-archive-launcher-20261020.js','utf8');
  for(const protocol of ['https:','http:','file:']){
    const link={href:'source',textContent:'Get the local viewer'},note={textContent:'source note'};
    new Function('document','location',js)({getElementById:id=>id==='dm-archive-open'?link:note},{protocol});
    if(protocol==='file:'){
      assert.equal(link.href,'../../../discord-tower/discord-damsel-archive-review-20261020.html');
      assert.match(note.textContent,/does not check/);
    }else assert.equal(link.href,'source');
  }
  assert.doesNotMatch(js,/\bfetch\s*\(|XMLHttpRequest|localStorage/);
});
