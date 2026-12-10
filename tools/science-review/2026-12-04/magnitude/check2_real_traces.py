"""Check 2: independent Wood-Anderson amplitudes and station/event ML on the bundled samples,
against the app (out/code_dump.json from dump_code.mjs) and against UUSS (uuss-magnitudes.json).

Independent pieces: ObsPy reads the miniSEED; counts / sensitivity -> m/s; linear detrend,
1.5 s cosine taper, numpy rfft with zero padding, multiplied by the analytic WA response
(no high-pass ramp, no Nyquist taper); swing read three ways by my own code:
  pp_all  : half the biggest step between neighboring extrema (every reversal),
  pp_zz10 : my own zig-zag (a turn counts once the trace has come back by >= 10% of the
            biggest neighbor step) -- re-implemented, not copied,
  zpk     : biggest |x| (zero to peak).
Window: 2 s before P (dist/6.1) to S (dist/3.5) + max(30 s, 0.3 s/km), epicentral distance.
Run: /home/claude/sci/bin/python -I check2_real_traces.py
"""
import json, math, numpy as np
from obspy import read, UTCDateTime

R = '/mnt/user-data/uploads/2026_11_Shake/docs/app/data/samples/'
D = json.load(open('/home/claude/review/magnitude/out/code_dump.json'))
TABLE = [(0,1.4),(5,1.4),(10,1.5),(15,1.6),(20,1.7),(25,1.9),(30,2.1),(35,2.3),(40,2.4),(45,2.5),(50,2.6),
 (55,2.7),(60,2.8),(65,2.8),(70,2.8),(80,2.9),(85,2.9),(90,3.0),(95,3.0),(100,3.0),(110,3.1),(120,3.1),
 (130,3.2),(140,3.2),(150,3.3),(160,3.3),(170,3.4),(180,3.4),(190,3.5),(200,3.5),(210,3.6),(220,3.65),
 (230,3.7),(240,3.7),(250,3.8),(260,3.8),(270,3.9),(280,3.9),(290,4.0),(300,4.0)]
def logA0(d):
    xs, ys = zip(*TABLE); return float(np.interp(d, xs, ys))
def hutton_boore(r):  # -log A0, Hutton & Boore (1987), r hypocentral km
    return 1.110 * math.log10(r / 100) + 0.00189 * (r - 100) + 3.0

