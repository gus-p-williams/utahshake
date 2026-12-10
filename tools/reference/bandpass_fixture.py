"""Reference gains for tests/bandpass-reference.test.js, straight from scipy.

The apps band-pass every seismogram with docs/app/js/data/filters.js: seisplotjs's
Butterworth design of order 4 (8 poles as a band-pass), run forward in time only
(causal), with the top edge held to at most 90% of the Nyquist frequency. This script
designs the same filter with scipy.signal.butter and saves its gain and phase at the
band's corners, one octave outside them and in the middle, for the sample rates the
apps meet (100 samples/s for most UU and Raspberry Shake channels, 40 and 20 for broadband
"BH" channels and Quake Explorer's distant-quake records, 200 for a few stations).
The test then runs the app's own filteredData on long sine waves and checks that each
one comes out with this gain and phase.

Writes tests/fixtures/bandpass-scipy.json. Needs numpy and scipy. From the repository root:

    python tools/reference/bandpass_fixture.py

then `npm test` (or `node --test tests/bandpass-reference.test.js`).
"""
import json
import math
import pathlib

import numpy as np
import scipy
from scipy import signal

ORDER = 4  # createButterworth(4, BAND_PASS, ...) in filters.js = scipy butter(4, [lo, hi], "band")

# (sample rate, low edge, high edge): the apps' presets (config.js FILTERS, Quake Explorer's
# bands) at the sample rates they meet. The last case has its top edge held to 90% of the
# Nyquist frequency (10 Hz on a 20 samples/s record becomes 9 Hz), as filters.js does.
CASES = [
    (100, 1, 10), (100, 2, 8), (100, 1, 5), (100, 8, 20), (100, 0.5, 2),
    (40, 1, 10), (40, 1, 5),
    (200, 1, 10),
    (20, 0.02, 1),
    (20, 1, 10),
]


def test_freqs(fs, lo, hi):
    """Corners, one octave out on each side (if below 95% of Nyquist), the middle, and 15 Hz
    and 20 Hz for 1-10 Hz (numbers quoted on the Frequencies page)."""
    nyq = fs / 2
    fr = [lo / 2, lo, math.sqrt(lo * hi), hi]
    if 2 * hi < 0.95 * nyq:
        fr.append(2 * hi)
    if (lo, hi) == (1, 10):
        fr += [f for f in (15, 20) if f < 0.95 * nyq]
    return sorted(set(round(f, 6) for f in fr))


def main():
    rows = []
    for fs, lo, hi in CASES:
        hi_used = min(hi, 0.9 * fs / 2)
        sos = signal.butter(ORDER, [lo, hi_used], btype="band", fs=fs, output="sos")
        freqs = test_freqs(fs, lo, hi_used)
        _, h = signal.sosfreqz(sos, worN=np.array(freqs), fs=fs)
        rows.append({
            "sampleRate": fs, "lo": lo, "hi": hi, "hiUsed": round(hi_used, 6),
            "poles": int(len(signal.sos2zpk(sos)[1])),
            "points": [
                {"freq": f, "gain": round(float(abs(x)), 8), "phaseDeg": round(float(np.degrees(np.angle(x))), 4)}
                for f, x in zip(freqs, h)
            ],
        })
    out = {
        "about": "Gain |H| and phase (degrees) of scipy.signal.butter(4, [lo, hiUsed], 'band', fs) "
                 "at chosen frequencies, applied causally (sosfreqz), for tests/bandpass-reference.test.js. "
                 "hiUsed = min(hi, 0.9 * Nyquist), as docs/app/js/data/filters.js. "
                 "Made by tools/reference/bandpass_fixture.py.",
        "scipy": scipy.__version__,
        "cases": rows,
    }
    root = pathlib.Path(__file__).resolve().parents[2]
    path = root / "tests" / "fixtures" / "bandpass-scipy.json"
    path.parent.mkdir(exist_ok=True)
    path.write_text(json.dumps(out, indent=1) + "\n", encoding="utf-8")
    print(f"wrote {path}")
    for r in rows:
        pts = ", ".join(f"{p['freq']:g} Hz {p['gain']:.4f}" for p in r["points"])
        print(f"  {r['sampleRate']:>3}/s {r['lo']}-{r['hiUsed']:g} Hz ({r['poles']} poles): {pts}")


if __name__ == "__main__":
    main()
