// The School Shake Viewer's marks (D16): what the legends list (only the marks drawn), which
// note a pointer is on, how a note's time is written, notes merged without doubles, and the
// stretches with no data that get a label (the example day is blank before 5 am).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as DV from '../docs/app/js/lib/day-view.js';

const utc = (s) => Date.parse(s);
const DAY = DV.localDay('2026-11-17'); // HEB's example day, Mountain time
const example = DV.parseNotesFile(fs.readFileSync(new URL('../docs/app/data/notes/heb-example.json', import.meta.url), 'utf8')).notes;
const quake = DV.makeNote({ id: 'usgs-x', start: utc('2026-11-17T19:00:00Z'), kind: 'quake', label: 'M2.4 near Heber',
  p: utc('2026-11-17T19:00:04Z'), s: utc('2026-11-17T19:00:07Z') });

test('legend: the example day lists a flag and a span for its school notes, and the unpublished evening', () => {
  const e = DV.legendEntries({ notes: example, ...DAY, publicUntilMs: utc('2026-11-18T04:00:00Z') });
  assert.deepEqual(e.map((x) => x.id), ['flag-school', 'span-school', 'unpublished']);
  assert.equal(e[0].text, 'School day and bells: a note at one time');
  assert.equal(e[1].text, 'School day and bells: a note with a start and end');
  assert.equal(e[2].text, 'Not published yet');
});

test('legend: the zoom box only while the zoom panel is open; P and S only where they are drawn', () => {
  const zoom = { startMs: utc('2026-11-17T19:13:30Z'), endMs: utc('2026-11-17T19:18:30Z') };
  const withZoom = DV.legendEntries({ notes: example, ...DAY, zoom });
  assert.ok(withZoom.some((x) => x.id === 'zoom' && x.text === 'What Zoom in shows'));
  assert.ok(!DV.legendEntries({ notes: example, ...DAY }).some((x) => x.id === 'zoom'));
  const q = DV.legendEntries({ notes: [...example, quake], ...DAY });
  assert.deepEqual(q.map((x) => x.id), ['flag-school', 'span-school', 'flag-quake', 'ps']);
  assert.equal(q.find((x) => x.id === 'flag-quake').text, 'Quake: when it happened');
  assert.ok(!DV.legendEntries({ notes: [quake], ...DAY, arrivals: false }).some((x) => x.id === 'ps'), 'the noise chart draws no P and S');
});

test('legend: nothing for marks off the plot; nothing at all on a bare day', () => {
  const other = DV.localDay('2026-11-18');
  assert.deepEqual(DV.legendEntries({ notes: example, ...other }), []);
  assert.deepEqual(DV.legendEntries({ notes: [], ...DAY, publicUntilMs: DAY.endMs }), [], 'published to the end: no shading');
  // a span that began the day before still shows (and is listed); its flag is not on this day
  const late = DV.makeNote({ start: DAY.startMs - 3600000, end: DAY.startMs + 3600000, kind: 'event', label: 'game ran late' });
  assert.deepEqual(DV.legendEntries({ notes: [late], ...DAY }).map((x) => x.id), ['span-event']);
});

test('noteHits: a flag within reach, then spans; P and S marks; only on the line pointed at', () => {
  const lunch = example.find((n) => /lunch/.test(n.label));
  const eight = example.find((n) => /1st period/.test(n.label));
  const tol = 10000;
  // on the 8:00 flag, a little to its right
  assert.deepEqual(DV.noteHits(example, eight.start + 4000, tol).map((h) => [h.note, h.part]), [[eight, 'flag']]);
  assert.deepEqual(DV.noteHits(example, eight.start + 60000, tol), [], 'a minute away: nothing');
  // inside the lunch span, away from its flag
  const mid = lunch.start + 20 * 60000;
  assert.deepEqual(DV.noteHits(example, mid, tol).map((h) => [h.note, h.part]), [[lunch, 'span']]);
  // the lunch flag wins over the span it starts
  assert.equal(DV.noteHits(example, lunch.start + 1000, tol)[0].part, 'flag');
  // a quake's S mark, nearest first
  const hits = DV.noteHits([quake], quake.s + 500, 3000);
  assert.equal(hits[0].part, 's');
  // a flag on the next line is not hit from the end of this one
  const rowEnd = eight.start; // 30-minute lines: 7:30-8:00 ends where the 8:00 flag begins
  assert.deepEqual(DV.noteHits(example, rowEnd - 2000, tol, rowEnd - 1800000, rowEnd), []);
  assert.equal(DV.noteHits(example, rowEnd + 2000, tol, rowEnd, rowEnd + 1800000)[0].note, eight);
});

