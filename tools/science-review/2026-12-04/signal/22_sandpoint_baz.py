"""Check: teacher card says Sand Point in C at SGU (0.3-2 Hz, window P-1 to P+5 s at the iasp91 P time)
gives 334 deg against the true 312 deg."""
import numpy as np, json, os
from obspy.taup import TauPyModel
from obspy.geodetics import kilometer2degrees
src = open('/home/claude/review/signal/07_realdata.py').read().split("print('== B: high/low")[0]
exec(src)
d = os.path.join(ROOT, 'qe-sand-point'); ev = json.load(open(os.path.join(d, 'event.json')))
info = next(s for s in json.load(open(os.path.join(d, 'stations.json'))) if s['sta'] == 'SGU')
t0 = UTCDateTime(ev['timeMs'] / 1000)
st = read(os.path.join(d, 'waveforms.mseed')).select(station='SGU'); st.merge(method=1, fill_value=None)
dist, _, baz_true = gps2dist_azimuth(ev['lat'], ev['lon'], info['lat'], info['lon'])
P = TauPyModel('iasp91').get_travel_times(ev['depthKm'], kilometer2degrees(dist / 1000), ['P'])[0].time
fs = 100; n0 = min(len(t.data) for t in st); start = st[0].stats.starttime - t0
c = {t.stats.channel[-1]: app_filter(t.data[:n0].astype(float), fs, 0.3, 2) for t in st}
for dP in [0, -3, 3, 415.882 - P]:
    a, b = int(round((P + dP - 1 - start) * fs)), int(round((P + dP + 5 - start) * fs))
    z, n, e = (c[k][a:b] - c[k][a:b].mean() for k in 'ZNE')
    C = np.cov(np.vstack([e, n]), bias=True); w, V = np.linalg.eigh(C); v = V[:, 1]
    ax = np.degrees(np.arctan2(v[0], v[1])) % 180; h = n * np.cos(np.radians(ax)) + e * np.sin(np.radians(ax))
    corr = np.sum(z * h) / np.sqrt(np.sum(z**2) * np.sum(h**2)); baz = (ax + 180) % 360 if corr > 0 else ax
    print(f'P (iasp91 {P:.1f} s) {dP:+.2f} s: estimate {baz:.0f} deg, true {baz_true:.0f} deg; linearity {1-w[0]/w[1]:.2f}, up/away {abs(corr):.2f}')
