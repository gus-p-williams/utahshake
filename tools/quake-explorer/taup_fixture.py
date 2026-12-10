"""Reference times for tests/teleseism-reference.test.js, straight from TauP.

Independent of traveltime_table.py: for a few quake depths and distances it asks
ObsPy's TauP (iasp91) for each named phase separately and saves the earliest
time of each name. The test then checks the app's table (and bodyWaveTimes)
against these: the right wave in the right column, and its time.

Writes tests/fixtures/taup-iasp91.json. Needs ObsPy. From the repository root:

    python tools/quake-explorer/taup_fixture.py
"""
import json
import pathlib

import obspy
from obspy.taup import TauPyModel

PHASES = ["P", "p", "Pn", "Pg", "Pdiff", "PKIKP", "PKP", "S", "s", "Sn", "Sg", "Sdiff", "SKS", "SKIKS"]
# (depth km, distance deg): on the table's grid (checked to 0.01 s) and between its rows and
# columns (checked to interpolation accuracy); near the core shadow's edges on purpose.
POINTS = [
    (33, 30), (33, 60), (33, 83), (33, 84), (33, 86), (33, 90), (33, 98), (33, 99), (33, 100),
    (33, 113), (33, 114), (33, 120), (33, 140), (33, 150), (33, 170),
    (0, 36), (10, 75), (300, 60), (300, 95), (700, 80), (700, 82),
    (38.0, 35.8), (20.0, 36.4), (100.0, 55.5), (400.0, 72.3),
    # under 30 degrees: Pg and Pn near the quake, and the 15-30 degree zone where the first P
    # switches between branches as the rays reach the mantle's jumps in speed
    (10, 1), (10, 2), (10, 5), (10, 10), (10, 15), (10, 18), (10, 21), (10, 25),
    (33, 16), (33, 22), (100, 12), (100, 24), (20.0, 17.5), (50.0, 22.5),
    # where a wave ends between two whole degrees, on a depth row and between rows (code
    # review of phase 1, item a: a 100 km deep quake's direct waves used to stop a degree early)
    (33, 98.2), (33, 98.6), (33, 99.1), (33, 113.5), (33, 113.9),
    (100.0, 97.5), (100.0, 98.0), (100.0, 98.5), (100.0, 98.8), (100.0, 99.5),
    (100.0, 113.0), (100.0, 114.0), (600.0, 95.5), (600.0, 96.5),
]


def main():
    model = TauPyModel(model="iasp91")
    rows = []
    for depth, dist in POINTS:
        times = {}
        for a in model.get_travel_times(source_depth_in_km=depth, distance_in_degree=dist,
                                        phase_list=PHASES):
            if a.name not in times or a.time < times[a.name]:
                times[a.name] = round(a.time, 3)
        rows.append({"depthKm": depth, "distDeg": dist, "times": times})
    out = {
        "about": "Earliest arrival (s after origin) of each named phase in iasp91, by ObsPy TauP, "
                 "for tests/teleseism-reference.test.js. Made by tools/quake-explorer/taup_fixture.py.",
        "obspy": obspy.__version__,
        "points": rows,
    }
    root = pathlib.Path(__file__).resolve().parents[2]
    path = root / "tests" / "fixtures" / "taup-iasp91.json"
    path.parent.mkdir(exist_ok=True)
    path.write_text(json.dumps(out, indent=1) + "\n", encoding="utf-8")
    print(f"wrote {path}")


if __name__ == "__main__":
    main()
