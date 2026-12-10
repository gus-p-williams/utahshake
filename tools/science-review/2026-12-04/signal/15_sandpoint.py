"""Check 7 (far field): Sand Point (M7.3) at SGU. iasp91 incidence angles, P/S partition on Z vs R+T,
Love (T) and Rayleigh (Z) peak times, and the sense of Rayleigh particle motion (retrograde?)."""
import json, os, sys, numpy as np
from scipy import signal
from obspy import read, UTCDateTime
from obspy.geodetics import gps2dist_azimuth, kilometer2degrees
from obspy.signal.rotate import rotate_ne_rt
from obspy.taup import TauPyModel
ROOT = sys.argv[1] if len(sys.argv) > 1 else '/mnt/user-data/uploads/2026_11_Shake/docs/app/data/samples'
d = os.path.join(ROOT, 'qe-sand-point')
ev = json.load(open(os.path.join(d, 'event.json'))); sta = next(s for s in json.load(open(os.path.join(d, 'stations.json'))) if s['sta'] == 'SGU')
dist, az, baz = gps2dist_azimuth(ev['lat'], ev['lon'], sta['lat'], sta['lon'])
deg = kilometer2degrees(dist / 1000)
print(f"SGU: {dist/1000:.0f} km, {deg:.1f} deg, back-azimuth {baz:.1f}")
m = TauPyModel('iasp91')
for a in m.get_travel_times(ev['depthKm'], deg, ['P', 'S']):
    print(f'  iasp91 {a.name}: {a.time:.0f} s ({int(a.time//60)}:{a.time%60:04.1f}), incidence {a.incident_angle:.1f} deg from vertical')
t0 = UTCDateTime(ev['timeMs'] / 1000)
st = read(os.path.join(d, 'waveforms.mseed')).select(station='SGU'); st.merge(method=1, fill_value=0)
for tr in st:
    tr.detrend('demean'); tr.taper(0.05); tr.data = tr.data / next(c['sensitivity'] for c in sta['channels'] if c['cha'] == tr.stats.channel)
st.trim(max(tr.stats.starttime for tr in st), min(tr.stats.endtime for tr in st))
Z, N, E = (st.select(channel='HH' + c)[0] for c in 'ZNE')
fs = Z.stats.sampling_rate; tz = Z.stats.starttime - t0
def bp(x, lo, hi, zp=False):
    sos = signal.butter(4, [lo, hi], 'band', fs=fs, output='sos')
    return signal.sosfiltfilt(sos, x) if zp else signal.sosfilt(sos, x)
z = bp(Z.data, 0.05, 0.5); n = bp(N.data, 0.05, 0.5); e = bp(E.data, 0.05, 0.5)
r, t = rotate_ne_rt(n, e, baz)
idx = lambda s: int(round((s - tz) * fs))
rms = lambda x, a, b: np.sqrt(np.mean(x[idx(a):idx(b)] ** 2))
for name, ta in [('P (computer pick 6:59)', 6*60+59), ('S (computer pick 12:47)', 12*60+47)]:
    h = np.sqrt(rms(r, ta, ta+60)**2 + rms(t, ta, ta+60)**2)
    print(f'  {name}: first minute RMS Z {rms(z, ta, ta+60):.2e}, R+T {h:.2e} m/s; Z/(R+T) {rms(z, ta, ta+60)/h:.2f}, (R+T)/Z {h/rms(z, ta, ta+60):.2f}')
for name, x in [('T', t), ('Z', z), ('R', r)]:
    i = np.argmax(np.abs(signal.hilbert(x)) * (np.arange(len(x)) > idx(15*60)))
    tt = tz + i / fs; print(f'  envelope peak of {name} (0.05-0.5 Hz): {int(tt//60)}:{tt%60:04.1f}')
# Rayleigh sense of motion: displacement, 0.03-0.1 Hz (zero-phase so no relative shift is added), R positive away
zd = bp(np.cumsum(Z.data) / fs, 0.03, 0.1, zp=True); nd = bp(np.cumsum(N.data) / fs, 0.03, 0.1, zp=True); ed = bp(np.cumsum(E.data) / fs, 0.03, 0.1, zp=True)
rd, _ = rotate_ne_rt(nd, ed, baz)
a, b = idx(19*60+0), idx(20*60+30)
zz, rr = zd[a:b], rd[a:b]
# R lagged against Z: lag at which corr(R(t), Z(t+L)) peaks; retrograde (with R + away) => Z peaks ~T/4 AFTER R
lags = np.arange(-1000, 1001); cc = [np.corrcoef(rr[1000:-1000], zz[1000+L:len(zz)-1000+L])[0, 1] for L in lags]
L = lags[int(np.argmax(cc))] / fs
f, P = signal.periodogram(zz, fs); fpk = f[np.argmax(P)]
print(f'  Rayleigh (19:00-20:30, 0.03-0.1 Hz displacement): dominant period {1/fpk:.1f} s; Z peaks {L:+.1f} s after R ({L*fpk*360:+.0f} deg)')
# signed area of the R-Z loop: >0 counter-clockwise in (x = R toward 'away', y = up)
area = 0.5 * np.sum(rr[:-1] * zz[1:] - rr[1:] * zz[:-1])
print(f'  signed area in (R=away, Z=up) plane: {area:+.3e} ({"counter-clockwise" if area > 0 else "clockwise"} with away to the RIGHT)')
vel_at_top = np.mean(np.gradient(rr)[signal.find_peaks(zz, distance=int(10*fs))[0]])
print(f'  mean R velocity at Z crests: {vel_at_top:+.2e} (negative = toward the quake = retrograde)')
