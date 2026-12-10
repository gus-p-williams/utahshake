// Reference test (science review 2026-12-04): the apps' band-pass filter
// (docs/app/js/data/filters.js, filteredData) against scipy. tests/fixtures/bandpass-scipy.json
// holds the gain and phase of scipy.signal.butter(4, [lo, hi], 'band') run forward in time
// (causal), at each band's corners, one octave outside them and in the middle, for sample rates
// 20, 40, 100 and 200 per second. Here the app's own filteredData filters long sine waves, and
// each one must come out with that gain and phase once the filter has settled.
//
// To regenerate the fixture (needs numpy and scipy), from the repository root:
//   python tools/reference/bandpass_fixture.py
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// The seisplotjs bundle registers a web component when loaded; give node a stub.
globalThis.HTMLElement ??= class {};
globalThis.customElements ??= { define() {}, get() {} };
const { filteredData } = await import('../docs/app/js/data/filters.js');

const fixture = JSON.parse(fs.readFileSync(new URL('./fixtures/bandpass-scipy.json', import.meta.url), 'utf8'));

/** Least-squares fit y ≈ a·sin(wt) + b·cos(wt) + c over samples [i0, i1): gain and phase. */
function fitSine(y, sampleRate, freq, i0, i1) {
  const w = (2 * Math.PI * freq) / sampleRate;
  // normal equations for the basis (sin, cos, 1)
  const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  const v = [0, 0, 0];
  for (let i = i0; i < i1; i++) {
    const f = [Math.sin(w * i), Math.cos(w * i), 1];
    for (let r = 0; r < 3; r++) {
      v[r] += f[r] * y[i];
      for (let c = 0; c < 3; c++) M[r][c] += f[r] * f[c];
    }
  }
  // Gaussian elimination (3×3, well conditioned for many cycles)
  for (let k = 0; k < 3; k++) {
    for (let r = k + 1; r < 3; r++) {
      const m = M[r][k] / M[k][k];
      for (let c = k; c < 3; c++) M[r][c] -= m * M[k][c];
      v[r] -= m * v[k];
    }
  }
  const x = [0, 0, 0];
  for (let r = 2; r >= 0; r--) {
    let s = v[r];
    for (let c = r + 1; c < 3; c++) s -= M[r][c] * x[c];
    x[r] = s / M[r][r];
  }
  const [a, b] = x;
  return { gain: Math.hypot(a, b), phaseDeg: (Math.atan2(b, a) * 180) / Math.PI };
}

const wrap = (d) => ((((d + 180) % 360) + 360) % 360) - 180;

/**
 * The app's gain and phase at freq: a sine long enough for the filter to settle (the slowest
 * band, 0.02 Hz, rings for a few hundred seconds), measured from 50% to 90% of the record
 * (filteredData fades the first and last 5% in and out).
 */
function appResponse(sampleRate, band, freq) {
  const sec = Math.max(120, 40 / band.lo);
  const n = Math.round(sec * sampleRate);
  const x = Float32Array.from({ length: n }, (_, i) => Math.sin((2 * Math.PI * freq * i) / sampleRate));
  const y = filteredData({ data: x, sampleRate }, band);
  return fitSine(y, sampleRate, freq, Math.round(0.5 * n), Math.round(0.9 * n));
}

test('the fixture covers the apps\' bands and sample rates', () => {
  assert.ok(fixture.cases.length >= 8);
  const rates = new Set(fixture.cases.map((c) => c.sampleRate));
  for (const r of [20, 40, 100, 200]) assert.ok(rates.has(r), `sample rate ${r}`);
  for (const c of fixture.cases) assert.equal(c.poles, 8, 'order 4 band-pass = 8 poles');
});

for (const c of fixture.cases) {
  test(`band-pass ${c.lo}–${c.hi} Hz at ${c.sampleRate} samples/s matches scipy`, () => {
    for (const p of c.points) {
      const got = appResponse(c.sampleRate, { lo: c.lo, hi: c.hi }, p.freq);
      const where = `${p.freq} Hz (scipy gain ${p.gain}, phase ${p.phaseDeg}°)`;
      // Gain to 0.2% of itself (or 2e-5 for the tiny gains far outside the band); phase to
      // 0.2° wherever the note keeps at least 1% of its size.
      assert.ok(Math.abs(got.gain - p.gain) <= Math.max(0.002 * p.gain, 2e-5), `${where}: gain ${got.gain}`);
      if (p.gain >= 0.01) {
        assert.ok(Math.abs(wrap(got.phaseDeg - p.phaseDeg)) <= 0.2, `${where}: phase ${got.phaseDeg}°`);
      }
    }
  });
}

test('the numbers quoted on the Frequencies page (1–10 Hz at 100 samples/s)', () => {
  const c = fixture.cases.find((x) => x.sampleRate === 100 && x.lo === 1 && x.hi === 10);
  const gain = (f) => c.points.find((p) => p.freq === f).gain;
  // "about 71% at 1 Hz and at 10 Hz, 13% at 15 Hz, 5% at 0.5 Hz"
  assert.equal(Math.round(gain(1) * 100), 71);
  assert.equal(Math.round(gain(10) * 100), 71);
  assert.equal(Math.round(gain(15) * 100), 13);
  assert.equal(Math.round(gain(0.5) * 100), 5);
});
