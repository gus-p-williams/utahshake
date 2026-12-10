"""Run a notebook from docs/notebooks/ the way a student would, for check.py and figures.py.

The notebook runs in a temporary folder that holds a copy of it and of its data/ folder (or no
data/ at all, with_data=False, to test the download fallback), so nothing it writes (for
example notebook 2's hourly-levels.csv) lands in the repository. Offline mode sets
UHSN_OFFLINE=1, which both notebooks read: they skip the internet and use the saved copy.

The kernel is always this Python (sys.executable): a temporary "python3" kernelspec is put first
on JUPYTER_PATH, so a python3 kernelspec from another environment (Anaconda's base, say) can't
run the notebook with other library versions.
"""
import json
import os
import shutil
import sys
import tempfile
import time
from pathlib import Path

import nbformat
from nbclient import NotebookClient

ROOT = Path(__file__).resolve().parents[2]
NOTEBOOKS = ROOT / "docs" / "notebooks"
MARK = "UHSN_CHECK "


def _kernelspec_dir(tmp):
    spec = Path(tmp) / "jupyter" / "kernels" / "python3"
    spec.mkdir(parents=True)
    (spec / "kernel.json").write_text(json.dumps({
        "argv": [sys.executable, "-m", "ipykernel_launcher", "-f", "{connection_file}"],
        "display_name": "Python 3", "language": "python"}))
    return str(Path(tmp) / "jupyter")


def run(name, offline=True, extra=(), after_first_code=(), with_data=True, timeout=900):
    """Execute docs/notebooks/<name>; return (executed notebook, seconds, values).

    extra: code run at the end, in the same kernel (it may print MARK + JSON; the JSON is
    returned as values). after_first_code: code run right after the first code cell (figures.py
    sets the figure resolution there). The notebook file itself is never changed.
    """
    nb = nbformat.read(NOTEBOOKS / name, as_version=4)
    first = next(i for i, c in enumerate(nb.cells) if c.cell_type == "code")
    for k, src in enumerate(after_first_code):
        nb.cells.insert(first + 1 + k, nbformat.v4.new_code_cell(src))
    for src in extra:
        nb.cells.append(nbformat.v4.new_code_cell(src))
    with tempfile.TemporaryDirectory(prefix="uhsn-nb-") as tmp:
        work = Path(tmp) / "work"
        work.mkdir()
        if with_data:
            shutil.copytree(NOTEBOOKS / "data", work / "data")
        env_before = {k: os.environ.get(k) for k in ("UHSN_OFFLINE", "JUPYTER_PATH", "MPLBACKEND")}
        os.environ["JUPYTER_PATH"] = _kernelspec_dir(tmp)
        os.environ.pop("MPLBACKEND", None)
        if offline:
            os.environ["UHSN_OFFLINE"] = "1"
        else:
            os.environ.pop("UHSN_OFFLINE", None)
        try:
            t0 = time.time()
            NotebookClient(nb, timeout=timeout, kernel_name="python3",
                           resources={"metadata": {"path": str(work)}}).execute()
            seconds = time.time() - t0
        finally:
            for k, v in env_before.items():
                if v is None:
                    os.environ.pop(k, None)
                else:
                    os.environ[k] = v
    values = {}
    for cell in nb.cells:
        for out in cell.get("outputs", []):
            if out.get("output_type") == "stream":
                for line in out.get("text", "").splitlines():
                    if line.startswith(MARK):
                        values.update(json.loads(line[len(MARK):]))
    return nb, seconds, values


def stream_text(nb):
    """All printed text of an executed notebook, cell by cell."""
    out = []
    for i, cell in enumerate(nb.cells):
        for o in cell.get("outputs", []):
            if o.get("output_type") == "stream":
                out.append(f"[{i}] " + o.get("text", "").rstrip())
    return "\n".join(out)
