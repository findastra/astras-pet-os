// voice-check-tool's listening engine (Audio Rescue, Astra 2026-12-01): made-up voices with one known fault each
// must turn the matching check to not ok, and a clean one must pass. No microphone and no sound files: the "voice" is a
// buzzy tone with vowel-like peaks, spoken in syllables with pauses, over a quiet room hiss.
// Claude Opus 5.5 (claude-opus-5-5), 2026-12-01.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const ctx = { Math, Float32Array, Float64Array, Uint32Array, Number, Object, Array, String, Set, Infinity, NaN };
ctx.globalThis = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(`${root}apps/voicemeeter-bug-voice-check-tool-20261201.js`, 'utf8'), ctx);
const VC = ctx.VoiceCheck;
const SR = 48000;

let seed = 7;
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const db = (d) => Math.pow(10, d / 20);

// 3 s of room, then 12 s of "talking": 0.25 s syllables, a short gap after each, a longer pause every fourth.
function voice({ hum = 0, gain = 1, clipAt = 0, gate = false, clicks = 0, roomDb = -72 } = {}) {
  const n = 15 * SR, x = new Float32Array(n);
  let t = 3 * SR, k = 0;
  while (t < n - SR / 2) {
    const len = Math.round(0.25 * SR), f0 = 190 + 25 * Math.sin(k);
    for (let i = 0; i < len; i++) {
      const env = Math.sin(Math.PI * i / len), ph = 2 * Math.PI * f0 * i / SR;
      let v = 0;
      for (let h = 1; h <= 40; h++) {
        const f = f0 * h; if (f > 9000) break;
        // vowel-ish peaks near 500 Hz and 1.5 kHz on a spectrum that falls with frequency
        const shape = 1 / (1 + Math.pow(f / 700, 1.2)) + 0.5 * Math.exp(-Math.pow((f - 1500) / 400, 2)) + 0.6 * Math.exp(-Math.pow((f - 500) / 200, 2));
        v += shape * Math.sin(h * ph) / Math.sqrt(h);
      }
      x[t + i] = v * env * 0.06 * gain;
    }
    t += len + Math.round((k % 4 === 3 ? 0.45 : 0.08) * SR); k++;
  }
  for (let i = 0; i < n; i++) {
    x[i] += (rnd() * 2 - 1) * db(roomDb) * Math.sqrt(3);
    if (hum) x[i] += hum * (Math.sin(2 * Math.PI * 60 * i / SR) + 0.5 * Math.sin(2 * Math.PI * 120 * i / SR));
    if (clipAt) x[i] = Math.max(-clipAt, Math.min(clipAt, x[i])) / clipAt * 0.99999;
  }
  if (clicks) for (let c = 0; c < clicks; c++) { const i = 3 * SR + Math.floor(rnd() * 11 * SR); x[i] += 0.3; }
  if (gate) { const w = SR / 100; for (let i = 0; i < n; i += w) { let s = 0; for (let j = i; j < i + w; j++) s += x[j] * x[j]; if (Math.sqrt(s / w) < db(-45)) x.fill(0, i, i + w); } }
  return x;
}

function listen(x) {
  const a = VC.createAnalyzer(SR); a.setCalibrating(true);
  for (let i = 0; i < x.length; i += 2048) { if (i >= 3 * SR && i - 2048 < 3 * SR) a.setCalibrating(false); a.push(x.subarray(i, i + 2048)); }
  return a.results();
}

test('sixteen checks, each with a name and a group', () => {
  assert.equal(VC.CHECKS.length, 16);
  assert.equal(new Set(VC.CHECKS.map((c) => c.id)).size, 16);
  for (const c of VC.CHECKS) assert.ok(c.name && c.group, c.id);
});

test('before anyone talks, every check waits instead of guessing', () => {
  const a = VC.createAnalyzer(SR);
  const r = a.results();
  for (const c of VC.CHECKS) assert.equal(r.checks[c.id].status, 'wait', c.id);
});

test('a clean voice in a quiet room passes the level, noise and glitch checks', () => {
  const { checks: c, metrics: m } = listen(voice());
  for (const id of ['level', 'clipping', 'noise', 'snr', 'hiss', 'rumble', 'hum', 'crackle', 'choppy']) assert.equal(c[id].status, 'ok', `${id}: ${c[id].value} ${c[id].say}`);
  assert.ok(m.speechDb > -30 && m.speechDb < -15, `speaking level ${m.speechDb}`);
  assert.ok(m.noise < -68, `room ${m.noise}`);
});

test('too quiet and too loud', () => {
  assert.equal(listen(voice({ gain: 0.05 })).checks.level.status, 'bad');
  const hot = listen(voice({ gain: 6, clipAt: 0.5 })).checks;
  assert.equal(hot.clipping.status, 'bad');
  assert.equal(hot.level.status, 'bad');
});

test('a 60 Hz mains hum is heard in the quiet', () => {
  const r = listen(voice({ hum: db(-55) }));
  assert.equal(r.checks.hum.status, 'bad');
  assert.equal(r.metrics.hum.f % 60, 0);
  assert.notEqual(r.checks.rumble.status, 'bad', 'the hum is not reported twice');
});

test('a noisy room fails the room and voice-above-noise checks', () => {
  const c = listen(voice({ roomDb: -44 })).checks;
  assert.equal(c.noise.status, 'bad');
  assert.notEqual(c.snr.status, 'ok');
});

test('clicks in the sound and a gate that chops words', () => {
  assert.equal(listen(voice({ clicks: 30 })).checks.crackle.status, 'bad');
  const g = listen(voice({ gate: true }));
  assert.ok(g.metrics.gated, 'gaps fall to digital silence');
  assert.notEqual(g.checks.choppy.status, 'ok');
});

test('the page never keeps sound: the engine holds only the last 15 seconds of numbers', () => {
  const src = fs.readFileSync(`${root}apps/voicemeeter-bug-voice-check-tool-20261201.html`, 'utf8');
  assert.doesNotMatch(src, /MediaRecorder|fetch\(|XMLHttpRequest|sendBeacon|WebSocket/);
  assert.match(src, /echoCancellation: false, noiseSuppression: false, autoGainControl: false/);
});
