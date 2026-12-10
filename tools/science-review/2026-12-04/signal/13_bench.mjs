// Check 9: phone-bench numbers (bench.js and the docs' step/jitter/noise statements).
const REPO = process.argv[2] ?? '/mnt/user-data/uploads/2026_11_Shake';
const B = await import(`${REPO}/docs/app/js/lib/bench.js`);
// (a) whole-ms time stamps at 60 readings/s: jitter that rounding alone makes
const times = Array.from({ length: 6000 }, (_, i) => Math.round(i * 1000 / 60 + 0.3));
console.log('60/s, whole-ms stamps: jitter (SD of gaps)', B.timing(times).jitter.toFixed(3), 'ms; rate', B.timing(times).rate.toFixed(2));
// (b) flicker between two 0.1 steps: RMS = 0.1*sqrt(p(1-p)); max 0.05 at p = 0.5
for (const p of [0.11, 0.5]) {
  const v = Array.from({ length: 10000 }, (_, i) => (i < p * 10000 ? 9.9 : 9.8));
  console.log(`flicker p=${p}: noise rms ${B.noise(v).rms.toFixed(4)} (0.1*sqrt(p(1-p)) = ${(0.1 * Math.sqrt(p * (1 - p))).toFixed(4)}), flicker() ${B.flicker(v).toFixed(3)}`);
}
// (c) a sine of amplitude A riding mid-step on a 0.1 m/s^2 rounding grid: when does it register?
for (const A of [0.04, 0.049, 0.051, 0.08]) {
  const v = Array.from({ length: 600 }, (_, i) => Math.round((9.8 + A * Math.sin(2 * Math.PI * 10 * i / 60 + 0.1)) / 0.1) * 0.1);
  console.log(`mid-step sine, amplitude ${A} m/s^2: distinct rounded values ${new Set(v.map((x) => x.toFixed(2))).size}`);
}
// (d) step equivalents at 10 Hz
const a = 0.1, f = 10, w = 2 * Math.PI * f;
console.log(`0.1 m/s^2 at 10 Hz: velocity amplitude ${(a / w * 1000).toFixed(2)} mm/s, displacement ${(a / w / w * 1e6).toFixed(1)} um; ratio to 0.08 um/s: ${(a / w / 0.08e-6).toFixed(0)}; 0.1/9.81 = ${(100 * 0.1 / 9.81).toFixed(2)}%`);
// (e) phone sensor noise 0.01 m/s^2 RMS (white, 0-50 Hz) expressed as velocity RMS in 1-20 Hz
const psd = 0.01 ** 2 / 50; const vrms = Math.sqrt(psd / (4 * Math.PI ** 2) * (1 / 1 - 1 / 20));
console.log(`0.01 m/s^2 RMS white (0-50 Hz) -> 1-20 Hz velocity RMS ${(vrms * 1e6).toFixed(0)} um/s = ${(vrms / 0.08e-6).toFixed(0)} x 0.08 um/s`);
// (f) simulated android take: does the tap rule find 5 taps?
const take = B.makeTake({ phone: 'android', seconds: 40, taps: [30000, 31000, 32000, 33000, 34000].map((t) => ({ t, peak: 0.5 })) });
const rest = take.filter((r) => r.t < 29000); const rule = B.tapRule(rest);
console.log('simulated Android: rounded', rule.rounded, 'taps found', B.detectTaps(take.filter((r) => r.t >= 29000), rule.mean, rule).length, '; rate', B.timing(take.map((r) => r.t)).rate.toFixed(1));
