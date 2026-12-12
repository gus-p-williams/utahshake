"""Figures for planning/plan-focal.md (session P9-focal), and the beach-ball check.

Draws beach balls with our own few lines of code (lower-hemisphere, equal-area: the way a
browser version would), checks them pixel by pixel against ObsPy's beachball, and writes:

  planning/img/focal-fault-types.png   the three kinds of faulting and their beach balls,
                                       with how many Utah mechanisms of each kind
  planning/img/focal-magna.png         Magna 2020: first motions on UUSS's mechanism, and
                                       the aftershocks against the two nodal planes, with
                                       the best-fit plane with and without the eastern
                                       cluster (v2, P10-focal-v2)
  planning/img/focal-real-data.png     first motions read from records (four quakes)
  planning/img/focal-takeoff.png       takeoff angle against distance, and the
                                       "azimuth only" first-motion maps
  planning/img/focal-utah-map.png      every Utah mechanism in ComCat as a small beach ball,
                                       with its stretching direction (T axis)

Needs out/*.json from mechanisms.py, polarities.py, first_motions.py, magna_aftershocks.py.
Run:  python tools/focal-check/figures.py
"""
import json
import math
import pathlib

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402
from matplotlib.path import Path  # noqa: E402
from matplotlib.patches import Polygon  # noqa: E402

import fc_common as fc  # noqa: E402
from takeoff import UTAH_LAYERS, layered_first_arrival  # noqa: E402

IMG = fc.HERE.parents[1] / "planning" / "img"
INK, INK2, GRID = "#191919", "#666666", "#d9d9d9"
PUSH_FILL = "#9aa7b8"  # shaded quadrants: pushes (compression)
FAULT, AUX = "#257de0", "#f47230"  # palette slots 1 and 2 (validated); always labeled too
plt.rcParams.update({"font.size": 9, "font.family": "DejaVu Sans", "axes.edgecolor": INK2,
                     "axes.labelcolor": INK, "xtick.color": INK2, "ytick.color": INK2})


# ---------------- our beach ball (what the browser would do) ----------------

def ea_radius(takeoff_deg):
    """Equal-area (Schmidt) radius, 0 at the center, 1 at the rim (takeoff 90)."""
    return math.sqrt(2) * np.sin(np.radians(takeoff_deg) / 2)


def to_lower(az, toa):
    """Upward rays (takeoff > 90) are drawn where the opposite ray would leave: the P
    radiation is the same in opposite directions."""
    if toa > 90:
        return (az + 180) % 360, 180 - toa
    return az, toa


def raster(sdr, n=301):
    x = np.linspace(-1, 1, n)
    X, Y = np.meshgrid(x, x)
    r = np.hypot(X, Y)
    inside = r <= 1
    toa = np.degrees(2 * np.arcsin(np.clip(r / math.sqrt(2), 0, 1)))
    az = np.degrees(np.arctan2(X, Y))
    s, d, rk = sdr
    n_, u = fc.fault_vectors(s, d, rk)
    a, i = np.radians(az), np.radians(toa)
    rv = (np.sin(i) * np.cos(a), np.sin(i) * np.sin(a), np.cos(i))
    amp = 2 * (n_[0] * rv[0] + n_[1] * rv[1] + n_[2] * rv[2]) * (u[0] * rv[0] + u[1] * rv[1] + u[2] * rv[2])
    return X, Y, inside, amp > 0


def plane_curve(strike, dip, npts=181):
    """The nodal plane's trace on the lower hemisphere: (x east, y north) points."""
    s, d = math.radians(strike), math.radians(dip)
    a = np.array([math.cos(s), math.sin(s), 0.0])  # along strike (north, east, down)
    b = np.array([-math.cos(d) * math.sin(s), math.cos(d) * math.cos(s), math.sin(d)])  # down dip
    th = np.linspace(0, math.pi, npts)
    v = np.outer(np.cos(th), a) + np.outer(np.sin(th), b)
    toa = np.degrees(np.arccos(np.clip(v[:, 2], -1, 1)))
    az = np.arctan2(v[:, 1], v[:, 0])
    r = ea_radius(toa)
    return r * np.sin(az), r * np.cos(az)


