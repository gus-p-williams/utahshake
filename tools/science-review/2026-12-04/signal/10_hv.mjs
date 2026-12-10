// Check 5 (part 2): hv.js on the synthetic records (known H/V = 3 at 1 Hz).
import { readFileSync, writeFileSync } from 'node:fs';
const REPO = process.argv[2] ?? '/mnt/user-data/uploads/2026_11_Shake';
const H = await import(`${REPO}/docs/app/js/lib/hv.js`);
const buf = readFileSync(new URL('./10_hv_synth.f64', import.meta.url));
const all = new Float64Array(buf.buffer, buf.byteOffset, buf.byteLength / 8);
const N = all.length / 3; const z = all.subarray(0, N), n = all.subarray(N, 2 * N), e = all.subarray(2 * N);
const centers = H.logFreqs(0.2, 20, 120);
const wins = H.hvWindows(z, n, e, 100, { windowSec: 80, centers });
const kept = H.rejectWindows(wins);
const { mean, spread } = H.combineCurves(kept.map((w) => w.hv));
const pk = H.findPeak(centers, mean, { fMin: 0.3, fMax: 10 });
const sp = H.peakSpread(centers, kept.map((w) => w.hv), pk.f0);
// KO weights on a test spectrum, for comparison with obspy
const binFreqs = Float64Array.from({ length: 4097 }, (_, k) => k * 100 / 8192);
const amps = Float64Array.from(binFreqs, (f, k) => 1 + Math.sin(k / 7) ** 2 + (k % 13) / 13);
const ko = H.konnoOhmachi(binFreqs, amps, centers, 40);
writeFileSync(new URL('./10_hv_js.json', import.meta.url), JSON.stringify({ centers: Array.from(centers), mean: Array.from(mean), spread: Array.from(spread),
  nWin: wins.length, nKept: kept.length, rejectedStarts: wins.filter((w) => !kept.includes(w)).map((w) => w.start), pk, sp,
  firstWin: { start: wins[0].start, hv: Array.from(wins[0].hv), V: Array.from(wins[0].V), H: Array.from(wins[0].H) }, binFreqs: Array.from(binFreqs), amps: Array.from(amps), ko: Array.from(ko) }));
console.log(`windows ${wins.length}, kept ${kept.length}; peak f0 ${pk.f0.toFixed(3)} Hz, H/V ${pk.a0.toFixed(3)}; window peaks ${sp.mean.toFixed(3)} ± ${sp.sd.toFixed(3)} Hz`);
console.log('f0 = Vs/(4H): 816/(4*515) =', H.f0FromThickness(816, 515).toFixed(3), '; H = 400/(4*2.8) =', H.thicknessFromF0(400, 2.8).toFixed(1),
  '; 300 ->', H.thicknessFromF0(300, 2.8).toFixed(1), '; 500 ->', H.thicknessFromF0(500, 2.8).toFixed(1));
const vs = H.averageVs([0, 515], [816, 2036], 1300);
console.log('averageVs to 1.3 km (816 m/s to 515 m, then 2036 m/s):', vs.toFixed(0), 'm/s -> f0', H.f0FromThickness(vs, 1300).toFixed(3), 'Hz');
