// The Wadati diagram: when a quake started, from P and S arrival times alone. Pure functions.
//
// At each station, plot S − P (up) against the time P arrived (across). If the ratio of the P
// and S speeds, Vp/Vs, is the same along every path, the points fall on a straight line
//
//   tS − tP = (Vp/Vs − 1) · (tP − t0)
//
// Where the line reaches S − P = 0 is the origin time t0 (a station at the quake would see P and
// S arrive together); its slope is Vp/Vs − 1. No location, distances or wave speeds are needed.
// planning/plan-wadati.md (sections 1, 4.3; decision D48); reference numbers from
// tools/wadati-check/wadati-check.json (tests/wadati.test.js).
import { fitLine } from './linefit.js';

/** Fewest stations for a line, and the fewest for the leave-one-out range (plan 4.2). */
export const MIN_STATIONS = 3;
export const LOO_MIN_STATIONS = 5;
/** A dot this far (s) above or below the best line is flagged "check this S pick" (plan 4.2). */
export const OFF_LINE_SEC = 1;
/**
 * Distance classes (B4: each station's distance from its own S − P, so nothing gives the location
 * away). Within FIT_KM a station is in the best line; FIT_KM–FAR_KM is "check" (left out, a tap
 * puts it in); beyond FAR_KM "far" (left out): the first P may have taken the faster path under
 * the crust (plan 2.4).
 */
export const FIT_KM = 150;
export const FAR_KM = 200;

/** 'fit', 'check' or 'far' for a station distanceKm away (null or NaN counts as 'fit'). */
export function distanceClass(distanceKm) {
  if (!(distanceKm > FIT_KM)) return 'fit';
  return distanceKm > FAR_KM ? 'far' : 'check';
}

/**
 * The line through two points, as a Wadati answer.
 * @param {{x:number,y:number}} a P time (s) and S − P (s)
 * @param {{x:number,y:number}} b
 * @returns {{slope:number, intercept:number, t0:number, ratio:number} | null} null if the line is
 *   vertical or flat (no crossing), or slopes down (S − P can't shrink with distance)
 */
export function lineThrough(a, b) {
  if (a.x === b.x) return null;
  const slope = (b.y - a.y) / (b.x - a.x);
  if (!(slope > 0)) return null;
  const intercept = a.y - slope * a.x;
  return { slope, intercept, t0: -intercept / slope, ratio: 1 + slope };
}

/**
 * Least-squares Wadati line through stations' picks.
 * @param {Array<{pSec:number, spSec:number}>} points P time (s on any clock) and S − P (s)
 * @returns {{t0:number, ratio:number, slope:number, intercept:number, rms:number, n:number,
 *   residuals:number[]} | null} t0 on the same clock as pSec; residuals = S − P minus the line
 *   (s), in the order given; null with fewer than MIN_STATIONS points or no upward line
 */
export function wadatiFit(points) {
  if (points.length < MIN_STATIONS) return null;
  let f;
  try {
    f = fitLine(points.map((p) => p.pSec), points.map((p) => p.spSec));
  } catch {
    return null; // every P at the same time
  }
  if (!(f.slope > 0)) return null;
  return {
    t0: -f.intercept / f.slope, ratio: 1 + f.slope, slope: f.slope, intercept: f.intercept,
    rms: f.rms, n: f.n,
    residuals: points.map((p) => p.spSec - (f.intercept + f.slope * p.pSec)),
  };
}

/**
 * Refit with each station left out in turn: how much does any one station matter?
 * (Not where the true time is: plan 2.2.)
 * @param {Array<{pSec:number, spSec:number}>} points
 * @returns {{t0:[number,number], ratio:[number,number]} | null} lowest and highest; null with
 *   fewer than MIN_STATIONS points, or when no refit gives an upward line
 */
export function leaveOneOut(points) {
  if (points.length < MIN_STATIONS) return null;
  const t0s = [];
  const ratios = [];
  for (let i = 0; i < points.length; i++) {
    const rest = points.filter((_, j) => j !== i);
    // two points left: the line through them (the least-squares line of two points)
    const f = rest.length === 2 ? lineThrough({ x: rest[0].pSec, y: rest[0].spSec }, { x: rest[1].pSec, y: rest[1].spSec })
      : wadatiFit(rest);
    if (!f) continue;
    t0s.push(f.t0);
    ratios.push(f.ratio);
  }
  if (!t0s.length) return null;
  return { t0: [Math.min(...t0s), Math.max(...t0s)], ratio: [Math.min(...ratios), Math.max(...ratios)] };
}
