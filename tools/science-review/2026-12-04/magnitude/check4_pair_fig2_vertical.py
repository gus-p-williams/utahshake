"""Check 4: the Kanosh pair (13.5x on HHE; 'plain ground speed only about 10x'), Figure 2 (FOR1 HHE:
2.39 mm, ~18 um/s filtered 1-10 Hz, swing at ~21 s from +2.7 to -2.1 mm), the vertical-only
correction (+0.21) on the Junction sample's three-component stations, and random 5- and
10-station groups (within 0.3 of UUSS).
Independent WA simulation and swing reading from check2 (imported functions re-defined here).
Run: /home/claude/sci/bin/python -I check4_pair_fig2_vertical.py
"""
import json, math, numpy as np
from obspy import read, UTCDateTime
from scipy import signal

R = '/mnt/user-data/uploads/2026_11_Shake/docs/app/data/samples/'
exec(open('/home/claude/review/magnitude/check2_real_traces.py').read().split("out = {}")[0].split("D = json.load")[0])  # imports only
src = open('/home/claude/review/magnitude/check2_real_traces.py').read()
for name in ['TABLE', 'def logA0', 'def wa_mm', 'def extrema', 'def pp_all', 'def pp_zz']:
    pass
ns = {}
exec(src.split("out = {}")[0].replace("D = json.load(open('/home/claude/review/magnitude/out/code_dump.json'))", ""), ns)
logA0, wa_mm, pp_zz, extrema = ns['logA0'], ns['wa_mm'], ns['pp_zz'], ns['extrema']

def vel_of(tr, ch):
    d = np.asarray(tr.data, float)
    if ch['units'].upper() == 'M/S': return d / ch['sensitivity']
    if ch['units'].upper() == 'M': return d * 2 * math.pi * ch['sensitivityFreq'] / ch['sensitivity']
    raise ValueError(ch['units'])

def zz_points(y, frac=0.1):
    """my zig-zag, returning the pivot indexes of the biggest swing"""
    e = extrema(y); v = y[e]; need = frac * np.max(np.abs(np.diff(v)))
    piv = [e[0]]; trend = 0; ext = e[0]
    for k in e[1:]:
        x = y[k]
        if trend == 0:
            if abs(x - y[piv[0]]) >= need: trend = 1 if x > y[piv[0]] else -1; ext = k
        elif trend > 0:
            if x > y[ext]: ext = k
            elif y[ext] - x >= need: piv.append(ext); ext = k; trend = -1
        else:
            if x < y[ext]: ext = k
            elif x - y[ext] >= need: piv.append(ext); ext = k; trend = 1
    piv.append(ext)
    d = np.abs(np.diff(y[piv])); m = int(np.argmax(d))
    return piv[m], piv[m + 1], d[m] / 2

print('== Kanosh pair at MMU (118 km), 10-75 s after each origin')
P = json.load(open(R + 'qe-kanosh-pair/pair.json'))
st = read(R + 'qe-kanosh-pair/waveforms.mseed')
res = {}
for ev in P['events']:
    t0 = UTCDateTime(ev['timeMs'] / 1000)
    for cha in ['HHE', 'HHN']:
        ch = next(c for c in P['station']['channels'] if c['cha'] == cha)
        tr = st.select(channel=cha).slice(t0 - 10, t0 + 90)[0]
        sr = tr.stats.sampling_rate; v = vel_of(tr, ch); s0 = tr.stats.starttime - t0
        y = wa_mm(v, sr)
        a, b = int((10 - s0) * sr), int((75 - s0) * sr)
        i, j, amp = zz_points(y[a:b])
        # plain ground speed: detrended velocity; also filtered 1-10 Hz (as Quake Explorer shows)
        vd = signal.detrend(v)
        sos = signal.butter(4, [1, 10], 'bandpass', fs=sr, output='sos')
        vf = signal.sosfiltfilt(sos, vd)
        res[(ev['mag'], cha)] = dict(wa=amp, fswing=sr / (2 * (j - i)), vpk=np.abs(vd[a:b]).max(), vfpk=np.abs(vf[a:b]).max(),
                                     vpp=pp_zz(vd[a:b]), cent=None)
        # spectral centroid of velocity in the window
        seg = vd[a:b] * signal.windows.tukey(b - a, 0.1); F = np.fft.rfftfreq(len(seg), 1 / sr); S = np.abs(np.fft.rfft(seg))
        msk = (F > 0.5) & (F < 20); res[(ev['mag'], cha)]['cent'] = float((F[msk] * S[msk]**2).sum() / (S[msk]**2).sum())