def draw_ball(ax, sdr, cx=0.0, cy=0.0, size=1.0, planes=True, fault_plane=None, label_planes=False, lw=1.0):
    X, Y, inside, push = raster(sdr)
    img = np.ones(X.shape + (4,))
    rgb = matplotlib.colors.to_rgba(PUSH_FILL)
    img[push & inside] = rgb
    img[~inside] = (1, 1, 1, 0)
    ax.imshow(img, extent=(cx - size, cx + size, cy - size, cy + size), origin="lower",
              interpolation="bilinear", zorder=1)
    t = np.linspace(0, 2 * np.pi, 361)
    ax.plot(cx + size * np.cos(t), cy + size * np.sin(t), color=INK, lw=lw, zorder=3)
    if planes:
        p2 = fc.aux_plane(*sdr)
        for k, pl in enumerate((sdr, p2)):
            x, y = plane_curve(pl[0], pl[1])
            is_fault = fault_plane is not None and k == fault_plane
            col = FAULT if is_fault else (AUX if fault_plane is not None else INK)
            ls = "-" if (is_fault or fault_plane is None) else (0, (4, 2))
            ax.plot(cx + size * x, cy + size * y, color=col, lw=1.6 if fault_plane is not None else 1,
                    ls=ls, zorder=4)
    ax.text(cx, cy + size * 1.04, "N", ha="center", va="bottom", fontsize=7, color=INK2)


def draw_stations(ax, rows, key="motion", size=1.0, cx=0.0, cy=0.0, ms=5.5):
    for r in rows:
        az, toa = to_lower(r["az"], r["takeoff"])
        rr = float(ea_radius(toa)) * size
        x, y = cx + rr * math.sin(math.radians(az)), cy + rr * math.cos(math.radians(az))
        up = r[key] in ("up", "positive")
        ax.plot(x, y, "o", ms=ms, mfc=INK if up else "white", mec=INK if up else INK, mew=1.0, zorder=6)


def ball_axes(ax, title=None):
    ax.set_xlim(-1.25, 1.25); ax.set_ylim(-1.3, 1.3)
    ax.set_aspect("equal"); ax.axis("off")
    if title:
        ax.set_title(title, fontsize=9, color=INK)


# ---------------- check against ObsPy ----------------

def mt_use(sdr):
    """Moment tensor (Mrr, Mtt, Mpp, Mrt, Mrp, Mtp; r up, t south, p east) of a unit double
    couple (Aki and Richards, Box 4.4)."""
    s, d, r = (math.radians(a) for a in sdr)
    return [math.sin(2 * d) * math.sin(r),
            -(math.sin(d) * math.cos(r) * math.sin(2 * s) + math.sin(2 * d) * math.sin(r) * math.sin(s) ** 2),
            math.sin(d) * math.cos(r) * math.sin(2 * s) - math.sin(2 * d) * math.sin(r) * math.cos(s) ** 2,
            -(math.cos(d) * math.cos(r) * math.cos(s) + math.cos(2 * d) * math.sin(r) * math.sin(s)),
            math.cos(d) * math.cos(r) * math.sin(s) - math.cos(2 * d) * math.sin(r) * math.cos(s),
            -(math.sin(d) * math.cos(r) * math.cos(2 * s) + 0.5 * math.sin(2 * d) * math.sin(r) * math.sin(2 * s))]


def _rasterize(colors, patches):
    from matplotlib import collections
    fig = plt.figure(figsize=(4, 4), dpi=100)
    ax = fig.add_axes([0, 0, 1, 1])
    col = collections.PatchCollection(patches, match_original=False)
    col.set_facecolors(["k" if c == "b" else "w" for c in colors]); col.set_edgecolor("none")
    ax.add_collection(col); ax.set_xlim(-1, 1); ax.set_ylim(-1, 1); ax.axis("off")
    fig.canvas.draw()
    img = np.asarray(fig.canvas.buffer_rgba())[:, :, :3].mean(axis=2)[::-1]
    plt.close(fig)
    return img < 128


