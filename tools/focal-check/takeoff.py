"""Takeoff angles for a Utah beach ball: three ways compared with UUSS's own.

A stereonet needs the angle at which each station's ray left the quake (the takeoff angle,
0 = straight down, 90 = level, over 90 = upward). It depends on the station's distance and on
the rock speeds. Compared here, for every P arrival with a polarity in out/polarities.json:

  (a) flat layers, computed directly (what a browser can do in a few lines): the first
      arrival of the direct wave (up from the quake) and the waves that run along each
      faster layer below it (head waves, e.g. Pn along the top of the mantle);
  (b) ObsPy TauP with the same layers on top of iasp91's mantle (a spherical Earth; the way a
      table would be made offline);
  (c) ObsPy TauP with plain iasp91 (a global model, its crust not Utah's);
  (d) the takeoff angles UUSS reports with each arrival in ComCat (from its location program
      and models): the reference.

For each, the angle's difference from UUSS's, and how many polarities then fit the published
mechanism. Also (e) the "azimuth only" shortcut, which plots every station at one takeoff.

Run:  python tools/focal-check/takeoff.py   (needs out/polarities.json, out/utah-mechanisms.json)
Writes out/takeoff.json.
"""
import json
import math
import pathlib

import numpy as np
from obspy.taup import TauPyModel
from obspy.taup.taup_create import build_taup_model

import fc_common as fc

# UUSS's "Wasatch Front model" for locating quakes, 1981-2012 (Keller et al. 1975, with a
# 7.9 km/s half-space): UUSS, "Computation of UUSS Earthquake Locations: 1981-2012",
# https://quake.utah.edu/resources/location-computation-1981-2012/ (planning/focal-sources.md).
# Top of each layer in km, P speed in km/s; the last line is the mantle. UUSS also used a
# Colorado Plateau model for stations on the Plateau; the model used since 2012 is not confirmed.
UTAH_LAYERS = [(0.0, 3.4), (1.4, 5.9), (15.5, 6.4), (25.4, 7.5), (42.0, 7.9)]


def layered_first_arrival(layers, h, dist_km):
    """First P arrival in flat layers: (time s, takeoff deg, kind). Station at the surface."""
    tops = [l[0] for l in layers]; v = [l[1] for l in layers]
    s = max(k for k, z in enumerate(tops) if z <= h)  # source layer
    best = None
    # direct wave, going up: thicknesses above the source
    th = [(min(tops[k + 1], h) if k + 1 < len(tops) else h) - tops[k] for k in range(s + 1)]
    th[s] = h - tops[s]
    vmax = max(v[: s + 1])
    if h == 0:
        best = (dist_km / v[0], 90.0, "direct")
    else:
        lo, hi = 0.0, (1 / vmax) * (1 - 1e-12)

        def X(p):
            return sum(t * p * v[k] / math.sqrt(1 - (p * v[k]) ** 2) for k, t in enumerate(th))
        for _ in range(200):
            mid = (lo + hi) / 2
            if X(mid) < dist_km:
                lo = mid
            else:
                hi = mid
        p = (lo + hi) / 2
        t = sum(tk / (v[k] * math.sqrt(1 - (p * v[k]) ** 2)) for k, tk in enumerate(th))
        best = (t, 180 - math.degrees(math.asin(min(1, p * v[s]))), "direct")
    # head waves along the top of each faster layer below the source
    for m in range(s + 1, len(layers)):
        if v[m] <= max(v[:m]):
            continue
        p = 1 / v[m]
        t, x = dist_km * p, 0.0
        for k in range(m):
            thick = tops[k + 1] - tops[k]
            down = max(0.0, tops[k + 1] - max(h, tops[k]))  # part of layer k below the source
            eta = math.sqrt(1 / v[k] ** 2 - p ** 2)
            t += (thick + down) * eta
            x += (thick + down) * p * v[k] / math.sqrt(1 - (p * v[k]) ** 2)
        if dist_km >= x and t < best[0]:
            best = (t, math.degrees(math.asin(v[s] / v[m])), "head" + str(m))
    return best


def build_utah_taup():
    out = fc.CACHE / "taup"; out.mkdir(parents=True, exist_ok=True)
    src = pathlib.Path(__import__("obspy").__file__).parent / "taup" / "data" / "iasp91.tvel"
    lines = src.read_text().splitlines()
    mantle = [ln for ln in lines[2:] if float(ln.split()[0]) > UTAH_LAYERS[-1][0]]
    rows = []
    for k, (z, vp) in enumerate(UTAH_LAYERS[:-1]):
        bot = UTAH_LAYERS[k + 1][0]
        vs, rho = vp / 1.73, 2.7
        rows += [f"{z:10.3f}{vp:10.4f}{vs:10.4f}{rho:10.4f}", f"{bot:10.3f}{vp:10.4f}{vs:10.4f}{rho:10.4f}"]
    z, vp = UTAH_LAYERS[-1]
    rows.append(f"{z:10.3f}{vp:10.4f}{vp/1.75:10.4f}{3.3:10.4f}")
    tvel = out / "utah1d.tvel"
    tvel.write_text("\n".join(lines[:2] + rows + mantle) + "\n")
    if not (out / "utah1d.npz").exists():
        build_taup_model(str(tvel), output_folder=str(out), verbose=False)
    return TauPyModel(str(out / "utah1d.npz"))


