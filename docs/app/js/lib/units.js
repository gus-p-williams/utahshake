// From digitizer counts to real ground motion. Pure functions.
//
// A seismometer turns ground motion into a voltage, and the digitizer turns the
// voltage into whole numbers ("counts"). The station metadata gives the overall
// sensitivity: how many counts one unit of ground motion makes, at one
// reference frequency. Dividing by it gives physical units.
//
// That single number is exact only inside the sensor's flat band. A broadband
// sensor (HH, BH channels) is flat from roughly 0.01 to 40 Hz. A 1 Hz geophone
// (the short-period EH channels; damping about 0.7) with its sensitivity given
// at 5 Hz is within 3% from about 2 to 40 Hz, but reads 9% low at 1.5 Hz, 16%
// at 1.25 Hz and 29% at 1 Hz (science review 2026-12-04, M2). Some of UU's
// older short-period channels (analog telemetry: NMU, WTU, HEB, DBD, ELU in
// their StationXML) also have a filter that fades them above about 6 Hz: 15%
// low at 7 Hz, about half at 10 Hz. Local quakes mostly fall inside these
// bands. Outside them the full instrument response is needed (lib/response.js
// reads it from StationXML, which the apps don't load); for magnitudes,
// lib/magnitude.js divides out a geophone model instead (geophoneModel below).

/** Canonical units string: "M/S", "M", "M/S**2" (or the input upper-cased). */
function canon(units) {
  return String(units || '').toUpperCase().replace(/\s+/g, '').replace('M/S^2', 'M/S**2')
    .replace('M/S/S', 'M/S**2');
}

/**
 * What a channel's sensitivity describes.
 * @param {{sensitivity?:number, sensitivityFreq?:number, units?:string}} ch
 * @returns {{kind:'velocity'|'displacement'|'acceleration'|null, countsPerUnit:number|null,
 *   freqHz:number|null, units:string}}
 */
export function sensitivityInfo(ch) {
  const u = canon(ch?.units);
  const s = Math.abs(Number(ch?.sensitivity));
  const kind = u === 'M/S' ? 'velocity' : u === 'M' ? 'displacement'
    : u === 'M/S**2' ? 'acceleration' : null;
  return {
    kind: kind && Number.isFinite(s) && s > 0 ? kind : null,
    countsPerUnit: Number.isFinite(s) && s > 0 ? s : null,
    freqHz: Number.isFinite(Number(ch?.sensitivityFreq)) ? Number(ch.sensitivityFreq) : null,
    units: u,
  };
}

/**
 * Counts per (m/s) of ground velocity, or null if the channel can't give velocity.
 *
 * Some short-period stations describe their sensitivity in counts per metre of
 * displacement at a reference frequency f, although the sensor itself measures
 * velocity. A wave with displacement amplitude D has velocity amplitude
 * 2πf·D, so the velocity sensitivity is the displacement one divided by 2πf.
 * That conversion is right at f and close to it within the flat band; it is
 * flagged as approximate.
 *
 * Accelerometers (m/s²) return null: their counts need integrating, not just
 * dividing, to become velocity.
 * @returns {{countsPerMps:number, approx:boolean}|null}
 */
export function velocitySensitivity(ch) {
  const info = sensitivityInfo(ch);
  if (info.kind === 'velocity') return { countsPerMps: info.countsPerUnit, approx: false };
  if (info.kind === 'displacement' && info.freqHz > 0) {
    return { countsPerMps: info.countsPerUnit / (2 * Math.PI * info.freqHz), approx: true };
  }
  return null;
}

/**
 * A trace's data (counts) converted to ground velocity in m/s, or null when the
 * channel's metadata can't give velocity. NaN gaps stay NaN.
 * @param {ArrayLike<number>} data counts
 * @param {object} ch channel metadata (see fdsn.js Channel)
 * @returns {{data:Float32Array, approx:boolean}|null}
 */
export function toVelocity(data, ch) {
  const v = velocitySensitivity(ch);
  if (!v) return null;
  const out = new Float32Array(data.length);
  for (let i = 0; i < data.length; i++) out[i] = data[i] / v.countsPerMps;
  return { data: out, approx: v.approx };
}

