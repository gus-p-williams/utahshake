"""Figure for planning/ideas.md (session P6-ideas): seconds of warning against distance.

Usage:
    python -I tools/planning-docx/ideas-figures.py [out.png]
    (default out: planning/img/ideas-warning-clock.png)

A deliberately simple early-warning model, the one idea I1 "Warning Clock" would teach:

    alert time   t_a = r / Vp + t_d     (P reaches the nearest station r km from the
                                          hypocenter, then t_d seconds to detect and send)
    S arrival    t_s = D / Vs           (D = hypocentral distance to the town)
    warning      T   = t_s - t_a        (negative inside the blind zone)

Speeds are the apps' S - P speeds (Vp 5.8, Vs 3.3 km/s; docs/app/js/config.js), depth 10 km.
The quake is placed under downtown Salt Lake City; town positions are approximate town
centers, so the distances are good to a few km. Not a hazard estimate: it times the S wave,
not strong shaking, and ignores how long a big fault takes to break.
"""
import math
import os
import sys

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402

VP, VS, DEPTH = 5.8, 3.3, 10.0
QUAKE = (40.76, -111.89)  # downtown Salt Lake City (approximate)
TOWNS = [  # (label, lat, lon, label above-left of the dot?): towns of the five Phase I schools
    ("Nephi (Juab)", 39.710, -111.836, False),
    ("Mt. Pleasant (North Sanpete,\nWasatch Academy)", 39.547, -111.456, True),
    ("Gunnison\n(Gunnison Valley)", 39.155, -111.818, False),
    ("Fillmore (Millard)", 38.969, -112.324, True),
]
NETWORKS = [  # (label, nearest-station hypocentral distance km, delay s, style)
    ("Dense stations: first station 10 km away, 4 s to alert", 10.0, 4.0, "-"),
    ("Sparse stations: first station 30 km away, 4 s to alert", 30.0, 4.0, "--"),
]


def km_between(a, b):
    r = 6371.0
    p1, p2 = math.radians(a[0]), math.radians(b[0])
    dp, dl = p2 - p1, math.radians(b[1] - a[1])
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(h))


def warning(epi_km, r_station, t_delay):
    return math.hypot(epi_km, DEPTH) / VS - (r_station / VP + t_delay)


def main():
    root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(root, "planning", "img",
                                                                "ideas-warning-clock.png")
    xs = [i * 0.5 for i in range(0, 441)]  # 0-220 km
    fig, ax = plt.subplots(figsize=(6.5, 2.9), dpi=150)
    ax.axhspan(-8, 0, color="#f2d0cc", zorder=0)
    ax.text(60, -5.2, "Blind zone: S arrives before the alert", fontsize=8, color="#8a2a1d")
    for label, r, td, style in NETWORKS:
        ax.plot(xs, [warning(x, r, td) for x in xs], style, color="#1f4e79", lw=1.6, label=label)
        # epicentral radius of the blind zone
        hyp = VS * (r / VP + td)
        epi = math.sqrt(max(hyp ** 2 - DEPTH ** 2, 0.0))
        print(f"{label}: blind zone {hyp:.1f} km hypocentral, {epi:.1f} km at the surface")
    r0, td0 = NETWORKS[0][1], NETWORKS[0][2]
    for name, lat, lon, above in TOWNS:
        d = km_between(QUAKE, (lat, lon))
        t = warning(d, r0, td0)
        print(f"{name.replace(chr(10), ' ')}: {d:.0f} km, {t:.0f} s")
        ax.plot([d], [t], "o", color="#c55a11", ms=5, zorder=5)
        # alternate above-left and below-right so neighbors' labels don't collide
        ax.annotate(f"{name}\n{d:.0f} km, {t:.0f} s", (d, t),
                    xytext=(-6, 9) if above else (6, -10), textcoords="offset points",
                    ha="right" if above else "left", va="bottom" if above else "top",
                    fontsize=7, color="#5a2a05")
    ax.set_xlim(0, 220)
    ax.set_ylim(-8, 74)
    ax.set_xlabel("Distance from the epicenter (km)", fontsize=9)
    ax.set_ylabel("Seconds of warning before S", fontsize=9)
    ax.tick_params(labelsize=8)
    ax.grid(True, color="#dddddd", lw=0.6)
    ax.legend(fontsize=7, loc="upper left", frameon=False)
    ax.set_title("A quake 10 km under Salt Lake City: warning at the school towns (simple model)",
                 fontsize=9)
    fig.tight_layout()
    fig.savefig(out)
    print(f"wrote {out}")


if __name__ == "__main__":
    main()
