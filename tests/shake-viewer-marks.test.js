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
