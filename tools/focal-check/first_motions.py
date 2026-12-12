"""Can students read first motions themselves, and do they fit the published mechanism?

For a few quakes, downloads the vertical record at every station with a UUSS P pick
(EarthScope FDSN), and reads the first motion with an automatic threshold reader, a stand-in
for a student (not a careful one: its extra readings are right less often, see the v2 checks):
zoom on the analysts' P pick, see whether the first swing goes up or down, and judge whether it
stands clear of the noise. The reader works on the record with only its mean removed, and again
after the app's kind of filter (a causal Butterworth band-pass, 1-10 Hz; 2nd-order here, the
app's is 4th-order, checked in v2), which keeps the sign of the first swing.

Clarity of the first swing (its peak over the noise's standard deviation before P):
  clear >= 10, weak 4-10, unreadable < 4 (or no data, or the onset more than 0.3 s from the pick).

Then: agreement with the analysts' polarities; agreement with the published mechanism
(UUSS's takeoff angles); a grid search for the double couple that fits the clear first
motions best (strike, dip and rake every 5 degrees; misfit = number of wrong stations), and
how far that best fit is from the published mechanism (Kagan angle).

Run:  python tools/focal-check/first_motions.py   (needs out/polarities.json and
out/utah-mechanisms.json from polarities.py and mechanisms.py)
Writes out/first-motions.json.
"""
import io
import json
import math

import numpy as np
from obspy import UTCDateTime, read, read_inventory
from scipy.signal import butter, lfilter

import fc_common as fc

EVENTS = {
    "uu80162166": "Junction M3.3 (Quake Explorer sample; no published mechanism)",
    "uu60363602": "Magna M5.7 (Quake Explorer sample)",
    "uu80158051": "Kenilworth M2.7 (Quake Explorer sample; all analyst polarities down)",
    "uu80129556": "West Valley City M3.5, 2026-02-14 (Salt Lake Valley, near Magna)",
    "uu80127891": "40 km S of Evanston M4.7, 2026-01-22 (oblique)",
}
CLEAR, WEAK = 10.0, 4.0


def station_meta(net, sta, t):
    url = fc.query(fc.STATION, network=net, station=sta, level="response",
                   starttime=(t - 60).isoformat()[:19], endtime=(t + 60).isoformat()[:19])
    raw = fc.fetch(url, binary=True)
    return read_inventory(io.BytesIO(raw)) if raw else None


def get_z(row, t):
    net, sta, loc = row["net"], row["sta"], row["loc"] or ""
    cha = row["cha"][:2] + "Z"
    url = fc.query(fc.DATASELECT, net=net, sta=sta, loc=loc or "--", cha=cha,
                   start=(t - 12).isoformat()[:23], end=(t + 4).isoformat()[:23])
    raw = fc.fetch(url, binary=True)
    if not raw:
        return None, None
    st = read(io.BytesIO(raw))
    st.merge(fill_value=None)
    if not st:
        return None, None
    tr = st[0]
    inv = station_meta(net, sta, t)
    sign = 1.0
    if inv:
        try:
            ch = inv.select(location=loc, channel=cha)[0][0][0]
            if ch.dip is not None and ch.dip > 0:  # +90 = positive down
                sign = -1.0
            if ch.response and ch.response.instrument_sensitivity and ch.response.instrument_sensitivity.value < 0:
                sign = -sign
        except (IndexError, AttributeError):
            pass
    return tr, sign


def read_first_motion(tr, sign, tpick, band=None, order=2):
    sr = tr.stats.sampling_rate
    x = np.ma.filled(tr.data.astype(float), np.nan) * sign
    if np.isnan(x).any():
        return dict(cls="unreadable", why="gap")
    t0 = tr.stats.starttime
    i_pick = int(round((tpick - t0) * sr))
    if i_pick < int(6 * sr) or i_pick + int(1 * sr) > len(x):
        return dict(cls="unreadable", why="short record")
    x = x - np.mean(x[: i_pick - int(0.3 * sr)])
    if band:
        # order 2 is the v1 reading; the app's filter is createButterworth(4, ...) (v2 check below)
        b, a = butter(order, [band[0], min(band[1], 0.45 * sr)], btype="bandpass", fs=sr)
        x = lfilter(b, a, x)  # causal, forward only
    noise = x[i_pick - int(5 * sr): i_pick - int(0.3 * sr)]
    sd = float(np.std(noise)) or 1e-30
    lo, hi = i_pick - int(0.15 * sr), i_pick + int(0.5 * sr)
    seg = x[lo:hi]
    above = np.nonzero(np.abs(seg - np.mean(noise)) > 4 * sd)[0]
    if not len(above):
        return dict(cls="unreadable", why="no onset above noise", snr=0.0)
    i_on = lo + int(above[0])
    s = np.sign(x[i_on])
    # first swing: from the onset until the record crosses back through zero
    j = i_on
    while j < len(x) - 1 and np.sign(x[j + 1]) == s and j - i_on < int(1.0 * sr):
        j += 1
    peak = float(np.max(np.abs(x[i_on: j + 1])))
    snr = peak / sd
    lag = (i_on - i_pick) / sr
    cls = "clear" if snr >= CLEAR else "weak" if snr >= WEAK else "unreadable"
    if abs(lag) > 0.3:
        cls = "unreadable"
    return dict(cls=cls, motion="up" if s > 0 else "down", snr=round(snr, 1), lagSec=round(lag, 3))


