# Python notebooks

Two Jupyter notebooks are on the site as prototypes, under Apps › In development:
[Aftershock Lab](../apps/aftershock-lab.md) (numpy and matplotlib only, so it runs in the
browser) and [Find the school day in the noise](../apps/school-day-noise.md) (ObsPy, so it needs
Colab, Binder or a computer with Python). The plan behind them is
[planning/plan-notebooks.md](https://github.com/gus-p-williams/utahshake/blob/main/planning/plan-notebooks.md)
(on GitHub; planning files are not part of this site), and the sources behind their science
choices are in `planning/notebooks-sources.md`.

## How the pieces fit

| Piece | Where | What it does |
| --- | --- | --- |
| The notebooks | `docs/notebooks/*.ipynb` | Saved **without outputs**. MkDocs copies them as plain files, so the hub's Download button serves them. |
| Saved copies | `docs/notebooks/data/` | What each notebook reads when the data service is blocked, when `USE_SAVED_COPY = True`, or when the environment variable `UHSN_OFFLINE=1` is set (CI). Beside the notebook first; if there is no `data` folder (Colab), downloaded from the site (`…/utahshake/notebooks/data/`), then from GitHub (`main`). |
| Pinned versions | `docs/notebooks/requirements.txt` | numpy, matplotlib, scipy, ObsPy. Binder and CI use the same pins. CI also holds every other package to one version with `tools/notebooks/constraints-ci.txt` (see [Updating the pins](#updating-the-pins)). |
| Hub pages | `docs/apps/aftershock-lab.md`, `docs/apps/school-day-noise.md` | Written by hand: there is no mkdocs-jupyter plugin (plan 3.4 A). Their pictures come from the notebooks (`figures.py`), and their numbers are checked against the notebooks (`expected.json`). |
| JupyterLite | built into `site/lab/` | Python in the browser (Pyodide), from our own site: no account, no install. It carries only the files in `tools/notebooks/lite-contents.json`, which today means notebook 1 and its catalog. `docs/lab/notebooks/index.html` is a placeholder so that MkDocs and the link tests accept links to `../lab/…`; the build replaces it. |
| Colab | opens the notebook from GitHub | Needs a Google account. The hub's link names a branch or tag (see [Links](#links)). |
| Binder | `binder/requirements.txt`, `binder/runtime.txt` | mybinder.org builds an environment from these and opens notebook 2 in JupyterLab. No account. |

Nothing here sends anything about a student anywhere. JupyterLite keeps a student's changes in
that browser's own storage, Colab in the student's Google Drive, Binder nowhere (it forgets
everything when the tab closes). The notebooks never read Raspberry Shake's servers
(`tests/notebooks.test.js` checks for the address).

## Checks { #checks }

| Check | Where it runs | What it proves |
| --- | --- | --- |
| `tests/notebooks.test.js` | `npm test` (every deploy) | No Python needed: no stored outputs, the first cell's headings, the data credits, pins, saved-copy addresses, figure files, the key numbers on the hub pages and in the notebooks' text, and the links to JupyterLite, Colab and Binder. |
| `tools/notebooks/check.py` | `pages.yml` (notebook 1, saved data, every deploy) and `notebooks.yml` | Runs a notebook top to bottom with nbclient in a temporary folder, then one more cell (`tools/notebooks/probes/<notebook>.py`) prints its results, which are compared with `tools/notebooks/expected.json`. |
| `tools/notebooks/build_lite.py` | `pages.yml` (every deploy) | Builds JupyterLite into `site/lab/` and checks that the notebook and its data are inside. |
| `tools/notebooks/lite-check.mjs` | by hand, in the integration checklist | Opens `/lab/` of the built site in headless Chrome, runs every cell of notebook 1 in Pyodide, checks the same numbers and that the browser contacts only the hosts on Teachers › Before class. |

The two workflows:

- **`pages.yml`** (build and deploy) adds three steps after `mkdocs build`: install the pinned
  notebook tools (held to `constraints-ci.txt`), run notebook 1 on its saved data, build
  JupyterLite into `site/lab/`. If notebook 1 breaks, the site does not deploy, because the
  browser button would open a broken notebook.
- **`notebooks.yml`** (its own workflow, `contents: read` only) runs both notebooks on their
  saved data whenever a notebook, its data, these tools or `binder/` change, and checks that
  JupyterLite still builds (into a temporary folder), so a break shows on the branch before it
  can stop a deploy. Every Monday it runs both **live** from the USGS and EarthScope, then once
  more without their `data` folder so the saved copies must download from the site or GitHub.
  A push cancels an older push's run, but never the Monday run. A failure there sends an email
  but never stops a deploy. GitHub pauses scheduled runs after 60 days without a commit; the
  Actions tab has a button to turn the schedule back on.

Running them on your computer (one environment for all of it; never change Anaconda's base):

```bash
conda create -n uhsn-notebooks python=3.12
conda activate uhsn-notebooks
pip install -r docs/notebooks/requirements.txt -r tools/notebooks/requirements-ci.txt -c tools/notebooks/constraints-ci.txt

python tools/notebooks/check.py                  # both, saved data
python tools/notebooks/check.py --live           # both, live
python tools/notebooks/check.py --no-data        # saved copy downloaded (works once the site has it)
python tools/notebooks/figures.py                # the hub pages' pictures, and the All apps pictures' data

mkdocs build --strict -d site
python tools/notebooks/build_lite.py site/lab    # after mkdocs build, which empties site/
node tools/notebooks/lite-check.mjs site         # needs: cd tools/figures && npm install, and Chrome
node tools/notebooks/lite-check.mjs site --block-usgs --slow --twice
```

`check.py` runs the notebook with a temporary `python3` kernelspec that points at the Python
running it, so a `python3` kernel from another environment can't sneak in other versions.

## When a number changes { #when-a-number-changes }

A number can move because the code changed, the saved data changed, or (live only) the USGS
revised its catalog. Offline, `check.py` fails until the texts agree again:

1. `python tools/notebooks/check.py --print <notebook>` shows the new values.
2. In `tools/notebooks/expected.json`, change each fact's `text` (keep the `template`). A fact's
   `in` says where the same words must appear: `page` (the hub page) and `notebook` (the
   notebook's own text, usually a "Check your answer" box).
3. Change those words on the hub page and in the notebook. `npm test` finds any you missed.
4. `python tools/notebooks/figures.py`, then `node tools/figures/site-graphics.mjs` (the All
   apps pictures). Check that the figures' alt text still describes them.
5. If notebook 1 changed: rebuild JupyterLite and run `lite-check.mjs`.
6. A changed notebook needs a new tag, so that Colab and Binder open it (see [Links](#links)).

## Links { #links }

The forms that `tests/notebooks.test.js` accepts:

- JupyterLite: `../lab/notebooks/index.html?path=<notebook>` from a page in `docs/apps/`. The
  notebook must be in `lite-contents.json`. This opens JupyterLite's single-notebook view.
- Colab: `https://colab.research.google.com/github/gus-p-williams/utahshake/blob/<ref>/docs/notebooks/<notebook>`
- Binder: `https://mybinder.org/v2/gh/gus-p-williams/utahshake/<ref>?urlpath=lab/tree/docs/notebooks/<notebook>`
- GitHub: `https://github.com/gus-p-williams/utahshake/blob/<ref>/<path>`

`<ref>` is a tag, `notebooks-v1`, `notebooks-v2` and so on, for every link that opens a
notebook (the test requires a tag there, and the same tag on every page; other GitHub links may
name `main`). The tag fixes the version that Colab and Binder open, so a change on `main` can't
put a hub page's numbers out of step with the notebook a student runs, and Binder reuses one
built environment instead of rebuilding after every commit.

Each change to a notebook, its data or `binder/` gets a new tag:

1. In the branch, change every `notebooks-vN` link to `notebooks-vN+1` (search the `docs/`
   folder; the hub pages and All apps).
2. After the merge, tag the merge commit on `main` and push the tag with it:
   `git tag notebooks-vN+1` then `git push origin main notebooks-vN+1`.

Until the tag is pushed, those links fail. The notebooks' own fallback addresses for their saved
copies point at the site and at `main`.

## Updating the pins { #updating-the-pins }

1. Change `docs/notebooks/requirements.txt` and copy it to `binder/requirements.txt` (the test
   requires the same pins). If ObsPy's version changes, change notebook 2's `%pip install
   obspy==…` too.
2. For JupyterLite, change `jupyterlite-core` and `jupyterlite-pyodide-kernel` together in
   `tools/notebooks/requirements-ci.txt`. The kernel's version fixes the Pyodide release, and
   with it the Python, numpy and matplotlib that run in the browser (0.8.8: Pyodide 314.0.8,
   Python 3.14.2, numpy 2.4.6, matplotlib 3.10.8).
3. Remake the constraints file, which holds every package that CI installs (the pins above and
   everything they bring) to one version, for Linux and Python 3.12 as on GitHub's runners. It
   needs [uv](https://docs.astral.sh/uv/) (`pip install uv`); the command is also at the top of
   the file:

    ```bash
    uv pip compile docs/notebooks/requirements.txt tools/notebooks/requirements-ci.txt \
      --python-version 3.12 --python-platform x86_64-manylinux_2_28 \
      -o tools/notebooks/constraints-ci.txt
    ```

    Remake it also when nothing else changes but you want newer versions of the other
    packages (`--upgrade`); without that, uv keeps the versions already in the file.

4. Rebuild your environment and run every check above, offline and live. Then follow
   [When a number changes](#when-a-number-changes) if any number moved.

5. Python itself: `binder/runtime.txt` and the workflows' `python-version` must agree (the test
   checks), and the constraints file's `--python-version` with them.

## The saved copies { #provenance }

Saved on 2026-12-10 by session P7-notebooks; they are the same requests the notebooks make.

| File | Used by | What it is | How it was made |
| --- | --- | --- | --- |
| `magna-2020-usgs.csv` (207 KB) | Aftershock Lab | USGS ComCat events within 20 km of 40.751 N, 112.078 W, 2020-03-11 to 2020-12-31: 2,533 earthquakes (1,657 md, 873 ml, 3 mw), all located by UU, status reviewed. Columns kept: time, latitude, longitude, depth, mag, magType, id, type. | `https://earthquake.usgs.gov/fdsnws/event/1/query?format=csv&starttime=2020-03-11&endtime=2020-12-31&latitude=40.751&longitude=-112.078&maxradiuskm=20&orderby=time-asc`, trimmed to those columns |
| `HEB.xml` (7 KB) | Find the school day | StationXML with the response of UU.HEB.01.EHZ (Geotech S-13, 1 Hz; one poles-and-zeros stage, sensitivity 6.6306e9 counts per meter at 5 Hz) | EarthScope FDSN station service, `level=response`, 2026-11-16 to 2026-11-23 |
| `HEB-2026-11-16-two-hours.mseed` (88 KB) | Find the school day | Two 10-minute windows of UU.HEB.01.EHZ, 100 samples per second: 2026-11-16 09:20–09:30 and 20:20–20:30 UTC (Monday 2:20 am and 1:20 pm, Utah time) | EarthScope FDSN dataselect |
| `HEB-2026-11-16-hourly.csv` (4 KB) | Find the school day | The hourly noise levels (nm/s, 2–8 Hz) for the week of Monday 2026-11-16, Utah time, as written by the notebook's own Part 3 (`hourly-levels.csv`) on a live run | the notebook itself |

Credits: earthquakes, U.S. Geological Survey ComCat; locations, magnitudes and waveforms,
University of Utah Seismograph Stations (network UU,
[doi:10.7914/SN/UU](https://doi.org/10.7914/SN/UU)), waveforms and station metadata through
EarthScope. No data from Raspberry Shake's servers.

`tools/figures/data/notebook-thumbs.json` holds what the two All apps pictures draw (Aftershock
Lab's rates and Omori curve, the HEB week as times the quiet level). `figures.py` writes it from
the same offline run.

## Adding a notebook

Follow [Adding an app](adding-an-app.md) for the hub page, the All apps row (with a picture
from `site-graphics.mjs`) and the menu entry under In development. Then:

- Put the notebook in `docs/notebooks/` (no outputs) and its saved copy in `docs/notebooks/data/`.
  Keep any notes about the data on this page: a `.md` file in `docs/notebooks/` would become a
  page and break the strict build.
- Copy the first cell's headings and the last cell's credits from an existing notebook; the
  test checks them.
- Add a probe in `tools/notebooks/probes/` that prints `UHSN_CHECK` and a JSON object, and its
  facts and live ranges in `expected.json`. Add the notebook to `NAMES` in `check.py`.
- Tag the plotting cells the hub shows with `{"uhsn": {"figure": "<name>"}}` in the cell's
  metadata and add the notebook to `NOTEBOOKS` in `figures.py`.
- If it needs nothing beyond numpy and matplotlib, it can go into JupyterLite: add it and its
  data to `lite-contents.json`.
