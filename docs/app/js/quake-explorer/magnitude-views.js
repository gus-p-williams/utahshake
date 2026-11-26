// Investigation E's two plots (canvas, no library):
//
//   SwingRecordView  records as Richter's Wood-Anderson seismograph would have drawn them, in
//                    millimeters, one per row, each with its biggest swing marked (two dots and a
//                    bracket: "half of this = 2.39 mm"). Rows share one scale (to see that a
//                    small quake hardly shows) unless a row has a gain ("drawn 10 times taller").
//                    Clicking a row can move its mark to the biggest swing near the click.
//   MagnitudeChart   each station's swing against its distance, both on log scales, with
//                    Richter's distance curve: its shape is fixed, and the student drags it up or
//                    down (or uses the arrow keys) until it runs through the middle of the
//                    stations. The curve's height is the magnitude: at 100 km it reads
//                    M = 3 + log(swing in mm), Richter's own definition.
//
// Both say how to use them on the plot itself, in an accent "pill" until the student first
// does it (decision D35), as the spectrogram in B does.
import { richterLogA0 } from '../lib/magnitude.js';

const FONT = (px, w = '') => `${w ? `${w} ` : ''}${px}px system-ui, sans-serif`;

function colors() {
  const css = getComputedStyle(document.documentElement);
  const v = (name, fb) => css.getPropertyValue(name).trim() || fb;
  return {
    bg: v('--trace-bg', '#fff'), text: v('--text', '#111'), muted: v('--muted', '#5b6472'),
    grid: v('--grid', '#e8ebef'), border: v('--border', '#d0d5dc'), accent: v('--accent', '#1d4ed8'),
    accentText: v('--accent-text', '#fff'), trace: v('--trace', v('--text', '#111')),
    school: v('--school', v('--warn', '#b45309')), curve: v('--pick-s', '#c0262d'),
    mark: v('--proto', '#7c3aed'), ok: v('--ok', '#15803d'), p: v('--pick-p', '#1d4ed8'),
  };
}

/** Redraw on resize and when the page's light/dark theme changes. */
function watch(canvas, draw) {
  new ResizeObserver(() => draw()).observe(canvas);
  window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', () => draw());
  new MutationObserver(() => draw()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}

/** Set the canvas to its CSS size at the screen's pixel ratio; returns {g, w, h} or null if hidden. */
function prepare(canvas) {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!w || !h) return null;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const g = canvas.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { g, w, h };
}

/** A rounded label ("pill"), centered at x; accent and bold for a how-to hint. */
function pill(g, C, text, x, y, { hint = false, maxW = 600, size = 12 } = {}) {
  g.save();
  g.font = FONT(size, hint ? '600' : '');
  const pad = 9;
  const tw = Math.min(g.measureText(text).width, maxW - 2 * pad);
  const bw = tw + 2 * pad;
  const bh = size + 9;
  const x0 = Math.round(x - bw / 2);
  g.beginPath();
  if (g.roundRect) g.roundRect(x0, y, bw, bh, bh / 2); else g.rect(x0, y, bw, bh);
  if (hint) { g.fillStyle = C.accent; g.fill(); } else {
    g.globalAlpha = 0.9; g.fillStyle = C.bg; g.fill(); g.globalAlpha = 1;
    g.strokeStyle = C.border; g.lineWidth = 1; g.stroke();
  }
  g.fillStyle = hint ? C.accentText : C.text;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, x, y + bh / 2 + 0.5, bw - 2 * pad);
  g.restore();
  return bh;
}

/** The first of `choices` that fits in maxW at the current font. */
const fits = (g, choices, maxW) => choices.find((t) => g.measureText(t).width <= maxW) ?? choices.at(-1);

/** "2.39", "0.166", "12.4": three significant figures, at most 3 decimals. */
export const fmtMm = (mm) => (mm >= 10 ? mm.toFixed(1) : mm >= 1 ? mm.toFixed(2) : mm.toFixed(3));

/** 1-2-5 step for a ± axis of half-height `max`. */
function niceTick(max) {
  const p = 10 ** Math.floor(Math.log10(max));
  for (const m of [1, 2, 5, 10]) if (m * p >= max * 0.45) return m * p;
  return p * 10;
}

