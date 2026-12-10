// Bundle two nearby quakes recorded at one station, for the opener of Quake Explorer's
// investigation E ("How big was it?", D41): same place, same path, same station, so the only
// difference between the two records is the size of the quake. Writes
// docs/app/data/samples/<dir>/ (waveforms.mseed, pair.json, ABOUT.txt) and lists it under
// "pairs" in docs/app/data/samples/index.json.
//
//   node tools/quake-explorer/make-pair.mjs
//        [--ids uu80137106,uu80137126] [--sta MMU] [--net UU] [--dir qe-kanosh-pair]
//        [--pre 10] [--post 90]
//
// Defaults: the Kanosh pair of April 19, 2026 (ML 3.63 and 2.52, ten minutes and about 2 km
// apart) at UU.MMU, as on the science page's Figure 1 (tools/figures/magnitude-figures.mjs, G1).
// waveforms.mseed holds the station's three components for each quake, from --pre s before to
// --post s after each origin: the two dataselect answers one after the other, so read it with
// one window per quake (parseMiniseed's fromMs/toMs). pair.json holds the station's metadata,
// both events (bigger first) and UUSS's own numbers from each event's phase-data QuakeML in USGS
// ComCat: the network ML and the station's Wood-Anderson swings with their station ML and
// weight. Data only from EarthScope and USGS ComCat (never Raspberry Shake servers).
import fs from 'node:fs';
import path from 'node:path';
import { app, root, parseArgs, networkRequests } from './node-setup.mjs';

const { EarthScopeUSGSSource } = await app('data/earthscope-usgs.js');
const { chooseChannels, channelInfo, dataselectPostBody } = await app('lib/fdsn.js');
const { distanceKm } = await app('lib/geo.js');
const { parseMiniseed } = await app('data/mseed.js');
const { isFlat, isClipped } = await app('lib/signal.js');
const { toVelocity } = await app('lib/units.js');
const M = await app('lib/magnitude.js');
const { ATTRIBUTION } = await app('config.js');

