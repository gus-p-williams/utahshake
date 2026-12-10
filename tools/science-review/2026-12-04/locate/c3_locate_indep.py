"""Check 3b: independent locators (scipy least squares, WGS84 distances) for the Junction quake.

(i)  S-P circles (same data and misfit idea as locate.js, but continuous least squares on the
     ellipsoid) -> should reproduce locate.js's 5.5 km offset.
(ii) P arrival times at all analyst-picked stations (qe-junction: 15 P picks), unknowns
     lat, lon, origin time (depth fixed or free), homogeneous Vp: what "professionals" do,
     in its simplest form.
(iii) P + S arrival times jointly (Vp, Vs fixed), unknowns lat, lon, t0.
"""
import json, math
import numpy as np
from scipy.optimize import least_squares
from obspy.geodetics import gps2dist_azimuth

D = '/mnt/user-data/uploads/2026_11_Shake/docs/app/data/samples/qe-junction'
ev = json.load(open(f'{D}/event.json'))
stas = {s['sta']: s for s in json.load(open(f'{D}/stations.json'))}
picks = json.load(open(f'{D}/picks.json'))
P = {p['sta']: (p['timeMs'] - ev['timeMs']) / 1000 for p in picks if p['phase'] == 'P'}
S = {p['sta']: (p['timeMs'] - ev['timeMs']) / 1000 for p in picks if p['phase'] == 'S'}
lat0, lon0 = ev['lat'], ev['lon']

def epi(lat, lon, sta):
    s = stas[sta]
    return gps2dist_azimuth(lat, lon, s['lat'], s['lon'])[0] / 1000

def err_km(lat, lon):
    return gps2dist_azimuth(lat, lon, lat0, lon0)[0] / 1000

print('Official:', lat0, lon0, 'depth', ev['depthKm'])
print('P picks (s after origin):', {k: round(v, 2) for k, v in sorted(P.items(), key=lambda kv: kv[1])})

# (i) S-P circles
def sp_loc(k, z, start=(38.6, -112.0)):
    sp = {s: S[s] - P[s] for s in S if s in P}
    def res(x):
        return [math.hypot(epi(x[0], x[1], s), z) - k * sp[s] for s in sp]
    best = None
    for la in np.linspace(37.9, 38.7, 5):
        for lo in np.linspace(-112.8, -111.8, 5):
            r = least_squares(res, [la, lo])
            if best is None or r.cost < best.cost:
                best = r
    return best
print('\n(i) S-P circles, scipy least squares, WGS84:')
for k, z in [(7.656, 8), (7.656, 3.96), (8.4, 8), (7.40, 8)]:
    r = sp_loc(k, z)
    print(f'   k={k:5.3f} z={z:4.1f}: {r.x[0]:.4f}, {r.x[1]:.4f}  error {err_km(*r.x):5.2f} km  rms {math.sqrt(2*r.cost/3):.2f} km')

# (ii) P-only locator
def p_loc(v, z=None, stations=None):
    st = stations or sorted(P)
    def res(x):
        zz = x[3] if z is None else z
        return [x[2] + math.hypot(epi(x[0], x[1], s), zz) / v - P[s] for s in st]
    x0 = [38.5, -112.1, 0.0] + ([5.0] if z is None else [])
    lb = [36, -114, -10] + ([0] if z is None else [])
    ub = [40, -110, 10] + ([30] if z is None else [])
    r = least_squares(res, x0, bounds=(lb, ub))
    return r, st
print('\n(ii) P arrival times only (homogeneous Vp), unknowns lat, lon, t0 [, depth]:')
near = [s for s in P if epi(lat0, lon0, s) <= 100]
for v, z, st, lab in [(6.1, 3.96, near, '<=100 km'), (6.1, None, near, '<=100 km'),
                      (5.8, 3.96, near, '<=100 km'), (6.1, 3.96, None, 'all 15')]:
    r, used = p_loc(v, z, st)
    zz = r.x[3] if z is None else z
    print(f'   Vp {v} depth {"free" if z is None else z} ({lab}, n={len(used)}): {r.x[0]:.4f}, {r.x[1]:.4f}  '
          f'error {err_km(r.x[0], r.x[1]):5.2f} km  t0 {r.x[2]:+.2f} s  depth {zz:.1f} km  rms {math.sqrt(2*r.cost/len(used)):.2f} s')

# (iii) joint P+S arrival times
print('\n(iii) P + S arrival times jointly, unknowns lat, lon, t0 (depth fixed):')
for vp, vs, z in [(6.1, 3.5, 3.96), (5.8, 3.3, 3.96), (6.1, 6.1 / 1.74, 3.96)]:
    def res(x):
        out = [x[2] + math.hypot(epi(x[0], x[1], s), z) / vp - P[s] for s in near]
        out += [x[2] + math.hypot(epi(x[0], x[1], s), z) / vs - S[s] for s in S]
        return out
    r = least_squares(res, [38.5, -112.1, 0.0])
    print(f'   Vp {vp} Vs {vs:.3f}: {r.x[0]:.4f}, {r.x[1]:.4f} error {err_km(r.x[0], r.x[1]):5.2f} km t0 {r.x[2]:+.2f} s')

# Apparent P speed and intercept from analyst P picks within 100 km (as the doc's 6.13 +- 0.12, t_i 0.5 s)
d = np.array([epi(lat0, lon0, s) for s in near]); t = np.array([P[s] for s in near])
A = np.vstack([d, np.ones_like(d)]).T
(m, c), res_, *_ = np.linalg.lstsq(A, t, rcond=None)
n = len(d); s2 = np.sum((t - A @ [m, c]) ** 2) / (n - 2)
se_m = math.sqrt(s2 / np.sum((d - d.mean()) ** 2))
print(f'\nP line within 100 km (n={n}): v = {1/m:.3f} +- {se_m/m**2:.3f} km/s, intercept {c:.2f} s; 100 km takes {100*m:.2f} s')
