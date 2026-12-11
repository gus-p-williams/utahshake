// Wadati diagrams from real Utah picks: the check behind planning/plan-wadati.md (session
// P8-wadati, 2026-12-10; version 2, 2026-12-11, after M1's review). Rerunnable; nothing in the
// apps reads it.
//
//   node tools/wadati-check/wadati-check.mjs          every check, writes wadati-check.json
//   node tools/wadati-check/wadati-check.mjs --pairs  also print every station pair
//
// The Wadati diagram: at each station with both a P and an S pick, plot S − P (y) against the
// P arrival time (x). If Vp/Vs is the same along every path, the points fall on the line
//   tS − tP = (Vp/Vs − 1)(tP − t0)
// so the slope is Vp/Vs − 1 and the line reaches S − P = 0 at the origin time t0. No location,
// no wave speeds, no station positions (positions are used here only to report distances).
//
// The fit: ordinary least squares of S − P on tP (lib/linefit.js fitLine, the app's own).
// "Robust": the same, after leaving out, one at a time, any point more than 1 s from the line
// fitted to the others (only with 4 or more points; at most a quarter of them).
// "Leave-one-out range": refit with each station left out in turn (3 or more points); the
// lowest and highest origin time and ratio.
//
// Events: 34. The 33 of tools/quake-explorer/data/magnitude-events.json (23 training and 10
// holdout; D17's S − P check used the same list), plus the Enterprise M3.4 uu80164656 of decision
// D9. One of the 34 is a quarry blast (uu80161881), reported on its own, so 33 quakes. For each:
// the ComCat location and origin time, and the
// UUSS analysts' picks from the event's phase-data QuakeML (the file the apps read, through the
// app's EarthScopeUSGSSource; cached on disk by node-setup.mjs). Every station with both picks
// counts, whatever its network or sensor: the Wadati diagram needs no position.
//
// Checks:
//   1. Each quake: Wadati with the analysts' picks; t0 against UUSS's origin time; Vp/Vs; the
//      leave-one-out range; the pooled ratio; the nearest station's P time against the error;
//      the median P travel time (how far an error in the slope moves the crossing).
//   2. Each station's own ratio tS / tP measured from UUSS's origin time, by distance: does
//      Vp/Vs change with distance, or is the growth of k (D17) a growth of Vp?
//   3. The offline samples: Quake Locator's (3 stations) and Quake Explorer's Junction and
//      Magna, with the computer's picks added where the analysts made none (to 300-400 km):
//      what happens where the first P is Pn?
//   4. How many stations: random subsets (2–6) of the quakes with 8 or more pairs, against the
//      quake's own all-station line and against UUSS's origin time.
//   5. Student-rough picks: S moved at random by up to ±0.1, 0.2, 0.3 or 0.5 s (P by up to
//      ±0.05 s), 2,000 tries each, seeded; and every S 0.3 s late (a consistent error).
//   6. Far stations (to 320 km) for six quakes: the analysts' picks; where they had none, P by
//      the computer on the vertical (lib/picker.js aicPick, SNR ≥ 5) and S on the horizontals
//      (SNR ≥ 3); a simple two-layer model of where a Pn-with-Sg point lands, and the same
//      arithmetic for UUSS's Wasatch Front model. Downloads waveforms (EarthScope). Also the 10
//      stations Quake Locator loads for Junction, Kanosh M3.3 and Enterprise, and why some of
//      them give no pair.
//   7. Vp/Vs held fixed (1.70, 1.73, the apps' 1.758): each station's own origin time.
import fs from 'node:fs';
import path from 'node:path';
import { app, root, parseArgs, table as tableOf, networkRequests } from '../quake-explorer/node-setup.mjs';
import { sampleSource } from '../quake-explorer/clear-s.mjs';

const args = parseArgs();
const { EarthScopeUSGSSource } = await app('data/earthscope-usgs.js');
const { fitLine } = await app('lib/linefit.js');
const { distanceKm } = await app('lib/geo.js');

const KM_PER_DEG = 111.195;
const table = (rows) => tableOf(rows, [...new Set(rows.flatMap((r) => Object.keys(r)))]);
const r2 = (x) => Math.round(x * 100) / 100;
const r3 = (x) => Math.round(x * 1000) / 1000;
const median = (a) => {
  const s = [...a].filter(Number.isFinite).sort((x, y) => x - y);
  return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : NaN;
};
const quantile = (a, q) => {
  const s = [...a].filter(Number.isFinite).sort((x, y) => x - y);
  return s.length ? s[Math.min(s.length - 1, Math.round(q * (s.length - 1)))] : NaN;
};
/** Seeded random numbers (mulberry32), so the tables don't change between runs. */
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------------------------------------
// The Wadati fit (what a lib/wadati.js would hold)

/**
 * Wadati line through points {tP, tS} (seconds on any one clock).
 * @returns {{n, vpvs, vpvsSE, t0, t0SE, rms, maxRes, slope, intercept}} t0 on the same clock;
 *   SEs NaN with fewer than 3 points
 */
export function wadatiFit(points) {
  const xs = points.map((p) => p.tP);
  const ys = points.map((p) => p.tS - p.tP);
  const f = fitLine(xs, ys);
  const n = xs.length;
  const mx = xs.reduce((s, x) => s + x, 0) / n;
  const sxx = xs.reduce((s, x) => s + (x - mx) ** 2, 0);
  const t0 = -f.intercept / f.slope;
  const s = n > 2 ? Math.sqrt(f.sse / (n - 2)) : NaN;
  // Where a fitted line crosses y = 0 (inverse prediction): SE ≈ s/|b| · sqrt(1/n + (x0 − x̄)²/Sxx)
  const t0SE = (s / Math.abs(f.slope)) * Math.sqrt(1 / n + (t0 - mx) ** 2 / sxx);
  const res = xs.map((x, i) => ys[i] - (f.intercept + f.slope * x));
  return { n, vpvs: 1 + f.slope, vpvsSE: f.slopeSE, t0, t0SE, rms: f.rms,
    maxRes: Math.max(...res.map(Math.abs)), slope: f.slope, intercept: f.intercept, res };
}

