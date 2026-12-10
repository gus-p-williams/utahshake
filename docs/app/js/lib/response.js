// How a station turns ground motion into counts, at every frequency (its "response").
//
// units.js divides by one number, the sensitivity, which is right only in the sensor's
// flat band. To compare noise across frequencies (a noise spectrum, the PPSD), or a cheap
// sensor with a professional one, we need the response at each frequency. The station's
// metadata (FDSN StationXML) describes it as "poles and zeros": a few complex numbers that
// fix the shape of the curve. A 1 Hz geophone, for example, has two zeros at 0 and two poles
// near 1 Hz, so below 1 Hz its output falls by 100 for every 10× lower frequency.
//
// This reads the instrument sensitivity and every PolesZeros stage, and multiplies their
// shapes. Most stages are analog ("LAPLACE"): their poles and zeros are in radians per second
// or in hertz, and the curve is read at s = iω. A digital poles-and-zeros stage ("DIGITAL
// (Z-TRANSFORM)", a recursive filter in the digitizer) holds z-plane values instead: it is read
// on the unit circle, z = e^(iωΔt), with Δt from that stage's input sample rate (its
// Decimation block, else the channel's SampleRate). Digital FIR (Coefficients) stages are
// left out: they are flat until close to the Nyquist frequency (half the sample rate), so the
// result is good up to about 80% of it.
// Pure functions on strings and numbers (a small regex reader, no DOMParser), so it runs in
// the browser and in node --test.

const num = (block, tag) => {
  const m = new RegExp(`<${tag}(?:\\s[^>]*)?>\\s*([^<]*?)\\s*</${tag}>`).exec(block);
  return m ? Number(m[1]) : NaN;
};
const text = (block, tag) => {
  const m = new RegExp(`<${tag}(?:\\s[^>]*)?>\\s*([^<]*?)\\s*</${tag}>`).exec(block);
  return m ? m[1] : '';
};

/**
 * Read the response of ONE channel epoch from a StationXML document (as returned by
 * fdsnws/station with level=response for a single channel and time span).
 * @param {string} xml
 * @returns {{sensitivity:number, sensitivityFreq:number, inputUnits:string,
 *   stages: {hertz:boolean, digital:boolean, sampleRate:number, normFactor:number,
 *     zeros:number[][], poles:number[][]}[]}}
 *   sampleRate: a digital stage's input sample rate (NaN for analog stages)
 */
export function parseResponse(xml) {
  const channels = xml.match(/<Channel[\s>]/g) || [];
  if (channels.length !== 1) throw new Error(`parseResponse: expected one channel, found ${channels.length}`);
  const sensBlock = /<InstrumentSensitivity>([\s\S]*?)<\/InstrumentSensitivity>/.exec(xml);
  if (!sensBlock) throw new Error('parseResponse: no InstrumentSensitivity');
  const s = sensBlock[1];
  const inputUnits = text(/<InputUnits>([\s\S]*?)<\/InputUnits>/.exec(s)?.[1] || '', 'Name');
  const channelRate = num(xml, 'SampleRate');
  // Each <Stage> holds at most one PolesZeros block, and a digital stage's Decimation block.
  const stageBlocks = [...xml.matchAll(/<Stage[\s>][\s\S]*?<\/Stage>/g)].map(([b]) => b);
  const stages = [];
  for (const sb of stageBlocks.length ? stageBlocks : [xml]) {
    for (const [b] of sb.matchAll(/<PolesZeros[\s>][\s\S]*?<\/PolesZeros>/g)) {
      const complex = (tag) => [...b.matchAll(new RegExp(`<${tag}[\\s>][\\s\\S]*?</${tag}>`, 'g'))]
        .map(([z]) => [num(z, 'Real'), num(z, 'Imaginary')]);
      const type = text(b, 'PzTransferFunctionType');
      const digital = /DIGITAL/i.test(type);
      let sampleRate = NaN;
      if (digital) {
        const dec = /<Decimation>([\s\S]*?)<\/Decimation>/.exec(sb);
        sampleRate = dec ? num(dec[1], 'InputSampleRate') : channelRate;
        if (!(sampleRate > 0)) throw new Error('parseResponse: a digital poles-and-zeros stage needs a sample rate');
      }
      stages.push({
        hertz: /LAPLACE \(HERTZ\)/i.test(type),
        digital,
        sampleRate,
        normFactor: num(b, 'NormalizationFactor'),
        zeros: complex('Zero'),
        poles: complex('Pole'),
      });
    }
  }
  return { sensitivity: num(s, 'Value'), sensitivityFreq: num(s, 'Frequency'), inputUnits, stages };
}

/**
 * |Π(x − zero) / Π(x − pole)| for all stages at frequency f, without gains: x = iω for an
 * analog stage (ω in rad/s, or f itself for a stage in hertz), x = e^(i·2πf/sampleRate) on
 * the unit circle for a digital one. (Written with z⁻¹, as digitizers often are, the size is
 * the same: |1 − q·z⁻¹| = |z − q| when |z| = 1.)
 */
function shape(stages, f) {
  let m = 1;
  for (const st of stages) {
    let xr = 0;
    let xi = st.hertz ? f : 2 * Math.PI * f;
    if (st.digital) {
      const a = (2 * Math.PI * f) / st.sampleRate;
      xr = Math.cos(a);
      xi = Math.sin(a);
    }
    for (const [re, im] of st.zeros) m *= Math.hypot(xr - re, xi - im);
    for (const [re, im] of st.poles) m /= Math.hypot(xr - re, xi - im);
  }
  return m;
}

/**
 * Size of the response at frequency f: counts per unit of the input (for a velocity
 * sensor, counts per m/s). Scaled so that it equals the stated sensitivity at the
 * sensitivity's frequency.
 * @param {ReturnType<typeof parseResponse>} resp
 * @param {number} freqHz
 */
export function responseAmplitude(resp, freqHz) {
  return (resp.sensitivity * shape(resp.stages, freqHz)) / shape(resp.stages, resp.sensitivityFreq);
}
