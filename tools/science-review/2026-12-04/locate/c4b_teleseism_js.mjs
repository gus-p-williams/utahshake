// Check 4b (part 2): teleseism.js bilinear interpolation vs exact TauP; distanceFromSP
// monotonicity/conditioning; direct S vs the table's S (SKS) beyond 83.5 deg.
import fs from 'node:fs';
import { bodyWaveTimes, distanceFromSP, distanceDeg, surfaceWaveWindow, inPShadow } from
  '/mnt/user-data/uploads/2026_11_Shake/docs/app/js/lib/teleseism.js';

const table = JSON.parse(fs.readFileSync('/mnt/user-data/uploads/2026_11_Shake/docs/app/data/traveltimes-iasp91.json'));
const X = JSON.parse(fs.readFileSync('/home/claude/review/locate/c4b_exact_points.json'));

const stats = (arr) => { const a = arr.map(Math.abs).sort((x, y) => x - y); return { max: a[a.length - 1], p95: a[Math.floor(0.95 * (a.length - 1))], mean: a.reduce((s, x) => s + x, 0) / a.length }; };
const dP = [], dS = [], dSP = [], dPshallow = [], dSshallow = [];
let worst = null;
for (const p of X.pts) {
  const t = bodyWaveTimes(table, p.d, p.z);
  dP.push(t.P - p.P); dS.push(t.S - p.S); dSP.push((t.S - t.P) - (p.S - p.P));
  if (p.z <= 70 && p.d >= 20 && p.d <= 100) { dPshallow.push(t.P - p.P); dSshallow.push(t.S - p.S); }
  if (!worst || Math.abs(t.P - p.P) > Math.abs(worst.err)) worst = { ...p, err: t.P - p.P, tab: t.P };
}
const f = (s) => `max ${s.max.toFixed(2)} s, 95% ${s.p95.toFixed(2)} s, mean ${s.mean.toFixed(2)} s`;
console.log(`interpolation error, all random points (0-700 km, 2-179 deg): P ${f(stats(dP))}; S ${f(stats(dS))}`);
console.log(`interpolation error, 0-70 km & 20-100 deg: P ${f(stats(dPshallow))}; S ${f(stats(dSshallow))}`);
console.log(`worst P point: z ${worst.z.toFixed(1)} d ${worst.d.toFixed(2)} exact ${worst.P.toFixed(1)} (${worst.Pn}) table-interp ${worst.tab.toFixed(1)}`);
for (const p of X.pts.slice(0, 4)) {
  const t = bodyWaveTimes(table, p.d, p.z);
  console.log(`  z ${p.z} d ${p.d}: P exact ${p.P.toFixed(1)} app ${t.P.toFixed(1)}; S exact ${p.S.toFixed(1)} app ${t.S.toFixed(1)}; S-P app ${(t.S - t.P).toFixed(1)}`);
}
// Sand Point geometry and the docs' S-P inversions
const dSand = distanceDeg(54.5652, -160.4689, 39.18233, -111.64467);
console.log(`Sand Point -> SGU distanceDeg = ${dSand.toFixed(3)}; app S-P 336 s -> ${distanceFromSP(table, 336, 38).toFixed(2)} deg; 346 s -> ${distanceFromSP(table, 346, 38).toFixed(2)} deg; 360 s at 33 km -> ${distanceFromSP(table, 360, 33).toFixed(2)} deg`);
const sw = surfaceWaveWindow(dSand);
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
console.log(`surface-wave window at SGU: ${mmss(sw.startSec)}-${mmss(sw.endSec)}, peak (3.7 km/s) ${mmss(sw.peakSec)}`);

// Monotonicity of the table S - P (bisection assumption) on a 0.05 deg grid, every depth
for (const z of [0, 10, 33, 70, 150, 300, 500, 700, 38, 250]) {
  let prev = -Infinity, bad = 0; let minSlope = Infinity, at = 0;
  for (let d = 0.5; d <= 100; d += 0.05) {
    const t = bodyWaveTimes(table, d, z); const sp = t.S - t.P;
    if (sp < prev - 1e-9) bad++;
    const t2 = bodyWaveTimes(table, d + 1, z);
    const slope = (t2.S - t2.P) - sp;
    if (d >= 20 && d <= 99 && slope < minSlope) { minSlope = slope; at = d; }
    prev = sp;
  }
  console.log(`depth ${z}: S-P decreasing steps in 0.5-100 deg: ${bad}; smallest d(S-P)/dDelta in 20-99 deg: ${minSlope.toFixed(2)} s/deg at ${at.toFixed(1)} deg`);
}
// The table's S beyond 83.5 deg is SKS: what happens when a student picks direct S?
console.log('depth 33: distance, table S phase, direct-S minus P, table (SKS) S-P, app distance from the direct-S S-P:');
for (const r of X.direct) {
  const t = bodyWaveTimes(table, r.d, 33);
  const spDirect = r.S - r.P;
  console.log(`  ${r.d} deg: table S ${t.Sphase} P ${t.Pphase}; direct S-P ${spDirect.toFixed(1)} s, table S-P ${(t.S - t.P).toFixed(1)} s -> distanceFromSP(direct) = ${distanceFromSP(table, spDirect, 33).toFixed(1)} deg`);
}
// What the reveal shows as the "Earth model P" across the shadow zone
for (const d of [100, 110, 120, 130, 140, 145, 150, 158, 160]) {
  const t = bodyWaveTimes(table, d, 33);
  console.log(`  ${d} deg: model P ${mmss(t.P)} (${t.Pphase}), model S ${mmss(t.S)} (${t.Sphase}); inPShadow=${inPShadow(d)}`);
}
