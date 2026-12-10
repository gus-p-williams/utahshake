"""Independent (scipy/obspy) recomputation of numbers the docs quote from the offline samples:
(B) high/low notes (8-20 / 1-5 Hz) and P/S; quake/noise in a band; spectrogram peak notes;
(C) direction from P motion, compared with obspy's polarization (flinn) and true back-azimuth.
Processing mirrors the app: demean, 5% cosine taper, causal 4th-order Butterworth band-pass
(scipy.signal.butter + sosfilt), Hann-windowed amplitude spectrum."""
import json, os, sys, numpy as np
from scipy import signal
from obspy import read, UTCDateTime, Stream
from obspy.geodetics import gps2dist_azimuth
from obspy.signal.polarization import flinn
ROOT = sys.argv[1] if len(sys.argv) > 1 else '/mnt/user-data/uploads/2026_11_Shake/docs/app/data/samples'

def load(d):
    j = lambda f: json.load(open(os.path.join(ROOT, d, f)))
    ev = j('event.json'); sm = j('sample.json'); sta = j('stations.json'); pk = j('picks.json')
    cp = j('computer-picks.json') if os.path.exists(os.path.join(ROOT, d, 'computer-picks.json')) else []
    t0 = UTCDateTime(ev['timeMs'] / 1000)
    st = read(os.path.join(ROOT, d, 'waveforms.mseed'))
    st.trim(t0 - sm['window']['preSec'], t0 + sm['window']['postSec'])
    st.merge(method=1, fill_value=None)
    return ev, sta, pk, cp, t0, st

def pick(pk, cp, sta, phase):
    a = [p for p in pk if p['sta'] == sta and p['phase'] == phase]
    if a: return a[0]['timeMs'] / 1000, 'analyst'
    c = [p for p in cp if p['sta'] == sta and p['phase'] == phase]
    if c: return c[0]['timeMs'] / 1000, 'computer'
    return None, None

def app_filter(x, fs, lo, hi):
    y = np.asarray(x, float) - np.mean(x)
    n = len(y); w = int(np.floor(n * 0.05))
    if w: tap = 0.5 * (1 - np.cos(np.pi * np.arange(w) / w)); y[:w] *= tap; y[n - w:] *= tap[::-1]
    hi = min(hi, 0.9 * fs / 2)
    return signal.sosfilt(signal.butter(4, [lo, hi], 'band', fs=fs, output='sos'), y)

def amp_spec(x, fs):
    x = x - x.mean(); n = len(x); w = np.hanning(n); nfft = 1 << int(np.ceil(np.log2(n)))
    X = np.fft.rfft(x * w, nfft); a = 2 * np.abs(X) / w.sum(); a[0] /= 2; a[-1] /= 2
    return np.fft.rfftfreq(nfft, 1 / fs), a

def zchan(st, s):
    for c in ('HHZ', 'EHZ', 'BHZ'):
        t = st.select(station=s, channel=c)
        if t: return t[0]
print('== B: high/low notes (8-20 Hz / 1-5 Hz) and P/S, scipy re-implementation')
for d, stas in [('qe-junction', ['MTPU', 'SGU', 'LIUT', 'BGU', 'SUU', 'TMU']), ('qe-leamington-blast', ['SUU', 'LEVU', 'FLU', 'NLU', 'WCU']), ('qe-leamington-quake', ['SUU', 'LEVU', 'FLU', 'NLU', 'WCU'])]:
    ev, sta, pk, cp, t0, st = load(d)
    for s in stas:
        tr = zchan(st, s)
        if tr is None: print(f'  {d} {s}: no Z'); continue
        info = next(x for x in sta if x['sta'] == s); fs = tr.stats.sampling_rate
        P, _ = pick(pk, cp, s, 'P'); S, sw = pick(pk, cp, s, 'S')
        p = (P - t0.timestamp) if P else info['distKm'] / 6.1
        sS = (S - t0.timestamp) if S else p + info['distKm'] / 3.45 - info['distKm'] / 6.1
        start = tr.stats.starttime - t0
        y = app_filter(tr.data.astype(float), fs, 1, min(20, 0.45 * fs))
        i = lambda t: max(0, min(len(y), int(round((t - start) * fs))))
        f, a = amp_spec(y[i(p - 0.5):i(sS + 15)], fs)
        hf = a[(f >= 8) & (f <= 20)].mean() / a[(f >= 1) & (f <= 5)].mean()
        ps = np.abs(y[i(p):i(p + 2)]).max() / np.abs(y[i(sS):i(sS + 4)]).max()
        # robustness: the same with a zero-phase filter (sosfiltfilt) instead of causal
        y0 = np.asarray(tr.data, float) - tr.data.mean()
        y0 = signal.sosfiltfilt(signal.butter(4, [1, min(20, 0.45 * fs)], 'band', fs=fs, output='sos'), y0)
        f2, a2 = amp_spec(y0[i(p - 0.5):i(sS + 15)], fs)
        hf0 = a2[(f2 >= 8) & (f2 <= 20)].mean() / a2[(f2 >= 1) & (f2 <= 5)].mean()
        print(f'  {d:20s} {s:5s} {info["distKm"]:6.0f} km  high/low {hf:.3f} (zero-phase {hf0:.3f})  P/S {ps:.2f}  [S {"pick" if S else "expected"}]')