# ---------- grid search and Kagan angle ----------

def grid_mechanisms(step=5):
    out = []
    for s in range(0, 360, step):
        for d in range(step, 91, step):
            for r in range(-180, 180, step):
                out.append((s, d, r))
    return np.array(out, dtype=float)


def amplitudes(grid, az, toa):
    s, d, r = (np.radians(grid[:, k])[:, None] for k in range(3))
    a, i = np.radians(az)[None, :], np.radians(toa)[None, :]
    n = (-np.sin(d) * np.sin(s), np.sin(d) * np.cos(s), -np.cos(d))
    u = (np.cos(r) * np.cos(s) + np.cos(d) * np.sin(r) * np.sin(s),
         np.cos(r) * np.sin(s) - np.cos(d) * np.sin(r) * np.cos(s), -np.sin(r) * np.sin(d))
    ray = (np.sin(i) * np.cos(a), np.sin(i) * np.sin(a), np.cos(i))
    nr = n[0] * ray[0] + n[1] * ray[1] + n[2] * ray[2]
    ur = u[0] * ray[0] + u[1] * ray[1] + u[2] * ray[2]
    return 2 * nr * ur


def frame(sdr):
    n, u = fc.fault_vectors(*sdr)
    n, u = np.array(n), np.array(u)
    t = (n + u) / math.sqrt(2); p = (n - u) / math.sqrt(2); b = np.cross(t, p)
    return np.array([t, p, b])


def kagan(sdr1, sdr2):
    f1, f2 = frame(sdr1), frame(sdr2)
    best = 180.0
    for flip in ([1, 1, 1], [-1, -1, 1], [-1, 1, -1], [1, -1, -1]):
        r = (f2 * np.array(flip)[:, None]).T @ f1
        c = (np.trace(r) - 1) / 2
        best = min(best, math.degrees(math.acos(max(-1, min(1, c)))))
    return round(best, 1)


