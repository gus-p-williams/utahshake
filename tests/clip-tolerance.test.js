// Clipping with a tolerance (lib/signal.js flatTopInfo, isClipped): a reference test for the
// science review of 2026-12-04, finding M3 (planning/science-review-2026-12-04.md). A 16-bit
// record cut at its limit with a few counts of jitter, or with a glitch past the limit, must be
// caught; healthy records whose peak happens to be near 32 767 must not be. The synthetic records
// are the review's (tools/science-review/2026-12-04/magnitude/check11_clip_synthetic.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// The seisplotjs bundle registers a web component when loaded; stub it for node.
globalThis.HTMLElement ??= class {};
globalThis.customElements ??= { define() {}, get() {} };

const { flatTopInfo, isClipped, mayBe16Bit, FULL_SCALES } = await import('../docs/app/js/lib/signal.js');
const { parseMiniseed } = await import('../docs/app/js/data/mseed.js');

const RAIL = 32767;

/** A 2 Hz burst at 100 samples per second, 80 000 counts at its peak, cut by a 16-bit digitizer. */
function burst(mode) {
  let seed = 3;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  return Float32Array.from({ length: 3000 }, (_, i) => {
    let x = Math.round(80000 * Math.sin((2 * Math.PI * 2 * i) / 100) * Math.exp(-(((i - 1500) / 600) ** 2)));
    if (Math.abs(x) >= RAIL) {
      x = Math.sign(x) * RAIL;
      if (mode === 'jitter') x -= Math.sign(x) * Math.floor(rnd() * 8); // 0-7 counts inside the limit
    }
    if (mode === 'glitch' && i === 2900) x = 33000; // one sample past the limit each way
    if (mode === 'glitch' && i === 2950) x = -33000;
    return x;
  });
}

test('16 bits is a known full scale', () => {
  assert.ok(FULL_SCALES.includes(RAIL));
});

test('a 16-bit clip is caught when clean, with 0-7 counts of jitter, or with a glitch past the limit', () => {
  for (const mode of ['clean', 'jitter', 'glitch']) {
    const x = burst(mode);
    const f = flatTopInfo(x);
    assert.equal(f.clipped, true, mode);
    assert.ok(f.level === RAIL || f.level === -RAIL - 1, `${mode}: level ${f.level}`);
    assert.ok(f.longestRun >= 10, `${mode}: longest flat top ${f.longestRun}`);
    assert.ok(f.firstIndex > 0 && f.firstIndex < 1500, `${mode}: first flat top at ${f.firstIndex}`);
    assert.equal(isClipped(x, 'EHZ'), true, mode);
  }
});

test('the jittered clip is missed by the exact-repeat test alone (why the tolerance is needed)', () => {
  const f = flatTopInfo(burst('jitter'), { fullScales: [] });
  assert.equal(f.clipped, false);
  assert.ok(f.longestRun < 3);
  assert.equal(flatTopInfo(burst('glitch'), { fullScales: [] }).clipped, false);
});

test('healthy records near 32 767 are not clipped', () => {
  // A 24-bit record with a big wave passes through the 16-bit level on every swing.
  const big = Float32Array.from({ length: 2000 }, (_, i) => Math.round(100000 * Math.sin((2 * Math.PI * 3 * i) / 100)));
  assert.equal(isClipped(big, 'HHZ'), false);
  assert.equal(isClipped(big, 'EHZ'), false);
  // A 3 Hz peak just past the limit (like SZCU's north-south sensor for the Junction quake, 33 086).
  const near = Float32Array.from({ length: 2000 }, (_, i) =>
    Math.round(33086 * Math.sin((2 * Math.PI * 3 * i) / 100 + 0.3) * Math.exp(-(((i - 1000) / 300) ** 2))));
  assert.equal(isClipped(near, 'HHN'), false);
  assert.equal(isClipped(near, 'EHN'), false);
  // A peak just inside it.
  const inside = Float32Array.from({ length: 2000 }, (_, i) => Math.round(32700 * Math.sin((2 * Math.PI * 2 * i) / 100 + 0.1)));
  assert.equal(isClipped(inside, 'HHZ'), false);
  assert.equal(isClipped(inside, 'EHZ'), false);
  // A gap (NaN) ends a run: two samples at the limit either side of it are not a flat top.
  assert.equal(flatTopInfo(Float32Array.from([0, 32767, 32767, NaN, 32767, 32767, 0])).clipped, false);
  // A run must stay on one side: +limit, -limit, +limit is not a flat top.
  assert.equal(flatTopInfo(Float32Array.from([0, 32767, -32768, 32767, 0])).clipped, false);
});

