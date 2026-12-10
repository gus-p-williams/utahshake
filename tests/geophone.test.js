// Short-period (EH) sensors in magnitudes: lib/units.js geophoneModel and geophoneGain, and the
// `sensor` option of lib/magnitude.js woodAnderson that divides a 1 Hz geophone back out (science
// review 2026-12-04, M2: against its 5 Hz sensitivity a 1 Hz geophone reads 29% low at 1 Hz).
// Also investigation E on the Junction sample: which channels are short-period, what moved, and
// the measured swing of an up-down-only station (review N5).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

// The seisplotjs bundle registers a web component when loaded; stub it for node.
globalThis.HTMLElement ??= class {};
globalThis.customElements ??= { define() {}, get() {} };

const U = await import('../docs/app/js/lib/units.js');
const M = await import('../docs/app/js/lib/magnitude.js');
const { parseResponse, responseAmplitude } = await import('../docs/app/js/lib/response.js');
const { SampleSource } = await import('../docs/app/js/data/sample-source.js');
const E = await import('../docs/app/js/quake-explorer/magnitude-data.js');

const close = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ''} ${a} vs ${b}`);
const size = (z) => Math.hypot(z.re, z.im);

test('geophoneModel: UU short-period channels only, natural frequency from the sensor name', () => {
  assert.deepEqual(U.geophoneModel({ net: 'UU', cha: 'EHZ', sensor: 'Mark Products L-4c seismometer', sensitivityFreq: 5 }),
    { f0: 1, damping: 0.707, refHz: 5 });
  assert.equal(U.geophoneModel({ net: 'UU', cha: 'EHN', sensor: 'Geotech S-13, 1.25 Hz seismometer', sensitivityFreq: 5 }).f0, 1.25);
  assert.equal(U.geophoneModel({ net: 'UU', cha: 'SHZ', sensor: 'S-13, 1 Hz, 629 V/m/s' }).refHz, 5);
  assert.equal(U.geophoneModel({ net: 'UU', cha: 'HHZ', sensor: 'Trillium 120P, 120 s' }), null);
  assert.equal(U.geophoneModel({ net: 'UU', cha: 'BHE' }), null);
  assert.equal(U.geophoneModel({ net: 'UU', cha: 'ENZ' }), null, 'an accelerometer is not a geophone');
  // Another network's short-period sensor is not assumed to be UU's 1 Hz geophone: a school's
  // Raspberry Shake (network AM) has a 4.5 Hz one. No network given: no model either.
  assert.equal(U.geophoneModel({ net: 'AM', cha: 'EHZ', sensor: 'Raspberry Shake' }), null);
  assert.equal(U.geophoneModel({ net: 'AM', cha: 'EHZ', sensor: '4.5 Hz geophone' }), null);
  assert.equal(U.geophoneModel({ cha: 'EHZ' }), null);
});

test("geophoneGain: a 1 Hz geophone against its 5 Hz sensitivity (the review's numbers)", () => {
  const g = { f0: 1, damping: 0.707, refHz: 5 };
  close(size(U.geophoneGain(5, g)), 1, 1e-12, '5 Hz');
  close(size(U.geophoneGain(1, g)), 0.708, 0.001, '1 Hz: 29% low');
  close(size(U.geophoneGain(1.25, g)), 0.843, 0.001, '1.25 Hz');
  close(size(U.geophoneGain(1.5, g)), 0.915, 0.001, '1.5 Hz');
  close(size(U.geophoneGain(2, g)), 0.971, 0.001, '2 Hz: within 3%');
  close(size(U.geophoneGain(40, g)), 1.0008, 0.001, '40 Hz');
  const a = U.geophoneGain(3, g);
  const b = U.geophoneGain(-3, g);
  assert.ok(Math.abs(a.re - b.re) < 1e-15 && Math.abs(a.im + b.im) < 1e-15, 'negative f: complex conjugate');
});

test('geophoneGain agrees with lib/response.js on the same poles and zeros', () => {
  const h = 0.707;
  const w0 = 2 * Math.PI;
  const c = (tag, r, i) => `<${tag}><Real>${r}</Real><Imaginary>${i}</Imaginary></${tag}>`;
  const xml = `<FDSNStationXML><Network><Station><Channel code="EHZ"><Response>
    <InstrumentSensitivity><Value>1e9</Value><Frequency>5</Frequency><InputUnits><Name>M/S</Name></InputUnits></InstrumentSensitivity>
    <Stage number="1"><PolesZeros><PzTransferFunctionType>LAPLACE (RADIANS/SECOND)</PzTransferFunctionType>
    <NormalizationFactor>1</NormalizationFactor>${c('Zero', 0, 0)}${c('Zero', 0, 0)}
    ${c('Pole', -h * w0, w0 * Math.sqrt(1 - h * h))}${c('Pole', -h * w0, -w0 * Math.sqrt(1 - h * h))}</PolesZeros></Stage>
    </Response></Channel></Station></Network></FDSNStationXML>`;
  const r = parseResponse(xml);
  for (const f of [0.5, 1, 1.5, 2, 5, 10]) {
    close(size(U.geophoneGain(f, { f0: 1, damping: h, refHz: 5 })), responseAmplitude(r, f) / 1e9, 1e-9, `${f} Hz`);
  }
});

/** A steady sine of ground velocity as a geophone records it (its gain and phase), counts / sensitivity. */
function recorded(f, sr, n, g) {
  const G = U.geophoneGain(f, g);
  const A = size(G);
  const ph = Math.atan2(G.im, G.re);
  return Float64Array.from({ length: n }, (_, i) => 1e-6 * A * Math.sin(2 * Math.PI * f * (i / sr) + ph));
}
const halfSwingMiddle = (y) => M.halfPeakToPeak(y, y.length * 0.3, y.length * 0.7, 0).amp;

test("woodAnderson's sensor option divides the geophone back out (at most 2 times)", () => {
  const sr = 100;
  const n = 6000;
  const g = { f0: 1, damping: 0.707, refHz: 5 };
  const truth = (f) => halfSwingMiddle(M.woodAnderson(Float64Array.from({ length: n }, (_, i) => 1e-6 * Math.sin(2 * Math.PI * f * (i / sr))), sr));
  for (const f of [1, 1.5, 3, 8]) {
    const rec = recorded(f, sr, n, g);
    const plain = halfSwingMiddle(M.woodAnderson(rec, sr));
    const fixed = halfSwingMiddle(M.woodAnderson(rec, sr, { sensor: g }));
    close(plain / truth(f), size(U.geophoneGain(f, g)), 0.01, `${f} Hz without the correction`);
    close(fixed / truth(f), 1, 0.01, `${f} Hz corrected`);
  }
  // At 0.5 Hz the geophone gives 0.24 of the ground's speed; the correction stops at 2 times.
  const rec = recorded(0.5, sr, n, g);
  const ratio = halfSwingMiddle(M.woodAnderson(rec, sr, { sensor: g })) / halfSwingMiddle(M.woodAnderson(rec, sr));
  close(ratio, M.MAX_SENSOR_BOOST, 0.02, '0.5 Hz: raised by the cap');
  // No sensor: the record is unchanged.
  const x = recorded(2, sr, 2000, g);
  assert.deepEqual(M.woodAnderson(x, sr, { sensor: null }), M.woodAnderson(x, sr));
});

const fileFetch = async (url) => {
  try {
    return new Response(fs.readFileSync(fileURLToPath(url)));
  } catch {
    return new Response(null, { status: 404 });
  }
};
const explorer = () => new SampleSource(new URL('../docs/app/data/samples/', import.meta.url), { list: 'explorer', fetch: fileFetch });

test('E on the Junction sample: short-period channels corrected, the answer unchanged', async () => {
  const r = await E.loadMagnitudeSection(explorer(), 'uu80162166');
  const s = E.summarize(r.stations);
  const short = s.used.filter((st) => st.channels.some((c) => c.geophone)).map((st) => st.sta);
  assert.deepEqual(short, ['NMU', 'SUU', 'WTU'], 'the three stations with EH sideways sensors');
  for (const st of s.used) for (const c of st.channels) assert.equal(c.geophone, c.cha.startsWith('EH'), `${st.sta} ${c.cha}`);
  assert.equal(s.n, 19);
  close(s.median, 3.397, 0.001, 'middle value (CVRU, a broadband station)');
  close(s.mean, 3.457, 0.001, 'mean');
  const wtu = s.used.find((st) => st.sta === 'WTU');
  close(wtu.ml, 2.575, 0.001, 'WTU');
  // WTU's north-south swing (near 1.4 Hz) gains most: about +0.10
  close(wtu.channels.find((c) => c.cha === 'EHN').ml, 3.157, 0.001, 'WTU EHN');
});

test('an up-down-only station: the table shows its measured swing, the chart the raised one (N5)', async () => {
  const r = await E.loadMagnitudeSection(explorer(), 'uu80120191'); // Leamington quake: up-down stations count
  const v = r.stations.filter((st) => st.vertical && st.gate === 'ok');
  assert.ok(v.length >= 1);
  for (const st of v) {
    close(st.measuredMm, st.channels[0].ampMm, 1e-12, `${st.sta} measured`);
    close(st.swingMm / st.measuredMm, 10 ** M.VERTICAL_CORRECTION, 1e-9, `${st.sta} raised by 10^0.21`);
  }
  for (const st of r.stations.filter((x) => !x.vertical && x.gate === 'ok')) assert.equal(st.measuredMm, st.swingMm, st.sta);
});
