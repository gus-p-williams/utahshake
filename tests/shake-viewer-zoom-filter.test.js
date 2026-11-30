// The School Shake Viewer's zoom panel (D16, Gus 2026-11-30): the spectrogram shows every
// frequency and marks only the edges of the band the trace uses; the Filter menu and a drag on
// the spectrogram stay in step; the label on the plot says which band the trace above uses.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  ZOOM_FILTERS, zoomFilterOptions, zoomFilter, spectrogramBand, afterSpectrogramBand, draggedFilter, traceFilterName,
  zoomLengthMenu, fmtZoomLength,
} from '../docs/app/js/shake-viewer/zoom-filter.js';
import { traceBandLabel, bandLabel, fmtHzPlain, SpectrogramView } from '../docs/app/js/quake-explorer/spectrogram-view.js';
import { HELI_FILTERS, ZOOM_SPANS } from '../docs/app/js/shake-viewer/config.js';

test('each preset marks its own edges on the spectrogram; raw marks none', () => {
  for (const f of ZOOM_FILTERS) {
    const b = spectrogramBand(f);
    if (f.id === 'raw') assert.equal(b, null);
    else assert.deepEqual(b, { lo: f.lo, hi: f.hi }, f.id);
  }
  assert.deepEqual(ZOOM_FILTERS.map((f) => f.id), [...HELI_FILTERS.filter((f) => f.id !== 'raw').map((f) => f.id), 'raw'],
    'the helicorder\'s bands, then raw');
  assert.deepEqual(spectrogramBand(zoomFilter('bp1-10', null)), { lo: 1, hi: 10 });
  assert.deepEqual(spectrogramBand(zoomFilter('bp5-20', null)), { lo: 5, hi: 20 });
});

test('a drag sets the band, the menu shows it "from the spectrogram", and its edges are the ones dragged', () => {
  const next = afterSpectrogramBand(2.3, 8.1, null);
  assert.deepEqual(next, { id: 'band', dragged: { lo: 2.3, hi: 8.1 } });
  const opts = zoomFilterOptions(next.dragged);
  assert.equal(opts.length, ZOOM_FILTERS.length + 1);
  assert.equal(opts.at(-1).label, '2.3–8.1 Hz (from the spectrogram)');
  const used = zoomFilter(next.id, next.dragged);
  assert.equal(used.id, 'band');
  assert.deepEqual(spectrogramBand(used), { lo: 2.3, hi: 8.1 }, 'the menu, the trace and the spectrogram agree');
  assert.equal(traceFilterName(used), '2.3–8.1 Hz');
  assert.equal(draggedFilter({ lo: 1, hi: 10 }).label, '1–10 Hz (from the spectrogram)', 'no needless ".0"');
});

test('a preset chosen after a drag: its edges are drawn, and the dragged band stays in the menu', () => {
  const dragged = { lo: 17, hi: 34 };
  const f = zoomFilter('bp5-20', dragged);
  assert.deepEqual(spectrogramBand(f), { lo: 5, hi: 20 });
  assert.ok(zoomFilterOptions(dragged).some((o) => o.id === 'band'));
});

test('clearing the band on the spectrogram (double-click, Escape) means raw: no edges', () => {
  const next = afterSpectrogramBand(null, null, { lo: 17, hi: 34 });
  assert.equal(next.id, 'raw');
  assert.deepEqual(next.dragged, { lo: 17, hi: 34 }, 'the last dragged band can be chosen again');
  assert.equal(spectrogramBand(zoomFilter(next.id, next.dragged)), null);
  assert.equal(traceFilterName(zoomFilter('raw', null)), 'raw (mean removed)');
  assert.equal(zoomFilter('band', null).id, ZOOM_FILTERS[0].id, 'no dragged band: the first preset');
});

test('traceBandLabel: says which band the trace above uses and that the spectrogram shows every frequency', () => {
  for (const learned of [false, true]) {
    const l = traceBandLabel({ lo: 1, hi: 10 }, learned);
    assert.equal(l.hint, !learned, 'the how-to (D35) until the student has dragged once');
    assert.ok(l.choices[0].includes('Trace above: 1–10 Hz'), l.choices[0]);
    assert.ok(l.choices[0].includes('the spectrogram shows every frequency'), l.choices[0]);
    assert.ok(l.choices.every((c, i) => i === 0 || c.length <= l.choices[i - 1].length), 'longest first');
    assert.ok(l.choices.every((c) => /1–10 Hz/.test(c)), 'every fallback still names the band');
  }
  assert.match(traceBandLabel({ lo: 1, hi: 10 }, false).choices[0], /^↕ Drag up or down to choose a band/);
});