/** Leave out, one at a time, points more than limitSec from the line through the others. */
export function robustWadati(points, { limitSec = 1, minN = 4 } = {}) {
  let pts = [...points];
  const dropped = [];
  while (pts.length >= minN && dropped.length < Math.floor(points.length / 4)) {
    let worst = -1;
    let worstRes = 0;
    pts.forEach((p, i) => {
      const others = pts.filter((_, j) => j !== i);
      const f = wadatiFit(others);
      const res = Math.abs((p.tS - p.tP) - (f.intercept + f.slope * p.tP));
      if (res > worstRes) { worstRes = res; worst = i; }
    });
    if (worstRes <= limitSec) break;
    dropped.push({ ...pts[worst], res: worstRes });
    pts = pts.filter((_, j) => j !== worst);
  }
  return { fit: wadatiFit(pts), dropped };
}

/** Refit with each point left out in turn (3 or more points): the range of t0 and Vp/Vs. */
export function leaveOneOut(points) {
  if (points.length < 3) return null;
  const fits = [];
  points.forEach((_, i) => {
    try { fits.push(wadatiFit(points.filter((__, j) => j !== i))); } catch { /* two P times equal */ }
  });
  const ok = fits.filter((f) => Number.isFinite(f.t0));
  if (!ok.length) return null;
  const t0s = ok.map((f) => f.t0);
  const rs = ok.map((f) => f.vpvs);
  return { t0: [Math.min(...t0s), Math.max(...t0s)], vpvs: [Math.min(...rs), Math.max(...rs)] };
}

// ---------------------------------------------------------------------------------------------
// Picks with distances, from the phase-data QuakeML

/** Picks with the arrival's distance (degrees) and weight, keyed like lib/fdsn.js picksByStation. */
function stationPairs(xml) {
  const arr = new Map();
  for (const m of xml.matchAll(/<arrival\b[\s\S]*?<\/arrival>/g)) {
    const id = /<pickID>([^<]+)<\/pickID>/.exec(m[0])?.[1].trim();
    if (!id || arr.has(id)) continue;
    arr.set(id, {
      phase: /<phase>([^<]+)<\/phase>/.exec(m[0])?.[1].trim() || '',
      deg: Number(/<distance>([^<]+)<\/distance>/.exec(m[0])?.[1]),
      weight: Number(/<timeWeight>([^<]+)<\/timeWeight>/.exec(m[0])?.[1]),
      residual: Number(/<timeResidual>([^<]+)<\/timeResidual>/.exec(m[0])?.[1]),
    });
  }
  const byStation = {};
  for (const m of xml.matchAll(/<pick\s+publicID="([^"]+)"[^>]*>([\s\S]*?)<\/pick>/g)) {
    const a = arr.get(m[1]);
    const time = /<time>\s*<value>([^<]+)<\/value>/.exec(m[2]);
    const wf = /<waveformID\b([^>]*)\/?>/.exec(m[2]);
    if (!a || !time || !wf) continue;
    const attr = (name) => (new RegExp(`${name}="([^"]*)"`).exec(wf[1]) || [])[1] || '';
    const ph = a.phase.toUpperCase().startsWith('S') ? 'S' : a.phase.toUpperCase().startsWith('P') ? 'P' : null;
    if (!ph) continue;
    const iso = time[1].trim();
    const key = `${attr('networkCode')}.${attr('stationCode')}`;
    byStation[key] ||= { key, cha: {} };
    if (byStation[key][ph] === undefined) {
      byStation[key][ph] = Date.parse(/[zZ]|[+-]\d\d:?\d\d$/.test(iso) ? iso : iso + 'Z');
      byStation[key].km = a.deg * KM_PER_DEG;
      byStation[key].cha[ph] = attr('channelCode');
      byStation[key][`w${ph}`] = a.weight;
    }
  }
  return byStation;
}

// ---------------------------------------------------------------------------------------------
// 1. Every quake, analysts' picks

const evFile = path.join(root, 'tools/quake-explorer/data/magnitude-events.json');
const evList = JSON.parse(fs.readFileSync(evFile, 'utf8'));
const EVENTS = [
  ...evList.training.map((e) => ({ id: e.id, set: 'training', cluster: e.cluster })),
  ...evList.holdout.map((e) => ({ id: e.id, set: 'holdout', cluster: e.id })),
  { id: 'uu80164656', set: 'D9', cluster: 'Enterprise' },
];
const NAMED = { uu80162166: 'Junction', uu80137056: 'Kanosh M3.3', uu80164656: 'Enterprise',
  uu60363602: 'Magna', uu80161881: 'Leamington blast' };

const src = new EarthScopeUSGSSource();
const quakes = [];
const allPairs = [];
for (const e of EVENTS) {
  const ev = await src.getEvent(e.id);
  const pd = await src._phaseDataXml(e.id);
  const st = pd ? stationPairs(pd.xml) : {};
  const pairs = Object.values(st)
    .filter((p) => p.P !== undefined && p.S !== undefined && p.S > p.P)
    .map((p) => ({ key: p.key, km: p.km, tP: (p.P - ev.timeMs) / 1000, tS: (p.S - ev.timeMs) / 1000,
      chaP: p.cha.P, chaS: p.cha.S }))
    .sort((a, b) => a.tP - b.tP);
  const blast = ev.eventType !== 'earthquake';
  const q = { id: e.id, name: NAMED[e.id] || ev.place, set: e.set, cluster: e.cluster, mag: ev.mag,
    depthKm: r2(ev.depthKm), blast, nP: Object.values(st).filter((p) => p.P !== undefined).length,
    pairs };
  if (pairs.length >= 2) {
    q.fit = wadatiFit(pairs);
    q.robust = robustWadati(pairs);
    q.loo = leaveOneOut(pairs);
  }
  quakes.push(q);
  for (const p of pairs) allPairs.push({ id: e.id, blast, depthKm: ev.depthKm, ...p });
}

const fmt = (q, f = q.fit) => ({
  quake: q.name.slice(0, 26), M: q.mag?.toFixed(1), depth: q.depthKm, 'P picks': q.nP, pairs: q.pairs.length,
  km: q.pairs.length ? `${Math.round(Math.min(...q.pairs.map((p) => p.km)))}-${Math.round(Math.max(...q.pairs.map((p) => p.km)))}` : '',
  'Vp/Vs': f ? f.vpvs.toFixed(3) : '', '±': f && Number.isFinite(f.vpvsSE) ? f.vpvsSE.toFixed(3) : '',
  't0 - UUSS (s)': f ? f.t0.toFixed(2) : '', '± ': f && Number.isFinite(f.t0SE) ? f.t0SE.toFixed(2) : '',
  'rms (s)': f && f.n > 2 ? f.rms.toFixed(2) : '',
});
console.log(`1. Wadati with the UUSS analysts' picks: ${quakes.length} events ` +
  `(${quakes.filter((q) => q.blast).length} blast), ${allPairs.filter((p) => !p.blast).length} quake pairs`);
