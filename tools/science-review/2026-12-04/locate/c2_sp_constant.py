"""Check 2: km of distance per second of S-P.

(a) k = Vp*Vs/(Vp-Vs) for the configured and textbook speeds.
(b) From the offline samples' UUSS analyst picks: pair P and S at the same station, compute
    epicentral (WGS84) and hypocentral distance (with and without station elevation) and the
    implied k = distance / (S-P).  Fit k through the origin (least squares), report scatter.
(c) Same with the computer S picks (computer-picks.json) paired with analyst P, for context.
"""
import json, math, pathlib
import numpy as np
from obspy.geodetics import gps2dist_azimuth

ROOT = pathlib.Path('/mnt/user-data/uploads/2026_11_Shake/docs/app/data/samples')

def k(vp, vs):
    return vp * vs / (vp - vs)

print('(a) k for configured speeds:')
for vp, vs in [(5.8, 3.3), (6.0, 3.5), (6.1, 3.5), (6.14, 3.41), (6.14, 3.67), (6.0, 6.0 / 3 ** 0.5)]:
    print(f'   Vp {vp:5.2f}  Vs {vs:5.3f}  Vp/Vs {vp/vs:5.3f}  k = {k(vp, vs):6.3f} km/s  (0.1 s -> {0.1*k(vp,vs):.2f} km)')

rows = []
for d in sorted(ROOT.iterdir()):
    if not (d / 'picks.json').exists():
        continue
    ev = json.load(open(d / 'event.json'))
    if d.name in ('qe-junction', 'uu80162166'):
        continue  # Junction: handled below from qe-junction (superset of uu80162166's picks)
    picks = json.load(open(d / 'picks.json'))
    stas = {s['sta']: s for s in json.load(open(d / 'stations.json'))}
    # qe-junction has the full analyst set; include it instead of uu80162166 for distance coverage
    comp = []
    if (d / 'computer-picks.json').exists():
        comp = json.load(open(d / 'computer-picks.json'))
    for src, plist in (('analyst', picks), ('computer', comp)):
        S = {p['sta']: p for p in plist if p['phase'] == 'S'}
        P = {p['sta']: p for p in picks if p['phase'] == 'P'}  # analyst P only
        for sta, s in S.items():
            if sta not in P or sta not in stas:
                continue
            st = stas[sta]
            sp = (s['timeMs'] - P[sta]['timeMs']) / 1000
            epi = gps2dist_azimuth(ev['lat'], ev['lon'], st['lat'], st['lon'])[0] / 1000
            z = ev['depthKm']
            hyp = math.hypot(epi, z)
            hyp_elev = math.hypot(epi, z + st.get('elevM', 0) / 1000)
            rows.append(dict(ev=ev['id'], name=d.name, type=ev.get('eventType', 'earthquake'), sta=sta, src=src,
                             sp=sp, epi=epi, z=z, hyp=hyp, hyp_elev=hyp_elev,
                             unc=(P[sta].get('uncertaintySec'), s.get('uncertaintySec'))))
# qe-junction separately (superset of uu80162166)
d = ROOT / 'qe-junction'
ev = json.load(open(d / 'event.json'))
picks = json.load(open(d / 'picks.json'))
comp = json.load(open(d / 'computer-picks.json'))
stas = {s['sta']: s for s in json.load(open(d / 'stations.json'))}
P = {p['sta']: p for p in picks if p['phase'] == 'P'}
for src, plist in (('analyst', picks), ('computer', comp)):
    for s in [p for p in plist if p['phase'] == 'S']:
        sta = s['sta']
        if sta not in P or sta not in stas:
            continue
        st = stas[sta]
        sp = (s['timeMs'] - P[sta]['timeMs']) / 1000
        epi = gps2dist_azimuth(ev['lat'], ev['lon'], st['lat'], st['lon'])[0] / 1000
        rows.append(dict(ev=ev['id'], name='qe-junction', type='earthquake', sta=sta, src=src, sp=sp, epi=epi,
                         z=ev['depthKm'], hyp=math.hypot(epi, ev['depthKm']),
                         hyp_elev=math.hypot(epi, ev['depthKm'] + st.get('elevM', 0) / 1000),
                         unc=(P[sta].get('uncertaintySec'), s.get('uncertaintySec'))))

print('\n(b) analyst S-P pairs in the offline samples (P and S both by UUSS analysts):')
print(f"{'sample':22s} {'sta':5s} {'S-P s':>6s} {'epi km':>7s} {'z km':>5s} {'hypo km':>7s} {'k_epi':>6s} {'k_hyp':>6s} {'k_hyp+elev':>10s} unc(P,S)")
A = [r for r in rows if r['src'] == 'analyst']
for r in sorted(A, key=lambda r: r['epi']):
    print(f"{r['name']:22s} {r['sta']:5s} {r['sp']:6.2f} {r['epi']:7.2f} {r['z']:5.1f} {r['hyp']:7.2f} "
          f"{r['epi']/r['sp']:6.2f} {r['hyp']/r['sp']:6.2f} {r['hyp_elev']/r['sp']:10.2f} {r['unc']}")

def fit(rs, key, label):
    x = np.array([r['sp'] for r in rs]); y = np.array([r[key] for r in rs])
    kk = (x @ y) / (x @ x)                           # through origin
    res = y - kk * x
    # free intercept
    A_ = np.vstack([x, np.ones_like(x)]).T
    (m, c), *_ = np.linalg.lstsq(A_, y, rcond=None)
    ks = y / x
    print(f'   {label:40s} n={len(rs):2d}  k(origin LSQ)={kk:5.2f}  rms resid={np.sqrt(np.mean(res**2)):5.2f} km  '
          f'k range {ks.min():.2f}-{ks.max():.2f}, median {np.median(ks):.2f}  | free intercept: slope {m:.2f}, intercept {c:+.1f} km')

print('\n   Fits (distance = k * (S-P)):')
EQ = [r for r in A if r['type'] == 'earthquake']
for key in ('epi', 'hyp', 'hyp_elev'):
    fit(EQ, key, f'analyst, earthquakes, {key}')
near = [r for r in EQ if 20 <= r['epi'] <= 80]
for key in ('epi', 'hyp'):
    fit(near, key, f'analyst, earthquakes 20-80 km, {key}')
J = [r for r in EQ if r['name'] == 'qe-junction']
fit(J, 'hyp', 'analyst, Junction only (3 stations), hyp')

print('\n(c) computer S picks (vertical channel) paired with analyst P, Junction:')
C = sorted([r for r in rows if r['src'] == 'computer' and r['name'] == 'qe-junction'], key=lambda r: r['epi'])
for r in C:
    print(f"   {r['sta']:5s} S-P {r['sp']:6.2f}  epi {r['epi']:7.2f}  k_hyp {r['hyp']/r['sp']:5.2f}")
if C:
    fit([r for r in C if r['epi'] > 80], 'hyp', 'computer S, Junction, >80 km')
json.dump(rows, open('/home/claude/review/locate/c2_rows.json', 'w'), indent=1)
