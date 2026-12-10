// How many km of distance per second of S − P? The calibration behind Quake Locator's speeds
// (decision D9; science review 2026-12-04, L6). Rerunnable; no number in the app is tuned here
// without a decision.
//
//   node tools/quake-explorer/sp-constant.mjs            every quake, writes the data table
//   node tools/quake-explorer/sp-constant.mjs --pairs    also print every station pair
//
// The quakes: the 33 of tools/quake-explorer/data/magnitude-events.json (23 "training", 10
// "holdout" chosen by rule from the catalog; see that file), plus the Enterprise M3.4
// (uu80164656), one of D9's three quakes and Quake Locator's first live test. The one quarry
// blast (uu80161881) is listed but left out of every fit.
//
// For each quake, live through the app's EarthScopeUSGSSource (cached by node-setup.mjs): the
// ComCat location, the UUSS analysts' picks (phase-data QuakeML) and the UU stations within
// 220 km (Quake Locator's own station query). A pair is a station where the analysts picked both
// P and S. Its distance is measured from the quake at its catalog depth (the hypocentral
// distance), which is what k × (S − P) estimates (lib/locate.js). The analysts rarely pick S
// beyond about 100 km, so the fits cover the stations within about 100 km; farther, waves dive
// into faster rock and k grows (Reading S − P, "Limits").
//
// Prints:
//   1. k = distance ÷ (S − P), least squares through zero, for all pairs, by set, and by distance
//      band; and the median over quakes of each quake's own k (every quake counted once, so the
//      eight Kanosh quakes don't outvote the rest).
//   2. The options: for each pair of speeds, the epicenter error of Quake Locator's "Find the
//      best epicenter" (lib/locate.js locateGrid, depth 8 km, as the app) using the analysts'
//      S − P at the stations the app loads for that quake (lib/stations.js selectStations, as
//      wave-race/app.js; waveforms not loaded) where they picked both; quakes with at least 3.
//      Also the offline sample (docs/app/data/samples/uu80162166), as students get it.
//
// Writes tools/quake-explorer/data/sp-constant.json (deterministic: "made" changes only when a
// number does): the quakes, every pair, the fits and the options table.
import fs from 'node:fs';
import path from 'node:path';
import { app, root, parseArgs, table as tableOf, networkRequests } from './node-setup.mjs';
import { sampleSource } from './clear-s.mjs';

const args = parseArgs();
const { EarthScopeUSGSSource } = await app('data/earthscope-usgs.js');
const { WAVE_RACE: W, SCHOOLS } = await app('config.js');
const { picksByStation, pickRanks } = await app('lib/fdsn.js');
const { selectStations } = await app('lib/stations.js');
const { distanceKm } = await app('lib/geo.js');
const { kmPerSecond, spToDistanceKm, locateGrid } = await app('lib/locate.js');

const MAX_KM = Math.max(W.maxStandInKm, W.maxHelperKm); // 220 km, Quake Locator's station query
const BANDS = [[0, 20], [20, 50], [50, 100], [100, 150], [150, 220]];
// The options for Gus (L6): Vp stays 5.8 km/s in all but the textbook row.
const OPTIONS = [
  { id: 'now', vp: 5.8, vs: 3.3, note: "Quake Locator's speeds since D9" },
  { id: '7.5', vp: 5.8, vs: 3.27 },
  { id: '7.4', vp: 5.8, vs: 3.25 },
  { id: 'textbook', vp: 6.0, vs: 3.5, note: 'for comparison' },
];

const evFile = path.join(root, 'tools/quake-explorer/data/magnitude-events.json');
const evList = JSON.parse(fs.readFileSync(evFile, 'utf8'));
const EVENTS = [
  ...evList.training.map((e) => ({ id: e.id, set: 'training', cluster: e.cluster })),
  ...evList.holdout.map((e) => ({ id: e.id, set: 'holdout', cluster: e.id })),
  { id: 'uu80164656', set: 'D9', cluster: 'Enterprise' },
];

const table = (rows) => tableOf(rows, [...new Set(rows.flatMap((r) => Object.keys(r)))]);
const r2 = (x) => Math.round(x * 100) / 100;
const median = (a) => {
  const s = [...a].sort((x, y) => x - y);
  return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : NaN;
};
const quantile = (a, q) => {
  const s = [...a].sort((x, y) => x - y);
  return s.length ? s[Math.min(s.length - 1, Math.round(q * (s.length - 1)))] : NaN;
};
/** k through zero (least squares) and the RMS distance misfit at that k. */
function fitK(pairs) {
  let sxy = 0, sxx = 0;
  for (const p of pairs) { sxy += p.sp * p.hypoKm; sxx += p.sp * p.sp; }
  const k = sxy / sxx;
  const rms = Math.sqrt(pairs.reduce((s, p) => s + (p.hypoKm - k * p.sp) ** 2, 0) / pairs.length);
  return { n: pairs.length, k, rms };
}

