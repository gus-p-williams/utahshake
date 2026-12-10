// Checks on Quake Explorer's offline samples (index.json "explorer" list), and
// the Phase 0 answer-key numbers, recomputed from the bundled real data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// The seisplotjs bundle registers a web component when loaded; stub it for node.
globalThis.HTMLElement ??= class {};
globalThis.customElements ??= { define() {}, get() {} };

const { parseMiniseed } = await import('../docs/app/js/data/mseed.js');
const { filteredData } = await import('../docs/app/js/data/filters.js');
const { picksByStation, chooseChannels, channelInfo } = await import('../docs/app/js/lib/fdsn.js');
const { speedFromArrivals, twoLineFit, BEND_F_RATIO } = await import('../docs/app/js/lib/linefit.js');
const { crustFromIntercept } = await import('../docs/app/js/lib/traveltime.js');
const { rotateHorizontals, verticalUp, pWaveBackAzimuth, angleDiff } = await import('../docs/app/js/lib/motion.js');
const { amplitudeSpectrum } = await import('../docs/app/js/lib/spectral.js');
const { velocitySensitivity } = await import('../docs/app/js/lib/units.js');
const { peakAbs } = await import('../docs/app/js/lib/signal.js');

const dir = new URL('../docs/app/data/samples/', import.meta.url);
const index = JSON.parse(fs.readFileSync(new URL('index.json', dir), 'utf8'));
const read = (d, f) => fs.readFileSync(new URL(`${d}/${f}`, dir));
const json = (d, f) => JSON.parse(read(d, f));

function load(d) {
  const sample = json(d, 'sample.json');
  const event = json(d, 'event.json');
  const stations = json(d, 'stations.json');
  const buf = read(d, 'waveforms.mseed');
  const from = event.timeMs - sample.window.preSec * 1000;
  const to = event.timeMs + sample.window.postSec * 1000;
  const traces = parseMiniseed(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length), { fromMs: from, toMs: to });
  return { sample, event, stations, traces, from, to,
    picks: json(d, 'picks.json'), computer: json(d, 'computer-picks.json') };
}

test('Quake Locator and Quake Explorer samples are listed separately', () => {
  assert.ok(index.samples.includes('uu80162166'));
  assert.ok(Array.isArray(index.explorer) && index.explorer.length >= 1);
  for (const d of index.explorer) assert.ok(!index.samples.includes(d));
});

for (const d of index.explorer) {
  test(`${d}: explorer sample is complete and every channel has data and metadata`, () => {
    const s = load(d);
    assert.equal(s.sample.kind, 'explorer');
    assert.equal(s.event.id, s.sample.event);
    const expected = s.stations.reduce((n, st) => n + st.channels.length, 0);
    assert.equal(s.traces.length, expected);
    for (const t of s.traces) {
      assert.equal(t.startMs, s.from);
      const good = t.data.filter((v) => !Number.isNaN(v)).length;
      assert.ok(good > 0.9 * t.data.length, `${t.sta}.${t.cha} mostly present`);
    }
    for (const st of s.stations) {
      for (const c of st.channels) {
        assert.ok(Number.isFinite(c.azimuth) && Number.isFinite(c.dip), `${st.sta}.${c.cha} direction`);
        assert.ok(c.units, `${st.sta}.${c.cha} units`);
      }
      assert.ok(velocitySensitivity(st.channels[0]), `${st.sta} converts to m/s`);
    }
    for (const p of s.computer) assert.ok(['P', 'S'].includes(p.phase) && p.snr > 0);
  });
}

/** Arrival times (s after origin) against distance: analyst first, then computer picks. */
function arrivals(s, phase, { computer = true, minSnr = 0 } = {}) {
  const by = picksByStation(s.picks);
  const out = [];
  for (const st of s.stations) {
    const a = by[`${st.net}.${st.sta}`]?.[phase];
    const c = s.computer.find((p) => p.sta === st.sta && p.phase === phase && p.snr >= minSnr);
    const t = a ?? (computer ? c?.timeMs : undefined);
    if (t !== undefined) out.push({ distKm: st.distKm, tSec: (t - s.event.timeMs) / 1000, sta: st.sta });
  }
  return out;
}

test('qe-junction: P speed near the quake is about 6.1 km/s (answer key A)', () => {
  const s = load('qe-junction');
  const pg = speedFromArrivals(arrivals(s, 'P', { computer: false }).filter((p) => p.distKm <= 100));
  assert.ok(pg.speedKms > 5.9 && pg.speedKms < 6.4, `Pg ${pg.speedKms}`);
  const sg = speedFromArrivals(arrivals(s, 'S').filter((p) => p.distKm <= 240));
  assert.ok(sg.speedKms > 3.2 && sg.speedKms < 3.9, `Sg ${sg.speedKms}`);
});

