"""Check 4: the iasp91 travel-time table, the shadow zone, and every teleseismic number in the docs.

(a) Regenerate the table with ObsPy TauP (same phase lists) and compare with
    docs/app/data/traveltimes-iasp91.json (times and phase names).
(b) Where do the first-arrival phase names change (mantle P -> Pdiff -> PKIKP -> PKP; S -> SKS ...)?
(c) Exact TauP times at the Sand Point -> SGU geometry and the doc's numbers.
(d) Turning depths, apparent speeds, model speeds at the CMB.
(e) Earth-model S-P table for the class chart (33 km) and the exit-ticket answers.
"""
import json, math
import numpy as np
from obspy.taup import TauPyModel

T = json.load(open('/mnt/user-data/uploads/2026_11_Shake/docs/app/data/traveltimes-iasp91.json'))
m = TauPyModel('iasp91')
P_PH = ["P", "p", "Pn", "Pg", "Pdiff", "PKP", "PKIKP", "PKiKP"]
S_PH = ["S", "s", "Sn", "Sg", "Sdiff", "SKS", "SKIKS"]

def first(depth, dist, ph):
    a = m.get_travel_times(source_depth_in_km=depth, distance_in_degree=dist, phase_list=ph)
    if not a:
        return None, None
    b = min(a, key=lambda x: x.time)
    return b.time, b.name

# (a) regenerate and compare
maxdt = {'P': 0, 'S': 0}; name_mismatch = []; nulls = []
for i, z in enumerate(T['depthsKm']):
    for j, d in enumerate(T['distDeg']):
        for key, ph, nk in (('P', P_PH, 'Pphase'), ('S', S_PH, 'Sphase')):
            t, n = first(z, d, ph)
            tt = T[key][i][j]
            if tt is None or t is None:
                if (tt is None) != (t is None):
                    nulls.append((key, z, d, tt, t))
                continue
            maxdt[key] = max(maxdt[key], abs(t - tt))
            if n != T[nk][i][j]:
                name_mismatch.append((key, z, d, T[nk][i][j], n))
print(f'(a) table vs fresh TauP (obspy {__import__("obspy").__version__}): max |dt| P {maxdt["P"]:.3f} s, S {maxdt["S"]:.3f} s; '
      f'phase-name mismatches {len(name_mismatch)}; null mismatches {nulls[:5]}')
nullcount = sum(1 for k in ('P', 'S') for row in T[k] for v in row if v is None)
print(f'    null entries in table: {nullcount}')

# (b) phase-name transitions (depth 33 km and 0 km)
for z in (0, 33, 700):
    i = T['depthsKm'].index(z)
    for nk in ('Pphase', 'Sphase'):
        row = T[nk][i]; trans = []
        for j in range(1, len(row)):
            if row[j] != row[j - 1]:
                trans.append(f'{row[j-1]}->{row[j]} at {T["distDeg"][j]}deg')
        print(f'(b) depth {z:3d} km {nk}: start {row[0]}; ' + '; '.join(trans))

# fine search for the end of mantle P / start of PKIKP / PKP(bc,ab) first arrival / end of direct S
def last_dist(z, ph, lo, hi, step=0.1):
    last = None
    for d in np.arange(lo, hi, step):
        if m.get_travel_times(source_depth_in_km=z, distance_in_degree=float(d), phase_list=[ph]):
            last = d
    return last
def first_dist(z, ph, lo, hi, step=0.1):
    for d in np.arange(lo, hi, step):
        if m.get_travel_times(source_depth_in_km=z, distance_in_degree=float(d), phase_list=[ph]):
            return d
for z in (0, 38):
    print(f'(b) depth {z}: direct P exists to {last_dist(z, "P", 90, 110):.1f} deg; direct S to {last_dist(z, "S", 90, 110):.1f} deg; '
          f'PKIKP from {first_dist(z, "PKIKP", 100, 130):.1f} deg; PKP (ab/bc) from {first_dist(z, "PKP", 130, 160):.1f} deg')
# Pdiff vs PKIKP vs PKP times in the shadow and beyond (what the table calls the first P)
for d in (100, 110, 120, 130, 140, 145, 150, 155, 160, 170):
    a = m.get_travel_times(0, d, ['Pdiff', 'PKIKP', 'PKP', 'PKiKP'])
    best = {}
    for x in a:
        best[x.name] = min(best.get(x.name, 1e9), x.time)
    print(f'(b) depth 0, {d:3d} deg: ' + ', '.join(f'{k} {v:7.1f}s' for k, v in sorted(best.items(), key=lambda kv: kv[1])))
