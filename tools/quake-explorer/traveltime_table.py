"""Travel-time table for distant quakes (Quake Explorer, investigation D).

Writes docs/app/data/traveltimes-iasp91.json: for each quake depth and each
distance (0-180 degrees), the arrival times of each kind of body wave through
the iasp91 Earth model, computed with ObsPy's TauP, one named column per kind:

  P      direct P (P, p, Pn, Pg): through the crust and mantle. It stops at the
         ray that grazes the core, about 98 degrees.
  Pdiff  P bent around the core: weak, from the grazing ray on.
  PKP    P through the core (PKIKP, through the inner core, from about 114
         degrees; PKP from about 145 degrees): the core waves students see.
  S      direct S (S, s, Sn, Sg). It stops at the core too, about 99 degrees.
  Sdiff  S bent around the core: weak.
  SKS    S that crossed the outer core as a P wave (SKS, SKIKS). From about 83
         degrees it arrives before direct S.

null where a wave does not reach that distance. Pphase, PKPphase, Sphase and
SKSphase give TauP's name for each time (e.g. "Pn" near the quake, "PKIKP").

reach gives, for each column and depth, the first and last distance (to 0.01
degree) at which that wave arrives. A wave usually ends between two whole
degrees (direct P at 98.3 for a surface quake), so the app reads the table up to
there, not only up to the last whole degree (code review of phase 1, item a).

The app looks times up in this table; it never calls a travel-time web service
(the EarthScope/IRIS one has been retired). The old table (until December 2026)
kept only the first P-type and S-type arrival of any kind, so its "P" was Pdiff
from 99 to 158 degrees and its "S" was SKS from 84 degrees (science review
2026-12-04, L1 and L2).

Needs ObsPy (pip install obspy). Run from the repository root:

    python tools/quake-explorer/traveltime_table.py
"""
import json
import math
import pathlib

import obspy
from obspy.taup import TauPyModel

DEPTHS_KM = [0, 10, 33, 70, 150, 300, 500, 700]
DISTANCES_DEG = list(range(0, 181))
# column -> TauP phase names it takes the earliest of
COLUMNS = {
    "P": ["P", "p", "Pn", "Pg"],
    "Pdiff": ["Pdiff"],
    "PKP": ["PKIKP", "PKP"],
    "S": ["S", "s", "Sn", "Sg"],
    "Sdiff": ["Sdiff"],
    "SKS": ["SKS", "SKIKS"],
}
# columns whose TauP phase name is kept too
NAMED = ["P", "PKP", "S", "SKS"]


def earliest(model, depth, dist, phases):
    arrivals = model.get_travel_times(source_depth_in_km=depth, distance_in_degree=dist,
                                      phase_list=phases)
    if not arrivals:
        return None, None
    a = min(arrivals, key=lambda x: x.time)
    return round(a.time, 2), a.name


def reach(model, depth, phases, times):
    """First and last distance (0.01 deg) at which the column's wave arrives, or None.

    The grid says between which whole degrees each end lies; bisection with TauP finds it.
    The columns are one unbroken stretch of distance (checked)."""
    have = [i for i, t in enumerate(times) if t is not None]
    if not have:
        return None
    lo, hi = have[0], have[-1]
    if hi - lo + 1 != len(have):
        raise SystemExit(f"{phases} at {depth} km: arrivals with gaps, reach would be wrong")

    def arrives(dist):
        return earliest(model, depth, dist, phases)[0] is not None

    def edge(inside, outside):
        for _ in range(7):  # 1 deg / 2^7 < 0.01 deg
            mid = (inside + outside) / 2
            if arrives(mid):
                inside = mid
            else:
                outside = mid
        return inside

    first = DISTANCES_DEG[lo] if lo == 0 else edge(DISTANCES_DEG[lo], DISTANCES_DEG[lo - 1])
    last = DISTANCES_DEG[hi] if hi == len(DISTANCES_DEG) - 1 else edge(DISTANCES_DEG[hi], DISTANCES_DEG[hi + 1])
    # round inward, so a reach never claims a distance the wave does not get to
    return [math.ceil(first * 100) / 100, math.floor(last * 100) / 100]


def main():
    model = TauPyModel(model="iasp91")
    out = {
        "about": "Body-wave arrival times (s after origin) in the iasp91 Earth model, by quake depth "
                 "(km) and distance (degrees), one column per kind of wave; null where that wave does "
                 "not reach; reach: for each column and depth, the first and last distance (deg, to 0.01) "
                 "where that wave arrives. Made with ObsPy TauP by tools/quake-explorer/traveltime_table.py.",
        "model": "iasp91",
        "obspy": obspy.__version__,
        "columns": {
            "P": "direct P (P, p, Pn, Pg); stops at the ray that grazes the core, about 98 deg",
            "Pdiff": "P bent around the core (weak)",
            "PKP": "P through the core (PKIKP from about 114 deg, PKP from about 145 deg)",
            "S": "direct S (S, s, Sn, Sg); stops at the core, about 99 deg",
            "Sdiff": "S bent around the core (weak)",
            "SKS": "S that crossed the outer core as P (SKS, SKIKS); before direct S from about 83 deg",
        },
        "depthsKm": DEPTHS_KM,
        "distDeg": DISTANCES_DEG,
        "reach": {col: [] for col in COLUMNS},
    }
    for col in COLUMNS:
        out[col] = []
        if col in NAMED:
            out[f"{col}phase"] = []
    for depth in DEPTHS_KM:
        for col, phases in COLUMNS.items():
            times, names = [], []
            for dist in DISTANCES_DEG:
                t, name = earliest(model, depth, dist, phases)
                times.append(t)
                names.append(name)
            out[col].append(times)
            out["reach"][col].append(reach(model, depth, phases, times))
            if col in NAMED:
                out[f"{col}phase"].append(names)
        print(f"depth {depth} km done")
    root = pathlib.Path(__file__).resolve().parents[2]
    path = root / "docs" / "app" / "data" / "traveltimes-iasp91.json"
    path.write_text(json.dumps(out, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"wrote {path} ({path.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
