// Check 3 (hidden assumption): response.js reads every <PolesZeros> stage as Laplace (rad/s or Hz),
// including a 'DIGITAL (Z-TRANSFORM)' stage, whose poles/zeros are z-plane values.
const REPO = process.argv[2] ?? '/mnt/user-data/uploads/2026_11_Shake';
const R = await import(`${REPO}/docs/app/js/lib/response.js`);
const stage = (type, zeros, poles) => `<Stage><PolesZeros><PzTransferFunctionType>${type}</PzTransferFunctionType><NormalizationFactor>1</NormalizationFactor><NormalizationFrequency>1</NormalizationFrequency>${zeros.map(([a, b]) => `<Zero><Real>${a}</Real><Imaginary>${b}</Imaginary></Zero>`).join('')}${poles.map(([a, b]) => `<Pole><Real>${a}</Real><Imaginary>${b}</Imaginary></Pole>`).join('')}</PolesZeros></Stage>`;
const xml = (extra) => `<FDSNStationXML><Network><Station><Channel code="HHZ"><Response><InstrumentSensitivity><Value>1e9</Value><Frequency>1</Frequency><InputUnits><Name>M/S</Name></InputUnits></InstrumentSensitivity>${stage('LAPLACE (RADIANS/SECOND)', [[0, 0], [0, 0]], [[-0.037, 0.037], [-0.037, -0.037]])}${extra}</Response></Channel></Station></Network></FDSNStationXML>`;
// a 1-pole digital high-pass at 0.1 Hz (fs = 100): zero at z = 1, pole at z = exp(-2*pi*0.1/100)
const p = Math.exp(-2 * Math.PI * 0.1 / 100);
const a = R.parseResponse(xml(''));
const b = R.parseResponse(xml(stage('DIGITAL (Z-TRANSFORM)', [[1, 0]], [[p, 0]])));
for (const f of [0.01, 0.05, 0.1, 1, 10]) {
  // true response of the digital stage at f, relative to 1 Hz: |1 - z^-1| / |1 - p z^-1|
  const H = (ff) => { const w = 2 * Math.PI * ff / 100; const re1 = 1 - Math.cos(w), im1 = Math.sin(w); const re2 = 1 - p * Math.cos(w), im2 = p * Math.sin(w); return Math.hypot(re1, im1) / Math.hypot(re2, im2); };
  console.log(`f ${f} Hz: without digital stage ${R.responseAmplitude(a, f).toExponential(3)}, with it as read ${R.responseAmplitude(b, f).toExponential(3)}, correct ${(R.responseAmplitude(a, f) * H(f) / H(1)).toExponential(3)}`);
}
