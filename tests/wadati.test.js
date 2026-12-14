// The Wadati diagram (lib/wadati.js): synthetic lines, and reference numbers from
// tools/wadati-check/wadati-check.json (planning/plan-wadati.md section 5, step 5).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const { wadatiFit, leaveOneOut, lineThrough, distanceClass, MIN_STATIONS, FIT_KM, FAR_KM } =
  await import('../docs/app/js/lib/wadati.js');

const { recordWindow } = await import('../docs/app/js/lib/clock-window.js');
const { WAVE_RACE } = await import('../docs/app/js/config.js');
const check = JSON.parse(fs.readFileSync(new URL('../tools/wadati-check/wadati-check.json', import.meta.url)));
const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a} vs ${b} (±${tol})`);

test('a perfect line gives back its origin time and ratio', () => {
  const t0 = 15.58;
  const ratio = 1.73;
  const points = [20, 24, 31, 40].map((pSec) => ({ pSec, spSec: (ratio - 1) * (pSec - t0) }));
  const f = wadatiFit(points);
  near(f.t0, t0, 1e-9, 't0');
  near(f.ratio, ratio, 1e-12, 'ratio');
  near(f.rms, 0, 1e-12, 'rms');
  assert.equal(f.n, 4);
  f.residuals.forEach((r) => near(r, 0, 1e-12, 'residual'));
  const loo = leaveOneOut(points);
  near(loo.t0[0], t0, 1e-9, 'loo low');
  near(loo.t0[1], t0, 1e-9, 'loo high');
});

test('too few stations, or no upward line, give no answer', () => {
  assert.equal(MIN_STATIONS, 3);
  assert.equal(wadatiFit([{ pSec: 1, spSec: 1 }, { pSec: 2, spSec: 2 }]), null);
  assert.equal(wadatiFit([{ pSec: 5, spSec: 1 }, { pSec: 5, spSec: 2 }, { pSec: 5, spSec: 3 }]), null);
  assert.equal(wadatiFit([{ pSec: 1, spSec: 3 }, { pSec: 2, spSec: 2 }, { pSec: 3, spSec: 1 }]), null);
  assert.equal(leaveOneOut([{ pSec: 1, spSec: 1 }, { pSec: 2, spSec: 2 }]), null);
});

test('a line through two handles', () => {
  const l = lineThrough({ x: 20, y: 3 }, { x: 30, y: 10 });
  near(l.ratio, 1.7, 1e-12, 'ratio');
  near(l.t0, 20 - 3 / 0.7, 1e-12, 't0');
  assert.equal(lineThrough({ x: 20, y: 3 }, { x: 20, y: 10 }), null);
  assert.equal(lineThrough({ x: 20, y: 5 }, { x: 30, y: 5 }), null);
  assert.equal(lineThrough({ x: 20, y: 5 }, { x: 30, y: 1 }), null);
});

test('distance classes: fit within 150 km, check to 200 km, far beyond', () => {
  assert.deepEqual([FIT_KM, FAR_KM], [150, 200]);
  assert.equal(distanceClass(29), 'fit');
  assert.equal(distanceClass(150), 'fit');
  assert.equal(distanceClass(150.1), 'check');
  assert.equal(distanceClass(200), 'check');
  assert.equal(distanceClass(201), 'far');
  assert.equal(distanceClass(null), 'fit');
});

test('Enterprise M3.4, 14 analyst stations: Vp/Vs 1.721 and t0 within 0.05 s of -0.03', () => {
  const q = check.quakes.find((x) => x.id === 'uu80164656');
  const points = q.points.map(([, , tP, tS]) => ({ pSec: tP, spSec: tS - tP }));
  assert.equal(points.length, 14);
  const f = wadatiFit(points);
  near(f.ratio, 1.721, 0.005, 'Vp/Vs');
  near(f.t0, -0.03, 0.05, 't0 - UUSS');
  const loo = leaveOneOut(points);
  near(loo.t0[0], q.leaveOneOut.t0[0], 0.01, 'leave-one-out low');
  near(loo.t0[1], q.leaveOneOut.t0[1], 0.01, 'leave-one-out high');
});

// The Quake Locator offline sample, from its own picks.json (seconds after UUSS's origin)
const sample = new URL('../docs/app/data/samples/uu80162166/', import.meta.url);
const event = JSON.parse(fs.readFileSync(new URL('event.json', sample)));
const picks = {};
for (const p of JSON.parse(fs.readFileSync(new URL('picks.json', sample)))) (picks[p.sta] ??= {})[p.phase] = p.timeMs;
const analyst = Object.values(picks).filter((p) => p.P != null && p.S != null)
  .map((p) => ({ pSec: (p.P - event.timeMs) / 1000, spSec: (p.S - p.P) / 1000 }));

test('the offline sample, 3 analyst stations: 1.819 and +0.32 s; leave one out -3.17 to +1.20 s', () => {
  assert.equal(analyst.length, 3);
  const f = wadatiFit(analyst);
  near(f.ratio, 1.819, 0.0005, 'Vp/Vs');
  near(f.t0, 0.32, 0.005, 't0 - UUSS');
  const loo = leaveOneOut(analyst);
  near(loo.t0[0], -3.17, 0.005, 'leave-one-out low');
  near(loo.t0[1], 1.20, 0.005, 'leave-one-out high');
  const ref = check.offlineWithCardStations[0];
  assert.equal(ref['Vp/Vs'], f.ratio.toFixed(3));
  assert.equal(ref['leave-one-out t0'], `${loo.t0[0].toFixed(2)} to ${loo.t0[1].toFixed(2)}`);
});

test('the guide\'s warm-up tables and answer key come from tools/wadati-check/warmup-tables.json', () => {
  const read = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const tables = JSON.parse(read('../tools/wadati-check/warmup-tables.json'));
  const txt = read('../docs/apps/wadati-warmup-tables.txt');
  const guide = read('../docs/apps/wave-race.md');
  assert.match(guide, /--8<-- "apps\/wadati-warmup-tables\.txt"/, 'the guide includes the tables');
  for (const k of ['junction', 'kanosh']) {
    const t = tables[k];
    assert.match(txt, new RegExp(`seconds after ${t.minute}`), `${k}: the table names its minute`);
    for (const r of t.rows) {
      assert.ok(txt.includes(`| ${r.sta}${r.note ? '\\*' : ''} | ${r.pAxis.toFixed(2)} | ${r.sp.toFixed(2)} |`), `${k}: row ${r.sta}`);
    }
    // the answer key in the guide's teacher notes
    assert.ok(guide.includes(`${t.answer.originAxis.toFixed(2)} s after ${t.minute}`), `${k}: the line's crossing`);
    assert.ok(guide.includes(`${t.originAxis.toFixed(2)}`), `${k}: the official time`);
    assert.ok(guide.includes(`ratio ${t.answer.ratio.toFixed(2)}`), `${k}: the ratio`);
    assert.ok(guide.includes(`${Math.abs(t.answer.offBy).toFixed(2)} s ${t.answer.offBy > 0 ? 'late' : 'early'}`), `${k}: early or late`);
  }
  // Table 1 again, straight from the sample's picks: MTPU, TCRU and WCU on the app's clock axis
  const { refMs } = recordWindow(event.timeMs, WAVE_RACE.preOriginSec, WAVE_RACE.postOriginSec);
  for (const sta of ['MTPU', 'TCRU', 'WCU']) {
    const row = tables.junction.rows.find((r) => r.sta === sta);
    near(row.pAxis, (picks[sta].P - refMs) / 1000, 0.005, `${sta} P on the axis`);
    near(row.sp, (picks[sta].S - picks[sta].P) / 1000, 0.005, `${sta} S − P`);
  }
});

test('the offline sample plus SGU (S about 34.0 s after the quake, the card\'s key): 1.772 and -0.10 s', () => {
  const sgu = { pSec: (picks.SGU.P - event.timeMs) / 1000 };
  sgu.spSec = 34.0 - sgu.pSec;
  const f = wadatiFit([...analyst, sgu]);
  near(f.ratio, 1.772, 0.0005, 'Vp/Vs');
  near(f.t0, -0.10, 0.005, 't0 - UUSS');
  assert.equal(check.offlineWithCardStations[2]['Vp/Vs'], f.ratio.toFixed(3));
});
