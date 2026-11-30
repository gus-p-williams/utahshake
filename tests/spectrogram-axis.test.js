// The spectrogram's frequency axis, linear or log (the School Shake Viewer's toggle; Gus,
// 2026-11-30): frequency to height and back on both axes, the band's edges drawn where the
// mapping says, how much room 1–10 Hz gets, and Quake Explorer keeping its own axes (no toggle).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { freqToFrac, fracToFreq, SpectrogramView } from '../docs/app/js/quake-explorer/spectrogram-view.js';
import { stft } from '../docs/app/js/lib/spectral.js';

const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ''} ${a} vs ${b}`);

// The viewer's spectrogram of a 5-minute window at 100 samples a second (app.js openZoom).
const sr = 100;
const noise = Float64Array.from({ length: sr * 300 }, (_, i) => Math.sin(i * 0.37) + Math.sin(i * 1.91));
const spec = stft(noise, sr, { windowSec: 2.56, overlap: 0.75, fMin: 0.4, fMax: 50 });
const RANGE = { lo: spec.freqs[0], hi: spec.freqs[spec.nF - 1] };

test('frequency to height and back, on both axes', () => {
  for (const log of [false, true]) {
    assert.equal(freqToFrac(RANGE.lo, RANGE, log), 0, 'bottom');
    near(freqToFrac(RANGE.hi, RANGE, log), 1, 1e-12, 'top');
    let prev = -Infinity;
    for (const f of [0.5, 1, 2.5, 5, 10, 20, 45]) {
      const u = freqToFrac(f, RANGE, log);
      assert.ok(u > prev, 'higher notes higher up');
      prev = u;
      near(fracToFreq(u, RANGE, log), f, 1e-9 * f, `${log ? 'log' : 'linear'} ${f} Hz round trip`);
    }
    for (const u of [0, 0.25, 0.5, 0.9, 1]) near(freqToFrac(fracToFreq(u, RANGE, log), RANGE, log), u, 1e-12);
  }
  // on a log axis each decade takes the same room
  near(freqToFrac(10, RANGE, true) - freqToFrac(1, RANGE, true), freqToFrac(40, RANGE, true) - freqToFrac(4, RANGE, true), 1e-12);
});

test('1–10 Hz: about a fifth of the plot on the linear axis, about half on the log axis', () => {
  const share = (log) => freqToFrac(10, RANGE, log) - freqToFrac(1, RANGE, log);
  near(share(false), 0.18, 0.02, 'linear');
  const logShare = share(true);
  assert.ok(logShare > 0.45 && logShare < 0.6, `log: ${logShare}`); // about half: the plot starts at the first bin above 0.4 Hz
});

/** A SpectrogramView without a canvas: its mapping and band drawing, on a stub that records calls. */
function view(log, band = { lo: 1, hi: 10 }) {
  const calls = [];
  const ctx = new Proxy({}, {
    get(t, k) {
      if (k in t) return t[k];
      if (k === 'measureText') return () => ({ width: 20 });
      return (...args) => calls.push({ fn: k, args });
    },
    set(t, k, v) { t[k] = v; return true; },
  });
  const v = Object.create(SpectrogramView.prototype);
  Object.defineProperty(v, '_plotH', { value: 200 });
  Object.assign(v, { ctx, spec, logFreq: log, fMinOpt: undefined, fMaxOpt: undefined, bandStyle: 'edges', band,
    selectable: true, _hotEdge: null, _col: { bg: '#fff', text: '#555', accent: '#00f', accentText: '#fff' } });
  return { v, calls };
}

test('the view maps y to Hz and back on both axes (what a drag reads), and draws the band edges there', () => {
  for (const log of [false, true]) {
    const { v, calls } = view(log);
    for (const f of [1, 2, 10, 30]) {
      const y = v._yOfF(f);
      near(y, 200 * (1 - freqToFrac(f, RANGE, log)), 1e-9);
      near(v._fOfY(y), f, 1e-9 * f, 'a drag at that height reads the same frequency');
    }
    assert.ok(v._yOfF(10) < v._yOfF(1), 'y grows downward');
    v._drawBand(400);
    const edgeYs = calls.filter((c) => c.fn === 'moveTo' && c.args[0] === 0).map((c) => c.args[1]);
    const want = [v._yOfF(10), v._yOfF(1)];
    for (const y of want) assert.ok(edgeYs.some((e) => Math.abs(e - y) < 1e-9), `${log ? 'log' : 'linear'}: an edge at y ${y}`);
    // the band's own height on the plot: about 18% of 200 px linear, about half on log
    const h = (v._yOfF(1) - v._yOfF(10)) / 200;
    assert.ok(log ? h > 0.45 && h < 0.6 : Math.abs(h - 0.18) < 0.02, `${log ? 'log' : 'linear'} band height ${h}`);
  }
});

test('Quake Explorer keeps its own axes; the toggle is the viewer\'s alone, linear by default', () => {
  const read = (p) => fs.readFileSync(new URL(`../docs/${p}`, import.meta.url), 'utf8');
  // the shared view is linear unless asked (the default path)
  assert.match(read('app/js/quake-explorer/spectrogram-view.js'), /this\.logFreq = !!opt\.logFreq;/);
  // Quake Explorer: B switches to log for distant quakes only, D is always log; no toggle anywhere
  const qe = fs.readdirSync(new URL('../docs/app/js/quake-explorer/', import.meta.url)).filter((f) => f.endsWith('.js') && f !== 'spectrogram-view.js');
  const uses = qe.flatMap((f) => (read(`app/js/quake-explorer/${f}`).match(/setLogFreq\([^)]*\)\)?|logFreq: \w+/g) ?? []).map((m) => `${f}: ${m}`));
  assert.deepEqual(uses.sort(), ['inv-b.js: setLogFreq(isDistant())', 'inv-d.js: logFreq: true']);
  assert.doesNotMatch(read('app/quake-explorer/index.html'), /axis-log|Frequency axis/);
  // the viewer: opens linear, the toggle calls setLogFreq
  const page = read('app/shake-viewer/index.html');
  assert.match(page, /id="axis-linear" aria-pressed="true"/);
  assert.match(page, /id="axis-log" aria-pressed="false"/);
  const app = read('app/js/shake-viewer/app.js');
  assert.match(app, /spectro\.setLogFreq\(log\)/);
  assert.doesNotMatch(app.slice(app.indexOf('new SpectrogramView'), app.indexOf('followTraceView(spectro')), /logFreq/, 'constructed linear');
});
