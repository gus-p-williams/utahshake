"""Do the UUSS analysts' P picks in ComCat carry first-motion polarity, and do those
polarities fit the published mechanisms?

For each event: reads the UU phase-data QuakeML from USGS ComCat; for every P arrival takes
the pick's polarity (positive = up = push, negative = down = pull, undecidable), its onset
(impulsive / emergent), and the arrival's azimuth, distance and takeoff angle (UUSS's own
location model). Where the event has a moment tensor or focal mechanism, predicts each
station's first motion from the preferred one (P radiation of its double couple) and counts
agreement, leaving out rays within a small band of a nodal plane (|amplitude| < 0.1).

Events: the five Quake Explorer Utah samples plus every Utah-box event with a mechanism
since 2019 (tools/focal-check/out/utah-mechanisms.json, from mechanisms.py).

Run:  python tools/focal-check/polarities.py
Writes out/polarities.json (per event, per station) and prints a summary.
"""
import collections
import json
import math

from obspy import read_events

import fc_common as fc

SAMPLES = {"uu80162166": "Junction M3.3 (sample)", "uu60363602": "Magna M5.7 (sample)",
           "uu80158051": "Kenilworth M2.7 (sample)", "uu80120191": "Leamington quake M2.1 (sample)",
           "uu80161881": "Leamington blast (sample)",
           "uu80137106": "Kanosh pair, first (sample)", "uu80137126": "Kanosh pair, second (sample)"}
NEAR_NODAL = 0.1


def phase_events(eventid):
    d = fc.event_detail(eventid)
    pr = fc.preferred_product(d, "phase-data", "uu")
    if not pr:
        return d, None
    xml = fc.fetch(pr["contents"]["quakeml.xml"]["url"], binary=True)
    path = fc.CACHE / (eventid + "-phase.xml")
    path.write_bytes(xml)
    return d, read_events(str(path))[0]


def p_rows(ev):
    picks = {p.resource_id.id: p for p in ev.picks}
    org = ev.preferred_origin() or ev.origins[0]
    rows, seen = [], set()
    for a in org.arrivals:
        if not (a.phase or "").upper().startswith("P"):
            continue
        pk = picks.get(a.pick_id.id)
        if pk is None:
            continue
        w = pk.waveform_id
        key = (w.network_code, w.station_code)
        if key in seen:
            continue
        seen.add(key)
        rows.append(dict(net=w.network_code, sta=w.station_code, loc=w.location_code,
                         cha=w.channel_code, phase=a.phase, time=str(pk.time),
                         polarity=pk.polarity or "none", onset=pk.onset or "none",
                         mode=pk.evaluation_mode, az=a.azimuth, distDeg=a.distance,
                         takeoff=a.takeoff_angle, weight=a.time_weight))
    return org, rows


def az_gap(azs):
    if len(azs) < 2:
        return 360.0
    a = sorted(x % 360 for x in azs)
    return max([b - a_ for a_, b in zip(a, a[1:])] + [a[0] + 360 - a[-1]])


def main():
    mechs = {r["id"]: r for r in json.loads((fc.OUT / "utah-mechanisms.json").read_text())}
    ids = list(SAMPLES) + [i for i, r in mechs.items() if r["time"] >= "2019" and i not in SAMPLES]
    out, tot = [], collections.Counter()
    print(f"{'event':11s} {'M':>4s} {'P':>3s} {'up':>3s} {'dn':>3s} {'?':>3s} {'gap':>4s}  fit to mechanism")
    for eid in ids:
        d, ev = phase_events(eid)
        if ev is None:
            print(eid, "no UU phase data"); continue
        org, rows = p_rows(ev)
        pol = [r for r in rows if r["polarity"] in ("positive", "negative")]
        c = collections.Counter(r["polarity"] for r in rows)
        gap = az_gap([r["az"] for r in pol if r["az"] is not None])
        m = mechs.get(eid)
        fit = None
        if m:
            s, dp, rk = m["preferred"]["np1"]
            agree = disagree = near = 0
            for r in pol:
                if r["takeoff"] is None or r["az"] is None:
                    continue
                amp = fc.p_amplitude(s, dp, rk, r["az"], r["takeoff"])
                r["predicted"] = round(amp, 3)
                if abs(amp) < NEAR_NODAL:
                    near += 1
                elif (amp > 0) == (r["polarity"] == "positive"):
                    agree += 1
                else:
                    disagree += 1
            fit = dict(mech=f"{m['preferred']['source']} {m['preferred']['method']}",
                       cls=m["preferred"]["class"], agree=agree, disagree=disagree, nearNodal=near)
            tot["agree"] += agree; tot["disagree"] += disagree; tot["near"] += near
            tot["events_with_mech"] += 1
        label = SAMPLES.get(eid, d["properties"]["place"])
        mag = d["properties"]["mag"]
        tot["events"] += 1; tot["P"] += len(rows); tot["pol"] += len(pol)
        tot["impulsive"] += sum(1 for r in rows if r["onset"] == "impulsive")
        fs = (f"{fit['agree']}/{fit['agree']+fit['disagree']} agree ({fit['nearNodal']} near a plane), "
              f"{fit['cls']}, {fit['mech']}") if fit else "no mechanism"
        print(f"{eid:11s} {mag:4.1f} {len(rows):3d} {c['positive']:3d} {c['negative']:3d} "
              f"{len(rows)-len(pol):3d} {gap:4.0f}  {fs}   {label}")
        out.append(dict(id=eid, label=label, mag=mag, nP=len(rows), polarity=dict(c),
                        gapDeg=round(gap), fit=fit, rows=rows,
                        origin=dict(lat=org.latitude, lon=org.longitude, depthKm=org.depth / 1000)))
    fc.save_json("polarities.json", out)
    print(f"\n{tot['events']} events, {tot['P']} P picks, {tot['pol']} with a polarity "
          f"({100*tot['pol']/max(1,tot['P']):.0f}%); impulsive onsets {tot['impulsive']}")
    n = tot["agree"] + tot["disagree"]
    print(f"{tot['events_with_mech']} events with a mechanism: {tot['agree']} of {n} polarities agree "
          f"({100*tot['agree']/max(1,n):.0f}%), {tot['near']} within {NEAR_NODAL} of a nodal plane left out")


if __name__ == "__main__":
    main()