def check_against_obspy():
    """Our drawing against ObsPy's two drawing paths, pixel by pixel inside r < 0.97.

    - plot_mt (moment-tensor input; equal-area, r = sqrt(2) sin(takeoff/2)): the nodal lines
      should fall in the same place. Its patch colors come back in a case-dependent order our
      quick rasterizer does not untangle, so the boundary match is max(agree, 100 - agree).
      Our colors are checked separately: the amplitude of the straight-down ray must equal Mrr.
    - plot_dc (what beach() uses for strike/dip/rake input): draws each nodal plane as an
      ellipse, an approximation, so a few percent of the area differs."""
    from obspy.imaging.beachball import MomentTensor, NodalPlane, mt2axes, plot_dc, plot_mt
    tests = [(0, 45, -90), (182, 33.8, -52), (30, 70, 170), (200, 20, 60), (101.6, 50.9, 176.3),
             (325.1, 29.5, -113.8)]
    out = []
    for sdr in tests:
        mt = mt_use(sdr)
        T, N, P = mt2axes(MomentTensor(mt, 0))
        ob_mt = _rasterize(*plot_mt(T, N, P, size=2, xy=(0, 0), width=2))
        ob_dc = _rasterize(*plot_dc(NodalPlane(*sdr), size=2, xy=(0, 0), width=2))
        n = ob_mt.shape[0]
        X, Y, inside, push = raster(sdr, n=n)
        inner = np.hypot(X, Y) < 0.97
        a_mt = 100 * float(np.mean((ob_mt == push)[inner]))
        a_dc = 100 * float(np.mean((ob_dc == push)[inner]))
        center_ok = abs(fc.p_amplitude(*sdr, 0, 0) - mt[0]) < 1e-9
        shade = shading_vs_tensor(sdr, mt)
        out.append(dict(sdr=sdr, boundaryVsPlotMtPct=round(max(a_mt, 100 - a_mt), 2),
                        vsPlotDcPct=round(a_dc, 2), downRayEqualsMrr=center_ok, **shade))
    return out


def shading_vs_tensor(sdr, mt, n=301):
    """v2 (P10-focal-v2, after M1's review): the shading itself, pixel by pixel, against the moment
    tensor. Our shading is the sign of 2 (n.r)(d.r); the tensor's is the sign of r.M.r, with M
    from Aki and Richards' strike/dip/rake formulas (mt_use, converted to north-east-down). A
    mirror or a swapped sign would fail here, which the boundary match above cannot catch."""
    mrr, mtt, mpp, mrt, mrp, mtp = mt
    M = np.array([[mtt, -mtp, mrt], [-mtp, mpp, -mrp], [mrt, -mrp, mrr]])  # x north, y east, z down
    X, Y, inside, push = raster(sdr, n=n)
    toa = np.radians(np.degrees(2 * np.arcsin(np.clip(np.hypot(X, Y) / math.sqrt(2), 0, 1))))
    az = np.arctan2(X, Y)
    r = np.stack([np.sin(toa) * np.cos(az), np.sin(toa) * np.sin(az), np.cos(toa)], axis=-1)
    rmr = np.einsum("...i,ij,...j->...", r, M, r)
    clear = inside & (np.abs(rmr) > 1e-9)  # pixels exactly on a nodal line have no sign
    return dict(shadingVsTensorPct=round(100 * float(np.mean((rmr > 0)[clear] == push[clear])), 2),
                shadingPixels=int(clear.sum()))


# ---------------- plan Figure 1: three kinds of faulting ----------------