def taup_takeoff(model, h, dist_deg):
    arr = model.get_travel_times(source_depth_in_km=max(h, 0.01), distance_in_degree=dist_deg,
                                 phase_list=["p", "P", "Pn", "Pg"])
    if not arr:
        return None
    a = min(arr, key=lambda x: x.time)
    return a.takeoff_angle, a.name


def main():
    pol = json.loads((fc.OUT / "polarities.json").read_text())
    mechs = {r["id"]: r for r in json.loads((fc.OUT / "utah-mechanisms.json").read_text())}
    utah = build_utah_taup(); iasp = TauPyModel("iasp91")
    diffs = {"layers": [], "taup_utah": [], "taup_iasp91": []}
    fit = {k: [0, 0] for k in ("uuss", "layers", "taup_utah", "taup_iasp91", "flat90", "flat45")}
    per_event = []
    for ev in pol:
        h = max(0.0, ev["origin"]["depthKm"])
        m = mechs.get(ev["id"])
        rows = [r for r in ev["rows"] if r["polarity"] in ("positive", "negative")
                and r["takeoff"] is not None and r["distDeg"] is not None]
        evrows = []
        for r in rows:
            dkm = r["distDeg"] * 111.19
            t_lay, toa_lay, kind = layered_first_arrival(UTAH_LAYERS, h, dkm)
            tu = taup_takeoff(utah, h, r["distDeg"]); ti = taup_takeoff(iasp, h, r["distDeg"])
            row = dict(sta=r["sta"], distKm=round(dkm, 1), uuss=r["takeoff"], layers=round(toa_lay, 1),
                       kind=kind, taup_utah=round(tu[0], 1) if tu else None,
                       taup_iasp91=round(ti[0], 1) if ti else None, polarity=r["polarity"], az=r["az"])
            evrows.append(row)
            for k in diffs:
                if row[k] is not None:
                    diffs[k].append(row[k] - row["uuss"])
            if m:
                s, d, rk = m["preferred"]["np1"]
                obs = 1 if r["polarity"] == "positive" else -1
                ref = fc.p_amplitude(s, d, rk, r["az"], r["takeoff"])
                if abs(ref) < 0.1:
                    continue  # judged near a nodal plane with UUSS's angles: left out for all
                for k, toa in (("uuss", r["takeoff"]), ("layers", toa_lay),
                               ("taup_utah", row["taup_utah"]), ("taup_iasp91", row["taup_iasp91"]),
                               ("flat90", 90.0), ("flat45", 45.0)):
                    if toa is None:
                        continue
                    amp = fc.p_amplitude(s, d, rk, r["az"], toa)
                    fit[k][0 if (amp > 0) == (obs > 0) else 1] += 1
        per_event.append(dict(id=ev["id"], depthKm=h, rows=evrows))
    print("Takeoff angle minus UUSS's (degrees), all P arrivals with a polarity:")
    for k, v in diffs.items():
        a = np.abs(np.array(v))
        print(f"  {k:12s} n={len(v):4d}  median |diff| {np.median(a):5.1f}  90th pct {np.percentile(a,90):5.1f}"
              f"  within 10 deg: {100*np.mean(a<=10):4.0f}%")
    print("\nPolarities fitting the published mechanism, by the takeoff angles used "
          "(rays near a nodal plane with UUSS's angles left out):")
    for k, (a, b) in fit.items():
        print(f"  {k:12s} {a:4d} of {a+b:4d} = {100*a/max(1,a+b):4.1f}%")
    # A few distances for the plan: takeoff by distance for a 5 km and a 12 km quake
    print("\nFlat layers, first arrival: takeoff by distance")
    for h in (4.0, 9.0, 12.0):
        line = []
        for dkm in (5, 10, 20, 40, 60, 80, 100, 120, 150, 200, 300):
            _, toa, kind = layered_first_arrival(UTAH_LAYERS, h, dkm)
            line.append(f"{dkm}km:{toa:.0f}{'(' + kind + ')' if kind != 'direct' else ''}")
        print(f"  depth {h:4.1f} km: " + "  ".join(line))
    # v2 (P10-focal-v2, after M1's review): where the first arrival first jumps to a wave along a
    # deeper layer, which layer that is, and where the mantle wave (head4, Pn) first comes first.
    # head2 and head3 run along the tops of the 6.4 and 7.5 km/s layers (15.5 and 25.4 km): crust.
    print("v2: the first jump, 0.5 km steps (depth: distance, takeoff before -> after, layer; mantle wave first from)")
    for h in (4.0, 6.0, 8.0, 10.0, 12.0):
        prev, jump, mantle = None, None, None
        for x in np.arange(20.0, 400.0, 0.5):
            _, toa, kind = layered_first_arrival(UTAH_LAYERS, h, x)
            if jump is None and kind != "direct":
                jump = f"{x:.1f} km, {prev:.0f} -> {toa:.0f} deg, {kind}"
            if kind == "head4":
                mantle = x
                break
            prev = toa
        print(f"  depth {h:4.1f} km: {jump}; mantle wave first from {mantle:.1f} km")
    fc.save_json("takeoff.json", dict(layers=UTAH_LAYERS, fit=fit, events=per_event,
                                      diffSummary={k: dict(n=len(v), medianAbs=float(np.median(np.abs(v))))
                                                   for k, v in diffs.items()}))


if __name__ == "__main__":
    main()
