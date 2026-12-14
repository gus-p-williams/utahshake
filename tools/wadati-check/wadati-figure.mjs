// The figure in planning/plan-wadati.md: two Wadati diagrams drawn from real picks (D16), from
// the table wadati-check.mjs writes. Run that first.
//
//   node tools/wadati-check/wadati-figure.mjs      writes planning/img/wadati-mockup.svg, and
//                                                  docs/theory/img/locating-wadati.svg (panel a
//                                                  alone, for theory/locating.md; D49)
//
// a. Enterprise M3.4 (uu80164656): the 14 stations where UUSS analysts picked P and S, the
//    least-squares line, where it reaches S − P = 0 (the origin time) and UUSS's origin time.
// b. Kanosh M3.3 (uu80137056) out to 314 km: analysts' picks, and the computer's where they made
//    none; the line through the stations within 150 km (the plan's fitting limit), 150–200 km
//    ringed ("check", left out of the line), 200 km and more hollow (left out).
// Time across in Utah clock time, as the plan's design has it (section 4.1).
import fs from 'node:fs';
import path from 'node:path';
import { app, root } from '../quake-explorer/node-setup.mjs';
import { card, text, stack } from '../figures/svg-charts.mjs';
import { C, r1 } from '../figures/svg-traces.mjs';
import { niceStep } from '../../docs/app/js/lib/signal.js';

const { EarthScopeUSGSSource } = await app('data/earthscope-usgs.js');
const { fitLine } = await app('lib/linefit.js');
const data = JSON.parse(fs.readFileSync(path.join(root, 'tools/wadati-check/wadati-check.json'), 'utf8'));
const src = new EarthScopeUSGSSource();
const ORANGE = '#c2410c';
const GREEN = '#15803d';
const TZ = 'America/Denver';
const fmtHM = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit' });
const fmtHMZ = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
/** Utah clock time to a tenth of a second, e.g. "7:40:15.3 PM". */
function clockOf(ms) {
  const m = Math.floor(ms / 60000) * 60000;
  const p = Object.fromEntries(fmtHM.formatToParts(m).map((x) => [x.type, x.value]));
  return `${p.hour}:${p.minute}:${((ms - m) / 1000).toFixed(1).padStart(4, '0')} ${p.dayPeriod}`;
}

/** One Wadati panel. pts: {tP, sp, ring?, far?} with tP in s after the origin; clockMs: the origin. */
function panel({ title, pts, clockMs, fitPts, width = 760, height = 330, notes = [], showOrigin = true, slopeAt }) {
  const out = card(width, height, title);
  const L = 62, R = width - 18, T = 40, B = height - 52;
  // x: seconds after the whole minute before the origin (what a clock shows; Utah's offset from
  // UTC is whole hours, so the minute is the same)
  const minuteMs = Math.floor(clockMs / 60000) * 60000;
  const off = (clockMs - minuteMs) / 1000;
  const xs = pts.map((p) => p.tP + off);
  const f = fitLine(fitPts.map((p) => p.tP + off), fitPts.map((p) => p.sp));
  const t0 = -f.intercept / f.slope;
  const xMin = Math.floor(Math.min(t0, ...xs) / 5) * 5 - 1;
  const xMax = Math.ceil(Math.max(...xs) / 5) * 5 + 1;
  const yMax = Math.ceil((Math.max(...pts.map((p) => p.sp)) + 1) / 5) * 5;
  const X = (x) => L + ((x - xMin) / (xMax - xMin)) * (R - L);
  const Y = (y) => B - (y / yMax) * (B - T);
  const xs0 = niceStep(xMax - xMin, 10);
  const ys0 = niceStep(yMax, 6);
  for (let k = Math.ceil(xMin / xs0); k * xs0 <= xMax; k++) {
    const x = k * xs0;
    out.push(`<line x1="${r1(X(x))}" y1="${T}" x2="${r1(X(x))}" y2="${B}" stroke="${C.grid}"/>`);
    out.push(text(X(x), B + 16, String(Math.round(x)), { size: 11, fill: C.muted, anchor: 'middle' }));
  }
  for (let k = 0; k * ys0 <= yMax; k++) {
    const y = k * ys0;
    out.push(`<line x1="${L}" y1="${r1(Y(y))}" x2="${R}" y2="${r1(Y(y))}" stroke="${C.grid}"/>`);
    out.push(text(L - 6, Y(y) + 4, String(y), { size: 11, fill: C.muted, anchor: 'end' }));
  }
  out.push(`<line x1="${L}" y1="${B}" x2="${R}" y2="${B}" stroke="${C.muted}"/>`);
  out.push(text((L + R) / 2, B + 34, `P arrival time: seconds after ${fmtHMZ.format(minuteMs)} (Utah time)`, { size: 12, fill: C.note, anchor: 'middle' }));
  out.push(`<text transform="translate(16 ${r1((T + B) / 2)}) rotate(-90)" font-size="12" text-anchor="middle" fill="${C.note}">S − P (s)</text>`);
  // the fitted line, from the origin to the last fitted point (dashed beyond)
  const xLast = Math.max(...fitPts.map((p) => p.tP + off));
  const yAt = (x) => f.intercept + f.slope * x;
  out.push(`<line x1="${r1(X(t0))}" y1="${r1(Y(0))}" x2="${r1(X(xLast))}" y2="${r1(Y(yAt(xLast)))}" stroke="${C.p}" stroke-width="2"/>`);
  const xEnd = Math.min(xMax, (yMax - f.intercept) / f.slope);
  if (xEnd > xLast + 1) {
    out.push(`<line x1="${r1(X(xLast))}" y1="${r1(Y(yAt(xLast)))}" x2="${r1(X(xEnd))}" y2="${r1(Y(yAt(xEnd)))}" stroke="${C.p}" stroke-width="1.5" stroke-dasharray="5 4"/>`);
  }
  for (const [i, p] of pts.entries()) {
    if (p.ring) out.push(`<circle cx="${r1(X(xs[i]))}" cy="${r1(Y(p.sp))}" r="7.5" fill="none" stroke="${ORANGE}" stroke-width="1.5"/>`);
    out.push(`<circle cx="${r1(X(xs[i]))}" cy="${r1(Y(p.sp))}" r="4.2" fill="${p.far ? '#ffffff' : C.p}" stroke="${p.far ? ORANGE : C.p}" stroke-width="${p.far ? 2 : 1.5}"/>`);
  }
  // origin time: where the line reaches S − P = 0
  out.push(`<circle cx="${r1(X(t0))}" cy="${r1(Y(0))}" r="6" fill="none" stroke="${C.s}" stroke-width="2.5"/>`);
  const clock = (sec) => clockOf(minuteMs + sec * 1000);
  out.push(text(X(t0) + 10, Y(0) - 10, `line meets S − P = 0 at ${clock(t0)}: the origin time`, { size: 12, weight: 600, fill: C.s, halo: true }));
  if (showOrigin) {
    out.push(`<line x1="${r1(X(off))}" y1="${B + 2}" x2="${r1(X(off))}" y2="${B + 11}" stroke="${GREEN}" stroke-width="3"/>`);
  }
  const slopeTxt = `slope ${f.slope.toFixed(2)} s of S − P per s, so Vp/Vs = 1 + ${f.slope.toFixed(2)} = ${(1 + f.slope).toFixed(2)}`;
  const xm = slopeAt !== undefined ? slopeAt + off : (xLast + t0) / 2;
  out.push(text(X(xm) + 18, Y(yAt(xm)) + 26, slopeTxt, { size: 12, fill: C.p, halo: true }));
  notes.forEach((n, i) => out.push(text(L + 8, T + 14 + i * 16, n.text(clock, t0, off), { size: 11.5, fill: n.fill || C.muted, halo: true })));
  out.push('</svg>');
  return { svg: out.join('\n'), t0: t0 - off, vpvs: 1 + f.slope };
}