def fig_fault_types(mechs):
    counts = {}
    for r in mechs:
        counts[r["preferred"]["class"]] = counts.get(r["preferred"]["class"], 0) + 1
    total = len(mechs)
    fig, axes = plt.subplots(2, 3, figsize=(7.4, 4.3), gridspec_kw=dict(height_ratios=[1, 1.15]))
    kinds = [("Normal", (0, 50, -90), "normal",
              "Pulled apart: the block above\nthe fault slides down"),
             ("Reverse (thrust)", (0, 40, 90), "reverse",
              "Squeezed: the block above\nthe fault is pushed up"),
             ("Strike-slip", (0, 90, 180), "strike-slip",
              "Sheared: the blocks slide\npast each other sideways")]
    for k, (name, sdr, key, words) in enumerate(kinds):
        ax = axes[0, k]
        ax.set_xlim(0, 10); ax.set_ylim(0, 6); ax.set_aspect("equal"); ax.axis("off")
        if key == "strike-slip":
            # map view: two blocks side by side, arrows opposite
            ax.add_patch(Polygon([[1, 1], [5, 1], [5, 5], [1, 5]], closed=True, fc="#eeeeee", ec=INK2))
            ax.add_patch(Polygon([[5, 1], [9, 1], [9, 5], [5, 5]], closed=True, fc="#dddddd", ec=INK2))
            ax.plot([5, 5], [0.6, 5.4], color=FAULT, lw=2)
            ax.annotate("", xy=(3, 4.4), xytext=(3, 1.6), arrowprops=dict(arrowstyle="-|>", color=INK, lw=1.4))
            ax.annotate("", xy=(7, 1.6), xytext=(7, 4.4), arrowprops=dict(arrowstyle="-|>", color=INK, lw=1.4))
            ax.text(5, 5.55, "seen from above", ha="center", fontsize=7, color=INK2)
            ax.set_ylim(0, 6.5)
        else:
            # cross-section: the fault dips to the right, so the block above it (the hanging
            # wall) is on the right; it moves down (normal) or up (reverse) along the fault
            off = -0.7 if key == "normal" else 0.7
            bot = (6.6, 1.0)
            slope = (4.0 - 6.6) / 4.0  # x change per km of height along the fault
            top_fw = (bot[0] + slope * 4.0, 5.0)
            top_hw = (bot[0] + slope * (4.0 + off), 5.0 + off)
            ax.add_patch(Polygon([[0.5, 1], list(bot), list(top_fw), [0.5, 5]], closed=True, fc="#eeeeee", ec=INK2))
            ax.add_patch(Polygon([list(bot), [9.5, 1], [9.5, 5 + off], list(top_hw)], closed=True, fc="#dddddd", ec=INK2))
            hi = top_hw if off > 0 else top_fw
            ax.plot([bot[0], hi[0]], [bot[1], hi[1]], color=FAULT, lw=2)
            ux, uy = -2.6 / math.hypot(2.6, 4), 4 / math.hypot(2.6, 4)  # up the fault
            sg = -1 if key == "normal" else 1
            for (px, py), sgn in (((6.55, 2.9), sg), ((4.05, 2.7), -sg)):
                ax.annotate("", xy=(px + sgn * ux * 0.85, py + sgn * uy * 0.85),
                            xytext=(px - sgn * ux * 0.85, py - sgn * uy * 0.85),
                            arrowprops=dict(arrowstyle="-|>", color=INK, lw=1.4))
            if key == "normal":
                pairs = [((0.6, 6.0), (1.9, 6.0)), ((9.4, 6.0), (8.1, 6.0))]
            else:
                pairs = [((1.9, 6.0), (0.6, 6.0)), ((8.1, 6.0), (9.4, 6.0))]
            for tip, tail in pairs:
                ax.annotate("", xy=tip, xytext=tail, arrowprops=dict(arrowstyle="-|>", color=INK2, lw=1))
            ax.text(5, 5.85, "stretched" if key == "normal" else "squeezed", ha="center", fontsize=7, color=INK2)
            ax.text(5, 0.35, "seen from the side", ha="center", fontsize=7, color=INK2)
            ax.set_ylim(0, 6.5)
        ax.set_title(name, fontsize=10, color=INK, fontweight="bold")
        ax2 = axes[1, k]
        draw_ball(ax2, sdr)
        ball_axes(ax2)
        n = counts.get(key, 0)
        ax2.text(0, -1.22, f"{words}\nUtah: {n} of {total} mechanisms", ha="center", va="top", fontsize=7.5, color=INK)
    fig.text(0.5, 0.005, f"Shaded: pushes (first motion up). White: pulls (down). The other {counts.get('oblique', 0)} "
             "Utah mechanisms are oblique (in between).\nUtah mechanisms: USGS ComCat, 1989–2026, mostly University of "
             "Utah moment tensors; class from the P, T and B axes.", ha="center", va="bottom", fontsize=7, color=INK2)
    fig.subplots_adjust(left=0.02, right=0.98, top=0.93, bottom=0.17, hspace=0.05, wspace=0.08)
    fig.savefig(IMG / "focal-fault-types.png", dpi=170)
    plt.close(fig)


# ---------------- plan Figure 4: Magna ----------------

