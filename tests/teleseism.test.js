import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  distanceDeg, bodyWaveTimes, expectedArrivals, surfaceWaveWindow, inPShadow, recordMinutes,
  spLimitDeg, spRange, SHADOW_DEG,
} from '../docs/app/js/lib/teleseism.js';

const table = JSON.parse(fs.readFileSync(new URL('../docs/app/data/traveltimes-iasp91.json', import.meta.url), 'utf8'));
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ''} ${a} vs ${b}`);

test('a quarter of the way round the Earth is 90 degrees', () => {
  near(distanceDeg(0, 0, 0, 90), 90, 1e-9);
  near(distanceDeg(0, 0, 90, 0), 90, 1e-9);
});

test('table rows and columns are complete and each wave\'s times grow with distance', () => {
  for (const col of ['P', 'Pdiff', 'PKP', 'S', 'Sdiff', 'SKS']) {
    assert.equal(table[col].length, table.depthsKm.length, col);
    for (const row of table[col]) {
      assert.equal(row.length, table.distDeg.length, col);
      let last = -Infinity;
      for (let i = 2; i < row.length; i++) {
        if (row[i] == null) continue;
        // 0.1 s slack: at the PKP caustic (about 144°) a new PKP branch can start a hair
        // ahead of PKIKP (0.05 s for a quake 700 km deep).
        assert.ok(row[i] >= last - 0.1, `${col} rises at ${i}°`);
        last = row[i];
      }
    }
  }
});

test('textbook values: P about 6 min at 30°, 13 min at 90°; S − P grows with distance', () => {
  const a = bodyWaveTimes(table, 30, 33);
  near(a.P, 365, 5, 'P 30°');
  const b = bodyWaveTimes(table, 90, 33);
  near(b.P, 780, 10, 'P 90°');
  assert.ok(b.S - b.P > a.S - a.P);
  // Interpolation sits between the table's neighbours.
  const c = bodyWaveTimes(table, 35.5, 20);
  const lo = bodyWaveTimes(table, 35, 10).P;
  const hi = bodyWaveTimes(table, 36, 33).P;
  assert.ok(c.P > Math.min(lo, hi) - 5 && c.P < Math.max(lo, hi) + 5);
});

test('the core: direct P and S stop at its edge; P through the core from about 114°', () => {
  const at = (deg) => bodyWaveTimes(table, deg, 33);
  assert.equal(at(60).Pphase, 'P');
  // Direct P ends at the ray that grazes the core (98.3° in iasp91), direct S just beyond (99.2°).
  assert.ok(Number.isFinite(at(98).P) && Number.isNaN(at(99).P) && Number.isNaN(at(120).P));
  assert.ok(Number.isFinite(at(99).S) && Number.isNaN(at(100).S) && Number.isNaN(at(120).S));
  assert.equal(at(120).Pphase, null, 'no direct P at 120°');
  // At 120° the wave students see is PKIKP (about 18.8 min), not Pdiff (15.2 min, weak).
  assert.equal(at(120).PKPphase, 'PKIKP');
  near(at(120).PKP, 1126.9, 0.5, 'PKIKP 120°');
  near(at(120).Pdiff, 910.2, 0.5, 'Pdiff 120°');
  assert.ok(Number.isNaN(at(113).PKP) && Number.isFinite(at(114).PKP), 'PKIKP from about 114°');
  // From about 83°, SKS (through the core as P) comes before direct S; S stays the direct one.
  assert.ok(at(80).S < at(80).SKS && at(86).SKS < at(86).S);
  assert.equal(at(86).Sphase, 'S');
  assert.deepEqual([...SHADOW_DEG], [100, 145]);
  assert.ok(inPShadow(120) && !inPShadow(60) && !inPShadow(98) && !inPShadow(150));
});

test('the waves to look for: direct, else through the core, else bent around it', () => {
  const e = (deg) => expectedArrivals(table, deg, 33);
  assert.deepEqual([e(60).Pphase, e(60).Sphase], ['P', 'S']);
  assert.equal(e(60).P, bodyWaveTimes(table, 60, 33).P);
  assert.deepEqual([e(90).Pphase, e(90).Sphase], ['P', 'S'], 'direct S, though SKS is first');
  assert.deepEqual([e(105).Pphase, e(105).Sphase], ['Pdiff', 'SKS']);
  assert.deepEqual([e(120).Pphase, e(120).Sphase], ['PKIKP', 'SKS']);
  // No gap where direct P ends: between 98° and 99° the P-or-Pdiff curve is read.
  assert.ok(Number.isFinite(e(98.5).P) && e(98.5).P > e(98).P && e(98.5).P < e(99).P);
  for (let d = 14; d <= 180; d += 0.5) {
    assert.ok(Number.isFinite(e(d).P) && Number.isFinite(e(d).S), `something to look for at ${d}°`);
  }
});

test('distance from S − P inverts direct S − P, and stops where SKS overtakes S (about 83°)', async () => {
  const { distanceFromSP } = await import('../docs/app/js/lib/teleseism.js');
  for (const deg of [5, 36, 75, 80, 82]) {
    const t = bodyWaveTimes(table, deg, 33);
    near(distanceFromSP(table, t.S - t.P, 33), deg, 0.05, `${deg}°`);
  }
  // A quake 86° away, picked on the direct S: no distance (the old table gave 94°).
  const t86 = bodyWaveTimes(table, 86, 33);
  assert.ok(Number.isNaN(distanceFromSP(table, t86.S - t86.P, 33)), '86°');
  near(spLimitDeg(table, 33), 83.3, 0.2, 'limit, 33 km deep');
  near(spLimitDeg(table, 700), 80.5, 0.3, 'limit, 700 km deep');
  const r = spRange(table, 33);
  assert.ok(r.maxSec > (t86.S - t86.P) - 20 && r.maxSec < t86.S - t86.P);
  assert.ok(Number.isNaN(distanceFromSP(table, 1e5, 33)));
  // Sand Point at SGU: S − P picked 346–348 s on the horizontals (planning §9) -> about 37°.
  near(distanceFromSP(table, 347, 38), 37, 1.5, 'Sand Point');
});

test('Sand Point, Alaska (36°): P at about minute 7, surface waves around minutes 15–20', () => {
  // Observed at SGU on 2025-07-16 (planning/quake-explorer.md, section 3).
  const t = bodyWaveTimes(table, 35.7, 20);
  assert.ok(t.P > 6 * 60 && t.P < 8 * 60, `P ${t.P}`);
  const sw = surfaceWaveWindow(35.7);
  assert.ok(sw.peakSec > 15 * 60 && sw.peakSec < 20 * 60, `peak ${sw.peakSec}`);
  assert.ok(recordMinutes(35.7) >= 27 && recordMinutes(35.7) <= 30);
});
