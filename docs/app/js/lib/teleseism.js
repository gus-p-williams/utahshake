// Distant quakes ("teleseisms"): distances in degrees and arrival times from
// a precomputed Earth-model table. Pure functions.
//
// Far away, Earth's curve matters and the waves dive deep: rock gets faster
// with depth, so the rays bend back up, and a wave reaching a station 90°
// away has travelled through the lower mantle. That's why the arrival times
// don't grow in a straight line with distance: plotted against distance they
// curve, and the curve is evidence that Earth is faster inside.
//
// The core gets in the way of the deepest rays. Direct P stops at the ray that
// grazes the core (about 98°), and direct S just beyond (about 99°): the same
// shadow, cast by the core's size. Past them come weak waves bent around the
// core (Pdiff, Sdiff) and waves through it, which cross the outer core as P
// waves: PKIKP (through the inner core, weak, from about 114°), PKP (strong
// from about 145°), and SKS (S in the mantle, P in the core), which from about
// 83° arrives before direct S. Between about 100° and 145° only weak P waves
// arrive: the P shadow zone.
//
// The table (docs/app/data/traveltimes-iasp91.json) comes from the iasp91
// Earth model, made by tools/quake-explorer/traveltime_table.py with ObsPy,
// one named column per kind of wave (null where that wave does not reach).

import { distanceKm, EARTH_RADIUS_KM } from './geo.js';

const KM_PER_DEG = (Math.PI * EARTH_RADIUS_KM) / 180; // 111.19 km

/** The P shadow zone in iasp91, degrees: about 100° to 145° (only weak P waves arrive). */
export const SHADOW_DEG = Object.freeze([100, 145]);

/** Distance along Earth's surface in degrees (1° ≈ 111 km). */
export function distanceDeg(lat1, lon1, lat2, lon2) {
  return distanceKm(lat1, lon1, lat2, lon2) / KM_PER_DEG;
}

/** Linear interpolation of y at x in sorted xs (clamped at the ends). */
function interp(xs, x) {
  if (x <= xs[0]) return [0, 0, 0];
  for (let i = 1; i < xs.length; i++) {
    if (x <= xs[i]) return [i - 1, i, (x - xs[i - 1]) / (xs[i] - xs[i - 1])];
  }
  return [xs.length - 1, xs.length - 1, 0];
}

// A wave's first and last distance are rounded inward to 0.01°; this much slack lets one wave
// hand over to the next (direct P to Pdiff) with no gap between them.
const EDGE_DEG = 0.015;

/**
 * Columns of the table read at (depth, distance), between its rows and columns.
 *
 * Whether a wave arrives at all comes from table.reach: its first and last distance at each
 * depth row (to 0.01°), read between the rows like the times. A wave usually ends between two
 * whole degrees (direct P at 98.3° for a shallow quake), so where one of the two columns is
 * empty the line through the nearest two known degrees is carried on, up to the wave's reach.
 * Without this, a wave would stop at its last whole degree, and between depth rows up to a
 * degree early (a 100 km deep quake's direct S at 98°, then SKS 47 s earlier).
 */
function reader(table, distDeg, depthKm) {
  const [d0, d1, fd] = interp(table.depthsKm, depthKm);
  const [x0, x1, fx] = interp(table.distDeg, distDeg);
  const xs = table.distDeg;
  const reaches = (key) => {
    const r = table.reach?.[key];
    if (!r) return true; // an older table: where its entries are
    const a = r[d0] ?? r[d1];
    const b = r[d1] ?? r[d0];
    if (!a) return false;
    const lo = a[0] + (b[0] - a[0]) * fd;
    const hi = a[1] + (b[1] - a[1]) * fd;
    return distDeg >= lo - EDGE_DEG && distDeg <= hi + EDGE_DEG;
  };
  const along = (row) => {
    const a = row[x0];
    const b = row[x1];
    if (a != null && b != null) return a + (b - a) * fx;
    for (let i = x0; i >= Math.max(1, x0 - 2); i--) {
      if (row[i] != null && row[i - 1] != null) return row[i] + ((row[i] - row[i - 1]) * (distDeg - xs[i])) / (xs[i] - xs[i - 1]);
    }
    for (let i = x1; i <= Math.min(xs.length - 2, x1 + 2); i++) {
      if (row[i] != null && row[i + 1] != null) return row[i] - ((row[i + 1] - row[i]) * (xs[i] - distDeg)) / (xs[i + 1] - xs[i]);
    }
    return NaN;
  };
  /** Arrival time of the wave in column key ("P", "SKS", …), NaN where it doesn't arrive. */
  const time = (key) => {
    const rows = table[key];
    if (!rows || !reaches(key)) return NaN;
    const v0 = along(rows[d0]);
    if (fd === 0) return v0;
    const v1 = along(rows[d1]);
    return fd === 1 ? v1 : v0 * (1 - fd) + v1 * fd;
  };
  /** TauP's name for that wave at the nearest table entry that has one. */
  const name = (key) => {
    const rows = table[`${key}phase`];
    if (!rows) return null;
    const ds = fd < 0.5 ? [d0, d1] : [d1, d0];
    const near = fx < 0.5 ? [x0, x1, x0 - 1, x1 + 1] : [x1, x0, x1 + 1, x0 - 1];
    for (const d of ds) for (const x of near) if (rows[d]?.[x]) return rows[d][x];
    return null;
  };
  return { time, name };
}

