// Check 6: stack.js — cross-correlation (known lag, Pearson range) and noise reduction 1/sqrt(N).
import { writeFileSync } from 'node:fs';
const REPO = process.argv[2] ?? '/mnt/user-data/uploads/2026_11_Shake';
const S = await import(`${REPO}/docs/app/js/lib/stack.js`);
const { mulberry32 } = await import(`${REPO}/docs/app/js/lib/wave-sim.js`);
const r = mulberry32(11); const g = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const fs = 100;
const wavelet = (i) => Math.exp(-(((i - 150) / 20) ** 2)) * Math.sin(2 * Math.PI * 5 * (i - 150) / fs);
const template = Float64Array.from({ length: 300 }, (_, i) => wavelet(i) + 0.05 * g());
const record = Float64Array.from({ length: 1000 }, (_, i) => 1000 + 7 * wavelet(i - 337) + 0.3 * g()); // offset, x7, shifted 337 from start 0
const cc = S.crossCorrelation(template, record, 300, 100); // lag 0 at record index 300 -> true lag +37
const flipped = S.crossCorrelation(template, Float64Array.from(record, (v) => -v), 300, 100);
console.log(`crossCorrelation: best lag ${cc.best.lag} (true +37), cc ${cc.best.cc.toFixed(3)}; inverted record best cc ${Math.min(...flipped.cc).toFixed(3)} (min)`);
let mx = -Infinity, mn = Infinity; for (const v of cc.cc) { if (v > mx) mx = v; if (v < mn) mn = v; }
console.log(`  all cc in [${mn.toFixed(3)}, ${mx.toFixed(3)}]`);
// noise reduction by stacking: 144 windows of unit-RMS white noise
const wins = Array.from({ length: 144 }, () => Float64Array.from({ length: 2000 }, g));
const red = S.stackNoiseByCount(wins, [1, 4, 16, 64, 144]);
console.log('stackNoiseByCount (expected 1/sqrt(N)):', red.map((x) => `N=${x.n}: ${x.rms.toFixed(3)} (${(1 / Math.sqrt(x.n)).toFixed(3)})`).join(', '));
// stackMean with gaps
const a = Float64Array.from([1, NaN, 3]), b = Float64Array.from([3, 4, NaN]);
console.log('stackMean with NaN:', Array.from(S.stackMean([a, b])));
writeFileSync(new URL('./11_stack_js.json', import.meta.url), JSON.stringify({ template: Array.from(template), record: Array.from(record), cc: Array.from(cc.cc), lags: Array.from(cc.lags) }));
