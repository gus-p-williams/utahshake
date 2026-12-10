// Check: carpet/helicorder/day-view analysis (stepLevels median of 1-min RMS; crossingHour; pen scale).
const REPO = process.argv[2] ?? '/mnt/user-data/uploads/2026_11_Shake';
const C = await import(`${REPO}/docs/app/js/lib/carpet.js`);
const D = await import(`${REPO}/docs/app/js/lib/day-view.js`);
const { mulberry32 } = await import(`${REPO}/docs/app/js/lib/wave-sim.js`);
const r = mulberry32(2); const g = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const fs = 100; const x = Float64Array.from({ length: 3600 * fs }, (_, i) => 50 + 3 * g());
for (let i = 600 * fs; i < 660 * fs; i++) x[i] += 100 * g(); // one loud minute
const lv = C.stepLevels(x, fs, 60, 15);
console.log('stepLevels (RMS 3 + offset 50, one loud minute in step 0):', Array.from(lv, (v) => v.toFixed(3)).join(', '));
console.log('backgroundLevel:', D.backgroundLevel(x, fs).toFixed(3), '; countsPerLine(3):', D.countsPerLine(3).toFixed(1), '-> 3.5*bg is', (3.5 * 3 / D.countsPerLine(3)).toFixed(3), 'of a line spacing');
// largest |value| per 1.8 s column of Gaussian noise (what a 30-min line at 1000 px draws), as a fraction of the spacing
let s = 0; const cols = 1000, per = 180; for (let c = 0; c < cols; c++) { let m = 0; for (let k = 0; k < per; k++) m = Math.max(m, Math.abs(3 * g())); s += m; }
console.log('typical ink half-height of background noise on a helicorder line:', (s / cols / D.countsPerLine(3)).toFixed(3), 'of a line spacing');
console.log('crossingHour([1,1,3,5], level 2, 900 s):', C.crossingHour([1, 1, 3, 5], 2, 900), 'h (column 1 mid 0.375 h, column 2 mid 0.625 h -> halfway 0.5 h)');
