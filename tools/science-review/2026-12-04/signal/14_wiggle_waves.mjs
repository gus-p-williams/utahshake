// Check 10: Build a Wiggle (wiggle.js + amplitudeSpectrum, taper 'none') and the P/S pulse (wave-motion.js).
const REPO = process.argv[2] ?? '/mnt/user-data/uploads/2026_11_Shake';
const W = await import(`${REPO}/docs/app/js/lib/wiggle.js`);
const S = await import(`${REPO}/docs/app/js/lib/spectral.js`);
const WM = await import(`${REPO}/docs/app/js/lib/wave-motion.js`);
const bars = (waves) => {
  const sp = S.amplitudeSpectrum(W.sampleWiggle(waves), W.RECORD.sampleRate, { taper: 'none' });
  return waves.map((w) => { const k = Math.round(w.freq / sp.df); return `${w.freq} Hz: bar ${sp.amp[k].toFixed(4)} (size ${w.size}), neighbours ${sp.amp[k - 1].toExponential(1)}/${sp.amp[k + 1].toExponential(1)}`; });
};
console.log('Two notes:', bars([{ freq: 2, size: 0.8 }, { freq: 8, size: 0.3 }]).join(' | '));
console.log('Beats 5/5.5:', bars([{ freq: 5, size: 0.5 }, { freq: 5.5, size: 0.5, phase: 1 }]).join(' | '));
// "every multiple of 0.5 Hz is a whole number of cycles": slider granularity check
console.log('df =', W.RECORD.sampleRate / W.RECORD.n, 'Hz; 0.5 Hz / df =', 0.5 / (W.RECORD.sampleRate / W.RECORD.n));
// Far quake after 60 s
for (const f of [2, 6, 14]) console.log(`fadeAfter(${f} Hz, 60 s) = ${W.fadeAfter(f, 60).toFixed(3)} -> size 0.6 x = ${(0.6 * W.fadeAfter(f, 60)).toFixed(3)}; Q = ${W.utahQ(f).toFixed(0)}`);
for (const [f, t] of [[1, 30], [5, 30], [10, 30]]) console.log(`fadeAfter(${f} Hz, ${t} s) = ${W.fadeAfter(f, t).toFixed(3)}; with Q=235: ${W.fadeAfter(f, t, 235).toFixed(3)}`);
console.log('energy lost per cycle with Q = 235: 2*pi/Q =', (2 * Math.PI / 235 * 100).toFixed(2), '%; amplitude per cycle exp(-pi/Q) =', Math.exp(-Math.PI / 235).toFixed(4), '-> energy', (100 * (1 - Math.exp(-2 * Math.PI / 235))).toFixed(2), '%');
// Square-ish: sizes vs 1, 1/3, 1/5 of an ideal square wave
console.log('Square-ish sizes 0.8, 0.25, 0.15 vs ideal 0.8, 0.267, 0.16');
// P/S pulse
let mn = 0, smin = 0; for (let s = -4; s <= 4; s += 1e-4) { const v = WM.pulse(s); if (v < mn) { mn = v; smin = s; } }
console.log(`pulse: min ${mn.toFixed(4)} at s = ${smin.toFixed(3)}; value just inside the cut-off (s = 3.9999): ${(((1 - 2 * 3.9999 ** 2) * Math.exp(-(3.9999 ** 2)))).toExponential(2)} (comment: "below one millionth")`);
console.log(`VP/VS = ${(WM.VP / WM.VS).toFixed(3)} (Poisson solid sqrt(3) = 1.732); Poisson ratio ${((WM.VP ** 2 - 2 * WM.VS ** 2) / (2 * (WM.VP ** 2 - WM.VS ** 2))).toFixed(3)}`);
// most-squeezed point of the P pulse: strain du/dx most negative
let best = 0, sb = 0; for (let s = 0; s < 3; s += 1e-4) { const d = (WM.pulse(s + 1e-5) - WM.pulse(s - 1e-5)) / 2e-5; if (d < best) { best = d; sb = s; } }
console.log(`P pulse most squeezed at s = ${sb.toFixed(3)} widths ahead of the peak (app labels it at 0.62)`);