const src = new EarthScopeUSGSSource();
const quakes = [];
const pairs = [];
const views = new Map(); // id -> { ev, chosen, analyst }
for (const e of EVENTS) {
  const ev = await src.getEvent(e.id);
  const [cands, raw] = await Promise.all([
    src.getStations({ lat: ev.lat, lon: ev.lon, maxKm: MAX_KM, atMs: ev.timeMs }),
    src.getAnalystPicks(e.id).catch(() => []),
  ]);
  const analyst = picksByStation(raw);
  const depthKm = Math.max(0, ev.depthKm);
  const blast = ev.eventType !== 'earthquake';
  quakes.push({ id: e.id, set: e.set, cluster: e.cluster, place: ev.place, mag: ev.mag,
    depthKm: r2(ev.depthKm), type: ev.eventType });
  const byKey = new Map(cands.map((s) => [`${s.net}.${s.sta}`, s]));
  for (const [key, p] of Object.entries(analyst)) {
    if (p.P === undefined || p.S === undefined) continue;
    const s = byKey.get(key);
    if (!s) continue; // not a UU velocity station within 220 km
    const epiKm = distanceKm(ev.lat, ev.lon, s.lat, s.lon);
    const sp = (p.S - p.P) / 1000;
    if (!(sp > 0)) continue;
    pairs.push({ id: e.id, set: e.set, blast, sta: s.sta, epiKm, hypoKm: Math.hypot(epiKm, depthKm), sp });
  }
  const { stations: chosen } = selectStations(ev, cands, SCHOOLS, { ...W, prefer: pickRanks(analyst) });
  views.set(e.id, { ev, chosen, analyst, blast, set: e.set });
}
const quakePairs = pairs.filter((p) => !p.blast);

// 1. Fits
const fitRows = [];
const addFit = (label, ps) => {
  if (!ps.length) return; // the analysts rarely pick S beyond about 100 km: no pairs there
  const f = fitK(ps);
  fitRows.push({ label, n: f.n, k: r2(f.k), rmsKm: r2(f.rms) });
};
addFit('all quakes, 0-220 km', quakePairs);
addFit('training, 0-220 km', quakePairs.filter((p) => p.set === 'training'));
addFit('holdout, 0-220 km', quakePairs.filter((p) => p.set === 'holdout'));
for (const [a, b] of BANDS) addFit(`all quakes, ${a}-${b} km`, quakePairs.filter((p) => p.epiKm >= a && p.epiKm < b));
addFit('all quakes, 20-80 km (D9\'s range)', quakePairs.filter((p) => p.epiKm >= 20 && p.epiKm < 80));
const perQuake = [];
for (const q of quakes.filter((x) => x.type === 'earthquake')) {
  const ps = quakePairs.filter((p) => p.id === q.id);
  if (ps.length >= 2) perQuake.push({ id: q.id, set: q.set, n: ps.length, k: fitK(ps).k });
}
const kQuakeMedian = median(perQuake.map((x) => x.k));

console.log(`${quakes.length} quakes (${quakes.filter((q) => q.type !== 'earthquake').length} blast), ` +
  `${quakePairs.length} quake pairs (analyst P and S at one UU station within ${MAX_KM} km)`);
console.log('\n1. k (km of distance per second of S − P), through zero:');
console.log(table(fitRows));
console.log(`Farthest pair: ${Math.max(...quakePairs.map((p) => p.epiKm)).toFixed(0)} km. ` +
  `Each quake's own k (${perQuake.length} quakes with 2+ pairs): median ${kQuakeMedian.toFixed(2)}, ` +
  `middle half ${quantile(perQuake.map((x) => x.k), 0.25).toFixed(2)}-${quantile(perQuake.map((x) => x.k), 0.75).toFixed(2)}`);
if (args.pairs) {
  console.log(table(pairs.sort((a, b) => a.id.localeCompare(b.id) || a.epiKm - b.epiKm)
    .map((p) => ({ id: p.id, sta: p.sta, km: p.epiKm.toFixed(1), hypo: p.hypoKm.toFixed(1), 'S-P': p.sp.toFixed(2),
      k: (p.hypoKm / p.sp).toFixed(2), blast: p.blast ? 'blast' : '' }))));
}

// 2. Options
function locateWith(ev, obsSp, opt) {
  const k = kmPerSecond(opt.vp, opt.vs);
  const obs = obsSp.map((o) => ({ ...o, distKm: spToDistanceKm(o.sp, opt.vp, opt.vs) }));
  const r = locateGrid(obs, { depthKm: W.depthKm, sigmaKm: W.pickUncertaintySec * k });
  return distanceKm(r.lat, r.lon, ev.lat, ev.lon);
}
const obsFor = ({ chosen, analyst }) => chosen
  .map((s) => ({ s, p: analyst[`${s.net}.${s.sta}`] }))
  .filter(({ p }) => p && p.P !== undefined && p.S !== undefined && p.S > p.P)
  .map(({ s, p }) => ({ sta: s.sta, lat: s.lat, lon: s.lon, sp: (p.S - p.P) / 1000 }));

