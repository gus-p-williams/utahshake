// The zoom panel's menus: the Filter menu and the spectrogram's band, kept in step (Gus,
// 2026-11-30; D16), and the Zoom length menu, which always says how long a window is open.
//
// The spectrogram always shows every frequency, even when the trace above it is filtered. The
// band the trace uses is marked on it by its two edges: a preset chosen in the menu draws its
// edges, and dragging on the spectrogram sets the band and shows it in the menu as
// "2–8 Hz (from the spectrogram)". Raw marks no band (the label on the plot says the trace is
// unfiltered); a double-click or Escape on the spectrogram goes back to raw.
//
// Pure functions (no page); tests in tests/shake-viewer-zoom-filter.test.js.
import { fmtHzPlain } from '../quake-explorer/spectrogram-view.js';
import { HELI_FILTERS } from './config.js';

/** The presets: the helicorder's bands, then raw. */
export const ZOOM_FILTERS = Object.freeze([
  ...HELI_FILTERS.filter((f) => f.id !== 'raw'),
  Object.freeze({ id: 'raw', label: 'Raw (mean removed)' }),
]);

/** The menu's choice for a band dragged on the spectrogram ({lo, hi} Hz), or null for none. */
export function draggedFilter(band) {
  if (!band) return null;
  return { id: 'band', lo: band.lo, hi: band.hi, label: `${fmtHzPlain(band.lo)}–${fmtHzPlain(band.hi)} Hz (from the spectrogram)` };
}

/** The Filter menu: the presets, then the band last dragged on the spectrogram, if any. */
export function zoomFilterOptions(dragged) {
  const d = draggedFilter(dragged);
  return d ? [...ZOOM_FILTERS, d] : [...ZOOM_FILTERS];
}

/** The filter with this id in the menu (the first preset if it isn't there). */
export function zoomFilter(id, dragged) {
  const opts = zoomFilterOptions(dragged);
  return opts.find((f) => f.id === id) ?? opts[0];
}

/** The band edges the spectrogram marks for a filter: {lo, hi} Hz, or null (raw: none). */
export function spectrogramBand(filter) {
  return filter && Number.isFinite(filter.lo) && Number.isFinite(filter.hi) ? { lo: filter.lo, hi: filter.hi } : null;
}

/**
 * The menu after the spectrogram reports a band (a drag, the arrow keys, a double-click or
 * Escape): the id to select, and the band kept as "from the spectrogram". Clearing the band
 * means raw; the last dragged band stays in the menu to go back to.
 * @param {number|null} lo
 * @param {number|null} hi
 * @param {{lo:number, hi:number}|null} [dragged] the band dragged before
 * @returns {{id: string, dragged: {lo:number, hi:number}|null}}
 */
export function afterSpectrogramBand(lo, hi, dragged = null) {
  if (lo == null || hi == null) return { id: 'raw', dragged };
  return { id: 'band', dragged: { lo, hi } };
}

/** The filter's name on the trace's own label: "1–10 Hz", "raw (mean removed)". */
export function traceFilterName(filter) {
  return filter.id === 'raw' ? 'raw (mean removed)' : filter.label.replace(/ \(.*\)$/, '');
}

// --- the Zoom length menu ------------------------------------------------------------------

/** A zoom length as the menu writes it: "30 s", "5 min", "41 min", "1 hour". */
export function fmtZoomLength(sec) {
  if (sec < 60) return `${Math.round(sec)} s`;
  if (sec % 3600 === 0) return `${sec / 3600} hour${sec === 3600 ? '' : 's'}`;
  return `${+(sec / 60).toFixed(1)} min`;
}

/**
 * The Zoom length menu for the window the panel shows (shownSec; null when nothing is open):
 * the usual lengths, and, when the window has another length (a note opened at its own length,
 * "Zoom in" in the notes list), that length too, labeled with why, in order, and selected; so
 * the menu always says how long a window is open. Its value is "shown".
 * @param {number[]} spans the usual lengths, seconds
 * @param {number|null} shownSec
 * @param {string} [why]
 * @returns {{options: {value:string, label:string}[], value: string}}
 */
export function zoomLengthMenu(spans, shownSec, why = 'note length') {
  const options = spans.map((s) => ({ value: String(s), label: fmtZoomLength(s), sec: s }));
  if (shownSec == null || spans.includes(shownSec)) {
    return { options: options.map(({ value, label }) => ({ value, label })), value: String(shownSec ?? spans[0]) };
  }
  options.push({ value: 'shown', label: `${fmtZoomLength(shownSec)} (${why})`, sec: shownSec });
  options.sort((a, b) => a.sec - b.sec);
  return { options: options.map(({ value, label }) => ({ value, label })), value: 'shown' };
}