def fig_magna(fm, after):
    from matplotlib.lines import Line2D
    ev = next(e for e in fm if e["id"] == "uu60363602")
    sdr = tuple(ev["published"]["np1"])  # UUSS TDMT, plane 1 = (318.7, 64, -112.4)
    aux = fc.aux_plane(*sdr)            # (182, 33.8, -52): the gently west-dipping plane
    rows = [r for r in ev["rows"] if r["band"]["cls"] == "clear" and r["takeoff"] is not None]
    for r in rows:
        r["motion"] = r["band"]["motion"]
    fig = plt.figure(figsize=(7.4, 4.1))
    ax = fig.add_axes([0.04, 0.24, 0.38, 0.66])
    draw_ball(ax, aux, fault_plane=0)
    draw_stations(ax, rows)
    ball_axes(ax)
    ax.set_title("First motions on UUSS's mechanism", fontsize=9, color=INK)
    ax.text(-1.22, -1.28, f"{sum(r['motion']=='up' for r in rows)} up (●), {sum(r['motion']=='down' for r in rows)} "
            "down (○), read from the\nvertical records at 53 stations", fontsize=7, color=INK2, va="bottom")
    # plane labels
    ax.text(-1.28, 1.02, "gently dipping\nplane (34° W)", color=FAULT, fontsize=7.5, ha="left", va="bottom")
    ax.text(0.62, 1.02, "steep plane\n(64° NE)", color=INK, fontsize=7.5, ha="left", va="bottom")
    # cross-section
    bx = fig.add_axes([0.52, 0.29, 0.45, 0.61])
    H = np.array(after["hypocenters"])
    sel = np.abs(H[:, 1]) <= 8
    east = H[:, 0] > 5  # v2: the eastern cluster (magna_aftershocks.EAST_CLUSTER_KM)
    bx.scatter(H[sel & ~east, 0], H[sel & ~east, 2], s=4, c="#8c8c8c", alpha=0.45, lw=0, zorder=2)
    bx.scatter(H[sel & east, 0], H[sel & east, 2], s=7, marker="s", facecolors="none", edgecolors=INK2,
               lw=0.5, alpha=0.8, zorder=2)
    z0 = 11.9
    bx.plot(0, z0, marker="*", ms=13, mfc="#f2a600", mec=INK, zorder=5)
    xs = np.array([-14, 14])
    # apparent dip of each plane in an east-west section
    for pl, col, ls in ((aux, FAULT, "-"), (sdr, AUX, (0, (4, 2)))):
        s, d = pl[0], pl[1]
        dipdir = (s + 90) % 360
        app = math.degrees(math.atan(math.tan(math.radians(d)) * abs(math.sin(math.radians(dipdir)))))
        sign = 1 if math.sin(math.radians(dipdir)) < 0 else -1  # dips west: deeper to the west
        z = z0 + sign * xs * math.tan(math.radians(app)) * -1
        bx.plot(xs, z, color=col, ls=ls, lw=1.6, zorder=4)
    # the aftershocks' own best-fit planes, each drawn through the middle of the aftershocks it
    # used (apparent dip E-W): all 1,785 at 4-16 km, and the same without the eastern cluster
    deep = (H[:, 2] >= 4) & (H[:, 2] <= 16)
    sub = {s["label"]: s for s in after["subsets"]}
    fit_all = sub["depth 4-16 km (the v1 fit)"]
    fit_main = sub["depth 4-16 km, without the eastern cluster"]
    for f, m, ls in ((fit_all, deep, (0, (1, 1.5))), (fit_main, deep & ~east, (0, (5, 1.5, 1, 1.5)))):
        app = math.degrees(math.atan(math.tan(math.radians(f["dip"])) * abs(math.sin(math.radians(f["dipdir"])))))
        cx, cz = float(np.mean(H[m, 0])), float(np.mean(H[m, 2]))
        bx.plot(xs, cz - (xs - cx) * math.tan(math.radians(app)), color=INK, ls=ls, lw=1.4, zorder=4)
    bx.set_xlim(-14, 14); bx.set_ylim(18, 0)
    bx.set_xlabel("km east of the mainshock"); bx.set_ylabel("depth (km)")
    bx.set_title("Aftershocks seen from the south (within 8 km)", fontsize=9, color=INK)
    bx.grid(color=GRID, lw=0.5); bx.set_axisbelow(True)
    n_main, n_east = int((sel & ~east).sum()), int((sel & east).sum())
    handles = [
        Line2D([], [], color=FAULT, lw=1.6, label="UUSS's gently dipping plane (34° W)"),
        Line2D([], [], color=AUX, lw=1.6, ls=(0, (4, 2)), label="UUSS's steep plane (64° NE)"),
        Line2D([], [], color="#8c8c8c", marker="o", ms=3, lw=0, label=f"aftershocks ({n_main:,})"),
        Line2D([], [], color=INK2, marker="s", ms=3.5, mfc="none", mew=0.6, lw=0,
               label=f"more than 5 km east: a shallower cluster ({n_east})"),
        Line2D([], [], color=INK, lw=1.4, ls=(0, (1, 1.5)),
               label=f"best-fit plane, all {fit_all['n']:,} at 4–16 km ({fit_all['dip']:.0f}° W)"),
        Line2D([], [], color=INK, lw=1.4, ls=(0, (5, 1.5, 1, 1.5)),
               label=f"best-fit plane without the eastern cluster ({fit_main['dip']:.0f}° W)"),
    ]
    fig.legend(handles=handles, loc="lower center", bbox_to_anchor=(0.5, 0.085), ncol=3, fontsize=6.4,
               frameon=False, handlelength=2.6, columnspacing=1.2)
    fig.text(0.5, 0.005, "Magna, Utah, M5.7, 18 March 2020. Mechanism: University of Utah moment tensor (USGS ComCat). "
             "Star: the mainshock.\nAftershocks M0.5+ within 15 km, to 31 Dec 2020 (ComCat; routine UUSS locations, "
             "not relocated); those within 8 km north or south are drawn.",
             ha="center", va="bottom", fontsize=6.5, color=INK2)
    fig.savefig(IMG / "focal-magna.png", dpi=170)
    plt.close(fig)


