"""Check 4b (part 1): exact iasp91 first-arrival times at random (depth, distance) points between
table nodes, plus direct S vs SKS in 80-100 deg, saved for the JS interpolation check."""
import json
import numpy as np
from obspy.taup import TauPyModel

m = TauPyModel('iasp91')
P_PH = ["P", "p", "Pn", "Pg", "Pdiff", "PKP", "PKIKP", "PKiKP"]
S_PH = ["S", "s", "Sn", "Sg", "Sdiff", "SKS", "SKIKS"]
rng = np.random.default_rng(1)
pts = []
def first(z, d, ph):
    a = m.get_travel_times(z, d, ph)
    b = min(a, key=lambda x: x.time)
    return b.time, b.name
for z, d in [(38, 35.841), (33, 35.841), (10, 35.841), (20, 35.7)]:
    tp, n1 = first(z, d, P_PH); ts, n2 = first(z, d, S_PH)
    pts.append(dict(z=z, d=d, P=tp, S=ts, Pn=n1, Sn=n2))
for _ in range(300):
    z = float(rng.uniform(0, 700)); d = float(rng.uniform(2, 179))
    tp, n1 = first(z, d, P_PH); ts, n2 = first(z, d, S_PH)
    pts.append(dict(z=z, d=d, P=tp, S=ts, Pn=n1, Sn=n2))
# shallow, teleseismic range most used (20-100 deg, 0-70 km)
for _ in range(200):
    z = float(rng.uniform(0, 70)); d = float(rng.uniform(20, 100))
    tp, n1 = first(z, d, P_PH); ts, n2 = first(z, d, S_PH)
    pts.append(dict(z=z, d=d, P=tp, S=ts, Pn=n1, Sn=n2))
direct = []
for d in np.arange(80, 100.01, 2):
    tp = first(33, float(d), ['P', 'Pdiff'])[0]
    s = m.get_travel_times(33, float(d), ['S', 'Sdiff']); k = m.get_travel_times(33, float(d), ['SKS'])
    direct.append(dict(d=float(d), P=tp, S=min(x.time for x in s), SKS=min(x.time for x in k) if k else None))
json.dump(dict(pts=pts, direct=direct), open('/home/claude/review/locate/c4b_exact_points.json', 'w'))
print('wrote', len(pts), 'points')
