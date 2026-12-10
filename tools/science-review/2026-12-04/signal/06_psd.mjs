// Check 3 (part 2): run the app's response.js + psd.js on the synthetic records.
import { readFileSync, writeFileSync } from 'node:fs';
const REPO = process.argv[2] ?? '/mnt/user-data/uploads/2026_11_Shake';
const R = await import(`${REPO}/docs/app/js/lib/response.js`);
const P = await import(`${REPO}/docs/app/js/lib/psd.js`);
const out = {};
const centers = P.octaveFreqs(0.02, 40);
for (const name of ['bb', 'geo']) {
  const buf = readFileSync(new URL(`./06_synth_${name}.f64`, import.meta.url));
  const data = new Float64Array(buf.buffer, buf.byteOffset, buf.byteLength / 8);
  const resp = R.parseResponse(readFileSync(new URL(`./06_synth_${name}.xml`, import.meta.url), 'utf8'));
  const testF = [0.01, 0.02, 0.05, 0.1, 0.5, 1, 2, 4.5, 10, 20, 40];
  const amp = testF.map((f) => R.responseAmplitude(resp, f));
  const w = P.welchPsd(data, 100, 16384);
  const db = P.accelSpectrumDb(data, 100, (f) => R.responseAmplitude(resp, f), centers);
  out[name] = { testF, amp, centers, db, welchFirst: Array.from(w.psd.subarray(0, 4000)), segments: w.segments };
}
writeFileSync(new URL('./06_psd_js.json', import.meta.url), JSON.stringify(out));
console.log('done', Object.keys(out), out.bb.segments);
