// Quake Locator step 4, "When did it happen?": the Wadati diagram from the students' own P and
// S picks (a prototype behind ?wadati=1; D48, D49; planning/plan-wadati.md section 4.2 and B1-B8).
// It owns the step's panel: the chart (wadati-view.js), the student's line, the best line, which
// stations are in it, the readouts and the CSV lines. The numbers come from lib/wadati.js.
import { WadatiView } from './wadati-view.js';
import { wadatiFit, leaveOneOut, lineThrough, distanceClass,
  MIN_STATIONS, LOO_MIN_STATIONS, OFF_LINE_SEC, FIT_KM, FAR_KM } from '../lib/wadati.js';
import { esc } from '../ui/page.js';

/** Fewer stations than this: the ratio is read only roughly (plan section 1, item 2). */
const RATIO_STATIONS = 8;

/**
 * @param {object} ctx
 * @param {(id:string)=>HTMLElement} ctx.$
 * @param {object} ctx.state Quake Locator's state (stations, picks, win, event, revealed, analyst, showAnalyst)
 * @param {(key:string)=>({sp:number, distKm?:number, bad?:string}|null)} ctx.measure
 * @param {(ms:number)=>string} ctx.clock a moment as Utah clock time, e.g. "10:44:15.40 PM"
 * @param {()=>string} ctx.axisLabel the time axis's unit, e.g. "s after 10:44 PM MDT"
 */