/**
 * A short-period seismometer ("geophone": a mass on a spring, with a coil), the sensor on
 * UU's EH channels: natural frequency about 1 Hz, damping 0.707 (UU's StationXML for NMU,
 * SUU, HEB, WCU, BCE, DBD and ELU). Below its natural frequency its output falls fast.
 */
export const GEOPHONE = Object.freeze({ f0: 1, damping: 0.707 });

/** Networks whose short-period sensors we have checked are about 1 Hz geophones (UU: S-13, L-4C, 18300). */
export const GEOPHONE_NETWORKS = Object.freeze(['UU']);

/**
 * The geophone model for a short-period channel (band code E or S with instrument code H:
 * "EH?", "SH?") of a network in GEOPHONE_NETWORKS, or null for any other channel: broadband
 * HH and BH sensors are flat where local quakes are, and other networks' short-period sensors
 * (a school's Raspberry Shake has a 4.5 Hz geophone) are not known to be these. The natural
 * frequency is the one the sensor's description names, if any ("Geotech S-13, 1.25 Hz
 * seismometer"), else GEOPHONE.f0; refHz is where the sensitivity is given (UU: 5 Hz).
 * @param {{net?:string, cha?:string, sensor?:string, sensitivityFreq?:number}} ch channel metadata
 *   (net: the station's network code)
 * @returns {{f0:number, damping:number, refHz:number}|null}
 */
export function geophoneModel(ch) {
  if (!GEOPHONE_NETWORKS.includes(ch?.net)) return null;
  if (!/^[ES]H/.test(String(ch?.cha || ''))) return null;
  const named = Number((/(\d+(?:\.\d+)?)\s*Hz\b/i.exec(ch?.sensor || '') || [])[1]);
  const ref = Number(ch?.sensitivityFreq);
  return {
    f0: named >= 0.5 && named <= 5 ? named : GEOPHONE.f0,
    damping: GEOPHONE.damping,
    refHz: ref > 0 ? ref : 5,
  };
}

/**
 * How a geophone scales ground velocity at frequency f (Hz), once its counts are divided by
 * the one-number sensitivity (given at refHz): s^2 / (s^2 + 2 h w0 s + w0^2) with s = i w,
 * divided by its size at refHz. Complex; negative f gives the complex conjugate. A 1 Hz
 * geophone with damping 0.707 gives 0.71 at 1 Hz and 0.97 at 2 Hz against 5 Hz.
 * @param {number} f
 * @param {{f0:number, damping:number, refHz:number}} g geophoneModel()
 * @returns {{re:number, im:number}}
 */
export function geophoneGain(f, { f0, damping, refHz }) {
  const raw = (x) => {
    const w = 2 * Math.PI * x;
    const w0 = 2 * Math.PI * f0;
    // -w^2 / (w0^2 - w^2 + 2i h w0 w)
    const a = w0 * w0 - w * w;
    const b = 2 * damping * w0 * w;
    const d = a * a + b * b;
    return d ? { re: (-w * w * a) / d, im: (w * w * b) / d } : { re: 0, im: 0 };
  };
  const g = raw(f);
  const ref = raw(refHz);
  const m = Math.hypot(ref.re, ref.im);
  return m ? { re: g.re / m, im: g.im / m } : { re: 0, im: 0 };
}

/**
 * A ground speed in m/s written with a sensible unit, e.g. 3.2e-6 -> "3.2 µm/s".
 * Small quakes far away move the ground by nanometres per second.
 */
export function formatVelocity(mps, digits = 2) {
  const a = Math.abs(mps);
  if (!Number.isFinite(a)) return '–';
  const units = [[1, 'm/s'], [1e-3, 'mm/s'], [1e-6, 'µm/s'], [1e-9, 'nm/s']];
  const [scale, label] = units.find(([s]) => a >= s) || units[units.length - 1];
  return `${Number((mps / scale).toPrecision(digits))} ${label}`;
}
