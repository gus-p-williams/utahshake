"""Check 5: clipping in the Magna 2020 sample. For every channel: biggest |count|, as a fraction of the
24-bit (8,388,607) and 16-bit (32,767) limits, the longest run of identical samples at the record's
max or min (the app's flatTopInfo, re-implemented), a looser run test (|x| within 0.1% of the
extreme), and the station ML it would give with no gates (horizontals as is, verticals with and
without +0.21), compared with UUSS's ML 5.61.
Run: /home/claude/sci/bin/python -I check5_magna_clipping.py
"""
import json, math, numpy as np
from obspy import read, UTCDateTime
R = '/mnt/user-data/uploads/2026_11_Shake/docs/app/data/samples/qe-magna/'
ns = {}
src = open('/home/claude/review/magnitude/check2_real_traces.py').read().split("out = {}")[0]
exec(src.replace("D = json.load(open('/home/claude/review/magnitude/out/code_dump.json'))", ""), ns)
logA0, wa_mm, pp_zz = ns['logA0'], ns['wa_mm'], ns['pp_zz']
E = json.load(open(R + 'event.json')); t0 = UTCDateTime(E['timeMs'] / 1000)
S = {s['sta']: s for s in json.load(open(R + 'stations.json'))}
st = read(R + 'waveforms.mseed')
rows = []
for tr in st:
    s = S.get(tr.stats.station);
    if not s: continue
    ch = next((c for c in s['channels'] if c['cha'] == tr.stats.channel), None)
    if not ch: continue
    d = np.asarray(tr.data, float)
    mx, mn = d.max(), d.min(); ext = max(abs(mx), abs(mn))
    def run_at(val, tol=0):
        best = r = 0
        for x in d:
            r = r + 1 if abs(x - val) <= tol else 0; best = max(best, r)
        return best
    exact = max(run_at(mx), run_at(mn)) if ext >= 1000 else 0
    loose = max(run_at(mx, 1e-3 * abs(mx)), run_at(mn, 1e-3 * abs(mn))) if ext >= 1000 else 0
    flagged = ext >= 0.98 * 8388607 or exact >= 3
    if ch['units'].upper() == 'M/S': v = d / ch['sensitivity']
    else: v = d * 2 * math.pi * ch['sensitivityFreq'] / ch['sensitivity']
    sr = tr.stats.sampling_rate; s0 = tr.stats.starttime - t0; dist = s['distKm']
    ml = None
    if 10 <= dist <= 300:
        y = wa_mm(v, sr); a = max(0, int((dist / 6.1 - 2 - s0) * sr)); b = min(len(y), int((dist / 3.5 + max(30, .3 * dist) - s0) * sr))
        ml = math.log10(pp_zz(y[a:b])) + logA0(dist)
    rows.append((dist, tr.stats.station, tr.stats.channel, ext, ext / 8388607, ext / 32767, exact, loose, flagged, ml,
                 np.abs(v).max() * 1000, ch.get('sensor', '')[:28]))
rows.sort()
print(f"{'dist':>6} sta   cha  max|count|   /2^23   /2^15  run=  run~  flag  ML(raw)  ML-5.61  peak v mm/s  sensor")
for r in rows:
    mlz = '' if r[9] is None else f"{r[9]:.2f}  {r[9] - 5.61 + (0.21 if r[2].endswith('Z') else 0):+.2f}"
    print(f"{r[0]:6.1f} {r[1]:5s} {r[2]} {r[3]:11.0f} {r[4]:7.3f} {r[5]:7.1f} {r[6]:5d} {r[7]:5d}  {'CLIP' if r[8] else '    '}  {mlz:14s} {r[10]:8.2f}  {r[11]}")
cl = [r[9] - 5.61 + (0.21 if r[2].endswith('Z') else 0) for r in rows if r[8] and r[9] is not None]
print(f"\nflagged-clipped channels within 10-300 km: n={len(cl)}  (ML incl. +0.21 for Z) - UUSS: median {np.median(cl):+.2f}, min {min(cl):+.2f}, max {max(cl):+.2f}")
nf = [r for r in rows if not r[8] and r[9] is not None and r[2].startswith('EH')]
print('not-flagged EH (old short-period) channels, ML - 5.61 (+0.21 for Z):', [(r[1], round(r[9] - 5.61 + 0.21, 2)) for r in nf])
