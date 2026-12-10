// Travel-time chart for distant quakes: when P and S arrive (minutes after the quake)
// against distance (degrees around the Earth), from the iasp91 Earth model, with the
// student's own picks on top.
//
// Why the curves bend: rock gets faster with depth, so waves going far dive deep and
// travel faster on average. Twice the distance takes less than twice the time.
//
// Each curve is one kind of wave (lib/teleseism.js): direct P, which stops at the ray that
// grazes the core (about 98°); direct S, which stops just beyond (about 99°); and PKP, P that
// crossed the core (PKIKP from about 114°). The shaded band is the P shadow zone, about
// 100–145° in this model. The weak waves bent around the core (Pdiff) are left off.
import { bodyWaveTimes, SHADOW_DEG } from '../lib/teleseism.js';

const FONT = '11px system-ui, sans-serif';
const M = { l: 44, r: 10, t: 22, b: 30 };

export class TravelTimeChart {
  /** @param {HTMLCanvasElement} canvas */
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.table = null;
    this.depthKm = 10;
    this.maxDeg = 120;
    this.marks = { picks: [], trueDeg: null, estDeg: null };
    new ResizeObserver(() => this.draw()).observe(canvas);
    const redraw = () => this.draw();
    window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', redraw);
    new MutationObserver(redraw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }

  /** The Earth-model table (traveltimes-iasp91.json) and the quake's depth. */
  setTable(table, depthKm) { this.table = table; this.depthKm = Math.max(0, depthKm); this.draw(); }

  /**
   * @param {object} m
   * @param {Array<{phase:'P'|'S', tSec:number}>} [m.picks] the student's picks
   * @param {number|null} [m.estDeg] distance the student's S − P gives (picks are drawn there)
   * @param {number|null} [m.trueDeg] the real distance (after the reveal)
   */
  setMarks(m) {
    this.marks = { ...this.marks, ...m };
    // Show the whole Earth when the quake is beyond the usual 120°.
    this.maxDeg = Number.isFinite(this.marks.trueDeg) && this.marks.trueDeg > 118 ? 180 : 120;
    this.draw();
  }