console.log(table(quakes.map((q) => fmt(q))));

const eq = quakes.filter((q) => !q.blast && q.fit);
const eq3 = eq.filter((q) => q.pairs.length >= 3);
const summarize = (list, pick = (q) => q.fit) => ({
  quakes: list.length,
  'median Vp/Vs': median(list.map((q) => pick(q).vpvs)).toFixed(3),
  'middle half': `${quantile(list.map((q) => pick(q).vpvs), 0.25).toFixed(2)}-${quantile(list.map((q) => pick(q).vpvs), 0.75).toFixed(2)}`,
  'median |t0 - UUSS|': median(list.map((q) => Math.abs(pick(q).t0))).toFixed(2),
  '90% |t0 - UUSS|': quantile(list.map((q) => Math.abs(pick(q).t0)), 0.9).toFixed(2),
  'median t0 - UUSS': median(list.map((q) => pick(q).t0)).toFixed(2),
  'median rms': median(list.filter((q) => pick(q).n > 2).map((q) => pick(q).rms)).toFixed(2),
});
const sumRows = [
  { set: 'quakes with 2+ pairs', ...summarize(eq) },
  { set: 'quakes with 3+ pairs', ...summarize(eq3) },
  { set: '3+ pairs, robust', ...summarize(eq3, (q) => q.robust.fit) },
  { set: 'quakes with 5+ pairs', ...summarize(eq.filter((q) => q.pairs.length >= 5)) },
];
console.log(table(sumRows));
const droppedAny = eq3.filter((q) => q.robust.dropped.length);
console.log(`Robust rule left out a point at ${droppedAny.length} quakes: ` +
  droppedAny.map((q) => `${q.name.slice(0, 18)} ${q.robust.dropped.map((d) => `${d.key} (${d.res.toFixed(1)} s)`).join(', ')}`).join('; '));

// Pooled: every quake's pairs, each on its own clock, one shared slope (a line per quake, one ratio)
function pooledVpVs(list) {
  // Fit y = a_q + b·x_q with a separate intercept per quake: center x and y within each quake.
  let sxy = 0, sxx = 0;
  for (const q of list) {
    const mx = q.pairs.reduce((s, p) => s + p.tP, 0) / q.pairs.length;
    const my = q.pairs.reduce((s, p) => s + (p.tS - p.tP), 0) / q.pairs.length;
    for (const p of q.pairs) { sxx += (p.tP - mx) ** 2; sxy += (p.tP - mx) * ((p.tS - p.tP) - my); }
  }
  return 1 + sxy / sxx;
}
const pooled = pooledVpVs(eq);
console.log(`Pooled Vp/Vs (one ratio, a line per quake, ${eq.length} quakes): ${pooled.toFixed(3)}`);

// How close the nearest station was (its P time), against the origin-time error
const nearestP = (q) => Math.min(...q.pairs.map((p) => p.tP));
const nearRows = [['nearest P within 4 s', (q) => nearestP(q) < 4], ['nearest P 4 s or later', (q) => nearestP(q) >= 4]]
  .map(([set, test]) => {
    const list = eq3.filter(test);
    return { set, quakes: list.length, 'median |t0 - UUSS|': median(list.map((q) => Math.abs(q.fit.t0))).toFixed(2),
      'worst': Math.max(...list.map((q) => Math.abs(q.fit.t0))).toFixed(2) };
  });
console.log('Quakes with 3+ pairs, by how soon P reached the nearest station:');
console.log(table(nearRows));

// The trade-off: a slope off by 0.05 moves the crossing by (mean tP − t0) × 0.05 ÷ slope
const meanTP = eq3.map((q) => q.pairs.reduce((s, p) => s + p.tP, 0) / q.pairs.length);
const lever = eq3.map((q, i) => ((meanTP[i] - q.fit.t0) * 0.05) / q.fit.slope);
const tradeoff = { quakes: eq3.length, 'median mean P travel time (s)': r2(median(meanTP)),
  'median t0 shift for a slope off by 0.05 (s)': r2(median(lever)) };
console.log(`Trade-off (3+ pairs): ${JSON.stringify(tradeoff)}`);

// Leave-one-out ranges: does the range hold UUSS's origin time, and how wide is it?
const looRows = [[3, 4], [5, 99]].map(([a, b]) => {
  const list = eq.filter((q) => q.pairs.length >= a && q.pairs.length <= b && q.loo);
  const width = list.map((q) => q.loo.t0[1] - q.loo.t0[0]);
  return { pairs: b === 99 ? `${a}+` : `${a}-${b}`, quakes: list.length,
    'range holds UUSS (0)': list.filter((q) => q.loo.t0[0] <= 0 && q.loo.t0[1] >= 0).length,
    'median width (s)': median(width).toFixed(2), 'widest (s)': Math.max(...width).toFixed(2),
    'median Vp/Vs width': median(list.map((q) => q.loo.vpvs[1] - q.loo.vpvs[0])).toFixed(3) };
});
console.log('Leave-one-out ranges of the origin time (analysts\' picks):');
console.log(table(looRows));
console.log(table(eq.filter((q) => NAMED[q.id] || q.robust.dropped.length).filter((q) => q.loo).map((q) => ({
  quake: q.name.slice(0, 26), pairs: q.pairs.length, 't0': q.fit.t0.toFixed(2),
  'loo t0': `${q.loo.t0[0].toFixed(2)} to ${q.loo.t0[1].toFixed(2)}`, 'loo Vp/Vs': `${q.loo.vpvs[0].toFixed(2)}-${q.loo.vpvs[1].toFixed(2)}` }))));

// ---------------------------------------------------------------------------------------------
// 2. Each station's ratio tS / tP from UUSS's origin time, by distance

const BANDS = [[0, 20], [20, 50], [50, 100], [100, 220]];
const ratioRows = BANDS.map(([a, b]) => {
  const ps = allPairs.filter((p) => !p.blast && p.km >= a && p.km < b && p.tP > 1);
  return { km: `${a}-${b}`, pairs: ps.length, 'median tS/tP': ps.length ? median(ps.map((p) => p.tS / p.tP)).toFixed(3) : '',
    'middle half': ps.length ? `${quantile(ps.map((p) => p.tS / p.tP), 0.25).toFixed(2)}-${quantile(ps.map((p) => p.tS / p.tP), 0.75).toFixed(2)}` : '',
    'median km/s P (hypocentral ÷ tP)': ps.length ? median(ps.map((p) => Math.hypot(p.km, Math.max(0, p.depthKm)) / p.tP)).toFixed(2) : '' };
});
console.log('\n2. Each station\'s own ratio, timed from UUSS\'s origin (quake pairs; tP > 1 s):');
console.log(table(ratioRows));

