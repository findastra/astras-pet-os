// voice-check-tool's listening engine (Audio Rescue · Voicemeeter Bug). Astra, 2026-12-01: "all the standard things
// that you would check for a voice engineering ... need to be like checkoffs in a toolkit on voice meter bug. And like,
// I want to click test and then get a response, okay or not okay, like as I'm talking."
//
// It reads the microphone's samples in this page only, works out numbers from them, and keeps nothing: no sound is
// recorded, saved or sent (the Bug's rule since 2026-11-08: "listen and keep nothing"). The page feeds it samples with
// push(); results() says, for each check, ok / warn / bad / wait, with the number it measured.
//
// The numbers come from voice and broadcast practice: speaking level and clipping in dBFS, the room's noise floor and
// the voice-to-noise gap, mains hum at 50/60 Hz and its harmonics, the long-term speech spectrum compared band by band
// with the standard speech spectrum (ANSI S3.5-1997, normal effort), how fast the sound dies away after words (room
// echo), and glitches (single-sample clicks, holes in the sound, a noise gate cutting words). The limits are first
// settings, written once in LIMITS below so they can be tuned on Astra's own voice.
//
// Claude Opus 5.5 (claude-opus-5-5), 2026-12-01.
(function (root) {
  'use strict';

  const FFT_N = 2048;          // about 43 ms at 48 kHz
  const HOP = 1024;            // a new frame every ~21 ms
  const BLOCK_S = 0.005;       // the loudness line for echo and glitches: one point every 5 ms
  const KEEP_S = 15;           // checks look at the last 15 seconds
  const DB_FLOOR = -120;

  // One-third-octave bands, 25 Hz to 16 kHz, the way a voice analyser draws a spectrum.
  const THIRDS = [25, 31.5, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000,
    2500, 3150, 4000, 5000, 6300, 8000, 10000, 12500, 16000];
  // The regions the checks read, by band centre (Hz), named for what a voice engineer calls too much there (iZotope's
  // vocal EQ map: boomy/muddy 100–400 Hz, boxy 400–800, nasal 800 Hz–1.5 kHz, harsh 1.5–5 kHz, sibilance 5–8 kHz).
  const REGIONS = { rumble: [25, 63], boom: [80, 160], low: [80, 315], mud: [200, 400], box: [500, 800], nasal: [1000, 1600],
    harsh: [2000, 4000], sibilance: [5000, 8000], treble: [2000, 8000], air: [10000, 16000], hiss: [5000, 16000],
    core: [250, 4000], sFrame: [5000, 10000] };
  const IN = Object.fromEntries(Object.entries(REGIONS).map(([k, [lo, hi]]) => [k, THIRDS.map((f, i) => (f >= lo && f <= hi ? i : -1)).filter((i) => i >= 0)]));

  // The standard speech spectrum (ANSI S3.5-1997, Table 3, normal vocal effort: spectrum level in dB per Hz at the
  // one-third-octave centres 160 Hz to 8 kHz), stretched below 160 Hz and above 8 kHz where the standard stops.
  const SPEECH = [[20, -6], [40, 6], [63, 18], [80, 24], [100, 27.5], [125, 30.5], [160, 32.41], [200, 34.48],
    [250, 34.75], [315, 33.98], [400, 34.59], [500, 34.27], [630, 32.06], [800, 28.3], [1000, 25.01], [1250, 23],
    [1600, 20.15], [2000, 17.32], [2500, 13.18], [3150, 11.55], [4000, 9.33], [5000, 5.31], [6300, 2.59],
    [8000, 1.13], [10000, -1], [12500, -4], [16000, -9], [20000, -16]];

  // Every limit in one place (first settings, 2026-12-01; tune them here).
  const LIMITS = {
    speechAbove: 10,            // a frame is talking when it is this many dB over the room
    quietWithin: 4,             // and quiet when it is within this many dB of the room
    level: { okLow: -28, okHigh: -15, badLow: -36, badHigh: -10 },  // average speaking level, dBFS (RMS); aim −24 to −18
    peak: { warn: -3, bad: -0.5 },                                   // loudest sample, dBFS
    noise: { ok: -60, bad: -50 },                                    // the room between words, dBFS
    snr: { ok: 35, bad: 25 },                                        // voice above the room, dB
    hiss: { ok: -72, bad: -62 },                                     // 5–16 kHz between words, dBFS
    rumble: { ok: -66, bad: -56 },                                   // 20–80 Hz between words, dBFS
    hum: { ratioWarn: 8, ratioBad: 14, levelWarn: -82, levelBad: -72 },
    clicksPerMin: { warn: 6, bad: 16 },
    cutsPerMin: { warn: 2, bad: 8 },
    echo: { ok: 0.5, bad: 0.9 },                                     // ring time after a word, seconds to fall 60 dB (RT60)
    boom: { warn: 4.5, bad: 7.5 },                                   // dB against the standard speech spectrum, 80–315 Hz
    thin: { boomWarn: -10, boomBad: -16, lowWarn: -8, lowBad: -12 }, // too little at 80–160 Hz, or at 80–315 Hz
    middle: { warn: 5, bad: 7.5 },
    dull: { warn: -6, bad: -11 }, crisp: { warn: 6, bad: 10 },
    narrowband: -30,                                                 // 5–8 kHz this far under the standard = phone sound
    sibilance: { warn: -2, bad: 2 },                                 // loudest "s" band frame against the average voice, dB
    popsPerMin: { warn: 3, bad: 8 },
    steady: { warn: 6, bad: 9 },                                     // spread of the loudness, dB
  };

  const dbOf = (p) => (p > 1e-12 ? 10 * Math.log10(p) : DB_FLOOR);
  const clampDb = (d) => (d < DB_FLOOR ? DB_FLOOR : d);
  const sortNum = (a) => a.slice().sort((x, y) => x - y);
  const pct = (sorted, q) => (sorted.length ? sorted[Math.min(sorted.length - 1, Math.max(0, Math.round(q * (sorted.length - 1))))] : NaN);
  const powMeanDb = (dbs) => { if (!dbs.length) return NaN; let s = 0; for (const d of dbs) s += Math.pow(10, d / 10); return dbOf(s / dbs.length); };

  function makeFFT(n) {
    const levels = Math.log2(n) | 0;
    const rev = new Uint32Array(n);
    for (let i = 0; i < n; i++) { let r = 0; for (let b = 0; b < levels; b++) r |= ((i >> b) & 1) << (levels - 1 - b); rev[i] = r; }
    const cos = new Float64Array(n / 2), sin = new Float64Array(n / 2);
    for (let i = 0; i < n / 2; i++) { cos[i] = Math.cos(2 * Math.PI * i / n); sin[i] = Math.sin(2 * Math.PI * i / n); }
    return function fft(re, im) {
      for (let i = 0; i < n; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
      for (let size = 2; size <= n; size <<= 1) {
        const half = size >> 1, step = n / size;
        for (let i = 0; i < n; i += size) {
          for (let j = 0, k = 0; j < half; j++, k += step) {
            const a = i + j, b2 = a + half;
            const tr = re[b2] * cos[k] + im[b2] * sin[k];
            const ti = -re[b2] * sin[k] + im[b2] * cos[k];
            re[b2] = re[a] - tr; im[b2] = im[a] - ti; re[a] += tr; im[a] += ti;
          }
        }
      }
    };
  }

  // Power of a sine at frequency f in x (Goertzel; x already windowed, wsum = the window's sum), as its peak level in dBFS.
  function toneDb(x, f, sr, wsum) {
    const n = x.length, w = 2 * Math.PI * f / sr, c = 2 * Math.cos(w);
    let s1 = 0, s2 = 0;
    for (let i = 0; i < n; i++) { const s0 = x[i] + c * s1 - s2; s2 = s1; s1 = s0; }
    const re = s1 - s2 * Math.cos(w), im = s2 * Math.sin(w);
    const amp = 2 * Math.sqrt(re * re + im * im) / wsum;
    return amp > 1e-9 ? 20 * Math.log10(amp) : DB_FLOOR;
  }

  // The standard speech spectrum's power in each one-third-octave band, in dB (only differences between bands matter):
  // spectrum level at the centre plus the band's width (a third of an octave is 23% of its centre frequency).
  function speechThirdsDb() {
    const at = (f) => {
      if (f <= SPEECH[0][0]) return SPEECH[0][1];
      for (let i = 1; i < SPEECH.length; i++) {
        const [f1, l1] = SPEECH[i - 1], [f2, l2] = SPEECH[i];
        if (f <= f2) return l1 + (l2 - l1) * Math.log(f / f1) / Math.log(f2 / f1);
      }
      return SPEECH[SPEECH.length - 1][1];
    };
    return THIRDS.map((fc) => at(fc) + 10 * Math.log10(0.2316 * fc));
  }
  const SPEECH_THIRDS = speechThirdsDb();
  // A region's power from its bands (dB in, dB out).
  const sumDb = (dbs, idx) => { let p = 0; for (const i of idx) p += Math.pow(10, dbs[i] / 10); return dbOf(p); };

  function createAnalyzer(sampleRate) {
    const sr = sampleRate;
    const fft = makeFFT(FFT_N);
    const hann = new Float64Array(FFT_N); let hannPow = 0;
    for (let i = 0; i < FFT_N; i++) { hann[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (FFT_N - 1)); hannPow += hann[i] * hann[i]; }
    const binHz = sr / FFT_N;
    // Each third's FFT bins; a band narrower than one bin (below ~125 Hz) takes its nearest bin, scaled to its width.
    const thirdBins = THIRDS.map((fc) => {
      const lo = fc * Math.pow(2, -1 / 6), hi = fc * Math.pow(2, 1 / 6);
      const a = Math.max(1, Math.ceil(lo / binHz)), z = Math.min(FFT_N / 2 - 1, Math.floor(hi / binHz));
      if (z >= a) return [a, z, 1];
      const k = Math.min(FFT_N / 2 - 1, Math.max(1, Math.round(fc / binHz)));
      return [k, k, (hi - lo) / binHz];
    });
    const lfBins = [Math.max(1, Math.round(20 / binHz)), Math.max(1, Math.round(150 / binHz) - 1)];
    const re = new Float64Array(FFT_N), im = new Float64Array(FFT_N);
    const frame = new Float32Array(FFT_N);
    const maxFrames = Math.ceil(KEEP_S * sr / HOP);
    const blockLen = Math.max(16, Math.round(sr * BLOCK_S));
    const maxBlocks = Math.ceil(KEEP_S / BLOCK_S);
    const humLen = Math.round(sr * 0.5);
    const humRing = new Float32Array(humLen);
    const humWin = new Float32Array(humLen); let humWsum = 0;
    for (let i = 0; i < humLen; i++) { humWin[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (humLen - 1)); humWsum += humWin[i]; }

    let s;   // all running state, so reset() is one line
    function reset() {
      s = {
        fill: 0, sinceFrame: 0, t: 0, calibrating: false, calDb: null, calDbs: [],
        frames: [],            // { t, db, peak, bands[8] (dB), lf, cal }
        blocks: [],            // { t, db, crest, d2max, digital }
        bSum: 0, bN: 0, bD2Sum: 0, bD2Max: 0, bZeros: 0, bPeak: 0, prev1: 0, prev2: 0,
        clipRun: 0, clips: [],
        humPos: 0, humFilled: 0, humAt: -1, hum: null,
      };
    }
    reset();

    function setCalibrating(on) {
      if (s.calibrating && !on && s.calDbs.length) {
        const sorted = sortNum(s.calDbs);
        s.calDb = powMeanDb(sorted.slice(0, Math.max(1, Math.round(sorted.length * 0.9))));   // a cough in the quiet does not count
      }
      if (on) s.calDbs = [];
      s.calibrating = !!on;
    }

    function endFrame() {
      let sum = 0, peak = 0;
      for (let i = 0; i < FFT_N; i++) { const v = frame[i]; re[i] = v * hann[i]; im[i] = 0; const a = v < 0 ? -v : v; if (a > peak) peak = a; }
      // Loudness over the middle hop, so frames do not count the same samples twice.
      for (let i = (FFT_N - HOP) >> 1; i < (FFT_N + HOP) >> 1; i++) sum += frame[i] * frame[i];
      const db = clampDb(dbOf(sum / HOP));
      fft(re, im);
      const norm = 2 / (hannPow * FFT_N);   // band powers in the same units as the mean square
      const bands = new Float32Array(THIRDS.length);
      for (let b = 0; b < THIRDS.length; b++) {
        let p = 0; const [a, z, w] = thirdBins[b];
        for (let k = a; k <= z; k++) p += re[k] * re[k] + im[k] * im[k];
        bands[b] = clampDb(dbOf(p * w * norm));
      }
      let lf = 0; for (let k = lfBins[0]; k <= lfBins[1]; k++) lf += re[k] * re[k] + im[k] * im[k];
      const f = { t: s.t, db, peak, bands, lf: clampDb(dbOf(lf * norm)), cal: s.calibrating };
      s.frames.push(f); if (s.frames.length > maxFrames) s.frames.shift();
      if (s.calibrating) s.calDbs.push(db);
    }

    function endBlock() {
      const ms = s.bSum / s.bN, rms2 = s.bD2Sum / s.bN;
      const db = clampDb(dbOf(ms));
      const crest = rms2 > 0 ? s.bD2Max / Math.sqrt(rms2) : 0;
      // A glitch is a jump that stands out from the sound around it (crest) and is big next to it (a tiny join in
      // otherwise smooth sound is not heard); clipped blocks are left to the clipping check.
      const click = crest > 12 && s.bD2Max > 0.004 && s.bD2Max > Math.sqrt(ms) && s.bPeak < 0.999;
      s.blocks.push({ t: s.t, db, click, digital: s.bZeros >= s.bN - 1 || db < -100 });
      if (s.blocks.length > maxBlocks) s.blocks.shift();
      s.bSum = 0; s.bN = 0; s.bD2Sum = 0; s.bD2Max = 0; s.bZeros = 0; s.bPeak = 0;
    }

    function push(x) {
      for (let i = 0; i < x.length; i++) {
        const v = x[i];
        frame[s.fill++] = v;
        if (s.fill === FFT_N) { endFrame(); frame.copyWithin(0, HOP); s.fill = FFT_N - HOP; }
        const a = v < 0 ? -v : v;
        if (a >= 0.999) { s.clipRun++; if (s.clipRun === 3) s.clips.push(s.t); } else s.clipRun = 0;
        const d2 = v - 2 * s.prev1 + s.prev2; s.prev2 = s.prev1; s.prev1 = v;
        const d2a = d2 < 0 ? -d2 : d2;
        s.bSum += v * v; s.bD2Sum += d2 * d2; if (d2a > s.bD2Max) s.bD2Max = d2a; if (v === 0) s.bZeros++; if (a > s.bPeak) s.bPeak = a;
        if (++s.bN === blockLen) endBlock();
        humRing[s.humPos] = v; s.humPos = (s.humPos + 1) % humLen; if (s.humFilled < humLen) s.humFilled++;
        s.t += 1 / sr;
      }
      while (s.clips.length && s.clips[0] < s.t - KEEP_S) s.clips.shift();
      maybeHum();
    }

    function noiseDb() {
      const dbs = s.frames.map((f) => f.db);
      if (!dbs.length) return NaN;
      const p10 = pct(sortNum(dbs), 0.1);
      if (s.calDb != null) return Math.min(s.calDb, p10);
      return dbs.length * HOP / sr >= 2 ? p10 : NaN;
    }

    // Hum: listened for only in the quiet, over the last half second when all of it was quiet.
    function maybeHum() {
      if (s.humFilled < humLen || s.t - s.humAt < 0.5) return;
      const need = Math.ceil(humLen / HOP) + 1;
      if (s.frames.length < need) return;
      const noise = noiseDb(); if (!Number.isFinite(noise)) return;
      const recent = s.frames.slice(-need);
      if (!recent.every((f) => f.cal || f.db < noise + LIMITS.quietWithin)) return;
      if (recent.every((f) => f.db <= DB_FLOOR + 1)) return;   // digital silence: nothing to hear
      s.humAt = s.t;
      const x = new Float32Array(humLen);
      for (let i = 0; i < humLen; i++) x[i] = humRing[(s.humPos + i) % humLen] * humWin[i];
      let best = null;
      for (const f0 of [50, 60]) {
        for (let h = 1; h <= 4; h++) {
          const f = f0 * h;
          const lvl = toneDb(x, f, sr, humWsum);
          const around = sortNum([-11, -8, -5, 5, 8, 11].map((d) => toneDb(x, f + d, sr, humWsum)));
          const ratio = lvl - (around[2] + around[3]) / 2;
          if (!best || ratio > best.ratio) best = { f, ratio, level: lvl };
        }
      }
      s.hum = { ...best, t: s.t };
    }

    function results() {
      const frames = s.frames, noise = noiseDb();
      const haveNoise = Number.isFinite(noise);
      const speech = haveNoise ? frames.filter((f) => !f.cal && f.db > noise + LIMITS.speechAbove && f.db > -62) : [];
      const quiet = haveNoise ? frames.filter((f) => f.cal || f.db < noise + LIMITS.quietWithin) : [];
      const speechS = speech.length * HOP / sr, quietS = quiet.length * HOP / sr;
      const speechDb = powMeanDb(speech.map((f) => f.db));
      const m = { speechSeconds: speechS, quietSeconds: quietS, noise, speechDb };

      // Long-term spectrum of the voice against the standard speech spectrum, band by band. A region's number is its
      // bands' average difference, lined up on the median difference of the 250 Hz–4 kHz bands outside that region
      // (so the region being judged cannot move its own yardstick, and a loud band cannot hide a quiet one).
      const ltas = (list) => THIRDS.map((_, b) => powMeanDb(list.map((f) => f.bands[b])));
      if (speechS >= 2) {
        const v = ltas(speech);
        const d0 = v.map((d, b) => d - SPEECH_THIRDS[b]);
        // A middle region (muddy, boxy, nasal) is a resonance: its loudest two neighbouring bands count, and the bands
        // right next to it stay out of the yardstick because a resonance spills into them.
        const PEAKY = ['mud', 'box', 'nasal'];
        const dev = (region) => {
          const mine = IN[region], lo = mine[0] - 1, hi = mine[mine.length - 1] + 1;
          const rest = IN.core.filter((b) => b < lo || b > hi);
          let val = mine.reduce((a, b) => a + d0[b], 0) / mine.length;
          if (PEAKY.includes(region)) { val = -Infinity; for (let k = 0; k + 1 < mine.length; k++) val = Math.max(val, (d0[mine[k]] + d0[mine[k + 1]]) / 2); }
          return val - pct(sortNum(rest.map((b) => d0[b])), 0.5);
        };
        m.voiceThirds = v; m.thirdsDev = d0;
        m.tone = Object.fromEntries(['boom', 'low', 'mud', 'box', 'nasal', 'harsh', 'sibilance', 'treble', 'air'].map((r) => [r, dev(r)]));
      }
      if (quietS >= 1) {
        const q = ltas(quiet);
        m.room = { hiss: sumDb(q, IN.hiss), rumble: sumDb(q, IN.rumble), sibilance: sumDb(q, IN.sibilance) };
        if (m.voiceThirds) m.highsAboveRoom = sumDb(m.voiceThirds, IN.sibilance) - m.room.sibilance;
      }

      // Clipping and peaks over the last 15 s.
      m.peakDb = frames.length ? 20 * Math.log10(Math.max(1e-9, ...frames.map((f) => f.peak))) : NaN;
      m.clips = s.clips.length;

      // Steady loudness: 0.4 s windows that are mostly talking.
      if (speechS >= 4) {
        const per = Math.max(4, Math.round(0.4 * sr / HOP)), levels = [];
        const talking = new Set(speech);
        for (let i = 0; i + per <= frames.length; i += Math.max(2, per >> 1)) {
          const w = frames.slice(i, i + per).filter((f) => talking.has(f));
          if (w.length >= per * 0.7) levels.push(pct(sortNum(w.map((f) => f.db)), 0.8));   // the syllables, not the room's tail
        }
        if (levels.length >= 6) { const mean = levels.reduce((a, b) => a + b, 0) / levels.length; m.steady = Math.sqrt(levels.reduce((a, b) => a + (b - mean) * (b - mean), 0) / levels.length); }
      }

      // Plosive pops: a sudden burst under 150 Hz as loud as the voice.
      if (speechS >= 3) {
        let pops = 0, skip = 0;
        for (let i = 12; i < frames.length; i++) {
          if (skip > 0) { skip--; continue; }
          const f = frames[i]; if (f.cal) continue;
          const before = sortNum(frames.slice(i - 12, i).map((g) => g.lf));
          if (f.lf > speechDb - 8 && f.lf - pct(before, 0.5) > 14 && f.lf > f.db - 4) { pops++; skip = 5; }
        }
        m.pops = pops;
      }

      // Loud "s" sounds: the loudest frames in 5–10 kHz against the average voice.
      if (speechS >= 3) m.sibilance = pct(sortNum(speech.map((f) => sumDb(f.bands, IN.sFrame))), 0.97) - speechDb;

      // The 5 ms loudness line: echo, clicks, holes and gate cuts.
      const blocks = s.blocks, bs = blocks.length * BLOCK_S;
      m.blockSeconds = bs;
      if (bs >= 2) {
        let clicks = 0, cuts = 0, holes = 0, digitalQuiet = 0, quietBlocks = 0;
        for (let i = 1; i < blocks.length; i++) {
          const b = blocks[i], p = blocks[i - 1];
          if (b.click && !b.digital && !p.digital && !p.click) clicks++;
          if (b.digital) {
            let j = i; while (j < blocks.length && blocks[j].digital) j++;
            const run = j - i;
            // Sound that drops straight to digital silence and stays there (150 ms or more) is a gate closing on it;
            // a short hole with sound on both sides is a dropout.
            if (!p.digital && p.db > -65 && (run >= 30 || j === blocks.length)) cuts++;
            if (haveNoise && j < blocks.length && run < 30 && p.db > speechDb - 15 && blocks[j].db > speechDb - 15) holes++;
            i = j - 1;
          }
        }
        if (haveNoise) for (const b of blocks) { if (b.db < noise + LIMITS.quietWithin || b.digital) { quietBlocks++; if (b.digital) digitalQuiet++; } }
        const minutes = bs / 60;
        m.clicksPerMin = clicks / minutes; m.cutsPerMin = cuts / minutes; m.holes = holes;
        m.gated = quietBlocks > 40 && digitalQuiet / quietBlocks > 0.5;
      }
      if (speechS >= 3 && haveNoise) m.echo = echoTail(blocks, speechDb, noise);
      m.hum = s.hum && s.t - s.hum.t < KEEP_S ? s.hum : null;
      return { metrics: m, checks: judge(m) };
    }

    // How long the sound takes to die away after a word: from each loud peak that falls away without a new word
    // starting, the time from 5 dB down to as far down as the room allows, stretched to 60 dB. The quicker decays are
    // the room's own (a word can also fade slowly by itself), so the result is the 30th percentile.
    function echoTail(blocks, speechDb, noise) {
      const n = blocks.length; if (n < 60) return null;
      const env = new Float64Array(n);
      for (let i = 0; i < n; i++) {
        let p = 0, c = 0; for (let k = Math.max(0, i - 1); k <= Math.min(n - 1, i + 1); k++) { p += Math.pow(10, blocks[k].db / 10); c++; }
        env[i] = dbOf(p / c);
      }
      const tails = []; let last = -1e9;
      for (let i = 10; i < n - 8; i++) {
        const pk = env[i];
        if (pk < speechDb - 6 || i - last < 20) continue;
        let isPeak = true; for (let k = i - 10; k <= i + 4; k++) if (env[k] > pk) { isPeak = false; break; }
        if (!isPeak) continue;
        const drop = Math.min(25, pk - noise - 5);
        if (drop < 12) continue;
        let t5 = -1, tD = -1, low = pk, lowAt = -1, fell = drop;
        for (let k = i + 1; k < Math.min(n, i + 160); k++) {
          if (env[k] > low + 3) break;           // a new sound started: the decay ends here
          if (env[k] < low) { low = env[k]; lowAt = k; }
          if (t5 < 0 && env[k] <= pk - 5) t5 = k;
          if (env[k] <= pk - drop) { tD = k; break; }
        }
        // In a ringing room the next word often starts before the sound has fallen all the way: a fall of 15 dB or
        // more still gives the slope.
        if (tD < 0 && pk - low >= 15 && lowAt > t5) { tD = lowAt; fell = pk - low; }
        if (t5 < 0 || tD < 0 || tD <= t5) continue;
        last = i;
        const seconds = (tD - t5) * BLOCK_S;
        tails.push(seconds * 60 / (fell - 5));   // stretched to 60 dB, the way rooms are measured (RT60; T20 × 3)
      }
      if (tails.length < 4) return { seconds: null, count: tails.length };
      return { seconds: pct(sortNum(tails), 0.3), count: tails.length };
    }

    return { push, results, reset, setCalibrating, get sampleRate() { return sr; }, get seconds() { return s.t; } };
  }

  // ---- The checks: each one ok / warn / bad / wait, with what it measured and what to do. ----
  const f1 = (x) => (Number.isFinite(x) ? x.toFixed(1) : '–');
  const f0 = (x) => (Number.isFinite(x) ? String(Math.round(x)) : '–');
  const sign = (x) => (x > 0 ? '+' : '') + f1(x);
  function grade(value, okIf, badIf) { return okIf(value) ? 'ok' : badIf(value) ? 'bad' : 'warn'; }

  const CHECKS = [
    { id: 'level', name: 'Loud enough', group: 'Level' },
    { id: 'clipping', name: 'No clipping', group: 'Level' },
    { id: 'steady', name: 'Steady volume', group: 'Level' },
    { id: 'noise', name: 'Quiet room', group: 'Noise' },
    { id: 'snr', name: 'Voice above the noise', group: 'Noise' },
    { id: 'hiss', name: 'No hiss or static', group: 'Noise' },
    { id: 'rumble', name: 'No low rumble', group: 'Noise' },
    { id: 'hum', name: 'No electrical hum', group: 'Noise' },
    { id: 'crackle', name: 'No crackles or dropouts', group: 'Glitches' },
    { id: 'choppy', name: 'Not choppy (gate)', group: 'Glitches' },
    { id: 'echo', name: 'Not echoey', group: 'Room' },
    { id: 'bass', name: 'Bass: not boomy, not thin', group: 'Tone' },
    { id: 'middle', name: 'Middle: not muddy, boxy or nasal', group: 'Tone' },
    { id: 'treble', name: 'Detail: not muffled, not too sharp', group: 'Tone' },
    { id: 'sibilance', name: 'Soft "s" sounds', group: 'Tone' },
    { id: 'pops', name: 'No mic pops (p, b)', group: 'Tone' },
  ];

  function judge(m) {
    const L = LIMITS, out = {};
    const put = (id, status, value, say, fix) => { out[id] = { status, value, say, fix: status === 'ok' || status === 'wait' ? '' : fix }; };
    const wait = (id, say) => put(id, 'wait', '', say, '');
    const talk = m.speechSeconds >= 2, room = Number.isFinite(m.noise);

    if (!talk) wait('level', 'Talk for a couple of seconds.');
    else {
      const v = m.speechDb, st = v >= L.level.okLow && v <= L.level.okHigh ? 'ok' : v < L.level.badLow || v > L.level.badHigh ? 'bad' : 'warn';
      put('level', st, f0(v) + ' dBFS', st === 'ok' ? 'A good speaking level (aim about −24 to −18).' : v < L.level.okLow ? 'Too quiet.' : 'Too loud.',
        v < L.level.okLow ? 'Turn the mic gain up (Windows: Sound settings › Razer Seiren V3 Chroma › Input volume, or Razer Synapse), or move a little closer.' : 'Turn the mic gain down a little, or move back a few centimetres.');
    }
    if (!m.speechSeconds) wait('clipping', 'Talk normally, then loudly once.');
    else {
      const st = m.clips > 0 || m.peakDb > L.peak.bad ? 'bad' : m.peakDb > L.peak.warn ? 'warn' : 'ok';
      put('clipping', st, m.clips ? m.clips + ' clipped' : 'peak ' + f1(m.peakDb) + ' dBFS', st === 'ok' ? 'Loudest moments stay under the top.' : st === 'bad' ? 'The loudest moments hit the top and crunch.' : 'Very close to the top.',
        'Lower the mic gain until a loud laugh peaks around −6 dBFS.');
    }
    if (m.steady == null) wait('steady', 'Keep talking (a few sentences).');
    else put('steady', grade(m.steady, (v) => v <= L.steady.warn, (v) => v > L.steady.bad), '± ' + f1(m.steady) + ' dB', m.steady <= L.steady.warn ? 'Your loudness stays even.' : 'Your loudness jumps around.',
      'Keep the same distance and angle while you talk; Voicemeeter’s Comp knob on your mic’s strip evens it out.');

    if (!room) { wait('noise', 'Stay quiet for a moment.'); wait('snr', 'Stay quiet, then talk.'); }
    else {
      const gatedNote = m.gated ? ' (after a gate)' : '';
      put('noise', grade(m.noise, (v) => v <= L.noise.ok, (v) => v > L.noise.bad), f0(m.noise) + ' dBFS' + gatedNote, m.noise <= L.noise.ok ? 'The room between your words is quiet.' : 'Background noise comes through between your words.',
        'Turn off or move away from fans and the PC’s exhaust; lower the gain and move closer so your voice wins.');
      if (!talk) wait('snr', 'Now talk.');
      else { const snr = m.speechDb - m.noise; put('snr', grade(snr, (v) => v >= L.snr.ok, (v) => v < L.snr.bad), f0(snr) + ' dB', snr >= L.snr.ok ? 'Your voice is well above the room.' : 'Your voice is not far enough above the room noise.', 'Get closer to the mic (about a hand’s width) and lower the gain, so the voice rises and the room drops.'); }
    }
    if (!m.room) { wait('hiss', 'Stay quiet for a moment.'); wait('rumble', 'Stay quiet for a moment.'); }
    else {
      const h = m.room.hiss;
      put('hiss', grade(h, (v) => v <= L.hiss.ok, (v) => v > L.hiss.bad), f0(h) + ' dBFS', h <= L.hiss.ok ? 'No hiss in the quiet.' : 'A hiss or static sits under everything.',
        'Hiss usually means the gain is high and the voice far: move closer and lower the gain. Static that crackles: try another USB port (not a hub).');
      const r = m.room.rumble;
      // A 50 or 60 Hz hum sits in the rumble band too: then the hum check says it, not this one twice.
      const humLow = m.hum && m.hum.f <= 63 && m.hum.ratio > L.hum.ratioWarn && m.hum.level > L.hum.levelWarn;
      const rst = grade(r, (v) => v <= L.rumble.ok, (v) => v > L.rumble.bad);
      put('rumble', humLow && rst === 'bad' ? 'warn' : rst, f0(r) + ' dBFS', rst === 'ok' ? 'No low rumble.' : humLow ? 'Low and steady: mostly the hum (see No electrical hum).' : 'A low rumble (desk bumps, fans, traffic).',
        humLow ? 'Fix the hum first; a low cut around 80 Hz takes the rest.' : 'Use the Seiren’s shock mount or a boom arm so desk bumps and typing do not reach it; a low cut around 80 Hz removes the rest.');
    }
    if (!m.hum) wait('hum', 'Stay quiet for half a second.');
    else {
      const hm = m.hum, st = hm.ratio > L.hum.ratioBad && hm.level > L.hum.levelBad ? 'bad' : hm.ratio > L.hum.ratioWarn && hm.level > L.hum.levelWarn ? 'warn' : 'ok';
      put('hum', st, st === 'ok' ? 'none' : f0(hm.f) + ' Hz', st === 'ok' ? 'No mains buzz.' : 'An electrical buzz at ' + f0(hm.f) + ' Hz.',
        'Unplug chargers and lights near the mic and its cable; try a different USB port or a powered hub; keep the cable away from power bricks.');
    }

    if (m.clicksPerMin == null) wait('crackle', 'Talk for a few seconds.');
    else {
      const bad = m.holes > 1 || m.clicksPerMin > L.clicksPerMin.bad, warn = m.holes > 0 || m.clicksPerMin > L.clicksPerMin.warn;
      put('crackle', bad ? 'bad' : warn ? 'warn' : 'ok', f0(m.clicksPerMin) + '/min' + (m.holes ? ', ' + m.holes + ' gaps' : ''), bad || warn ? 'Clicks or tiny gaps in the sound (it can sound robotic).' : 'No clicks or gaps.',
        'Usually USB or buffer trouble: plug the mic straight into the PC, not a hub, and close heavy programs; if it stays, Audio Rescue’s Fix audio now.');
    }
    if (m.cutsPerMin == null) wait('choppy', 'Talk for a few seconds.');
    else {
      const st = m.cutsPerMin > L.cutsPerMin.bad ? 'bad' : m.cutsPerMin > L.cutsPerMin.warn || m.gated ? 'warn' : 'ok';
      put('choppy', st, m.gated ? 'gate on' + (m.cutsPerMin >= 1 ? ', ' + f0(m.cutsPerMin) + ' cuts/min' : '') : 'no gate', st === 'ok' ? 'Nothing cuts your words off.' : 'A noise gate or noise suppression mutes the gaps and can chop the ends of words.',
        'Ease off the noise gate or noise suppression (Razer Synapse, Voicemeeter’s Gate knob, AMD noise suppression or the app’s own): fix the noise at the source instead.');
    }
    if (!m.echo) wait('echo', 'Keep talking, with short pauses.');
    else if (m.echo.seconds == null) wait('echo', 'Pause briefly between sentences (' + m.echo.count + ' of 4 heard).');
    else put('echo', grade(m.echo.seconds, (v) => v <= L.echo.ok, (v) => v > L.echo.bad), f1(m.echo.seconds) + ' s', m.echo.seconds <= L.echo.ok ? 'Dry: the room does not ring after your words.' : 'Your words ring on in the room (echo).',
      'A condenser hears the whole room: get closer and lower the gain, put soft things behind you and to the sides (curtains, a blanket, a couch), and aim the mic away from bare walls.');

    if (!m.tone) { wait('bass', 'Talk for a couple of seconds.'); wait('middle', 'Talk for a couple of seconds.'); wait('treble', 'Talk for a couple of seconds.'); }
    else {
      const d = m.tone, boom = d.boom, low = d.low, T = L.thin;
      const up = Math.max(boom, low);   // a deep voice fills 80–160 Hz, a higher one 160–315 Hz: either can boom
      const bst = up > L.boom.bad || boom < T.boomBad || low < T.lowBad ? 'bad' : up > L.boom.warn || boom < T.boomWarn || low < T.lowWarn ? 'warn' : 'ok';
      put('bass', bst, sign(up > L.boom.warn || bst === 'ok' ? up : Math.min(boom, low)) + ' dB', bst === 'ok' ? 'Balanced low end.' : up > L.boom.warn ? 'Boomy: too much low end (often from being very close).' : 'Thin: not enough body.',
        up > L.boom.warn ? 'Back off a little (two fingers to a hand’s width), or turn on a low cut around 100 Hz.' : 'Move a little closer (5–15 cm) with the mic aimed at your mouth; check no “bass reduction” or phone-call effect is on.');
      const mids = [['muddy', d.mud], ['boxy', d.box], ['nasal', d.nasal]].sort((a, z) => z[1] - a[1]);
      const [word, top] = mids[0];
      const mst = top > L.middle.bad ? 'bad' : top > L.middle.warn ? 'warn' : 'ok';
      put('middle', mst, mst === 'ok' ? 'balanced' : word + ' ' + sign(top) + ' dB', mst === 'ok' ? 'Clear middle.' : 'Sounds ' + word + (word === 'muddy' ? ' (200–400 Hz builds up)' : word === 'boxy' ? ' (500–800 Hz, like a small room)' : ' (1–1.6 kHz, honky)') + '.',
        word === 'muddy' ? 'Back off a little, or cut 250–400 Hz a few dB.' : word === 'boxy' ? 'Room reflections: soft things near you, mic away from the desk and walls; or cut around 600–700 Hz.' : 'Talk into the mic, not past it; or cut around 1–1.5 kHz a few dB.');
      const treble = d.treble, harsh = d.harsh;
      const narrow = d.sibilance < L.narrowband || (m.highsAboveRoom != null && m.highsAboveRoom < 6);
      const sharp = Math.max(treble, harsh);
      const tst = narrow || treble < L.dull.bad || sharp > L.crisp.bad ? 'bad' : treble < L.dull.warn || sharp > L.crisp.warn ? 'warn' : 'ok';
      put('treble', tst, sign(Math.abs(sharp) > Math.abs(treble) ? sharp : treble) + ' dB', narrow ? 'Muffled like a phone call: the highs are missing.' : tst === 'ok' ? 'Clear and detailed.' : treble < L.dull.warn ? 'Muffled: not detailed enough.' : 'Too sharp: over-detailed or harsh.',
        narrow ? 'Check this is your good mic and not a 16 kHz built-in one (speaker bars and headsets often are); in “Listen to” and in your apps, pick the Seiren itself, and avoid “headset” or hands-free modes.' : treble < L.dull.warn ? 'Aim the mic straight at your mouth from 5–15 cm (Razer shows it tilted up toward you) and remove anything covering it; Razer Synapse’s AI noise suppression and noise gate also dull the voice, so try them off.' : 'Angle the mic slightly off your mouth (aim at your chin), or lower the treble a little.');
    }
    if (m.sibilance == null) wait('sibilance', 'Say: “She sells seashells.”');
    else put('sibilance', grade(m.sibilance, (v) => v <= L.sibilance.warn, (v) => v > L.sibilance.bad), sign(m.sibilance) + ' dB', m.sibilance <= L.sibilance.warn ? 'Your s sounds are smooth.' : 'S sounds are sharp and hissy.',
      'Aim the mic a little to the side of your mouth; a de-esser or a small cut at 6–8 kHz helps.');
    if (m.pops == null) wait('pops', 'Say: “Peter Piper picked peppers.”');
    else {
      const perMin = m.pops / Math.max(0.5, m.speechSeconds / 60);
      put('pops', grade(perMin, (v) => v <= L.popsPerMin.warn, (v) => v > L.popsPerMin.bad), m.pops + ' pops', perMin <= L.popsPerMin.warn ? 'No thumps on p and b.' : 'P and b sounds thump into the mic.',
        'Use a pop filter or foam windscreen, or talk slightly across the mic instead of straight at it.');
    }
    return out;
  }

  root.VoiceCheck = { createAnalyzer, CHECKS, LIMITS, THIRDS, REGIONS, judge, SPEECH_THIRDS };
})(typeof window !== 'undefined' ? window : globalThis);
