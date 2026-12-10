// Settings for Quake Explorer. Shared items (schools, region, credits) come
// from ../config.js; numbers marked "Phase 0" were checked with real data
// (planning/quake-explorer.md, section 9).

export { SCHOOLS, REGION, ATTRIBUTION } from '../config.js';

export const QUAKE_EXPLORER = {
  // Quake list.
  recentDays: 365,
  minMagnitude: 2.5,

  // A. Record section: one station per distance band out to maxKm.
  section: {
    maxKm: 300,
    bandKm: 12.5,
    preSec: 10,          // window before the origin time
    postSec: 110,        // S at 300 km arrives ~90 s after the origin
    channels: 'HH?,EH?,BH?',
    filter: { lo: 1, hi: 10 },
    reduceKmS: 8,        // "reduced time" t − d / 8 makes Pn run straight down
  },
  // Computer (AIC) picks are shown only when the arrival clearly stands out.
  computerPickSnr: { P: 8, S: 2 },
  // Simple crust model for the reveal's travel-time curves (Phase 0 fits:
  // Pg 6.1 km/s near the quake, Pn 7.8 km/s, Magna crust ~37 km; S speeds
  // from the analysts' S picks and Vp/Vs ≈ 1.75).
  model: { vp1: 6.1, vp2: 7.8, vs1: 3.5, vs2: 4.45, crustKm: 37 },

  // B. Frequencies and sound.
  frequencies: {
    filter: { lo: 1, hi: 10 },
    speedUps: [50, 100, 200, 400],
    defaultSpeedUp: 100,
  },

  // C. Particle motion (Phase 0: 1–5 Hz and a 0.3–0.5 s window from the P
  // pick gave a median error of 12–14°; trust it within ~100 km).
  motion: {
    filter: { lo: 1, hi: 5 },
    windowSec: 0.5,
    leadSec: 0.05,       // start the window just before the P pick
    goodWithinKm: 100,
    trust: { linearity: 0.8, upAway: 0.5 },
  },
};

/**
 * Quakes students can always load; each has an offline sample
 * (docs/app/data/samples/<sample>/). Labels avoid place names where the
 * investigation is to find the direction (C), since a name gives it away.
 */
// station: the one B, C and D start on (a school stand-in where it works well).
// note: what the quake is good for. How clear S is ("clear S at 17 of 24 stations") comes
// from tools/quake-explorer/clear-s-check.mjs; tests/clear-s.test.js keeps the notes true.
export const EXPLORER_PRESETS = [
  { id: 'uu80162166', sample: 'qe-junction', views: ['record-section', 'frequencies', 'motion'], station: 'MTPU',
    label: '2026 Junction quake (M3.3)', note: 'the worked example; clear S at 17 of 24 stations: best for S − P' },
  { id: 'uu60363602', sample: 'qe-magna', views: ['record-section', 'motion'], sectionKm: 400, station: 'SPU',
    label: '2020 Magna earthquake (M5.7)', note: 'a bigger quake: look for the bend at 150 km (S is hard to see)',
    stationNotes: {
      SGU: "in 2020 its record is about 100 times weaker than its neighbors'; no clear quake. " +
        'Its up-down sensor also read about 100 times too weak from December 2023 to May 2024',
    } },
  // The Leamington pair opens at NLU (healthy, about 47 km from both). Not SUU, the Juab
  // stand-in: in low notes its up-down sensor records about a twentieth of its sideways ones, where
  // healthy stations record 0.3–0.7 (science review S1).
  { id: 'uu80161881', sample: 'qe-leamington-blast', views: ['frequencies'], pair: 'uu80120191', station: 'NLU',
    label: '2026 quarry blast near Leamington (M2.1)', note: 'compare with the quake 13 km away' },
  { id: 'uu80120191', sample: 'qe-leamington-quake', views: ['frequencies'], pair: 'uu80161881', station: 'NLU',
    label: '2025 earthquake near Leamington (M2.1)', note: 'compare with the quarry blast' },
  { id: 'uu80158051', sample: 'qe-kenilworth', views: ['motion', 'frequencies'], hidePlace: true, station: 'TMU',
    label: '2026 quake (M2.7) recorded at Wasatch Academy', note: 'which way did it come from? (S is faint)' },
  { id: 'us7000qd1y', sample: 'qe-sand-point', views: ['distant', 'frequencies', 'motion'], station: 'SGU',
    label: '2025 Sand Point, Alaska earthquake (M7.3)', note: 'P, S and surface waves from 4,000 km away' },
];

/**
 * The quake A and C suggest for a clear S (A's S ruler, C's one-station S − P), with a
 * "Load it" button. Hidden when that quake is loaded (and in C for distant quakes).
 * Counts from tools/quake-explorer/clear-s-check.mjs, checked by tests/clear-s.test.js.
 */
export const CLEAR_S_QUAKE = {
  id: 'uu80162166',
  A: 'For a clear S, try the 2026 Junction quake: S stands out at 17 of its 24 stations.',
  C: 'For a clear S − P, try the 2026 Junction quake: S stands out at 12 of its 13 three-component stations.',
};

/**
 * Known faults in a station's sensors, by date (UTC), for any quake inside the dates (live or
 * offline): shown in A beside the clipped stations, and in B and C when the station is chosen.
 * SUU, the Juab stand-in: science review 2026-12-04, S1; Reading a seismogram, "A faulty
 * channel". The fault was found in records from January 2025 on; nothing is claimed before.
 */
export const SENSOR_NOTES = [
  { sta: 'SUU', fromMs: Date.UTC(2025, 0, 1), toMs: Infinity,
    text: 'its up-down sensor has recorded low notes (below about 8 Hz) far too weakly since at least ' +
      "January 2025, so its up-and-down motion and its balance of high and low notes are not the " +
      "ground's. Its sideways sensors are fine" },
];

/** The sensor notes for one station at the time of a quake (no "STA:" in front). */
export function sensorNotes(sta, timeMs) {
  return SENSOR_NOTES.filter((n) => n.sta === sta && timeMs >= n.fromMs && timeMs < n.toMs).map((n) => n.text);
}

/**
 * Notes on particular stations' records for one quake (a preset's stationNotes, and the
 * sensor notes for the quake's date), for the stations that are shown, as "STA: note" lines.
 * Investigation A lists them beside the clipped stations.
 * @param {string} eventId
 * @param {string[]} stations station codes on the page
 * @param {number} [timeMs] the quake's time, for the sensor notes
 * @returns {string[]}
 */
export function stationNotes(eventId, stations, timeMs) {
  const notes = EXPLORER_PRESETS.find((p) => p.id === eventId)?.stationNotes ?? {};
  return [...new Set(stations)].flatMap((s) => [notes[s], ...(Number.isFinite(timeMs) ? sensorNotes(s, timeMs) : [])]
    .filter(Boolean).map((n) => `${s}: ${n}`));
}

/** Settings for distant quakes (investigation D). */
export const DISTANT = {
  minMagnitude: 6.5,
  decimateTo: 20,       // samples per second; plenty for waves slower than 2 Hz
  // Stations near the schools with broadband (HH) sensors.
  stations: ['SGU', 'TMU'],
  travelTimes: '../../data/traveltimes-iasp91.json',
};
