// Investigation E: "How big was it?" (local magnitude). A PROTOTYPE (decision D41): its tab
// carries the Prototype badge and it is listed under "In development: please test" on the All
// apps page until it graduates after a classroom trial.
//
// Part 1, two quakes, one station: two Kanosh quakes ten minutes apart (ML 3.63 and 2.52) at
// station MMU, drawn as Richter's Wood-Anderson seismograph would have drawn them. On the same
// scale the small one hardly shows; one magnitude step is a swing 10 times taller.
// Part 2, this quake, many stations: the app marks each station's biggest swing (students check a
// few and may move a mark), then students slide Richter's distance curve, its shape fixed, up or
// down through the stations on a log-log chart. Its height is the magnitude; where as many
// stations sit above it as below, it is at their middle value.
// Check: the University of Utah's local magnitude (ML) with its own station values, or, when
// ComCat has no station data for the quake, the event's own magnitude, named by type.
import { renderSteps } from './steps.js';
import {
  loadMagnitudeSection, moveMark, summarize, checkTarget, uussStationML, spread, preparePair,
  pairRatio, PAIR_WINDOW, REASONS, latestLoader,
} from './magnitude-data.js';
import { SwingRecordView, MagnitudeChart, fmtMm } from './magnitude-views.js';
import { swingWindow, VERTICAL_CORRECTION } from '../lib/magnitude.js';
import { esc } from '../ui/page.js';

const $ = (id) => document.getElementById(id);
const f2 = (x) => x.toFixed(2);
const sgn = (x) => `${x >= 0 ? '+' : '−'}${Math.abs(x).toFixed(2)}`;
/** The quake E suggests for many stations with both sideways sensors (the worked example). */
const MANY_STATIONS = { id: 'uu80162166', text: 'For many stations with both sideways sensors, try the 2026 Junction quake.' };
const PAIR_DIR = new URL('../../data/samples/qe-kanosh-pair/', import.meta.url);
const fmtClock = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Denver', hour: 'numeric', minute: '2-digit' });

/** "north–south (HHN)" for a channel code. */
function sensorName(cha) {
  const c = cha.at(-1);
  const name = c === 'N' ? 'north–south' : c === 'E' ? 'east–west' : c === 'Z' ? 'up-down'
    : c === '1' ? 'sideways 1' : 'sideways 2';
  return `${name} (${cha})`;
}