export class SwingRecordView {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {{onPick?:(row:number, tSec:number)=>void}} [opt] with onPick, clicking a row asks
   *   to move that row's mark to the click
   */
  constructor(canvas, opt = {}) {
    this.canvas = canvas;
    this.onPick = opt.onPick || null;
    this.rows = [];
    this.tMin = 0;
    this.tMax = 60;
    this.hint = null;           // { text: string[], bold: boolean }
    this._layout = null;
    watch(canvas, () => this.draw());
    if (this.onPick) {
      canvas.addEventListener('click', (ev) => {
        const L = this._layout;
        if (!L) return;
        const r = canvas.getBoundingClientRect();
        const x = ev.clientX - r.left;
        const y = ev.clientY - r.top;
        const row = L.rows.findIndex((b) => y >= b.top && y < b.top + b.h);
        if (row < 0 || x < L.x0 || x > L.x1 || !this.rows[row]?.mark) return;
        this.onPick(row, this.tMin + ((x - L.x0) / (L.x1 - L.x0)) * (this.tMax - this.tMin));
      });
    }
  }

  /**
   * @param {object} d
   * @param {Array<{label:string, data:ArrayLike<number>, startSec:number, sampleRate:number,
   *   mark?:{i:number, j:number, amp:number}|null, gain?:number, moved?:boolean, note?:string,
   *   window?:[number, number]}>} d.rows data in mm on the Wood-Anderson; gain draws a row taller
   * @param {number} d.tMin
   * @param {number} d.tMax
   */
  setData({ rows, tMin, tMax }) {
    this.rows = rows;
    this.tMin = tMin;
    this.tMax = tMax;
    this.draw();
  }

  /** The how-to line on the plot: choices from long to short; bold until the student has done it. */
  setHint(hint) { this.hint = hint; this.draw(); }

