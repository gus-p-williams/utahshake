// Reference test (science review 2026-12-04, L6): Quake Locator's km per second of S − P against
// the University of Utah analysts' own S − P. The data are the committed table
// tools/quake-explorer/data/sp-constant.json (made live by tools/quake-explorer/sp-constant.mjs:
// 34 events listed, 33 quakes and a blast left out; 30 quakes have a station where the analysts
// picked both P and S, 132 records, and 28 have at least two); the fits are recomputed
// here, so the test does not trust the numbers stored beside the pairs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { WAVE_RACE } from '../docs/app/js/config.js';
import { kmPerSecond, spToDistanceKm, locateGrid } from '../docs/app/js/lib/locate.js';
import { distanceKm } from '../docs/app/js/lib/geo.js';

const read = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
const table = read('../tools/quake-explorer/data/sp-constant.json');
const blasts = new Set(table.quakes.filter((q) => q.type !== 'earthquake').map((q) => q.id));
// [event id, station, epicentral km, hypocentral km, S − P s]
const pairs = table.pairs.filter((p) => !blasts.has(p[0])).map(([id, sta, epiKm, hypoKm, sp]) => ({ id, sta, epiKm, hypoKm, sp }));
const fitK = (ps) => ps.reduce((s, p) => s + p.sp * p.hypoKm, 0) / ps.reduce((s, p) => s + p.sp * p.sp, 0);
const sorted = (a) => [...a].sort((x, y) => x - y);
const median = (a) => { const s = sorted(a); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
const quantile = (a, q) => { const s = sorted(a); return s[Math.round(q * (s.length - 1))]; };

const perQuake = [...new Set(pairs.map((p) => p.id))]
  .map((id) => pairs.filter((p) => p.id === id)).filter((ps) => ps.length >= 2).map(fitK);

test('Quake Locator\'s speeds give the k of a typical Utah quake (UUSS analysts\' S − P)', () => {
  assert.ok(pairs.length >= 100 && perQuake.length >= 25, `${pairs.length} pairs, ${perQuake.length} quakes`);
  const k = kmPerSecond(WAVE_RACE.vp, WAVE_RACE.vs);
  const lo = quantile(perQuake, 0.25);
  const hi = quantile(perQuake, 0.75);
  assert.ok(k >= lo && k <= hi, `app k ${k.toFixed(2)} outside the middle half of the quakes, ${lo.toFixed(2)}–${hi.toFixed(2)}`);
  assert.ok(Math.abs(k - median(perQuake)) < 0.15, `app k ${k.toFixed(2)} vs the median quake ${median(perQuake).toFixed(2)}`);
  // and the textbook 6.0 / 3.5 is too big for nearly every quake
  const textbook = kmPerSecond(6.0, 3.5);
  assert.ok(perQuake.filter((x) => x < textbook).length >= 0.9 * perQuake.length);
});

test('the numbers on Reading S − P, "Which speeds?", come from the table', () => {
  const page = fs.readFileSync(new URL('../docs/theory/s-minus-p.md', import.meta.url), 'utf8').replace(/\s+/g, ' ');
  const quakes = new Set(pairs.map((p) => p.id)).size;
  const near = fitK(pairs.filter((p) => p.epiKm < 20));
  const far = fitK(pairs.filter((p) => p.epiKm >= 50 && p.epiKm < 100));
  const say = [
    `${quakes} Utah earthquakes`, `${pairs.length} records`,
    `typically ${median(perQuake).toFixed(1)} km per second`,
    `between ${quantile(perQuake, 0.25).toFixed(1)} and ${quantile(perQuake, 0.75).toFixed(1)}`,
    `about ${near.toFixed(1)} within 20 km`, `about ${far.toFixed(1)} at 50–100 km`,
  ];
  for (const s of say) assert.ok(page.includes(s), `the page should say "${s}"`);
  assert.ok(Math.max(...pairs.map((p) => p.epiKm)) < 100, 'the page says every record is within about 100 km');
});

test('the offline sample: 5.5 km off with the app\'s speeds, about 1 km with S at 3.25 km/s (Quake Locator card)', () => {
  const dir = '../docs/app/data/samples/uu80162166/';
  const ev = read(`${dir}event.json`);
  const stations = Object.fromEntries(read(`${dir}stations.json`).map((s) => [s.sta, s]));
  const P = {};
  const S = {};
  for (const p of read(`${dir}picks.json`)) (p.phase.startsWith('P') ? P : S)[p.sta] ??= p.timeMs;
  const both = Object.keys(S).filter((s) => s in P);
  assert.deepEqual(both.sort(), ['MTPU', 'TCRU', 'WCU']);
  const errorKm = (vp, vs) => {
    const obs = both.map((s) => ({ lat: stations[s].lat, lon: stations[s].lon, distKm: spToDistanceKm((S[s] - P[s]) / 1000, vp, vs) }));
    const r = locateGrid(obs, { depthKm: WAVE_RACE.depthKm, sigmaKm: WAVE_RACE.pickUncertaintySec * kmPerSecond(vp, vs) });
    return distanceKm(r.lat, r.lon, ev.lat, ev.lon);
  };
  assert.equal(errorKm(WAVE_RACE.vp, WAVE_RACE.vs).toFixed(1), '5.5');
  assert.ok(errorKm(WAVE_RACE.vp, 3.25) < 1.5);
  const card = fs.readFileSync(new URL('../docs/teachers/wave-race-card.md', import.meta.url), 'utf8').replace(/\s+/g, ' ');
  assert.ok(card.includes('about **5.5 km** from the official one') && card.includes('set the S speed to 3.25 km/s'));
});
