"""Check 7b: Magna Pg as t = delay + sqrt(d^2 + h^2)/v (h = 11.9 km) fitted to the same 11 near
first arrivals the two-line fit uses (analyst, then computer snr>=8; distance <= 128 km)."""
import json, math
import numpy as np
from scipy.optimize import least_squares
R = '/mnt/user-data/uploads/2026_11_Shake/docs/app/data/samples/qe-magna'
ev = json.load(open(f'{R}/event.json')); st = {s['sta']: s['distKm'] for s in json.load(open(f'{R}/stations.json'))}
an = [p for p in json.load(open(f'{R}/picks.json')) if p['phase'].upper().startswith('P')]
co = [p for p in json.load(open(f'{R}/computer-picks.json')) if p['phase'] == 'P' and p['snr'] >= 8]
t = {}
for p in an: t.setdefault(p['sta'], (p['timeMs'] - ev['timeMs']) / 1000)
for p in co: t.setdefault(p['sta'], (p['timeMs'] - ev['timeMs']) / 1000)
pts = sorted((st[s], v) for s, v in t.items() if s in st and st[s] <= 130)
d = np.array([p[0] for p in pts]); tt = np.array([p[1] for p in pts]); h = 11.9
r = least_squares(lambda x: x[0] + np.sqrt(d**2 + h**2) / x[1] - tt, [0.5, 6.0])
dly, v = r.x
v2, ti = 7.78, 6.17
H = lambda ti_, v1: ((ti_ * v1) / math.sqrt(1 - (v1 / v2) ** 2) + h) / 2
print(f'n={len(d)} ({d.min():.0f}-{d.max():.0f} km): delay {dly:.2f} s, v {v:.2f} km/s, rms {np.sqrt(np.mean(r.fun**2)):.2f} s')
print(f'crust with this v1 and ti - delay: {H(ti - dly, v):.1f} km (no correction, v1=6.17: {H(ti, 6.17):.1f}; doc 1.2 s correction: {H(ti-1.2, 6.17):.1f})')