def wa_mm(vel, sr, V=2800.0, h=0.8, T0=0.8):
    x = np.asarray(vel, float).copy()
    good = np.isfinite(x)
    i = np.arange(len(x)); p = np.polyfit(i[good], x[good], 1)
    x = np.where(good, x - np.polyval(p, i), 0.0)
    m = min(len(x) // 2, int(round(1.5 * sr)))
    w = 0.5 * (1 - np.cos(np.pi * np.arange(m) / m))
    x[:m] *= w; x[len(x) - m:] *= w[::-1]
    N = 1 << int(math.ceil(math.log2(2 * len(x))))
    X = np.fft.rfft(x, N); f = np.fft.rfftfreq(N, 1 / sr)
    s = 2j * np.pi * f; w0 = 2 * np.pi / T0
    H = V * 1000 * s / (s * s + 2 * h * w0 * s + w0 * w0)
    y = np.fft.irfft(X * H, N)[:len(x)]
    y[~good] = np.nan
    return y

def extrema(y):
    idx = [k for k in range(len(y)) if np.isfinite(y[k])]
    v = y[idx]; d = np.sign(np.diff(v)); out = [idx[0]]; last = 0
    for k in range(1, len(d)):
        if d[k] != 0 and last != 0 and d[k] != last: out.append(idx[k])
        if d[k] != 0: last = d[k]
    out.append(idx[-1]); return out

def pp_all(y):
    e = extrema(y); v = y[e]; return np.max(np.abs(np.diff(v))) / 2
def pp_zz(y, frac=0.1):
    e = extrema(y); v = y[e]
    need = frac * np.max(np.abs(np.diff(v)))
    piv = [v[0]]; trend = 0; ext = v[0]
    for x in v[1:]:
        if trend == 0:
            if abs(x - piv[0]) >= need: trend = 1 if x > piv[0] else -1; ext = x
            else:
                # keep the most extreme start
                pass
        elif trend > 0:
            if x > ext: ext = x
            elif ext - x >= need: piv.append(ext); ext = x; trend = -1
        else:
            if x < ext: ext = x
            elif x - ext >= need: piv.append(ext); ext = x; trend = 1
    piv.append(ext)
    return np.max(np.abs(np.diff(piv))) / 2 if len(piv) > 1 else 0.0

out = {}
for d, ev in D['events'].items():
    E = json.load(open(R + d + '/event.json')); t0 = UTCDateTime(E['timeMs'] / 1000)
    stations = {s['sta']: s for s in json.load(open(R + d + '/stations.json'))}
    U = json.load(open(R + d + '/uuss-magnitudes.json'))
    uamp = {(a['sta'], a['cha']): a for a in U['amplitudes']}
    st = read(R + d + '/waveforms.mseed'); st.merge(method=0, fill_value=np.nan) if False else None
    rows = []
    print(f'\n===== {d}  UUSS ML {[m["value"] for m in U["network"] if m["type"].lower()=="ml"]}  app median {ev["median"]:.3f} (n={ev["n"]})')
    for s in ev['stations']:
        meta = stations.get(s['sta']); dist = s['distKm']
        for c in s['channels']:
            if c['gate'] != 'ok': continue
            ch = next(x for x in meta['channels'] if x['cha'] == c['cha'])
            tr = st.select(station=s['sta'], channel=c['cha'])
            if len(tr) != 1:
                tr = tr.copy().merge(method=0, fill_value=np.nan)
            tr = tr[0]
            data = np.asarray(tr.data, float)
            # trim NaN ends like the app
            # units: velocity sensitivity, or displacement sensitivity at f0 -> velocity = counts * 2 pi f0 / S_d
            if ch['units'].upper() == 'M/S': vel = data / ch['sensitivity']
            elif ch['units'].upper() == 'M': vel = data * 2 * math.pi * ch['sensitivityFreq'] / ch['sensitivity']
            else: raise SystemExit('unexpected units ' + ch['units'])
            sr = tr.stats.sampling_rate
            y = wa_mm(vel, sr)
            start = tr.stats.starttime - t0
            pS, sS = dist / 6.1, dist / 3.5
            a = int(max(0, round((pS - 2 - start) * sr))); b = int(min(len(y), round((sS + max(30, 0.3 * dist) - start) * sr)))
            seg = y[a:b]
            r = dict(dir=d, sta=s['sta'], cha=c['cha'], dist=dist, app=c['ampMm'], pp_all=pp_all(seg), pp_zz=pp_zz(seg),
                     zpk=float(np.nanmax(np.abs(seg))), uuss=uamp.get((s['sta'], c['cha']), {}).get('swingMm'),
                     uussML=uamp.get((s['sta'], c['cha']), {}).get('stationML'), w=uamp.get((s['sta'], c['cha']), {}).get('weight'),
                     vertical=s['vertical'])
            rows.append(r)
    for r in rows:
        u = r['uuss']
        print(f"{r['sta']:5s} {r['cha']} {r['dist']:6.1f} km  app {r['app']:.4g}  mine(zz10) {r['pp_zz']:.4g} "
              f"[mine/app {r['pp_zz']/r['app']:.3f}]  every-rev {r['pp_all']/r['app']:.3f}  0-pk/app {r['zpk']/r['app']:.3f}  "
              + (f"UUSS {u:.4g}  app/UUSS {r['app']/u:.3f}" if u else 'UUSS -'))
    out[d] = rows

    # independent station and event ML (stations with both horizontals ok; verticals + 0.21 when fallback)
    mls = []; mls_hb = []
    for s in ev['stations']:
        if s['gate'] != 'ok': continue
        rs = [r for r in rows if r['sta'] == s['sta']]
        if not rs: continue
        ml = np.mean([math.log10(r['pp_zz']) + logA0(r['dist']) for r in rs]) + (0.21 if s['vertical'] else 0)
        depth = max(E['depthKm'], 0)
        hyp = math.hypot(s['distKm'], depth)
        mlhb = np.mean([math.log10(r['pp_zz']) + hutton_boore(hyp) for r in rs]) + (0.21 if s['vertical'] else 0)
        mls.append(ml); mls_hb.append(mlhb)
        if abs(ml - s['ml']) > 0.01: print(f"   station {s['sta']}: mine {ml:.3f} app {s['ml']:.3f}")
    mls = np.array(mls)
    print(f"INDEPENDENT event ML: median {np.median(mls):.3f}  mean {np.mean(mls):.3f}  sd {np.std(mls, ddof=1):.3f}  n={len(mls)}   "
          f"(Hutton-Boore -logA0, hypocentral: median {np.median(mls_hb):.3f})")
    # what 2080/0.7 would give: shift each channel by its own frequency-dependent factor (recompute)

# summary of ratios vs UUSS
allr = [r for d in out for r in out[d] if r['uuss'] and not r['vertical']]
rat = np.array([r['app'] / r['uuss'] for r in allr])
ratm = np.array([r['pp_zz'] / r['uuss'] for r in allr])
rata = np.array([r['pp_all'] / r['uuss'] for r in allr])
print(f"\nHorizontal channels with a UUSS amplitude: {len(rat)}")
for name, x in [('app', rat), ('mine zig-zag 10%', ratm), ('every reversal', rata)]:
    print(f"  {name:18s} median {np.median(x):.4f}  within 2%: {np.mean(np.abs(x-1)<=0.02)*100:.0f}%  within 10%: {np.mean(np.abs(x-1)<=0.10)*100:.0f}%  min {x.min():.3f} max {x.max():.3f}")
json.dump(out, open('/home/claude/review/magnitude/out/check2_rows.json', 'w'), indent=1, default=float)
