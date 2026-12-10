// Add both horizontal channels to a Quake Explorer offline sample whose record-section
// stations were bundled with the vertical only. Investigation E ("How big was it?", D41) reads
// Richter's recipe on the two horizontal sensors, so it needs them wherever a station has them.
//
//   node tools/quake-explorer/add-horizontals.mjs qe-junction
//   node tools/quake-explorer/add-horizontals.mjs qe-magna --bands HH --maxKm 300
//
// --bands HH,BH   only stations whose vertical is in these bands (a quake of magnitude 4.5 or
//                 more uses broadband sensors only, so Magna needs no EH horizontals)
// --maxKm 300     only stations this close to the quake (investigation E stops at 300 km)
//
// For every station in stations.json without horizontals:
// - asks EarthScope for the station's channels at the quake's time (the app's
//   EarthScopeUSGSSource.getStations, HH?,EH?,BH?) and picks the horizontals with
//   chooseChannels at the SAME location code and band as the vertical already in the sample;
// - fetches them for exactly the sample's window (sample.json, event.json);
// - keeps a station's horizontals only if both came back with real data (not flat, as
//   make-sample.mjs checks) and mostly present; short-period stations with only a vertical
//   sensor stay vertical-only.
// The new miniSEED records are APPENDED to waveforms.mseed, so the existing records stay
// byte-identical (investigations A-C and their tests read the verticals). stations.json gets
// the new channels' metadata (vertical first, same shape as make-sample.mjs writes); ABOUT.txt
// and sample.json say what was added. Stations that already have horizontals are skipped, so a
// second run adds nothing.
import fs from 'node:fs';
import path from 'node:path';
import { app, root, parseArgs, networkRequests } from './node-setup.mjs';

const { EarthScopeUSGSSource } = await app('data/earthscope-usgs.js');
const { chooseChannels, channelInfo, dataselectPostBody } = await app('lib/fdsn.js');
const { parseMiniseed } = await app('data/mseed.js');
const { isFlat, isClipped } = await app('lib/signal.js');

const args = parseArgs();
const dirName = args._[0];
if (!dirName) { console.error('usage: node tools/quake-explorer/add-horizontals.mjs <sample dir name>'); process.exit(1); }
const dir = path.join(root, 'docs/app/data/samples', dirName);
const file = (f) => path.join(dir, f);
const readJson = (f) => JSON.parse(fs.readFileSync(file(f), 'utf8'));
const bands = typeof args.bands === 'string' ? args.bands.split(',').map((b) => b.trim().toUpperCase()) : null;
const onlyKm = args.maxKm ? Number(args.maxKm) : null;
const command = `node tools/quake-explorer/add-horizontals.mjs ${dirName}` +
  `${bands ? ` --bands ${bands.join(',')}` : ''}${onlyKm ? ` --maxKm ${onlyKm}` : ''}`;
const today = new Date().toISOString().slice(0, 10);

const sample = readJson('sample.json');
const event = readJson('event.json');
const stations = readJson('stations.json');
const t0 = event.timeMs;
const startMs = t0 - sample.window.preSec * 1000;
const endMs = t0 + sample.window.postSec * 1000;
const isHorizontal = (cha) => !cha.endsWith('Z');
const toBuffer = (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.length);

const need = stations.filter((st) => !st.channels.some((c) => isHorizontal(c.cha)) &&
  (!bands || bands.includes(st.channels[0].cha.slice(0, 2))) && (!onlyKm || st.distKm <= onlyKm));
console.log(`${dirName}: ${event.id} M${event.mag} ${event.place}; ${stations.length} stations, ${need.length} without horizontals`);
if (!need.length) { console.log('nothing to add'); process.exit(0); }

// The station list around the quake at its time, far enough to reach every sample station.
const src = new EarthScopeUSGSSource();
const maxKm = Math.max(200, sample.sectionKm || 0, ...stations.map((s) => Math.ceil(s.distKm) + 1));
const all = await src.getStations({ lat: event.lat, lon: event.lon, maxKm, atMs: t0 });

const vertOnly = []; // [sta, why]
const cands = [];    // {st, s, ch}: horizontals to try
for (const st of need) {
  const v = st.channels[0];
  const s = all.find((x) => x.net === st.net && x.sta === st.sta);
  if (!s) { vertOnly.push([st.sta, 'not in the station list at the quake time']); continue; }
  const band = v.cha.slice(0, 2);
  const same = s.channels.filter((c) => c.loc === v.loc && c.cha.startsWith(band));
  const ch = chooseChannels({ ...s, channels: same });
  if (!ch || ch.channels[0] !== v.cha || ch.channels.length < 3) {
    const has = same.map((c) => c.cha).join(', ') || 'none';
    vertOnly.push([st.sta, `no horizontal sensors (${band}, location ${v.loc || '--'}: ${has})`]);
    continue;
  }
  cands.push({ st, s, ch });
}

