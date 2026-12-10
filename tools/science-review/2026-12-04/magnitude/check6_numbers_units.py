"""Check 6: arithmetic behind the quantitative statements in docs/theory/magnitude.md and the guide,
plus the flat-sensitivity assumption for short-period (1 Hz geophone) EH channels.
Run: /home/claude/sci/bin/python -I check6_numbers_units.py
"""
import json, math, numpy as np
lg = math.log10
TAB = dict([(10,1.5),(20,1.7),(25,1.9),(30,2.1),(50,2.6),(70,2.8),(80,2.9),(100,3.0),(110,3.1),(120,3.1),(150,3.3),(200,3.5),(260,3.8),(270,3.9),(300,4.0)])
def tab(d):
    xs = sorted(TAB); return float(np.interp(d, xs, [TAB[x] for x in xs]))
p = lambda *a: print(*a)
p('== energy / amplitude statements')
p('10^1.5 =', round(10**1.5, 2), '| 32*32 =', 32*32, '| 10^3 =', 1000, '| 10^4.5 =', round(10**4.5))
p('Utah: M = 0.791 ML + 0.851 -> moment (energy if E/M0 const) per ML step 10^(1.5*0.791) =', round(10**(1.5*0.791), 1))
p('Junction 3.3 -> Magna ML 5.6: 10^2.3 =', round(10**2.3, 1))
p('ML0 at 100 km: A = 10^(0-3) mm =', 10**-3, 'mm; ML6: 10^(6-3) mm =', 10**3, 'mm = 1 m')
p('Kanosh: 10^(3.63-2.52) =', round(10**1.11, 2), '| 2.24/0.166 =', round(2.24/0.166, 2), '| UUSS MMU HHE 2.243/0.16546 =', round(2.243/0.16546, 2))
p('\n== worked example (page uses arithmetic mean of the two swings; UUSS/AQMS and the app average channel MLs = geometric mean)')
U = json.load(open('/mnt/user-data/uploads/2026_11_Shake/docs/app/data/samples/qe-junction/uuss-magnitudes.json'))
for sta, d, row in [('MTPU', 29.09, 30), ('FOR1', 70.7, 70), ('HLJ', 269.1, 270), ('SGU', 113.9, 110)]:
    a = [x['swingMm'] for x in U['amplitudes'] if x['sta'] == sta and not x['cha'].endswith('Z')]
    ar, ge = np.mean(a), math.sqrt(a[0] * a[1])
    uml = np.mean([x['stationML'] for x in U['amplitudes'] if x['sta'] == sta])
    p(f"{sta}: swings {a} arith {ar:.3f} geo {ge:.3f}; page ML (row {row}) {lg(ar)+TAB[row]:.3f}; geo+row {lg(ge)+TAB[row]:.3f}; "
      f"arith+interpolated {lg(ar)+tab(d):.3f}; UUSS station ML {uml:.2f}")
p('MTPU/HLJ swing ratio', round(10.05/0.2606, 1))
p('\n== Make it answers')
p('Richter 30->300 km:', TAB[300]-TAB[30], '| slope 50-100 km', round(-(TAB[100]-TAB[50])/lg(2), 2), '| 100-200 km', round(-(TAB[200]-TAB[100])/lg(2), 2))
p('2^-1.86 =', round(2**-1.86, 3), '| 10^0.43 =', round(10**0.43, 2))
p('Try it 2: log 5 + table(71) =', round(lg(5) + tab(71), 2), '| Try it 1 at 50 km:', 0 + TAB[50])
p('\n== duration magnitude: Mc = -2.25 + 2.32 log tau + 0.0023 D')
for sta, tau, d in [('CCUT', 139.05, 125), ('EKU', 325.91, 136)]:
    p(f"{sta}: tau {tau} s, {d} km -> Mc {-2.25 + 2.32*lg(tau) + 0.0023*d:.2f}")
p('tau needed for Mc 5.7 at 100 km:', round(10**((5.7 + 2.25 - 0.23)/2.32)), 's; for Mc 3:', round(10**((3 + 2.25 - 0.23)/2.32)), 's')
p('\n== moment magnitude from Magna UUSS moment 2.316e17 N m:',
  'IASPEI (2/3)(log M0 - 9.1) =', round((2/3)*(lg(2.316e17) - 9.1), 2), '| Hanks-Kanamori (2/3)log M0[dyn cm] - 10.7 =', round((2/3)*lg(2.316e24) - 10.7, 2))
p('\n== flat sensitivity on 1 Hz geophones (EH channels): geophone velocity response relative to its 5 Hz value (h = 0.7 assumed)')
def geo(f, f0=1.0, h=0.7):
    x = f / f0; return x*x / math.sqrt((1 - x*x)**2 + (2*h*x)**2)
for f in [0.8, 1.0, 1.25, 1.5, 2, 3, 5, 10]:
    p(f"  f={f:5.2f} Hz  |G(f)|/|G(5 Hz)| = {geo(f)/geo(5):.3f}  (log10 {lg(geo(f)/geo(5)):+.3f})")
# frequency of the biggest WA swing on the EH channels the app used (from the app's own marks)
D = json.load(open('/home/claude/review/magnitude/out/code_dump.json'))['events']
p('  frequency of the biggest WA swing on EH channels the app used, and the flat-sensitivity bias there:')
for dname, ev in D.items():
    for s in ev['stations']:
        for c in s['channels']:
            if c['gate'] == 'ok' and c['cha'].startswith('EH') and c['i'] is not None:
                f = c['sampleRate'] / (2 * (c['j'] - c['i']))
                p(f"    {dname:20s} {s['sta']:5s} {c['cha']} {s['distKm']:6.1f} km: swing ~{f:4.2f} Hz -> ML bias {lg(geo(f)/geo(5)):+.3f}")
