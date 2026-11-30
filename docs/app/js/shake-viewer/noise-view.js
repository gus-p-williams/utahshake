// Hourly noise levels as bars, on a <canvas>: how hard the ground shook in each hour of the day
// (the median of the 1-minute RMS values in the hour, lib/carpet.js), in counts. Quiet nights,
// a busy school day and a loud evening stand out at a glance; the seismic carpet of the science
// page is many of these days stacked.
//
// The class's notes show here as on the helicorder (D16): a note at one time is a thin line with
// a flag at the top, a note with a start and end a faint band behind the bars, in its kind's
// color; pointing at one (or tapping it) shows its note, clicking it also selects it in the
// page's list, and a note selected there is drawn emphasized here. Hours with no data are a
// short gray dash, and a run of them is labeled (e.g. "no data from 12:00 AM to 5:00 AM").
// How to use it is on the plot (D35): "Click a bar to look at that hour" ("Tap" on touch
// screens) in a pill above the bars, bold until used, then faint. Keyboard: Tab to the chart,
// left/right choose an hour (its notes are emphasized and read in the box), Enter opens it in
// the zoom panel and selects the hour's first note.
import { niceStep } from '../lib/signal.js';
import { spanSegments, noteHits, TIME_ZONE, HOUR_MS } from '../lib/day-view.js';
import { tipLines, sayLine, showTip } from './mark-tip.js';

const TOP = 36; // the hint's strip
const BOTTOM = 22; // hour labels
const LEFT = 52;
const RIGHT = 8;
const KINDS = ['school', 'traffic', 'event', 'experiment', 'quake', 'weather', 'station', 'other'];
const HIT_PX = 6; // how close (px) to a note's line the pointer must be to read it
const TAP_TIP_MS = 6000;

const fmtHour = new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, hour: 'numeric' });
const fmtSay = new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });

export class NoiseView {
  /**
   * @param {{canvas: HTMLCanvasElement, cue: HTMLElement, live: HTMLElement, tip?: HTMLElement}} el
   * @param {{onPick?: (startMs:number)=>void, onSelectNote?: (id:string)=>void}} [opt]
   *   an hour was clicked (its start); a note's mark was clicked
   */
  constructor({ canvas, cue, live, tip = null }, opt = {}) {
    this.canvas = canvas;
    this.cue = cue;
    this.live = live;
    this.tip = tip;
    this.ctx = canvas.getContext('2d');
    this.onPick = opt.onPick || (() => {});
    this.onSelectNote = opt.onSelectNote || (() => {});
    this.levels = null; // Float64Array, one per hour
    this.startMs = 0;
    this.publicUntilMs = null;
    this.gaps = [];
    this.notes = [];
    this.selectedId = null;
    this.hits = [];
    this.unit = 'counts';
    this.hover = -1;
    this.cursor = -1;
    this.learned = false;
    this.touch = matchMedia('(pointer: coarse)').matches;
    this._frame = 0;
    this._tipTimer = 0;
    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'application');
    canvas.setAttribute('aria-roledescription', 'bar chart');
    this._readTheme();
    const onTheme = () => { this._readTheme(); this.draw(); };
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', onTheme);
    new MutationObserver(onTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    new ResizeObserver(() => this.resize()).observe(canvas);
    this._wire();
    this._updateCue();
    this.resize();
  }

  /**
   * @param {object} d
   * @param {ArrayLike<number>} d.levels one per hour
   * @param {number} d.startMs start of the first hour
   * @param {number|null} [d.publicUntilMs] hours from here on are not published yet (shaded)
   * @param {{startMs:number, endMs:number, label:string}[]} [d.gaps] long stretches with no data, labeled
   * @param {string} [d.unit]
   */
  setData({ levels, startMs, publicUntilMs = null, gaps = [], unit = 'counts' }) {
    this.levels = Float64Array.from(levels);
    this.startMs = startMs;
    this.publicUntilMs = publicUntilMs;
    this.gaps = gaps;
    this.unit = unit;
    this.cursor = -1;
    this.hits = [];
    this._hideTip();
    this._updateCue();
    this.draw();
  }

  clear() { this.levels = null; this._hideTip(); this._updateCue(); this.draw(); }

  setNotes(notes) {
    this.notes = notes || [];
    this.hits = this.hits.filter((h) => this.notes.includes(h.note));
    if (!this.hits.length) this._hideTip();
    this.draw();
  }

  /** The note selected in the page's list, drawn emphasized; null for none. */
  setSelected(id) { this.selectedId = id ?? null; this.draw(); }

