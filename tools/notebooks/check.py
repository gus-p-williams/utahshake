"""Run the site's notebooks top to bottom and check their key numbers.

    python tools/notebooks/check.py                      # both notebooks, saved data, no internet
    python tools/notebooks/check.py aftershock-lab.ipynb # one notebook (a name or a path)
    python tools/notebooks/check.py --live               # live: USGS and EarthScope
    python tools/notebooks/check.py --no-data            # no data/ beside the notebook: the saved
                                                         # copy must download from the website
    python tools/notebooks/check.py --print              # just print the numbers

Used by CI (.github/workflows/pages.yml: notebook 1 offline on every deploy;
.github/workflows/notebooks.yml: both, offline on changes and live every week). How it works:
docs/developers/notebooks.md.

After the notebook's last cell, one more cell (tools/notebooks/probes/<notebook>.py) prints its
results as JSON. Each
fact in tools/notebooks/expected.json is a Python format template and the text it gives, for
example "b = {b:.2f} ± {b_err:.2f}" -> "b = 0.86 ± 0.03". Offline, every template must give its
text exactly: then the numbers on the hub pages and in the notebook's "Check your answer" boxes
(which tests/notebooks.test.js finds there) still come out of the notebook. Live, a catalog
revision may move a number a little: a changed text is a warning, but a value outside its
"live_range" is a failure, and so is a live run that fell back to the saved copy.
"""
import argparse
import json
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import nbrun  # noqa: E402

EXPECTED = Path(__file__).resolve().parent / "expected.json"

PROBES_DIR = Path(__file__).resolve().parent / "probes"
NAMES = ["aftershock-lab.ipynb", "school-day-noise.ipynb"]


def probe(name):
    return (PROBES_DIR / name.replace(".ipynb", ".py")).read_text(encoding="utf-8")


def warn(msg):
    print(("::warning::" if os.environ.get("GITHUB_ACTIONS") else "WARNING: ") + msg)


def fail(msg, problems):
    print(("::error::" if os.environ.get("GITHUB_ACTIONS") else "FAIL: ") + msg)
    problems.append(msg)


def check(name, live, with_data, show):
    expected = json.loads(EXPECTED.read_text(encoding="utf-8"))[name]
    problems = []
    mode = ("live" if live else "saved data") + ("" if with_data else ", no data/ folder")
    print(f"== {name} ({mode})")
    try:
        nb, seconds, values = nbrun.run(name, offline=not live, extra=[probe(name)], with_data=with_data)
    except Exception as err:  # a cell raised: nbclient's message names the cell and shows the traceback
        fail(f"{name} did not run to the end: {type(err).__name__}: {str(err)[:2000]}", problems)
        return problems
    print(f"   ran in {seconds:.0f} s")
    if show:
        print(nbrun.stream_text(nb))
        print(json.dumps(values, indent=1))
    if not values:
        fail(f"{name}: the check cell printed nothing", problems)
        return problems
    if live and not values.get("live"):
        fail(f"{name}: a live run used the saved copy, so the service could not be reached", problems)
    if not live and values.get("live"):
        fail(f"{name}: an offline run went to the internet", problems)
    for key, (lo, hi) in expected.get("live_range", {}).items():
        v = values.get(key)
        if v is None or not lo <= v <= hi:
            fail(f"{name}: {key} = {v}, outside {lo}..{hi}", problems)
    for fact in expected["facts"]:
        try:
            now = fact["template"].format(**values)
        except (KeyError, ValueError) as err:
            fail(f"{name}: template {fact['template']!r} cannot be filled ({err})", problems)
            continue
        if now == fact["text"]:
            continue
        msg = f"{name}: {fact['template']!r} gives {now!r}, but the pages say {fact['text']!r}"
        if live:
            warn(msg + " (a live revision? check the catalog before changing the pages)")
        else:
            fail(msg + ": update expected.json and the places in its 'in' list", problems)
    print("   OK" if not problems else f"   {len(problems)} problem(s)")
    return problems


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("notebooks", nargs="*", help="notebook names or paths (default: both)")
    ap.add_argument("--live", action="store_true", help="use USGS and EarthScope, not the saved copy")
    ap.add_argument("--no-data", action="store_true", help="run without data/ beside the notebook")
    ap.add_argument("--print", action="store_true", help="print the notebook's text output and numbers")
    a = ap.parse_args()
    live = a.live or os.environ.get("UHSN_LIVE") == "1"
    names = [Path(n).name for n in a.notebooks] or NAMES
    problems = []
    for name in names:
        if name not in NAMES:
            sys.exit(f"unknown notebook {name}; known: {', '.join(NAMES)}")
        problems += check(name, live, not a.no_data, a.print)
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
