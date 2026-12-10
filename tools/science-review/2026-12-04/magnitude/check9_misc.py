"""Check 9 (misc, from out/code_dump.json and out/check2_rows.json):
 (a) zero-to-peak vs half peak-to-peak (which one UUSS stores);
 (b) up-down stations: the swing E's table/chart shows vs the swing bracketed on the record;
 (c) Magna and Junction station list: app station ML vs UUSS station ML and weight.
Run after dump_code.mjs and check2: /home/claude/sci/bin/python -I check9_misc.py"""
import json, numpy as np
O = '/home/claude/review/magnitude/out/'
R = '/mnt/user-data/uploads/2026_11_Shake/docs/app/data/samples/'
r = json.load(open(O + 'check2_rows.json')); D = json.load(open(O + 'code_dump.json'))['events']
x = np.array([a['zpk'] / a['app'] for d in r for a in r[d]]); u = np.array([a['zpk'] / a['uuss'] for d in r for a in r[d] if a['uuss']])
print(f"(a) zero-to-peak / half-pp: n {len(x)} median {np.median(x):.3f} (log10 {np.log10(np.median(x)):+.3f}) max {x.max():.3f}; "
      f"zero-to-peak / UUSS AML/2 median {np.median(u):.3f}, within 10%: {np.mean(abs(u - 1) <= .1) * 100:.0f}%")
for d in ['qe-leamington-quake', 'qe-leamington-blast']:
    for s in D[d]['stations']:
        if s['vertical'] and s['gate'] == 'ok':
            print(f"(b) {d} {s['sta']}: record bracket {s['channels'][0]['ampMm']:.4f} mm, table/chart {s['swingMm']:.4f} mm (x{s['swingMm'] / s['channels'][0]['ampMm']:.3f}), ML {s['ml']:.3f}")
for d in ['qe-magna', 'qe-junction']:
    U = json.load(open(R + d + '/uuss-magnitudes.json'))
    for s in D[d]['stations']:
        uu = [a for a in U['amplitudes'] if a['sta'] == s['sta'] and not a['cha'].endswith('Z')]
        um = np.mean([a['stationML'] for a in uu]) if uu else None
        print(f"(c) {d} {s['sta']:5s} {s['distKm']:6.1f} km gate {s['gate']:9s} app ML {'' if s['ml'] is None else round(s['ml'], 2)!s:5s} "
              f"UUSS {'' if um is None else round(um, 2)!s:5s} weights {[a['weight'] for a in uu]}")
