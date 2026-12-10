// Dump the app's own outputs (lib/magnitude.js, quake-explorer/magnitude-data.js) so the
// Python scripts can compare them with an independent implementation.
// Run: node /home/claude/review/magnitude/dump_code.mjs  (reads the read-only repo)
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

globalThis.HTMLElement ??= class {};
globalThis.customElements ??= { define() {}, get() {} };

const REPO = '/mnt/user-data/uploads/2026_11_Shake/';
const imp = (p) => import(pathToFileURL(REPO + p).href);
const M = await imp('docs/app/js/lib/magnitude.js');
const E = await imp('docs/app/js/quake-explorer/magnitude-data.js');
const { SampleSource } = await imp('docs/app/js/data/sample-source.js');
const OUT = '/home/claude/review/magnitude/out/';
fs.mkdirSync(OUT, { recursive: true });

// 1. transfer function
const freqs = [0.05, 0.1, 0.2, 0.5, 0.8, 1, 1.25, 1.5, 2, 3, 4, 5, 8, 10, 15, 20];
const gain = freqs.map((f) => { const g = M.woodAndersonGain(f); return { f, re: g.re, im: g.im }; });

// 2. sinusoids through woodAnderson() at several sample rates
const sins = [];
for (const sr of [20, 40, 50, 100, 200]) {
  for (const f of [0.15, 0.3, 0.5, 1, 1.25, 2, 3, 5, 8, 9.5, 15, 25, 40, 80]) {
    if (f >= sr / 2) continue;
    const n = Math.round(120 * sr);
    const v = Float64Array.from({ length: n }, (_, i) => 1e-6 * Math.sin(2 * Math.PI * f * i / sr + 0.3));
    const y = M.woodAnderson(v, sr);
    const mid = y.subarray(Math.round(40 * sr), Math.round(80 * sr));
    let pk = 0; for (const x of mid) pk = Math.max(pk, Math.abs(x));
    const sw = M.halfPeakToPeak(y, 40 * sr, 80 * sr);
    sins.push({ sr, f, peakMm: pk, halfPPmm: sw?.amp ?? null });
  }
}

// 3. offline samples through E's pipeline
const base = pathToFileURL(REPO + 'docs/app/data/samples/');
const fileFetch = async (url) => { try { return new Response(fs.readFileSync(fileURLToPath(url))); } catch { return new Response(null, { status: 404 }); } };
const ids = { 'qe-junction': 'uu80162166', 'qe-kenilworth': 'uu80158051', 'qe-magna': 'uu60363602',
  'qe-leamington-quake': 'uu80120191', 'qe-leamington-blast': 'uu80161881' };
const events = {};
for (const [dir, id] of Object.entries(ids)) {
  const src = new SampleSource(base, { list: 'explorer', fetch: fileFetch });
  const r = await E.loadMagnitudeSection(src, id);
  const s = E.summarize(r.stations);
  events[dir] = {
    id, bigQuake: r.bigQuake, verticalFallback: r.verticalFallback, median: s.median, mean: s.mean, n: s.n,
    stations: r.stations.map((st) => ({ sta: st.sta, net: st.net, distKm: st.distKm, vertical: st.vertical,
      gate: st.gate, ml: st.ml ?? null, updownMl: st.updownMl ?? null, swingMm: st.swingMm ?? null,
      channels: st.channels.map((c) => ({ cha: c.cha, gate: c.gate, ampMm: c.ampMm ?? null, ml: c.ml ?? null,
        snr: c.snr ?? null, i: c.i ?? null, j: c.j ?? null, startSec: c.startSec ?? null, sampleRate: c.sampleRate ?? null })) })),
  };
}

// 4. Kanosh pair
const dir = REPO + 'docs/app/data/samples/qe-kanosh-pair/';
const json = JSON.parse(fs.readFileSync(dir + 'pair.json', 'utf8'));
const buf = fs.readFileSync(dir + 'waveforms.mseed');
const pair = E.preparePair({ json, mseed: buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length) });
const pairOut = pair.events.map((e) => ({ id: e.id, mag: e.mag, distKm: e.distKm,
  rec: Object.fromEntries(Object.entries(e.records).map(([k, r]) => [k, { ampMm: r.ampMm, i: r.i, j: r.j, startSec: r.startSec }])) }));

fs.writeFileSync(OUT + 'code_dump.json', JSON.stringify({ gain, sins, events, pair: pairOut }, null, 1));
for (const [d, e] of Object.entries(events)) console.log(d, 'n', e.n, 'median', e.median?.toFixed(3), 'mean', e.mean?.toFixed(3), 'vFallback', e.verticalFallback);
console.log('pair', JSON.stringify(pairOut.map((p) => [p.mag, Object.fromEntries(Object.entries(p.rec).map(([k, r]) => [k, r.ampMm]))])));
