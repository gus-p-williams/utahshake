// Numbers on the science page "How big was it?" (docs/theory/magnitude.md) that the science
// review of 2026-12-04 corrected (planning/science-review-2026-12-04.md, M4, N1-N3), checked
// against the bundled samples so the page and the code can't drift apart.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

// The seisplotjs bundle registers a web component when loaded; stub it for node.
globalThis.HTMLElement ??= class {};
globalThis.customElements ??= { define() {}, get() {} };

const M = await import('../docs/app/js/lib/magnitude.js');
const E = await import('../docs/app/js/quake-explorer/magnitude-data.js');
const { SampleSource } = await import('../docs/app/js/data/sample-source.js');
const { parseMiniseed } = await import('../docs/app/js/data/mseed.js');
const { toVelocity } = await import('../docs/app/js/lib/units.js');

const close = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ''} ${a} vs ${b}`);
const samples = new URL('../docs/app/data/samples/', import.meta.url);
const readJson = (p) => JSON.parse(fs.readFileSync(new URL(p, samples)));
const fileFetch = async (url) => {
  try {
    return new Response(fs.readFileSync(fileURLToPath(url)));
  } catch {
    return new Response(null, { status: 404 });
  }
};

test('worked example: UUSS swings averaged per station, three stations within about 0.25 (N2, N3)', () => {
  const uuss = readJson('qe-junction/uuss-magnitudes.json');
  const rows = { MTPU: 2.1, FOR1: 2.8, HLJ: 3.9, SGU: 3.1 }; // the page's nearest table rows
  const page = {};
  let mostGap = 0;
  for (const [sta, add] of Object.entries(rows)) {
    const sw = uuss.amplitudes.filter((a) => a.sta === sta && /[NE12]$/.test(a.cha)).map((a) => a.swingMm);
    assert.equal(sw.length, 2, sta);
    const mean = (sw[0] + sw[1]) / 2;
    page[sta] = Math.log10(mean) + add;
    // Quake Explorer averages the two sensors' magnitudes instead: never more, at most about 0.03 less
    const perSensor = (Math.log10(sw[0]) + Math.log10(sw[1])) / 2 + add;
    assert.ok(perSensor <= page[sta] + 1e-12, sta);
    mostGap = Math.max(mostGap, page[sta] - perSensor);
  }
  close(mostGap, 0.033, 0.002, 'largest difference (SGU)');
  const three = [page.MTPU, page.FOR1, page.HLJ];
  close(Math.max(...three) - Math.min(...three), 0.26, 0.01, 'MTPU, FOR1 and HLJ agree within about 0.25');
  // FOR1: east-west 2.39 mm (Figure 2), north-south 1.23 mm
  const f = Object.fromEntries(uuss.amplitudes.filter((a) => a.sta === 'FOR1').map((a) => [a.cha, a.swingMm]));
  close(f.HHE, 2.39, 0.005, 'FOR1 east-west');
  close(f.HHN, 1.23, 0.005, 'FOR1 north-south');
});

test('Kanosh pair at MMU: plain ground speed grows only about 9 times, the swing 13.5 (N1)', () => {
  const dir = new URL('qe-kanosh-pair/', samples);
  const json = JSON.parse(fs.readFileSync(new URL('pair.json', dir)));
  const buf = fs.readFileSync(new URL('waveforms.mseed', dir));
  const mseed = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  const pair = E.preparePair({ json, mseed });
  const info = json.station.channels.find((c) => c.cha === 'HHE');
  const peakSpeed = (e) => {
    const tr = parseMiniseed(mseed, { fromMs: e.timeMs - 10000, toMs: e.timeMs + 90000 }).find((t) => t.cha === 'HHE');
    const v = toVelocity(tr.data, info).data;
    const s0 = (tr.startMs - e.timeMs) / 1000;
    let mean = 0;
    let n = 0;
    for (const x of v) if (Number.isFinite(x)) { mean += x; n++; }
    mean /= n;
    let pk = 0;
    for (let i = 0; i < v.length; i++) {
      const t = s0 + i / tr.sampleRate;
      if (t >= E.PAIR_WINDOW.fromSec && t <= E.PAIR_WINDOW.toSec) pk = Math.max(pk, Math.abs(v[i] - mean));
    }
    return pk;
  };
  const [big, small] = pair.events;
  close(big.records.HHE.ampMm / small.records.HHE.ampMm, 13.5, 0.05, 'swing ratio');
  close(peakSpeed(big) / peakSpeed(small), 8.8, 0.3, 'ground speed ratio: about 9');
});

/** Every way to choose k of n items (as index lists). */
function* choose(n, k, from = 0, acc = []) {
  if (acc.length === k) { yield acc; return; }
  for (let i = from; i <= n - (k - acc.length); i++) yield* choose(n, k, i + 1, [...acc, i]);
}

test('Junction: about 1 group in 4 of 5 random stations lands more than 0.3 too high (M4)', async () => {
  const src = new SampleSource(samples, { list: 'explorer', fetch: fileFetch });
  const r = await E.loadMagnitudeSection(src, 'uu80162166');
  const v = E.summarize(r.stations).used.map((s) => s.ml);
  assert.equal(v.length, 19);
  const ML = 3.3;
  let n = 0;
  let high = 0;
  let low = 0;
  for (const c of choose(v.length, 5)) {
    const m = M.eventML(c.map((i) => v[i])).median;
    n++;
    if (m > ML + 0.3) high++;
    else if (m < ML - 0.3) low++;
  }
  assert.equal(n, 11628, 'all groups of 5 from 19');
  close(high / n, 0.237, 0.005, 'share more than 0.3 too high');
  assert.equal(low, 0, 'none more than 0.3 too low');
  close(M.eventML(v).median, 3.40, 0.005, 'the middle value of all 19, about 0.1 high');
});