const args = parseArgs();
const ids = String(args.ids || 'uu80137106,uu80137126').split(',').filter(Boolean);
const NET = String(args.net || 'UU');
const STA = String(args.sta || 'MMU');
const dirName = String(args.dir || 'qe-kanosh-pair');
const pre = Number(args.pre ?? 10);
const post = Number(args.post ?? 90);
const EVENT = 'https://earthquake.usgs.gov/fdsnws/event/1/query';
const today = new Date().toISOString().slice(0, 10);
const command = `node tools/quake-explorer/make-pair.mjs${process.argv.length > 2 ? ' ' + process.argv.slice(2).join(' ') : ''}`;
const toBuffer = (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
if (ids.length !== 2) { console.error('give exactly two event ids (--ids a,b)'); process.exit(1); }

const src = new EarthScopeUSGSSource({ network: NET });

/** UUSS's network ML and this station's Wood-Anderson amplitudes, from the phase-data QuakeML. */
async function uussNumbers(id) {
  const detail = await (await fetch(`${EVENT}?eventid=${id}&format=geojson`)).json();
  const products = detail.properties.products?.['phase-data'] || [];
  const pd = products.find((p) => p.source === 'uu') || products[0];
  const url = pd?.contents?.['quakeml.xml']?.url;
  if (!url) throw new Error(`${id}: no phase-data product in ComCat`);
  const xml = await (await fetch(url)).text();
  const mags = M.parseQuakeMLMagnitudes(xml);
  const mls = mags.network.filter((m) => /^ml$/i.test(m.type));
  const ml = mls.find((m) => m.preferred) || mls[0];
  if (!ml) throw new Error(`${id}: no ML in the phase-data QuakeML`);
  const byAmp = new Map(mags.station.map((s) => [s.amplitudeId, s]));
  const amps = M.parseQuakeMLAmplitudes(xml).filter((a) => a.type === 'AML' && a.net === NET && a.sta === STA);
  return {
    ML: ml.value,
    stationCount: ml.stationCount,
    amps: amps.map((a) => ({ cha: a.cha, loc: a.loc, swingMm: +M.uussSwingMm(a.value).toPrecision(5),
      stationML: byAmp.get(a.id)?.value ?? null, weight: byAmp.get(a.id)?.weight ?? null })),
    quakeml: url,
    productUpdated: pd.updateTime ? new Date(pd.updateTime).toISOString() : null,
  };
}

// Events, the station at each quake's time (same channels and metadata expected), waveforms.
const rows = [];
let station = null;
let choice = null;
for (const id of ids) {
  const ev = await src.getEvent(id);
  const near = await src.getStations({ lat: ev.lat, lon: ev.lon, maxKm: 300, atMs: ev.timeMs });
  const s = near.find((x) => x.net === NET && x.sta === STA);
  if (!s) throw new Error(`${NET}.${STA} not within 300 km of ${id} at its time`);
  const ch = chooseChannels(s);
  if (!ch || ch.channels.length < 3) throw new Error(`${STA}: no three-component sensor (${ch?.channels.join(', ')})`);
  if (station) {
    const same = JSON.stringify(channelInfo(s, ch)) === JSON.stringify(channelInfo(station, choice));
    if (!same) throw new Error(`${STA}'s channels or metadata differ between the two quakes`);
  } else { station = s; choice = ch; }
  const startMs = ev.timeMs - pre * 1000;
  const endMs = ev.timeMs + post * 1000;
  const reqs = ch.channels.map((cha) => ({ net: NET, sta: STA, loc: ch.loc, cha }));
  const res = await fetch('https://service.earthscope.org/fdsnws/dataselect/1/query', {
    method: 'POST', body: dataselectPostBody(reqs, startMs, endMs), headers: { 'Content-Type': 'text/plain' } });
  if (!res.ok || res.status === 204) throw new Error(`dataselect ${res.status} for ${id}`);
  const bytes = Buffer.from(await res.arrayBuffer());
  const traces = parseMiniseed(toBuffer(bytes), { fromMs: startMs, toMs: endMs });
  for (const cha of ch.channels) {
    const t = traces.find((x) => x.cha === cha && x.loc === ch.loc);
    if (!t) throw new Error(`${id}: no data for ${STA}.${cha}`);
    if (isFlat(t.data, 50)) throw new Error(`${id}: ${STA}.${cha} is flat`);
  }
  rows.push({ ev, bytes, traces, startMs, endMs, uuss: await uussNumbers(id) });
}
rows.sort((a, b) => b.uuss.ML - a.uuss.ML); // bigger first

const info = channelInfo(station, choice).map((c) => {
  const ts = rows.map((r) => r.traces.find((t) => t.cha === c.cha && t.loc === c.loc));
  return { ...c, sampleRate: ts[0].sampleRate, clipped: ts.some((t) => isClipped(t.data, t.cha)) };
});
const pair = {
  station: { net: NET, sta: STA, loc: choice.loc, lat: station.lat, lon: station.lon, elevM: station.elevM, channels: info },
  events: rows.map(({ ev, uuss }) => ({
    id: ev.id, timeMs: ev.timeMs, lat: ev.lat, lon: ev.lon, depthKm: ev.depthKm, mag: ev.mag,
    magType: ev.magType, place: ev.place, url: ev.url,
    distKm: +distanceKm(ev.lat, ev.lon, station.lat, station.lon).toFixed(2),
    uuss: {
      ML: uuss.ML, stationCount: uuss.stationCount,
      mmu: uuss.amps.map(({ cha, swingMm, stationML, weight }) => ({ cha, swingMm, stationML, weight })),
      quakeml: uuss.quakeml, productUpdated: uuss.productUpdated,
    },
  })),
  window: { preSec: pre, postSec: post },
  source: `Waveforms and station metadata: ${ATTRIBUTION.waveforms.replace(/^Waveforms: /, '')} ` +
    'Events: USGS ComCat. uuss: UUSS\'s network ML and this station\'s Wood-Anderson amplitudes ' +
    '(swingMm: half of UUSS\'s AML, the full peak-to-peak swing, in mm; weight 0: not averaged) from ' +
    'each event\'s phase-data QuakeML in ComCat (University of Utah Seismograph Stations).',
  made: today,
  command,
};

const dir = path.join(root, 'docs/app/data/samples', dirName);
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'waveforms.mseed'), Buffer.concat(rows.map((r) => r.bytes)));
fs.writeFileSync(path.join(dir, 'pair.json'), JSON.stringify(pair, null, 1) + '\n');

