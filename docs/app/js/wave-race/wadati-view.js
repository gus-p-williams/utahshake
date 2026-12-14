// Quake Locator step 4, "When did it happen?" (a prototype behind ?wadati=1; D48, D49):
// the Wadati chart on a <canvas>. One dot per station with both picks: S − P up, P time across
// on the app's clock axis (seconds after a whole minute). The student's own line has two ends
// to drag (mouse, touch, or arrow keys with Space to switch ends); the best line is dashed.
// Tapping a dot leaves its station out or puts it back. The numbers come from lib/wadati.js;
// this file only draws and reports input. planning/plan-wadati.md section 4.2.
import { niceStep } from '../lib/signal.js';
import { lineThrough } from '../lib/wadati.js';

const PAD = { l: 44, r: 14, t: 14, b: 34 };
const HIT_PX = 14;

function cssVar(el, name, fallback) {
  return getComputedStyle(el).getPropertyValue(name).trim() || fallback;
}

export class WadatiView {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {object} opt
   * @param {(ends:{a:{x:number,y:number}, b:{x:number,y:number}}, final:boolean)=>void} opt.onLine
   * @param {(key:string)=>void} opt.onToggle a dot was tapped
   * @param {string} [opt.axisLabel]
   */
  constructor(canvas, opt) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onLine = opt.onLine;
    this.onToggle = opt.onToggle;
    this.axisLabel = opt.axisLabel || 's';
    this.points = [];      // [{key, sta, color, pSec, spSec, cls, included, offLine}]
    this.own = null;       // {a:{x,y}, b:{x,y}} the student's line ends, in data units
    this.best = null;      // {slope, intercept, t0}
    this.official = null;  // official origin, s on the axis (after Reveal)
    this.analyst = [];     // [{pSec, spSec}] gray squares (after Reveal, if shown)
    this.xRange = [0, 60];
    this.yRange = [0, 10];
    this.selected = 'a';   // the end the arrow keys move
    this.drag = null;
    this._frame = 0;
    new ResizeObserver(() => this.draw()).observe(canvas);
    this._wire();
  }

  /** @param {{points:object[], xRange:[number,number], yRange:[number,number], axisLabel?:string}} d */
  setData(d) {
    Object.assign(this, d);
    this.draw();
  }

  setOwn(own) { this.own = own; this.draw(); }
  setBest(best) { this.best = best; this.draw(); }
  setOfficial(sec, analyst = []) { this.official = sec; this.analyst = analyst; this.draw(); }

  // --- coordinates ---------------------------------------------------------
  get _w() { return this.canvas.clientWidth; }
  get _h() { return this.canvas.clientHeight; }
  _x(v) { const [a, b] = this.xRange; return PAD.l + ((v - a) / (b - a)) * (this._w - PAD.l - PAD.r); }
  _y(v) { const [a, b] = this.yRange; return this._h - PAD.b - ((v - a) / (b - a)) * (this._h - PAD.t - PAD.b); }
  _vx(px) { const [a, b] = this.xRange; return a + ((px - PAD.l) / (this._w - PAD.l - PAD.r)) * (b - a); }
  _vy(py) { const [a, b] = this.yRange; return a + ((this._h - PAD.b - py) / (this._h - PAD.t - PAD.b)) * (b - a); }
  _clamp(p) {
    return { x: Math.min(this.xRange[1], Math.max(this.xRange[0], p.x)),
      y: Math.min(this.yRange[1], Math.max(this.yRange[0], p.y)) };
  }

  // --- drawing -------------------------------------------------------------
  draw() {
    if (this._frame) return;
    this._frame = requestAnimationFrame(() => { this._frame = 0; this._draw(); });
  }

  _draw() {
    const { ctx, canvas } = this;
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(100, this._w);
    const h = Math.max(100, this._h);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const col = {
      bg: cssVar(canvas, '--trace-bg', '#fff'), grid: cssVar(canvas, '--grid', '#e5e7eb'),
      text: cssVar(canvas, '--muted', '#6b7280'), ink: cssVar(canvas, '--trace', '#1f2937'),
      own: '#15803d', best: '#7c3aed', official: '#c2410c', warn: '#b45309',
    };
    ctx.fillStyle = col.bg;
    ctx.fillRect(0, 0, w, h);
    ctx.font = '11px system-ui, sans-serif';

    // grid and axes
    const [x0, x1] = this.xRange;
    const [y0, y1] = this.yRange;
    const xs = niceStep(x1 - x0, Math.max(3, Math.floor(w / 80)));
    const ys = niceStep(y1 - y0, Math.max(3, Math.floor(h / 50)));
    ctx.lineWidth = 1;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let t = Math.ceil(x0 / xs) * xs; t <= x1 + 1e-9; t += xs) {
      const x = Math.round(this._x(t)) + 0.5;
      ctx.strokeStyle = col.grid;
      ctx.beginPath(); ctx.moveTo(x, PAD.t); ctx.lineTo(x, h - PAD.b); ctx.stroke();
      ctx.fillStyle = col.text;
      ctx.fillText(String(Math.round(t * 10) / 10), x, h - PAD.b + 4);
    }
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let t = Math.ceil(y0 / ys) * ys; t <= y1 + 1e-9; t += ys) {
      const y = Math.round(this._y(t)) + 0.5;
      ctx.strokeStyle = t === 0 ? col.ink : col.grid;
      ctx.beginPath(); ctx.moveTo(PAD.l, y); ctx.lineTo(w - PAD.r, y); ctx.stroke();
      ctx.fillStyle = col.text;
      ctx.fillText(String(Math.round(t * 10) / 10), PAD.l - 5, y);
    }
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`P arrival (${this.axisLabel})`, w - PAD.r, h - 2);
    ctx.save();
    ctx.translate(11, PAD.t);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('S − P (s)', 0, 0);
    ctx.restore();

    // clip the plot for lines
    ctx.save();
    ctx.beginPath();
    ctx.rect(PAD.l, PAD.t, w - PAD.l - PAD.r, h - PAD.t - PAD.b);
    ctx.clip();
    const drawLine = (slope, intercept, color, dashed) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.setLineDash(dashed ? [7, 5] : []);
      ctx.beginPath();
      ctx.moveTo(this._x(x0), this._y(intercept + slope * x0));
      ctx.lineTo(this._x(x1), this._y(intercept + slope * x1));
      ctx.stroke();
      ctx.setLineDash([]);
    };
    const crossing = (t0, color, label, dy) => {
      if (!(t0 >= x0 && t0 <= x1)) return;
      const x = this._x(t0);
      const y = this._y(0);
      ctx.lineWidth = 2;
      ctx.strokeStyle = color;
      ctx.fillStyle = col.bg;
      ctx.beginPath(); ctx.arc(x, y, 6, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
      ctx.fillStyle = color;
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText(label, x + 8, y - 4 - dy);
      ctx.font = '11px system-ui, sans-serif';
    };
    if (this.best) drawLine(this.best.slope, this.best.intercept, col.best, true);
    const own = this.own && lineThrough(this.own.a, this.own.b);
    if (this.own) {
      if (own) drawLine(own.slope, own.intercept, col.own, false);
      else {
        ctx.strokeStyle = col.own; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(this._x(this.own.a.x), this._y(this.own.a.y));
        ctx.lineTo(this._x(this.own.b.x), this._y(this.own.b.y)); ctx.stroke();
      }
    }
    // the official origin (after Reveal): a tick and label on the S − P = 0 line
    if (this.official != null && this.official >= x0 && this.official <= x1) {
      const x = this._x(this.official);
      ctx.strokeStyle = col.official;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x, this._y(0) - 12); ctx.lineTo(x, this._y(0) + 2); ctx.stroke();
    }
    ctx.restore();
    if (this.best) crossing(this.best.t0, col.best, 'best line', 14);
    if (own) crossing(own.t0, col.own, 'your line', 0);
    if (this.official != null && this.official >= x0 && this.official <= x1) {
      ctx.fillStyle = col.official;
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillText('official start', this._x(this.official) - 6, this._y(0) - 4);
      ctx.font = '11px system-ui, sans-serif';
    }

    // analysts' picks (gray squares, after Reveal)
    ctx.fillStyle = col.text;
    for (const a of this.analyst) ctx.fillRect(this._x(a.pSec) - 3, this._y(a.spSec) - 3, 6, 6);

    // dots
    for (const p of this.points) {
      const x = this._x(p.pSec);
      const y = this._y(p.spSec);
      if (x < PAD.l - 4 || x > w - PAD.r + 4) continue;
      const hollow = !p.included;
      ctx.lineWidth = 2;
      ctx.strokeStyle = p.color;
      ctx.fillStyle = hollow ? col.bg : p.color;
      ctx.beginPath(); ctx.arc(x, y, 5.5, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
      if (p.cls === 'check' || p.offLine) {
        ctx.strokeStyle = col.warn;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([3, 3]);
        ctx.beginPath(); ctx.arc(x, y, 10, 0, 2 * Math.PI); ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.fillStyle = col.ink;
      ctx.textAlign = x > w - 90 ? 'right' : 'left';
      ctx.textBaseline = 'middle';
      const note = p.offLine ? ' · check this S pick' : !p.included ? (p.cls === 'fit' ? ' · left out' : ` · ${p.cls}`) : '';
      ctx.fillText(`${p.sta}${note}`, x + (x > w - 90 ? -12 : 12), y);
    }

    // the student's line ends
    if (this.own) {
      for (const k of ['a', 'b']) {
        const e = this.own[k];
        const x = this._x(e.x);
        const y = this._y(e.y);
        ctx.fillStyle = col.bg;
        ctx.strokeStyle = col.own;
        ctx.lineWidth = this.selected === k && document.activeElement === this.canvas ? 3.5 : 2;
        ctx.beginPath(); ctx.rect(x - 6, y - 6, 12, 12); ctx.fill(); ctx.stroke();
      }
    }
  }

  // --- input ---------------------------------------------------------------
  _hitEnd(px, py) {
    if (!this.own) return null;
    for (const k of ['a', 'b']) {
      const e = this.own[k];
      if (Math.hypot(this._x(e.x) - px, this._y(e.y) - py) <= HIT_PX) return k;
    }
    return null;
  }

  _hitDot(px, py) {
    let best = null;
    let bestD = HIT_PX;
    for (const p of this.points) {
      const d = Math.hypot(this._x(p.pSec) - px, this._y(p.spSec) - py);
      if (d <= bestD) { best = p; bestD = d; }
    }
    return best;
  }

  _wire() {
    const c = this.canvas;
    const pos = (e) => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    c.addEventListener('pointerdown', (e) => {
      const [px, py] = pos(e);
      const end = this._hitEnd(px, py);
      if (end) {
        this.drag = end;
        this.selected = end;
        c.setPointerCapture(e.pointerId);
        e.preventDefault();
        return;
      }
      const dot = this._hitDot(px, py);
      if (dot) this.onToggle(dot.key);
    });
    c.addEventListener('pointermove', (e) => {
      const [px, py] = pos(e);
      if (!this.drag) {
        c.style.cursor = this._hitEnd(px, py) ? 'grab' : this._hitDot(px, py) ? 'pointer' : 'default';
        return;
      }
      this.own = { ...this.own, [this.drag]: this._clamp({ x: this._vx(px), y: this._vy(py) }) };
      this.onLine(this.own, false);
      this.draw();
    });
    const end = () => {
      if (!this.drag) return;
      this.drag = null;
      this.onLine(this.own, true);
    };
    c.addEventListener('pointerup', end);
    c.addEventListener('pointercancel', end);
    c.addEventListener('focus', () => this.draw());
    c.addEventListener('blur', () => this.draw());
    c.addEventListener('keydown', (e) => {
      if (!this.own) return;
      if (e.key === ' ' || e.key === 'Enter') {
        this.selected = this.selected === 'a' ? 'b' : 'a';
        e.preventDefault();
        this.draw();
        return;
      }
      const dx = { ArrowLeft: -1, ArrowRight: 1 }[e.key] ?? 0;
      const dy = { ArrowDown: -1, ArrowUp: 1 }[e.key] ?? 0;
      if (!dx && !dy) return;
      e.preventDefault();
      const big = e.shiftKey ? 10 : 1;
      const stepX = ((this.xRange[1] - this.xRange[0]) / 200) * big;
      const stepY = ((this.yRange[1] - this.yRange[0]) / 100) * big;
      const p = this.own[this.selected];
      this.own = { ...this.own, [this.selected]: this._clamp({ x: p.x + dx * stepX, y: p.y + dy * stepY }) };
      this.onLine(this.own, true);
      this.draw();
    });
  }
}