test('qe-magna: first arrivals bend from Pg to Pn; crust about 30–42 km (answer key A, Moho)', () => {
  const s = load('qe-magna');
  const f = twoLineFit(arrivals(s, 'P', { minSnr: 3 }), { minPerLine: 4 });
  assert.ok(f.fRatio > BEND_F_RATIO, `F ${f.fRatio}`);
  assert.ok(f.near.speedKms > 5.8 && f.near.speedKms < 6.4, `Pg ${f.near.speedKms}`);
  assert.ok(f.far.speedKms > 7.3 && f.far.speedKms < 8.3, `Pn ${f.far.speedKms}`);
  const crust = crustFromIntercept(f.far.interceptSec, f.near.speedKms, f.far.speedKms, s.event.depthKm);
  assert.ok(crust > 30 && crust < 42, `crust ${crust}`);
});

/** Back-azimuth from the first `win` s of P at one station (1–5 Hz, as the app will). */
function pDirection(s, sta, win = 0.5) {
  const st = s.stations.find((x) => x.sta === sta);
  const ch = chooseChannels(st);
  const info = channelInfo(st, ch);
  const tr = ch.channels.map((cha) => s.traces.find((t) => t.sta === sta && t.cha === cha));
  const [z, h1, h2] = tr.map((t) => filteredData(t, { lo: 1, hi: 5 }));
  const { n, e } = rotateHorizontals(h1, h2, info[1].azimuth, info[2].azimuth);
  const pMs = picksByStation(s.picks)[`${st.net}.${sta}`].P;
  const sr = tr[0].sampleRate;
  const i = Math.round(((pMs - tr[0].startMs) / 1000) * sr);
  const r = pWaveBackAzimuth(verticalUp(z, info[0].dip), n, e, i - Math.round(0.05 * sr), i + Math.round(win * sr));
  return { ...r, err: angleDiff(r.bazDeg, st.bazDeg) };
}

test('qe-kenilworth: P motion at TMU (Wasatch Academy stand-in) points to the quake (answer key C)', () => {
  const r = pDirection(load('qe-kenilworth'), 'TMU');
  assert.ok(Math.abs(r.err) < 15, `error ${r.err}°`);
  assert.ok(r.linearity > 0.8);
});

test('qe-junction: P motion at nearby broadband stations points to the quake', () => {
  const s = load('qe-junction');
  for (const sta of ['MTPU', 'TCRU', 'FOR1']) {
    const r = pDirection(s, sta);
    assert.ok(Math.abs(r.err) < 30, `${sta} error ${r.err}°`);
  }
});

test('qe-sand-point: at SGU, P arrives at the iasp91 time and surface waves peak in their window (answer key D)', async () => {
  const { decimate } = await import('../docs/app/js/lib/signal.js');
  const { aicPick } = await import('../docs/app/js/lib/picker.js');
  const { distanceDeg, bodyWaveTimes, surfaceWaveWindow } = await import('../docs/app/js/lib/teleseism.js');
  const table = JSON.parse(fs.readFileSync(new URL('../docs/app/data/traveltimes-iasp91.json', import.meta.url), 'utf8'));
  const s = load('qe-sand-point');
  const st = s.stations.find((x) => x.sta === 'SGU');
  const raw = s.traces.find((t) => t.sta === 'SGU' && t.cha.endsWith('Z'));
  const dec = decimate(raw.data, raw.sampleRate, 5); // 100 -> 20 samples/s
  const tr = { ...raw, data: dec.data, sampleRate: dec.sampleRate };
  const startSec = (tr.startMs - s.event.timeMs) / 1000;
  const deg = distanceDeg(s.event.lat, s.event.lon, st.lat, st.lon);
  const pred = bodyWaveTimes(table, deg, s.event.depthKm);
  const p = aicPick(filteredData(tr, { lo: 0.5, hi: 2 }), tr.sampleRate, startSec, pred.P - 60, pred.P + 30);
  assert.ok(Math.abs(p.tSec - pred.P) < 10, `P picked ${p.tSec.toFixed(1)} s, iasp91 ${pred.P.toFixed(1)} s`);
  const long = filteredData(tr, { lo: 0.03, hi: 0.1 });
  const i0 = Math.round((pred.S + 60 - startSec) * tr.sampleRate);
  let iMax = i0;
  const peak = peakAbs(long, i0);
  for (let i = i0; i < long.length; i++) if (Math.abs(long[i]) === peak) { iMax = i; break; }
  const tPeak = startSec + iMax / tr.sampleRate;
  const sw = surfaceWaveWindow(deg);
  assert.ok(tPeak > sw.startSec && tPeak < sw.endSec, `surface-wave peak ${tPeak.toFixed(0)} s, window ${sw.startSec.toFixed(0)}–${sw.endSec.toFixed(0)} s`);
});

