"""Check 8: rebuild the science page's Junction station table (Figure 3, junction-swings.csv, 'Make it')
from UUSS's amplitudes in qe-junction/uuss-magnitudes.json, with station coordinates gathered from every
sample's stations.json (the CSV itself is not in this copy). Mean of each station's two horizontal swings
(the page's convention), Richter's table (all rows, interpolated), no station corrections.
Run: /home/claude/sci/bin/python -I check8_junction_csv.py"""
import json, glob, math, numpy as np
from obspy.geodetics import gps2dist_azimuth
R = '/mnt/user-data/uploads/2026_11_Shake/docs/app/data/samples/'
coords = {}
for f in glob.glob(R + '*/stations.json'):
    for s in json.load(open(f)):
        if 'lat' in s: coords[(s.get('net', 'UU'), s['sta'])] = (s['lat'], s['lon'])
for f in glob.glob(R + '*/pair.json'):
    s = json.load(open(f))['station']; coords[(s['net'], s['sta'])] = (s['lat'], s['lon'])
E = json.load(open(R + 'qe-junction/event.json')); U = json.load(open(R + 'qe-junction/uuss-magnitudes.json'))
ns = {}; exec(open('/home/claude/review/magnitude/check3_uuss_internal.py').read().split('allcorr = []')[0], ns)
logA0 = ns['logA0']
stas = sorted(set((a['net'], a['sta']) for a in U['amplitudes']))
rows, missing = [], []
for k in stas:
    if k not in coords: missing.append(k); continue
    d = gps2dist_azimuth(E['lat'], E['lon'], *coords[k])[0] / 1000
    h = [a['swingMm'] for a in U['amplitudes'] if (a['net'], a['sta']) == k and not a['cha'].endswith('Z')]
    if 10 <= d <= 300 and h: rows.append((k[1], d, np.mean(h), math.sqrt(np.prod(h)) if len(h) == 2 else h[0]))
print('UUSS stations without coordinates here:', missing)
print('stations 10-300 km with coordinates:', len(rows))
d = np.array([r[1] for r in rows]); A = np.array([r[2] for r in rows]); G = np.array([r[3] for r in rows])
ml = np.log10(A) + np.array([logA0(x) for x in d]); mlg = np.log10(G) + np.array([logA0(x) for x in d])
p = np.polyfit(np.log10(d), np.log10(A), 1); res = np.log10(A) - np.polyval(p, np.log10(d))
print(f"median ML (arith mean swings) {np.median(ml):.3f}, (geo) {np.median(mlg):.3f}; within 0.3 of 3.30: {np.sum(abs(ml-3.3)<=0.3)}/{len(ml)}")
print(f"fit log A = {p[1]:.2f} {p[0]:+.3f} log d ; residual sd {np.std(res, ddof=2):.3f}")
print('max swing', A.max().round(1), 'min', A.min().round(3), '| high:', [(r[0], round(m, 2)) for r, m in zip(rows, ml) if m > 3.7])
