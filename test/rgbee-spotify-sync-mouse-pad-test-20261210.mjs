// The spotify-sync page lets the mouse pad follow any part of the song (Astra, 2026-12-10: "why cant I set the mouse
// pad to any of the other Follows options?"), and each part's hit count is the one the lights use, so the bass line's
// isn't stuck at 0. Claude Opus 5.5 (claude-opus-5-5), 2026-12-10.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = readFileSync(new URL('../apps/rgbee-spotify-sync-20261127.html', import.meta.url), 'utf8');
const rows = page.slice(page.indexOf('function lightRows()'), page.indexOf('const BRIGHTS = '));
const at = page.indexOf("$('random').addEventListener");
const random = page.slice(at, page.indexOf('S = clean(over(set))', at));
const counts = page.slice(page.indexOf('const hs = live && live.hit_stages'), page.indexOf("document.documentElement.style.setProperty('--c'"));

test('the mouse pad gets the same Follows menu as every other light', () => {
  assert.ok(rows.includes('const part = select(parts()'), 'lightRows builds a Follows menu');
  assert.ok(!/if \(id === 'mousepad'\) \{[^}]*continue;/.test(rows), 'no way out for the mouse pad before its menu');
  assert.ok(!rows.includes("'fixed', 'Metronome'"), 'no fixed "Metronome" label in place of the menu');
  assert.ok(/if \(id === 'mousepad'\) \{\s*if \(metroEl\) body\.append\(metroEl\)/.test(rows), 'its metronome tick still shows under it');
});

test('nothing puts the mouse pad back on the metronome', () => {
  assert.ok(!page.includes("mousepad: 'tempo' } })"), 'no change() that sets the mouse pad back to tempo');
  assert.ok(!page.includes('padKept'));
  assert.ok(random.length > 0 && !random.includes("'mousepad' ? 'tempo'"), 'Random mix picks the mouse pad’s part too');
});

test('each part’s hit count comes from live.hits, the hits that lit the lights', () => {
  assert.ok(counts.includes('Array.isArray(live.hits)'), 'the counts read live.hits');
  assert.ok(counts.includes('Number(lit[i])'), 'part i takes hits[i], in the order kick, bass line, vocals, snare, hats');
});