test('Leamington blast vs quake of the same size at NLU: the blast has fewer high notes (answer key B)', () => {
  // NLU, where the app opens the pair. (Not SUU: its up-down sensor is faulty; see below.)
  const hf = (d) => {
    const s = load(d);
    const st = s.stations.find((x) => x.sta === 'NLU');
    const tr = s.traces.find((t) => t.sta === 'NLU' && t.cha === st.channels[0].cha);
    const y = filteredData(tr, { lo: 1, hi: 20 });
    // The whole quake, from just before P to 15 s after S (as the app's notesAt).
    const p = picksByStation(s.picks)['UU.NLU'];
    const sMs = p.S ?? p.P + (st.distKm / 3.45 - st.distKm / 6.1) * 1000;
    const idx = (ms) => Math.round(((ms - tr.startMs) / 1000) * tr.sampleRate);
    const sp = amplitudeSpectrum(y.subarray(idx(p.P - 500), idx(sMs + 15000)), tr.sampleRate);
    const band = (a, b) => {
      let sum = 0; let n = 0;
      sp.freqs.forEach((f, k) => { if (f >= a && f <= b) { sum += sp.amp[k]; n++; } });
      return sum / n;
    };
    const pAmp = peakAbs(y, idx(p.P), idx(p.P + 2000));
    const sAmp = peakAbs(y, idx(sMs), idx(sMs + 4000));
    return { hl: band(8, 20) / band(1, 5), ps: pAmp / sAmp };
  };
  const blast = hf('qe-leamington-blast');
  const quake = hf('qe-leamington-quake');
  assert.ok(blast.hl < quake.hl, `blast ${blast.hl.toFixed(3)} vs quake ${quake.hl.toFixed(3)}`);
  assert.ok(blast.ps > quake.ps, 'the blast has the stronger P (compared with S)');
  // the numbers in the card, on the page and in Figure 4
  assert.ok(Math.abs(blast.hl - 0.27) < 0.005 && Math.abs(quake.hl - 0.76) < 0.005, `high/low ${blast.hl} ${quake.hl}`);
  assert.ok(Math.abs(blast.ps - 0.55) < 0.005 && Math.abs(quake.ps - 0.22) < 0.005, `P/S ${blast.ps} ${quake.ps}`);
});

test('a faulty channel: in low notes SUU\'s up-down sensor records about a twentieth of its sideways ones (Reading a seismogram)', () => {
  // Junction quake, over the whole quake (P − 0.5 s to S + 15 s), counts ÷ sensitivity. A healthy
  // vertical records 0.3–1 times its sideways sensors at 1–5 Hz (S shakes mostly sideways); SUU's
  // records about a twentieth, though at 8–20 Hz all three of its sensors agree.
  const s = load('qe-junction');
  const level = (sta, comp, [a, b]) => {
    const st = s.stations.find((x) => x.sta === sta);
    const ch = st.channels.find((c) => c.cha.endsWith(comp));
    const tr = s.traces.find((t) => t.sta === sta && t.cha === ch.cha);
    const by = picksByStation(s.picks)[`UU.${sta}`] ?? {};
    const comp2 = (ph) => s.computer.find((x) => x.sta === sta && x.phase === ph)?.timeMs;
    const pMs = by.P ?? comp2('P');
    const sMs = by.S ?? comp2('S') ?? pMs + (st.distKm / 3.45 - st.distKm / 6.1) * 1000;
    const idx = (ms) => Math.round(((ms - tr.startMs) / 1000) * tr.sampleRate);
    const sp = amplitudeSpectrum(filteredData(tr, { lo: 1, hi: 20 }).subarray(idx(pMs - 500), idx(sMs + 15000)), tr.sampleRate);
    let sum = 0; let n = 0;
    sp.freqs.forEach((f, k) => { if (f >= a && f <= b) { sum += sp.amp[k]; n++; } });
    return sum / n / velocitySensitivity(ch).countsPerMps;
  };
  const zh = (sta, band) => level(sta, 'Z', band) / Math.sqrt((level(sta, 'N', band) ** 2 + level(sta, 'E', band) ** 2) / 2);
  const suuLow = zh('SUU', [1, 5]);
  assert.ok(suuLow > 1 / 30 && suuLow < 1 / 12, `SUU 1–5 Hz Z/H ${suuLow.toFixed(3)}`);
  assert.ok(zh('SUU', [8, 20]) > 0.7, 'SUU 8–20 Hz: the three sensors agree');
  for (const sta of ['SRU', 'TMU', 'MTPU', 'SZCU']) {
    const r = zh(sta, [1, 5]);
    assert.ok(r > 0.25 && r < 1.2, `${sta} 1–5 Hz Z/H ${r.toFixed(2)}`);
  }
});
