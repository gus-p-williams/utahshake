"""Check 2c: which Wood-Anderson does UUSS simulate? Ratio of UUSS's AML/2 to my half swing for
(2800, h 0.8), (2800, h 0.7), (2080, h 0.7), (2080, h 0.8) on the samples' horizontal channels
(<= 250 km, unclipped, with a UUSS amplitude). A flat ratio of 1 identifies the instrument.
Run: /home/claude/sci/bin/python -I check2c_which_wa.py"""
import json, math, numpy as np
from obspy import read, UTCDateTime
ns = {}
src = open('/home/claude/review/magnitude/check2_real_traces.py').read().split("out = {}")[0]
exec(src.replace("D = json.load(open('/home/claude/review/magnitude/out/code_dump.json'))", ""), ns)
wa_mm, pp_zz = ns['wa_mm'], ns['pp_zz']
rows = json.load(open('/home/claude/review/magnitude/out/check2_rows.json'))
R = '/mnt/user-data/uploads/2026_11_Shake/docs/app/data/samples/'
res = {k: [] for k in ['2800/0.8', '2800/0.7', '2080/0.7', '2080/0.8']}; freq = []
for d, rs in rows.items():
    E = json.load(open(R + d + '/event.json')); t0 = UTCDateTime(E['timeMs'] / 1000)
    S = {s['sta']: s for s in json.load(open(R + d + '/stations.json'))}
    st = read(R + d + '/waveforms.mseed')
    for r in rs:
        if not r['uuss'] or r['vertical'] or r['dist'] > 250: continue
        ch = next(c for c in S[r['sta']]['channels'] if c['cha'] == r['cha'])
        if ch['units'].upper() != 'M/S': continue
        tr = st.select(station=r['sta'], channel=r['cha'])[0]; sr = tr.stats.sampling_rate; s0 = tr.stats.starttime - t0
        v = tr.data.astype(float) / ch['sensitivity']; dist = r['dist']
        a = max(0, int((dist / 6.1 - 2 - s0) * sr)); b = int((dist / 3.5 + max(30, .3 * dist) - s0) * sr)
        for k in res:
            V, h = float(k.split('/')[0]), float(k.split('/')[1])
            y = wa_mm(v, sr, V=V, h=h); res[k].append(pp_zz(y[a:b]) / r['uuss'])
        y = wa_mm(v, sr)[a:b]
        e = ns['extrema'](y); vv = y[e]; m = int(np.argmax(np.abs(np.diff(vv))))
        freq.append(sr / (2 * (e[m + 1] - e[m])))
freq = np.array(freq)
print(f"n = {len(freq)} channels")
for k, x in res.items():
    x = np.array(x); lo = freq < 2; hi = freq >= 4
    print(f"{k}: median ratio {np.median(x):.3f} (log10 {np.log10(np.median(x)):+.3f}); robust scatter (MAD log10) "
          f"{np.median(np.abs(np.log10(x) - np.median(np.log10(x)))):.3f}; median <2 Hz {np.median(x[lo]):.3f} (n={lo.sum()}), >=4 Hz {np.median(x[hi]):.3f} (n={hi.sum()})")