export function createE(ctx) {
  let data = null;           // loadMagnitudeSection result
  let loadedFor = null;
  let pair = null;           // preparePair result
  let pairSeen = false;
  let part = 'pair';
  let M = null;              // the student's curve
  let selected = null;       // station key
  let target = null;         // checkTarget result, after the Check
  let marksLearned = false;
  let recordChannels = [];   // the record view's rows, as indexes into the station's channels
  // One download per quake; a quake replaced while its download runs is dropped, never stored as the new one's.
  const loadFor = latestLoader((id) => loadMagnitudeSection(ctx.source, id), () => ctx.event?.id ?? null);

  const pairView = new SwingRecordView($('e-pair-canvas'));
  const recordView = new SwingRecordView($('e-record'), {
    onPick(row, tSec) {
      const st = stationByKey(selected);
      const k = recordChannels[row];
      if (!st || st.gate === 'updown' || k === undefined || !moveMark(st, k, tSec)) return;
      marksLearned = true;
      afterMarksChanged();
    },
  });
  const chart = new MagnitudeChart($('e-chart'), {
    onCurve(m, { first }) {
      M = m;
      renderReadout();
      if (first) renderTable();
      if (target) renderResult(); // after the Check, the comparison follows the curve
    },
    onSelect(key) { select(key); },
  });

  const steps = renderSteps($('e-steps'), {
    inv: 'E',
    question: 'How big was it?',
    predict: {
      prompt: 'Two quakes are the same distance from a station: one is magnitude 2.5, the other 3.5. ' +
        "How many times taller is the bigger one's biggest swing on Richter's seismograph?",
      options: [
        { value: '1.4', label: '1.4 times (3.5 ÷ 2.5)' },
        { value: '2', label: '2 times' },
        { value: '10', label: '10 times' },
        { value: '100', label: '100 times' },
      ],
    },
    explore: `<p><b>Part 1 · Two quakes, one station.</b> Two quakes near Kanosh, ten minutes
      apart, drawn as Richter's seismograph would have drawn them. Compare their biggest swings
      (purple), then press <b>Draw the small one 10 times taller</b>.</p>
      <p><b>Part 2 · This quake, many stations.</b> The app marked the biggest swing at each
      station. Check a few stations: click a bigger swing to move a mark. Then drag the red curve,
      Richter's distance table, up or down until it runs through the middle of the dots. Its
      height at 100 km gives the magnitude: M = 3 + log(swing).</p>`,
    why: `<p>Shaking fades with distance
      (<a href="../../theory/frequencies/#why-waves-get-weaker-with-distance" target="_blank" rel="noopener">Frequencies, fading and sound ↗</a>).
      Richter's curve says by how much, so every station can tell the size: log(swing) plus the
      table's number for its distance. A 1 mm swing at 100 km is magnitude 3.</p>
      <p>A swing runs from one big turn of the pen to the next: little wiggles smaller than a
      tenth of the biggest swing don't end it. That rule is our reading of how the University of
      Utah measures; they don't publish it.</p>
      <p>Magnitude counts powers of ten: one step up is a swing 10 times taller at the same
      distance, two steps 100 times.</p>
      <p>Stations never quite agree: the ground under them, the path and the direction all
      matter. SGU and TMU, the stand-ins for Gunnison Valley and Wasatch Academy, read high for
      most quakes, and no one knows why yet. A clipped record hides its real peak (the 2020
      Magna quake). So seismologists use many stations: the University of Utah corrects each
      station and averages; without corrections, the middle value is safer.</p>
      <p>The University of Utah also reports a duration magnitude and, for some quakes, a moment
      magnitude. They are separate estimates that usually agree within about 0.3; the catalog
      names one as preferred.</p>
      <p><a href="../../theory/magnitude/" target="_blank" rel="noopener">How big was it? Magnitude ↗</a></p>`,
    checkLabel: "Reveal the University of Utah's magnitude",
    onCheck: () => reveal().catch((err) => { steps.result.innerHTML = `<p class="hint">${esc(err.message)}.</p>`; }),
    tip: { text: MANY_STATIONS.text, onLoad: () => ctx.openEvent(MANY_STATIONS.id, 'E') },
  });

  // --- Part switch --------------------------------------------------------------------------
  function showPart(p) {
    part = p;
    $('e-part-pair').setAttribute('aria-pressed', String(p === 'pair'));
    $('e-part-many').setAttribute('aria-pressed', String(p === 'many'));
    $('e-pair').hidden = p !== 'pair';
    $('e-many').hidden = p !== 'many';
    if (p === 'pair') { pairSeen = true; loadPair().then(drawPair).catch(showPairError); } else drawMany();
  }
  $('e-part-pair').addEventListener('click', () => showPart('pair'));
  $('e-part-many').addEventListener('click', () => showPart('many'));

  // --- Part 1: the Kanosh pair ----------------------------------------------------------------
  async function loadPair() {
    if (pair) return pair;
    const [json, mseed] = await Promise.all([
      fetch(new URL('pair.json', PAIR_DIR)).then((r) => { if (!r.ok) throw new Error('The two Kanosh quakes are missing'); return r.json(); }),
      fetch(new URL('waveforms.mseed', PAIR_DIR)).then((r) => { if (!r.ok) throw new Error('The two Kanosh quakes are missing'); return r.arrayBuffer(); }),
    ]);
    pair = preparePair({ json, mseed });
    const sel = $('e-pair-cha');
    sel.innerHTML = pair.channels.map((c) => `<option value="${esc(c)}">${esc(sensorName(c))}</option>`).join('');
    // East–west first: its ratio is closest to what the magnitudes predict (the science page's Figure 1).
    const east = pair.channels.find((c) => /E$/.test(c));
    if (east) sel.value = east;
    return pair;
  }
  function showPairError(err) { $('e-pair-note').textContent = `${err.message}.`; }

  function drawPair() {
    if (!pair) return;
    const cha = $('e-pair-cha').value;
    const zoom = $('e-pair-zoom').getAttribute('aria-pressed') === 'true';
    const [big, small] = pair.events;
    const rb = big.records[cha];
    const rs = small.records[cha];
    if (!rb || !rs) return;
    const row = (e, r, gain) => ({
      label: `Magnitude ${e.mag.toFixed(2)} · ${fmtClock.format(e.timeMs)}`,
      data: r.wa, startSec: r.startSec, sampleRate: r.sampleRate,
      mark: { i: r.i, j: r.j, amp: r.ampMm }, gain,
    });
    pairView.setData({ rows: [row(big, rb, 1), row(small, rs, zoom ? 10 : 1)], tMin: PAIR_WINDOW.fromSec, tMax: PAIR_WINDOW.toSec });
    pairView.setHint(zoom ? null : { text: ['Same scale for both: where is the small quake?', 'Same scale for both'], bold: false });
    const r = pairRatio({ ...big, ampMm: rb.ampMm }, { ...small, ampMm: rs.ampMm });
    const km = Math.round(big.distKm);
    $('e-pair-note').innerHTML = `Station ${esc(pair.station.sta)}, ${km} km from both quakes
      (April 19, 2026), ${esc(sensorName(cha))}, ${PAIR_WINDOW.fromSec}–${PAIR_WINDOW.toSec} s after each quake.
      <b>Measured:</b> ${fmtMm(rb.ampMm)} mm ÷ ${fmtMm(rs.ampMm)} mm = <b>${r.measured.toFixed(1)} times</b> taller.
      <b>Predicted from the magnitudes:</b> ${f2(big.mag)} − ${f2(small.mag)} = ${f2(r.steps)} steps, and 10 to the power
      ${f2(r.steps)} is about <b>${Math.round(r.predicted)}</b>.`;
    renderReadout();
  }
  $('e-pair-cha').addEventListener('change', drawPair);
  $('e-pair-zoom').addEventListener('click', () => {
    const b = $('e-pair-zoom');
    b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
    b.textContent = b.getAttribute('aria-pressed') === 'true' ? 'Draw both on the same scale' : 'Draw the small one 10 times taller';
    drawPair();
  });

  // --- Part 2: this quake, many stations ------------------------------------------------------
  const stationByKey = (key) => data?.stations.find((s) => s.key === key);
  const used = () => (data ? summarize(data.stations) : { used: [], dropped: [], n: 0, median: null, mean: null });

  function select(key) {
    selected = key;
    ctx.selectStation(key);
    $('e-station').value = key;
    chart.setSelected(key);
    drawRecord();
    highlightRow();
  }

  function drawRecord() {
    const st = stationByKey(selected);
    if (!st) { recordChannels = []; recordView.setData({ rows: [], tMin: 0, tMax: 1 }); return; }
    const win = swingWindow(st.distKm);
    recordChannels = st.channels.map((c, k) => k).filter((k) => st.channels[k].wa);
    const rows = recordChannels.map((k) => st.channels[k]).map((c) => ({
      label: `${ctx.label(st.sta)} · ${sensorName(c.cha)} · ${Math.round(st.distKm)} km`,
      data: c.wa, startSec: c.startSec, sampleRate: c.sampleRate,
      mark: c.gate === 'ok' && st.gate !== 'updown' ? { i: c.i, j: c.j, amp: c.ampMm } : null, moved: c.moved,
      note: st.gate === 'updown' ? `left out: ${REASONS.updown}` : c.gate === 'ok' ? '' : REASONS[c.gate] || c.gate,
      window: [win.startSec, win.endSec],
    }));
    const end = Math.max(...st.channels.filter((c) => c.wa).map((c) => c.startSec + c.wa.length / c.sampleRate), 0);
    recordView.setData({ rows, tMin: Math.max(-8, win.startSec - 8), tMax: Math.min(end, win.endSec + 5) });
    recordView.setHint(rows.some((r) => r.mark)
      ? { text: ['Shaded: where the app looked for the biggest swing. Click a bigger swing to move the mark.',
        'Click a bigger swing to move the mark', 'Click a swing to move the mark'], bold: !marksLearned }
      : null);
  }

  $('e-station').addEventListener('change', () => select($('e-station').value));
  $('e-reset').addEventListener('click', () => {
    if (!data) return;
    for (const st of data.stations) st.channels.forEach((c, k) => { if (c.moved) moveMark(st, k, 0, { reset: true }); });
    afterMarksChanged();
  });

  function afterMarksChanged() {
    drawRecord();
    chart.setData(chartStations());
    chart.setSelected(selected);
    renderTable();
    renderReadout();
    if (target) renderResult();
  }

  function chartStations() {
    return used().used.map((s) => ({ key: s.key, sta: s.sta, distKm: s.distKm, swingMm: s.swingMm, ml: s.ml,
      school: s.role === 'school', vertical: s.vertical }));
  }

  function renderStationSelect() {
    const sel = $('e-station');
    sel.innerHTML = data.stations.map((s) => `<option value="${esc(s.key)}">${esc(ctx.label(s.sta))} · ${Math.round(s.distKm)} km${s.gate === 'ok' ? '' : ' (left out)'}</option>`).join('');
  }

  function renderTable() {
    const s = used();
    const tb = $('e-table').querySelector('tbody');
    const showU = !!target && target.kind === 'ML';
    $('e-table').querySelector('thead').innerHTML = `<tr><th>Station</th><th>Distance</th><th>Swing (mm)</th><th>Magnitude</th>${showU ? '<th>University of Utah</th>' : ''}</tr>`;
    tb.innerHTML = s.used.map((st) => {
      const u = showU ? uussStationML(target, st.key) : null;
      const moved = st.channels.some((c) => c.moved);
      return `<tr data-key="${esc(st.key)}"${st.role === 'school' ? ' class="school"' : ''}>
        <td>${esc(ctx.label(st.sta))}${st.vertical ? ' <span class="hint">(up-down, +0.21)</span>' : ''}${moved ? ' <span class="hint">(your mark)</span>' : ''}</td>
        <td>${Math.round(st.distKm)} km</td><td>${fmtMm(st.measuredMm)}</td><td>${f2(st.ml)}</td>
        ${showU ? `<td>${u ? `${f2(u.ml)}${u.weighted ? '' : '*'}` : '–'}</td>` : ''}</tr>`;
    }).join('');
    tb.querySelectorAll('tr').forEach((tr) => tr.addEventListener('click', () => select(tr.dataset.key)));
    // The middle value only once the student has placed the curve: finding it is the task.
    $('e-table-sum').innerHTML = !s.n ? '' : chart.learned || target
      ? `Middle value of ${s.n} stations: <b>${f2(s.median)}</b> · their mean: ${f2(s.mean)}`
      : `${s.n} stations. Their middle value appears here once you have moved the red curve.`;
    const groups = new Map();
    for (const st of s.dropped) {
      const why = REASONS[st.gate] || st.gate;
      if (!groups.has(why)) groups.set(why, []);
      groups.get(why).push(st.sta);
    }
    $('e-dropped').innerHTML = [
      groups.size ? `<b>Left out:</b> ${[...groups].map(([why, list]) => `${esc(list.join(', '))} (${esc(why)})`).join('; ')}.` : '',
      showU && s.used.some((st) => uussStationML(target, st.key)?.weighted === false) ? '* The University of Utah measured this station but gives it no correction, so it is left out of their average.' : '',
    ].filter(Boolean).join(' ');
    highlightRow();
  }

  function highlightRow() {
    $('e-table').querySelectorAll('tbody tr').forEach((tr) => tr.classList.toggle('selected', tr.dataset.key === selected));
  }

  function drawMany() {
    if (!data) return;
    chart.setData(chartStations());
    chart.setCurve(M);
    chart.setSelected(selected);
    drawRecord();
  }

  // --- Steps panel ----------------------------------------------------------------------------
  function renderReadout() {
    const lines = [];
    if (pair && pairSeen) {
      const cha = $('e-pair-cha').value;
      const [big, small] = pair.events;
      const r = pairRatio({ ...big, ampMm: big.records[cha]?.ampMm }, { ...small, ampMm: small.records[cha]?.ampMm });
      if (r.measured) lines.push(['Kanosh: bigger swing ÷ smaller', `${r.measured.toFixed(1)} times`]);
    }
    if (data) {
      const s = used();
      const { above, below } = chart.counts();
      lines.push(['Your curve: magnitude', chart.learned ? f2(M) : '–']);
      lines.push(['Stations above / below it', chart.learned ? `${above} / ${below}` : '–']);
      lines.push(['Stations used', String(s.n)]);
    }
    steps.readout.innerHTML = lines.map(([a, b]) => `<div><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('');
  }

  // --- Check ----------------------------------------------------------------------------------
  async function reveal() {
    if (!data) { steps.result.innerHTML = '<p class="hint">Open part 2 first, so the stations load.</p>'; return; }
    if (!target) {
      const d = data;
      const id = ctx.event.id;
      steps.result.innerHTML = '<p class="hint">Looking up the University of Utah\'s numbers…</p>';
      const uuss = ctx.source.getMagnitudes ? await ctx.source.getMagnitudes(id).catch(() => null) : null;
      if (data !== d || ctx.event?.id !== id) return; // another quake was loaded meanwhile
      target = checkTarget(uuss, ctx.event);
    }
    renderResult();
    if (target.kind === 'ML' || target.kind === 'fallback') {
      chart.setReveal({ ml: target.value, label: target.kind === 'ML' ? `University of Utah: ML ${f2(target.value)}` : `catalog: ${f2(target.value)}` });
    }
    renderTable();
  }

  /** The Check's comparison, from the current curve, marks and stations (once reveal() has run). */
  function renderResult() {
    if (!data || !target) return;
    const s = used();
    const pred = steps.prediction();
    const predNote = pred === '10' ? 'You predicted 10 times: right.'
      : `You predicted <i>${esc(steps.predictionLabel())}</i>. One step up is a swing <b>10 times</b> taller (Kanosh: 1.11 steps, about 13 times).`;
    const mine = chart.learned ? M : null;
    const diff = (x) => (Number.isFinite(target.value) && x != null ? x - target.value : null);
    const near = (d) => (Math.abs(d) <= 0.3 ? 'within 0.3: about as close as two good methods agree' : 'more than 0.3 off: which stations pull it?');
    let head;
    if (target.kind === 'ML') {
      head = `<p><span class="big">The University of Utah: ML ${f2(target.value)}</span>
        (local magnitude${target.stationCount ? `, from ${target.stationCount} stations` : ''}, each station corrected).
        ${target.preferred ? '' : 'The catalog prefers another type for this quake; the comparison here is with their ML.'}</p>`;
    } else if (target.kind === 'fallback') {
      head = `<p><span class="big">The catalog: magnitude ${f2(target.value)}${target.type ? ` (${esc(target.type)})` : ''}</span>.
        The University of Utah's station values aren't available for this quake, so this is the
        quake's own magnitude${target.rough ? `, ${/^md$/i.test(target.type) ? 'from how long it shook' : 'not a local magnitude'}: the comparison is rough` : ''}.</p>`;
    } else {
      head = '<p>No magnitude is available for this quake.</p>';
    }
    const uussSpread = target.kind === 'ML'
      ? spread([...target.stations.values()].flat().filter((a) => a.weight > 0 && /[NE12]$/.test(a.cha)).map((a) => a.ml)) : null;
    const mySpread = spread(s.used.map((x) => x.ml));
    steps.result.innerHTML = `<div class="qe-result">
      ${head}
      ${mine != null && diff(mine) != null ? `<p>Your curve: <b>${f2(mine)}</b> (${sgn(diff(mine))}, ${near(diff(mine))}).</p>` : '<p>Drag the red curve first to compare your own answer.</p>'}
      ${s.n ? `<p>Middle value of your ${s.n} stations: <b>${f2(s.median)}</b>${diff(s.median) != null ? ` (${sgn(diff(s.median))})` : ''};
        their mean: ${f2(s.mean)}. With no corrections, a few odd stations move a mean more than a middle value.</p>` : ''}
      ${uussSpread != null && mySpread != null ? `<p>Spread from station to station: yours ±${mySpread.toFixed(2)}; the University of Utah's corrected stations ±${uussSpread.toFixed(2)}.</p>` : ''}
      ${s.n && s.n < 5 ? '<p>Only a few stations: the answer is rough. With 5 or more good stations the middle value usually lands within about 0.3.</p>' : ''}
      ${data.verticalFallback ? `<p>Too few stations have both sideways sensors here, so stations with only an up-down sensor count too, raised by ${VERTICAL_CORRECTION} (they read about 0.2 low on average).</p>` : ''}
      <p>${predNote}</p>
    </div>`;
  }

  // --- Investigation interface ----------------------------------------------------------------
  return {
    available() {
      return ctx.kind === 'local' ? true : 'Magnitude here needs a quake within a few hundred kilometers of the stations';
    },
    reset() {
      data = null; loadedFor = null; target = null; selected = null; M = null;
      // Nothing of the last quake's part 2 stays on screen.
      chart.setReveal(null);
      chart.setLearned(false);
      chart.setData([]);
      recordChannels = [];
      recordView.setData({ rows: [], tMin: 0, tMax: 1 });
      recordView.setHint(null);
      $('e-station').innerHTML = '';
      $('e-table').querySelector('thead').innerHTML = '';
      $('e-table').querySelector('tbody').innerHTML = '';
      $('e-table-sum').innerHTML = '';
      $('e-dropped').innerHTML = '';
      steps.setEvent(ctx.event.id);
      steps.showTip(ctx.event.id !== MANY_STATIONS.id);
      $('e-note').textContent = '';
      renderReadout();
    },
    async show() {
      showPart(part);
      const id = ctx.event.id;
      if (loadedFor === id) { drawMany(); return; }
      $('e-note').textContent = 'Downloading all three sensors at stations out to 300 km…';
      const d = await loadFor(id);
      // null: another quake was loaded while this one downloaded. Already shown: a second
      // show() for this quake (the student switched tabs and back) finished first.
      if (!d || loadedFor === id) return;
      if (!summarize(d.stations).n) throw new Error('No station gives a usable swing for this quake');
      data = d;
      loadedFor = id;
      const s = used();
      M = Math.round(s.median - 1);
      selected = (ctx.selectedKey && stationByKey(ctx.selectedKey)?.gate === 'ok' ? ctx.selectedKey : null)
        ?? s.used.find((x) => x.role === 'school')?.key ?? s.used[0].key;
      renderStationSelect();
      chart.setLearned(false);
      chart.setCurve(M);
      renderTable();
      const notes = [`${s.n} of ${data.stations.length} stations count, from ${Math.round(s.used[0].distKm)} to ` +
        `${Math.round(s.used.at(-1).distKm)} km. Orange: the school stand-ins. Click a dot or a row to see that station's record.`];
      if (data.bigQuake) notes.push('A big quake: only broadband (HH) sensors count, since older sensors saturate.');
      if (data.verticalFallback) notes.push(`Squares: stations with only an up-down sensor, raised by ${VERTICAL_CORRECTION}.`);
      $('e-note').textContent = notes.join(' ');
      select(selected);
      drawMany();
      renderReadout();
    },
    error(err) { $('e-note').textContent = `${err.message}.`; },
    csvRows() {
      const rows = [];
      if (steps.prediction()) rows.push(['prediction', steps.predictionLabel(), '', '']);
      if (pair && pairSeen) {
        const cha = $('e-pair-cha').value;
        const [big, small] = pair.events;
        const r = pairRatio({ ...big, ampMm: big.records[cha]?.ampMm }, { ...small, ampMm: small.records[cha]?.ampMm });
        if (r.measured) rows.push([`Kanosh pair at ${pair.station.sta} ${cha}: bigger swing / smaller`, r.measured.toFixed(1), 'times', `magnitudes predict ${r.predicted.toFixed(1)}`]);
      }
      if (!data) return rows;
      const s = used();
      if (chart.learned) {
        const { above, below } = chart.counts();
        rows.push(["your Richter's curve: magnitude", f2(M), '', `${above} stations above, ${below} below`]);
      }
      if (s.n && (chart.learned || target)) { // as in the table: once the curve has moved
        rows.push(['middle value of the stations', f2(s.median), '', `${s.n} stations`]);
        rows.push(['mean of the stations', f2(s.mean), '', '']);
      }
      for (const st of s.used) {
        const notes = [`${st.distKm.toFixed(1)} km`, `swing ${fmtMm(st.measuredMm)} mm`];
        if (st.vertical) notes.push(`up-down sensor, +${VERTICAL_CORRECTION}`);
        if (st.channels.some((c) => c.moved)) notes.push('your mark');
        rows.push([`station ${st.sta}`, f2(st.ml), '', notes.join('; ')]);
      }
      for (const st of s.dropped) rows.push([`station ${st.sta} left out`, '', '', REASONS[st.gate] || st.gate]);
      if (target?.kind === 'ML') rows.push(['University of Utah ML', f2(target.value), '', target.stationCount ? `${target.stationCount} stations` : '']);
      else if (target?.kind === 'fallback') rows.push(['catalog magnitude', f2(target.value), '', `${target.type}; station values not available`]);
      return rows;
    },
  };
}