export function createWadatiStep(ctx) {
  const { $, state, measure } = ctx;
  let own = null;          // {a, b}: the student's line ends (axis seconds, S − P seconds)
  let best = null;         // wadatiFit(...) plus {loo, keys, sig}
  let note = '';           // shown in place of the best line ("press again")
  let toggled = new Set(); // stations tapped: in if they'd be out, out if they'd be in
  let hintUsed = false;

  const view = new WadatiView($('wadati-chart'), {
    onLine: (ends) => { own = ends; hintUsed = true; renderHint(); renderResult(); },
    onToggle: (key) => {
      if (toggled.has(key)) toggled.delete(key); else toggled.add(key);
      update();
    },
  });

  const refMs = () => state.win.refMs;
  const clockAt = (sec) => ctx.clock(refMs() + sec * 1000);
  const fmtSec = (s) => `${s >= 0 ? '' : '−'}${Math.abs(s).toFixed(2)}`;

  /** Stations with both picks, as chart points. */
  function points() {
    const out = [];
    for (const st of state.stations) {
      const m = measure(st.key);
      const p = state.picks[st.key];
      if (!m || m.bad || !p) continue;
      const cls = distanceClass(m.distKm);
      out.push({ key: st.key, sta: st.sta, color: st.color, pSec: (p.P - refMs()) / 1000, spSec: m.sp,
        distKm: m.distKm, cls, included: (cls === 'fit') !== toggled.has(st.key), offLine: false });
    }
    return out;
  }

  const signature = (pts) => JSON.stringify(pts.filter((p) => p.included).map((p) => [p.key, p.pSec, p.spSec]));

  function ranges(pts) {
    const xs = pts.map((p) => p.pSec);
    const hi = Math.max(...xs);
    const span = Math.max(5, hi - state.win.fromSec);
    const ys = pts.map((p) => p.spSec);
    return {
      xRange: [state.win.fromSec, hi + 0.12 * span],
      yRange: [0, Math.max(...ys) * 1.2 + 0.5],
    };
  }

  /** The on-chart hint: bold until the line is first moved (as Quake Waves' hints, D35). */
  function renderHint() {
    const drag = "↔ Drag the line's ends to fit the dots.";
    $('wadati-hint').innerHTML = `${own ? `${hintUsed ? drag : `<b>${drag}</b>`} ` : ''}` +
      'Tap a dot to leave its station out or put it back. Keyboard: arrow keys move an end of your ' +
      'line, Space switches ends, Shift takes bigger steps.';
  }

  /** "0.32 s late" / "1.10 s early" for a time against the official one. */
  function offBy(sec, official) {
    const d = sec - official;
    if (Math.abs(d) < 0.005) return 'right on it';
    return `${Math.abs(d).toFixed(2)} s ${d > 0 ? 'late' : 'early'}`;
  }

  function renderResult() {
    const pts = points();
    const official = state.revealed ? (state.event.timeMs - refMs()) / 1000 : null;
    const parts = [];
    const l = own && lineThrough(own.a, own.b);
    if (own) {
      parts.push(l
        ? `<div><b class="wadati-own">Your line</b>: the quake started at <b>${esc(clockAt(l.t0))}</b>
            (${fmtSec(l.t0)} s on the time axis) · P speed ÷ S speed = 1 + slope = <b>${l.ratio.toFixed(2)}</b>
            ${official != null ? `<br>That is ${offBy(l.t0, official)}.` : ''}</div>`
        : '<div><b class="wadati-own">Your line</b> must slope up to the right: S − P grows the later P arrives.</div>');
    }
    if (best) {
      const n = best.n;
      let loo = '';
      if (n >= LOO_MIN_STATIONS && best.loo) {
        loo = `<br>Leave any one station out: ${esc(clockAt(best.loo.t0[0]))} to ${esc(clockAt(best.loo.t0[1]))}
          · ${best.loo.ratio[0].toFixed(2)} to ${best.loo.ratio[1].toFixed(2)}. That is how much any one station matters.`;
      } else {
        const sgu = state.stations.find((s) => s.sta === 'SGU');
        const suggest = sgu && !best.keys.includes(sgu.key) ? ' such as SGU' : '';
        loo = `<br><span class="warn">With this few stations, one of them can move the answer by seconds:
          add another station, best a far one${suggest}.</span>`;
      }
      const rough = n < RATIO_STATIONS ? ` (with fewer than ${RATIO_STATIONS} stations, read it only roughly)` : '';
      parts.push(`<div><b class="wadati-best">Best line</b> (${n} station${n === 1 ? '' : 's'}): the quake started at
        <b>${esc(clockAt(best.t0))}</b> (${fmtSec(best.t0)} s on the time axis) · P speed ÷ S speed
        <b>${best.ratio.toFixed(2)}</b>${rough}.${loo}
        ${official != null ? `<br>That is ${offBy(best.t0, official)}.` : ''}</div>`);
    } else if (note) parts.push(`<div class="hint">${note}</div>`);
    const flagged = pts.filter((p) => p.offLine).map((p) => p.sta);
    if (flagged.length) {
      parts.push(`<div class="warn">${esc(flagged.join(', '))}: more than ${OFF_LINE_SEC} s off the best line (ringed).
        Check ${flagged.length === 1 ? 'that S pick' : 'those S picks'}: re-pick, or tap the dot to leave the station out.</div>`);
    }
    const check = pts.filter((p) => p.cls === 'check').map((p) => p.sta);
    const far = pts.filter((p) => p.cls === 'far').map((p) => p.sta);
    if (check.length) {
      parts.push(`<div class="hint">${esc(check.join(', '))}: ${FIT_KM}–${FAR_KM} km away (from S − P), so
        left out unless you tap it: check it, because the first P may have taken a faster path deep down.</div>`);
    }
    if (far.length) {
      parts.push(`<div class="hint">${esc(far.join(', '))}: more than ${FAR_KM} km away, so left out unless you
        tap it: far away, the first P may have taken the fast path under the crust
        (<a href="../quake-explorer/index.html?inv=A" target="_blank" rel="noopener">Quake Explorer A ↗</a>).</div>`);
    }
    if (official != null) {
      parts.push(`<div>Official start (University of Utah): <b>${esc(clockAt(official))}</b>
        (${fmtSec(official)} s on the time axis; orange tick).</div>`);
    }
    $('wadati-result').innerHTML = parts.join('');
  }

  function update() {
    if (!state.event) return;
    const pts = points();
    const n = pts.length;
    const open = n >= MIN_STATIONS;
    $('wadati-gate').textContent = open ? ''
      : `Pick P and S at ${MIN_STATIONS} or more stations to open this step (you have ${n}).`;
    $('wadati-gate').hidden = open;
    $('wadati-body').hidden = !open;
    if (!open) return;
    if (best && best.sig !== signature(pts)) {
      best = null;
      note = 'Your picks or stations changed: press “Find the best line” again.';
    }
    if (best) {
      for (const p of pts) p.offLine = Math.abs(p.spSec - (best.intercept + best.slope * p.pSec)) > OFF_LINE_SEC;
    }
    const official = state.revealed ? (state.event.timeMs - refMs()) / 1000 : null;
    const analyst = state.revealed && state.showAnalyst ? Object.values(state.analyst)
      .filter((a) => a.P != null && a.S != null)
      .map((a) => ({ pSec: (a.P - refMs()) / 1000, spSec: (a.S - a.P) / 1000 })) : [];
    view.setData({ points: pts, axisLabel: ctx.axisLabel(), ...ranges(pts) });
    view.setOwn(own);
    view.setBest(best);
    view.setOfficial(official, analyst);
    $('wadati-own').textContent = own ? 'Start my line again' : 'Draw my own line';
    renderHint();
    renderResult();
  }

  function drawOwn() {
    const { xRange: [x0, x1], yRange: [y0, y1] } = ranges(points());
    // a neutral starting line, not fitted to anything: the student moves it
    own = { a: { x: x0 + 0.3 * (x1 - x0), y: y0 + 0.15 * (y1 - y0) },
      b: { x: x0 + 0.75 * (x1 - x0), y: y0 + 0.5 * (y1 - y0) } };
    update();
    $('wadati-chart').focus({ preventScroll: true });
  }

  function findBest() {
    const pts = points();
    const used = pts.filter((p) => p.included);
    const fit = wadatiFit(used);
    if (!fit) {
      best = null;
      note = used.length < MIN_STATIONS
        ? `<span class="error">The best line needs at least ${MIN_STATIONS} stations in it; ${used.length} ${used.length === 1 ? 'is' : 'are'}. Tap a hollow dot to put it back.</span>`
        : '<span class="error">These dots don\'t make a line that slopes up: check the S picks.</span>';
    } else {
      best = { ...fit, loo: used.length >= LOO_MIN_STATIONS ? leaveOneOut(used) : null,
        keys: used.map((p) => p.key), sig: signature(pts) };
      note = '';
    }
    update();
  }

  $('wadati-own').addEventListener('click', drawOwn);
  $('wadati-best').addEventListener('click', findBest);

  return {
    /** A new quake: forget the lines and the taps. */
    reset() { own = null; best = null; note = ''; toggled = new Set(); hintUsed = false; },
    update,
    /** Comment lines for the CSV download. */
    csvLines() {
      const out = [];
      const l = own && lineThrough(own.a, own.b);
      if (l) out.push(`# wadati your line,origin s on the axis,${l.t0.toFixed(2)},${clockAt(l.t0)},P/S speed,${l.ratio.toFixed(3)}`);
      if (best) {
        out.push(`# wadati best line,stations,${best.n},origin s on the axis,${best.t0.toFixed(2)},${clockAt(best.t0)},P/S speed,${best.ratio.toFixed(3)}`);
        if (best.loo) out.push(`# wadati leave one out,origin s on the axis,${best.loo.t0[0].toFixed(2)},${best.loo.t0[1].toFixed(2)},P/S speed,${best.loo.ratio[0].toFixed(3)},${best.loo.ratio[1].toFixed(3)}`);
      }
      return out;
    },
  };
}
