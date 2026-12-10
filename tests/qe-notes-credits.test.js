// Quake Explorer: per-quake station notes (investigation A) and the travel-time credit.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

// The seisplotjs bundle registers a web component when loaded; stub it for node.
globalThis.HTMLElement ??= class {};
globalThis.customElements ??= { define() {}, get() {} };

const { SampleSource } = await import('../docs/app/js/data/sample-source.js');
const { loadRecordSection } = await import('../docs/app/js/quake-explorer/data.js');
const { stationNotes, sensorNotes, ATTRIBUTION } = await import('../docs/app/js/quake-explorer/config.js');

const fileFetch = async (url) => {
  try {
    return new Response(fs.readFileSync(fileURLToPath(url)));
  } catch {
    return new Response(null, { status: 404 });
  }
};
const base = new URL('../docs/app/data/samples/', import.meta.url);
const read = (rel) => fs.readFileSync(new URL(rel, import.meta.url), 'utf8');

test('stationNotes: only the named stations of the named quake, once each', () => {
  const m = stationNotes('uu60363602', ['MTPU', 'SGU', 'SGU']);
  assert.equal(m.length, 1);
  assert.match(m[0], /^SGU: /);
  assert.deepEqual(stationNotes('uu60363602', ['MTPU']), []);
  assert.deepEqual(stationNotes('uu80162166', ['SGU']), [], 'Junction: SGU is fine');
  assert.deepEqual(stationNotes('not-a-preset', ['SGU']), []);
});

test("Magna's record section (as inv-a.js loads it) includes SGU, so its note shows", async () => {
  const src = new SampleSource(base, { list: 'explorer', fetch: fileFetch });
  const r = await loadRecordSection(src, 'uu60363602', { maxKm: 400, postSec: 140 });
  const shown = [...r.traces.map((t) => t.label), ...r.missing];
  assert.ok(shown.includes('SGU'), `stations: ${shown.join(', ')}`);
  assert.equal(stationNotes('uu60363602', shown).length, 1);
});

test('inv-a.js shows the station notes', () => {
  assert.match(read('../docs/app/js/quake-explorer/inv-a.js'), /\bstationNotes\(/);
});

test("SUU's faulty up-down sensor: noted for quakes from 2025 on, in A, B and C", () => {
  const before = Date.UTC(2024, 11, 31);
  const after = Date.UTC(2025, 5, 1);
  assert.deepEqual(sensorNotes('SUU', before), []);
  assert.equal(sensorNotes('SUU', after).length, 1);
  assert.match(sensorNotes('SUU', after)[0], /up-down sensor/);
  assert.deepEqual(sensorNotes('NLU', after), []);
  // stationNotes adds it (as "SUU: …") when given the quake's time, and not without it.
  assert.deepEqual(stationNotes('not-a-preset', ['SUU'], after).map((n) => n.slice(0, 5)), ['SUU: ']);
  assert.deepEqual(stationNotes('not-a-preset', ['SUU']), []);
  for (const inv of ['inv-a.js', 'inv-b.js', 'inv-c.js']) {
    const src = read(`../docs/app/js/quake-explorer/${inv}`);
    assert.ok(/\b(stationNotes|sensorNotes)\([^\n]*ctx\.event\.timeMs\)/.test(src), `${inv} passes the quake's time`);
  }
});

test('the iasp91 travel-time credit exists and Quake Explorer shows it', () => {
  assert.match(ATTRIBUTION.traveltimes, /iasp91/);
  const app = read('../docs/app/js/quake-explorer/app.js');
  const call = app.match(/showCredits\(\$\('credits'\),\s*\[([^\]]*)\]\)/);
  assert.ok(call, 'app.js calls showCredits with a key list');
  assert.match(call[1], /'traveltimes'/);
});