print('== B: quake / noise in a band (RMS ratio, signal 10 s from P, noise up to 9 s before P)')
ev, sta, pk, cp, t0, st = load('qe-junction')
for s in ['MTPU', 'TMU', 'BGU']:
    tr = zchan(st, s); fs = tr.stats.sampling_rate; start = tr.stats.starttime - t0; dur = tr.stats.npts / fs
    P, _ = pick(pk, cp, s, 'P'); p = P - t0.timestamp
    out = []
    for lo, hi in [(1, 5), (1, 8), (8, 20), (15, 40), (1, 25)]:
        y = app_filter(tr.data.astype(float), fs, lo, hi)
        def rms_win(a, b):
            seg = y[int(round(a * fs)):int(round(b * fs))]; return np.sqrt(np.mean((seg - seg.mean()) ** 2))
        sig = rms_win(p - start, p - start + 10); noi = rms_win(max(0.06 * dur, p - start - 9), p - start - 0.5)
        out.append(f'{lo}-{hi} Hz: {sig / noi:.1f}')
    print(f'  {s}: ' + ', '.join(out))

print('== Frequencies Figure 1: strongest note in 2.56 s windows at MTPU (raw HHZ, Hann, PSD)')
tr = zchan(st, 'MTPU'); fs = tr.stats.sampling_rate; start = tr.stats.starttime - t0
P, _ = pick(pk, cp, 'MTPU', 'P'); S, _ = pick(pk, cp, 'MTPU', 'S'); p = P - t0.timestamp; sS = S - t0.timestamp
for name, t in [('noise (P-4 s)', p - 4), ('P', p), ('S', sS)]:
    i0 = int(round((t - start) * fs)); x = tr.data[i0:i0 + 256].astype(float); x -= x.mean()
    ff, Pxx = signal.periodogram(x, fs, window='hann'); k = np.argmax(Pxx[1:]) + 1
    print(f'  window starting at {name}: strongest {ff[k]:.2f} Hz')
print(f'  MTPU S - P = {sS - p:.2f} s')

print('== C: direction from the first 0.5 s of P (1-5 Hz), app-style 2-D PCA vs obspy flinn (3-D)')
for d, stas in [('qe-kenilworth', ['TMU', 'MPU', 'CVRU', 'BSUT']), ('qe-junction', ['MTPU', 'TCRU', 'FOR1', 'SGU', 'TMU']), ('qe-magna', ['SPU', 'BGU'])]:
    ev, sta, pk, cp, t0, st = load(d)
    for s in stas:
        info = next(x for x in sta if x['sta'] == s)
        chans = {c['cha'][-1]: c for c in info['channels']}
        trs = {k: st.select(station=s, channel='??' + k) for k in chans}
        if any(not v for v in trs.values()) or len(trs) < 3: print('  ', s, 'missing comps'); continue
        fs = trs['Z'][0].stats.sampling_rate
        n0 = min(len(v[0].data) for v in trs.values())
        comp = {k: app_filter(v[0].data[:n0].astype(float), fs, 1, 5) for k, v in trs.items()}
        # rotate 1/2 channels if present
        if '1' in comp:
            a1, a2 = np.radians(chans['1']['azimuth']), np.radians(chans['2']['azimuth'])
            N = comp['1'] * np.cos(a1) + comp['2'] * np.cos(a2); E = comp['1'] * np.sin(a1) + comp['2'] * np.sin(a2)
        else: N, E = comp['N'], comp['E']
        Z = comp['Z'] * (-1 if chans['Z']['dip'] > 0 else 1)
        P, who = pick(pk, cp, s, 'P'); start = trs['Z'][0].stats.starttime - t0
        i = int(round((P - t0.timestamp - start) * fs)); a, b = i - int(round(0.05 * fs)), i + int(round(0.5 * fs))
        n_, e_, z_ = N[a:b] - N[a:b].mean(), E[a:b] - E[a:b].mean(), Z[a:b] - Z[a:b].mean()
        C = np.cov(np.vstack([e_, n_]), bias=True); wv, V = np.linalg.eigh(C); v = V[:, 1]
        axis = np.degrees(np.arctan2(v[0], v[1])) % 180
        h = n_ * np.cos(np.radians(axis)) + e_ * np.sin(np.radians(axis))
        corr = np.sum(z_ * h) / np.sqrt(np.sum(z_ ** 2) * np.sum(h ** 2))
        baz = (axis + 180) % 360 if corr > 0 else axis
        lin = 1 - wv[0] / wv[1]
        inc = np.degrees(np.arctan2(np.sqrt(np.sum(h ** 2)), np.sqrt(np.sum(z_ ** 2))))
        # obspy flinn on the same window (3-D; azimuth of the main axis, 0-360 from north)
        stw = Stream()
        for k, arr in (('Z', z_), ('N', n_), ('E', e_)):
            t = trs['Z'][0].copy(); t.data = arr.copy(); t.stats.channel = 'HH' + k; stw += t
        az_f, inc_f, rect, plan = flinn(stw)
        _, az_ev_sta, baz_true = gps2dist_azimuth(ev['lat'], ev['lon'], info['lat'], info['lon'])
        err = (baz - baz_true + 540) % 360 - 180
        print(f'  {d:14s} {s:5s} {info["distKm"]:5.0f} km  true baz {baz_true:6.1f}  est {baz:6.1f} (err {err:+6.1f})  '
              f'lin {lin:.2f} up/away {abs(corr):.2f} incid {inc:4.1f}  | flinn az {az_f:6.1f} incid {inc_f:5.1f} rect {rect:.2f}  [P {who}]')
