// The zoom panel's Filter menu and the spectrogram's band, kept in step (Gus, 2026-11-30; D16).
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
