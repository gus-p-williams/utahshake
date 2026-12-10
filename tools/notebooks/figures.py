"""Export the notebooks' own plots for their hub pages (docs/apps/img/), as students see them.

    python tools/notebooks/figures.py            # both notebooks, from the saved data

Each plotting cell that a hub page shows carries a name in its metadata,
{"uhsn": {"figure": "al-b-value"}}; this script runs the notebook offline (tools/notebooks/
nbrun.py) and writes that cell's plot to docs/apps/img/<name>.png. The figures come from the
notebook's code, not from a copy of it (D16). The only change is the resolution: one extra cell
after the first code cell sets matplotlib's figure.dpi to DPI, so the pictures stay sharp on
the page. Run it after changing a plotting cell or the saved data, then check the hub pages'
alt text still describes the pictures.

It also saves what the All apps pictures draw, from the same run, in
tools/figures/data/notebook-thumbs.json: Aftershock Lab's binned aftershock rates and its fitted
Omori curve, and the week of HEB as times the quiet level (7 days x 24 hours). Then run
node tools/figures/site-graphics.mjs to redraw thumb-aftershock-lab.svg and
thumb-school-day-noise.svg.
"""
import base64
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import nbrun  # noqa: E402

OUT = nbrun.ROOT / "docs" / "apps" / "img"
DPI = 130
NOTEBOOKS = ["aftershock-lab.ipynb", "school-day-noise.ipynb"]
THUMBS = nbrun.ROOT / "tools" / "figures" / "data" / "notebook-thumbs.json"
# Run after the notebook's last cell: what the All apps picture of each notebook draws.
THUMB_CODE = {
    "aftershock-lab.ipynb": (
        "import json as _json\n"
        "print('UHSN_THUMB ' + _json.dumps({'rate': [[round(float(t), 5), round(float(r), 2)] for t, r, k in zip(mid, rate, ok) if k],\n"
        "    'omori': [[round(float(t), 5), round(float(K / (t + c) ** p), 2)] for t in tt[::8]], 'p': round(float(p), 2)}))"),
    "school-day-noise.ipynb": (
        "import json as _json\n"
        "print('UHSN_THUMB ' + _json.dumps({'times_quiet': [[round(float(v), 2) for v in row] for row in level / quiet],\n"
        "    'days': day_names}))"),
}


def main():
    thumbs = {"about": "Made by tools/notebooks/figures.py from the notebooks' saved data; drawn by tools/figures/site-graphics.mjs."}
    for name in NOTEBOOKS:
        nb, seconds, _ = nbrun.run(name, offline=True, extra=[THUMB_CODE[name]], after_first_code=[
            f"import matplotlib\nmatplotlib.rcParams['figure.dpi'] = {DPI}"])
        thumbs[name.replace(".ipynb", "")] = next(
            json.loads(line[len("UHSN_THUMB "):]) for cell in nb.cells for o in cell.get("outputs", [])
            if o.get("output_type") == "stream" for line in o.get("text", "").splitlines() if line.startswith("UHSN_THUMB "))
        found = 0
        for cell in nb.cells:
            fig = cell.get("metadata", {}).get("uhsn", {}).get("figure")
            if not fig:
                continue
            pngs = [o["data"]["image/png"] for o in cell.get("outputs", [])
                    if o.get("output_type") == "display_data" and "image/png" in o.get("data", {})]
            if len(pngs) != 1:
                sys.exit(f"{name}: cell {fig} made {len(pngs)} plots; expected exactly 1")
            path = OUT / f"{fig}.png"
            path.write_bytes(base64.b64decode(pngs[0]))
            print(f"wrote {path.relative_to(nbrun.ROOT)} ({path.stat().st_size / 1024:.0f} KB)")
            found += 1
        print(f"{name}: {found} figures, ran in {seconds:.0f} s")
    THUMBS.write_text(json.dumps(thumbs, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"wrote {THUMBS.relative_to(nbrun.ROOT)}")


if __name__ == "__main__":
    main()
