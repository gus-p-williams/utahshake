// Quake Locator's clock-time window (D49): the record's start must not give the origin away,
// and the offline sample's data must cover the whole window.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

globalThis.HTMLElement ??= class {};
globalThis.customElements ??= { define() {}, get() {} };

const { recordWindow, secondsAfter, STEP_SEC } = await import('../docs/app/js/lib/clock-window.js');
const { WAVE_RACE: W } = await import('../docs/app/js/config.js');
const { parseMiniseed } = await import('../docs/app/js/data/mseed.js');

test('the window starts on a whole 5 s, 10-15 s before the origin, and ends by origin + post', () => {
  const base = Date.UTC(2026, 9, 31, 4, 44, 0);
  for (let ms = 0; ms < 60000; ms += 137) {
    const origin = base + ms;
    const w = recordWindow(origin, W.preOriginSec, W.postOriginSec);
    assert.equal(w.startMs % (STEP_SEC * 1000), 0);
    const lead = (origin - w.startMs) / 1000;
    assert.ok(lead >= W.preOriginSec && lead < W.preOriginSec + STEP_SEC, `lead ${lead}`);
    assert.ok(w.endMs <= origin + W.postOriginSec * 1000);
    assert.equal(w.endMs - w.startMs, (W.preOriginSec + W.postOriginSec) * 1000);
    assert.equal(w.refMs % 60000, 0);
    assert.ok(w.refMs <= w.startMs && w.startMs - w.refMs < 60000);
    assert.equal(w.fromSec, (w.startMs - w.refMs) / 1000);
    assert.equal(w.toSec, (w.endMs - w.refMs) / 1000);
  }
});

test('the Junction sample: window 04:44:05 to 04:45:35 UTC, axis from 04:44:00', () => {
  const origin = Date.parse('2026-10-31T04:44:15.580Z');
  const w = recordWindow(origin, W.preOriginSec, W.postOriginSec);
  assert.equal(new Date(w.startMs).toISOString(), '2026-10-31T04:44:05.000Z');
  assert.equal(new Date(w.endMs).toISOString(), '2026-10-31T04:45:35.000Z');
  assert.equal(new Date(w.refMs).toISOString(), '2026-10-31T04:44:00.000Z');
  assert.deepEqual([w.fromSec, w.toSec], [5, 95]);
  assert.equal(secondsAfter(origin + 4000, w.refMs), 19.58);
  assert.equal(secondsAfter(null, w.refMs), null);
});

test('downloads reach back past any window start (fetchPadSec >= STEP_SEC)', () => {
  assert.ok(W.fetchPadSec >= STEP_SEC);
});

test('every offline sample has data from before the window starts, so its edge hides the origin', () => {
  const dir = new URL('../docs/app/data/samples/', import.meta.url);
  const { samples } = JSON.parse(fs.readFileSync(new URL('index.json', dir), 'utf8'));
  for (const id of samples) {
    const event = JSON.parse(fs.readFileSync(new URL(`${id}/event.json`, dir)));
    const buf = fs.readFileSync(new URL(`${id}/waveforms.mseed`, dir));
    const w = recordWindow(event.timeMs, W.preOriginSec, W.postOriginSec);
    for (const t of parseMiniseed(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length))) {
      assert.ok(t.startMs < w.startMs, `${id} ${t.sta}.${t.cha} starts at ${new Date(t.startMs).toISOString()}`);
      assert.ok(t.startMs + (t.data.length / t.sampleRate) * 1000 >= w.endMs, `${id} ${t.sta}.${t.cha} ends early`);
    }
  }
});
