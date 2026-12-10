"""Follow-up to 21: the other 'extra high notes' stations named in frequencies.md (FOR1, SZCU), and
neighbours, Junction quake: high/low (8-20/1-5 Hz) on each component and the Z/H level at 1-5 Hz."""
import numpy as np
src = open('/home/claude/review/signal/07_realdata.py').read().split("print('== B: high/low")[0]
exec(src)
ev, sta, pk, cp, t0, st = load('qe-junction')
for s in ['FOR1', 'SZCU', 'NMU', 'PKCU', 'SUU', 'TMU', 'CVRU', 'ZNPU']:
    info = next((x for x in sta if x['sta'] == s), None)
    if info is None: continue
    P, _ = pick(pk, cp, s, 'P'); S, _ = pick(pk, cp, s, 'S')
    p = (P - t0.timestamp) if P else info['distKm'] / 6.1
    sS = (S - t0.timestamp) if S else p + info['distKm'] / 3.45 - info['distKm'] / 6.1
    row = []
    for tr in st.select(station=s):
        fs = tr.stats.sampling_rate; start = tr.stats.starttime - t0
        y = app_filter(tr.data.astype(float), fs, 1, min(20, 0.45 * fs))
        i = lambda t: max(0, min(len(y), int(round((t - start) * fs))))
        f, a = amp_spec(y[i(p - 0.5):i(sS + 15)], fs)
        sens = next(c['sensitivity'] for c in info['channels'] if c['cha'] == tr.stats.channel)
        row.append(f"{tr.stats.channel} {a[(f>=8)&(f<=20)].mean()/a[(f>=1)&(f<=5)].mean():.2f} (1-5 Hz {a[(f>=1)&(f<=5)].mean()/sens*1e9:.2f} nm/s)")
    print(f"{s:5s} {info['distKm']:4.0f} km: " + ' | '.join(row))
