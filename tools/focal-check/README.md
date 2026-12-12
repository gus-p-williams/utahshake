# Focal-mechanism checks (session P9-focal, 2026-12-10; v2 by P10-focal-v2, 2026-12-11)

The scripts behind `planning/plan-focal.md` (section 2, section 3 and Appendix A). They answer:
do the University of Utah analysts' picks in USGS ComCat carry first-motion polarity; which Utah
quakes have a published mechanism; can first motions be read from the vertical records, and do
they fit; which of Magna's two planes the aftershocks follow; how to get takeoff angles; and
whether our own beach-ball drawing matches ObsPy's. They also draw the plan's figures
(`planning/img/focal-*.png`). The printed results in `out/*.txt` are the reference numbers for
the plan; a follow-up D session can turn them into test fixtures for `lib/focal.js`.

**Version 2** (after M1's review, `planning/review-m1-focal.md`) only added checks: each script's
new part is marked "v2" and prints after the v1 lines, which rerun unchanged. They are the Magna
aftershock subsets and the notebook's saved copy, the reader against the analysts' undecidable
stations and with the app's filter, the one-sign rule (Kenilworth, Torrey), where the takeoff
angle first jumps, and the shading against the moment tensor. Only Figure 4 (`focal-magna.png`)
was redrawn.

Data: USGS ComCat (events, picks, mechanisms) and University of Utah stations (network UU,
doi:10.7914/SN/UU) via EarthScope FDSN. Never Raspberry Shake servers.

## Running

Python with ObsPy 1.5.2, numpy, scipy and matplotlib: on Gus's machine the conda environment
`uhsn-sci` (`C:\Users\williagp\anaconda3\envs\uhsn-sci\python.exe`). From the repository root,
in this order (each reads the previous ones' `out/*.json`):

```
python tools/focal-check/mechanisms.py        > tools/focal-check/out/mechanisms.txt
python tools/focal-check/polarities.py        > tools/focal-check/out/polarities.txt
python tools/focal-check/first_motions.py     > tools/focal-check/out/first-motions.txt
python tools/focal-check/magna_aftershocks.py > tools/focal-check/out/magna-aftershocks.txt
python tools/focal-check/takeoff.py           > tools/focal-check/out/takeoff.txt
python tools/focal-check/figures.py           > tools/focal-check/out/figures.txt
```

The first run downloads about 45 MB into `tools/focal-check/.cache/` (git-ignored, keyed by URL);
later runs work offline. ComCat searches end on 2026-12-10 (`fc_common.END`), so a rerun finds the
same events; a product ComCat revises later would change only after the cache is deleted.
`takeoff.py` prints harmless "Error with this phase" lines from TauP if a phase name is missing
from the custom model.

## Files

| File | What it does |
| --- | --- |
| `fc_common.py` | Cached downloads; the fault geometry (Aki and Richards convention): P amplitude, the other plane, P/T/B axes, kind of fault |
| `mechanisms.py` | Every Utah-box quake with a ComCat moment tensor or focal mechanism: maker, method, planes (from the tensor when only the tensor is given), kind, stretching direction |
| `polarities.py` | UUSS analysts' P polarities and takeoff angles from each event's phase-data QuakeML; their fit to the published mechanism |
| `first_motions.py` | Reads the first motion on the vertical record at every picked station (five quakes), compares with the analysts and the mechanism, and runs a 5° grid search (Kagan angle to the published one). v2: the fit where the analysts marked a polarity or none; the same reading with the app's 4th-order filter; the one-sign rule over all 52 quakes and Kenilworth's all-pulls misfit |
| `magna_aftershocks.py` | Fits a plane to Magna's aftershocks and measures its angle to each nodal plane. v2: five subsets with a bootstrap (with and without the eastern cluster), and the Aftershock Lab notebook's saved copy filtered the same way (the same 1,833 ids) |
| `takeoff.py` | Takeoff angles from flat layers (UUSS's Wasatch Front model), TauP with those layers, TauP iasp91 and a rim-only shortcut, against UUSS's own. v2: where the first arrival first jumps to a deeper layer, and where the mantle wave first comes first |
| `figures.py` | Our beach-ball drawing, checked against ObsPy (`plot_mt`: where the nodal lines fall; `plot_dc`) and, v2, its shading against the moment tensor's r·M·r at every pixel; the plan's five figures |
| `out/` | Printed results (`*.txt`), the mechanism catalog (`utah-mechanisms.json`), every station's reading (`first-motions.json`), the drawing check (`beachball-check.json`). `polarities.json`, `takeoff.json` and `magna-aftershocks.json` are rebuilt from the cache and not committed |