  draw() {
    const c = this.canvas;
    const dpr = window.devicePixelRatio || 1;
    const w = c.clientWidth;
    const h = c.clientHeight;
    if (!w || !h) return;
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
    const g = this.ctx;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const css = getComputedStyle(document.documentElement);
    const col = (v) => css.getPropertyValue(v).trim();
    const C = { bg: col('--trace-bg'), text: col('--text'), muted: col('--muted'), grid: col('--grid'),
      p: col('--pick-p'), s: col('--pick-s'), ok: col('--ok'), warn: col('--warn') };
    g.fillStyle = C.bg;
    g.fillRect(0, 0, w, h);
    if (!this.table) return;

    // The model curves, one point a degree (NaN where that wave doesn't reach).
    const PHASES = [['P', C.p], ['PKP', C.p], ['S', C.s]];
    const curve = {};
    for (const [phase] of PHASES) curve[phase] = [];
    for (let d = 0; d <= this.maxDeg; d += 1) {
      const t = bodyWaveTimes(this.table, d, this.depthKm);
      for (const [phase] of PHASES) curve[phase].push(t[phase] / 60);
    }
    const latest = Math.max(...Object.values(curve).flat().filter(Number.isFinite));
    const maxMin = Math.ceil(latest / 5) * 5;
    const X = (deg) => M.l + (deg / this.maxDeg) * (w - M.l - M.r);
    const Y = (min) => h - M.b - (min / maxMin) * (h - M.t - M.b);

    // Grid and axes.
    g.font = FONT;
    g.lineWidth = 1;
    g.strokeStyle = C.grid;
    g.fillStyle = C.muted;
    g.textAlign = 'center';
    for (let d = 0; d <= this.maxDeg; d += 20) {
      g.beginPath(); g.moveTo(X(d), M.t); g.lineTo(X(d), h - M.b); g.stroke();
      g.fillText(`${d}°`, X(d), h - M.b + 14);
    }
    g.fillText('distance around the Earth (1° ≈ 111 km)', (M.l + w - M.r) / 2, h - 3);
    g.textAlign = 'right';
    for (let t = 0; t <= maxMin; t += 5) {
      g.beginPath(); g.moveTo(M.l, Y(t)); g.lineTo(w - M.r, Y(t)); g.stroke();
      g.fillText(`${t}`, M.l - 5, Y(t) + 4);
    }
    g.save();
    g.translate(11, (M.t + h - M.b) / 2);
    g.rotate(-Math.PI / 2);
    g.textAlign = 'center';
    g.fillText('minutes after the quake', 0, 0);
    g.restore();

    // The P shadow zone (about 100–145° in iasp91): direct P stops at the core's edge, and only
    // weak waves arrive until the waves through the core (PKP) get strong.
    const [sh0, sh1] = SHADOW_DEG;
    if (this.maxDeg > sh0) {
      const x1 = X(Math.min(sh1, this.maxDeg));
      g.fillStyle = `${C.muted}22`;
      g.fillRect(X(sh0), M.t, x1 - X(sh0), h - M.t - M.b);
      g.fillStyle = C.muted;
      g.textAlign = 'center';
      g.fillText('core shadow', (X(sh0) + x1) / 2, M.t + 12);
    }

    // Model curves, broken where a wave stops.
    for (const [phase, colour] of PHASES) {
      const ys = curve[phase];
      g.strokeStyle = colour;
      g.lineWidth = 2;
      g.beginPath();
      let on = false;
      ys.forEach((t, d) => {
        if (!Number.isFinite(t)) { on = false; return; }
        if (on) g.lineTo(X(d), Y(t)); else g.moveTo(X(d), Y(t));
        on = true;
      });
      g.stroke();
    }
    g.fillStyle = C.p;
    g.textAlign = 'left';
    g.fillText('P (Earth model)', X(62) + 6, Y(curve.P[62]) + 14);
    g.fillStyle = C.s;
    g.fillText('S (Earth model)', X(62) - 40, Y(curve.S[62]) - 8);
    const kAt = this.maxDeg - 2;
    if (Number.isFinite(curve.PKP[kAt])) {
      g.fillStyle = C.p;
      g.textAlign = 'right';
      // the long label only where it fits inside the shaded shadow (on a phone it would run into S's)
      const long = 'PKP: through the core';
      const fits = X(kAt) - g.measureText(long).width > X(sh0) + 2;
      g.fillText(fits ? long : 'PKP', X(kAt), Y(curve.PKP[kAt]) - 8);
    }

    // The real distance (after the reveal).
    const { picks, estDeg, trueDeg } = this.marks;
    if (Number.isFinite(trueDeg)) {
      g.strokeStyle = C.ok;
      g.setLineDash([5, 4]);
      g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(X(trueDeg), M.t); g.lineTo(X(trueDeg), h - M.b); g.stroke();
      g.setLineDash([]);
      g.fillStyle = C.ok;
      // right of the line, or left of it where it would run off the chart (far quakes, phones)
      const label = `real distance ${trueDeg.toFixed(1)}°`;
      const right = X(trueDeg) + 4 + g.measureText(label).width <= w - M.r;
      g.textAlign = right ? 'left' : 'right';
      g.fillText(label, X(trueDeg) + (right ? 4 : -4), M.t + 26);
    }
    // The student's picks, drawn at the distance their S − P gives (or the real one if no S yet).
    const at = Number.isFinite(estDeg) ? estDeg : trueDeg;
    if (Number.isFinite(at)) {
      for (const p of picks || []) {
        const x = X(at);
        const y = Y(p.tSec / 60);
        g.fillStyle = p.phase === 'P' ? C.p : C.s;
        g.strokeStyle = C.text;
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(x, y - 6); g.lineTo(x + 6, y); g.lineTo(x, y + 6); g.lineTo(x - 6, y); g.closePath();
        g.fill(); g.stroke();
      }
      if (Number.isFinite(estDeg)) {
        g.fillStyle = C.text;
        const label = `your picks: ${estDeg.toFixed(1)}° from S − P`;
        const right = X(at) + 9 + g.measureText(label).width <= w - M.r;
        g.textAlign = right ? 'left' : 'right';
        g.fillText(label, X(at) + (right ? 9 : -9), Y((picks?.[0]?.tSec ?? 0) / 60) + 4);
      }
    }
  }
}
