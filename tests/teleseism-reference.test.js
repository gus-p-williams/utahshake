// Reference test (science review 2026-12-04): the app's travel-time table and bodyWaveTimes
// against times straight from TauP (tests/fixtures/taup-iasp91.json, made by
// tools/quake-explorer/taup_fixture.py, independently of traveltime_table.py). Checks that
// each column holds the right wave, by name, and its time.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { bodyWaveTimes } from '../docs/app/js/lib/teleseism.js';
import { predictedArrivals } from '../docs/app/js/lib/day-view.js';

const read = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
const table = read('../docs/app/data/traveltimes-iasp91.json');
const fixture = read('./fixtures/taup-iasp91.json');

// column -> the TauP names it takes the earliest of (as traveltime_table.py)
const COLUMNS = {
  P: ['P', 'p', 'Pn', 'Pg'], Pdiff: ['Pdiff'], PKP: ['PKIKP', 'PKP'],
  S: ['S', 's', 'Sn', 'Sg'], Sdiff: ['Sdiff'], SKS: ['SKS', 'SKIKS'],
};
const earliest = (times, names) => {
  let best = null;
  for (const n of names) if (times[n] != null && (best == null || times[n] < best.t)) best = { t: times[n], name: n };
  return best;
};
const onGrid = (p) => table.depthsKm.includes(p.depthKm) && Number.isInteger(p.distDeg);

test('every column holds the right wave at the right time (TauP fixture)', () => {
  assert.ok(fixture.points.length >= 20);
  for (const p of fixture.points) {
    const t = bodyWaveTimes(table, p.distDeg, p.depthKm);
    // On the grid the table must match TauP to rounding; between rows and columns, to what
    // linear interpolation can do (the curves bend, and the depth rows are far apart: the worst
    // fixture point is 0.9 s off, at 400 km between the 300 and 500 km rows).
    const tol = onGrid(p) ? 0.02 : 1.0;
    for (const [col, names] of Object.entries(COLUMNS)) {
      const ref = earliest(p.times, names);
      const where = `${col} at ${p.distDeg}°, ${p.depthKm} km`;
      // A wave arrives exactly where TauP finds it, between the grid's degrees too (table.reach).
      if (!ref) {
        assert.ok(Number.isNaN(t[col]), `${where}: TauP has none, table ${t[col]}`);
        continue;
      }
      assert.ok(Number.isFinite(t[col]), `${where}: TauP has ${ref.name} at ${ref.t} s, the table none`);
      assert.ok(Math.abs(t[col] - ref.t) <= tol, `${where}: table ${t[col]} vs TauP ${ref.t} (${ref.name})`);
      if (onGrid(p) && t[`${col}phase`] !== undefined) assert.equal(t[`${col}phase`], ref.name, where);
    }
  }
});

test('the errors L1 and L2 stay fixed: P is never Pdiff, S is never SKS', () => {
  for (const p of fixture.points.filter(onGrid)) {
    const t = bodyWaveTimes(table, p.distDeg, p.depthKm);
    if (Number.isFinite(t.P)) assert.ok(['P', 'p', 'Pn', 'Pg'].includes(t.Pphase), `${p.distDeg}°: ${t.Pphase}`);
    if (Number.isFinite(t.S)) assert.ok(['S', 's', 'Sn', 'Sg'].includes(t.Sphase), `${p.distDeg}°: ${t.Sphase}`);
  }
  // For a 33 km deep quake (TauP, iasp91): at 120° Pdiff 910.2 s and PKIKP 1126.9 s; at 86° SKS
  // 1379.4 s and S 1388.9 s. (The review quotes 913.8/1130.6 s and 1385.7/1395.0 s, for a
  // shallower quake.)
  const at120 = fixture.points.find((p) => p.depthKm === 33 && p.distDeg === 120).times;
  assert.ok(at120.PKIKP - at120.Pdiff > 200);
  const t = bodyWaveTimes(table, 120, 33);
  assert.ok(Math.abs(t.PKP - at120.PKIKP) < 0.02 && Number.isNaN(t.P));
});

test('a station far from the quake: the waves that arrive, by name, at TauP\'s times (predictedArrivals)', () => {
  // On the equator the distance in degrees is the difference in longitude.
  const st = { lat: 0, lon: 0 };
  const at = (depthKm, distDeg) => fixture.points.find((p) => p.depthKm === depthKm && p.distDeg === distDeg).times;
  const cases = [
    // past the grazing ray direct P has stopped: the weak bent P, and still the direct S
    { depthKm: 33, distDeg: 98.6, P: 'Pdiff', S: 'S', tol: 1.0 },
    // direct S has stopped too: S crossed the core as P (SKS)
    { depthKm: 33, distDeg: 100, P: 'Pdiff', S: 'SKS', tol: 0.02 },
    // in the shadow, past 114 degrees: P through the inner core
    { depthKm: 33, distDeg: 120, P: 'PKIKP', S: 'SKS', tol: 0.02 },
    // between depth rows, where the direct waves used to stop a degree early
    { depthKm: 100, distDeg: 98.5, P: 'Pdiff', S: 'S', tol: 1.0 },
  ];
  for (const c of cases) {
    const a = predictedArrivals({ timeMs: 0, lat: 0, lon: c.distDeg, depthKm: c.depthKm }, st, { vp: 5.8, vs: 3.3, table });
    const ref = at(c.depthKm, c.distDeg);
    const where = `${c.distDeg}°, ${c.depthKm} km`;
    assert.equal(a.model, 'iasp91', where);
    assert.equal(a.pPhase, c.P, `${where}: P`);
    assert.equal(a.sPhase, c.S, `${where}: S`);
    assert.ok(Math.abs(a.pMs / 1000 - ref[c.P]) <= c.tol, `${where}: P ${a.pMs / 1000} vs TauP ${ref[c.P]}`);
    assert.ok(Math.abs(a.sMs / 1000 - ref[c.S]) <= c.tol, `${where}: S ${a.sMs / 1000} vs TauP ${ref[c.S]}`);
  }
});
