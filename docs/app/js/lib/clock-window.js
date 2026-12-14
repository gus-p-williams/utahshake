// Quake Locator's record window on clock time, so the seismograms don't give the origin time
// away (decision D49; planning/plan-wadati.md section 4.1 and B1-B2).
//
// The record starts on a whole STEP_SEC seconds, preSec to preSec + STEP_SEC before the
// origin, and lasts preSec + postSec. The axis counts seconds after the whole minute at or
// before the record's start (refMs), so the axis, the picker's readouts and the CSV's P_s
// and S_s columns share one clock. The start pins the origin only to within STEP_SEC.
// The data must reach back further than the window: see WAVE_RACE.fetchPadSec in config.js.

export const STEP_SEC = 5;

/**
 * @param {number} originMs the quake's origin time (ms since 1970, UTC)
 * @param {number} preSec at least this long before the origin
 * @param {number} postSec the window lasts preSec + postSec, so it ends by origin + postSec
 * @returns {{startMs:number, endMs:number, refMs:number, fromSec:number, toSec:number}}
 *   fromSec and toSec are the window's edges in seconds after refMs (TraceView.setData)
 */
export function recordWindow(originMs, preSec, postSec) {
  const step = STEP_SEC * 1000;
  const startMs = Math.floor((originMs - preSec * 1000) / step) * step;
  const endMs = startMs + (preSec + postSec) * 1000;
  const refMs = Math.floor(startMs / 60000) * 60000;
  return { startMs, endMs, refMs, fromSec: (startMs - refMs) / 1000, toSec: (endMs - refMs) / 1000 };
}

/** Seconds after refMs, or null. */
export function secondsAfter(ms, refMs) {
  return ms == null ? null : (ms - refMs) / 1000;
}