/**
 * Arrival times of each kind of body wave, seconds after the origin, for a quake at depthKm
 * and a station distDeg away: read from the table and interpolated between its rows (depth)
 * and columns (distance). NaN where that wave does not reach the station.
 * @param {object} table parsed traveltimes-iasp91.json
 * @returns {{P:number, Pphase:string|null, S:number, Sphase:string|null, Pdiff:number,
 *   PKP:number, PKPphase:string|null, Sdiff:number, SKS:number, SKSphase:string|null}}
 *   P and S are the direct waves (they stop at about 98° and 99°); PKP is P through the core
 *   (PKIKP from about 114°); SKS crossed the core as P. Phase names come from the nearest
 *   table entry, e.g. "P", "Pn", "PKIKP", "SKS".
 */
export function bodyWaveTimes(table, distDeg, depthKm) {
  const { time, name } = reader(table, distDeg, depthKm);
  const named = (key) => { const t = time(key); return [t, Number.isFinite(t) ? name(key) : null]; };
  const [P, Pphase] = named('P');
  const [S, Sphase] = named('S');
  const [PKP, PKPphase] = named('PKP');
  const [SKS, SKSphase] = named('SKS');
  return { P, Pphase, S, Sphase, Pdiff: time('Pdiff'), PKP, PKPphase, Sdiff: time('Sdiff'), SKS, SKSphase };
}

/**
 * The P and S waves to look for on a record at this distance (to mark a record or place a
 * window): the direct waves while they reach; past them, the waves through the core (PKP,
 * SKS); in the gap where neither reaches, the weak waves bent around the core (Pdiff, Sdiff).
 * Between about 83° and 99° SKS arrives first, but S stays the direct S: the bigger wave on
 * the north and east sensors.
 * @returns {{P:number, Pphase:string|null, S:number, Sphase:string|null}} NaN if none
 */
export function expectedArrivals(table, distDeg, depthKm) {
  const t = bodyWaveTimes(table, distDeg, depthKm);
  const pick = (opts) => opts.find(([v]) => Number.isFinite(v)) ?? [NaN, null];
  // Direct, else through the core, else bent around it (Pdiff starts where direct P stops).
  const [P, Pphase] = pick([[t.P, t.Pphase], [t.PKP, t.PKPphase], [t.Pdiff, 'Pdiff']]);
  const [S, Sphase] = pick([[t.S, t.Sphase], [t.SKS, t.SKSphase], [t.Sdiff, 'Sdiff']]);
  return { P, Pphase, S, Sphase };
}

/**
 * When the surface waves pass: they travel along the surface (not through
 * Earth), at about 3–4.2 km/s depending on their period. Longer waves reach
 * deeper, faster rock, so they arrive first (dispersion).
 * @returns {{startSec:number, peakSec:number, endSec:number}} after the origin
 */
export function surfaceWaveWindow(distDeg) {
  const km = distDeg * KM_PER_DEG;
  return { startSec: km / 4.2, peakSec: km / 3.7, endSec: km / 3.0 };
}

/**
 * The farthest distance (degrees) at which S − P gives the distance: where SKS, which crossed
 * the core as a P wave, starts to arrive before direct S (about 83° for a shallow quake, 80°
 * at 700 km deep). Beyond it the first S-type wave isn't the direct S.
 */
export function spLimitDeg(table, depthKm) {
  const gap = (deg) => { const t = bodyWaveTimes(table, deg, depthKm); return t.SKS - t.S; };
  for (let d = 60; d < 100; d++) {
    const a = gap(d);
    const b = gap(d + 1);
    if (!(a > 0)) continue;
    if (!(b > 0)) return Number.isFinite(b) ? d + a / (a - b) : d;
  }
  return 83;
}

/**
 * How far away a quake is, from the time between its direct P and S waves: the distance
 * (degrees) at which the table's direct S − P equals the measured one. S − P grows steadily
 * with distance, so a simple bisection finds it. Only out to spLimitDeg (about 83°): farther,
 * the first S-type wave crossed the core as a P wave, so S − P no longer gives the distance.
 * @returns {number} degrees, or NaN if spSec is outside what 0.5° to spLimitDeg can give
 *   (spRange says which end)
 */
export function distanceFromSP(table, spSec, depthKm) {
  const sp = (deg) => { const t = bodyWaveTimes(table, deg, depthKm); return t.S - t.P; };
  let lo = 0.5;
  let hi = spLimitDeg(table, depthKm);
  if (!(spSec >= sp(lo) && spSec <= sp(hi))) return NaN;
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    if (sp(mid) < spSec) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

/**
 * The S − P times distanceFromSP can turn into a distance, for a quake at depthKm.
 * @returns {{minSec:number, maxSec:number, maxDeg:number}}
 */
export function spRange(table, depthKm) {
  const maxDeg = spLimitDeg(table, depthKm);
  const sp = (deg) => { const t = bodyWaveTimes(table, deg, depthKm); return t.S - t.P; };
  return { minSec: sp(0.5), maxSec: sp(maxDeg), maxDeg };
}

/** True in the P shadow zone (about 100° to 145° in iasp91), where only weak P waves arrive. */
export function inPShadow(distDeg) {
  return distDeg >= SHADOW_DEG[0] && distDeg <= SHADOW_DEG[1];
}

/**
 * Record length that shows P, S and the surface waves at distDeg, rounded up
 * to whole minutes, with a margin after the surface waves.
 */
export function recordMinutes(distDeg) {
  return Math.ceil((surfaceWaveWindow(distDeg).endSec + 300) / 60);
}