  draw() {
    const P = prepare(this.canvas);
    if (!P) return;
    const { g, w, h } = P;
    const C = colors();
    g.fillStyle = C.bg;
    g.fillRect(0, 0, w, h);
    if (!this.rows.length) { this._layout = null; return; }
    const narrow = w < 520;
    const x0 = narrow ? 44 : 56;
    const x1 = w - 10;
    const top = this.hint ? 30 : 8;
    const bottom = h - 26;
    const n = this.rows.length;
    const rowH = (bottom - top) / n;
    const X = (t) => x0 + ((t - this.tMin) / (this.tMax - this.tMin)) * (x1 - x0);
    const idx = (r, t) => (t - r.startSec) * r.sampleRate;

    // One scale for all rows (in mm), from the biggest wiggle on screen.
    let peak = 0;
    for (const r of this.rows) {
      const a = Math.max(0, Math.floor(idx(r, this.tMin)));
      const b = Math.min(r.data.length, Math.ceil(idx(r, this.tMax)));
      for (let i = a; i < b; i++) { const v = Math.abs(r.data[i]); if (v > peak) peak = v; }
    }
    peak ||= 1;
    const tick = niceTick(peak);
    const layout = { x0, x1, rows: [] };

    // Time axis.
    g.font = FONT(11);
    g.fillStyle = C.muted;
    g.strokeStyle = C.grid;
    g.lineWidth = 1;
    g.textAlign = 'center';
    const span = this.tMax - this.tMin;
    const step = span > 60 ? 10 : 5;
    for (let t = Math.ceil(this.tMin / step) * step; t <= this.tMax; t += step) {
      g.beginPath(); g.moveTo(X(t), top); g.lineTo(X(t), bottom); g.stroke();
      g.fillText(`${t}`, X(t), bottom + 13);
    }
    g.fillText('seconds after the quake', (x0 + x1) / 2, h - 2);

    this.rows.forEach((r, k) => {
      const rt = top + k * rowH;
      const mid = rt + rowH / 2 + 6;
      const half = rowH / 2 - 12;
      const gain = r.gain || 1;
      const Y = (v) => mid - (v * gain / peak) * half;
      layout.rows.push({ top: rt, h: rowH });
      // the swing window (where the app looked for the biggest swing)
      if (r.window) {
        g.fillStyle = `${C.accent}14`;
        g.fillRect(X(Math.max(this.tMin, r.window[0])), rt + 14, X(Math.min(this.tMax, r.window[1])) - X(Math.max(this.tMin, r.window[0])), rowH - 16);
      }
      // y ticks: ± tick mm (in this row's own drawing scale)
      const rt2 = tick / gain;
      g.strokeStyle = C.grid;
      g.fillStyle = C.muted;
      g.font = FONT(10);
      g.textAlign = 'right';
      for (const s of [1, -1]) {
        const y = Y(s * rt2);
        if (y < rt + 12 || y > rt + rowH) continue;
        g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
        g.fillText(`${s > 0 ? '+' : '−'}${fmtMm(rt2)}`, x0 - 4, y + 3);
      }
      g.fillText('0 mm', x0 - 4, mid + 3);
      g.strokeStyle = C.border;
      g.beginPath(); g.moveTo(x0, mid); g.lineTo(x1, mid); g.stroke();
      // label
      g.font = FONT(12, '600');
      g.textAlign = 'left';
      g.fillStyle = C.text;
      g.fillText(r.label, x0 + 4, rt + 12, x1 - x0 - 8);
      if (gain !== 1 || r.note) {
        const lw = Math.min(g.measureText(r.label).width, x1 - x0 - 8);
        g.font = FONT(11);
        g.fillStyle = C.mark;
        g.fillText(r.note || `drawn ${gain} times taller`, x0 + 12 + lw, rt + 12);
      }
      // trace: min/max per pixel column
      g.save();
      g.beginPath(); g.rect(x0, rt + 14, x1 - x0, rowH - 14); g.clip();
      g.strokeStyle = C.trace;
      g.lineWidth = 1;
      g.beginPath();
      const cols = Math.max(1, Math.round(x1 - x0));
      for (let c = 0; c < cols; c++) {
        const ta = this.tMin + (c / cols) * span;
        const tb = this.tMin + ((c + 1) / cols) * span;
        const a = Math.max(0, Math.floor(idx(r, ta)));
        const b = Math.min(r.data.length, Math.max(a + 1, Math.ceil(idx(r, tb))));
        let lo = Infinity;
        let hi = -Infinity;
        for (let i = a; i < b; i++) { const v = r.data[i]; if (v < lo) lo = v; if (v > hi) hi = v; }
        if (lo === Infinity) continue;
        g.moveTo(x0 + c + 0.5, Y(hi)); g.lineTo(x0 + c + 0.5, Y(lo) + 0.5);
      }
      g.stroke();
      g.restore();
      // the biggest swing
      const m = r.mark;
      if (m && Number.isFinite(m.i) && Number.isFinite(m.j)) {
        const ti = r.startSec + m.i / r.sampleRate;
        const tj = r.startSec + m.j / r.sampleRate;
        const yi = Y(r.data[m.i]);
        const yj = Y(r.data[m.j]);
        g.fillStyle = C.mark;
        for (const [t, y] of [[ti, yi], [tj, yj]]) {
          g.beginPath(); g.arc(X(t), y, 3.5, 0, 2 * Math.PI); g.fill();
        }
        const bx = Math.min(x1 - 6, X(Math.max(ti, tj)) + 8);
        g.strokeStyle = C.mark;
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(bx - 4, yi); g.lineTo(bx, yi); g.lineTo(bx, yj); g.lineTo(bx - 4, yj);
        g.stroke();
        g.font = FONT(narrow ? 11 : 12, '600');
        const text = `${r.moved ? 'your mark: ' : ''}half of this = ${fmtMm(m.amp)} mm`;
        const tw = g.measureText(text).width;
        const right = bx + 6 + tw < x1;
        const tx = right ? bx + 6 : X(Math.min(ti, tj)) - 8 - tw;
        // keep the label inside the row, on a background so the wiggles don't run through it
        const ty = Math.max(rt + 28, Math.min(rt + rowH - 6, Math.min(yi, yj) - 4));
        g.globalAlpha = 0.88;
        g.fillStyle = C.bg;
        g.fillRect(tx - 3, ty - 12, tw + 6, 16);
        g.globalAlpha = 1;
        g.textAlign = 'left';
        g.fillStyle = C.mark;
        g.fillText(text, tx, ty);
      }
    });

    if (this.hint) {
      g.font = FONT(12, this.hint.bold ? '600' : '');
      pill(g, C, fits(g, this.hint.text, x1 - x0 - 20), (x0 + x1) / 2, 4, { hint: this.hint.bold, maxW: x1 - x0 });
    }
    this._layout = layout;
  }
}

