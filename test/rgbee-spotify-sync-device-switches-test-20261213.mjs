// The spotify-sync page's device section is called Devices and each device has an On/Off switch (Astra, 2026-12-13:
// "Change "Which device follows which part of the song" to "Devices" and give an obvious "On/Off" switch next to each
// one"). The switches go to Light Hive as light_on (Light Hive 1.12.0). Claude Opus 5.5 (claude-opus-5-5),
// 2026-12-13.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = readFileSync(new URL('../apps/rgbee-spotify-sync-20261127.html', import.meta.url), 'utf8');
const between = (from, to) => { const a = page.indexOf(from); assert.ok(a >= 0, 'found: ' + from); const b = page.indexOf(to, a); assert.ok(b > a, 'found after it: ' + to); return page.slice(a, b); };
const rows = between('function switchRows()', 'function drawSwitches()');
const draw = between('function drawSwitches()', 'function swatch(');
const clean = between('function clean(s)', 'const pick = ');
const reset = between("$('defaults').addEventListener", "$('random').addEventListener");

test('the section is called Devices', () => {
  assert.ok(page.includes('<h2 id="lightsTitle">Devices</h2>'));
  assert.ok(!page.includes('<h2 id="lightsTitle">Which device follows which part of the song</h2>'));
});

test('every device and the APC64 get a switch at the top of their box', () => {
  assert.ok(page.includes("const SWITCHED = [...OPTS.light, 'apc64', 'seiren'];") && rows.includes('for (const id of SWITCHED)'), 'the lights the server drives, then the APC64, then the Seiren mic');
  assert.ok(rows.includes("el('h4', null, 'Seiren mic')") && page.includes("(id === 'seiren' ? 'razer' : id)"), 'the Seiren mic: its own switch row in the Razer box (Light Hive 1.16.0)');
  assert.ok(rows.includes("querySelector('.toolhead')") && rows.includes('head.append(b)'), 'in the box head, beside the name');
  assert.ok(rows.includes("setAttribute('role', 'switch')"), 'a switch to screen readers');
  assert.ok(/lightRows\(\) \{[\s\S]*?\$\('devices'\)\.append\(apc\);[^\n]*\n\s*switchRows\(\);/.test(page), 'lightRows puts them back after it rebuilds the boxes');
});

test('a click flips that device in light_on and nothing else', () => {
  assert.ok(rows.includes('change({ light_on: { ...S.light_on, [id]: S.light_on[id] === false } })'));
  assert.ok(/const KNOWN = new Set\(\[[^\]]*'light_on'/.test(page), 'light_on is a setting the page knows');
});

test('every device starts on, and Off says what it does', () => {
  assert.ok(/light_on: \{ strip: true, mirror: true, squiggle: true, keyboard: true, razer: true, seiren: true, mousepad: true, apc64: true \}/.test(page));
  assert.ok(clean.includes("out.light_on[id] = typeof lo[id] === 'boolean' ? lo[id] : true"), 'anything but true or false is on');
  assert.ok(draw.includes("classList.toggle('off', !lit)") && draw.includes('OFF_SAID(id)'), 'an Off box is marked and says what Off does');
  assert.ok(draw.includes("textContent = lit ? 'ON' : 'OFF'"), 'the switch says ON or OFF');
});

test('the switches wait for a Light Hive that has light_on', () => {
  assert.ok(draw.includes("serverKeys.has('light_on')") && draw.includes('b.disabled = !ready'), 'an older Light Hive: shown, but they cannot be moved');
  assert.ok(draw.includes("$('switchWait').hidden = ready"), 'and a line says why');
});

test('Reset to default leaves the switches as she set them', () => {
  assert.ok(/const \{[^}]*\blight_on\b[^}]*\} = DEFAULTS;/.test(reset));
});