  resize() {
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(200, this.canvas.clientWidth);
    const h = Math.max(120, this.canvas.clientHeight);
    if (this.canvas.width !== Math.round(w * dpr) || this.canvas.height !== Math.round(h * dpr)) {
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
    }
    this.draw();
  }

  _readTheme() {
    const s = getComputedStyle(this.canvas);
    const v = (name, fallback) => s.getPropertyValue(name).trim() || fallback;
    this._col = {
      bg: v('--trace-bg', '#fff'), bar: v('--accent', '#1d4ed8'), text: v('--muted', '#5b6472'),
      strong: v('--text', '#111827'), grid: v('--grid', '#e8ebef'), border: v('--border', '#d9dde3'),
      shade: v('--unpublished', 'rgba(120,120,120,.28)'),
    };
    this._kind = Object.fromEntries(KINDS.map((k) => [k, v(`--note-${k}`, '#7c3aed')]));
  }

  get _geom() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    const n = this.levels?.length || 24;
    return { w, h, n, plotW: w - LEFT - RIGHT, plotH: h - TOP - BOTTOM, barW: (w - LEFT - RIGHT) / n };
  }

  _xOfMs(G, ms) { return LEFT + ((ms - this.startMs) / (G.n * HOUR_MS)) * G.plotW; }

  _emphasized(n) { return n.id === this.selectedId || this.hits.some((h) => h.note === n); }

  draw() {
    if (this._frame) return;
    this._frame = requestAnimationFrame(() => { this._frame = 0; this._draw(); });
  }

  _draw() {
    const { ctx } = this;
    const dpr = window.devicePixelRatio || 1;
    const G = this._geom;
    const col = this._col;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = col.bg;
    ctx.fillRect(0, 0, G.w, G.h);
    ctx.font = '11px system-ui, sans-serif';
    if (!this.levels) {
      ctx.fillStyle = col.text;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('No record yet.', G.w / 2, G.h / 2);
      return;
    }
    const vals = [...this.levels].filter(Number.isFinite);
    const top = vals.length ? Math.max(...vals) * 1.1 : 1;
    const yOf = (v) => TOP + G.plotH - (v / top) * G.plotH;
    const dayEnd = this.startMs + G.n * HOUR_MS;

    // note spans behind the bars (one "row" = the whole day); outlined while emphasized
    const day = [{ startMs: this.startMs, endMs: dayEnd }];
    for (const n of this.notes) {
      if (n.end == null) continue;
      const emph = this._emphasized(n);
      for (const s of spanSegments(n.start, n.end, day, G.n * HOUR_MS)) {
        const x = LEFT + s.f0 * G.plotW;
        const w = Math.max(2, (s.f1 - s.f0) * G.plotW);
        ctx.fillStyle = this._kind[n.kind] || this._kind.other;
        ctx.globalAlpha = emph ? 0.32 : 0.18;
        ctx.fillRect(x, TOP, w, G.plotH);
        ctx.globalAlpha = 1;
        if (emph) {
          ctx.strokeStyle = this._kind[n.kind] || this._kind.other;
          ctx.lineWidth = 2;
          ctx.strokeRect(x, TOP, w, G.plotH);
        }
      }
    }
    // y grid and labels
    const step = niceStep(top, 4);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let v = 0; v <= top; v += step) {
      const y = Math.round(yOf(v)) + 0.5;
      ctx.strokeStyle = col.grid;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(LEFT, y); ctx.lineTo(G.w - RIGHT, y); ctx.stroke();
      ctx.fillStyle = col.text;
      ctx.fillText(v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(0) : v.toFixed(step < 1 ? 1 : 0), LEFT - 6, y);
    }
    ctx.save();
    ctx.translate(12, TOP + G.plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillText(this.unit, 0, 0);
    ctx.restore();

    // bars
    const pu = this.publicUntilMs;
    for (let i = 0; i < G.n; i++) {
      const x = LEFT + i * G.barW;
      const v = this.levels[i];
      const t0 = this.startMs + i * HOUR_MS;
      if (pu != null && t0 >= pu) { // not published yet
        ctx.fillStyle = col.shade;
        ctx.fillRect(x + 1, TOP, G.barW - 2, G.plotH);
        continue;
      }
      if (!Number.isFinite(v)) { // no data: a short gray dash
        ctx.fillStyle = col.border;
        ctx.fillRect(x + G.barW * 0.25, TOP + G.plotH - 2, G.barW * 0.5, 2);
        continue;
      }
      const sel = i === this.hover || i === this.cursor;
      ctx.fillStyle = col.bar;
      ctx.globalAlpha = sel ? 1 : 0.75;
      ctx.fillRect(x + Math.max(1, G.barW * 0.12), yOf(v), G.barW * 0.76, TOP + G.plotH - yOf(v));
      ctx.globalAlpha = 1;
      if (sel) {
        ctx.strokeStyle = col.strong;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 0.75, TOP + 0.75, G.barW - 1.5, G.plotH - 1.5);
      }
    }

    // notes at one time (and every note's start): a line with a flag at the top
    for (const n of this.notes) {
      if (n.start < this.startMs || n.start >= dayEnd) continue;
      const emph = this._emphasized(n);
      const color = this._kind[n.kind] || this._kind.other;
      const x = Math.round(this._xOfMs(G, n.start)) + 0.5;
      ctx.strokeStyle = color;
      ctx.lineWidth = emph ? 3 : 1.5;
      ctx.globalAlpha = emph ? 1 : 0.85;
      ctx.beginPath(); ctx.moveTo(x, TOP); ctx.lineTo(x, TOP + G.plotH); ctx.stroke();
      ctx.globalAlpha = 1;
      const k = emph ? 1.5 : 1;
      ctx.fillStyle = color;
      ctx.strokeStyle = col.bg;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x, TOP); ctx.lineTo(x + 9 * k, TOP + 4 * k); ctx.lineTo(x, TOP + 8 * k); ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // runs of hours with no data, labeled in the middle (the label shortened to fit)
    for (const g of this.gaps) {
      const x0 = Math.max(LEFT, this._xOfMs(G, g.startMs));
      const x1 = Math.min(G.w - RIGHT, this._xOfMs(G, g.endMs));
      if (x1 - x0 < 30) continue;
      const text = [g.label, 'no data'].find((t) => ctx.measureText(t).width <= x1 - x0 - 8);
      if (!text) continue;
      ctx.fillStyle = col.text;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, (x0 + x1) / 2, TOP + G.plotH * 0.6);
    }

    // hour labels every 3 hours (6 on narrow screens)
    const every = G.barW < 18 ? 6 : 3;
    ctx.fillStyle = col.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let i = 0; i <= G.n; i += every) {
      const x = LEFT + i * G.barW;
      ctx.strokeStyle = col.border;
      ctx.beginPath(); ctx.moveTo(Math.round(x) + 0.5, TOP + G.plotH); ctx.lineTo(Math.round(x) + 0.5, TOP + G.plotH + 4); ctx.stroke();
      const label = fmtHour.format(new Date(this.startMs + i * HOUR_MS)).replace(' ', ' ');
      ctx.textAlign = i === 0 ? 'left' : i >= G.n ? 'right' : 'center';
      ctx.fillText(label, x, TOP + G.plotH + 5);
    }
    // readout of the chosen hour, right under the pill strip
    const k = this.hover >= 0 ? this.hover : this.cursor;
    if (k >= 0 && k < G.n) {
      const v = this.levels[k];
      const t = this.startMs + k * HOUR_MS;
      const text = `${fmtSay.format(new Date(t))}: ${Number.isFinite(v) ? `${v.toFixed(1)} ${this.unit}` : 'no data'}`;
      ctx.font = '600 12px system-ui, sans-serif';
      ctx.fillStyle = col.strong;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillText(text, G.w - RIGHT, TOP - 4);
    }
  }

  _updateCue() {
    this.cue.hidden = !this.levels;
    this.cue.textContent = `${this.touch ? 'Tap' : 'Click'} a bar to look at that hour`;
    this.cue.classList.toggle('learned', this.learned);
    this.canvas.setAttribute('aria-label', 'Noise in each hour of the day. Left and right arrows choose an hour and read its notes; Enter opens it (and selects its first note).');
  }

  /** The bar (hour index) and the moment under the pointer, or {i: -1}. */
  _at(e) {
    const r = this.canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const G = this._geom;
    if (x < LEFT || x > G.w - RIGHT || y < TOP - 4 || y > TOP + G.plotH + BOTTOM) return { i: -1 };
    return { i: Math.min(G.n - 1, Math.floor((x - LEFT) / G.barW)), ms: this.startMs + ((x - LEFT) / G.plotW) * G.n * HOUR_MS };
  }

  /**
   * The notes under moment ms: a note's flag line within HIT_PX, then the spans covering it.
   * Only flags count as marks here: this chart draws no P or S (they are on the helicorder).
   */
  _hitsAt(ms) {
    if (!this.levels || ms == null) return [];
    const G = this._geom;
    return noteHits(this.notes, ms, (HIT_PX * G.n * HOUR_MS) / G.plotW, this.startMs, this.startMs + G.n * HOUR_MS, ['flag']);
  }

  /** The notes in hour i (for the keyboard cursor): flags in it, then spans begun earlier that reach into it. */
  _hitsInHour(i) {
    const t = this.startMs + i * HOUR_MS;
    const flags = this.notes.filter((n) => n.start >= t && n.start < t + HOUR_MS).map((note) => ({ note, part: 'flag' }));
    const spans = this.notes.filter((n) => n.end != null && n.start < t && n.end > t).map((note) => ({ note, part: 'span' }));
    return [...flags, ...spans];
  }

  /** Emphasize these notes and read them in the box at x (inside the chart, under the flags). */
  _showHits(hits, x) {
    const before = this.hits;
    this.hits = hits;
    if (hits.length) showTip(this.tip, tipLines(hits), { x, top: -1e9, bottom: TOP + 6, width: this._geom.w });
    else this._hideTip();
    if (before.length !== hits.length || before.some((h, i) => h.note !== hits[i]?.note)) this.draw();
  }

  _explain(ms) {
    const hits = this._hitsAt(ms);
    const h = hits[0];
    this._showHits(hits, h ? this._xOfMs(this._geom, h.part === 'flag' ? h.note.start : ms) : 0);
  }

  _hideTip() {
    clearTimeout(this._tipTimer);
    if (this.tip) this.tip.hidden = true;
  }

  /** Open hour i in the zoom panel; the first of these notes (a mark clicked, or the hour's notes) is selected too. */
  _open(i, hits = []) {
    if (!this.levels || i < 0) return;
    this.learned = true;
    this._updateCue();
    this.onPick(this.startMs + i * HOUR_MS);
    if (hits[0]) this.onSelectNote(hits[0].note.id);
  }

  _wire() {
    const c = this.canvas;
    let down = null;
    c.addEventListener('pointerdown', (e) => { this.touch = e.pointerType === 'touch'; down = { x: e.clientX, y: e.clientY }; });
    c.addEventListener('pointerup', (e) => {
      if (!down) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8;
      down = null;
      if (moved) return;
      const at = this._at(e);
      this._open(at.i, at.i >= 0 ? this._hitsAt(at.ms) : []);
      if (e.pointerType === 'touch' && at.i >= 0) {
        this._explain(at.ms);
        clearTimeout(this._tipTimer);
        this._tipTimer = setTimeout(() => { this.hits = []; this._hideTip(); this.draw(); }, TAP_TIP_MS);
      }
    });
    c.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const at = this._at(e);
      if (at.i !== this.hover) { this.hover = at.i; this.draw(); }
      if (at.i < 0) { if (this.hits.length) { this.hits = []; this._hideTip(); this.draw(); } } else this._explain(at.ms);
    });
    c.addEventListener('pointerleave', () => { this.hover = -1; this.hits = []; this._hideTip(); this.draw(); });
    c.addEventListener('keydown', (e) => {
      if (!this.levels) return;
      const n = this.levels.length;
      let i = this.cursor < 0 ? 0 : this.cursor;
      if (e.key === 'ArrowLeft') i = Math.max(0, i - 1);
      else if (e.key === 'ArrowRight') i = Math.min(n - 1, this.cursor < 0 ? 0 : i + 1);
      else if (e.key === 'Home') i = 0;
      else if (e.key === 'End') i = n - 1;
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this._open(i, this._hitsInHour(i)); return; }
      else return;
      e.preventDefault();
      this.cursor = i;
      const v = this.levels[i];
      const t = this.startMs + i * HOUR_MS;
      // the hour's notes: emphasized, read in the box, and told to screen readers (as on the helicorder)
      const inHour = this._hitsInHour(i);
      this._showHits(inHour, LEFT + (i + 0.5) * this._geom.barW);
      const notes = inHour.length ? `. Notes: ${tipLines(inHour).map(sayLine).join('. ')}` : '';
      this.live.textContent = `${fmtSay.format(new Date(t))}: ${Number.isFinite(v) ? `${v.toFixed(1)} ${this.unit}` : 'no data'}${notes}`;
      this.draw();
    });
    c.addEventListener('blur', () => { this.cursor = -1; this.hits = []; this._hideTip(); this.draw(); });
  }
}
