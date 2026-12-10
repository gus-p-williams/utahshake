// Check: frequencies.md (dense DTFT of the Hann-windowed 2.56 s piece, as each spectrogram column uses)
// Check: frequencies.md says two notes can be told apart in a window of length T if they are
// at least 1/T apart. Test with the app's own stft (Hann, 2.56 s) on two equal tones.
const REPO = process.argv[2] ?? '/mnt/user-data/uploads/2026_11_Shake';
const S = await import(`${REPO}/docs/app/js/lib/spectral.js`);
const fs = 100;
for (const sepBins of [1, 1.5, 2, 2.5, 3]) {
  const f1 = 10, f2 = 10 + sepBins / 2.56;
  let worstDip = 0, nRes = 0, nTot = 0;
  for (let ph = 0; ph < 6.28; ph += 0.4) {
    const x = Float64Array.from({ length: 256 }, (_, i) => Math.sin(2 * Math.PI * f1 * i / fs) + Math.sin(2 * Math.PI * f2 * i / fs + ph));
    const w = S.hann(256);
    const A = (f) => { let re = 0, im = 0; for (let i = 0; i < 256; i++) { re += x[i] * w[i] * Math.cos(2 * Math.PI * f * i / fs); im += x[i] * w[i] * Math.sin(2 * Math.PI * f * i / fs); } return Math.hypot(re, im); };
    const a1 = A(f1), a2 = A(f2), mid = A((f1 + f2) / 2);
    const dip = mid / Math.min(a1, a2); worstDip = Math.max(worstDip, dip); nTot++; if (dip < 0.9) nRes++;
  }
  console.log(`tones ${sepBins} x 1/T apart (${(sepBins / 2.56).toFixed(2)} Hz): two peaks with a >10% dip in ${nRes}/${nTot} phase cases; worst mid/peak ${worstDip.toFixed(2)}`);
}