async function fetchMseed(reqs) {
  if (!reqs.length) return { bytes: Buffer.alloc(0), traces: [] };
  const res = await fetch('https://service.earthscope.org/fdsnws/dataselect/1/query', {
    method: 'POST', body: dataselectPostBody(reqs, startMs, endMs), headers: { 'Content-Type': 'text/plain' } });
  if (res.status === 204) return { bytes: Buffer.alloc(0), traces: [] };
  if (!res.ok) throw new Error(`dataselect ${res.status}`);
  const b = Buffer.from(await res.arrayBuffer());
  return { bytes: b, traces: parseMiniseed(toBuffer(b), { fromMs: startMs, toMs: endMs }) };
}
const reqsFor = (list) => list.flatMap(({ st, ch }) =>
  ch.channels.slice(1).map((cha) => ({ net: st.net, sta: st.sta, loc: ch.loc, cha })));

let { bytes, traces } = await fetchMseed(reqsFor(cands));
const traceOf = (sta, cha) => traces.find((t) => t.sta === sta && t.cha === cha);
const present = (t) => t.data.filter((x) => !Number.isNaN(x)).length / t.data.length;
const keep = [];
for (const c of cands) {
  const why = c.ch.channels.slice(1).map((cha) => {
    const t = traceOf(c.st.sta, cha);
    if (!t) return `${cha}: no data`;
    if (isFlat(t.data, 50)) return `${cha}: flat`;
    if (present(t) < 0.9) return `${cha}: ${(100 * (1 - present(t))).toFixed(0)}% missing`;
    return null;
  }).filter(Boolean);
  if (why.length) vertOnly.push([c.st.sta, `horizontals not usable (${why.join('; ')})`]);
  else keep.push(c);
}
if (keep.length < cands.length) {
  // Fetch again without the dropped stations, so the file holds only what stations.json lists.
  ({ bytes, traces } = await fetchMseed(reqsFor(keep)));
}
if (!keep.length) { console.log('no usable horizontals; nothing written'); report(); process.exit(0); }

// Never add a channel twice.
const oldBytes = fs.readFileSync(file('waveforms.mseed'));
const old = parseMiniseed(toBuffer(oldBytes), { fromMs: startMs, toMs: endMs });
const dup = traces.filter((t) => old.some((o) => o.sta === t.sta && o.cha === t.cha && o.loc === t.loc));
if (dup.length) throw new Error(`waveforms.mseed already holds ${dup.map((t) => `${t.sta}.${t.cha}`).join(', ')}`);
const added = traces.length;
if (added !== keep.length * 2) throw new Error(`expected ${keep.length * 2} new channels, got ${added}`);

// stations.json: the new channels after the vertical, in make-sample.mjs's shape.
for (const { st, s, ch } of keep) {
  const info = channelInfo(s, ch).slice(1).map((c) => {
    const t = traceOf(st.sta, c.cha);
    return { ...c, sampleRate: t?.sampleRate ?? c.sampleRate, clipped: t ? isClipped(t.data, t.cha) : undefined };
  });
  st.channels = [st.channels[0], ...info];
}
fs.appendFileSync(file('waveforms.mseed'), bytes);
fs.writeFileSync(file('stations.json'), JSON.stringify(stations, null, 1) + '\n');

// ABOUT.txt: the Stations line, and one line on what this script added.
const wrap = (s, width = 100) => {
  const out = [];
  let cur = '';
  for (const w of s.split(' ')) {
    if (cur && (cur + ' ' + w).length > width) { out.push(cur); cur = '  ' + w; } else cur = cur ? `${cur} ${w}` : w;
  }
  return [...out, cur].join('\n');
};
const keptNames = keep.map((c) => c.st.sta);
const stillZ = stations.filter((st) => !st.channels.some((c) => isHorizontal(c.cha))).map((st) => st.sta);
let about = fs.readFileSync(file('ABOUT.txt'), 'utf8');
about = about.replace(/^- Stations: .*$/m,
  `- Stations: ${stations.map((st) => `${st.sta}${st.channels.length === 3 ? ' (3 comp.)' : ''}`).join(', ')}`);
const note = wrap(`- Horizontal channels for investigation E (magnitude) added at ${keptNames.join(', ')} ` +
  `with \`${command}\` on ${today}, for the same window, appended to waveforms.mseed` +
  (stillZ.length ? `; vertical only (no usable horizontal sensors): ${stillZ.join(', ')}` : ''));
const lines = about.split('\n');
const at = lines.findIndex((l) => l.startsWith('- Made with'));
lines.splice(at >= 0 ? at + 1 : lines.findIndex((l) => l === '', 2), 0, note);
fs.writeFileSync(file('ABOUT.txt'), lines.join('\n'));

// sample.json: keep every field, add a note.
sample.added = [...(sample.added || []), {
  made: today, command,
  what: `horizontal channels (N, E) at ${keptNames.join(', ')}, appended to waveforms.mseed`,
}];
fs.writeFileSync(file('sample.json'), JSON.stringify(sample, null, 1) + '\n');

report();
console.log(`waveforms.mseed: ${oldBytes.length} -> ${oldBytes.length + bytes.length} bytes ` +
  `(+${bytes.length}, ${added} channels); requests: ${networkRequests()}`);

function report() {
  for (const { st, ch } of keep) console.log(`  ${st.sta.padEnd(5)} + ${ch.channels.slice(1).join(', ')} (location ${ch.loc || '--'})`);
  for (const [sta, why] of vertOnly) console.log(`  ${sta.padEnd(5)} vertical only: ${why}`);
}
