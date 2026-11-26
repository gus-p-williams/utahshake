// Quake Explorer's investigation E ("How big was it?", a prototype; D41): its data module
// (docs/app/js/quake-explorer/magnitude-data.js) on the offline samples, the Kanosh pair of the
// opener, moving a mark, the curve, and what the Check compares with (UUSS's ML or the fallback).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

// The seisplotjs bundle registers a web component when loaded; stub it for node.
globalThis.HTMLElement ??= class {};
globalThis.customElements ??= { define() {}, get() {} };

const { SampleSource } = await import('../docs/app/js/data/sample-source.js');
const E = await import('../docs/app/js/quake-explorer/magnitude-data.js');
const M = await import('../docs/app/js/lib/magnitude.js');

const fileFetch = async (url) => {
  try {
    return new Response(fs.readFileSync(fileURLToPath(url)));
  } catch {
    return new Response(null, { status: 404 });
  }
};
const base = new URL('../docs/app/data/samples/', import.meta.url);
const explorer = () => new SampleSource(base, { list: 'explorer', fetch: fileFetch });
const close = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ''} ${a} vs ${b}`);
const JUNCTION = 'uu80162166';

let junction;
const loadJunction = async () => (junction ||= await E.loadMagnitudeSection(explorer(), JUNCTION));

test('Junction offline: the stations with both sideways sensors give a middle value near UUSS\'s ML', async () => {
  const r = await loadJunction();
  const s = E.summarize(r.stations);
  // The review's check on the stations Quake Explorer loads (tools/figures/data/magnitude-check.json,
  // live records to +150 s): 19 horizontal stations, middle value 0.10 above UUSS's 3.30.
  assert.equal(s.n, 19, `${s.n} stations used`);
  close(s.median, 3.40, 0.03, 'middle value');
  assert.ok(Math.abs(s.median - 3.30) <= 0.3, 'within 0.3 of UUSS');
  assert.ok(s.used.every((st) => !st.vertical && st.channels.length === 2));
  // The up-down-only stations are listed with their reason, since enough have both sideways sensors.
  assert.equal(r.verticalFallback, false);
  assert.deepEqual(s.dropped.map((st) => st.sta).sort(), ['BCE', 'DBD', 'ELU', 'HEB', 'WCU']);
  assert.ok(s.dropped.every((st) => st.gate === 'updown' && E.REASONS.updown));
  // Each station: log(swing) + Richter's table = its magnitude, the chart's identity.
  for (const st of s.used) close(Math.log10(st.swingMm) + M.richterLogA0(st.distKm), st.ml, 1e-9, st.sta);
  // Ordered by distance, from MTPU (29 km) to BGU (299 km).
  assert.deepEqual([s.used[0].sta, s.used.at(-1).sta], ['MTPU', 'BGU']);
});

test("E's swing at FOR1 east-west is UUSS's (the science page's Figure 2: 2.39 mm)", async () => {
  const r = await loadJunction();
  const ch = r.stations.find((st) => st.sta === 'FOR1').channels.find((c) => c.cha === 'HHE');
  close(ch.ampMm, 2.39, 0.02, 'FOR1 HHE half swing, mm');
});

test('moving a mark changes the station, and "Put back" restores it', async () => {
  const r = await E.loadMagnitudeSection(explorer(), JUNCTION);
  const st = r.stations.find((x) => x.sta === 'SGU');
  const before = { ml: st.ml, amp: st.channels[0].ampMm, i: st.channels[0].i };
  // a click well after the biggest swing finds a smaller one
  const tLate = st.channels[0].startSec + st.channels[0].j / st.channels[0].sampleRate + 15;
  assert.ok(E.moveMark(st, 0, tLate));
  assert.ok(st.channels[0].moved);
  assert.ok(st.channels[0].ampMm < before.amp);
  assert.ok(st.ml < before.ml);
  close(st.ml, (st.channels[0].ml + st.channels[1].ml) / 2, 1e-12, 'station = mean of its two sensors');
  assert.ok(E.moveMark(st, 0, 0, { reset: true }));
  assert.equal(st.channels[0].moved, false);
  close(st.ml, before.ml, 1e-12, 'restored');
  assert.equal(st.channels[0].i, before.i);
  // no swing where there is no record
  assert.equal(E.moveMark(st, 0, -1000), false);
});

test("Richter's curve: its height at 100 km is the magnitude, and the middle value balances the stations", async () => {
  close(E.curveSwingMm(3, 100), 1, 1e-12, 'a 1 mm swing at 100 km is magnitude 3');
  close(E.curveSwingMm(4, 100), 10, 1e-9, 'one step is 10 times the swing');
  const s = E.summarize((await loadJunction()).stations);
  const at = E.aboveBelow(s.used, s.median);
  assert.equal(at.above, at.below, 'as many above as below at the middle value');
  const low = E.aboveBelow(s.used, s.median - 1);
  assert.equal(low.above, s.n);
});

test('few stations with both sideways sensors: up-down-only stations stand in, raised by 0.21', async () => {
  const r = await E.loadMagnitudeSection(explorer(), 'uu80120191'); // Leamington quake: 2 three-component stations
  assert.equal(r.verticalFallback, true);
  const v = r.stations.filter((st) => st.vertical && st.gate === 'ok');
  assert.ok(v.length >= 1);
  for (const st of v) close(st.ml, st.channels[0].ml + M.VERTICAL_CORRECTION, 1e-12, st.sta);
});

test('a big quake (Magna 2020, ML 5.6) uses broadband sensors only', async () => {
  const r = await E.loadMagnitudeSection(explorer(), 'uu60363602');
  assert.equal(r.bigQuake, true);
  for (const st of r.stations) {
    for (const c of st.channels) if (c.gate === 'ok') assert.ok(c.cha.startsWith('HH'), `${st.sta} ${c.cha}`);
  }
  assert.ok(r.stations.some((st) => st.gate === 'band'));
  assert.ok(r.stations.some((st) => st.gate === 'clipped'));
});

test('trimEnds: an early end is a shorter record, not a gap', () => {
  const tr = { startMs: 1000, sampleRate: 10, data: Float32Array.from([NaN, NaN, 1, 2, 3, NaN]) };
  const t = E.trimEnds(tr);
  assert.deepEqual([...t.data], [1, 2, 3]);
  assert.equal(t.startMs, 1200);
  const full = { startMs: 0, sampleRate: 1, data: Float32Array.from([1, 2]) };
  assert.equal(E.trimEnds(full), full);
});

test("the Check: UUSS's ML with its station values, or the event's own magnitude", async () => {
  const src = explorer();
  const ev = await src.getEvent(JUNCTION);
  const t = E.checkTarget(await src.getMagnitudes(JUNCTION), ev);
  assert.equal(t.kind, 'ML');
  assert.equal(t.value, 3.3);
  assert.equal(t.preferred, true);
  const fo = E.uussStationML(t, 'UU.FOR1');
  assert.ok(fo && fo.weighted);
  close(fo.ml, 3.25, 0.01, 'FOR1, mean of its two sideways channels');
  // the distant sample (not a UUSS quake) has no file
  assert.equal(await src.getMagnitudes('us7000qd1y'), null);
  // no phase-data file: the event's magnitude, named, rough unless it is an ML
  const md = E.checkTarget(null, { mag: 2.7, magType: 'md' });
  assert.deepEqual([md.kind, md.value, md.type, md.rough], ['fallback', 2.7, 'md', true]);
  assert.equal(E.checkTarget(null, { mag: 3.1, magType: 'ml' }).rough, false);
  // a phase-data file without an ML (a blast with only Md) also falls back
  assert.equal(E.checkTarget({ network: [{ type: 'Md', value: 2.1, preferred: true }], amplitudes: [] }, { mag: 2.1, magType: 'md' }).kind, 'fallback');
  assert.equal(E.checkTarget(null, {}).kind, 'none');
  assert.equal(E.spread([1]), null);
  close(E.spread([1, 2, 3]), 1, 1e-12);
});

test("uussMagnitudes reads ComCat's QuakeML into the samples' uuss-magnitudes.json shape", () => {
  const xml = `<q><eventParameters><event publicID="e"><preferredMagnitudeID>m1</preferredMagnitudeID>
    <amplitude publicID="a1"><type>AML</type><genericAmplitude><value>2.02e-02</value></genericAmplitude>
      <unit>m</unit><waveformID networkCode="UU" stationCode="MTPU" channelCode="HHE" locationCode="01" /></amplitude>
    <stationMagnitude publicID="s1"><mag><value>3.1</value></mag><type>ML</type><amplitudeID>a1</amplitudeID>
      <waveformID networkCode="UU" stationCode="MTPU" channelCode="HHE" locationCode="01" /></stationMagnitude>
    <magnitude publicID="m1"><mag><value>3.3</value></mag><type>Ml</type><stationCount>30</stationCount>
      <methodID>smi:uu.anss.org/magnitude/RichterMl2</methodID>
      <stationMagnitudeContribution><stationMagnitudeID>s1</stationMagnitudeID><residual>-0.2</residual><weight>1</weight></stationMagnitudeContribution>
    </magnitude>
  </event></eventParameters></q>`;
  const u = M.uussMagnitudes(xml);
  assert.deepEqual(u.network, [{ type: 'Ml', value: 3.3, method: 'RichterMl2', stationCount: 30, preferred: true }]);
  assert.deepEqual(u.amplitudes, [{ net: 'UU', sta: 'MTPU', loc: '01', cha: 'HHE', amlMeters: 0.0202, swingMm: 10.1, stationML: 3.1, weight: 1 }]);
  assert.deepEqual(u.durations, []);
  // the saved sample file has the same shape
  const saved = JSON.parse(fs.readFileSync(new URL('qe-junction/uuss-magnitudes.json', base), 'utf8'));
  assert.deepEqual(Object.keys(saved.amplitudes[0]).sort(), Object.keys(u.amplitudes[0]).sort());
});

test('the Kanosh pair (the opener): 13.5 times on the east-west sensor, as the science page shows', () => {
  const dir = new URL('qe-kanosh-pair/', base);
  const json = JSON.parse(fs.readFileSync(new URL('pair.json', dir), 'utf8'));
  const buf = fs.readFileSync(new URL('waveforms.mseed', dir));
  const pair = E.preparePair({ json, mseed: buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length) });
  assert.equal(pair.station.sta, 'MMU');
  const [big, small] = pair.events;
  assert.ok(big.mag > small.mag);
  assert.deepEqual(pair.channels.map((c) => c.at(-1)).sort(), ['E', 'N']);
  const ratio = (cha) => E.pairRatio({ ...big, ampMm: big.records[cha].ampMm }, { ...small, ampMm: small.records[cha].ampMm });
  const e = ratio(pair.channels.find((c) => c.endsWith('E')));
  close(big.records[pair.channels.find((c) => c.endsWith('E'))].ampMm, 2.24, 0.01, 'big HHE, mm (Figure 1)');
  close(e.measured, 13.5, 0.1, 'HHE ratio');
  close(e.predicted, 10 ** 1.11, 0.01, 'predicted from 3.63 - 2.52');
  close(ratio(pair.channels.find((c) => c.endsWith('N'))).measured, 10.9, 0.1, 'HHN ratio');
  // UUSS's own MMU values come with the pair
  assert.ok(big.uuss.mmu.some((a) => a.cha.endsWith('E') && Math.abs(a.swingMm - 2.243) < 0.01));
});
