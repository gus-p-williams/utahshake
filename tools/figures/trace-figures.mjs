// Make the seismogram figures for the Quake Locator student guide (docs/apps/img/).
//
//   node tools/figures/trace-figures.mjs
//
// Uses the offline sample (docs/app/data/samples/uu80162166) and the app's own
// miniSEED parser and filter (via svg-traces.mjs), so the figures look like what
// students see in the app. Picks are the University of Utah analysts' picks for
// station TCRU. Output: plain SVG with a white background.
//
// Like the app, the time axis is Utah clock time, seconds after a whole minute, and the
// record starts on a whole 5 seconds, so the figures don't give the origin time away (D49;
// lib/clock-window.js).
import fs from 'node:fs';
import { C, WAVE_RACE, figure as drawFigure, loadSample, pickSecs, stationTraces } from './svg-traces.mjs';

const { recordWindow } = await import('../../docs/app/js/lib/clock-window.js');

const STA = 'TCRU';
const outDir = new URL('../../docs/apps/img/', import.meta.url);
fs.mkdirSync(outDir, { recursive: true });

const sample = loadSample('uu80162166', { leadSec: WAVE_RACE.preOriginSec + WAVE_RACE.fetchPadSec });
const traces = stationTraces(sample, STA, { filter: 'bp1-10' });
const win = recordWindow(sample.event.timeMs, WAVE_RACE.preOriginSec, WAVE_RACE.postOriginSec);
// seconds on the axis = seconds after the origin + shift
const shift = (sample.event.timeMs - win.refMs) / 1000;
const picks = pickSecs(sample, STA);
const pSec = picks.pSec + shift;
const sSec = picks.sSec + shift;
const clock = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Denver',
  hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).format(win.refMs);
const figure = (opts) => drawFigure({ traces, originMs: win.refMs,
  axisLabel: `s after ${clock}`, axisLabelWidth: 130, ...opts });

const pWin = { from: pSec - 2, to: pSec + 2 };
const sWin = { from: sSec - 2.5, to: sSec + 2.5 };

const fig1 = figure({
  fromSec: win.fromSec,
  toSec: win.toSec,
  title: `The whole record (90 s): station ${STA}, filter 1–10 Hz`,
  bands: [
    { ...pWin, fill: C.pFill, stroke: C.p, label: 'P likely here', labelColor: C.p, where: 'before' },
    { ...sWin, fill: C.sFill, stroke: C.s, label: 'S likely here', labelColor: C.s, where: 'after' },
  ],
  notes: [
    { sec: shift - 3, track: 1, dx: -28, dy: 28, text: 'quiet: noise', color: C.muted, anchor: 'start' },
    { sec: pSec + 0.4, track: 0, dx: 120, dy: -30, text: 'first change: P', color: C.p },
    { sec: sSec + 1.2, track: 2, dx: 60, dy: 22, text: 'bigger waves: S', color: C.s },
    { sec: shift + 40, track: 1, dx: 30, dy: -24, text: 'coda: shaking slowly dies away', color: C.muted },
  ],
});

const fig2 = figure({
  fromSec: pWin.from,
  toSec: pWin.to,
  title: 'Zoomed in on P (4 seconds shown)',
  marks: [{ sec: pSec, color: C.p, label: 'P pick' }],
  notes: [
    { sec: pSec - 1.1, track: 0, dx: -10, dy: -24, text: 'quiet before P', color: C.muted, anchor: 'end' },
    { sec: pSec + 0.06, track: 0, dx: 70, dy: 26, text: 'pick the very first\nclear change', color: C.p },
  ],
});

const fig3 = figure({
  fromSec: sWin.from,
  toSec: sWin.to,
  title: 'Zoomed in on S (5 seconds shown)',
  marks: [{ sec: sSec, color: C.s, label: 'S pick' }],
  notes: [
    { sec: sSec - 1.2, track: 2, dx: -12, dy: -26, text: 'P waves still shaking', color: C.muted, anchor: 'end' },
    { sec: sSec + 0.1, track: 2, dx: 70, dy: -24, text: 'S starts: bigger, slower\nwaves on N and E', color: C.s },
  ],
});

const files = { 'picking-1-whole.svg': fig1, 'picking-2-p.svg': fig2, 'picking-3-s.svg': fig3 };
for (const [name, svg] of Object.entries(files)) {
  fs.writeFileSync(new URL(name, outDir), svg + '\n');
  console.log(`wrote docs/apps/img/${name} (${(svg.length / 1024).toFixed(0)} KB)`);
}
console.log(`axis: s after ${clock}; P ${pSec.toFixed(2)} s, S ${sSec.toFixed(2)} s, S-P ${(sSec - pSec).toFixed(2)} s`);
