// Check 5: Pg/Pn crossover, critical distance, intercept time and crust thickness.
// (a) Independent two-layer formulas vs traveltime.js.
// (b) Reproduce investigation A's reveal numbers from the offline samples (same merge rule and
//     fit as data.js: analyst picks, then computer picks with snr >= 8 for P, >= 2 for S).
// (c) Crust thickness from the crossover distance vs from the intercept (they disagree).
import fs from 'node:fs';
import { headIntercept, headMinDistance, crustFromIntercept, crossoverKm, directTime, headTime } from
  '/mnt/user-data/uploads/2026_11_Shake/docs/app/js/lib/traveltime.js';
import { speedFromArrivals, twoLineFit, fitLine } from '/mnt/user-data/uploads/2026_11_Shake/docs/app/js/lib/linefit.js';

const R = '/mnt/user-data/uploads/2026_11_Shake/docs/app/data/samples';
const near = (a, b) => Math.abs(a - b);

// (a) independent formulas
function indep(v1, v2, H, h) {
  const ic = Math.asin(v1 / v2);
  const ti = (2 * H - h) * Math.cos(ic) / v1;
  const xcrit = (2 * H - h) * Math.tan(ic);
  // crossover: solve sqrt(x^2+h^2)/v1 = x/v2 + ti by Newton
  let x = 2 * H * Math.sqrt((v2 + v1) / (v2 - v1));
  for (let i = 0; i < 50; i++) {
    const f = Math.hypot(x, h) / v1 - x / v2 - ti;
    const df = x / (Math.hypot(x, h) * v1) - 1 / v2;
    x -= f / df;
  }
  return { icDeg: ic * 180 / Math.PI, ti, xcrit, xcross: x };
}
console.log('(a) two-layer model: independent vs traveltime.js');
for (const [v1, v2, H, h] of [[6.17, 7.78, 37.2, 11.9], [6.17, 7.78, 37.2, 4.0], [6.1, 7.9, 35, 8], [6.0, 8.0, 40, 0]]) {
  const I = indep(v1, v2, H, h);
  console.log(`  v1 ${v1} v2 ${v2} H ${H} h ${h}: ic ${I.icDeg.toFixed(2)} deg; ti ${I.ti.toFixed(3)} (js ${headIntercept(h, H, v1, v2).toFixed(3)}); ` +
    `critical dist ${I.xcrit.toFixed(1)} (js ${headMinDistance(h, H, v1, v2).toFixed(1)}); crossover ${I.xcross.toFixed(1)} (js ${crossoverKm(h, H, v1, v2).toFixed(1)}) km; ` +
    `H back from ti ${crustFromIntercept(I.ti, v1, v2, h).toFixed(2)}`);
}
// Figure 2 numbers (travel-times.md): 220 km, v1 6.17, v2 7.78, H 37.2, h 11.9
{
  const v1 = 6.17, v2 = 7.78, H = 37.2, h = 11.9, d = 220;
  const ic = Math.asin(v1 / v2);
  const crust = (H - h) / Math.cos(ic) + H / Math.cos(ic);
  const along = d - (2 * H - h) * Math.tan(ic);
  console.log(`  Fig.2: Pg ${Math.hypot(d, h).toFixed(1)} km / 6.17 = ${directTime(d, h, v1).toFixed(2)} s; Pn ${crust.toFixed(1)} km crust + ${along.toFixed(1)} km mantle = ${headTime(d, h, H, v1, v2).toFixed(2)} s`);
  console.log(`  reduced-time lean (1/v - 1/8) per 100 km: 6.17 -> ${(100 * (1 / 6.17 - 1 / 8)).toFixed(3)} s, 7.78 -> ${(100 * (1 / 7.78 - 1 / 8)).toFixed(3)} s, 6.0 -> ${(100 * (1 / 6 - 1 / 8)).toFixed(3)} s`);
  console.log(`  worked example: H = ${crustFromIntercept(6.17, 6.17, 7.78, 11.9).toFixed(2)} km; ti 6.17±0.4 -> ${crustFromIntercept(5.77, 6.17, 7.78, 11.9).toFixed(1)}..${crustFromIntercept(6.57, 6.17, 7.78, 11.9).toFixed(1)} km; ` +
    `ti 7.0 -> ${crustFromIntercept(7.0, 6.17, 7.78, 11.9).toFixed(1)} km; delay-corrected (ti 6.17-1.2) -> ${crustFromIntercept(4.97, 6.17, 7.78, 11.9).toFixed(1)} km`);
  console.log(`  teacher card: V1 6.2 V2 7.8 h 12 ti 6.1 -> ${crustFromIntercept(6.1, 6.2, 7.8, 12).toFixed(1)} km`);
  console.log(`  model crossover (no delays) for H 37.2, h 11.9: ${crossoverKm(11.9, 37.2, 6.17, 7.78).toFixed(0)} km; for Junction depth 4 km: ${crossoverKm(3.96, 37.2, 6.17, 7.78).toFixed(0)} km`);
}

