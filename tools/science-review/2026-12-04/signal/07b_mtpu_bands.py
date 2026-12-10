"""Follow-up to 07: MTPU quake/noise in narrow bands inside 1-25 Hz (doc: 'over 1,000 in any band from 1 to 25 Hz')."""
import importlib.util, sys, numpy as np
spec = importlib.util.spec_from_file_location('rd', '/home/claude/review/signal/07_realdata.py')
src = open('/home/claude/review/signal/07_realdata.py').read().split("print('== B: high/low")[0]
exec(src)
ev, sta, pk, cp, t0, st = load('qe-junction')
tr = zchan(st, 'MTPU'); fs = tr.stats.sampling_rate; start = tr.stats.starttime - t0; dur = tr.stats.npts / fs
P, _ = pick(pk, cp, 'MTPU', 'P'); p = P - t0.timestamp
for lo, hi in [(1, 2), (2, 5), (5, 10), (10, 15), (15, 20), (20, 25), (15, 25), (18, 25)]:
    y = app_filter(tr.data.astype(float), fs, lo, hi)
    r = lambda a, b: np.sqrt(np.mean((y[int(round(a*fs)):int(round(b*fs))] - y[int(round(a*fs)):int(round(b*fs))].mean())**2))
    print(f'  MTPU {lo}-{hi} Hz: quake/noise {r(p-start, p-start+10)/r(max(0.06*dur, p-start-9), p-start-0.5):.0f}')