# SKS overtakes S
for z in (0, 33):
    for d in np.arange(70, 100, 0.5):
        s = m.get_travel_times(z, float(d), ['S']); k = m.get_travel_times(z, float(d), ['SKS'])
        if s and k and min(x.time for x in k) < min(x.time for x in s):
            print(f'(b) depth {z}: SKS arrives before S from {d:.1f} deg (first S-type in the table becomes SKS)')
            break

# (c) Sand Point -> SGU, 35.841 deg (geo.js sphere) and depth 38
D = 35.841; z = 38
arr = m.get_travel_times(z, D, ['P', 'S', 'pP', 'sS', 'PcP', 'ScS'])
for a in arr:
    print(f'(c) {a.name:4s} {a.time:7.1f} s = {int(a.time//60)}:{a.time%60:04.1f}  p={a.ray_param_sec_degree:6.3f} s/deg  '
          f'apparent speed {111.195/a.ray_param_sec_degree:5.2f} km/s  incidence {a.incident_angle:5.1f} deg')
tP = min(a.time for a in arr if a.name == 'P'); tS = min(a.time for a in arr if a.name == 'S')
print(f'(c) S-P at 35.841 deg, 38 km: {tS - tP:.1f} s; d(S-P)/dDelta = ', end='')
a1 = first(38, D - 0.5, ['P'])[0], first(38, D - 0.5, ['S'])[0]
a2 = first(38, D + 0.5, ['P'])[0], first(38, D + 0.5, ['S'])[0]
g = ((a2[1] - a2[0]) - (a1[1] - a1[0]))
print(f'{g:.2f} s/deg -> 10 s of S-P = {10/g:.2f} deg = {10/g*111.195:.0f} km')
# invert S-P exactly
def dist_from_sp(sp, z):
    lo, hi = 1, 100
    for _ in range(40):
        mid = (lo + hi) / 2
        v = first(z, mid, ['P'])[0]; w = first(z, mid, ['S', 'SKS'])[0]
        if w - v < sp: lo = mid
        else: hi = mid
    return (lo + hi) / 2
for sp in (336, 346, 347):
    print(f'(c) exact TauP: S-P {sp} s at 38 km -> {dist_from_sp(sp, 38):.2f} deg')
print(f'(c) 8 km/s straight line over 3985 km: {3985/8:.0f} s = {int(3985/8//60)}:{3985/8%60:04.1f}')

# (d) turning depth of P at 35.84 deg, and at the core-grazing distance; model speeds
pa = m.get_ray_paths(38, D, ['P'])[0]
print(f'(d) P to {D} deg bottoms at {6371 - min(pa.path["depth"] * 0 + (6371 - pa.path["depth"])):.0f} km depth'
      .replace('6371 - min(', ''))
print(f'(d) P to {D} deg: max depth {pa.path["depth"].max():.0f} km')
for d in (95, 97, 98, 99):
    a = m.get_ray_paths(38, d, ['P'])
    if a:
        print(f'(d) P to {d} deg: max depth {a[0].path["depth"].max():.0f} km')
    else:
        print(f'(d) P to {d} deg: none')
vm = m.model.s_mod.v_mod
for dep in (2888, 2889.5, 2891, 5153, 5154):
    print(f'(d) iasp91 at {dep} km: Vp {vm.evaluate_above(dep, "P")[0]:.3f} / below {vm.evaluate_below(dep, "P")[0]:.3f}, '
          f'Vs below {vm.evaluate_below(dep, "S")[0]:.3f}')
print(f'(d) iasp91 CMB depth: {vm.cmb_depth} km, ICB {vm.iocb_depth} km, Moho {vm.moho_depth} km; '
      f'Vp just below Moho {vm.evaluate_below(vm.moho_depth, "P")[0]:.3f}')

# (e) class chart (33 km) and exit tickets
print('(e) S-P (min) at 33 km, exact TauP first P / first S-type:')
for d in range(20, 101, 10):
    tp, np_ = first(33, d, P_PH); ts, ns = first(33, d, S_PH)
    print(f'    {d:3d} deg: P {np_:6s} S {ns:6s} S-P {(ts-tp)/60:5.2f} min')
print(f'(e) S-P = 6 min at 33 km -> {dist_from_sp(360, 33):.1f} deg = {dist_from_sp(360,33)*111.195:.0f} km')