// (b) offline samples, with the app's merge rule
function arrivals(d) {
  const ev = JSON.parse(fs.readFileSync(`${R}/${d}/event.json`));
  const st = JSON.parse(fs.readFileSync(`${R}/${d}/stations.json`));
  const an = JSON.parse(fs.readFileSync(`${R}/${d}/picks.json`));
  const co = JSON.parse(fs.readFileSync(`${R}/${d}/computer-picks.json`));
  const dist = Object.fromEntries(st.map((s) => [s.sta, s.distKm]));
  const by = {};
  for (const p of an) { const ph = p.phase[0].toUpperCase(); by[p.sta] ||= {}; if (by[p.sta][ph] === undefined) by[p.sta][ph] = { t: p.timeMs, who: 'analyst' }; }
  for (const c of co) {
    if (by[c.sta]?.[c.phase] !== undefined) continue;
    if (c.snr < (c.phase === 'P' ? 8 : 2)) continue;
    by[c.sta] ||= {}; by[c.sta][c.phase] = { t: c.timeMs, who: 'computer' };
  }
  const out = { P: [], S: [] };
  for (const [sta, v] of Object.entries(by)) {
    if (!(sta in dist)) continue;
    for (const ph of ['P', 'S']) if (v[ph]) out[ph].push({ sta, distKm: dist[sta], tSec: (v[ph].t - ev.timeMs) / 1000, who: v[ph].who });
  }
  return { ev, out, nStations: st.length };
}
for (const d of ['qe-junction', 'qe-magna']) {
  const { ev, out, nStations } = arrivals(d);
  const nearP = out.P.filter((p) => p.who === 'analyst' && p.distKm <= 100);
  const pg = speedFromArrivals(nearP);
  const sAll = out.S.filter((p) => p.distKm <= 240);
  const sg = speedFromArrivals(sAll);
  const sAn = out.S.filter((p) => p.who === 'analyst');
  console.log(`\n(b) ${d}: ${nStations} stations; P picks ${out.P.length} (${out.P.filter((p) => p.who === 'analyst').length} analyst); S picks ${out.S.length} (${sAn.length} analyst)`);
  console.log(`   P near (analyst <=100 km, n=${nearP.length}): ${pg.speedKms.toFixed(2)} ± ${pg.speedSE.toFixed(2)} km/s, intercept ${pg.interceptSec.toFixed(2)} s`);
  console.log(`   S (all <=240 km, n=${sAll.length}): ${sg.speedKms.toFixed(2)} km/s, rms ${sg.rmsSec.toFixed(2)} s` +
    (sAn.length >= 2 ? `; analyst-only S (n=${sAn.length}): ${speedFromArrivals(sAn).speedKms.toFixed(2)} km/s` : ''));
  const two = twoLineFit(out.P, { minPerLine: 4 });
  if (two) {
    const crust = crustFromIntercept(two.far.interceptSec, two.near.speedKms, two.far.speedKms, ev.depthKm);
    console.log(`   two-line fit (n=${out.P.length}): Pg ${two.near.speedKms.toFixed(2)} ± ${two.near.speedSE.toFixed(2)} (n ${two.near.n}, intercept ${two.near.interceptSec.toFixed(2)} s), ` +
      `Pn ${two.far.speedKms.toFixed(2)} ± ${two.far.speedSE.toFixed(2)} (n ${two.far.n}), ti ${two.far.interceptSec.toFixed(2)} ± ${two.far.interceptSE.toFixed(2)} s, crossover ${two.crossoverKm.toFixed(0)} km, F ${two.fRatio.toFixed(0)}, crust ${crust.toFixed(1)} km`);
    // (c) thickness implied by the crossover distance in the same one-layer model (no delays)
    const v1 = two.near.speedKms, v2 = two.far.speedKms, h = ev.depthKm, xc = two.crossoverKm;
    const tiFromXc = Math.hypot(xc, h) / v1 - xc / v2;
    console.log(`   (c) crust from the crossover distance (${xc.toFixed(0)} km, model with no delays): ${crustFromIntercept(tiFromXc, v1, v2, h).toFixed(1)} km  vs from the intercept: ${crust.toFixed(1)} km`);
    console.log(`       surface-source textbook formula H = (xc/2)sqrt((v2-v1)/(v2+v1)) = ${(xc / 2 * Math.sqrt((v2 - v1) / (v2 + v1))).toFixed(1)} km`);
    if (d === 'qe-magna') {
      const noPNSU = twoLineFit(out.P.filter((p) => p.sta !== 'PNSU'), { minPerLine: 4 });
      console.log(`   without PNSU: Pn ${noPNSU.far.speedKms.toFixed(2)}, crossover ${noPNSU.crossoverKm.toFixed(0)} km, crust ${crustFromIntercept(noPNSU.far.interceptSec, noPNSU.near.speedKms, noPNSU.far.speedKms, ev.depthKm).toFixed(1)} km`);
    }
  } else console.log('   two-line fit: none');
  if (d === 'qe-junction') {
    const far = [...out.P].sort((a, b) => b.distKm - a.distKm).slice(0, 4);
    const f4 = speedFromArrivals(far);
    console.log(`   4 farthest P (${far.map((p) => `${p.sta} ${p.distKm.toFixed(0)}`).join(', ')}): ${f4.speedKms.toFixed(2)} ± ${f4.speedSE.toFixed(2)} km/s`);
    const res = out.P.filter((p) => p.distKm > 100).map((p) => `${p.sta} ${p.distKm.toFixed(0)}km ${(p.tSec - (pg.interceptSec + p.distKm / pg.speedKms)).toFixed(2)}s/${(p.tSec - p.distKm / 5.8).toFixed(2)}s`);
    console.log(`   P residuals beyond 100 km vs the near P line / vs t=d/5.8: ${res.join('; ')}`);
  }
}
