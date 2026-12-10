// Investigation E's data ("How big was it?", a prototype; decision D41): each station's two
// horizontal records turned into what Richter's Wood-Anderson seismograph would have drawn,
// the biggest swing marked, and a local magnitude per station, the way UUSS works (lib/
// magnitude.js; planning/review-magnitude.md 3.1). Also the Kanosh pair for E's opener, and
// what the Check compares with. No drawing here, so node --test can run all of it.
//
// The stations are the record section's (A): the same selection, so A and E show the same
// stations, but with all three components and a longer window (to +150 s live; the offline
// Junction sample ends at +110 s). The gates are the ones tools/quake-explorer/magnitude-check.mjs
// uses for the review's numbers.
import { picksByStation, pickRanks } from '../lib/fdsn.js';
import { selectRecordSection } from '../lib/stations.js';
import { toVelocity, geophoneModel } from '../lib/units.js';
import { isFlat, isClipped } from '../lib/signal.js';
import {
  STATION_RULE, VERTICAL_CORRECTION, DROP_REASONS, measureChannel, stationValue, eventML,
  halfPeakToPeak, stationML, richterLogA0, woodAnderson,
} from '../lib/magnitude.js';
import { parseMiniseed } from '../data/mseed.js';
import { QUAKE_EXPLORER, SCHOOLS } from './config.js';

/** E's settings: stations out to 300 km (Richter's recipe stops there), records −10 to +150 s. */
export const MAGNITUDE = Object.freeze({ maxKm: STATION_RULE.maxKm, preSec: 10, postSec: 150, moveSec: 0.5,
  // Stations with only an up-down sensor count (raised by VERTICAL_CORRECTION) only when fewer
  // than this many stations have two usable sideways sensors (D41: students use the horizontals).
  minHorizontal: 5 });

/** Reasons a station is left out, in words (lib/magnitude.js DROP_REASONS, plus E's own). */
export const REASONS = Object.freeze({
  ...DROP_REASONS,
  updown: 'only an up-down sensor (the recipe uses the two sideways sensors)',
});

/**
 * A trace without the empty (NaN) samples at its start and end: a record that starts late or
 * ends early (the offline samples end at +110 s) is shorter, not gappy.
 */
export function trimEnds(tr) {
  const d = tr.data;
  let a = 0;
  let b = d.length;
  while (a < b && Number.isNaN(d[a])) a++;
  while (b > a && Number.isNaN(d[b - 1])) b--;
  if (a === 0 && b === d.length) return tr;
  return { ...tr, startMs: tr.startMs + (a * 1000) / tr.sampleRate, data: d.subarray(a, b) };
}

/**
 * Measure one channel the way the review's check does: the distance and big-quake gates, then
 * no data, flat, too many missing samples, no sensitivity, and lib/magnitude.js measureChannel
 * (clipped, short, noise). A short-period (EH) channel's geophone response is divided out
 * (lib/units.js geophoneModel; `geophone: true` in the result). Where a station has both, E
 * already takes its broadband (HH) sensors (lib/fdsn.js chooseChannels).
 * @returns {{gate:string, cha:string, ampMm?:number, ml?:number, snr?:number, wa?:Float64Array,
 *   i?:number, j?:number, startSec?:number, sampleRate?:number, geophone?:boolean}}
 */
export function measureRecord(tr, info, distKm, event, { bigQuake = false } = {}) {
  const cha = info?.cha ?? tr?.cha ?? '';
  const out = (o) => ({ cha, ...o });
  if (!(distKm >= STATION_RULE.minKm && distKm <= STATION_RULE.maxKm)) return out({ gate: 'distance' });
  if (bigQuake && !STATION_RULE.broadbandBands.includes(cha.slice(0, 2))) return out({ gate: 'band' });
  if (!tr) return out({ gate: 'nodata' });
  tr = trimEnds(tr);
  const raw = tr.data;
  if (!raw.length) return out({ gate: 'nodata' });
  let nan = 0;
  for (let i = 0; i < raw.length; i++) if (Number.isNaN(raw[i])) nan++;
  if (isFlat(raw)) return out({ gate: 'flat' });
  const clipped = isClipped(raw, cha);
  if (!clipped && nan > STATION_RULE.maxMissing * raw.length) return out({ gate: 'gap' });
  const v = toVelocity(raw, info);
  if (!v) return out({ gate: clipped ? 'clipped' : 'units' });
  const startSec = (tr.startMs - event.timeMs) / 1000;
  const sensor = geophoneModel({ ...info, cha, net: tr.net });
  const m = measureChannel({ velocity: v.data, sampleRate: tr.sampleRate, startSec, distKm, clipped, sensor });
  return out({ ...m, startSec, sampleRate: tr.sampleRate, autoI: m.i, autoJ: m.j, geophone: !!sensor });
}

