// Check 7: particle motion (motion.js) on synthetic P and SH waves from known back-azimuths.
import { writeFileSync } from 'node:fs';
const REPO = process.argv[2] ?? '/mnt/user-data/uploads/2026_11_Shake';
const M = await import(`${REPO}/docs/app/js/lib/motion.js`);
const { mulberry32 } = await import(`${REPO}/docs/app/js/lib/wave-sim.js`);
const fs = 100, n = 100;
const ricker = (t, f) => { const a = (Math.PI * f * t) ** 2; return (1 - 2 * a) * Math.exp(-a); };
const rand = mulberry32(3);
const gauss = () => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
function pWave(bazDeg, incDeg, polarity, noise) {
  const az = (bazDeg + 180) * Math.PI / 180; const inc = incDeg * Math.PI / 180;
  const z = new Float64Array(n), N = new Float64Array(n), E = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const s = polarity * ricker((i - 30) / fs, 3);
    const h = s * Math.sin(inc);
    z[i] = s * Math.cos(inc) + noise * gauss(); N[i] = h * Math.cos(az) + noise * gauss(); E[i] = h * Math.sin(az) + noise * gauss();
  }
  return { z, N, E };
}
const res = {};
for (const [label, inc, noise] of [['clean, 25 deg incidence', 25, 0], ['noise 0.05, 25 deg', 25, 0.05], ['noise 0.2, 25 deg', 25, 0.2], ['noise 0.05, 5 deg (right above)', 5, 0.05]]) {
  const errs = []; let wrongEnd = 0; let linSum = 0, upSum = 0, incSum = 0, cnt = 0;
  for (let baz = 0; baz < 360; baz += 5) for (const pol of [1, -1]) {
    const { z, N, E } = pWave(baz, inc, pol, noise);
    const r = M.pWaveBackAzimuth(z, N, E);
    const e = M.angleDiff(r.bazDeg, baz); errs.push(Math.abs(e)); if (Math.abs(e) > 150) wrongEnd++;
    linSum += r.linearity; upSum += r.upAwayCorr; incSum += r.incidenceDeg; cnt++;
  }
  errs.sort((a, b) => a - b);
  res[label] = { median: errs[errs.length >> 1], max: errs[errs.length - 1], wrongEnd, of: errs.length, meanLin: linSum / cnt, meanUpAway: upSum / cnt, meanInc: incSum / cnt };
}
console.log('pWaveBackAzimuth on synthetic P (baz 0..355 step 5, both polarities):');
for (const [k, v] of Object.entries(res)) console.log(`  ${k}: median |err| ${v.median.toFixed(2)}, max ${v.max.toFixed(2)}, wrong end ${v.wrongEnd}/${v.of}, mean linearity ${v.meanLin.toFixed(2)}, up/away ${v.meanUpAway.toFixed(2)}, apparent incidence ${v.meanInc.toFixed(1)}`);
// SH wave (transverse) from baz 30: should be on T only
{
  const baz = 30; const az = (baz + 180) * Math.PI / 180; const tdir = az + Math.PI / 2;
  const N = new Float64Array(n), E = new Float64Array(n);
  for (let i = 0; i < n; i++) { const s = ricker((i - 30) / fs, 2); N[i] = s * Math.cos(tdir); E[i] = s * Math.sin(tdir); }
  const { r, t } = M.toRadialTransverse(N, E, baz);
  const rr = Math.hypot(...r), tt = Math.hypot(...t);
  console.log(`SH from baz 30: |R| ${rr.toExponential(2)}, |T| ${tt.toFixed(3)}`);
}
// rotateHorizontals: sensors at 257 and 347 deg (FSB1), motion toward 100 deg
{
  const a1 = 257, a2 = 347, mot = 100 * Math.PI / 180;
  const h1 = [Math.cos(mot - a1 * Math.PI / 180)], h2 = [Math.cos(mot - a2 * Math.PI / 180)];
  const { n: nn, e: ee } = M.rotateHorizontals(h1, h2, a1, a2);
  console.log(`rotateHorizontals(257/347) of unit motion toward 100 deg: N ${nn[0].toFixed(4)} (exp ${Math.cos(mot).toFixed(4)}), E ${ee[0].toFixed(4)} (exp ${Math.sin(mot).toFixed(4)})`);
}
// export a random N/E pair and R/T for obspy comparison
const N = Float64Array.from({ length: 50 }, gauss), E = Float64Array.from({ length: 50 }, gauss);
const rt = M.toRadialTransverse(N, E, 123.4);
writeFileSync(new URL('./09_motion_js.json', import.meta.url), JSON.stringify({ N: Array.from(N), E: Array.from(E), baz: 123.4, r: Array.from(rt.r), t: Array.from(rt.t) }));
