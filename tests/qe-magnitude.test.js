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
  // The guide's numbers: the nearest broadband station (NOQ, 12 km) clipped; the nearest usable one is
  // 69 km away (SPU); 14 stations with both sideways sensors, middle value 5.70 (UUSS's ML: 5.61).
  assert.equal(r.stations.find((st) => st.sta === 'NOQ').gate, 'clipped');
  const s = E.summarize(r.stations);
  assert.equal(r.verticalFallback, false);
  assert.equal(s.n, 14);
  assert.equal(s.used[0].sta, 'SPU');
  close(s.median, 5.70, 0.01, 'Magna middle value');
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
  // north-south: 12.8 with small reversals skipped (10.9 when every reversal counts)
  close(ratio(pair.channels.find((c) => c.endsWith('N'))).measured, 12.8, 0.1, 'HHN ratio');
  close(big.records[pair.channels.find((c) => c.endsWith('N'))].ampMm, 1.90, 0.01, 'big HHN, mm (UUSS 1.92)');
  // UUSS's own MMU values come with the pair
  assert.ok(big.uuss.mmu.some((a) => a.cha.endsWith('E') && Math.abs(a.swingMm - 2.243) < 0.01));
});

test('latestLoader: a quake replaced while it downloads is dropped, never stored as the new one', async () => {
  const deferred = () => { let resolve; let reject; const promise = new Promise((a, b) => { resolve = a; reject = b; }); return { promise, resolve, reject }; };
  const jobs = {};
  let calls = 0;
  let current = 'X';
  const get = E.latestLoader((id) => { calls++; jobs[id] = deferred(); return jobs[id].promise; }, () => current);
  // The student opens E on X, then loads Y while X still downloads.
  const x = get('X');
  current = 'Y';
  const y = get('Y');
  jobs.X.resolve({ quake: 'X' });
  jobs.Y.resolve({ quake: 'Y' });
  assert.equal(await x, null, "X's stations are dropped");
  assert.deepEqual(await y, { quake: 'Y' });
  // Two requests for the same quake (tabs switched while it loads) share one download.
  current = 'Z';
  const z1 = get('Z');
  const z2 = get('Z');
  jobs.Z.resolve({ quake: 'Z' });
  assert.deepEqual([await z1, await z2], [{ quake: 'Z' }, { quake: 'Z' }]);
  assert.equal(calls, 3);
  // An error for the quake still loaded is reported; one for a replaced quake is not.
  current = 'W';
  const w = get('W');
  jobs.W.reject(new Error('network'));
  await assert.rejects(w, /network/);
  const w2 = get('W');
  current = 'V';
  jobs.W.reject(new Error('late'));
  assert.equal(await w2, null);
});

test('live source: one phase-data download serves picks and magnitudes; a failure is not cached; only UUSS counts', async (t) => {
  const { EarthScopeUSGSSource } = await import('../docs/app/js/data/earthscope-usgs.js');
  const quakeml = `<q><eventParameters><event publicID="e"><preferredMagnitudeID>m1</preferredMagnitudeID>
    <pick publicID="p1"><time><value>2026-10-31T04:44:20.65Z</value></time>
      <waveformID networkCode="UU" stationCode="MTPU" channelCode="HHZ" locationCode="01" /><phaseHint>P</phaseHint></pick>
    <magnitude publicID="m1"><mag><value>3.3</value></mag><type>Ml</type><stationCount>30</stationCount></magnitude>
  </event></eventParameters></q>`;
  const detail = (source) => ({ type: 'Feature', id: 'uu1', properties: { mag: 3.3, magType: 'ml', time: 0, place: 'x',
    types: ',phase-data,', products: { 'phase-data': [{ source, contents: { 'quakeml.xml': { url: `https://example.test/${source}.xml` } } }] } },
  geometry: { coordinates: [-112, 38, 4] } });
  const seen = [];
  let failNext = false;
  const realFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = realFetch; });
  globalThis.fetch = async (url) => {
    const u = String(url);
    seen.push(u);
    if (u.includes('eventid=')) return new Response(JSON.stringify(detail(u.includes('eventid=us') ? 'us' : 'uu')));
    if (failNext) { failNext = false; return new Response('busy', { status: 503, statusText: 'Busy' }); }
    return new Response(quakeml);
  };
  const xmlCalls = () => seen.filter((u) => u.endsWith('.xml')).length;
  const src = new EarthScopeUSGSSource();
  const picks = await src.getAnalystPicks('uu1');
  const mags = await src.getMagnitudes('uu1');
  assert.equal(picks.length, 1);
  assert.equal(mags.network[0].value, 3.3);
  assert.equal(xmlCalls(), 1, 'one phase-data download for both');
  // A failed download is dropped from the cache, so the next call tries again.
  failNext = true;
  await assert.rejects(src.getAnalystPicks('uu2'), /503/);
  assert.equal((await src.getMagnitudes('uu2')).network[0].type, 'Ml');
  assert.equal(xmlCalls(), 3);
  // Another network's phase data gives picks, but no "University of Utah" magnitudes.
  assert.equal((await src.getAnalystPicks('us3')).length, 1);
  assert.equal(await src.getMagnitudes('us3'), null);
});
