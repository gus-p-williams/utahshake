// The printable warm-up tables for Quake Locator step 4, "When did it happen?" (Cleat's answer 2,
// planning/plan-wadati.md section 6): stations' P times on a clock axis and their S − P, from the
// University of Utah analysts' picks, for a Wadati diagram on graph paper. Written by script so no
// number is typed by hand; tests/wadati.test.js checks the page against warmup-tables.json.
//
//   node tools/wadati-check/warmup-tables.mjs
//
// Writes:
//   tools/wadati-check/warmup-tables.json    the numbers and their sources
//   docs/apps/wadati-warmup-tables.txt       Markdown tables, included in docs/apps/wave-race.md
//                                            (pymdownx.snippets; .txt so MkDocs doesn't make it a page)
//
// Junction (the offline sample, uu80162166): MTPU, TCRU and WCU from the sample's picks.json, plus
// SGU with S from the Quake Locator card's key (about 34.0 s after the quake: a computer check, not
// an analyst's pick), on Quake Locator's own clock axis (lib/clock-window.js).
// Kanosh M3.3 (uu80137056, live only): the four stations with analyst P and S in
// wadati-check.json (times after UUSS's origin), put on a clock axis the same way, with the origin
// time from USGS ComCat (fetched once; saved in the JSON).
import fs from 'node:fs';

const root = new URL('../../', import.meta.url);
const { recordWindow } = await import(new URL('docs/app/js/lib/clock-window.js', root));
const { wadatiFit } = await import(new URL('docs/app/js/lib/wadati.js', root));
const { WAVE_RACE: W } = await import(new URL('docs/app/js/config.js', root));
const outJson = new URL('tools/wadati-check/warmup-tables.json', root);
const outTxt = new URL('docs/apps/wadati-warmup-tables.txt', root);
const SGU_S_AFTER_QUAKE = 34.0; // docs/teachers/wave-race-card.md, "Students' own S picks"

const fmtMinute = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Denver',
  hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
const fmtDay = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Denver', month: 'short', day: 'numeric', year: 'numeric' });

/** Rows on the clock axis: P (s after the minute) and S − P, nearest first. */
function table(originMs, stations) {
  const win = recordWindow(originMs, W.preOriginSec, W.postOriginSec);
  const shift = (originMs - win.refMs) / 1000;
  const rows = stations.map((s) => ({ sta: s.sta, distKm: s.distKm, pAxis: +(s.pSec + shift).toFixed(2),
    sp: +s.spSec.toFixed(2), note: s.note ?? '' })).sort((a, b) => a.pAxis - b.pAxis);
  const fit = wadatiFit(rows.map((r) => ({ pSec: r.pAxis, spSec: r.sp })));
  return { minute: fmtMinute.format(win.refMs), day: fmtDay.format(originMs), refMs: win.refMs,
    originAxis: +shift.toFixed(2), rows,
    answer: { originAxis: +fit.t0.toFixed(2), ratio: +fit.ratio.toFixed(2), offBy: +(fit.t0 - shift).toFixed(2) } };
}

// Junction: the offline sample
const sample = new URL('docs/app/data/samples/uu80162166/', root);
const event = JSON.parse(fs.readFileSync(new URL('event.json', sample)));
const picks = {};
for (const p of JSON.parse(fs.readFileSync(new URL('picks.json', sample)))) (picks[p.sta] ??= {})[p.phase] = p.timeMs;
const check = JSON.parse(fs.readFileSync(new URL('tools/wadati-check/wadati-check.json', root)));
const dist = Object.fromEntries(check.offlineSamples[0].points.map(([k, km]) => [k.split('.')[1], km]));
const junction = ['MTPU', 'TCRU', 'WCU'].map((sta) => ({ sta, distKm: dist[sta],
  pSec: (picks[sta].P - event.timeMs) / 1000, spSec: (picks[sta].S - picks[sta].P) / 1000 }));
const sguP = (picks.SGU.P - event.timeMs) / 1000;
junction.push({ sta: 'SGU', distKm: 113.9, pSec: sguP, spSec: SGU_S_AFTER_QUAKE - sguP,
  note: 'S from a computer check (the card\'s key), not an analyst' });

// Kanosh M3.3: the origin time once from ComCat, then kept
const KANOSH = 'uu80137056';
const old = fs.existsSync(outJson) ? JSON.parse(fs.readFileSync(outJson, 'utf8')) : null;
let kanoshOriginMs = old?.kanosh?.originMs;
if (!kanoshOriginMs) {
  const res = await fetch(`https://earthquake.usgs.gov/fdsnws/event/1/query?eventid=${KANOSH}&format=geojson`);
  if (!res.ok) throw new Error(`ComCat ${res.status}`);
  kanoshOriginMs = (await res.json()).properties.time;
}
const kq = check.quakes.find((q) => q.id === KANOSH);
const kanosh = kq.points.map(([k, km, tP, tS]) => ({ sta: k.split('.')[1], distKm: km, pSec: tP, spSec: tS - tP }));

const out = {
  made: new Date().toISOString().slice(0, 10),
  about: 'Printable warm-up tables for Quake Locator step 4 (tools/wadati-check/warmup-tables.mjs).',
  junction: { id: event.id, originMs: event.timeMs, ...table(event.timeMs, junction) },
  kanosh: { id: KANOSH, originMs: kanoshOriginMs, originSource: `USGS ComCat event ${KANOSH}`, ...table(kanoshOriginMs, kanosh) },
};
fs.writeFileSync(outJson, JSON.stringify(out, null, 1) + '\n');

const md = (t, title) => [
  `**${title}** (${t.day}). P arrival in seconds after ${t.minute}; S − P in seconds.`, '',
  '| Station | P arrival (s) | S − P (s) |',
  '| --- | --- | --- |',
  ...t.rows.map((r) => `| ${r.sta}${r.note ? '\\*' : ''} | ${r.pAxis.toFixed(2)} | ${r.sp.toFixed(2)} |`),
  '',
].join('\n');
fs.writeFileSync(outTxt, [
  md(out.junction, 'Table 1: the 2026 Junction quake (M3.3), the offline sample'),
  '\\* SGU\'s S comes from a computer check made for the activity card, not from an analyst.', '',
  md(out.kanosh, 'Table 2: the 2026 Kanosh quake (M3.3)'),
].join('\n'));
console.log(`wrote ${outJson.pathname}\nwrote ${outTxt.pathname}`);
for (const k of ['junction', 'kanosh']) {
  const t = out[k];
  console.log(`${k}: official ${t.originAxis} s after ${t.minute}; table's line ${t.answer.originAxis} s (${t.answer.offBy >= 0 ? '+' : ''}${t.answer.offBy} s), ratio ${t.answer.ratio}`);
}