test('noteHits on the hourly noise: a quake\'s flag stays readable beside its P and S (the chart draws no P or S)', () => {
  // a real quake note: P and S a few seconds after the origin, as quakeNote makes them
  const ev = { id: 'uu123', timeMs: utc('2026-11-17T18:00:00Z'), mag: 2.1, place: 'near Heber', lat: 40.6, lon: -111.3, depthKm: 7 };
  const q = DV.quakeNote(ev, { lat: 40.5, lon: -111.4 }, { vp: 5.8, vs: 3.3, table: null });
  assert.ok(q.p - q.start > 1000 && q.s - q.p > 1000);
  const tol = (6 * 24 * 3600000) / 900; // 6 px on a 900 px day: about 96 s
  for (const off of [-60000, -5000, 0, 5000, 30000, 60000]) {
    const hits = DV.noteHits([q], q.start + off, tol, DAY.startMs, DAY.endMs, ['flag']);
    assert.deepEqual(hits.map((h) => h.part), ['flag'], `${off / 1000} s from the flag`);
  }
  // the helicorder draws P and S, so there the nearest of the three wins
  assert.equal(DV.noteHits([q], q.p + 200, 2000)[0].part, 'p');
});

test('noteWhenText: Mountain time, one AM/PM for a span within a half day, seconds only when there are some', () => {
  const at = (s, e) => DV.noteWhenText({ start: utc(s), end: e ? utc(e) : null });
  assert.equal(at('2026-11-17T14:40:00Z'), '7:40 AM');
  assert.equal(at('2026-11-17T18:13:00Z', '2026-11-17T18:53:00Z'), '11:13–11:53 AM');
  assert.equal(at('2026-11-17T18:50:00Z', '2026-11-17T19:10:00Z'), '11:50 AM–12:10 PM');
  assert.equal(at('2026-11-17T22:12:05Z'), '3:12:05 PM');
  assert.equal(DV.kindLabel('school'), 'School day and bells');
  assert.equal(DV.kindLabel('nonsense'), 'Other');
});

test('mergeNotes: the same note twice is kept once (files keep no ids); a quake marked again is replaced', () => {
  const again = DV.parseNotesFile(fs.readFileSync(new URL('../docs/app/data/notes/heb-example.json', import.meta.url), 'utf8')).notes;
  assert.notEqual(again[0].id, example[0].id, 'new ids each time the file is read');
  const merged = DV.mergeNotes(example, again);
  assert.equal(merged.length, example.length);
  const edited = { ...again[0], label: 'warning bell, rang late' };
  assert.equal(DV.mergeNotes(example, [edited]).length, example.length + 1, 'different words: a different note');
  const q2 = { ...quake, label: 'M2.5 near Heber (revised)' };
  const m = DV.mergeNotes([...example, quake], [q2]);
  assert.equal(m.length, example.length + 1);
  assert.equal(m.find((n) => n.id === 'usgs-x').label, 'M2.5 near Heber (revised)');
  assert.deepEqual(m.map((n) => n.start), [...m.map((n) => n.start)].sort((a, b) => a - b), 'sorted by start');
});

test('Mark quakes again after a reload or a notes file: each quake once, even with fractional P and S', () => {
  const ev = { id: 'uu123', timeMs: utc('2026-11-17T18:00:00Z'), mag: 2.1, place: 'near Heber', lat: 40.6, lon: -111.3, depthKm: 7 };
  const st = { lat: 40.5, lon: -111.4 };
  const opt = { vp: 5.8, vs: 3.3, table: null };
  const q = DV.quakeNote(ev, st, opt);
  assert.ok(Number.isInteger(q.p) && Number.isInteger(q.s), 'whole milliseconds, as the file keeps them');
  // through localStorage or a downloaded file: ISO times, no ids
  const back = DV.parseNotesFile(JSON.stringify(DV.notesFile({ station: 'UU.HEB', notes: [q] }))).notes;
  assert.notEqual(back[0].id, q.id, 'a fresh id after the round trip');
  assert.equal(back[0].p, q.p);
  const merged = DV.mergeNotes(back, [DV.quakeNote(ev, st, opt)]);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].id, back[0].id, 'the note already in the list keeps its id');
  // the catalog revised the magnitude: still the same quake (its source names the event), replaced
  const revised = DV.quakeNote({ ...ev, mag: 2.3 }, st, opt);
  const m2 = DV.mergeNotes(back, [revised]);
  assert.equal(m2.length, 1);
  assert.match(m2[0].label, /^M2\.3 /);
  // a different event is a different quake
  assert.equal(DV.mergeNotes(back, [DV.quakeNote({ ...ev, id: 'uu124' }, st, opt)]).length, 2);
  assert.equal(DV.noteKey(q), 'quake|USGS ComCat, event uu123');
});

