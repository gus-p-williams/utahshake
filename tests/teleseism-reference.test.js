// Reference test (science review 2026-12-04): the app's travel-time table and bodyWaveTimes
// against times straight from TauP (tests/fixtures/taup-iasp91.json, made by
// tools/quake-explorer/taup_fixture.py, independently of traveltime_table.py). Checks that
// each column holds the right wave, by name, and its time.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { bodyWaveTimes } from '../docs/app/js/lib/teleseism.js';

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
    // linear interpolation can do (the curves bend, and the depth rows are far apart).
    const tol = onGrid(p) ? 0.02 : 1.5;
    for (const [col, names] of Object.entries(COLUMNS)) {
      const ref = earliest(p.times, names);
      const where = `${col} at ${p.distDeg}°, ${p.depthKm} km`;
      if (!ref) {
        if (onGrid(p)) assert.ok(Number.isNaN(t[col]), `${where}: TauP has none, table ${t[col]}`);
        continue;
      }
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