# ---------------- plan Figure 3: first motions from records ----------------

def fig_real(fm):
    picks = [("uu80129556", "West Valley City M3.5, 2026", "UUSS mechanism: normal"),
             ("uu80127891", "S of Evanston M4.7, 2026", "UUSS mechanism: oblique\n(mostly strike-slip)"),
             ("uu80162166", "Junction M3.3, 2026", "no published mechanism"),
             ("uu80158051", "Kenilworth M2.7, 2026", "no published mechanism;\nanalysts: all 17 down")]
    fig, axes = plt.subplots(1, 4, figsize=(7.4, 3.0))
    for ax, (eid, title, note) in zip(axes, picks):
        ev = next(e for e in fm if e["id"] == eid)
        rows = [r for r in ev["rows"] if r["band"]["cls"] == "clear" and r["takeoff"] is not None]
        for r in rows:
            r["motion"] = r["band"]["motion"]
        if ev["published"]:
            draw_ball(ax, tuple(ev["published"]["np1"]))
        else:
            t = np.linspace(0, 2 * np.pi, 361)
            ax.plot(np.cos(t), np.sin(t), color=INK, lw=1)
            ax.text(0, 1.04, "N", ha="center", va="bottom", fontsize=7, color=INK2)
        draw_stations(ax, rows, ms=4.5)
        ball_axes(ax, title)
        up = sum(r["motion"] == "up" for r in rows)
        ax.text(0, -1.2, f"{note}\n{up} up ●, {len(rows) - up} down ○", ha="center", va="top", fontsize=7, color=INK2)
    fig.text(0.5, 0.01, "First motions read from the vertical records (1–10 Hz, clear first swings only), drawn at "
             "UUSS's takeoff angles.\nData: UU (doi:10.7914/SN/UU) via EarthScope; picks and mechanisms (University of "
             "Utah moment tensors): USGS ComCat.",
             ha="center", va="bottom", fontsize=6.5, color=INK2)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.88, bottom=0.27, wspace=0.05)
    fig.savefig(IMG / "focal-real-data.png", dpi=170)
    plt.close(fig)


# ---------------- plan Figure 5: takeoff angles and the azimuth-only map ----------------