def main():
    pol = {e["id"]: e for e in json.loads((fc.OUT / "polarities.json").read_text())}
    mechs = {r["id"]: r for r in json.loads((fc.OUT / "utah-mechanisms.json").read_text())}
    grid = grid_mechanisms()
    results = []
    app_filter = {}  # v2: the same reading with the app's 4th-order filter (printed, not saved)
    for eid, label in EVENTS.items():
        ev = pol[eid]
        mech = mechs.get(eid)
        rows = []
        app_filter[eid] = []
        for r in ev["rows"]:
            t = UTCDateTime(r["time"])
            tr, sign = get_z(r, t)
            if tr is None:
                rows.append(dict(r, raw=dict(cls="unreadable", why="no data"), band=dict(cls="unreadable", why="no data")))
                app_filter[eid].append(dict(cls="unreadable", why="no data"))
                continue
            rows.append(dict(r, raw=read_first_motion(tr, sign, t),
                             band=read_first_motion(tr, sign, t, band=(1.0, 10.0))))
            app_filter[eid].append(read_first_motion(tr, sign, t, band=(1.0, 10.0), order=4))
        # summaries
        summ = {}
        for key in ("raw", "band"):
            cl = [x for x in rows if x[key]["cls"] == "clear"]
            wk = [x for x in rows if x[key]["cls"] == "weak"]
            ana = [x for x in cl if x["polarity"] in ("positive", "negative")]
            agree_ana = sum(1 for x in ana if (x[key]["motion"] == "up") == (x["polarity"] == "positive"))
            summ[key] = dict(clear=len(cl), weak=len(wk), of=len(rows),
                             agreeAnalyst=f"{agree_ana}/{len(ana)}",
                             gapClear=round(az_gap([x["az"] for x in cl])))
        use = [x for x in rows if x["band"]["cls"] == "clear" and x["takeoff"] is not None]
        fit = None
        if mech:
            s, d, rk = mech["preferred"]["np1"]
            ag = dis = near = 0
            for x in use:
                amp = fc.p_amplitude(s, d, rk, x["az"], x["takeoff"])
                if abs(amp) < 0.1:
                    near += 1
                elif (amp > 0) == (x["band"]["motion"] == "up"):
                    ag += 1
                else:
                    dis += 1
            fit = dict(agree=ag, disagree=dis, nearNodal=near)
        best = None
        if len(use) >= 6:
            az = np.array([x["az"] for x in use]); toa = np.array([x["takeoff"] for x in use])
            obs = np.array([1 if x["band"]["motion"] == "up" else -1 for x in use])
            amp = amplitudes(grid, az, toa)
            miss = np.sum(np.sign(amp) != obs[None, :], axis=1)
            m0 = int(miss.min())
            ok = grid[miss == m0]
            best = dict(misfit=m0, n=len(use), nBest=int(len(ok)), example=[float(v) for v in ok[0]])
            if mech:
                ks = [kagan(tuple(m), tuple(mech["preferred"]["np1"])) for m in ok]
                best["kaganToPublished"] = dict(min=min(ks), median=float(np.median(ks)), max=max(ks))
                pub_miss = int(np.sum(np.sign(amplitudes(np.array([mech["preferred"]["np1"]]), az, toa))[0] != obs))
                best["publishedMisfit"] = pub_miss
            classes = {}
            for m in ok:
                c = fc.fault_class(*m)
                classes[c] = classes.get(c, 0) + 1
            best["classesOfBestFits"] = classes
        res = dict(id=eid, label=label, summary=summ, fitToPublished=fit, gridFit=best, rows=rows,
                   published=mech["preferred"] if mech else None)
        results.append(res)
        print(f"\n{eid} {label}")
        for key in ("raw", "band"):
            sm = summ[key]
            print(f"  {key:4s}: clear {sm['clear']}, weak {sm['weak']} of {sm['of']} picked stations; "
                  f"agree with analysts {sm['agreeAnalyst']}; azimuth gap of the clear ones {sm['gapClear']} deg")
        if fit:
            print(f"  clear (1-10 Hz) vs published {mech['preferred']['source']} mechanism: "
                  f"{fit['agree']} agree, {fit['disagree']} disagree, {fit['nearNodal']} near a nodal plane")
        if best:
            print(f"  grid search on {best['n']} clear first motions: best misfit {best['misfit']} "
                  f"({best['nBest']} mechanisms tie); classes {best['classesOfBestFits']}"
                  + (f"; published mechanism misfit {best['publishedMisfit']}; Kagan angle best fits to it "
                     f"{best['kaganToPublished']}" if mech else ""))
    fc.save_json("first-motions.json", results)
    v2_checks(results, app_filter, pol)


# ---------- v2 (session P10-focal-v2, 2026-12-11, after M1's review) ----------

def fit_count(rows, sdr, motion):
    """agree, disagree, near a plane (|A| < 0.1) for rows with a reading, on mechanism sdr."""
    ag = dis = near = 0
    for x in rows:
        amp = fc.p_amplitude(*sdr, x["az"], x["takeoff"])
        if abs(amp) < 0.1:
            near += 1
        elif (amp > 0) == (motion(x) == "up"):
            ag += 1
        else:
            dis += 1
    return ag, dis, near