/** Distances (km) for the chart's x ticks. */
const D_TICKS = [10, 20, 30, 50, 100, 200, 300];

export class MagnitudeChart {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {{onCurve:(M:number, info:{first:boolean})=>void, onSelect:(key:string)=>void}} cb
   *   onCurve's first: the student moved the curve for the first time
   */
  constructor(canvas, cb) {
    this.canvas = canvas;
    this.cb = cb;
    this.stations = [];
    this.M = 3;
    this.learned = false;     // the student has moved the curve (the hint gives way)
    this.selected = null;
    this.reveal = null;       // { ml, label }
    this.vertical = false;    // some points are up-down sensors (hollow squares)
    this._L = null;
    watch(canvas, () => this.draw());
    canvas.tabIndex = 0;
    canvas.addEventListener('pointerdown', (ev) => this._down(ev));
    canvas.addEventListener('pointermove', (ev) => this._move(ev));
    canvas.addEventListener('pointerup', (ev) => this._up(ev));
    canvas.addEventListener('pointercancel', (ev) => this._up(ev));
    canvas.addEventListener('keydown', (ev) => this._key(ev));
  }

  /**
   * @param {Array<{key:string, sta:string, distKm:number, swingMm:number, ml:number,
   *   school?:boolean, vertical?:boolean}>} stations the stations that count
   */
  setData(stations) {
    this.stations = stations.filter((s) => Number.isFinite(s.swingMm) && s.swingMm > 0);
    this.draw();
  }

  setCurve(M) { this.M = M; this.draw(); }
  setSelected(key) { this.selected = key; this.draw(); }
  setReveal(r) { this.reveal = r; this.draw(); }
  setLearned(on) { this.learned = on; this.draw(); }

  /** Stations above and below the curve (the middle value balances them). */
  counts() {
    let above = 0;
    let below = 0;
    for (const s of this.stations) {
      if (s.ml > this.M + 1e-9) above++; else if (s.ml < this.M - 1e-9) below++;
    }
    return { above, below };
  }

  _scales(w, h) {
    const narrow = w < 520;
    const L = { l: narrow ? 46 : 58, r: 12, t: 32, b: 34 };
    const ds = this.stations.map((s) => s.distKm);
    const dLo = Math.min(10, ...ds);
    const dHi = Math.max(300, ...ds);
    const sw = this.stations.map((s) => s.swingMm);
    // y range: the stations and the curve over the plotted distances, a little padded
    const cv = [this.M, this.reveal?.ml].filter(Number.isFinite)
      .flatMap((M) => [10 ** (M - richterLogA0(dLo)), 10 ** (M - richterLogA0(dHi))]);
    const all = [...sw, ...cv].filter((v) => v > 0);
    let yLo = Math.log10(Math.min(...all)) - 0.25;
    let yHi = Math.log10(Math.max(...all)) + 0.25;
    if (!Number.isFinite(yLo)) { yLo = -2; yHi = 2; }
    // keep the range from jumping while the curve is dragged: snap out to half decades
    yLo = Math.floor(yLo * 2) / 2;
    yHi = Math.ceil(yHi * 2) / 2;
    if (this._yr && this._drag) { yLo = Math.min(yLo, this._yr[0]); yHi = Math.max(yHi, this._yr[1]); }
    this._yr = [yLo, yHi];
    const lx0 = Math.log10(dLo);
    const lx1 = Math.log10(dHi);
    return {
      ...L, narrow, w, h, dLo, dHi,
      X: (d) => L.l + ((Math.log10(d) - lx0) / (lx1 - lx0)) * (w - L.l - L.r),
      Y: (mm) => h - L.b - ((Math.log10(mm) - yLo) / (yHi - yLo)) * (h - L.t - L.b),
      pxPerDecade: (h - L.t - L.b) / (yHi - yLo),
      yLo, yHi,
    };
  }