// ---------------------------------------------------------------------------------------------
// 3. Offline samples, with computer picks

const offline = [];
async function sampleCase(list, id, label, { computer = false } = {}) {
  const s = sampleSource(list);
  const ev = await s.getEvent(id);
  const stations = await s.getStations({ lat: ev.lat, lon: ev.lon, maxKm: 1000, atMs: ev.timeMs });
  const pos = new Map(stations.map((x) => [`${x.net}.${x.sta}`, x]));
  const dir = list === 'samples' ? id : { uu80162166: 'qe-junction', uu60363602: 'qe-magna' }[id];
  const read = (f) => JSON.parse(fs.readFileSync(path.join(root, 'docs/app/data/samples', dir, f), 'utf8'));
  const by = {};
  const add = (p, who) => {
    const ph = p.phase.toUpperCase().startsWith('S') ? 'S' : 'P';
    const k = `${p.net}.${p.sta}`;
    by[k] ||= { key: k };
    if (by[k][ph] === undefined) { by[k][ph] = p.timeMs; by[k][`${ph}by`] = who; }
  };
  for (const p of read('picks.json')) add(p, 'analyst');
  if (computer && fs.existsSync(path.join(root, 'docs/app/data/samples', dir, 'computer-picks.json'))) {
    for (const p of read('computer-picks.json')) add(p, 'computer');
  }
  const pairs = Object.values(by).filter((p) => p.P !== undefined && p.S !== undefined && p.S > p.P)
    .map((p) => {
      const x = pos.get(p.key);
      return { key: p.key, km: x ? distanceKm(ev.lat, ev.lon, x.lat, x.lon) : NaN,
        tP: (p.P - ev.timeMs) / 1000, tS: (p.S - ev.timeMs) / 1000, by: `${p.Pby[0]}${p.Sby[0]}` };
    })
    .sort((a, b) => a.tP - b.tP);
  return { label, id, depthKm: ev.depthKm, pairs };
}
const cases = [
  await sampleCase('samples', 'uu80162166', 'Quake Locator offline sample (analysts)'),
  await sampleCase('explorer', 'uu80162166', 'QE Junction, analysts + computer', { computer: true }),
  await sampleCase('explorer', 'uu60363602', 'QE Magna, analysts only'),
  await sampleCase('explorer', 'uu60363602', 'QE Magna, analysts + computer', { computer: true }),
];
console.log('\n3. Offline samples (by: a = analyst, c = computer; P then S):');
const caseRows = [];
for (const c of cases) {
  const near = c.pairs.filter((p) => p.km < 150);
  const far = c.pairs.filter((p) => p.km >= 150);
  const fAll = c.pairs.length >= 2 ? wadatiFit(c.pairs) : null;
  const fNear = near.length >= 2 ? wadatiFit(near) : null;
  const rob = c.pairs.length >= 4 ? robustWadati(c.pairs) : null;
  const loo = leaveOneOut(near.length >= 3 ? near : c.pairs);
  // far points against the near line
  const farRes = fNear ? far.map((p) => (p.tS - p.tP) - (fNear.intercept + fNear.slope * p.tP)) : [];
  const row = { sample: c.label, pairs: c.pairs.length, 'near (<150 km)': near.length,
    'Vp/Vs all': fAll?.vpvs.toFixed(3) ?? '', 't0 all': fAll?.t0.toFixed(2) ?? '', 'rms all': fAll && fAll.n > 2 ? fAll.rms.toFixed(2) : '',
    'Vp/Vs near': fNear?.vpvs.toFixed(3) ?? '', 't0 near': fNear?.t0.toFixed(2) ?? '',
    'robust Vp/Vs': rob?.fit.vpvs.toFixed(3) ?? '', 'robust t0': rob?.fit.t0.toFixed(2) ?? '', 'left out': rob?.dropped.map((d) => d.key.split('.')[1]).join(' ') ?? '',
    'leave-one-out t0 (near)': loo ? `${loo.t0[0].toFixed(2)} to ${loo.t0[1].toFixed(2)}` : '',
    'leave-one-out Vp/Vs (near)': loo ? `${loo.vpvs[0].toFixed(2)}-${loo.vpvs[1].toFixed(2)}` : '',
    'far: median S-P above near line (s)': farRes.length ? median(farRes).toFixed(2) : '' };
  caseRows.push(row);
  offline.push({ ...row, points: c.pairs.map((p) => [p.key, r2(p.km), r3(p.tP), r3(p.tS), p.by]) });
  if (args.pairs || c.label.includes('computer')) {
    console.log(`  ${c.label}:`);
    console.log(table(c.pairs.map((p) => ({ sta: p.key, km: p.km.toFixed(0), tP: p.tP.toFixed(2), 'S-P': (p.tS - p.tP).toFixed(2),
      by: p.by, 'tS/tP': (p.tS / p.tP).toFixed(3),
      'res near line': fNear ? ((p.tS - p.tP) - (fNear.intercept + fNear.slope * p.tP)).toFixed(2) : '' }))));
  }
}
console.log(table(caseRows));

