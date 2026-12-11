"""Which Utah quakes have a focal mechanism or moment tensor in USGS ComCat, and what kind.

Searches ComCat (the box around Utah UUSS reports for, since 1970) for events with a
"moment-tensor" or "focal-mechanism" product, reads every such product, and gives:
- who made it (UU = University of Utah Seismograph Stations, us = USGS NEIC, nn = Nevada),
  how (UU time-domain moment tensor TDMT; USGS Mww W-phase, Mwr regional; Global CMT),
- its two nodal planes (from ComCat, or derived from the tensor when only the tensor is given,
  as for UU's TDMT products), P and T axes, and a fault class (Frohlich 1992 style),
- a summary by class and the direction of stretching (T axis) for the normal-faulting ones.

Run from anywhere:  python tools/focal-check/mechanisms.py
Writes tools/focal-check/out/utah-mechanisms.json and prints the summary.
"""
import collections
import datetime as dt
import json
import math

from obspy.imaging.beachball import MomentTensor, mt2plane, aux_plane

import fc_common as fc

COAL = dict(lat=(39.2, 40.0), lon=(-111.5, -110.3))  # Wasatch Plateau + Book Cliffs coal fields


def planes_from_product(props):
    if "nodal-plane-1-strike" in props:
        s1 = float(props["nodal-plane-1-strike"]); d1 = float(props["nodal-plane-1-dip"])
        r1 = float(props.get("nodal-plane-1-rake", props.get("nodal-plane-1-slip")))
        s2 = float(props["nodal-plane-2-strike"]); d2 = float(props["nodal-plane-2-dip"])
        r2 = float(props.get("nodal-plane-2-rake", props.get("nodal-plane-2-slip")))
        return (s1, d1, r1), (s2, d2, r2), "given"
    if "tensor-mrr" in props:
        m = [float(props[k]) for k in ("tensor-mrr", "tensor-mtt", "tensor-mpp",
                                       "tensor-mrt", "tensor-mrp", "tensor-mtp")]
        scale = max(abs(x) for x in m)
        np1 = mt2plane(MomentTensor([x / scale for x in m], 0))
        s1, d1, r1 = float(np1.strike) % 360, float(np1.dip), (float(np1.rake) + 180) % 360 - 180
        s2, d2, r2 = aux_plane(s1, d1, r1)
        return ((round(s1, 1), round(d1, 1), round(r1, 1)),
                (round(float(s2) % 360, 1), round(float(d2), 1), round((float(r2) + 180) % 360 - 180, 1)),
                "from tensor")
    return None, None, None


def method(ptype, props, code):
    if ptype == "focal-mechanism":
        # ComCat's "focal-mechanism" type: in this box, Global CMT best double couples (copied
        # by the USGS) and Nevada network (NN) mechanisms whose method is not stated
        return "Global CMT double couple" if code.startswith("gcmt") else "focal mechanism, method not stated"
    bt = props.get("beachball-type", "")
    if "TDMT" in bt:
        return "TDMT (regional waveforms)"
    if code.startswith("pde"):
        return "PDE catalog copy"
    mt = props.get("derived-magnitude-type", "")
    return {"Mww": "W-phase", "Mwr": "regional waveforms", "Mwb": "body waves",
            "Mw": "regional waveforms"}.get(mt, mt or "not stated")


