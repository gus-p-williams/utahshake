"""Check: is SUU's 'extra high notes' (high/low ~2-3 on its vertical) a property of the ground or of
its vertical channel (which planning/review-magnitude.md calls faulty)? Compare high/low (8-20/1-5 Hz)
and level on SUU's vertical vs its horizontals, and vs neighbours, same app-style processing."""
import json, os, numpy as np
src = open('/home/claude/review/signal/07_realdata.py').read().split("print('== B: high/low")[0]
exec(src)
def hl(y, fs, a, b):
    f, amp = amp_spec(y[a:b], fs)
    return amp[(f >= 8) & (f <= 20)].mean() / amp[(f >= 1) & (f <= 5)].mean(), amp[(f >= 1) & (f <= 5)].mean()
for d in ['qe-leamington-blast', 'qe-leamington-quake', 'uu80162166']:
    j = lambda f: json.load(open(os.path.join(ROOT, d, f)))
    ev = j('event.json'); sta = j('stations.json'); pk = j('picks.json')
    cp = j('computer-picks.json') if os.path.exists(os.path.join(ROOT, d, 'computer-picks.json')) else []
    t0 = UTCDateTime(ev['timeMs'] / 1000)
    st = read(os.path.join(ROOT, d, 'waveforms.mseed')); st.merge(method=1, fill_value=None)
    for s in sorted({tr.stats.station for tr in st}):
        info = next((x for x in sta if x['sta'] == s), None)
        if info is None: continue
        dist = info.get('distKm') or gps2dist_azimuth(ev['lat'], ev['lon'], info['lat'], info['lon'])[0] / 1000
        P, _ = pick(pk, cp, s, 'P'); S, _ = pick(pk, cp, s, 'S')
        p = (P - t0.timestamp) if P else dist / 6.1
        sS = (S - t0.timestamp) if S else p + dist / 3.45 - dist / 6.1
        row = []
        for tr in st.select(station=s):
            fs = tr.stats.sampling_rate; start = tr.stats.starttime - t0
            y = app_filter(tr.data.astype(float), fs, 1, min(20, 0.45 * fs))
            i = lambda t: max(0, min(len(y), int(round((t - start) * fs))))
            r, low = hl(y, fs, i(p - 0.5), i(sS + 15))
            ps = np.abs(y[i(p):i(p + 2)]).max() / np.abs(y[i(sS):i(sS + 4)]).max()
            row.append(f'{tr.stats.channel} high/low {r:5.2f} P/S {ps:4.2f} (1-5 Hz level {low:8.1f})')
        print(f'{d:20s} {s:5s} {dist:5.0f} km: ' + ' | '.join(row))