test('traceBandLabel: raw says the trace is unfiltered and shows no band', () => {
  for (const learned of [false, true]) {
    const l = traceBandLabel(null, learned);
    assert.ok(l.choices.slice(0, 2).every((c) => /unfiltered/.test(c)), l.choices.join(' | '));
    assert.ok(l.choices.every((c) => !/Hz/.test(c)));
  }
});

test('fmtHzPlain drops only a needless ".0"; Quake Explorer B keeps its own label', () => {
  assert.equal(fmtHzPlain(1), '1');
  assert.equal(fmtHzPlain(2.5), '2.5');
  assert.equal(fmtHzPlain(10), '10');
  assert.equal(fmtHzPlain(0.5), '0.50');
  assert.match(bandLabel({ lo: 1, hi: 10 }, true).choices[0], /^1\.0–10 Hz/);
});

test('Zoom length menu: the usual lengths; a note opened at its own length is listed, in order, and selected', () => {
  assert.deepEqual(ZOOM_SPANS.map(fmtZoomLength), ['1 min', '2 min', '5 min', '10 min', '30 min', '1 hour']);
  const usual = zoomLengthMenu(ZOOM_SPANS, 300);
  assert.equal(usual.value, '300');
  assert.equal(usual.options.length, ZOOM_SPANS.length);
  const note = zoomLengthMenu(ZOOM_SPANS, 41 * 60, 'note length');
  assert.equal(note.value, 'shown');
  assert.deepEqual(note.options.map((o) => o.label), ['1 min', '2 min', '5 min', '10 min', '30 min', '41 min (note length)', '1 hour']);
  assert.equal(zoomLengthMenu(ZOOM_SPANS, 90).options[1].label, '1.5 min (note length)');
  assert.equal(zoomLengthMenu(ZOOM_SPANS, null).value, String(ZOOM_SPANS[0]));
  assert.equal(fmtZoomLength(45), '45 s');
});

/** What SpectrogramView._drawBand draws for a band style, on a stub that records every call. */
function drawBand(style) {
  const calls = [];
  const state = {};
  const ctx = new Proxy(state, {
    get(t, k) {
      if (k in t) return t[k];
      if (k === 'measureText') return () => ({ width: 20 });
      return (...args) => calls.push({ fn: k, args, alpha: t.globalAlpha ?? 1 });
    },
    set(t, k, v) { t[k] = v; return true; },
  });
  const view = Object.create(SpectrogramView.prototype); // no canvas needed: only the drawing is tested
  Object.defineProperty(view, '_plotH', { value: 200 });
  Object.assign(view, {
    ctx, bandStyle: style, band: { lo: 10, hi: 30 }, selectable: true, _hotEdge: null,
    _col: { bg: '#fff', text: '#555', accent: '#00f', accentText: '#fff' },
    _yOfF: (f) => 200 * (1 - f / 50), // 30 Hz at y 80, 10 Hz at y 160
  });
  view._drawBand(400);
  return calls;
}

test('band styles, drawn: "dim" covers the plot outside the band; "edges" leaves the picture whole and dashes the edges', () => {
  const wide = (calls) => calls.filter((c) => c.fn === 'fillRect' && c.args[0] === 0 && c.args[2] === 400);
  const dim = drawBand('dim');
  assert.deepEqual(wide(dim).map((c) => c.args), [[0, 0, 400, 80], [0, 160, 400, 40]], 'above 30 Hz and below 10 Hz');
  assert.ok(wide(dim).every((c) => c.alpha === 0.6));
  assert.ok(!dim.some((c) => c.fn === 'setLineDash'), 'solid edges');
  const edges = drawBand('edges');
  assert.deepEqual(wide(edges), [], 'nothing dimmed');
  assert.equal(edges.filter((c) => c.fn === 'setLineDash' && c.args[0].length).length, 2, 'two dashed edges');
  assert.equal(edges.filter((c) => c.fn === 'fillText').map((c) => c.args[0]).join(' '), '30 Hz 10 Hz', 'edge labels without ".0"');
});

test('the viewer marks only the band edges; Quake Explorer B still dims outside its band', () => {
  const read = (p) => fs.readFileSync(new URL(`../docs/app/js/${p}`, import.meta.url), 'utf8');
  assert.match(read('shake-viewer/app.js'), /bandStyle: 'edges'/);
  for (const f of fs.readdirSync(new URL('../docs/app/js/quake-explorer/', import.meta.url))) {
    if (f.endsWith('.js') && f !== 'spectrogram-view.js') assert.doesNotMatch(read(`quake-explorer/${f}`), /bandStyle/, f);
  }
  assert.match(read('quake-explorer/spectrogram-view.js'), /this\.bandStyle = opt\.bandStyle === 'edges' \? 'edges' : 'dim'/);
});