// the offline sample, as students get it
const off = sampleSource('samples');
const offEv = await off.getEvent('uu80162166');
const offCands = await off.getStations({ lat: offEv.lat, lon: offEv.lon, maxKm: MAX_KM, atMs: offEv.timeMs });
const offAnalyst = picksByStation(await off.getAnalystPicks('uu80162166'));
const offView = { ev: offEv, analyst: offAnalyst,
  chosen: selectStations(offEv, offCands, SCHOOLS, { ...W, prefer: pickRanks(offAnalyst) }).stations };
const offObs = obsFor(offView);

const named = { uu80162166: 'Junction', uu80137056: 'Kanosh M3.3', uu80164656: 'Enterprise', uu60363602: 'Magna' };
const optRows = [];
const perQuakeErr = {};
for (const opt of OPTIONS) {
  const k = kmPerSecond(opt.vp, opt.vs);
  const errs = { training: [], holdout: [], D9: [] };
  const row = { option: `${opt.vp}/${opt.vs}`, k: k.toFixed(2),
    'offline (3 st.)': locateWith(offEv, offObs, opt).toFixed(1) };
  for (const [id, v] of views) {
    if (v.blast) continue;
    const obs = obsFor(v);
    if (obs.length < 3) continue;
    const err = locateWith(v.ev, obs, opt);
    errs[v.set].push(err);
    (perQuakeErr[id] ||= { id, n: obs.length })[opt.id] = r2(err);
    if (named[id]) row[named[id]] = `${err.toFixed(1)} (${obs.length})`;
  }
  const all = [...errs.training, ...errs.holdout, ...errs.D9];
  Object.assign(row, {
    'median, all': median(all).toFixed(1), '90%, all': quantile(all, 0.9).toFixed(1),
    'median, holdout': median(errs.holdout).toFixed(1), quakes: all.length,
  });
  optRows.push(row);
}
console.log(`\n2. Epicenter error (km) of "Find the best epicenter" with the analysts' S − P at the stations ` +
  `Quake Locator loads (depth ${W.depthKm} km); in brackets, how many of its stations have both picks:`);
console.log(table(optRows));
console.log(`Offline sample: ${offObs.map((o) => `${o.sta} ${o.sp.toFixed(2)} s`).join(', ')}`);
// how often each option beats the current speeds, quake by quake
for (const opt of OPTIONS.filter((o) => o.id !== 'now')) {
  const rows = Object.values(perQuakeErr);
  const better = rows.filter((x) => x[opt.id] < x.now - 0.05).length;
  const worse = rows.filter((x) => x[opt.id] > x.now + 0.05).length;
  console.log(`${opt.vp}/${opt.vs} against 5.8/3.3: closer for ${better} quakes, farther for ${worse}, ` +
    `about the same (within 0.05 km) for ${rows.length - better - worse}`);
}

// 3. Write the data table
const outFile = path.join(root, 'tools/quake-explorer/data/sp-constant.json');
const body = {
  about: 'Km of distance per second of S − P (k) from the University of Utah analysts\' P and S picks, and ' +
    'how Quake Locator\'s epicenters change with the speeds that set k (science review 2026-12-04, L6; ' +
    'decision D9). Made by tools/quake-explorer/sp-constant.mjs; see its header for the method.',
  source: 'USGS ComCat (https://earthquake.usgs.gov/fdsnws/event/1/): locations and the UUSS "phase-data" ' +
    'QuakeML (analyst picks). EarthScope FDSN station service: UU station positions. Quakes: ' +
    'tools/quake-explorer/data/magnitude-events.json (training and holdout) plus uu80164656 (D9).',
  units: 'pairs: [event id, station, epicentral km, hypocentral km (catalog depth), S − P s]; k in km/s; errors in km',
  quakes,
  pairs: pairs.map((p) => [p.id, p.sta, r2(p.epiKm), r2(p.hypoKm), r2(p.sp)]),
  fits: fitRows,
  perQuakeK: perQuake.map((x) => [x.id, x.set, x.n, r2(x.k)]),
  quakeMedianK: r2(kQuakeMedian),
  options: optRows,
  perQuakeError: Object.values(perQuakeErr),
  offlineSample: { id: 'uu80162166', stations: offObs.map((o) => [o.sta, r2(o.sp)]) },
};
let made = new Date().toISOString().slice(0, 10);
if (fs.existsSync(outFile)) {
  const old = JSON.parse(fs.readFileSync(outFile, 'utf8'));
  const { made: oldMade, ...oldBody } = old;
  if (JSON.stringify(oldBody) === JSON.stringify(body)) made = oldMade;
}
fs.writeFileSync(outFile, JSON.stringify({ made, ...body }, null, 1) + '\n');
console.log(`\nwrote ${path.relative(root, outFile)} (${networkRequests()} requests went to the network)`);
