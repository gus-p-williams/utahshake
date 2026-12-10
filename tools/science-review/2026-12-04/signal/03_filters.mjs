// Check 1: the band-pass filter used by every app (data/filters.js -> seisplotjs createButterworth).
// Writes impulse responses (and filteredData on a test signal) to JSON for 03_filters.py to
// compare with scipy.signal.butter / sosfilt / sosfiltfilt.
import { writeFileSync } from 'node:fs';
globalThis.HTMLElement ??= class {};
globalThis.customElements ??= { define() {}, get() {} };
const REPO = process.argv[2] ?? '/mnt/user-data/uploads/2026_11_Shake';
const { filter } = await import(`${REPO}/docs/app/vendor/seisplotjs.js`);
const { filteredData, filteredLong } = await import(`${REPO}/docs/app/js/data/filters.js`);

const cases = [
  { fs: 100, lo: 1, hi: 10 }, { fs: 100, lo: 5, hi: 20 }, { fs: 100, lo: 1, hi: 5 },
  { fs: 100, lo: 1, hi: 20 }, { fs: 40, lo: 1, hi: 10 }, { fs: 40, lo: 5, hi: 18 },
  { fs: 20, lo: 0.02, hi: 1 }, { fs: 100, lo: 0.3, hi: 2 }, { fs: 100, lo: 0.05, hi: 0.5 },
];
const out = [];
for (const c of cases) {
  const n = 1 << 15;
  const x = new Float32Array(n); x[100] = 1; // impulse at sample 100 (to see any pre-ringing)
  const bp = filter.createButterworth(4, filter.BAND_PASS, c.lo, c.hi, 1 / c.fs);
  bp.filterInPlace(x);
  out.push({ ...c, impulseAt: 100, h: Array.from(x) });
}
// filteredData on a test signal (DC offset + 0.2 Hz "hum" + 4 Hz tone + step) at 100 Hz, 1-10 Hz preset
const fs = 100, N = 6000;
const sig = new Float32Array(N);
for (let i = 0; i < N; i++) { const t = i / fs; sig[i] = 500 + 300 * Math.sin(2 * Math.PI * 0.2 * t) + 10 * Math.sin(2 * Math.PI * 4 * t); }
const fd = filteredData({ data: sig, sampleRate: fs }, { lo: 1, hi: 10 });
const fl = filteredLong({ data: sig, sampleRate: fs }, { lo: 1, hi: 10 }, { taperSec: 60 });
writeFileSync(new URL('./03_filters_js.json', import.meta.url), JSON.stringify({ cases: out, test: { fs, sig: Array.from(sig), filteredData: Array.from(fd), filteredLong: Array.from(fl) } }));
console.log('wrote', out.length, 'impulse responses');