  draw() {
    const P = prepare(this.canvas);
    if (!P) return;
    const { g, w, h } = P;
    const C = colors();
    g.fillStyle = C.bg;
    g.fillRect(0, 0, w, h);
    if (!this.stations.length) { this._L = null; return; }
    const S = this._scales(w, h);
    this._L = S;
    const { X, Y } = S;

    // grid and axes
    g.font = FONT(11);
    g.lineWidth = 1;
    g.strokeStyle = C.grid;
    g.fillStyle = C.muted;
    g.textAlign = 'center';
    for (const d of D_TICKS) {
      if (d < S.dLo || d > S.dHi) continue;
      g.beginPath(); g.moveTo(X(d), S.t); g.lineTo(X(d), h - S.b); g.stroke();
      g.fillText(`${d}`, X(d), h - S.b + 14);
    }
    g.fillText('distance from the quake, km (log scale)', (S.l + w - S.r) / 2, h - 3);
    g.textAlign = 'right';
    for (let e = Math.ceil(S.yLo); e <= Math.floor(S.yHi); e++) {
      const y = Y(10 ** e);
      g.beginPath(); g.moveTo(S.l, y); g.lineTo(w - S.r, y); g.stroke();
      g.fillText(fmtMm(10 ** e).replace(/\.?0+$/, '') || '0', S.l - 5, y + 4);
    }
    g.save();
    g.translate(12, (S.t + h - S.b) / 2);
    g.rotate(-Math.PI / 2);
    g.textAlign = 'center';
    g.fillText(S.narrow ? 'biggest swing, mm' : 'biggest swing on the seismograph, mm (log)', 0, 0);
    g.restore();

    // 100 km: Richter's definition
    const at100 = 10 ** (this.M - richterLogA0(100));
    g.strokeStyle = C.muted;
    g.setLineDash([4, 4]);
    g.beginPath(); g.moveTo(X(100), S.t); g.lineTo(X(100), h - S.b); g.stroke();
    g.setLineDash([]);

    // the University of Utah's magnitude (after the Check)
    const curve = (M, color, width, dash = []) => {
      g.save();
      g.beginPath(); g.rect(S.l, S.t, w - S.l - S.r, h - S.t - S.b); g.clip();
      g.strokeStyle = color;
      g.lineWidth = width;
      g.setLineDash(dash);
      g.beginPath();
      let first = true;
      for (let d = S.dLo; d <= S.dHi + 0.01; d += Math.max(0.5, d / 60)) {
        const y = Y(10 ** (M - richterLogA0(d)));
        if (first) { g.moveTo(X(d), y); first = false; } else g.lineTo(X(d), y);
      }
      g.stroke();
      g.restore();
    };
    if (this.reveal && Number.isFinite(this.reveal.ml)) {
      curve(this.reveal.ml, C.ok, 2, [7, 4]);
      // labeled at the near end, away from the 100 km label
      g.font = FONT(12, '600');
      g.fillStyle = C.ok;
      g.textAlign = 'left';
      const dL = S.dLo * 1.15;
      const yR = Y(10 ** (this.reveal.ml - richterLogA0(dL)));
      g.fillText(this.reveal.label, X(dL), yR > S.t + 40 ? yR - 8 : yR + 18);
    }

    // the stations
    for (const s of this.stations) {
      const x = X(s.distKm);
      const y = Y(s.swingMm);
      const col = s.school ? C.school : C.p;
      g.lineWidth = 1.5;
      g.strokeStyle = col;
      g.fillStyle = col;
      g.beginPath();
      if (s.vertical) { g.rect(x - 4.5, y - 4.5, 9, 9); g.stroke(); } else { g.arc(x, y, 5, 0, 2 * Math.PI); g.fill(); }
      if (s.key === this.selected) {
        g.strokeStyle = C.text;
        g.lineWidth = 2;
        g.beginPath(); g.arc(x, y, 9, 0, 2 * Math.PI); g.stroke();
      }
    }

    // Richter's curve (the student's)
    curve(this.M, C.curve, 2.5);
    g.fillStyle = C.curve;
    g.beginPath(); g.arc(X(100), Y(at100), 4.5, 0, 2 * Math.PI); g.fill();
    g.font = FONT(S.narrow ? 11 : 12, '600');
    const lab = fits(g, [
      `at 100 km: ${fmtMm(at100)} mm, so M = 3 + log ${fmtMm(at100)} = ${this.M.toFixed(2)}`,
      `100 km: ${fmtMm(at100)} mm → M ${this.M.toFixed(2)}`,
      `M ${this.M.toFixed(2)}`,
    ], w - S.r - X(100) - 12);
    g.textAlign = 'left';
    const yl = Y(at100) - 10 < S.t + 26 ? Y(at100) + 20 : Y(at100) - 10;
    const lw = g.measureText(lab).width;
    g.globalAlpha = 0.85;
    g.fillStyle = C.bg;
    g.fillRect(X(100) + 5, yl - 12, lw + 6, 16);
    g.globalAlpha = 1;
    g.fillStyle = C.curve;
    g.fillText(lab, X(100) + 8, yl);

    // the selected station's name
    const sel = this.stations.find((s) => s.key === this.selected);
    if (sel) {
      g.font = FONT(11, '600');
      g.fillStyle = C.text;
      const x = X(sel.distKm);
      g.textAlign = x > w - 120 ? 'right' : 'left';
      g.fillText(`${sel.sta}: M ${sel.ml.toFixed(2)}`, x + (x > w - 120 ? -12 : 12), Y(sel.swingMm) + 4);
    }

    // how to use it, or what it says
    const { above, below } = this.counts();
    g.font = FONT(12, this.learned ? '' : '600');
    const text = this.learned
      ? fits(g, [`Richter's curve: magnitude ${this.M.toFixed(2)} · ${above} stations above it, ${below} below`,
        `M ${this.M.toFixed(2)} · ${above} above, ${below} below`], w - 24)
      : fits(g, ['↕ Drag the red curve up or down until it runs through the middle of the dots',
        '↕ Drag the red curve to the middle of the dots', '↕ Drag the red curve'], w - 24);
    pill(g, C, text, (S.l + w - S.r) / 2, 5, { hint: !this.learned, maxW: w - 8 });
  }