big, small = P['events'][0]['mag'], P['events'][1]['mag']
for cha in ['HHE', 'HHN']:
    B, S_ = res[(big, cha)], res[(small, cha)]
    print(f"{cha}: WA half-swing {B['wa']:.4f} / {S_['wa']:.4f} mm = {B['wa']/S_['wa']:.2f}x   (predicted 10^{big-small:.2f} = {10**(big-small):.2f})")
    print(f"      peak |velocity| ratio {B['vpk']/S_['vpk']:.2f}x; 1-10 Hz filtered peak ratio {B['vfpk']/S_['vfpk']:.2f}x; velocity half-pp ratio {B['vpp']/S_['vpp']:.2f}x")
    print(f"      frequency of the biggest WA swing: big {B['fswing']:.2f} Hz, small {S_['fswing']:.2f} Hz; velocity spectral centroid big {B['cent']:.2f} Hz, small {S_['cent']:.2f} Hz")

print('\n== Figure 2: FOR1 HHE, Junction')
E = json.load(open(R + 'qe-junction/event.json')); t0 = UTCDateTime(E['timeMs'] / 1000)
S = {s['sta']: s for s in json.load(open(R + 'qe-junction/stations.json'))}
stj = read(R + 'qe-junction/waveforms.mseed')
ch = next(c for c in S['FOR1']['channels'] if c['cha'] == 'HHE')
tr = stj.select(station='FOR1', channel='HHE')[0]; sr = tr.stats.sampling_rate; s0 = tr.stats.starttime - t0
v = vel_of(tr, ch); y = wa_mm(v, sr); d = S['FOR1']['distKm']
a = int((d / 6.1 - 2 - s0) * sr); b = int((d / 3.5 + 30 - s0) * sr)
i, j, amp = zz_points(y[a:b])
vf = signal.sosfiltfilt(signal.butter(4, [1, 10], 'bandpass', fs=sr, output='sos'), signal.detrend(v))
w6, w40 = int((6 - s0) * sr), int((40 - s0) * sr)
print(f"half swing {amp:.3f} mm, from {y[a+i]:+.2f} mm at {s0 + (a+i)/sr:.2f} s to {y[a+j]:+.2f} mm at {s0 + (a+j)/sr:.2f} s; "
      f"peak |v| (1-10 Hz, 6-40 s) {np.abs(vf[w6:w40]).max()*1e6:.1f} um/s; P predicted {d/6.1:.1f} s")
print(f"ground displacement implied by 2.39 mm: at 2800x {amp/2800*1e3:.2f} um; at 2000x {amp/2000*1e3:.2f} um")

print('\n== vertical minus horizontal station ML at the same Junction stations (all three components loaded)')
dif = []
D = json.load(open('/home/claude/review/magnitude/out/code_dump.json'))['events']['qe-junction']
for s in D['stations']:
    if s['gate'] != 'ok' or s['vertical']: continue
    zc = [c for c in S[s['sta']]['channels'] if c['cha'].endswith('Z')]
    trz = stj.select(station=s['sta'], channel=zc[0]['cha']) if zc else []
    if not len(trz): continue
    tr = trz[0]; sr = tr.stats.sampling_rate; s0 = tr.stats.starttime - t0; dd = s['distKm']
    y = wa_mm(vel_of(tr, zc[0]), sr); a = max(0, int((dd / 6.1 - 2 - s0) * sr)); b = min(len(y), int((dd / 3.5 + max(30, .3 * dd) - s0) * sr))
    mlz = math.log10(pp_zz(y[a:b])) + logA0(dd)
    dif.append(mlz - s['ml']); print(f"  {s['sta']:5s} {dd:6.1f} km  Z {mlz:.2f}  H {s['ml']:.2f}  Z-H {mlz - s['ml']:+.2f}")
print(f"  median Z-H {np.median(dif):+.3f}, mean {np.mean(dif):+.3f}, sd {np.std(dif, ddof=1):.3f}, n={len(dif)}")

print('\n== random groups (seed 1), middle value within 0.3 of UUSS ML, app station values')
rng = np.random.default_rng(1)
ALL = json.load(open('/home/claude/review/magnitude/out/code_dump.json'))['events']
for dname, ml in [('qe-junction', 3.30), ('qe-magna', 5.61)]:
    vals = np.array([s['ml'] for s in ALL[dname]['stations'] if s['gate'] == 'ok'])
    for k in [1, 3, 5, 10]:
        hits = [abs(np.median(rng.choice(vals, k, replace=False)) - ml) <= 0.3 for _ in range(4000)]
        print(f"  {dname} k={k:2d}: {np.mean(hits)*100:.0f}% within 0.3")