def fig_takeoff(pol, fm):
    fig = plt.figure(figsize=(7.4, 3.4))
    ax = fig.add_axes([0.08, 0.21, 0.36, 0.68])
    dist, toa = [], []
    for ev in pol:
        for r in ev["rows"]:
            if r["takeoff"] is not None and r["distDeg"] is not None and r["polarity"] in ("positive", "negative"):
                dist.append(r["distDeg"] * 111.19); toa.append(r["takeoff"])
    ax.scatter(dist, toa, s=4, c="#8c8c8c", alpha=0.5, lw=0, label=f"UUSS's angles ({len(dist):,} arrivals)")
    dd = np.linspace(1, 300, 600)
    for h, ls in ((4.0, "-"), (12.0, (0, (4, 2)))):
        ax.plot(dd, [layered_first_arrival(UTAH_LAYERS, h, x)[1] for x in dd], color=FAULT, ls=ls, lw=1.6,
                label=f"flat layers, quake {h:.0f} km deep")
    ax.axhline(90, color=INK2, lw=0.8)
    ax.text(296, 84, "level", fontsize=7, color=INK2, ha="right", va="top")
    ax.text(5, 170, "leaves upward", fontsize=7, color=INK2, va="top")
    ax.text(5, 8, "leaves downward", fontsize=7, color=INK2, va="bottom")
    ax.set_xlim(0, 300); ax.set_ylim(0, 180)
    ax.set_xlabel("distance (km)"); ax.set_ylabel("takeoff angle (°; 0 = straight down)")
    ax.set_title("Takeoff angle against distance", fontsize=9, color=INK)
    ax.grid(color=GRID, lw=0.5); ax.set_axisbelow(True)
    ax.legend(loc="upper right", fontsize=6.5, frameon=True, framealpha=0.9, edgecolor="none")
    for k, (eid, title) in enumerate((("uu80129556", "Normal: West Valley City"),
                                      ("uu80127891", "Oblique: S of Evanston"))):
        bx = fig.add_axes([0.52 + k * 0.245, 0.21, 0.22, 0.66])
        ev = next(e for e in fm if e["id"] == eid)
        rows = [r for r in ev["rows"] if r["band"]["cls"] == "clear" and r["distDeg"] is not None]
        for r in rows:
            dkm = r["distDeg"] * 111.19
            a = math.radians(r["az"])
            up = r["band"]["motion"] == "up"
            bx.plot(dkm * math.sin(a), dkm * math.cos(a), "o", ms=4.5, mfc=INK if up else "white", mec=INK, mew=1)
        bx.plot(0, 0, marker="*", ms=11, mfc="#f2a600", mec=INK)
        lim = 160
        bx.set_xlim(-lim, lim); bx.set_ylim(-lim, lim); bx.set_aspect("equal")
        bx.set_title(title, fontsize=8.5, color=INK)
        bx.set_xlabel("km east"); bx.tick_params(labelsize=7)
        if k == 0:
            bx.set_ylabel("km north")
        bx.grid(color=GRID, lw=0.5); bx.set_axisbelow(True)
    fig.text(0.74, 0.92, "\"Azimuth only\": first motions on a map (● up, ○ down)", ha="center", fontsize=8, color=INK)
    fig.text(0.5, 0.005, "Left: UUSS's takeoff angles for every P arrival with a polarity (52 quakes), and the first "
             "arrival in UUSS's flat-layer Wasatch Front model.\nRight: the same first motions as in the previous "
             "figure, placed on a map around the epicenter (star).",
             ha="center", va="bottom", fontsize=6.5, color=INK2)
    fig.savefig(IMG / "focal-takeoff.png", dpi=170)
    plt.close(fig)


# ---------------- plan Figure 2: Utah's beach balls on a map ----------------

UTAH = [(-114.05, 42.0), (-111.05, 42.0), (-111.05, 41.0), (-109.05, 41.0), (-109.05, 37.0),
        (-114.05, 37.0), (-114.05, 42.0)]  # the state line, simplified to its corners
TOWNS = [("Salt Lake City", 40.76, -111.89), ("St. George", 37.10, -113.58), ("Price", 39.60, -110.81),
         ("Cedar City", 37.68, -113.06), ("Logan", 41.74, -111.83), ("Moab", 38.57, -109.55)]
SCHOOLS = [("Juab", 39.71, -111.84), ("North Sanpete", 39.55, -111.46), ("Wasatch Academy", 39.53, -111.45),
           ("Gunnison Valley", 39.16, -111.82), ("Millard", 38.97, -112.32)]