def main():
    events = {}
    for ptype in ("moment-tensor", "focal-mechanism"):
        url = fc.query(fc.EVENT, format="geojson", starttime="1970-01-01", endtime=fc.END, producttype=ptype,
                       orderby="time-asc", limit=2000, **fc.UTAH_BOX)
        for f in json.loads(fc.fetch(url))["features"]:
            events[f["id"]] = f
    rows = []
    for eid, f in sorted(events.items(), key=lambda kv: kv[1]["properties"]["time"]):
        p = f["properties"]; lon, lat, dep = f["geometry"]["coordinates"]
        detail = fc.event_detail(eid)
        prods = []
        for ptype in ("moment-tensor", "focal-mechanism"):
            for pr in detail["properties"]["products"].get(ptype, []):
                pp = pr["properties"]
                np1, np2, how = planes_from_product(pp)
                if not np1:
                    continue
                prods.append({
                    "type": ptype, "source": pr["source"], "code": pr["code"],
                    "weight": pr.get("preferredWeight"), "method": method(ptype, pp, pr["code"]),
                    "np1": np1, "np2": np2, "planes": how,
                    "pdc": float(pp["percent-double-couple"]) if "percent-double-couple" in pp else None,
                    "mw": pp.get("derived-magnitude"), "mwType": pp.get("derived-magnitude-type"),
                    "axes": fc.pt_axes(*np1), "class": fc.fault_class(*np1),
                })
        if not prods:
            continue
        pref = max(prods, key=lambda x: x["weight"] or 0)
        rows.append({
            "id": eid, "time": dt.datetime.fromtimestamp(p["time"] / 1000, dt.timezone.utc).isoformat()[:19],
            "lat": lat, "lon": lon, "depthKm": dep, "mag": p["mag"], "magType": p["magType"],
            "place": p["place"], "eventType": p.get("type"),
            "coal": COAL["lat"][0] <= lat <= COAL["lat"][1] and COAL["lon"][0] <= lon <= COAL["lon"][1],
            "products": prods, "preferred": pref,
        })
    fc.save_json("utah-mechanisms.json", rows)

    print(f"{len(rows)} events with a mechanism in the Utah box since 1970 "
          f"({min(r['time'][:4] for r in rows)}-{max(r['time'][:4] for r in rows)})")
    by_src = collections.Counter((r["preferred"]["source"], r["preferred"]["method"]) for r in rows)
    print("preferred product by maker and method:", dict(by_src))
    all_src = collections.Counter((x["source"], x["method"]) for r in rows for x in r["products"])
    print("all products:", dict(all_src))
    cls = collections.Counter(r["preferred"]["class"] for r in rows)
    print("class of the preferred mechanism:", dict(cls))
    nc = [r for r in rows if not r["coal"]]
    print("  outside the coal fields:", dict(collections.Counter(r["preferred"]["class"] for r in nc)))
    coal = [r for r in rows if r["coal"]]
    print("  in the coal fields:", dict(collections.Counter(r["preferred"]["class"] for r in coal)),
          "| % double couple:", [r["preferred"]["pdc"] for r in coal])
    # stretching direction: T-axis trend (folded to 0-180) of the normal-faulting ones
    tt = [r["preferred"]["axes"]["T"][0] % 180 for r in rows if r["preferred"]["class"] == "normal"]
    bins = collections.Counter(int(t // 30) * 30 for t in tt)
    print("T-axis trend of normal-faulting quakes (0-180, 30-degree bins):",
          {f"{k}-{k+30}": bins[k] for k in range(0, 180, 30)})
    ew = sum(1 for t in tt if 45 <= t < 135)
    print(f"  T axis within 45 degrees of east-west: {ew} of {len(tt)}")
    tt_all = [r["preferred"]["axes"]["T"][0] % 180 for r in rows if not r["coal"]]
    ew_all = sum(1 for t in tt_all if 45 <= t < 135)
    print(f"  all classes outside the coal fields: T within 45 deg of E-W: {ew_all} of {len(tt_all)}")
    print("\nlargest and sample events:")
    for r in rows:
        if r["mag"] >= 4.5 or r["id"] in ("uu60363602",):
            x = r["preferred"]
            print(f"  {r['id']} {r['time'][:10]} M{r['mag']} {r['place']}: {x['source']} {x['method']}"
                  f" NP1 {x['np1']} NP2 {x['np2']} {x['class']} T {x['axes']['T']} pDC {x['pdc']}")


if __name__ == "__main__":
    main()
