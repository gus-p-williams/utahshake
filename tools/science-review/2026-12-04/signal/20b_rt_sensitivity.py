"""Follow-up to 20: sensitivity of MTPU's 'T is 27x bigger during S than during P' to the back-azimuth used."""
import numpy as np
src = open('/home/claude/review/signal/07_realdata.py').read().split("print('== B: high/low")[0]
exec(src)
from obspy.signal.rotate import rotate_ne_rt
ev, sta, pk, cp, t0, st = load('qe-junction')
tr = {c: st.select(station='MTPU', channel='??' + c)[0] for c in 'ZNE'}
fs = 100; start = tr['Z'].stats.starttime - t0; n0 = min(len(t.data) for t in tr.values())
f = {c: app_filter(t.data[:n0].astype(float), fs, 1, 10) for c, t in tr.items()}
for baz in [341.5, 341.6, 342.0, 343.0]:
    R, T = rotate_ne_rt(f['N'], f['E'], baz)
    w = lambda a, b, x: np.sqrt(np.mean(x[int(round((a-start)*fs)):int(round((b-start)*fs))]**2))
    print(f'  baz {baz}: T/R in P {w(4.8,6.3,T)/w(4.8,6.3,R):.3f}, T/R in S {w(8.9,11.4,T)/w(8.9,11.4,R):.3f}, T(S)/T(P) {w(8.9,11.4,T)/w(4.8,6.3,T):.1f}')
