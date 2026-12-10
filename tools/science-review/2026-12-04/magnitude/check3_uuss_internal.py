"""Check 3: UUSS's own published numbers (uuss-magnitudes.json, from ComCat QuakeML).

(a) Is UUSS's event ML the mean of its weighted station values?
(b) Weight-0 channels: stationML - log10(AML/2 in mm) - Richter(epicentral) should be 0 if UUSS
    halves the stored peak-to-peak and uses Richter's table with no correction; compare with
    hypocentral distance and with the Hutton & Boore curve.
(c) Weighted channels: the implied station correction, its mean (does it cancel the
    +0.13 of a 2800-magnification simulation?).
(d) Spread of UUSS's corrected station values (teacher notes: "about +-0.25"), and of the app's
    uncorrected values (science page: "about 0.3 either way").
Run: /home/claude/sci/bin/python -I check3_uuss_internal.py
"""
import json, math, numpy as np
R = '/mnt/user-data/uploads/2026_11_Shake/docs/app/data/samples/'
D = json.load(open('/home/claude/review/magnitude/out/code_dump.json'))
TABLE = [(0,1.4),(5,1.4),(10,1.5),(15,1.6),(20,1.7),(25,1.9),(30,2.1),(35,2.3),(40,2.4),(45,2.5),(50,2.6),
 (55,2.7),(60,2.8),(65,2.8),(70,2.8),(80,2.9),(85,2.9),(90,3.0),(95,3.0),(100,3.0),(110,3.1),(120,3.1),
 (130,3.2),(140,3.2),(150,3.3),(160,3.3),(170,3.4),(180,3.4),(190,3.5),(200,3.5),(210,3.6),(220,3.65),
 (230,3.7),(240,3.7),(250,3.8),(260,3.8),(270,3.9),(280,3.9),(290,4.0),(300,4.0),(310,4.1),(320,4.1),
 (330,4.2),(340,4.2),(350,4.3),(360,4.3),(370,4.3),(380,4.4),(390,4.4),(400,4.5)]
def logA0(d):
    xs, ys = zip(*TABLE); return float(np.interp(d, xs, ys))
def hb(r): return 1.110 * math.log10(r / 100) + 0.00189 * (r - 100) + 3.0

allcorr = []; res0 = []; res0h = []
for d in ['qe-junction', 'qe-kenilworth', 'qe-magna', 'qe-leamington-quake', 'qe-leamington-blast']:
    U = json.load(open(R + d + '/uuss-magnitudes.json')); E = json.load(open(R + d + '/event.json'))
    S = {s['sta']: s for s in json.load(open(R + d + '/stations.json'))}
    ml = next(m for m in U['network'] if m['type'].lower() == 'ml')
    A = U['amplitudes']
    w = [a for a in A if a['weight'] and a['weight'] > 0]
    stas = sorted(set(a['sta'] for a in w))
    st_means = [np.mean([a['stationML'] for a in w if a['sta'] == s]) for s in stas]
    print(f"\n== {d}: UUSS ML {ml['value']} (stationCount {ml['stationCount']})")
    print(f"   mean of weighted channel MLs {np.mean([a['stationML'] for a in w]):.3f} | mean of weighted station means {np.mean(st_means):.3f} "
          f"| median {np.median(st_means):.3f} | sd of corrected station values {np.std(st_means, ddof=1):.3f} (n={len(stas)})")
    allw = [np.mean([a['stationML'] for a in A if a['sta'] == s]) for s in sorted(set(a['sta'] for a in A))]
    for a in A:
        s = S.get(a['sta'])
        if not s: continue
        dist = s['distKm']; hyp = math.hypot(dist, max(E['depthKm'], 0))
        r = a['stationML'] - math.log10(a['swingMm']) - logA0(dist)
        rh = a['stationML'] - math.log10(a['swingMm']) - logA0(hyp)
        if a['weight'] == 0: res0.append((d, a['sta'], a['cha'], dist, r)); res0h.append(rh)
        else: allcorr.append((d, a['sta'], a['cha'], dist, r))
    app = D['events'][d]
    used = [s['ml'] for s in app['stations'] if s['gate'] == 'ok']
    if len(used) > 1:
        print(f"   app (uncorrected) station values: sd {np.std(used, ddof=1):.3f}, median {np.median(used):.3f}, "
              f"app median - UUSS ML = {np.median(used) - ml['value']:+.3f}, within 0.3 of UUSS: {sum(abs(x - ml['value']) <= 0.3 for x in used)}/{len(used)}")

r0 = np.array([x[4] for x in res0])
print(f"\n(b) weight-0 channels with known distance: n={len(r0)}  residual (epicentral) median {np.median(r0):+.4f} "
      f"mean {np.mean(r0):+.4f} sd {np.std(r0):.4f}  |  hypocentral: median {np.median(res0h):+.4f} sd {np.std(res0h):.4f}")
print('    (swingMm = AML/2 already) -> UUSS weight-0 ML = log10(AML/2 in mm) + Richter(epicentral), to 0.02')
c = np.array([x[4] for x in allcorr])  # swingMm is already AML/2
print(f"(c) weighted channels: implied station correction S = stationML - log10(AML/2 mm) - Richter: n={len(c)} "
      f"mean {np.mean(c):+.3f} median {np.median(c):+.3f} sd {np.std(c):.3f} min {c.min():+.2f} max {c.max():+.2f}")
bys = {}
for x, cc in zip(allcorr, c): bys.setdefault(x[1], []).append(cc)
print('    per station (all samples):', {k: round(float(np.mean(v)), 2) for k, v in sorted(bys.items())})
print(f"    station-averaged mean correction: {np.mean([np.mean(v) for v in bys.values()]):+.3f} over {len(bys)} stations")
