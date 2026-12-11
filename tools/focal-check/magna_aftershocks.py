"""Which of Magna's two nodal planes do the aftershocks follow?

Reads the 2020 Magna sequence from USGS ComCat (UUSS routine locations, not relocated:
depths can be off by a few km), fits a plane to the hypocenters (least squares by principal
components, weighted equally), and compares its strike and dip with each nodal plane of the
published mechanisms (UUSS TDMT, USGS W-phase Mww, USGS regional Mwr).

Run:  python tools/focal-check/magna_aftershocks.py
Writes out/magna-aftershocks.json (hypocenters, the fit and the comparison).
"""
import json
import math

import numpy as np

import fc_common as fc

MAIN = "uu60363602"
LAT0, LON0 = 40.751, -112.0783


def xy(lat, lon):
    kx = 111.32 * math.cos(math.radians(LAT0))
    return (lon - LON0) * kx, (lat - LAT0) * 111.19  # east, north in km


def plane_fit(pts):
    """Best-fit plane through points (east, north, depth-down): strike, dip (right-hand rule)."""
    c = pts.mean(axis=0)
    _, s, vt = np.linalg.svd(pts - c)
    n = vt[2]  # normal = direction of least spread
    if n[2] > 0:  # make the normal point up (depth axis is down)
        n = -n
    e, nn, d = n
    dip = math.degrees(math.acos(-d))
    dipdir = math.degrees(math.atan2(e, nn)) % 360  # horizontal direction the plane dips toward
    strike = (dipdir - 90) % 360
    thickness = s[2] / math.sqrt(len(pts))  # rms distance from the plane, km
    return strike, dip, dipdir, thickness, s / math.sqrt(len(pts))


def dipdir(strike):
    return (strike + 90) % 360


def angle_between_planes(s1, d1, s2, d2):
    def normal(s, d):
        s, d = math.radians(s), math.radians(d)
        return np.array([-math.sin(d) * math.sin(s), math.sin(d) * math.cos(s), -math.cos(d)])
    a = abs(float(normal(s1, d1) @ normal(s2, d2)))
    return math.degrees(math.acos(min(1, a)))


def main():
    url = fc.query(fc.EVENT, format="geojson", starttime="2020-03-18T13:09:00",
                   endtime="2020-12-31", latitude=LAT0, longitude=LON0, maxradiuskm=15,
                   minmagnitude=0.5, orderby="time-asc", limit=20000)
    feats = json.loads(fc.fetch(url))["features"]
    hyp = []
    for f in feats:
        lon, lat, dep = f["geometry"]["coordinates"]
        if f["properties"].get("type") != "earthquake" or dep is None:
            continue
        e, n = xy(lat, lon)
        hyp.append((e, n, dep, f["properties"]["mag"], f["id"]))
    pts = np.array([[h[0], h[1], h[2]] for h in hyp])
    print(f"{len(hyp)} quakes M0.5+ within 15 km, 18 Mar - 31 Dec 2020 (ComCat, UUSS locations)")
    print(f"depths: 10th-90th percentile {np.percentile(pts[:,2],10):.1f}-{np.percentile(pts[:,2],90):.1f} km")
    # Fit the deeper, better-constrained part too (shallow events may be mislocated).
    fits = {}
    for label, sel in (("all", pts), ("depth 4-16 km", pts[(pts[:, 2] >= 4) & (pts[:, 2] <= 16)])):
        s, d, dd, th, spread = plane_fit(sel)
        fits[label] = dict(n=len(sel), strike=round(s, 1), dip=round(d, 1), dipdir=round(dd, 1),
                           rmsFromPlaneKm=round(th, 2), spreadKm=[round(x, 2) for x in spread])
        print(f"plane fit ({label}, n={len(sel)}): strike {s:.0f}, dip {d:.0f} toward {dd:.0f}; "
              f"rms off the plane {th:.1f} km; spread along the three axes {np.round(spread,1)} km")
    # Simple E-W cross-section statistics: mean depth in 2-km bins of east distance.
    bins = {}
    for e, n, dep, *_ in hyp:
        if abs(n) <= 8:
            bins.setdefault(int(math.floor(e / 2)) * 2, []).append(dep)
    sect = {k: (len(v), round(float(np.median(v)), 1)) for k, v in sorted(bins.items()) if len(v) >= 10}
    print("E-W section (|north| <= 8 km): east-km bin -> (count, median depth):", sect)

    detail = fc.event_detail(MAIN)
    from mechanisms import planes_from_product, method
    comp = []
    for pr in detail["properties"]["products"]["moment-tensor"]:
        np1, np2, _ = planes_from_product(pr["properties"])
        for k, pl in (("np1", np1), ("np2", np2)):
            row = dict(source=pr["source"], method=method("moment-tensor", pr["properties"], pr["code"]),
                       plane=k, strike=pl[0], dip=pl[1], rake=pl[2], dipdir=round(dipdir(pl[0]), 1),
                       angleToAftershockPlane=round(angle_between_planes(
                           pl[0], pl[1], fits["depth 4-16 km"]["strike"], fits["depth 4-16 km"]["dip"]), 1))
            comp.append(row)
            print(f"  {row['source']:3s} {row['method']:26s} {k}: strike {pl[0]:6.1f} dip {pl[1]:5.1f} "
                  f"(dips toward {row['dipdir']:5.1f}) rake {pl[2]:7.1f}  -> {row['angleToAftershockPlane']:5.1f} deg "
                  f"from the aftershock plane")
    fc.save_json("magna-aftershocks.json", dict(fits=fits, section=sect, comparison=comp,
                                                hypocenters=[h[:4] for h in hyp]))


if __name__ == "__main__":
    main()