test('only short-period channels are held to the 16-bit limit', () => {
  for (const cha of ['EHZ', 'EHN', 'SHZ']) assert.equal(mayBe16Bit(cha), true, cha);
  for (const cha of ['HHZ', 'HHE', 'BHZ', 'ENZ', '', undefined]) assert.equal(mayBe16Bit(cha), false, String(cha));
  // The jittered 16-bit clip is caught on a short-period channel, not on a broadband one
  // (a 24-bit digitizer doesn't stop at 32 767), nor with no channel given.
  assert.equal(isClipped(burst('jitter'), 'EHZ'), true);
  assert.equal(isClipped(burst('jitter'), 'HHZ'), false);
  assert.equal(isClipped(burst('jitter')), false);
});

test('a healthy slow wave cresting just past 32 767 is not clipped (code review, 2026-12-10)', () => {
  // 0.5 Hz at 100 samples per second, peak 32 780: three samples sit within 33 counts of 32 767.
  const wave = Float32Array.from({ length: 1000 }, (_, i) => Math.round(32780 * Math.sin((2 * Math.PI * 0.5 * i) / 100)));
  assert.equal(isClipped(wave, 'HHZ'), false, 'a broadband channel');
  assert.equal(isClipped(wave, 'EHZ'), false, 'a short-period one: its crest is past what 16 bits can record');
  assert.equal(flatTopInfo(wave).clipped, false);
  // The same wave cut at 32 767 by a 16-bit digitizer is clipped.
  const cut = wave.map((x) => Math.max(-32768, Math.min(32767, x)));
  assert.equal(isClipped(cut, 'EHZ'), true);
});

/** Each channel of a bundled sample, read from its waveforms.mseed. */
function sampleTraces(dir) {
  const buf = fs.readFileSync(new URL(`../docs/app/data/samples/${dir}/waveforms.mseed`, import.meta.url));
  return parseMiniseed(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
}
const clippedSet = (dir) => sampleTraces(dir).filter((t) => isClipped(t.data, t.cha)).map((t) => `${t.sta}.${t.cha}`).sort();

test('bundled samples: the same channels are clipped as before the tolerance', () => {
  // Magna 2020: nine 16-bit short-period channels cut flat, and NOQ at the 24-bit limit.
  assert.deepEqual(clippedSet('qe-magna'), [
    'ARGU.EHZ', 'ARUT.EHZ', 'ELU.EHZ', 'FSU.EHZ', 'GMU.EHZ', 'HRU.EHZ', 'MTUT.EHZ', 'NMU.EHZ',
    'NOQ.HHE', 'NOQ.HHN', 'NOQ.HHZ', 'WCU.EHZ',
  ]);
  // Quake Locator's Junction sample: two 16-bit stations clipped.
  assert.deepEqual(clippedSet('uu80162166'), ['DWU.EHZ', 'MSU.EHZ']);
  // Records whose peaks are near 32 767 but did not clip.
  for (const dir of ['qe-junction', 'qe-leamington-quake', 'qe-leamington-blast', 'qe-kenilworth', 'qe-sand-point']) {
    assert.deepEqual(clippedSet(dir), [], dir);
  }
});