/**
 * A station's value from its measured channels: both horizontals (their mean, UUSS's rule), or,
 * for a station with an up-down sensor only, that one plus VERTICAL_CORRECTION (review 3.4).
 * `swingMm` is the swing the chart plots: the channels' geometric mean, so that
 * log(swing) + Richter's table = the station's magnitude (for an up-down sensor, raised to
 * match a sideways one, 10^0.21 = 1.62 times its measured swing). `measuredMm` is the swing
 * as measured, for the table and the CSV: the same as `swingMm` for two sideways sensors, the
 * up-down sensor's own swing otherwise (science review 2026-12-04, N5).
 * @returns {{gate:string, ml?:number, swingMm?:number, measuredMm?:number}}
 */
export function stationResult(st) {
  if (st.gate === 'updown') return { gate: 'updown' };
  const corr = st.vertical ? VERTICAL_CORRECTION : 0;
  const v = st.vertical
    ? (st.channels[0]?.gate === 'ok' ? { gate: 'ok', ml: st.channels[0].ml } : { gate: st.channels[0]?.gate || 'nodata' })
    : stationValue(st.channels);
  if (v.gate !== 'ok') {
    // Which horizontal failed is more useful than "only one worked" when the other has a reason.
    const bad = st.channels.find((c) => c.gate !== 'ok');
    return { gate: v.gate === 'onehorizontal' && bad ? bad.gate : v.gate };
  }
  const ml = v.ml + corr;
  const lc = richterLogA0(st.distKm);
  const swingMm = 10 ** (ml - lc);
  return { gate: 'ok', ml, swingMm, measuredMm: st.vertical ? st.channels[0].ampMm : swingMm };
}

/**
 * Everything investigation E needs for one quake.
 * @param {object} source a DataSource
 * @param {string} eventId
 * @returns {Promise<{event:object, bigQuake:boolean, verticalFallback:boolean, stations:object[],
 *   window:object}>} stations sorted by distance, each { key, sta, distKm, role, schools,
 *   vertical, channels: [measureRecord results], gate, ml, swingMm }; verticalFallback: fewer
 *   than MAGNITUDE.minHorizontal stations had both sideways sensors, so up-down-only stations
 *   count too (raised by VERTICAL_CORRECTION)
 */
export async function loadMagnitudeSection(source, eventId, opt = {}) {
  const cfg = { ...MAGNITUDE, ...opt };
  const Q = QUAKE_EXPLORER.section;
  const event = await source.getEvent(eventId);
  const analyst = await source.getAnalystPicks(eventId).catch(() => []);
  const candidates = await source.getStations({ lat: event.lat, lon: event.lon, maxKm: cfg.maxKm,
    atMs: event.timeMs, channels: Q.channels });
  const { stations } = selectRecordSection(event, candidates, { maxKm: cfg.maxKm, bandKm: Q.bandKm,
    prefer: pickRanks(picksByStation(analyst)), schools: SCHOOLS });
  const startMs = event.timeMs - cfg.preSec * 1000;
  const endMs = event.timeMs + cfg.postSec * 1000;
  const reqs = stations.flatMap((s) => s.channels.map((cha) => ({ net: s.net, sta: s.sta, loc: s.loc, cha })));
  const raw = reqs.length ? await source.getWaveforms(reqs, startMs, endMs) : [];
  const bigQuake = (event.mag ?? 0) >= STATION_RULE.bigQuakeML;

  const out = [];
  for (const s of stations) {
    const find = (cha) => raw.find((t) => t.net === s.net && t.sta === s.sta && t.cha === cha);
    const vertical = s.channels.length < 3;
    const use = vertical ? [0] : [1, 2];
    const channels = use.map((k) => measureRecord(find(s.channels[k]), s.chanInfo[k], s.distKm, event, { bigQuake }));
    const st = { key: `${s.net}.${s.sta}`, sta: s.sta, net: s.net, distKm: s.distKm, role: s.role,
      schools: s.schools, vertical, channels };
    out.push(Object.assign(st, stationResult(st)));
  }
  // Up-down-only stations stand in only when too few stations have both sideways sensors.
  const nH = out.filter((st) => !st.vertical && st.gate === 'ok').length;
  const verticalFallback = nH < cfg.minHorizontal && out.some((st) => st.vertical && st.gate === 'ok');
  for (const st of out) {
    if (st.vertical && st.gate === 'ok' && !verticalFallback) { st.updownMl = st.ml; st.gate = 'updown'; delete st.ml; delete st.swingMm; delete st.measuredMm; }
  }
  return { event, bigQuake, verticalFallback, stations: out, window: { startMs, endMs } };
}