def v2_checks(results, app_filter, pol):
    """M1's review, points 3 and 6 (misleading 2): the extra readings, the app's filter and the
    one-sign puzzle (Kenilworth)."""
    print("\nv2 checks")
    # 1. Are the reader's extra readings (where the analysts marked no polarity) as good?
    tot = {"marked": [0, 0, 0], "undecidable": [0, 0, 0]}
    for res in results:
        if not res["published"]:
            continue
        sdr = tuple(res["published"]["np1"])
        use = [x for x in res["rows"] if x["band"]["cls"] == "clear" and x["takeoff"] is not None]
        for key, sel in (("marked", [x for x in use if x["polarity"] in ("positive", "negative")]),
                         ("undecidable", [x for x in use if x["polarity"] not in ("positive", "negative")])):
            f = fit_count(sel, sdr, lambda x: x["band"]["motion"])
            tot[key] = [a + b for a, b in zip(tot[key], f)]
    for key, (ag, dis, near) in tot.items():
        print(f"  clear readings vs the published mechanism (Magna, West Valley City, S of Evanston), where the "
              f"analysts {'marked a polarity' if key == 'marked' else 'marked none'}: {ag} of {ag + dis} fit "
              f"({100 * ag / max(1, ag + dis):.0f}%), {near} near a plane")
    # 2. The same reading with the app's filter (4th-order causal Butterworth, 1-10 Hz).
    print("  with the app's 4th-order filter instead of 2nd-order (clear / weak; agreement with the analysts; "
          "fit to the published mechanism):")
    for res in results:
        r4 = app_filter[res["id"]]
        cl = [(x, y) for x, y in zip(res["rows"], r4) if y["cls"] == "clear"]
        wk = sum(1 for y in r4 if y["cls"] == "weak")
        ana = [(x, y) for x, y in cl if x["polarity"] in ("positive", "negative")]
        agree = sum(1 for x, y in ana if (y["motion"] == "up") == (x["polarity"] == "positive"))
        same = sum(1 for x, y in zip(res["rows"], r4) if x["band"]["cls"] == "clear" and y["cls"] == "clear"
                   and x["band"]["motion"] == y["motion"])
        both = sum(1 for x, y in zip(res["rows"], r4) if x["band"]["cls"] == "clear" and y["cls"] == "clear")
        line = (f"    {res['id']} {res['label'][:24]:24s}: clear {len(cl)}, weak {wk} of {len(r4)}; agree with "
                f"analysts {agree}/{len(ana)}; same motion as the 2nd-order reading at {same} of {both} clear in both")
        if res["published"]:
            rows = [dict(x, m4=y["motion"]) for x, y in cl if x["takeoff"] is not None]
            ag, dis, near = fit_count(rows, tuple(res["published"]["np1"]), lambda x: x["m4"])
            line += f"; vs published: {ag} agree, {dis} disagree, {near} near"
        print(line)
    # 3. One sign: every reading a pull (or a push). A stated rule for F's flag.
    print("  one-sign rule: every analyst polarity has the same sign, with at least 8 of them "
          f"(all {len(pol)} quakes of polarities.py):")
    for eid, ev in pol.items():
        p = [r["polarity"] for r in ev["rows"] if r["polarity"] in ("positive", "negative")]
        if len(p) >= 8 and len(set(p)) == 1:
            m = ev.get("fit")
            print(f"    {eid} {ev['label'][:40]:40s} {len(p)} {'up' if p[0] == 'positive' else 'down'}; "
                  f"mechanism: {m['cls'] + ' (' + m['mech'] + ')' if m else 'none'}")
    for res in results:
        cl = [x for x in res["rows"] if x["band"]["cls"] == "clear" and x["takeoff"] is not None]
        up = [x for x in cl if x["band"]["motion"] == "up"]
        dn = [x for x in cl if x["band"]["motion"] == "down"]
        if len(cl) >= 8 and min(len(up), len(dn)) <= 0.1 * len(cl):
            minority = up if len(up) < len(dn) else dn
            print(f"    {res['id']} read from the records: {len(dn)} down, {len(up)} up of {len(cl)} clear; "
                  f"an all-{'pulls' if len(dn) > len(up) else 'pushes'} source gets {len(minority)} wrong:")
            for x in minority:
                print(f"      {x['sta']} {x['band']['motion']} (signal/noise {x['band']['snr']}, "
                      f"{x['band']['lagSec']:+.2f} s from the pick, {x['distDeg'] * 111.19:.0f} km, "
                      f"takeoff {x['takeoff']:.0f}; analysts: {x['polarity']})")
            if res["gridFit"]:
                print(f"      best double couple: {res['gridFit']['misfit']} wrong "
                      f"({res['gridFit']['classesOfBestFits']}); every ray's takeoff "
                      f"{min(x['takeoff'] for x in cl):.0f}-{max(x['takeoff'] for x in cl):.0f} deg")


def az_gap(azs):
    azs = [a for a in azs if a is not None]
    if len(azs) < 2:
        return 360.0
    a = sorted(x % 360 for x in azs)
    return max([b - a_ for a_, b in zip(a, a[1:])] + [a[0] + 360 - a[-1]])


if __name__ == "__main__":
    main()
