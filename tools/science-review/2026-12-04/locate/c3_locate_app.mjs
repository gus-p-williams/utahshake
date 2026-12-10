// Check 3a: run the app's own locator (locate.js locateGrid) on
//  (1) exact synthetic S-P data (known answer),
//  (2) the offline sample's analyst picks (MTPU, TCRU, WCU) with several speed/depth choices,
//  (3) Monte Carlo pick noise, to compare the reported "rough uncertainty" with the real scatter.
import fs from 'node:fs';
import { kmPerSecond, spToDistanceKm, locateGrid, misfitAt } from
  '/mnt/user-data/uploads/2026_11_Shake/docs/app/js/lib/locate.js';
import { distanceKm, destination } from '/mnt/user-data/uploads/2026_11_Shake/docs/app/js/lib/geo.js';

const DIR = '/mnt/user-data/uploads/2026_11_Shake/docs/app/data/samples/uu80162166';
const ev = JSON.parse(fs.readFileSync(`${DIR}/event.json`));
const stas = Object.fromEntries(JSON.parse(fs.readFileSync(`${DIR}/stations.json`)).map((s) => [s.sta, s]));
const picks = JSON.parse(fs.readFileSync(`${DIR}/picks.json`));
const P = {}, S = {};
for (const p of picks) (p.phase === 'P' ? P : S)[p.sta] = p.timeMs;
const both = Object.keys(S).filter((k) => k in P);
const spSec = Object.fromEntries(both.map((k) => [k, (S[k] - P[k]) / 1000]));
console.log('analyst S-P (s):', spSec);

function run(label, vp, vs, depthKm, extra = {}) {
  const kps = kmPerSecond(vp, vs);
  const sp = { ...spSec, ...extra };
  const obs = Object.keys(sp).map((k) => ({ sta: k, lat: stas[k].lat, lon: stas[k].lon, distKm: spToDistanceKm(sp[k], vp, vs) }));
  const r = locateGrid(obs, { depthKm, sigmaKm: 0.2 * kps });
  const err = distanceKm(r.lat, r.lon, ev.lat, ev.lon);
  const rmsAtTrue = misfitAt(ev.lat, ev.lon, obs, depthKm).rmsKm;
  console.log(`${label.padEnd(44)} k=${kps.toFixed(3)} z=${depthKm}: best ${r.lat.toFixed(4)},${r.lon.toFixed(4)} ` +
    `err ${err.toFixed(2)} km, rms ${r.rmsKm.toFixed(2)} km (at official epicenter ${rmsAtTrue.toFixed(2)}), ` +
    `unc ±${r.uncertaintyKm.toFixed(1)} km${r.unbounded ? ' UNBOUNDED' : ''}  resid ${r.residualsKm.map((x) => x.toFixed(1)).join(',')}`);
  return { label, vp, vs, depthKm, lat: r.lat, lon: r.lon, errKm: err, rmsKm: r.rmsKm, unc: r.uncertaintyKm };
}

const out = { sample: [], synthetic: {}, mc: {} };
console.log('\n(2) Offline sample, 3 stations with analyst P and S:');
out.sample.push(run('app defaults 5.8/3.3, z=8', 5.8, 3.3, 8));
out.sample.push(run('5.8/3.3, z=4 (official depth)', 5.8, 3.3, 3.96));
out.sample.push(run('textbook 6.0/3.5, z=8', 6.0, 3.5, 8));
out.sample.push(run('k=7.40 (fit to analyst picks), z=8', 5.8, 5.8 * 7.40 / (5.8 + 7.40), 8));
out.sample.push(run('k=7.40, z=4', 5.8, 5.8 * 7.40 / (5.8 + 7.40), 3.96));
// with a 4th station (answer-key picks: SGU S about 34.0 s -> S-P about 14.8 s; DWU S-P about 8.9 s)
out.sample.push(run('defaults + SGU (key: S-P 14.8)', 5.8, 3.3, 8, { SGU: 14.8 }));
out.sample.push(run('defaults + DWU (key: S-P 8.9)', 5.8, 3.3, 8, { DWU: 8.9 }));
out.sample.push(run('defaults + SGU + TMU (key: 14.8, 17.4)', 5.8, 3.3, 8, { SGU: 14.8, TMU: 17.4 }));

// (1) exact synthetic: true epicenter = official, depth 8, k = 7.656, the 3 real stations
console.log('\n(1) Exact synthetic S-P at MTPU, TCRU, WCU (homogeneous 5.8/3.3, z=8, quake at official epicenter):');
const kps = kmPerSecond(5.8, 3.3);
const synth = both.map((k) => {
  const epi = distanceKm(ev.lat, ev.lon, stas[k].lat, stas[k].lon);
  return { sta: k, lat: stas[k].lat, lon: stas[k].lon, distKm: Math.hypot(epi, 8) };
});
const rs = locateGrid(synth, { depthKm: 8, sigmaKm: 0.2 * kps });
console.log(`   error ${distanceKm(rs.lat, rs.lon, ev.lat, ev.lon).toFixed(3)} km, rms ${rs.rmsKm.toFixed(3)}, unc ±${rs.uncertaintyKm}`);
out.synthetic = { errKm: distanceKm(rs.lat, rs.lon, ev.lat, ev.lon), unc: rs.uncertaintyKm };

// (3) Monte Carlo: Gaussian noise on each P and S pick (sigma 0.1 s) on the exact synthetic.
let seed = 7;
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const gauss = () => { let u = 0; while (u === 0) u = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd()); };
for (const sig of [0.1, 0.2]) {
  const errs = [], uncs = [];
  for (let it = 0; it < 300; it++) {
    const obs = synth.map((o) => ({ ...o, distKm: o.distKm + kps * sig * Math.SQRT2 * gauss() }));
    const r = locateGrid(obs, { depthKm: 8, sigmaKm: 0.2 * kps });
    errs.push(distanceKm(r.lat, r.lon, ev.lat, ev.lon));
    uncs.push(r.uncertaintyKm);
  }
  errs.sort((a, b) => a - b); uncs.sort((a, b) => a - b);
  const cover = errs.filter((e, i) => true).length;
  const q = (a, f) => a[Math.floor(f * (a.length - 1))];
  // coverage: fraction where true epicenter within reported radius (recompute pairwise)
  console.log(`MC pick sigma ${sig}s each (S-P sigma ${(sig * Math.SQRT2).toFixed(2)} s): error median ${q(errs, 0.5).toFixed(1)} km, 90% ${q(errs, 0.9).toFixed(1)} km; reported unc median ${q(uncs, 0.5).toFixed(1)} km`);
  out.mc[sig] = { errMedian: q(errs, 0.5), err90: q(errs, 0.9), uncMedian: q(uncs, 0.5) };
}
// coverage done properly
for (const sig of [0.1, 0.2]) {
  let inside = 0; const N = 300;
  for (let it = 0; it < N; it++) {
    const obs = synth.map((o) => ({ ...o, distKm: o.distKm + kps * sig * Math.SQRT2 * gauss() }));
    const r = locateGrid(obs, { depthKm: 8, sigmaKm: 0.2 * kps });
    if (distanceKm(r.lat, r.lon, ev.lat, ev.lon) <= r.uncertaintyKm) inside++;
  }
  console.log(`coverage of "rough uncertainty" circle, pick sigma ${sig} s: ${(100 * inside / N).toFixed(0)}%`);
}
fs.writeFileSync('/home/claude/review/locate/c3_locate_app.json', JSON.stringify(out, null, 1));
