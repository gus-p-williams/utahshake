// Check 7 (app code, synthetic and resampled inputs):
//  (a) the noise gate (minSnr 2): how often does a record of pure noise pass measureChannel()?
//  (b) sampling-rate dependence: FOR1 HHE (Junction) decimated 100 -> 50, 40, 20 sps with the
//      app's own anti-alias decimate(); the half swing should not depend on the rate.
// Run: node /home/claude/review/magnitude/check7_noise_rate.mjs
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
globalThis.HTMLElement ??= class {};
globalThis.customElements ??= { define() {}, get() {} };
const REPO = '/mnt/user-data/uploads/2026_11_Shake/';
const imp = (p) => import(pathToFileURL(REPO + p).href);
const M = await imp('docs/app/js/lib/magnitude.js');
const { decimate } = await imp('docs/app/js/lib/signal.js');
const { parseMiniseed } = await imp('docs/app/js/data/mseed.js');
const { toVelocity } = await imp('docs/app/js/lib/units.js');

// (a) pure noise (white, and red: integrated white = random-walk-like microseism proxy)
let seed = 12345;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
for (const kind of ['white', 'smoothed']) {
  for (const distKm of [15, 30, 100, 200, 300]) {
    let pass = 0; const N = 300; let maxSnr = 0;
    for (let t = 0; t < N; t++) {
      const n = 160 * 100;
      const v = new Float64Array(n);
      let s = 0;
      for (let i = 0; i < n; i++) { const g = gauss(); s = kind === 'white' ? g : 0.95 * s + g; v[i] = 1e-8 * s; }
      const r = M.measureChannel({ velocity: v, sampleRate: 100, startSec: -10, distKm });
      if (r.gate === 'ok') pass++;
      if (Number.isFinite(r.snr)) maxSnr = Math.max(maxSnr, r.snr);
    }
    console.log(`(a) ${kind.padEnd(8)} noise, ${String(distKm).padStart(3)} km: ${pass}/${N} pass the noise gate; largest snr ${maxSnr.toFixed(2)}`);
  }
}

// (b) sample-rate dependence on a real record
const dir = REPO + 'docs/app/data/samples/qe-junction/';
const ev = JSON.parse(fs.readFileSync(dir + 'event.json', 'utf8'));
const st = JSON.parse(fs.readFileSync(dir + 'stations.json', 'utf8'));
const buf = fs.readFileSync(dir + 'waveforms.mseed');
const traces = parseMiniseed(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length), {});
for (const [sta, cha] of [['FOR1', 'HHE'], ['MTPU', 'HHE'], ['HLJ', 'HHN']]) {
  const tr = traces.find((t) => t.sta === sta && t.cha === cha);
  const s = st.find((x) => x.sta === sta);
  const info = s.channels.find((c) => c.cha === cha);
  const v = toVelocity(tr.data, info).data;
  const startSec = (tr.startMs - ev.timeMs) / 1000;
  const out = [];
  for (const f of [1, 2, 2.5, 5]) {
    const d = Number.isInteger(f) ? decimate(v, tr.sampleRate, f) : null;
    let data, sr;
    if (d) { data = d.data; sr = d.sampleRate; } else { // 2.5: decimate by 5 then nothing (40 sps via 2x then... skip)
      const d2 = decimate(v, tr.sampleRate, 5); data = d2.data; sr = d2.sampleRate; }
    if (!Number.isInteger(f)) continue;
    const r = M.measureChannel({ velocity: data, sampleRate: sr, startSec, distKm: s.distKm });
    out.push(`${sr} sps: ${r.ampMm.toFixed(3)} mm`);
  }
  console.log(`(b) ${sta} ${cha} ${s.distKm.toFixed(0)} km: ${out.join(' | ')}`);
}
