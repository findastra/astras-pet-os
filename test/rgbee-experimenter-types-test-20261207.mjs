// The rgb-experimenter page draws every kind it offers in its previews, and its spiral rainbow turns the way
// light-hive-with-openrgb-server 1.10.0 draws it (Experiment.At). Claude Opus 5.5 (claude-opus-5-5), 2026-12-07.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const page = readFileSync(new URL('../apps/rgbee-rgb-experimenter-20261130.html', import.meta.url), 'utf8');
const types = vm.runInNewContext(page.match(/const TYPES = (\[[\s\S]*?\]\]);/)[1]);
const drawing = page.slice(page.indexOf('const hex = '), page.indexOf('const css = '));
const atSource = drawing.slice(drawing.indexOf('function at('));
const box = {};
vm.runInNewContext(`${drawing}\nthis.at = at; this.hue = hue;`, box);
const round = (c) => Array.from(c, (v) => Math.round(v)); // a plain array here, not one from the page's sandbox

test('every kind the page offers has its own drawing in the previews', () => {
  for (const [v] of types) if (v !== 'static') assert.ok(atSource.includes(`case '${v}':`), `${v} has no case in at()`);
});

test('the spiral rainbow is offered and turns around the middle, one turn per period', () => {
  assert.ok(types.some(([v]) => v === 'spiral-rainbow'), 'spiral-rainbow is in the kind menu');
  const p = { type: 'spiral-rainbow', colors: ['#00ff00'], period: 4 };
  assert.deepEqual(round(box.at(p, 0, 1, 0.5)), [255, 0, 0], 'right of the middle at the start: red, whatever the colors');
  assert.deepEqual(round(box.at(p, 0, 0, 0.5)), [0, 255, 255], 'the opposite side: half a turn on');
  assert.deepEqual(round(box.at(p, 4, 1, 0.5)), [255, 0, 0], 'one period later: back where it started');
  assert.deepEqual(round(box.at(p, 1, 1, 0.5)), round(box.hue(-0.25)), 'a quarter period: a quarter turn on');
});

// Worked by hand from the server's formula, not with the page's own hue(): the turn is
// atan2((y - 0.5) * 0.4, x - 0.5) / 2π minus the time in periods, wrapped to 0..1, then the rainbow at that turn
// (sixths: red, yellow, green, cyan, blue, magenta). Points a quarter of a turn apart catch a flipped or stretched spiral.
test('the spiral turns the right way off the middle row, and wraps below it', () => {
  const p = { type: 'spiral-rainbow', colors: ['#00ff00'], period: 4 };
  assert.deepEqual(round(box.at(p, 0, 0.7, 1)), [255, 191, 0], '(0.7, 1): atan2(0.2, 0.2) = 1/8 turn');
  assert.deepEqual(round(box.at(p, 0, 0.3, 1)), [0, 255, 64], '(0.3, 1): atan2(0.2, -0.2) = 3/8 turn');
  assert.deepEqual(round(box.at(p, 0, 0.3, 0)), [0, 64, 255], '(0.3, 0): atan2(-0.2, -0.2) = -3/8, wraps to 5/8');
  assert.deepEqual(round(box.at(p, 0, 0.7, 0)), [255, 0, 191], '(0.7, 0): atan2(-0.2, 0.2) = -1/8, wraps to 7/8');
  assert.deepEqual(round(box.at(p, 1, 0.7, 1)), [255, 0, 191], 'a quarter period later at (0.7, 1): 1/8 - 1/4 wraps to 7/8');
});