def fig_map(mechs):
    k = math.cos(math.radians(39.5))
    fig = plt.figure(figsize=(7.4, 5.6))
    ax = fig.add_axes([0.02, 0.09, 0.62, 0.86])
    ux, uy = zip(*UTAH)
    ax.plot([x * k for x in ux], uy, color=INK2, lw=0.8)
    for name, la, lo in TOWNS:
        ax.plot(lo * k, la, "s", ms=3, color=INK2)
        ax.text(lo * k + 0.06, la + 0.05, name, fontsize=6.5, color=INK2)
    for name, la, lo in SCHOOLS:
        ax.plot(lo * k, la, "^", ms=5, mfc="#f2a600", mec=INK, mew=0.6, zorder=8)
    for r in sorted(mechs, key=lambda r: r["mag"]):
        if r["coal"]:
            continue
        x, y = r["lon"] * k, r["lat"]
        draw_ball(ax, tuple(r["preferred"]["np1"]), cx=x, cy=y, size=0.11 + 0.04 * (r["mag"] - 3.5),
                  planes=False, lw=0.5)
    for t in list(ax.texts):
        if t.get_text() == "N":
            t.remove()
    ax.set_xlim(-114.4 * k, -108.6 * k); ax.set_ylim(36.8, 42.6); ax.set_aspect("equal"); ax.axis("off")
    ax.set_title("Utah's beach balls (shaded: pushes)", fontsize=9, color=INK)
    mags = [r["mag"] for r in mechs]
    ax.text(-114.35 * k, 36.85, f"▲ the five Phase I schools.  Ball size grows with magnitude "
            f"(M{min(mags):.1f}–{max(mags):.1f}).", fontsize=6.5, color=INK2)
    # right: stretching directions as a rose of T-axis trends
    bx = fig.add_axes([0.68, 0.45, 0.3, 0.42], projection="polar")
    tt = [r["preferred"]["axes"]["T"][0] % 180 for r in mechs if not r["coal"]]
    bins = np.arange(0, 181, 15)
    h, _ = np.histogram(tt, bins=bins)
    th = np.radians(bins[:-1] + 7.5)
    for ang, val in zip(th, h):
        for a in (ang, ang + math.pi):
            bx.bar(a, val, width=math.radians(13), color=FAULT, alpha=0.85, lw=0)
    bx.set_theta_zero_location("N"); bx.set_theta_direction(-1)
    bx.set_xticks(np.radians([0, 90, 180, 270])); bx.set_xticklabels(["N", "E", "S", "W"], fontsize=7)
    bx.set_yticklabels([]); bx.grid(color=GRID, lw=0.5)
    bx.set_title("Which way Utah stretches\n(T axes, %d quakes)" % len(tt), fontsize=8.5, color=INK, pad=12)
    counts = {}
    for r in mechs:
        counts[r["preferred"]["class"]] = counts.get(r["preferred"]["class"], 0) + 1
    fig.text(0.69, 0.30, f"{len(mechs)} quakes with a mechanism,\n1989–2026:\n"
             f"  normal {counts.get('normal', 0)}\n  oblique {counts.get('oblique', 0)}\n"
             f"  strike-slip {counts.get('strike-slip', 0)}\n  reverse {counts.get('reverse', 0)}\n"
             f"(5 in the coal fields not drawn)", fontsize=7.5, color=INK, va="top")
    fig.text(0.5, 0.005, "Mechanisms: USGS ComCat, mostly University of Utah moment tensors (ComCat's preferred "
             "product for each quake).\nBalls overlap where quakes cluster (Magna 2020, near the Idaho line, "
             "near La Sal).", ha="center", va="bottom", fontsize=6.5, color=INK2)
    fig.savefig(IMG / "focal-utah-map.png", dpi=170)
    plt.close(fig)


def main():
    IMG.mkdir(exist_ok=True)
    mechs = json.loads((fc.OUT / "utah-mechanisms.json").read_text())
    pol = json.loads((fc.OUT / "polarities.json").read_text())
    fm = json.loads((fc.OUT / "first-motions.json").read_text())
    after = json.loads((fc.OUT / "magna-aftershocks.json").read_text())
    chk = check_against_obspy()
    print("our beach ball vs ObsPy, % of pixels inside r < 0.97 that agree:")
    for c in chk:
        print(f"  {c['sdr']}: nodal lines vs plot_mt {c['boundaryVsPlotMtPct']}%; vs plot_dc (ellipses) "
              f"{c['vsPlotDcPct']}%; straight-down ray = Mrr: {c['downRayEqualsMrr']}")
    print("v2: our shading (push or pull) against the sign of the tensor's r.M.r, every pixel of the ball:")
    for c in chk:
        print(f"  {c['sdr']}: {c['shadingVsTensorPct']}% of {c['shadingPixels']:,} pixels")
    fc.save_json("beachball-check.json", chk)
    fig_fault_types(mechs)
    fig_magna(fm, after)
    fig_real(fm)
    fig_takeoff(pol, fm)
    fig_map(mechs)
    print("wrote", ", ".join(sorted(p.name for p in IMG.glob("focal-*.png"))))


if __name__ == "__main__":
    main()
