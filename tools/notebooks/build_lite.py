"""Build JupyterLite (Python in the browser) with notebook 1 and its data, for the site's /lab/.

    python tools/notebooks/build_lite.py [output folder]    # default: site/lab

Run it AFTER `mkdocs build`, which empties site/. The Pages workflow does the same
(.github/workflows/pages.yml). Needs the pinned jupyterlite-core, jupyterlite-pyodide-kernel and
jupyter-server from tools/notebooks/requirements-ci.txt (without jupyter-server the build
refuses to add notebooks).

What goes in: the files listed in tools/notebooks/lite-contents.json, from docs/notebooks/,
copied into a fresh staging folder with the same layout (the notebook reads data/... beside
itself). Only notebooks that run without ObsPy belong there: ObsPy has no build for the
browser's Python (Pyodide). tests/notebooks.test.js checks that the site's links into /lab/
name a notebook from that list.

Each build starts from empty temporary folders, which avoids two JupyterLite gotchas: its
build cache (.jupyterlite.doit.db) can skip steps after the output folder is deleted, and an
old output inside the lite folder is read as configuration. Notes: docs/developers/notebooks.md.
"""
import json
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
NOTEBOOKS = ROOT / "docs" / "notebooks"
CONTENTS = json.loads((HERE / "lite-contents.json").read_text(encoding="utf-8"))["files"]
# The interfaces built: "notebooks" is the simple one-notebook view the site's buttons open,
# "lab" the full JupyterLab, "tree" the file list both use for File > Open.
APPS = ["notebooks", "lab", "tree"]
# Site-wide settings (jupyter-lite.json). exposeAppInBrowser lets tools/notebooks/lite-check.mjs
# drive the page (window.jupyterapp); it changes nothing a student sees.
LITE_CONFIG = {"jupyter-lite-schema-version": 0,
               "jupyter-config-data": {"appName": "UHSN notebooks", "exposeAppInBrowser": True}}


def main():
    out = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / "site" / "lab"
    if out.exists():
        shutil.rmtree(out)
    with tempfile.TemporaryDirectory(prefix="uhsn-lite-") as tmp:
        lite, stage = Path(tmp) / "lite", Path(tmp) / "contents"
        lite.mkdir()
        (lite / "jupyter-lite.json").write_text(json.dumps(LITE_CONFIG, indent=1), encoding="utf-8")
        for rel in CONTENTS:
            (stage / rel).parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(NOTEBOOKS / rel, stage / rel)
        cmd = [sys.executable, "-m", "jupyter", "lite", "build", "--lite-dir", str(lite),
               "--contents", str(stage), "--output-dir", str(out), "--no-sourcemaps",
               "--no-unused-shared-packages"]
        for app in APPS:
            cmd += ["--apps", app]
        t0 = time.time()
        subprocess.run(cmd, cwd=lite, check=True)
    files = [p for p in out.rglob("*") if p.is_file()]
    size = sum(p.stat().st_size for p in files) / 1e6
    print(f"JupyterLite in {out}: {len(files)} files, {size:.1f} MB, built in {time.time() - t0:.0f} s")
    for rel in CONTENTS:
        if not (out / "files" / rel).is_file():
            sys.exit(f"the build has no files/{rel}")


if __name__ == "__main__":
    main()