// The offline sample with the Quake Locator card's extra stations: the analysts' P (picks.json)
// and the S times in the card's answer key ("Students' own S picks", a computer check made for
// that key, rounded: DWU about 20.1 s, SGU about 34.0, TMU about 41.4 after the origin).
const CARD_S = { 'UU.DWU': 20.1, 'UU.SGU': 34.0, 'UU.TMU': 41.4 };
const samplePicks = JSON.parse(fs.readFileSync(path.join(root, 'docs/app/data/samples/uu80162166/picks.json'), 'utf8'));
const sampleEv = await sampleSource('samples').getEvent('uu80162166');
const cardPts = Object.fromEntries(Object.entries(CARD_S).map(([k, s]) => {
  const p = samplePicks.find((x) => `${x.net}.${x.sta}` === k && x.phase.toUpperCase().startsWith('P'));
  return [k, { key: k, tP: (p.timeMs - sampleEv.timeMs) / 1000, tS: s }];
}));
const cardRows = [['the three (MTPU, TCRU, WCU)', []], ['+ DWU', ['UU.DWU']], ['+ SGU', ['UU.SGU']],
  ['+ DWU + SGU', ['UU.DWU', 'UU.SGU']], ['+ DWU + SGU + TMU', ['UU.DWU', 'UU.SGU', 'UU.TMU']]].map(([label, add]) => {
  const pts = [...cases[0].pairs, ...add.map((k) => cardPts[k])];
  const f = wadatiFit(pts);
  const loo = leaveOneOut(pts);
  // the added station's S half a second either way (the card's "half a second either way")
  const swing = add.length ? [-0.5, 0.5].map((d) => wadatiFit(pts.map((p, i) => (i === pts.length - 1 ? { ...p, tS: p.tS + d } : p))).t0) : [];
  return { stations: label, n: pts.length, 'Vp/Vs': f.vpvs.toFixed(3), 't0 - UUSS (s)': f.t0.toFixed(2),
    'leave-one-out t0': `${loo.t0[0].toFixed(2)} to ${loo.t0[1].toFixed(2)}`, 'leave-one-out Vp/Vs': `${loo.vpvs[0].toFixed(2)}-${loo.vpvs[1].toFixed(2)}`,
    'last S ±0.5 s: t0': swing.length ? `${swing[0].toFixed(2)} / ${swing[1].toFixed(2)}` : '' };
});
console.log('The offline sample with the card\'s extra stations (S from its answer key):');
console.log(table(cardRows));

// ---------------------------------------------------------------------------------------------
// 4. How many stations: random subsets

// No 8-station row: 3 of the 7 quakes have exactly 8 pairs, so it would be their own fit.
const SUBSET_N = [2, 3, 4, 5, 6];
const rich = eq.filter((q) => q.pairs.length >= 8);
const rand = rng(20261210);
const subsetRows = [];
for (const n of SUBSET_N) {
  const dt = [], dr = [], du = [];
  for (const q of rich) {
    for (let k = 0; k < 300; k++) {
      const pick = [...q.pairs].map((p) => [rand(), p]).sort((a, b) => a[0] - b[0]).slice(0, n).map((x) => x[1]);
      let f;
      try { f = wadatiFit(pick); } catch { continue; } // two stations with the same P time
      if (!Number.isFinite(f.t0)) continue;
      dt.push(Math.abs(f.t0 - q.fit.t0));
      dr.push(Math.abs(f.vpvs - q.fit.vpvs));
      du.push(Math.abs(f.t0));
    }
  }
  subsetRows.push({ stations: n, 'median |t0 change| (s)': median(dt).toFixed(2), '90% (s)': quantile(dt, 0.9).toFixed(2),
    'median |Vp/Vs change|': median(dr).toFixed(3), '90%': quantile(dr, 0.9).toFixed(3),
    'median |t0 - UUSS| (s)': median(du).toFixed(2), '90% |t0 - UUSS| (s)': quantile(du, 0.9).toFixed(2) });
}
subsetRows.push({ stations: `all (${Math.min(...rich.map((q) => q.pairs.length))}-${Math.max(...rich.map((q) => q.pairs.length))})`,
  'median |t0 change| (s)': '0.00', '90% (s)': '0.00', 'median |Vp/Vs change|': '0.000', '90%': '0.000',
  'median |t0 - UUSS| (s)': median(rich.map((q) => Math.abs(q.fit.t0))).toFixed(2),
  '90% |t0 - UUSS| (s)': quantile(rich.map((q) => Math.abs(q.fit.t0)), 0.9).toFixed(2) });
console.log(`\n4. Random subsets of the ${rich.length} quakes with 8+ pairs (${rich.map((q) => q.name.slice(0, 14)).join(', ')}), ` +
  '300 per quake, against the fit with all their pairs and against UUSS\'s origin time:');
console.log(table(subsetRows));

// ---------------------------------------------------------------------------------------------
// 5. Student-rough picks

const NOISE = [0, 0.1, 0.2, 0.3, 0.5];
const studentCases = [
  { label: 'Quake Locator offline sample, 3 stations', pts: cases[0].pairs },
  ...['uu80137056', 'uu80164656', 'uu80156586'].map((id) => {
    const q = quakes.find((x) => x.id === id);
    return { label: `${q.name} (${q.pairs.length} pairs, analysts)`, pts: q.pairs };
  }),
  { label: 'QE Junction within 150 km (analysts + computer)', pts: cases[1].pairs.filter((p) => p.km < 150) },
];
const noiseRows = [];
const rand2 = rng(7);
for (const c of studentCases) {
  const base = wadatiFit(c.pts);
  for (const e of NOISE) {
    const dt = [], dr = [];
    for (let k = 0; k < (e ? 2000 : 1); k++) {
      const pts = c.pts.map((p) => ({ tP: p.tP + (e ? (rand2() * 2 - 1) * 0.05 : 0), tS: p.tS + (rand2() * 2 - 1) * e }));
      const f = wadatiFit(pts);
      dt.push(Math.abs(f.t0)); dr.push(Math.abs(f.vpvs - base.vpvs));
    }
    noiseRows.push({ case: c.label, n: c.pts.length, 'S off by up to': `±${e.toFixed(1)} s`,
      'median |t0 - UUSS| (s)': median(dt).toFixed(2), '90% (s)': quantile(dt, 0.9).toFixed(2),
      'median |Vp/Vs change|': median(dr).toFixed(3), '90%': quantile(dr, 0.9).toFixed(3) });
  }
}
console.log('\n5. Student-rough picks (S moved at random by up to ± the amount, P by up to ±0.05 s; 2,000 tries):');
console.log(table(noiseRows));
// A consistent error does not average out: every S 0.3 s late raises every point by 0.3 s, so
// the slope stays and the crossing moves 0.3 ÷ slope earlier, whatever the number of stations.
const biasRows = studentCases.map((c) => {
  const base = wadatiFit(c.pts);
  const late = wadatiFit(c.pts.map((p) => ({ tP: p.tP, tS: p.tS + 0.3 })));
  return { case: c.label, n: c.pts.length, 't0 - UUSS, own picks': base.t0.toFixed(2),
    'every S 0.3 s late': late.t0.toFixed(2), 'moved by': (late.t0 - base.t0).toFixed(2),
    'Vp/Vs': `${base.vpvs.toFixed(3)} -> ${late.vpvs.toFixed(3)}` };
});
console.log('Every S picked 0.3 s late (a consistent error):');
console.log(table(biasRows));

// ---------------------------------------------------------------------------------------------
// 6. Far stations: the analysts' P (Pn where Pn comes first) with the computer's S on the
//    horizontals (the big S a student would pick), out to 320 km