/**
 * Loading for a page whose quake can change while a download runs (the student loads another
 * quake from the chooser). `get(id)` shares one download per quake id, and resolves to null,
 * never to the data, when `current()` no longer names that quake: an old quake's stations are
 * never stored as the new one's. An error for an old quake is dropped the same way.
 * @param {(id:string) => Promise<any>} load
 * @param {() => string|null} current the quake loaded now
 * @returns {(id:string) => Promise<any|null>}
 */
export function latestLoader(load, current) {
  let pending = null;
  return async (id) => {
    if (pending?.id !== id) pending = { id, promise: load(id) };
    const p = pending;
    try {
      const d = await p.promise;
      return current() === id ? d : null;
    } catch (err) {
      if (current() !== id) return null;
      throw err;
    } finally {
      if (pending === p) pending = null;
    }
  };
}

/**
 * The student moves a mark: the biggest swing within ±MAGNITUDE.moveSec of tSec on one channel
 * becomes that channel's swing (and the station's value follows). Returns false if there is no
 * swing there. `reset` puts the app's own mark back.
 */
export function moveMark(st, k, tSec, { reset = false } = {}) {
  const c = st.channels[k];
  if (!c?.wa || c.gate !== 'ok') return false;
  let sw;
  if (reset) {
    sw = { i: c.autoI, j: c.autoJ, amp: Math.abs(c.wa[c.autoJ] - c.wa[c.autoI]) / 2 };
  } else {
    const at = (tSec - c.startSec) * c.sampleRate;
    const w = MAGNITUDE.moveSec * c.sampleRate;
    sw = halfPeakToPeak(c.wa, at - w, at + w);
  }
  if (!sw) return false;
  Object.assign(c, { i: sw.i, j: sw.j, ampMm: sw.amp, ml: stationML(sw.amp, st.distKm), moved: !reset });
  Object.assign(st, stationResult(st));
  return true;
}

/** The stations that count, and their middle value and mean (lib/magnitude.js eventML). */
export function summarize(stations) {
  const used = stations.filter((s) => s.gate === 'ok');
  return { used, dropped: stations.filter((s) => s.gate !== 'ok'), ...eventML(used.map((s) => s.ml)) };
}

/** Richter's curve for magnitude M: the swing (mm) it predicts at a distance. */
export const curveSwingMm = (M, distKm) => {
  const c = richterLogA0(distKm);
  return c === null ? null : 10 ** (M - c);
};

/** How many stations sit above and below the curve for magnitude M (the middle value balances them). */
export function aboveBelow(stations, M) {
  let above = 0;
  let below = 0;
  for (const s of stations) {
    if (s.gate !== 'ok') continue;
    if (s.ml > M + 1e-9) above++;
    else if (s.ml < M - 1e-9) below++;
  }
  return { above, below };
}

/**
 * What the Check compares with (review 4.2): UUSS's local magnitude (ML) when its phase-data
 * file is there, with its station values; otherwise the event's own magnitude, named by type,
 * marked rough unless it is an ML.
 * @param {object|null} uuss getMagnitudes() result
 * @param {object} event
 * @returns {{kind:'ML'|'fallback'|'none', value:number|null, type:string, stationCount:number|null,
 *   preferred:boolean, rough:boolean, stations:Map<string, {ml:number, weight:number, swingMm:number}[]>}}
 */
