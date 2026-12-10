// Check 2: amplitudeSpectrum and stft (spectral.js) on inputs with known answers; results
// are written to JSON for 04_spectral.py (scipy comparison).
import { writeFileSync } from 'node:fs';
const REPO = process.argv[2] ?? '/mnt/user-data/uploads/2026_11_Shake';
const S = await import(`${REPO}/docs/app/js/lib/spectral.js`);
const { mulberry32 } = await import(`${REPO}/docs/app/js/lib/wave-sim.js`);
const out = {};
// (a) sinusoid of amplitude 3 at an exact bin and halfway between bins (no zero-padding: n = 4096)
const fs = 100, n = 4096;
for (const [name, f] of [['onBin', 25 * fs / n * 10], ['halfBin', (250.5) * fs / n]]) {
  const x = Float64Array.from({ length: n }, (_, i) => 7 + 3 * Math.sin(2 * Math.PI * f * i / fs + 0.3));
  const sp = S.amplitudeSpectrum(x, fs);
  let k = 0; for (let i = 1; i < sp.amp.length; i++) if (sp.amp[i] > sp.amp[k]) k = i;
  out[name] = { f, peakF: sp.freqs[k], peakAmp: sp.amp[k], df: sp.df, nfft: sp.nfft };
}
// (b) n not a power of 2 (zero-padded): 3000 samples, 12.34 Hz, amplitude 2
{
  const x = Float64Array.from({ length: 3000 }, (_, i) => 2 * Math.cos(2 * Math.PI * 12.34 * i / fs));
  const sp = S.amplitudeSpectrum(x, fs);
  let k = 0; for (let i = 1; i < sp.amp.length; i++) if (sp.amp[i] > sp.amp[k]) k = i;
  out.padded = { peakF: sp.freqs[k], peakAmp: sp.amp[k], nfft: sp.nfft };
}
// (c) white Gaussian noise, sigma = 2 (variance 4), 100 Hz: one-sided PSD should be 2*4/100 = 0.08 /Hz
{
  const r = mulberry32(5); const N = 100 * 600;
  const g = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const x = Float64Array.from({ length: N }, () => 2 * g());
  const st = S.stft(x, fs, { windowSec: 2.56, overlap: 0.75 });
  // mean of linear power over all cells, excluding 0 Hz and Nyquist
  let s = 0, c = 0;
  for (let t = 0; t < st.nT; t++) for (let j = 1; j < st.nF - 1; j++) { s += 10 ** (st.power[t * st.nF + j] / 10); c++; }
  out.noiseStft = { meanLinear: s / c, expected: 2 * 4 / fs, nT: st.nT, nF: st.nF, df: st.df, hop: st.hop, t0: st.times[0], t1: st.times[1] };
  out.noiseX = Array.from(x.subarray(0, 6000));
  const st2 = S.stft(x.subarray(0, 6000), fs, { windowSec: 2.56, overlap: 0.75 });
  out.stftSmall = { power: Array.from(st2.power), nT: st2.nT, nF: st2.nF, times: Array.from(st2.times), freqs: Array.from(st2.freqs) };
}
// (d) stft of a sine of amplitude A: PSD peak height in a window (scipy comparable)
{
  const x = Float64Array.from({ length: 2048 }, (_, i) => 5 * Math.sin(2 * Math.PI * 10.15625 * i / fs));
  const st = S.stft(x, fs, { windowSec: 2.56, overlap: 0.75 });
  out.sineStft = { power: Array.from(st.power.subarray(0, st.nF)), freqs: Array.from(st.freqs) };
}
// (e) distant preset at 20 Hz: window/df
out.presets = { local: S.stftSize(100, S.STFT_PRESETS.local), distant: S.stftSize(20, S.STFT_PRESETS.distant), distant100: S.stftSize(100, S.STFT_PRESETS.distant) };
writeFileSync(new URL('./04_spectral_js.json', import.meta.url), JSON.stringify(out));
console.log(JSON.stringify({ ...out, noiseX: undefined, stftSmall: undefined, sineStft: undefined }, null, 1));