const { chooseChannels, dataselectPostBody } = await app('lib/fdsn.js');
const { parseMiniseed } = await app('data/mseed.js');
const { filteredData } = await app('data/filters.js');
const { aicPick, searchWindow } = await app('lib/picker.js');
const { isFlat } = await app('lib/signal.js');
const FAR_EVENTS = ['uu80162166', 'uu80137056', 'uu80164656', 'uu80131546', 'uu80068651', 'uu60555582'];
const { selectStations } = await app('lib/stations.js');
const { picksByStation, pickRanks } = await app('lib/fdsn.js');
const { WAVE_RACE: W, SCHOOLS } = await app('config.js');
const qlRows = [];
const FAR_KM = 320;
const farRows = [];
const farPoints = {};
for (const id of FAR_EVENTS) {
  const ev = await src.getEvent(id);
  const { xml } = await src._phaseDataXml(id);
  const st = stationPairs(xml);
  const stations = await src.getStations({ lat: ev.lat, lon: ev.lon, maxKm: FAR_KM, atMs: ev.timeMs });
  const startMs = ev.timeMs - 10_000;
  const endMs = ev.timeMs + 130_000;
  const want = [];
  const why = {}; // why a station gives no pair
  for (const s of stations) {
    const a = st[`${s.net}.${s.sta}`] || {};
    const ch = chooseChannels(s);
    if (!ch) { why[`${s.net}.${s.sta}`] = 'no vertical channel'; continue; }
    want.push({ s, ch, a, km: distanceKm(ev.lat, ev.lon, s.lat, s.lon) });
  }
  const reqs = want.flatMap((w) => w.ch.channels.map((cha) => ({ net: w.s.net, sta: w.s.sta, loc: w.ch.loc, cha })));
  const res = await fetch('https://service.earthscope.org/fdsnws/dataselect/1/query', {
    method: 'POST', body: dataselectPostBody(reqs, startMs, endMs), headers: { 'Content-Type': 'text/plain' } });
  const buf = res.status === 200 ? Buffer.from(await res.arrayBuffer()) : Buffer.alloc(0);
  const traces = buf.length ? parseMiniseed(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length), { fromMs: startMs, toMs: endMs }) : [];
  const pts = [];
  for (const w of want) {
    const key = `${w.s.net}.${w.s.sta}`;
    let pSec, whoP = 'analyst';
    if (w.a.P !== undefined) pSec = (w.a.P - ev.timeMs) / 1000;
    else {
      const tr = traces.find((t) => t.sta === w.s.sta && t.cha === w.ch.channels[0]);
      if (!tr || isFlat(tr.data, 50)) { why[key] = 'no vertical data'; continue; }
      const pk = aicPick(filteredData(tr, { lo: 1, hi: 10 }), tr.sampleRate, (tr.startMs - ev.timeMs) / 1000,
        ...searchWindow('P', w.km));
      if (!pk || pk.snr < 5) { why[key] = 'no clear P for the computer'; continue; }
      pSec = pk.tSec; whoP = 'computer';
    }
    let sSec, who = 'analyst', snr = NaN;
    if (w.a.S !== undefined) sSec = (w.a.S - ev.timeMs) / 1000;
    else if (w.ch.channels.length < 2) { why[key] = 'vertical only, and no analyst S'; continue; }
    else {
      let best = null;
      for (const cha of w.ch.channels.slice(1)) {
        const tr = traces.find((t) => t.sta === w.s.sta && t.cha === cha);
        if (!tr || isFlat(tr.data, 50)) continue;
        const win = searchWindow('S', w.km, pSec);
        if (endMs < ev.timeMs + win[1] * 1000) continue;
        const pk = aicPick(filteredData(tr, { lo: 1, hi: 10 }), tr.sampleRate, (tr.startMs - ev.timeMs) / 1000, ...win);
        if (pk && (!best || pk.snr > best.snr)) best = pk;
      }
      if (!best || best.snr < 3) { why[key] = 'no S onset the computer could pick (SNR < 3)'; continue; }
      sSec = best.tSec; who = 'computer'; snr = best.snr;
    }
    if (!(sSec > pSec)) { why[key] = 'S before P'; continue; }
    pts.push({ key: `${w.s.net}.${w.s.sta}`, km: w.km, tP: pSec, tS: sSec, who: `${whoP[0]}${who[0]}`, snr });
  }
  pts.sort((a, b) => a.km - b.km);
  const near = pts.filter((p) => p.km < 150);
  const fNear = near.length >= 3 ? wadatiFit(near) : null;
  const band = (a, b) => pts.filter((p) => p.km >= a && p.km < b)
    .map((p) => (p.tS - p.tP) - (fNear.intercept + fNear.slope * p.tP));
  const name = NAMED[id] || ev.place;
  if (fNear) {
    farRows.push({ quake: name.slice(0, 24), depth: r2(ev.depthKm), 'pairs <150 km': near.length,
      'computer S <150': near.filter((p) => p.who[1] === 'c').length,
      'Vp/Vs <150 km': fNear.vpvs.toFixed(3), 't0 <150 km': fNear.t0.toFixed(2),
      ...Object.fromEntries([[0, 150], [150, 200], [200, 250], [250, 320]].map(([a, b]) => {
        const r = band(a, b);
        return [`${a}-${b} km: n, median res (s)`, r.length ? `${r.length}, ${median(r) >= 0 ? '+' : ''}${median(r).toFixed(2)}` : ''];
      })) });
  }
  farPoints[id] = pts.map((p) => [p.key, r2(p.km), r3(p.tP), r3(p.tS), p.who]);
  // The 10 stations Quake Locator loads for this quake (as wave-race/app.js and D17's sp-constant.mjs)
  if (['uu80162166', 'uu80137056', 'uu80164656'].includes(id)) {
    const cands = await src.getStations({ lat: ev.lat, lon: ev.lon, maxKm: Math.max(W.maxStandInKm, W.maxHelperKm), atMs: ev.timeMs });
    const analyst = picksByStation(await src.getAnalystPicks(id));
    const { stations: chosen } = selectStations(ev, cands, SCHOOLS, { ...W, prefer: pickRanks(analyst) });
    const keys = new Set(chosen.map((c) => `${c.net}.${c.sta}`));
    const ql = pts.filter((p) => keys.has(p.key));
    const aa = ql.filter((p) => p.who === 'aa');
    const f = ql.length >= 2 ? wadatiFit(ql) : null;
    const fa = aa.length >= 2 ? wadatiFit(aa) : null;
    qlRows.push({ quake: name, 'QL stations': chosen.length, 'with P and S': ql.length,
      km: ql.length ? `${Math.round(ql[0].km)}-${Math.round(ql[ql.length - 1].km)}` : '',
      'Vp/Vs': f ? f.vpvs.toFixed(3) : '', 't0 - UUSS (s)': f ? f.t0.toFixed(2) : '', 'rms (s)': f && f.n > 2 ? f.rms.toFixed(2) : '',
      'leave-one-out t0': (() => { const l = leaveOneOut(ql); return l ? `${l.t0[0].toFixed(2)} to ${l.t0[1].toFixed(2)}` : ''; })(),
      'analysts only: n': aa.length, 'Vp/Vs ': fa ? fa.vpvs.toFixed(3) : '', 't0 ': fa ? fa.t0.toFixed(2) : '',
      stations: ql.map((p) => `${p.key.split('.')[1]}(${p.who})`).join(' '),
      'no pair': chosen.map((c) => `${c.net}.${c.sta}`).filter((k) => !ql.some((p) => p.key === k))
        .map((k) => `${k.split('.')[1]} (${why[k] || 'beyond 320 km'})`).join('; ') });
  }
  if (args.pairs) {
    console.log(`  ${name}:`);
    console.log(table(pts.map((p) => ({ sta: p.key, km: p.km.toFixed(0), tP: p.tP.toFixed(2), 'S-P': (p.tS - p.tP).toFixed(2),
      by: p.who, snr: Number.isFinite(p.snr) ? p.snr.toFixed(1) : '', 'tS/tP': (p.tS / p.tP).toFixed(3),
      res: fNear ? ((p.tS - p.tP) - (fNear.intercept + fNear.slope * p.tP)).toFixed(2) : '' }))));
  }
}
console.log('\n6. Far stations: where the analysts had none, P picked by the computer on the vertical (SNR ≥ 5) and S on ' +
  'the horizontals (SNR ≥ 3); residuals from the Wadati line through the stations within 150 km (+ = S − P larger than the line):');