// a. Enterprise
const ent = data.quakes.find((q) => q.id === 'uu80164656');
const entEv = await src.getEvent('uu80164656');
const entPts = ent.points.map(([, , tP, tS]) => ({ tP, sp: tS - tP }));
const a = panel({
  title: 'a. Enterprise M3.4 quake: 14 stations where University of Utah analysts picked P and S',
  pts: entPts, fitPts: entPts, clockMs: entEv.timeMs,
  notes: [
    { text: (clock, t0, off) => `UUSS's origin time: ${clock(off)} (green tick). The line's: ${(t0 - off >= 0 ? '+' : '−')}${Math.abs(t0 - off).toFixed(2)} s from it.`, fill: GREEN },
    { text: () => 'No location, no distances, no wave speeds: only each station\'s P and S times.' },
  ],
});

// b. Kanosh to 314 km
const kan = data.farStations.points.uu80137056;
const kanEv = await src.getEvent('uu80137056');
const kanPts = kan.map(([, km, tP, tS]) => ({ tP, sp: tS - tP, km, ring: km >= 150 && km < 200, far: km >= 200 }));
const b = panel({
  title: 'b. Kanosh M3.3 quake out to 314 km: past about 240 km the points leave the line',
  pts: kanPts, fitPts: kanPts.filter((p) => p.km < 150), clockMs: kanEv.timeMs, slopeAt: 26,
  notes: [
    { text: () => `Line: the ${kanPts.filter((p) => p.km < 150).length} stations within 150 km. Ringed: 150–200 km, "check" (left out of the line).` },
    { text: () => 'Hollow: 200 km and more, where the first P can be one that took a faster path deep down; the big S did not.', fill: ORANGE },
    { text: () => `Picks: the analysts' where they made them (P at ${kan.filter((x) => x[4][0] === 'a').length} of these ${kan.length} stations, S at ${kan.filter((x) => x[4][1] === 'a').length}), the computer's elsewhere.` },
  ],
});

const svg = stack([a.svg, b.svg]);
const outFile = path.join(root, 'planning/img/wadati-mockup.svg');
fs.writeFileSync(outFile, svg.replace('<svg ', '<svg aria-label="Two Wadati diagrams from real Utah picks" ') + '\n');

// The site's figure (theory/locating.md, "When did it happen?"; D49): panel a on its own
const site = panel({
  title: 'The Enterprise M3.4 quake: 14 stations where University of Utah analysts picked P and S',
  pts: entPts, fitPts: entPts, clockMs: entEv.timeMs,
  notes: [
    { text: (clock, t0, off) => `The official origin time: ${clock(off)} (green tick). The line's: ${(t0 - off >= 0 ? '+' : '−')}${Math.abs(t0 - off).toFixed(2)} s from it.`, fill: GREEN },
    { text: () => 'No location, no distances, no wave speeds: only each station\'s P and S times.' },
  ],
});
const siteFile = path.join(root, 'docs/theory/img/locating-wadati.svg');
fs.writeFileSync(siteFile, site.svg + '\n');
console.log(`wrote ${path.relative(root, siteFile)}`);
console.log(`wrote ${path.relative(root, outFile)}: Enterprise t0 ${a.t0.toFixed(2)} s, Vp/Vs ${a.vpvs.toFixed(3)}; ` +
  `Kanosh (<150 km) t0 ${b.t0.toFixed(2)} s, Vp/Vs ${b.vpvs.toFixed(3)}`);