test('notes files: ids in a file are not kept, so hand-numbered notes never overwrite others', () => {
  const a = DV.parseNotesFile({ version: 1, notes: [{ id: '1', start: '2026-11-17T15:00:00Z', label: 'A' }] }).notes;
  const b = DV.parseNotesFile({ version: 1, notes: [{ id: '1', start: '2026-11-17T16:00:00Z', label: 'B' }] }).notes;
  assert.notEqual(a[0].id, '1');
  assert.deepEqual(DV.mergeNotes(a, b).map((n) => n.label), ['A', 'B']);
  const same = DV.parseNotesFile({ version: 1, notes: [
    { id: 'x', start: '2026-11-17T15:00:00Z', label: 'first' }, { id: 'x', start: '2026-11-17T15:05:00Z', label: 'second' },
  ] }).notes;
  assert.equal(same.length, 2);
  assert.notEqual(same[0].id, same[1].id, 'two notes with one id in a file stay two notes');
  assert.equal(DV.mergeNotes([], same).length, 2);
  // times are kept to whole milliseconds
  const n = DV.makeNote({ start: 1000.4, end: 2000.6, p: 1500.5 });
  assert.deepEqual([n.start, n.end, n.p], [1000, 2001, 1501]);
});

test('legend on the hourly noise: "Not published yet" only when a whole hour is shaded', () => {
  const at = (h, m = 0) => DAY.startMs + h * 3600000 + m * 60000;
  const noise = (pu) => DV.legendEntries({ notes: [], ...DAY, publicUntilMs: pu, arrivals: false, shadeStepMs: DV.HOUR_MS }).map((e) => e.id);
  assert.deepEqual(noise(at(21)), ['unpublished'], 'up to 9 pm: the hours from 9 pm are shaded');
  assert.deepEqual(noise(at(23, 30)), [], 'up to 11:30 pm: no hour starts after it, nothing shaded');
  assert.deepEqual(noise(at(22, 10)), ['unpublished'], 'the 11 pm hour is shaded');
  // the helicorder shades from the moment itself
  assert.deepEqual(DV.legendEntries({ notes: [], ...DAY, publicUntilMs: at(23, 30) }).map((e) => e.id), ['unpublished']);
});

test('noDataSpans: missing samples, and the parts of the day before and after the record', () => {
  const sr = 1;
  const t0 = DAY.startMs + 5 * 3600000; // the record starts at 5 am, like the test folder's
  const data = new Float32Array(10 * 3600).fill(1); // 5 am to 3 pm
  data.fill(NaN, 3600, 3600 + 1800); // 6:00-6:30 missing
  data.fill(NaN, 7200, 7200 + 60); // a one-minute gap: too short to label
  const spans = DV.noDataSpans(data, sr, t0, { startMs: DAY.startMs, endMs: DAY.endMs, minMs: 600000 });
  assert.deepEqual(spans, [
    { startMs: DAY.startMs, endMs: t0 },
    { startMs: t0 + 3600000, endMs: t0 + 5400000 },
    { startMs: t0 + 10 * 3600000, endMs: DAY.endMs },
  ]);
  // what is after publicUntil has its own label ("not published yet"), so it is left out
  const pu = t0 + 10 * 3600000;
  assert.deepEqual(DV.noDataSpans(data, sr, t0, { startMs: DAY.startMs, endMs: DAY.endMs, untilMs: pu }).map((s) => s.endMs), [t0, t0 + 5400000]);
  // a record that starts late and then has a gap: one stretch
  const d2 = new Float32Array(3600).fill(1);
  d2.fill(NaN, 0, 600);
  assert.deepEqual(DV.noDataSpans(d2, sr, DAY.startMs + 600000, { startMs: DAY.startMs, endMs: DAY.startMs + 4200000 }),
    [{ startMs: DAY.startMs, endMs: DAY.startMs + 1200000 }]);
});

test('the example day in the test folder starts at 5:00 am Mountain time (the label on the blank lines)', () => {
  const side = JSON.parse(fs.readFileSync(new URL('../docs/app/data/uhsn-demo/v1/sds/2026/UU/HEB/EHZ.D/UU.HEB.01.EHZ.D.2026.321.json', import.meta.url), 'utf8'));
  const first = Date.parse(side.firstSample);
  assert.equal(DV.localTimeString(first).slice(0, 5), '05:00');
  assert.equal(DV.localDate(first), '2026-11-17');
});