console.log(table(farRows));
console.log('Quake Locator\'s own 10 stations, S taken wherever it stands out (aa analyst P and S; ac analyst P, computer S):');
console.log(table(qlRows));

// The simple two-layer model of Quake Explorer's reveal (config.js model): where Pn comes first,
// and how far a Pn-with-Sg point sits above the Wadati line (Vp/Vs × how much earlier Pn is).
const M = { vp1: 6.1, vp2: 7.8, vs1: 3.5, vs2: 4.45, crustKm: 37 };
const modelRows = [];
for (const h of [4, 12]) {
  for (const x of [100, 150, 200, 250, 300]) {
    const tPg = Math.hypot(x, h) / M.vp1;
    const tSg = Math.hypot(x, h) / M.vs1;
    const head = (v1, v2) => x / v2 + (2 * M.crustKm - h) * Math.sqrt(1 / v1 ** 2 - 1 / v2 ** 2);
    const tPn = head(M.vp1, M.vp2);
    const tP = Math.min(tPg, tPn);
    const r = M.vp1 / M.vs1;
    const mixed = (tSg - tP) - (r - 1) * tP; // S − P above the line through the origin
    modelRows.push({ 'depth km': h, km: x, 'Pg s': tPg.toFixed(1), 'Pn s': tPn.toFixed(1), 'first P': tPn < tPg ? 'Pn' : 'Pg',
      'Pn + Sg point above the line (s)': tPn < tPg ? mixed.toFixed(1) : '0' });
  }
}
console.log(`Model (QE reveal's crust: Pg ${M.vp1}, Pn ${M.vp2}, Sg ${M.vs1} km/s, Moho ${M.crustKm} km):`);
console.log(table(modelRows));

// The same arithmetic in UUSS's Wasatch Front P model (quake.utah.edu, "Computation of UUSS
// Earthquake Locations: 1981 – 2012"): layer tops 0, 1.4, 15.5, 25.4, 42 km; P 3.4, 5.9, 6.4,
// 7.5, 7.9 km/s. Flat layers; the direct wave approximated by a straight ray in the 5.9 layer
// plus the vertical delay of the top layer. "Lead": how much earlier the first P comes than
// the crustal P (direct or along the 6.4 layer); a point pairing it with the crustal S sits
// about 1.74 × lead above the line (UUSS's Vp/Vs).
const UU = { tops: [0, 1.4, 15.5, 25.4, 42], v: [3.4, 5.9, 6.4, 7.5, 7.9], vpvs: 1.74 };
function uuHead(n, x, h) {
  let t = x / UU.v[n];
  for (let i = 0; i < n; i++) {
    const th = UU.tops[i + 1] - UU.tops[i];
    const above = h >= UU.tops[i + 1] ? th : h > UU.tops[i] ? h - UU.tops[i] : 0; // crossed once
    t += (above + 2 * (th - above)) * Math.sqrt(1 / UU.v[i] ** 2 - 1 / UU.v[n] ** 2);
  }
  return t;
}
const uuDirect = (x, h) => Math.hypot(x, h - UU.tops[1]) / UU.v[1] + UU.tops[1] * Math.sqrt(1 / UU.v[0] ** 2 - 1 / UU.v[1] ** 2);
const uussRows = [];
for (const h of [4, 12]) {
  let from75 = null, fromPn = null;
  for (let x = 20; x <= 400; x += 5) {
    const crustal = Math.min(uuDirect(x, h), uuHead(2, x, h));
    if (from75 === null && uuHead(3, x, h) < crustal) from75 = x;
    if (fromPn === null && uuHead(4, x, h) < Math.min(crustal, uuHead(3, x, h))) fromPn = x;
  }
  const lead = (x) => { const c = Math.min(uuDirect(x, h), uuHead(2, x, h)); return c - Math.min(c, uuHead(3, x, h), uuHead(4, x, h)); };
  uussRows.push({ 'depth km': h, '7.5 km/s P first from (km)': from75, 'Pn (7.9) first from (km)': fromPn,
    ...Object.fromEntries([125, 150, 175, 200, 250, 300].map((x) => [`${x} km: above line (s)`, r2(UU.vpvs * lead(x))])) });
}
console.log('UUSS\'s Wasatch Front model: where a faster deep P comes first, and how far a point pairing it with the crustal S sits above the line:');
console.log(table(uussRows));

// ---------------------------------------------------------------------------------------------
// 7. A fixed ratio: each station gives its own origin time, t0 = tP − (S − P) / (Vp/Vs − 1).
//    The Wadati line with its slope held, slid sideways to fit; one station is enough.

