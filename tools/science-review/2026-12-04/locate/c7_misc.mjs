// Check 7: miscellaneous numbers.
// (a) linefit.js claim: points on one straight line give twoLineFit fRatio > 12 only ~1% of the
//     time (12-30 stations); a 6.1 -> 7.9 km/s bend with 0.1 s errors gives >= 100.
// (b) The reveal's model curves for Magna (inv-a.js: curves() with the fitted speeds and the
//     intercept-derived crust, no delay) cross at a different distance from the fitted lines.
// (c) How much of Magna's 1.2 s Pg intercept is just the hypocentre depth (hyperbola fitted by a line)?
// (d) Junction: the two S lines (analyst-only vs all) at 240 km.
// (e) TMU distance from Sand Point.
import fs from 'node:fs';
import { twoLineFit, speedFromArrivals } from '/mnt/user-data/uploads/2026_11_Shake/docs/app/js/lib/linefit.js';
import { crossoverKm, crustFromIntercept, directTime, headTime } from '/mnt/user-data/uploads/2026_11_Shake/docs/app/js/lib/traveltime.js';
import { distanceDeg } from '/mnt/user-data/uploads/2026_11_Shake/docs/app/js/lib/teleseism.js';

let seed = 99;
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const gauss = () => { let u = 0; while (u === 0) u = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd()); };
for (const n of [12, 20, 30]) {
  let over = 0, N = 4000;
  for (let i = 0; i < N; i++) {
    const pts = Array.from({ length: n }, () => { const d = 10 + 390 * rnd(); return { distKm: d, tSec: 1 + d / 6.1 + 0.1 * gauss() }; });
    const f = twoLineFit(pts, { minPerLine: 4 });
    if (f && f.fRatio > 12) over++;
  }
  const bend = [];
  for (let i = 0; i < 500; i++) {
    const pts = Array.from({ length: n }, () => { const d = 10 + 390 * rnd();
      const t = Math.min(directTime(d, 10, 6.1), headTime(d, 10, 35, 6.1, 7.9) || Infinity); return { distKm: d, tSec: t + 0.1 * gauss() }; });
    const f = twoLineFit(pts, { minPerLine: 4 });
    bend.push(f ? f.fRatio : 0);
  }
  bend.sort((a, b) => a - b);
  console.log(`(a) n=${n}: straight line, 0.1 s noise: fRatio>12 in ${(100 * over / N).toFixed(1)}%; real bend (6.1/7.9, H 35, h 10, 10-400 km): median F ${bend[250].toFixed(0)}, 5th pct ${bend[25].toFixed(0)}`);
}

// (b) Magna reveal model curves
const v1 = 6.17, v2 = 7.78, H = 37.2, h = 11.9;
console.log(`(b) Magna: model Pg/Pn (no delay) cross at ${crossoverKm(h, H, v1, v2).toFixed(0)} km; fitted lines cross at 149 km. Model Pg at 100 km: ${directTime(100, h, v1).toFixed(2)} s vs fitted Pg line 1.17 + 100/6.17 = ${(1.17 + 100 / 6.17).toFixed(2)} s`);

// (c) intercept of a line fitted to t = sqrt(d^2+h^2)/v over the Magna Pg distances (11 stations 12-128 km)
const S = JSON.parse(fs.readFileSync('/mnt/user-data/uploads/2026_11_Shake/docs/app/data/samples/qe-magna/stations.json'));
const ds = S.map((s) => s.distKm).filter((d) => d <= 130).sort((a, b) => a - b);
const fit = speedFromArrivals(ds.map((d) => ({ distKm: d, tSec: directTime(d, h, v1) })));
console.log(`(c) straight line through exact sqrt(d^2+h^2)/6.17 at Magna's ${ds.length} stations <=130 km: intercept ${fit.interceptSec.toFixed(2)} s (speed ${fit.speedKms.toFixed(2)}); ` +
  `so the delay is ~${(1.17 - fit.interceptSec).toFixed(2)} s and the delay-corrected crust is ${crustFromIntercept(6.17 - (1.17 - fit.interceptSec), v1, v2, h).toFixed(1)} km (doc: about 31 km using 1.2 s)`);

// (d) Junction S lines at 240 km
const J = '/mnt/user-data/uploads/2026_11_Shake/docs/app/data/samples/qe-junction';
const ev = JSON.parse(fs.readFileSync(`${J}/event.json`));
const st = Object.fromEntries(JSON.parse(fs.readFileSync(`${J}/stations.json`)).map((s) => [s.sta, s.distKm]));
const an = JSON.parse(fs.readFileSync(`${J}/picks.json`)).filter((p) => p.phase === 'S');
const co = JSON.parse(fs.readFileSync(`${J}/computer-picks.json`)).filter((p) => p.phase === 'S' && p.snr >= 2 && !an.some((a) => a.sta === p.sta));
const toPts = (l) => l.map((p) => ({ distKm: st[p.sta], tSec: (p.timeMs - ev.timeMs) / 1000 }));
const fa = speedFromArrivals(toPts(an)), fall = speedFromArrivals(toPts([...an, ...co]).filter((p) => p.distKm <= 240));
const at = (f, d) => f.interceptSec + d / f.speedKms;
console.log(`(d) Junction S lines at 240 km: analyst-only ${at(fa, 240).toFixed(1)} s, all ${at(fall, 240).toFixed(1)} s, gap ${(at(fa, 240) - at(fall, 240)).toFixed(1)} s`);

// (e) TMU from Sand Point
const tmu = { lat: 39.2965, lon: -111.20817 };
const dT = distanceDeg(54.5652, -160.4689, tmu.lat, tmu.lon);
console.log(`(e) Sand Point -> TMU: ${dT.toFixed(2)} deg = ${(dT * Math.PI * 6371 / 180).toFixed(0)} km`);
