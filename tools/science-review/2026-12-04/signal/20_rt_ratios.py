"""Check: R/T ratios quoted in ground-motion.md (MTPU, Junction, 1-10 Hz) and the teacher card
(TMU, Kenilworth, 1-5 Hz), with scipy filtering and obspy rotate_ne_rt (true back-azimuth)."""
import sys, numpy as np
src = open('/home/claude/review/signal/07_realdata.py').read().split("print('== B: high/low")[0]
exec(src)
from obspy.signal.rotate import rotate_ne_rt
def rt(d, s, lo, hi, wins):
    ev, sta, pk, cp, t0, st = load(d)
    info = next(x for x in sta if x['sta'] == s)
    tr = {c: st.select(station=s, channel='??' + c)[0] for c in 'ZNE'}
    fs = tr['Z'].stats.sampling_rate; n0 = min(len(t.data) for t in tr.values()); start = tr['Z'].stats.starttime - t0
    f = {c: app_filter(t.data[:n0].astype(float), fs, lo, hi) for c, t in tr.items()}
    _, _, baz = gps2dist_azimuth(ev['lat'], ev['lon'], info['lat'], info['lon'])
    R, T = rotate_ne_rt(f['N'], f['E'], baz)
    out = {}
    for name, (a, b) in wins.items():
        i, j = int(round((a - start) * fs)), int(round((b - start) * fs))
        rms = lambda x: np.sqrt(np.mean(x[i:j] ** 2))
        out[name] = (rms(f['Z']), rms(R), rms(T))
        print(f'  {d} {s} {lo}-{hi} Hz {name} {a}-{b} s: RMS Z {rms(f["Z"]):.0f}, R {rms(R):.0f}, T {rms(T):.0f}; T/R {rms(T)/rms(R):.2f}')
    return out
o = rt('qe-junction', 'MTPU', 1, 10, {'P': (4.8, 6.3), 'S': (8.9, 11.4)})
print(f'  MTPU: T during S / T during P = {o["S"][2]/o["P"][2]:.1f}')
rt('qe-kenilworth', 'TMU', 1, 5, {'P': (11.69, 12.24), 'S': (21.85, 22.95)})