  _pos(ev) {
    const r = this.canvas.getBoundingClientRect();
    return { x: ev.clientX - r.left, y: ev.clientY - r.top };
  }

  /** The station dot under p: within 10 px, or 16 px for a finger. */
  _nearest(p, touch = false) {
    const S = this._L;
    if (!S) return null;
    let best = null;
    for (const s of this.stations) {
      const d = Math.hypot(S.X(s.distKm) - p.x, S.Y(s.swingMm) - p.y);
      if (d <= (touch ? 16 : 10) && (!best || d < best.d)) best = { s, d };
    }
    return best?.s ?? null;
  }

  _down(ev) {
    if (!this._L) return;
    const p = this._pos(ev);
    const hit = this._nearest(p, ev.pointerType === 'touch');
    if (hit) { this.selected = hit.key; this.cb.onSelect?.(hit.key); this.draw(); return; }
    this._drag = { y: p.y, M: this.M, px: this._L.pxPerDecade };
    this.canvas.setPointerCapture?.(ev.pointerId);
    this.canvas.style.cursor = 'grabbing';
    ev.preventDefault();
  }

  _move(ev) {
    if (!this._drag) {
      if (this._L) this.canvas.style.cursor = this._nearest(this._pos(ev)) ? 'pointer' : 'ns-resize';
      return;
    }
    const p = this._pos(ev);
    this._setM(this._drag.M + (this._drag.y - p.y) / this._drag.px);
  }

  _up() {
    if (!this._drag) return;
    this._drag = null;
    this.canvas.style.cursor = '';
    this.draw();
  }

  _setM(M) {
    const first = !this.learned;
    this.M = Math.round(Math.max(-1, Math.min(8, M)) * 100) / 100;
    this.learned = true;
    this.cb.onCurve?.(this.M, { first });
    this.draw();
  }

  _key(ev) {
    const big = ev.shiftKey ? 0.2 : 0.05;
    if (ev.key === 'ArrowUp') { this._setM(this.M + big); ev.preventDefault(); }
    else if (ev.key === 'ArrowDown') { this._setM(this.M - big); ev.preventDefault(); }
    else if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
      if (!this.stations.length) return;
      const order = [...this.stations].sort((a, b) => a.distKm - b.distKm);
      const i = order.findIndex((s) => s.key === this.selected);
      const step = ev.key === 'ArrowRight' ? 1 : -1;
      const next = i < 0 ? (step > 0 ? order[0] : order.at(-1)) : order[(i + step + order.length) % order.length];
      this.selected = next.key;
      this.cb.onSelect?.(next.key);
      this.draw();
      ev.preventDefault();
    }
  }
}