const fixedT0 = (pts, r) => median(pts.map((p) => p.tP - (p.tS - p.tP) / (r - 1)));
const fixedRows = [];
for (const r of [1.70, 1.73, 5.8 / 3.3]) {
  const one = (list) => list.map((q) => Math.abs(fixedT0(q.pairs, r)));
  const eq1 = quakes.filter((q) => !q.blast && q.pairs.length >= 1);
  const row = { 'Vp/Vs held at': r.toFixed(3), quakes: eq1.length,
    'median |t0 - UUSS| (s)': median(one(eq1)).toFixed(2), '90%': quantile(one(eq1), 0.9).toFixed(2),
    'median t0 - UUSS': median(eq1.map((q) => fixedT0(q.pairs, r))).toFixed(2),
    '5+ pairs: median |..|': median(one(eq1.filter((q) => q.pairs.length >= 5))).toFixed(2),
    '90% ': quantile(one(eq1.filter((q) => q.pairs.length >= 5)), 0.9).toFixed(2) };
  for (const qr of qlRows) {
    const pts = (farPoints[Object.keys(NAMED).find((k) => NAMED[k] === qr.quake)] || [])
      .filter((x) => qr.stations.includes(`${x[0].split('.')[1]}(${x[4]})`))
      .map((x) => ({ tP: x[2], tS: x[3] }));
    row[`QL ${qr.quake}`] = pts.length ? fixedT0(pts, r).toFixed(2) : '';
  }
  row['QL offline (3)'] = fixedT0(cases[0].pairs, r).toFixed(2);
  fixedRows.push(row);
}
// with student-rough S picks (±0.3 s), the offline sample's three stations
const rand3 = rng(11);
const fixedNoise = [];
for (const [label, pts] of [['offline sample, 3 stations', cases[0].pairs],
  ['QL Kanosh M3.3, 8 stations', (farPoints.uu80137056 || []).filter((x) => qlRows[1]?.stations.includes(`${x[0].split('.')[1]}(${x[4]})`)).map((x) => ({ tP: x[2], tS: x[3] }))]]) {
  for (const e of [0.3, 0.5]) {
    const fixed = [], free = [];
    for (let k = 0; k < 2000; k++) {
      const noisy = pts.map((p) => ({ tP: p.tP + (rand3() * 2 - 1) * 0.05, tS: p.tS + (rand3() * 2 - 1) * e }));
      fixed.push(Math.abs(fixedT0(noisy, 1.73)));
      free.push(Math.abs(wadatiFit(noisy).t0));
    }
    fixedNoise.push({ case: label, 'S off by up to': `±${e} s`, 'held 1.73: median |t0 - UUSS|': median(fixed).toFixed(2),
      '90%': quantile(fixed, 0.9).toFixed(2), 'free line: median': median(free).toFixed(2), '90% ': quantile(free, 0.9).toFixed(2) });
  }
}
console.log('\n7. Vp/Vs held fixed: each station\'s own origin time (median over the stations), against UUSS\'s:');
console.log(table(fixedRows));
console.log(table(fixedNoise));

if (args.pairs) {
  console.log(table(allPairs.map((p) => ({ id: p.id, sta: p.key, km: p.km.toFixed(1), tP: p.tP.toFixed(2),
    'S-P': (p.tS - p.tP).toFixed(2), 'tS/tP': (p.tS / p.tP).toFixed(3), blast: p.blast ? 'blast' : '' }))));
}

// ---------------------------------------------------------------------------------------------
// Write the data table (deterministic: "made" changes only when a number does)

const outFile = path.join(root, 'tools/wadati-check/wadati-check.json');
const body = {
  about: 'Wadati diagrams (S − P against P arrival time) from University of Utah analysts\' picks, for ' +
    'planning/plan-wadati.md (session P8-wadati). Made by tools/wadati-check/wadati-check.mjs; see its header.',
  source: 'USGS ComCat (https://earthquake.usgs.gov/fdsnws/event/1/): locations, origin times and the UUSS ' +
    '"phase-data" QuakeML (analyst picks and arrival distances). Offline samples in docs/app/data/samples/ ' +
    '(analyst picks and the computer\'s AIC picks). Quakes: tools/quake-explorer/data/magnitude-events.json ' +
    'plus uu80164656 (D9).',
  units: 'times in s after UUSS\'s origin time; t0 = the Wadati origin time minus UUSS\'s (s); km epicentral',
  quakes: quakes.map((q) => ({ id: q.id, name: q.name, set: q.set, mag: q.mag, depthKm: q.depthKm, blast: q.blast,
    pPicks: q.nP, pairs: q.pairs.length,
    fit: q.fit ? { vpvs: r3(q.fit.vpvs), vpvsSE: r3(q.fit.vpvsSE), t0: r2(q.fit.t0), t0SE: r2(q.fit.t0SE), rms: r2(q.fit.rms) } : null,
    robust: q.robust ? { vpvs: r3(q.robust.fit.vpvs), t0: r2(q.robust.fit.t0), leftOut: q.robust.dropped.map((d) => d.key) } : null,
    leaveOneOut: q.loo ? { t0: q.loo.t0.map(r2), vpvs: q.loo.vpvs.map(r3) } : null,
    points: q.pairs.map((p) => [p.key, r2(p.km), r3(p.tP), r3(p.tS)]) })),
  summary: sumRows,
  pooledVpVs: r3(pooled),
  nearestStation: nearRows,
  tradeoff,
  leaveOneOut: looRows,
  ratioByDistance: ratioRows,
  offlineSamples: offline,
  offlineWithCardStations: cardRows,
  subsets: subsetRows,
  studentNoise: noiseRows,
  consistentlyLateS: biasRows,
  farStations: { rows: farRows, points: farPoints, model: modelRows, uussModel: uussRows },
  quakeLocatorStations: qlRows,
  fixedRatio: { rows: fixedRows, noise: fixedNoise },
};
let made = new Date().toISOString().slice(0, 10);
if (fs.existsSync(outFile)) {
  const { made: oldMade, ...old } = JSON.parse(fs.readFileSync(outFile, 'utf8'));
  if (JSON.stringify(old) === JSON.stringify(body)) made = oldMade;
}
fs.writeFileSync(outFile, JSON.stringify({ made, ...body }, null, 1) + '\n');
console.log(`\nwrote ${path.relative(root, outFile)} (${networkRequests()} requests went to the network)`);
