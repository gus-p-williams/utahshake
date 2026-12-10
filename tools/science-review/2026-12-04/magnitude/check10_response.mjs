// Check 10: lib/response.js responseAmplitude() against the analytic response of a 1 Hz geophone
// (two zeros at 0, poles at w0(-h +- i sqrt(1-h^2)), h = 0.7), in both LAPLACE (RADIANS/SECOND)
// and LAPLACE (HERTZ) forms, normalized to a sensitivity at 5 Hz.
// Run: node /home/claude/review/magnitude/check10_response.mjs
import { pathToFileURL } from 'node:url';
const { parseResponse, responseAmplitude } = await import(pathToFileURL('/mnt/user-data/uploads/2026_11_Shake/docs/app/js/lib/response.js').href);
const h = 0.7, f0 = 1.0, S = 1e9, fs = 5;
const pz = (hz) => {
  const w0 = hz ? f0 : 2 * Math.PI * f0;
  const re = -h * w0, im = w0 * Math.sqrt(1 - h * h);
  const c = (tag, r, i) => `<${tag}><Real>${r}</Real><Imaginary>${i}</Imaginary></${tag}>`;
  return `<FDSNStationXML><Network><Station><Channel code="EHZ"><Response>
  <InstrumentSensitivity><Value>${S}</Value><Frequency>${fs}</Frequency><InputUnits><Name>M/S</Name></InputUnits></InstrumentSensitivity>
  <Stage number="1"><PolesZeros><PzTransferFunctionType>${hz ? 'LAPLACE (HERTZ)' : 'LAPLACE (RADIANS/SECOND)'}</PzTransferFunctionType>
  <NormalizationFactor>1</NormalizationFactor>${c('Zero', 0, 0)}${c('Zero', 0, 0)}${c('Pole', re, im)}${c('Pole', re, -im)}</PolesZeros></Stage>
  </Response></Channel></Station></Network></FDSNStationXML>`;
};
const analytic = (f) => { const x = f / f0; return x * x / Math.hypot(1 - x * x, 2 * h * x); };
for (const hz of [false, true]) {
  const r = parseResponse(pz(hz));
  const rows = [0.5, 1, 2, 5, 20].map((f) => {
    const got = responseAmplitude(r, f); const want = S * analytic(f) / analytic(fs);
    return `${f} Hz ${(got / want).toFixed(6)}`;
  });
  console.log(`${hz ? 'HERTZ  ' : 'RADIANS'} app/analytic: ${rows.join(' | ')}`);
}
