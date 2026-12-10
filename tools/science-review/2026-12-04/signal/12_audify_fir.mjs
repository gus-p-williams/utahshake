// Check 8 (audification) and the FIR low-pass / decimation claims in signal.js.
const REPO = process.argv[2] ?? '/mnt/user-data/uploads/2026_11_Shake';
const A = await import(`${REPO}/docs/app/js/lib/audify.js`);
const G = await import(`${REPO}/docs/app/js/lib/signal.js`);
for (const sr of [100, 200, 40, 20]) console.log(`allowedSpeedUps(${sr}):`, A.allowedSpeedUps(sr));
for (const k of [50, 100, 200, 400]) {
  const r = A.audibleRange(100, k);
  console.log(`100 sps x${k}: playback ${r.playbackRate}/s, 1 Hz -> ${r.oneHzHeardAs} Hz, ground heard ${r.groundLowHz}-${r.groundHighHz} Hz, Nyquist -> ${r.nyquistHeardHz} Hz, 120 s lasts ${(120 / k).toFixed(2)} s`);
}
// 200 sps station (FOR1 in the Junction sample) at 400x: what the readout says
const r2 = A.audibleRange(200, 400); console.log('200 sps x400: Nyquist heard at', r2.nyquistHeardHz, 'Hz; ground heard up to', r2.groundHighHz, 'Hz');
// FIR kernel response
function resp(h, f, fs) { let re = 0, im = 0; const half = (h.length - 1) / 2; for (let i = 0; i < h.length; i++) { re += h[i] * Math.cos(2 * Math.PI * f * (i - half) / fs); im -= h[i] * Math.sin(2 * Math.PI * f * (i - half) / fs); } return Math.hypot(re, im); }
{
  const fs = 100, fc = 8, tw = 4; const h = G.lowpassKernel(fs, fc, tw);
  let stop = 0; for (let f = fc + tw / 2; f <= 50; f += 0.01) stop = Math.max(stop, resp(h, f, fs));
  let pass = 0; for (let f = 0; f <= fc - tw / 2; f += 0.01) pass = Math.max(pass, Math.abs(resp(h, f, fs) - 1));
  console.log(`lowpassKernel(100, 8, 4) [the decimate-by-5 kernel]: taps ${h.length}, sum ${h.reduce((a, b) => a + b, 0).toFixed(6)}, |H(fc)| ${resp(h, fc, fs).toFixed(4)}, max passband error (0-${fc - tw / 2} Hz) ${pass.toExponential(2)}, max stopband (${fc + tw / 2}-50 Hz) ${(20 * Math.log10(stop)).toFixed(1)} dB`);
}
// decimate: a 3 Hz and a 13 Hz tone at 100 sps -> 20 sps (13 Hz would alias to 7 Hz)
{
  const fs = 100, n = 6000; const x = Float64Array.from({ length: n }, (_, i) => Math.sin(2 * Math.PI * 3 * i / fs) + Math.sin(2 * Math.PI * 13 * i / fs));
  const d = G.decimate(x, fs, 5); const y = d.data.subarray(100, 1100);
  const amp = (f) => { let re = 0, im = 0; for (let i = 0; i < y.length; i++) { re += y[i] * Math.cos(2 * Math.PI * f * i / 20); im += y[i] * Math.sin(2 * Math.PI * f * i / 20); } return 2 * Math.hypot(re, im) / y.length; };
  console.log(`decimate x5: 3 Hz amplitude ${amp(3).toFixed(4)} (1), alias of 13 Hz at 7 Hz: ${amp(7).toExponential(2)}`);
}
// resampling 100x speed-up of a 100 sps record (10 000/s) is fine; a browser at 48 000/s refusing 768 000/s: check alias suppression
{
  const from = 76800, to = 48000; const n = 76800; const x = Float32Array.from({ length: n }, (_, i) => Math.sin(2 * Math.PI * 30000 * i / from));
  const clean = G.lowpassFIR(x, from, 0.45 * to, { transitionHz: 0.1 * to });
  const out = A.resampleLinear(clean, from, to);
  let rms = 0; for (let i = 2000; i < out.length - 2000; i++) rms += out[i] ** 2; rms = Math.sqrt(rms / (out.length - 4000));
  console.log(`30 kHz tone at 76.8 k/s -> 48 k/s via lowpassFIR+resampleLinear: residual RMS ${rms.toExponential(2)} (input RMS 0.707; ${(20 * Math.log10(rms / 0.707)).toFixed(0)} dB)`);
}
