# Science review check scripts (2026-12-04)

The scripts and outputs behind `planning/science-review-2026-12-04.md`. Each script is an
independent check of the app code or a doc number against scipy/ObsPy or a
first-principles calculation; its output is the file with the same name and `.out`/`.txt`.

| Folder | Domain | Findings IDs |
| --- | --- | --- |
| `locate/` | geodesy, S − P, locator, iasp91 table, refraction (Pg/Pn), doc numbers | L1–L14 |
| `magnitude/` | Wood-Anderson, Richter table, UUSS comparison, clipping, units | M1–M4, N1–N6 |
| `signal/` | filters, spectra, PSD/PPSD, Peterson models, H/V, stacking, particle motion, audification, phone bench, animations | S1–S12 |
| `spot/` | the reviewer's own re-checks of L1/L2 (TauP) and S1 (SUU vertical) | — |

## Rerunning

The checks ran in a Linux workspace with the repo copied to
`/mnt/user-data/uploads/2026_11_Shake` and Python at `/home/claude/sci/bin/python`
(numpy 2.5, scipy 1.18, obspy 1.5.2). Node 22 runs the `.mjs` files (they import the app's
own modules).

On Gus's machine Python is the Anaconda install, not on the default PATH. One way:

```powershell
conda create -n uhsn-sci python=3.12 -y
conda activate uhsn-sci
pip install numpy scipy obspy matplotlib
# point the scripts at this repo instead of the review copy
Get-ChildItem tools\science-review\2026-12-04 -Recurse -Include *.py,*.mjs,*.sh |
  ForEach-Object { (Get-Content $_) -replace '/mnt/user-data/uploads/2026_11_Shake','G:/GIT_Repo/2026_11_Shake' | Set-Content $_ }
python tools\science-review\2026-12-04\locate\c4_traveltimes.py
node tools\science-review\2026-12-04\locate\c4b_teleseism_js.mjs
```

The `run_all.sh` files are bash (Git Bash works); they also call `/home/claude/sci/bin/python`,
so replace that with `python` when running locally. No script needs the network.
Large binary intermediates (`*.f64`, a few JSON dumps over 300 KB) were not copied; the
scripts that read them regenerate them first (`06_psd_make.py`, `10_hv_make.py`, `dump_code.mjs`).
