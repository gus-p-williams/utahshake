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
    subsets = subset_fits(pts, comp)
    check_notebook_copy(feats)
    fc.save_json("magna-aftershocks.json", dict(fits=fits, section=sect, comparison=comp, subsets=subsets,
                                                hypocenters=[h[:4] for h in hyp]))


# ---------- v2 (session P10-focal-v2, 2026-12-11, after M1's review) ----------
# How much the plane depends on which aftershocks are used. The fit above (1,785 at 4-16 km)
# leans on a separate shallow cluster 5-14 km east of the mainshock; without it the main cloud
# is nearly a ball and its best plane dips much more steeply. What holds in every subset is the
# dip direction: west, not north-east.

EAST_CLUSTER_KM = 5.0  # aftershocks more than this far east of the mainshock: the eastern cluster
NEAR_KM = 4.0          # "near the mainshock": within this distance of the epicenter


def _dip(pts):
    """The dip of plane_fit's plane, without the full SVD (same normal: least spread)."""
    _, _, vt = np.linalg.svd(pts - pts.mean(axis=0), full_matrices=False)
    return math.degrees(math.acos(abs(vt[2][2])))


def bootstrap_dip(sel, n=1000, seed=2026):
    """5th-95th percentile of the fitted dip over n resamples (with replacement), fixed seed."""
    rng = np.random.default_rng(seed)
    dips = [_dip(sel[rng.integers(0, len(sel), len(sel))]) for _ in range(n)]
    return [round(float(np.percentile(dips, 5)), 1), round(float(np.percentile(dips, 95)), 1)]


def subset_fits(pts, comp):
    deep = (pts[:, 2] >= 4) & (pts[:, 2] <= 16)
    main_cloud = pts[:, 0] <= EAST_CLUSTER_KM
    near = np.hypot(pts[:, 0], pts[:, 1]) <= NEAR_KM
    cases = [("all within 15 km", np.ones(len(pts), bool)),
             ("depth 4-16 km (the v1 fit)", deep),
             ("depth 4-16 km, without the eastern cluster", deep & main_cloud),
             ("all depths, without the eastern cluster", main_cloud),
             (f"depth 4-16 km, within {NEAR_KM:.0f} km of the epicenter", deep & near)]
    print("\nv2: the plane by subset (bootstrap: 1,000 resamples, 5th-95th percentile of the dip)")
    out = []
    for label, m in cases:
        sel = pts[m]
        s, d, dd, th, spread = plane_fit(sel)
        lo, hi = bootstrap_dip(sel)
        angles = {f"{c['source']} {c['method']} {c['plane']}": round(angle_between_planes(
            c["strike"], c["dip"], s, d), 1) for c in comp}
        out.append(dict(label=label, n=int(m.sum()), strike=round(s, 1), dip=round(d, 1), dipdir=round(dd, 1),
                        dipRange90=[lo, hi], spreadKm=[round(x, 2) for x in spread], anglesToPlanes=angles))
        print(f"  {label:48s} n={int(m.sum()):5d}: dip {d:4.1f} toward {dd:3.0f} (90%: {lo:.0f}-{hi:.0f}); "
              f"spread {np.round(spread, 1)} km")
        print("      angle to UUSS 34W {:.0f}, USGS regional 38W {:.0f}, W-phase 63W {:.0f}; to the NE-dipping planes: "
              "UUSS 64NE {:.0f}, regional 56NE {:.0f}, W-phase 29NE {:.0f}".format(
                  *(angle_between_planes(c["strike"], c["dip"], s, d) for c in
                    (comp[1], comp[4], comp[3], comp[0], comp[5], comp[2]))))
    e = pts[~main_cloud]
    print(f"  the eastern cluster (more than {EAST_CLUSTER_KM:.0f} km east): {len(e)} aftershocks, "
          f"{e[:, 0].min():.0f}-{e[:, 0].max():.0f} km east, depth 10th-90th percentile "
          f"{np.percentile(e[:, 2], 10):.1f}-{np.percentile(e[:, 2], 90):.1f} km (median {np.median(e[:, 2]):.1f})")
    return out


def check_notebook_copy(feats):
    """The Aftershock Lab notebook's saved copy (docs/notebooks/data/magna-2020-usgs.csv: within
    20 km, from 11 March 2020, every magnitude) filtered to this script's selection: does it
    give the same aftershocks?"""
    import csv
    path = fc.HERE.parents[1] / "docs" / "notebooks" / "data" / "magna-2020-usgs.csv"
    if not path.exists():
        print("  notebook copy: not found")
        return
    rows = list(csv.DictReader(path.open(encoding="utf-8")))

    def km(lat, lon):  # great-circle distance from the mainshock
        p1, p2, dl = math.radians(LAT0), math.radians(lat), math.radians(lon - LON0)
        c = math.sin(p1) * math.sin(p2) + math.cos(p1) * math.cos(p2) * math.cos(dl)
        return 6371.0 * math.acos(min(1.0, c))

    sel = {r["id"] for r in rows if r["time"] >= "2020-03-18T13:09:00" and r["mag"] and float(r["mag"]) >= 0.5
           and r["type"] == "earthquake" and r["depth"] and km(float(r["latitude"]), float(r["longitude"])) <= 15}
    ours = {f["id"] for f in feats if f["properties"].get("type") == "earthquake"
            and f["geometry"]["coordinates"][2] is not None}
    print(f"  the Aftershock Lab notebook's saved copy: {len(rows)} rows; after the mainshock, M0.5+, within "
          f"15 km: {len(sel)}; the same ids as here: {sel == ours} ({len(sel & ours)} shared)")


if __name__ == "__main__":
    main()