const [big, small] = pair.events;
const apartMin = Math.abs(small.timeMs - big.timeMs) / 60000;
const apartKm = distanceKm(big.lat, big.lon, small.lat, small.lon);
const iso = (ms) => new Date(ms).toISOString();
fs.writeFileSync(path.join(dir, 'ABOUT.txt'), `Quake Explorer offline pair: two quakes near ${big.place.replace(/^.* of /, '')}, one station (${NET}.${STA})

- Events: ${big.id}, ML ${big.uuss.ML}, ${iso(big.timeMs)} (UTC), ${big.place}, ${big.url}
          ${small.id}, ML ${small.uuss.ML}, ${iso(small.timeMs)} (UTC), ${small.place}, ${small.url}
  (${apartMin.toFixed(0)} minutes and ${apartKm.toFixed(1)} km apart)
- Station: ${NET}.${STA}, location ${choice.loc || '--'}, ${choice.channels.join(', ')}; ${big.distKm.toFixed(1)} km and ${small.distKm.toFixed(1)} km from the two quakes
- Window: ${pre} s before to ${post} s after each origin time; waveforms.mseed holds the two
  windows one after the other (read it with one time window per quake)
- pair.json: the station's metadata, both events (bigger first) and UUSS's own numbers from each
  event's phase-data QuakeML in USGS ComCat: the network ML and ${STA}'s Wood-Anderson swings (half
  of UUSS's AML, in mm) with their station ML and weight
- For Quake Explorer's investigation E ("How big was it?"); the science page's Figure 1 shows the
  same pair
- Made with \`${command}\` on ${today}

${ATTRIBUTION.waveforms}
${ATTRIBUTION.events}
`);

const indexFile = path.join(root, 'docs/app/data/samples/index.json');
const index = JSON.parse(fs.readFileSync(indexFile, 'utf8'));
index.pairs ||= [];
if (!index.pairs.includes(dirName)) index.pairs.push(dirName);
fs.writeFileSync(indexFile, JSON.stringify(index, null, 1) + '\n');

// Check: our Wood-Anderson swings, 10-75 s after each origin (as Figure 1), and their ratio.
const swings = rows.map((r) => Object.fromEntries(info.map((c) => {
  const t = r.traces.find((x) => x.cha === c.cha && x.loc === c.loc);
  const v = toVelocity(t.data, c);
  const wa = M.woodAnderson(v.data, t.sampleRate);
  const at = (sec) => Math.round((sec + pre) * t.sampleRate);
  return [c.cha, M.halfPeakToPeak(wa, at(10), at(75)).amp];
})));
console.log(`${NET}.${STA} (${choice.loc}) ${choice.channels.join(', ')}`);
for (const [k, e] of pair.events.entries()) {
  console.log(`  ${e.id} ML ${e.uuss.ML} (${e.uuss.stationCount} stations), ${e.distKm} km; UUSS at ${STA}: ` +
    e.uuss.mmu.map((a) => `${a.cha} ${a.swingMm} mm ML ${a.stationML} w ${a.weight}`).join('; '));
  console.log(`    ours 10-75 s: ${Object.entries(swings[k]).map(([c, a]) => `${c} ${a.toPrecision(3)} mm`).join(', ')}`);
}
console.log(`  apart ${apartMin.toFixed(1)} min, ${apartKm.toFixed(2)} km; ratio big/small: ` +
  info.map((c) => `${c.cha} ${(swings[0][c.cha] / swings[1][c.cha]).toFixed(2)}`).join(', ') +
  `; 10^(${big.uuss.ML} - ${small.uuss.ML}) = ${(10 ** (big.uuss.ML - small.uuss.ML)).toFixed(1)}`);
const size = fs.readdirSync(dir).reduce((n, f) => n + fs.statSync(path.join(dir, f)).size, 0);
console.log(`wrote ${dir} (${size} bytes; waveforms ${fs.statSync(path.join(dir, 'waveforms.mseed')).size}; requests: ${networkRequests()})`);