export function checkTarget(uuss, event) {
  const stations = new Map();
  for (const a of uuss?.amplitudes || []) {
    const key = `${a.net}.${a.sta}`;
    if (!stations.has(key)) stations.set(key, []);
    stations.get(key).push({ cha: a.cha, ml: a.stationML, weight: a.weight, swingMm: a.swingMm });
  }
  const ml = (uuss?.network || []).find((m) => /^ml$/i.test(m.type) && Number.isFinite(m.value));
  if (ml) {
    return { kind: 'ML', value: ml.value, type: ml.type, stationCount: ml.stationCount ?? null,
      preferred: !!ml.preferred, rough: false, stations };
  }
  if (Number.isFinite(event?.mag)) {
    const type = event.magType || '';
    return { kind: 'fallback', value: event.mag, type, stationCount: null, preferred: true,
      rough: !/^ml$/i.test(type), stations };
  }
  return { kind: 'none', value: null, type: '', stationCount: null, preferred: false, rough: true, stations };
}

/** UUSS's value for one station: the mean of its horizontal channels' station MLs (null if none). */
export function uussStationML(target, key) {
  const v = (target.stations.get(key) || []).filter((a) => /[NE12]$/.test(a.cha) && Number.isFinite(a.ml));
  if (!v.length) return null;
  return { ml: v.reduce((s, a) => s + a.ml, 0) / v.length, weighted: v.some((a) => a.weight > 0) };
}

/** Standard deviation (n − 1), or null for fewer than 2 values. */
export function spread(values) {
  const v = values.filter(Number.isFinite);
  if (v.length < 2) return null;
  const m = v.reduce((s, x) => s + x, 0) / v.length;
  return Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / (v.length - 1));
}

// --- The Kanosh pair (E's opener) --------------------------------------------------------------

/** The opener's window: seconds after each quake. */
export const PAIR_WINDOW = Object.freeze({ fromSec: 10, toSec: 75 });

/**
 * The two Kanosh quakes at MMU (docs/app/data/samples/qe-kanosh-pair/, made by
 * tools/quake-explorer/make-pair.mjs), as Wood-Anderson records with their biggest swings.
 * @param {{json:object, mseed:ArrayBuffer}} files pair.json and waveforms.mseed
 * @returns {{station:object, events:object[], channels:string[]}} events (bigger first), each
 *   with `records[cha] = {wa, startSec, sampleRate, ampMm, i, j}` for the two horizontals
 */
export function preparePair({ json, mseed }) {
  const { station, events, window } = json;
  const horiz = station.channels.filter((c) => /[NE12]$/.test(c.cha));
  const out = events.map((e) => {
    const from = e.timeMs - (window?.preSec ?? 10) * 1000;
    const to = e.timeMs + (window?.postSec ?? 90) * 1000;
    const traces = parseMiniseed(mseed, { fromMs: from, toMs: to });
    const records = {};
    for (const info of horiz) {
      const tr = traces.find((t) => t.sta === station.sta && t.cha === info.cha);
      if (!tr) continue;
      const v = toVelocity(tr.data, info);
      if (!v) continue;
      const wa = woodAnderson(v.data, tr.sampleRate);
      const startSec = (tr.startMs - e.timeMs) / 1000;
      const i0 = (PAIR_WINDOW.fromSec - startSec) * tr.sampleRate;
      const i1 = (PAIR_WINDOW.toSec - startSec) * tr.sampleRate;
      const sw = halfPeakToPeak(wa, i0, i1);
      records[info.cha] = { wa, startSec, sampleRate: tr.sampleRate, ampMm: sw?.amp ?? null, i: sw?.i, j: sw?.j };
    }
    return { ...e, records };
  });
  return { station, events: out, channels: horiz.map((c) => c.cha) };
}

/** "13.5": how many times taller the first swing is, and what the magnitudes predict. */
export function pairRatio(big, small) {
  return {
    measured: big.ampMm && small.ampMm ? big.ampMm / small.ampMm : null,
    predicted: 10 ** (big.mag - small.mag),
    steps: big.mag - small.mag,
  };
}
