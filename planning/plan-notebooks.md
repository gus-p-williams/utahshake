# Plan: Python notebook activities on the UHSN site

*Session P7-notebooks. Version 1, 2026-12-10, for Gus and M1-master; session P6-ideas cites it
in the ideas document for Dale and Cleat. A planning study: nothing here is on the site, and
nothing is a decision until Gus makes it. After this version, M1 may ask two independent
critics (R5 in Claude, R6 in Codex); a "Response to the critiques" table will follow. Companions:
the source log `planning/notebooks-sources.md` and the two prototype notebooks in
`planning/prototypes/notebooks/`. US spelling.*

The goal: a page on our site that shows a Python notebook as a worked example and opens it to
run, with enough instructions inside the notebook that anyone who opens it knows what it does
and what to do. At Gus's request (through M1) there are **two notebooks**: one without ObsPy that
runs anywhere, including in the browser with no account, and one with ObsPy.

## Summary

**Two prototypes are built and tested:**

| | Notebook 1: **Aftershock Lab** | Notebook 2: **Find the school day in the noise** |
| --- | --- | --- |
| File | `aftershock-lab.ipynb` (32 cells) | `school-day-noise.ipynb` (21 cells) |
| Question | How fast does the 2020 Magna sequence calm down, and can we forecast tomorrow? | When does the day start and end, from a week of ground shaking? |
| Data | USGS ComCat, 2,533 quakes within 20 km of the Magna M5.7 | A week of station UU.HEB (near Heber City) from EarthScope: one 10-minute window per hour |
| Tools | numpy and matplotlib only | ObsPy (response removal, bulk download), scipy, matplotlib |
| Runs in | **the browser on our site (JupyterLite, no account)**, Colab, Binder, any Python | Colab, Binder, any Python. **Not JupyterLite: ObsPy cannot load there (tested)** |
| Run time | 10–14 s in Python; about 20 s in JupyterLite (about 55 s on a slow network and a slow computer) | About 2 to 2.5 minutes live (mostly downloading); 13 s from the saved copy |
| Offline fallback | 207 KB saved catalog | 99 KB: the station response, two 10-minute windows and the week's hourly table |
| Standards | ESS.4.1 · CS 9/10.DA.3 · CS 11/12.DA.1 | PHYS.4.1 · CS 9/10.DA.3 · CS 11/12.DA.1 |
| Activities it serves | E14 "How often do big ones happen?" (deeper) | E4 Town Pulse; practice for S3 School Pulse (Stage 2) |

**Recommendation:**

1. **Notebooks live in the repo, in `docs/notebooks/`.** One copy is versioned and reviewed with
   the site. The site serves it for download and as the saved-data fallback, the JupyterLite
   build reads it, and Colab opens it from GitHub. This agrees with M1's lean to the repo;
   `docs/notebooks/` rather than a top-level `notebooks/`, so that MkDocs copies the files with
   no extra workflow step (section 3.1). **Gus agreed (2026-12-10).**
2. **Notebook 1 opens in the browser by default**: JupyterLite, built into our Pages site at
   `/lab/` by the Pages workflow. No account, no install, works on a Chromebook. "Open in Colab"
   and "Download" are second choices.
3. **Notebook 2 opens in Colab** if the district has turned Colab on for students, **or in
   Binder** (no account, but slow to start and not always up), **or on a computer with Python**
   (clubs, the research track). Later, a DRI JupyterHub (roadmap, "Later").
4. **Each notebook gets a hand-written hub page**: a worked example in the site's voice (the
   steps, with the notebook's own figures and numbers), a short "What you can change" section,
   and the open buttons. The pages sit under **Apps › In development** until a teacher trial
   (D36). No mkdocs-jupyter plugin (section 3.4).
5. **CI runs both notebooks rather than trusting saved outputs.** Notebook 1 runs offline in
   the Pages workflow. Notebook 2 runs with ObsPy on the saved copy in a separate workflow when
   notebooks change. Both run live once a week. Notebooks are committed without outputs
   (section 8.2).

**Effort:** medium for one follow-up D session (both notebooks onto the site, the JupyterLite
build, two hub pages, CI), plus small tasks for Gus (the Colab test in Appendix A; a Chromebook
on a school network) and a teacher trial. **For Dale and Cleat** (section 7): is Colab on for
students in the five schools, which web hosts do their filters allow, and which class would try
a notebook?

## 1. Scope and constraints

| Constraint (CLAUDE.md) | How the notebooks meet it |
| --- | --- |
| 1. Raspberry Shake license | Data only from USGS ComCat and from UU stations through EarthScope. No Raspberry Shake server is contacted. A CI check greps the notebooks for `raspberryshake` (section 8.1). Notebook 2 will read a school's own Shake only through DRI's server (the UHSN data spec), never Raspberry Shake's servers. |
| 2. Student privacy | We run no accounts and collect nothing. The notebooks ask for no names and send nothing anywhere, and say so ("Do not type your name in this notebook"). Answers go on paper or in the student's own document. Each route to run a notebook has its own exposure, set out in section 7. |
| 3. Browser-only for students | Notebook 1: yes, fully (JupyterLite). Notebook 2: in a browser through Colab (needs a Google account) or Binder (no account); local Python needs an install, so only for clubs and the research track. |
| 4. Utah standards | Rows for both, in section 6; the crosswalk is updated when the pages go live. |
| 5. Attribution | Credits in each notebook's first and last cells and on the hub pages; outside sources in `planning/notebooks-sources.md`; saved data described in `data/README.md`. |
| 6. Installed Shakes stay put | Not affected. |

## 2. Choosing the notebooks

| Candidate | Needs ObsPy? | For | Against | Verdict |
| --- | --- | --- | --- | --- |
| **Aftershock Lab** (Magna 2020: Gutenberg–Richter with a maximum-likelihood b-value, Omori decay, a scored next-day forecast; science review, idea 2) | No | Runs everywhere, including JupyterLite with no account. Nothing on the site covers it. Real statistics and a forecast students can score. A Utah quake students' families felt. | The ideas are statistical; it needs care with incompleteness (Mc) and mixed magnitude types | **Notebook 1** (M1's lean; agreed) |
| **Find the school day in the noise** (a week of hourly noise; response removal; spectra) | Yes | Shows what ObsPy is for: download, response, units, spectra. A rehearsal for Stage 2 (School Pulse) and later for each school's own Shake. A clear, checkable answer (the working day shows at 5–15 times the night level). | A school stand-in station can't show it: the stand-ins sit on mountainsides (the site says so; our test of TMU agrees). So it practices on HEB, a town station, and says why | **Notebook 2** (M1's lean; agreed) |
| Magnitude with ObsPy (check Quake Explorer E with ObsPy's Wood-Anderson simulation) | Yes | Checks our own app's method independently; good for the research track | Duplicates E for classrooms; less new for students | A good third notebook, for the research track |
| TauP travel times | Yes | Earth's layers; ties to Quake Explorer D | Session D17 is fixing the distant-quake table (Pdiff, SKS). A notebook now could repeat the error or race the fix | After D17 merges; keep the phases right (P vs Pdiff, S vs SKS) |

**Why HEB, not a stand-in, for notebook 2.** I tested both on the same week (Monday
2026-11-16), one 10-minute window per hour. TMU (the Wasatch Academy stand-in, a broadband
sensor at 2,731 m) shows no daily rhythm. HEB, about 7 km east of Heber City, shows the working
day plainly. The notebook says this and has students try TMU (Try this 3). When UHSN data
arrive, the same notebook reads a school's own Shake: then it is truly the school day.

**What the HEB test taught (and the notebook teaches).** HEB's response falls steeply above
10 Hz: 0.54 of its 5 Hz value at 10 Hz, 0.066 at 15 Hz, 0.006 at 20 Hz. In 5–20 Hz, the band of
the site's carpet figure (in counts), removing the response multiplied the station's own
electronic noise. The day-to-night ratio fell from about 7 (counts) to 1.2 (nm/s). In 2–8 Hz,
where HEB records well, the working day shows at 5–15 times the night level. So notebook 2
plots the response first and measures in 2–8 Hz, with a pre-filter that fades out everything
above 12 Hz before removing the response. "Always look at the response before choosing a band"
is one of its lessons. (The site's carpet works in counts, so it is not affected.)

## 3. Options compared

### 3.1 Where the notebook lives

| Option | Pros | Cons | Constraints 2 and 3 |
| --- | --- | --- | --- |
| **Repo, `docs/notebooks/<name>.ipynb`** (recommended) | Versioned and reviewed with the site (M1's reason). MkDocs copies `.ipynb` and data files as they are, so the site serves `/notebooks/<name>.ipynb` for download and `/notebooks/data/…` as the saved-data fallback (already the first address both prototypes try). JupyterLite builds from the same folder. Colab opens it from GitHub at `colab.research.google.com/github/gus-p-williams/utahshake/blob/main/docs/notebooks/<name>.ipynb`. One copy, no copying step. | Markdown files in that folder would become pages, so `--strict` would fail unless they are in the nav. Keep provenance notes out (in `planning/`) or list them in `exclude_docs`. Notebook diffs are JSON (mitigated by committing without outputs). | None |
| Repo, top-level `notebooks/` | Also versioned (M1's example) | The Pages workflow must copy the files into `site/` for download and fallback: one more step that can drift | None |
| GitHub Gist | Quick to edit; Colab opens gists | Not reviewed or versioned with the site; tied to one person's account; no data folder; hard to move to DRI | None, but ownership |

If the repo moves to a DRI organization (Next steps 8), GitHub redirects the old links, and the
notebooks' fallback addresses change in one setting each.

### 3.2 How students run a notebook

| Route | How it works | Pros | Cons | Constraint 2 (privacy) | Constraint 3 (browser only) |
| --- | --- | --- | --- | --- | --- |
| **JupyterLite** on our Pages site | Python (Pyodide 314.0.8, Python 3.14) runs inside the browser; we host only static files | No account, no server, nothing to install. Works offline once cached. numpy, scipy, matplotlib and pandas all load. USGS and EarthScope work from it (they send CORS headers). Tested: notebook 1 runs in full (section 9). | **No ObsPy** (tested). First visit downloads about 30 MB: 6.3 MB from our site, 23 MB from cdn.jsdelivr.net, a tiny package from pypi.org and files.pythonhosted.org, and the data. School filters must allow those hosts, unless we self-host Pyodide (section 11). Edits stay in that browser only; managed Chromebooks may wipe them. | Best: no account. Requests go to our site (GitHub Pages), jsDelivr, PyPI and USGS, as with our apps' own data requests. Edits never leave the device. | Yes |
| **Google Colab** | Google runs the notebook on its servers; it opens from our GitHub | Full Python. ObsPy installs in about 18 s, because numpy, scipy and matplotlib are already there (measured locally; Gus confirms in Colab). Familiar to many teachers. Work saved to the student's Drive. | **Needs a Google account.** For K-12 Workspace for Education accounts Colab is an *Additional Service*: **off by default**, and the admin must get **parental consent for under-18s, renewed every year**. It falls under Google's consumer Terms, not the Education agreement. Colab's AI features are for 18+ only. Shows a "not authored by Google" warning. Idle and usage limits are not published. | A district decision: student accounts are the district's, and Colab's data terms are not the Education agreement's. We collect nothing. | Yes, but account needed |
| **Binder** (mybinder.org) | A free public service builds a container from our repo and runs it | Full Python with ObsPy, no account | **Unreliable**: capacity was cut in 2025 (2–3 federation members), with outages. At most 100 users per repository at once; 1–2 GB memory; sessions end after 10 idle minutes; nothing is saved. Every new commit to the branch it launches from triggers a slow rebuild. Since March 2026 the repo needs an environment file. | No account. The service keeps IP logs for 30 days and a public record of launches (of the repository, not the user). | Yes |
| **Local Python** (Anaconda, VS Code) | Students or clubs install Python | Full control; ObsPy; works offline with the saved data | An install: not for classroom Chromebooks. A fresh `pip install obspy` downloads about 92 MB (1 min 43 s here). | Nothing leaves the computer | No: clubs and the research track only |
| **DRI JupyterHub** (later; roadmap "Later", Appendix E of the overview) | DRI runs servers with accounts | Full Python, saved work, DRI's data next to it | Needs DRI to run it, and **accounts**: a Utah data privacy agreement with each district first (R277-487), or anonymous class codes | Accounts trigger constraint 2's agreement | Yes |

### 3.3 Which notebook runs where

| Where | Notebook 1 (Aftershock Lab) | Notebook 2 (School day) | Tested here? |
| --- | --- | --- | --- |
| JupyterLite on our site | **Yes**, default | **No** (ObsPy has no browser build for this kernel) | Yes: notebook 1 in full, live and with USGS blocked; ObsPy install refused |
| Google Colab | Yes | **Yes**, first choice where Colab is on | No (needs sign-in): Gus, Appendix A |
| Binder | Yes | Yes, second choice | No (the repo needs a `binder/` folder first: D session) |
| Python on a computer (Anaconda, VS Code) | Yes | Yes | Yes: Python 3.12 with numpy 1.26 and 2.5; ObsPy 1.5.2 |
| CI (GitHub Actions) | Yes, offline, every push | Yes, offline when notebooks change; live weekly | Offline mode tested locally (`UHSN_OFFLINE=1`) |
| DRI JupyterHub (later) | Yes | Yes | No |
| The hub page on our site (read only) | Worked example | Worked example | Mockup in section 5 |

### 3.4 How the site page shows the notebook

| Option | What it is | Pros | Cons | Changes to `requirements-docs.txt`, `mkdocs.yml`, `pages.yml` |
| --- | --- | --- | --- | --- |
| **A. Hand-written hub page + the notebook's own figures** (recommended) | `docs/apps/<name>.md` in the site's voice, like the other hubs. Figures and numbers come from running the notebook offline (a small script exports its plots to `docs/apps/img/`, as our figure scripts do, D16) | Reads like the rest of the site: short steps, alt text, our admonitions. Works on phones. No new MkDocs plugin, so nothing more to move when MkDocs Material reaches end of life (D4). CI checks that the numbers on the page still come out of the notebook. | Two texts to keep in step (page and notebook); a check guards the numbers | `requirements-docs.txt`: none. `mkdocs.yml`: two nav entries under Apps › In development; `exclude_docs` if needed. `pages.yml`: the notebook check and the JupyterLite build (section 4) |
| B. mkdocs-jupyter renders the notebook as a page | A plugin (0.27.0; needs Python ≥ 3.12, nbconvert, jupytext, ipykernel) turns `.ipynb` into a page | The whole notebook, always in step | A code-first page, long, not our voice. Outputs must be stored in the notebook or executed at build time (network and ObsPy in the docs build). Material's admonitions don't work in it. A known `--strict` bug (stray CSS block; fixed, not released). One more plugin tied to MkDocs. | `requirements-docs.txt`: + `mkdocs-jupyter`; `mkdocs.yml`: plugin + notebooks in nav; `pages.yml`: maybe execution deps |
| C. nbconvert to Markdown in the workflow | Convert at build time, include the result | No plugin | Same "raw notebook" page; build plumbing; outputs needed | `pages.yml`: nbconvert step |
| D. Screenshots and excerpts | Pictures of the notebook | Simple | Go stale; poor on phones and for screen readers | None |
| E. JupyterLite embedded in the page (mkdocs-jupyterlite, or an iframe) | The live notebook inside the page | Run in place | Material's narrow column puts JupyterLite in phone layout (its own docs say so). Loads 30 MB as soon as the page opens. Not for notebook 2. | Plugin, or raw HTML |

GitHub also renders any `.ipynb` on github.com, so a "View the code on GitHub" link costs
nothing (without outputs, since we commit none).

### 3.5 What the page is

A **worked example** (M1's lean; agreed): the question, then the steps students will take, each
with the notebook's real figure and the number it gives, so a teacher can see the whole lesson
without running anything. Then a short **"What you can change"** section (the settings the "Try
this" boxes use), the open buttons, and the teacher notes. A page that only describes what
notebooks can do would not show a teacher what students actually get.

## 4. Recommended path

1. Move the two notebooks and their data to `docs/notebooks/` (plus `requirements.txt`).
   Address any critique fixes.
2. **Pages workflow** (`.github/workflows/pages.yml`; Gus approves). After `mkdocs build --strict`:
   ```yaml
   - name: Notebook 1 runs (saved data, no network)
     run: |
       pip install -r tools/notebooks/requirements-ci.txt   # numpy, matplotlib, nbclient, ipykernel, jupyterlite-core 0.8.8, jupyterlite-pyodide-kernel 0.8.8, jupyter-server (pinned)
       UHSN_OFFLINE=1 python tools/notebooks/check.py docs/notebooks/aftershock-lab.ipynb
   - name: Build JupyterLite into site/lab/ (notebook 1 and its data/ folder only)
     run: |
       mkdir -p build/lite/data
       cp docs/notebooks/aftershock-lab.ipynb build/lite/
       cp docs/notebooks/data/magna-2020-usgs.csv build/lite/data/
       jupyter lite build --contents build/lite --output-dir site/lab --no-sourcemaps
   ```
   About 1 minute more per deploy (an estimate) and about 21 MB more on Pages (the site is about
   21 MB now; the limit is 1 GB). Two things the spike found:
   - `jupyter-server` must be installed, or the build refuses to add notebooks.
   - `--contents <folder>` copies the folder's *files*, not the folder. Passing
     `docs/notebooks/data` would put the CSV beside the notebook, not in `data/`. Hence the
     staging folder.

   Only notebook 1 goes into JupyterLite.
3. **A second workflow** `notebooks.yml` (Gus approves): on pushes that touch
   `docs/notebooks/**` or `tools/notebooks/**`, run notebook 2 with ObsPy on the saved data;
   every Monday, run both notebooks live (USGS and EarthScope). It does not block deploys.
4. **Binder**: a `binder/requirements.txt` and `binder/runtime.txt` (python-3.12) at the repo
   root, and launch links that point to a **tag** (for example `notebooks-v1`) rather than
   `main`. Every push to `main` would otherwise make the next student wait for a rebuild.

   *pip or conda?* A common tip is to use conda (`environment.yml`) for ObsPy on Binder,
   because it needs compiled libraries. That was true when ObsPy had to be compiled, and it is
   still true for the optional maps package cartopy, which needs the GEOS and PROJ libraries.
   It is not true for these notebooks: ObsPy 1.5.2 ships prebuilt Linux wheels, its required
   dependencies have prebuilt wheels too, and neither notebook uses cartopy (source log,
   section 2). Install speed also matters less than it seems. Binder installs once per build
   and caches the image, so a student who launches the tag pays nothing for the install. So
   keep pip: one pin list (`requirements.txt`) serves Binder, CI, Colab and local installs, and
   the versions Binder runs are the ones CI tested. Switch to `environment.yml` (conda-forge)
   if a later notebook draws maps with cartopy, or if the D session's Binder test (section 8.4)
   finds pip builds slow or failing.
5. **Hub pages** `docs/apps/aftershock-lab.md` and `docs/apps/school-day-noise.md` (section 5),
   All apps cards under "In development: please test" with pictures (`site-graphics.mjs`), nav
   entries under Apps › In development (`mkdocs.yml`; Gus approves).
6. Tests: the doc-link and app-list tests learn about `../lab/` and notebook links;
   `tools/notebooks/lite-check.mjs` (the spike's `drive.mjs`, cleaned up) runs notebook 1 in
   headless Chrome as part of the integration checklist's step 5, next to `site-check.mjs`.
7. Records: developers page "Notebooks" (how to add and test one), architecture tree, README,
   roadmap, decisions (a D number for "notebooks in `docs/notebooks/`; JupyterLite for
   notebooks without ObsPy; Colab and Binder for ObsPy").

## 5. The site page: mockup and menus

**Menus.** Apps › In development › **Aftershock Lab (notebook)** and **Find the school day
(notebook)**; the All apps page lists both under "In development: please test", each card
saying "Python notebook · runs in your browser" or "Python notebook · needs Colab or Binder".
No activity card until a trial (D36); then each gets a card in Teachers › Activity cards, and
the pages may move to an Apps › Notebooks group. Developers gets a "Notebooks" page.

**Mockup, notebook 1** (`docs/apps/aftershock-lab.md`):

```text
Aftershock Lab                                          [Prototype]
Python notebook · runs in your browser · 2 class periods

[ Open in your browser (no account) ]  [ Open in Colab ]  [ Download the notebook ]
  ↳ first opening takes up to a minute while Python loads

┌ At a glance ─────────────────────────────────────────────────────────┐
│ Driving question  How fast does an aftershock sequence calm down,    │
│                   and can we forecast tomorrow?                      │
│ Data              USGS ComCat: 2,533 quakes near Magna, 2020         │
│ Time              2 × 50 min (Parts 1–4, then 5–7)                   │
│ Grades            10–12; no Python needed to start                   │
│ Students hand in  A short answer sheet (Part 8), on paper            │
│ Standards         ESS.4.1 · CS 9/10.DA.3 · CS 11/12.DA.1             │
│ For teachers      Card: after the trial (In development)             │
└──────────────────────────────────────────────────────────────────────┘

## What you will do
1. Get the list of quakes (live from the USGS, or the saved copy).
   [map + magnitude-against-time figure from the notebook]
   The biggest aftershock was M4.6, 53 minutes later: 1.1 smaller (Båth's law says 1.2).
2. Find which quakes the network caught: Mc = 0.7.        [histogram]
3. Measure the b-value: b = 0.86 ± 0.03.                  [Gutenberg–Richter plot]
4. Fit Omori's law by a grid search: p = 1.10.             [rate + likelihood map]
5. Forecast each next day, then score it: inside the 90% range on 23 of 30 days.
   [forecast figure]
6. "Will there be a big one?" The chance of M4+ in the next week: 33% → 5%.

## What you can change
RADIUS_KM · SKIP_DAYS · FIT_END · FORECAST_DAYS · (advanced) another Utah sequence

## For teachers
- Runs in the browser; nothing to install; no accounts; nothing is sent to us.
- School network: allow cdn.jsdelivr.net, pypi.org, files.pythonhosted.org and
  earthquake.usgs.gov (or use the saved copy: it is built in).
- Answers: in the notebook's "Check your answer" boxes.
- Work is kept in that browser only: students write answers on paper.

Data: USGS ComCat; University of Utah Seismograph Stations (UU, doi:10.7914/SN/UU).
```

**Notebook 2's page** follows the same pattern: "Python notebook · needs Colab or Binder", the
buttons **Open in Colab**, **Open in Binder** (with "may take a few minutes to start") and
**Download**; a note that it does not run in the browser-only version because ObsPy can't load
there. Steps: the response plot ("why we only measure 2–8 Hz"); one hour step by step (counts
→ nm/s; 4.1 nm/s at 2 am, 63 nm/s at 1 pm); the week and its carpet; the rule (weekdays 7:00 to
17:00 or 18:00; Sunday never above 3× quiet); the spectra against Peterson's models.
"What you can change": Thanksgiving week, TMU, another band. For teachers: Colab needs your
district to turn it on for students (section 7); Binder needs nothing but patience.

## 6. The notebooks: outlines and standards

Both follow the same standards. Each opens with a cell saying what it is, who it is for, the
time, how to run it, what students hand in and the data credit. A short plain explanation comes
before every code cell, and "Try this" boxes have hidden "Check your answer" sections. Each runs
top to bottom in a fresh runtime, with a saved copy if the network is blocked (or with
`USE_SAVED_COPY = True`), and pinned versions (`requirements.txt`; section 8.1). The data credit
is in the first and last cells. There are no names or accounts, never Raspberry Shake servers,
and the text uses US spelling.

### 6.1 Notebook 1: Aftershock Lab (no ObsPy)

| Part | What students do | Result (saved copy) | Time |
| --- | --- | --- | --- |
| 0 | Set up; the settings (mainshock time, center, 20 km, dates) | | 2 min |
| 1 | Get the list (live or saved); the ten biggest; magnitude types md, ml, mw | 2,533 quakes; none in the week before | 5 min |
| 2 | Map and magnitude against log time; **Try this 1: Båth's law** | M4.59 after 53 min; gap 1.11 | 10 min |
| 3 | Magnitude of completeness: skip day 1, maximum curvature + 0.2 (Woessner and Wiemer, 2005) | Mc = 0.7 | 8 min |
| 4 | Gutenberg–Richter; maximum-likelihood b (Aki–Utsu); **Try this 2**: does b depend on Mc, and on keeping day 1? | b = 0.86 ± 0.03; 0.84–0.90 for Mc 0.7–1.5; about 0.7 with day 1 kept | 15 min |
| 5 | Omori–Utsu by grid search (maximum likelihood, like Quake Locator's grid); likelihood map; **Try this 3**: 10 vs 90 vs 280 days | p = 1.10, c = 0.13 day, K = 237/day; p ≈ 1.27 from 10 days | 20 min |
| 6 | Next-day forecasts made only with earlier data, a 90% range, scored against "tomorrow like today"; **Try this 4** | Inside the range on 23 of 30 days; average miss 5.6 vs 25.0 | 20 min |
| 7 | "Will there be a big one?" Chance of M4+ and M5+ in the next week | M4+: 33% (day 1) → 5% (days 21, 28); an M4.2 came in each of those two weeks | 10 min |
| 8 | Answer sheet (7 items) | | 10 min |

**Standards.** ESS.4.1 (natural hazards: what an aftershock forecast says and doesn't; a
two-sentence answer to a town council); CS 9/10.DA.3 (the map, log-time plot,
frequency–magnitude and forecast charts); CS 11/12.DA.1 (students fit two models to data, test
how their choices change the answer, and score a forecast against a simple baseline). It deepens
activity E14.

**Science choices worth the critics' eye.** One Mc for the whole sequence after day 1, so the
Omori fit's c absorbs the network's early misses (the notebook says so). md and ml magnitudes
are treated as one scale, as the catalog does (said in Part 1). The 90% range is Poisson, so it
is too narrow for a clustered sequence; the notebook makes that a discussion point (Try this 4),
consistent with the USGS's own notes on the Reasenberg–Jones model.

### 6.2 Notebook 2: Find the school day in the noise (ObsPy)

| Part | What students do | Result | Time |
| --- | --- | --- | --- |
| 0 | Install ObsPy if missing (`%pip install obspy==1.5.2`), set up, settings | | 1 min (+20 s install) |
| 1 | Meet HEB; why "remove the response"; plot it; choose the band | S-13 sensor at 1,925 m; response falls above 10 Hz | 10 min |
| 2 | One hour step by step: counts → nm/s → band-pass → 1-minute RMS → median | 2 am: 4.1 nm/s; 1 pm: 63.0 nm/s | 10 min |
| 3 | The whole week: 168 windows, one day per request (EarthScope refused one request of 168) | Quiet level 4.5 nm/s | 3 min running |
| 4 | The week as a line and as a small carpet | Working days stand out | 5 min |
| 5 | A rule: the day starts at the first hour ≥ 3× quiet; weekday vs weekend; **Try this 1** | Mon–Thu 7:00 to 17:00 or 18:00; Fri 8:00–17:00; Sat only at noon; Sun never | 10 min |
| 6 | Spectra of night and day against Peterson's models; **Try this 2**; **Try this 3** (Thanksgiving week; TMU; another band) | Day 18–27 dB above night at 1.5–8 Hz | 15 min |
| 7–8 | Going further (PPSD; the site's carpet); answer sheet (5 items) | | 10 min |

**Standards.** PHYS.4.1 (frequency: which frequencies people make, filters as a choice of
frequencies, the instrument's response as frequency-dependent); CS 9/10.DA.3 (the week plot,
the carpet, the spectra); CS 11/12.DA.1 (a rule as a model; testing it against weekends and
other weeks; units). It serves activity E4 (Town Pulse) and rehearses S3 (School Pulse).

## 7. Privacy and district questions for Dale and Cleat

What we can say now: **our side collects nothing** on any route. The questions are about the
routes' own terms and about school networks.

1. **Colab.** In each district (Juab, North Sanpete, Wasatch Academy, South Sanpete for
   Gunnison Valley, Millard), is Google Colab turned on for students? If not, would the district
   consider it? For students under 18 the admin must get parental consent and reconfirm it every
   year, and Colab falls under Google's consumer Terms, not the Education agreement. If the
   answer is no, notebook 2 is for Binder, clubs and the research track.
2. **Web filters.** Can students' devices reach `cdn.jsdelivr.net`, `pypi.org` and
   `files.pythonhosted.org` (JupyterLite), and `mybinder.org` (Binder)? Our own site,
   `earthquake.usgs.gov` and `service.earthscope.org` are already on the apps' allowlist
   (Teachers › Before class). If jsDelivr or PyPI are blocked, we can host Python on our own site
   instead (section 11).
3. **Saving work.** Is "answers on paper or in your own document" right for these classes, or
   do teachers need the notebook itself handed in (which would mean Colab and Drive, or
   downloading the file)?
4. **A trial.** Which teacher and class could try notebook 1 (two periods) and, where Colab
   works, notebook 2 (one period)? Wasatch Academy is the proposed first class trial for Phone
   Bench (T1b); the same class could fit.
5. **The research track.** Would a DRI JupyterHub with student accounts be worth a data
   privacy agreement with each district (R277-487), or should the research track stay on
   Colab, Binder and local Python?
6. **Wasatch Academy** is a private school: do the same rules apply there, and who manages its
   students' Google accounts?

## 8. Test plan

### 8.1 CI

| Check | Where | What it catches |
| --- | --- | --- |
| Notebook 1 runs top to bottom on the saved data (`UHSN_OFFLINE=1`) and key numbers hold (Mc 0.7; b 0.86 ± 0.01; p 1.10 ± 0.02; 23 of 30) | `pages.yml`, every push | Code or library changes that break it; page numbers drifting from the notebook |
| JupyterLite builds, and contains notebook 1 and its data | `pages.yml` | A broken build (for example a missing `jupyter-server`) |
| Notebook 2 runs with ObsPy on the saved data; numbers hold (quiet 4.5 nm/s; the Monday 7:00–18:00 row) | `notebooks.yml`, on changes | ObsPy or numpy changes; response-removal changes |
| Both notebooks run **live** | `notebooks.yml`, weekly (Mondays) | USGS or EarthScope changes; a revised catalog (a warning, not a failure, if numbers move slightly) |
| Notebooks have no stored outputs; no `raspberryshake` anywhere; first cell has the required headings; versions pinned in `requirements.txt` | a node test in `npm test` | Bloat, license slips, missing instructions |
| Links: hub pages to `../lab/…`, Colab, Binder and the `.ipynb` downloads | `tests/doc-links.test.js` (extended) | Dead buttons |

Pinned versions: `requirements.txt` beside the notebooks (numpy 2.5.5, matplotlib 3.11.2,
scipy 1.18.1, obspy 1.5.2; tested together on Python 3.12). JupyterLite is pinned through
`jupyterlite-core==0.8.8` and `jupyterlite-pyodide-kernel==0.8.8`, which fix Pyodide 314.0.8.
Colab keeps its own preinstalled numpy, scipy and matplotlib; notebook 2 installs only
`obspy==1.5.2`, which supports Colab's Python 3.13 and numpy 2.4 (ObsPy 1.5.x).

### 8.2 Should CI run notebook 2 with ObsPy, or keep its saved outputs?

**Run it.** Saved outputs can't tell us the notebook still works: they would look fine after
ObsPy, numpy or EarthScope changed under them. They also add about 0.4 MB of images per
version to git and go stale. Running it costs little: about a minute of install (ObsPy wheels
for Linux) and 13 s to run on the saved data. The weekly live run catches what the saved data
can't: EarthScope's service, ObsPy's FDSN client. The hub page carries the figures, so nobody
needs outputs stored in the notebook. Keep it out of the Pages workflow so a slow EarthScope
day never blocks a deploy.

### 8.3 Browsers and devices

| Check | Who | Pass |
| --- | --- | --- |
| Notebook 1 in JupyterLite, headless Chrome, normal, USGS blocked, throttled | Done in this study (section 9); then `lite-check.mjs` | Runs in full; same numbers |
| Desktop Chrome, Edge, Firefox (not a private window: the Service Worker is needed), Safari 16.4+ | D session | Runs in full |
| **A Chromebook on a school network**, first visit and second visit | Gus or a teacher | Notebook 1 runs; time to "Python ready" and to the end; which hosts the filter blocks |
| iPad Safari (if a school uses them) | D session | Runs, or the page says it doesn't |
| Phones | D session | The hub page reads well; the notebook is not meant for phones (say so) |

### 8.4 Colab and Binder

Colab needs a Google sign-in, so Gus runs it: steps in Appendix A. Binder is tested by the D
session after it adds the `binder/` folder: time a cold launch (after a new tag) and a warm one.
If the cold build is slow or fails, try `binder/environment.yml` with the same pins from
conda-forge and compare (section 4, step 4).

### 8.5 Teacher trial

One class each: notebook 1 over two periods (or one 90-minute block), notebook 2 for one period
where Colab is on. Observe:

- where students get stuck (running cells in order, editing a setting, the Check boxes);
- how long the first load takes on their devices;
- whether "Try this" works without the teacher;
- whether the answer sheet takes 10 minutes.

Use a short feedback sheet (the Codex review's "pilot feedback sheet"). Then write the activity
cards (D19) and move the pages out of "In development".

## 9. Spike results

All on 2026-12-10, on Gus's machine. Details and methods in `planning/notebooks-sources.md`,
section 7.

| Spike | Result |
| --- | --- |
| JupyterLite 0.8.8 build (pyodide kernel 0.8.8) | Built in 15–20 s; 70 MB with source maps, **21 MB with `--no-sourcemaps`**. Needs `jupyter-server` installed to add notebooks. Works under a subpath, as Pages will serve it. |
| Imports in JupyterLite | **numpy 2.4.6, matplotlib 3.10.8, scipy 1.18.0, pandas 3.0.2 all import** (Python 3.14.2) |
| **ObsPy in JupyterLite** | **Does not load**: `micropip.install("obspy")` → "Can't find a pure Python 3 wheel for 'obspy'." (No Pyodide build exists; emscripten-forge has one for the xeus-python kernel, untested: section 11.) |
| Network from JupyterLite | USGS via `pyodide.http.open_url`: works. `requests`: works. Plain `urllib.request`: fails ("TLS not supported"). EarthScope station text via `open_url` and raw miniSEED via `pyfetch`: work. |
| Files beside the notebook | `open("data/…")` works in JupyterLite; notebook 1's fallback with USGS blocked reads the saved copy. `--contents <folder>` copies the folder's files, not the folder itself, so the build needs a staging folder that holds `data/` |
| Notebook 1 in JupyterLite, headless Chrome, fresh profile | Python ready 12 s, every cell run by 21–22 s; second visit ready in 9–10 s. Download about 30 MB (6.3 MB our site, 23 MB jsDelivr, the `comm` package from PyPI, the USGS list). Same numbers as desktop Python. |
| Same, throttled (10 Mbit/s, CPU slowed 4×) | Python ready 42 s, every cell run by 54 s: **an estimate for a classroom Chromebook**, not a measurement on one |
| Notebook 1 in Python | Base Anaconda (3.12.9, numpy 1.26.4) and a clean env (3.12.16, numpy 2.5.5): 10–14 s, live and offline, same numbers |
| **`pip install obspy`, clean conda env** | **1 min 43 s**, about 92 MB of wheels (ObsPy 1.5.2 with numpy 2.5.5, scipy 1.18.1, matplotlib 3.11.2, …). With numpy, scipy and matplotlib already there (as in Colab): **18 s**. `import obspy` 1.7 s. |
| Notebook 2 in Python (clean env) | Live 2 min 4 s to 2 min 27 s (EarthScope download most of it); offline 13 s; same numbers |
| Both notebooks with no `data/` beside them (as in Colab) | The saved copy is fetched from the second address when the first (the planned site address) is missing |
| EarthScope bulk requests | One request of 168 windows failed twice (a CloudFront error page); 24, 48 and 96 worked. The notebook asks for one day at a time, with retries. |

## 10. Effort

| Piece | Effort | Who |
| --- | --- | --- |
| Critique fixes to the notebooks and this plan | Small | P7 (after R5/R6) |
| Notebook 1 on the site: `docs/notebooks/`, JupyterLite build, hub page with figures, All apps card and picture, CI check, tests | Medium | D session |
| Notebook 2 on the site: hub page, Binder folder and tag, `notebooks.yml` (offline + weekly live) | Small to medium | Same D session |
| Developers page "Notebooks", records | Small | Same D session |
| Colab test (Appendix A) | Small | Gus |
| Chromebook on a school network | Small | Gus or a teacher |
| Self-hosting Pyodide (only if filters block jsDelivr or PyPI) | Medium | Later D session |
| Teacher trial and activity cards | Medium | Dale and Cleat's teacher; then a D session (small per card) |
| A third notebook (magnitude with ObsPy, for the research track) | Medium | Later |
| A DRI JupyterHub | Large (with a privacy agreement) | DRI, later |

## 11. What a follow-up D session would build

**Session D-notebooks** (own worktree and branch, e.g. `-notebooks` on `notebooks`):

1. `docs/notebooks/aftershock-lab.ipynb`, `school-day-noise.ipynb`, `data/` (the four files),
   `requirements.txt`. Provenance moves to the developers page; no `README.md` in `docs/` (or
   `exclude_docs`).
2. `tools/notebooks/`: `check.py` (run a notebook with nbclient, offline or live; assert the
   key numbers; used by CI); `figures.py` (export the plots to `docs/apps/img/` for the hub
   pages); `lite-check.mjs` (headless Chrome run in JupyterLite); `requirements-ci.txt`
   (pinned).
3. Workflow changes for Gus to approve: `pages.yml` (section 4, step 2); new `notebooks.yml`.
4. `binder/requirements.txt`, `binder/runtime.txt`; a `notebooks-v1` tag for launch links.
5. Hub pages `docs/apps/aftershock-lab.md`, `docs/apps/school-day-noise.md` (section 5), with
   "At a glance" boxes and standards; All apps cards and pictures; nav (Gus approves
   `mkdocs.yml`); the standards crosswalk; the Teachers "Before class" allowlist gains the
   JupyterLite hosts.
6. Tests: notebook hygiene (no outputs, no `raspberryshake`, first-cell headings, pinned
   versions); doc links to `../lab/`, Colab and Binder.
7. Records: `developers/notebooks.md`, architecture tree, README, roadmap, a decision.

*Done when:* both pages are live under In development; notebook 1 opens from the page in
JupyterLite and runs; the Colab and Binder buttons open notebook 2; CI is green; the integration
checklist passes, including `lite-check.mjs`.

**Later options:**

- **Self-host Pyodide** if filters block jsDelivr or PyPI. Not the full 337 MB distribution:
  the core (6.8 MB) plus the about 25 packages notebook 1 loads (about 23 MB), and the `comm`
  wheel bundled so the kernel never asks PyPI (`disablePyPIFallback`). Then students' devices
  need only our site and USGS.
- **ObsPy in the browser**: test JupyterLite's xeus-python kernel with emscripten-forge's
  ObsPy 1.5.2. ObsPy's FDSN client would still need the browser's fetch, so the download code
  changes. If it works, notebook 2 would need no account either.
- The third notebook (magnitude with ObsPy); TauP after D17.
- When UHSN data arrive (Stage 4): notebook 2 reads a school's own Shake from DRI's server (the
  data spec), and its title finally fits.

## 12. Open questions

1. **Decided (Gus, 2026-12-10):** the notebooks go in `docs/notebooks/`.
2. **Decided (Gus, 2026-12-10): its own `notebooks.yml`.** The question was: check notebook 2 in its own workflow `notebooks.yml`, or inside
   `pages.yml`? Notebook 1's check stays in `pages.yml` either way: it is built into the site
   (JupyterLite), so if it breaks, the site should not deploy. Notebook 2 is only a download
   on the site; students run it in Colab or Binder. The choice, in plain terms:

   | | Inside `pages.yml` | Its own `notebooks.yml` (recommended) |
   | --- | --- | --- |
   | When notebook 2 is checked | Every push to `main`, even a typo fix on another page | Only when a notebook or its tools change, plus once a week |
   | If the check fails (say a new ObsPy release breaks it) | The whole site stops deploying until someone fixes it | The site still deploys; GitHub shows a red X and sends a notice |
   | Time added to every deploy | About a minute (installing ObsPy, then 13 s to run) | None |
   | The weekly live run (USGS and EarthScope) | Doesn't fit: the site would redeploy every week, and a slow EarthScope day would fail the deploy | Fits: the same file runs it |
   | Workflow files to approve and maintain | One | Two |

   The case for `pages.yml` is that a broken notebook 2 can't be missed, because the deploy
   stops. The case against is that an outside change (ObsPy, numpy, EarthScope) would hold up
   unrelated fixes to the site. Both cost nothing on a public repository, and the check can
   move from one file to the other later with a few lines. Unless Gus says otherwise, the D
   session builds `notebooks.yml`; Gus approves the file either way.
3. **Decided (Gus, 2026-12-10):** the titles stay. Notebook 2 is "Find the school day in the
   noise", with the subtitle "a practice week near Heber City".
4. Dale and Cleat: section 7.
5. **Decided (Gus, 2026-12-10): no separate critiques (R5, R6).** Instead, M1's independent review at the build session's merge includes a science check of these points. For critics: the science choices in 6.1 (one Mc after day 1; md and ml as one scale; the
   Poisson range; the b-value correction's citation); the 3× rule and the 2–8 Hz band in 6.2.

## Appendix A. Steps for Gus: try both notebooks in Colab

After M1 commits and pushes `planning/prototypes/notebooks/`:

1. In a browser **signed out** of Google, open
   `https://colab.research.google.com/github/gus-p-williams/utahshake/blob/main/planning/prototypes/notebooks/aftershock-lab.ipynb`.
   Note whether you can read the notebook before signing in.
2. Sign in (your own account; later, if a district can lend one, a student test account).
3. **Runtime → Run all.** If Colab warns that the notebook was not authored by Google, choose
   **Run anyway** (note the exact wording). Time it until the last cell finishes.
4. Check: Part 0 prints the Python, numpy and matplotlib versions (note them).
   - Part 1: "Got 2533 earthquakes, live from the USGS."
   - Part 4: b = 0.86 ± 0.03.
   - Part 5: p = 1.10.
   - Part 6: "Inside the 90% range on 23 of 30 days."
5. In the Settings cell set `USE_SAVED_COPY = True`, then **Runtime → Restart session and run
   all**. Part 1 should say "the saved copy, downloaded from raw.githubusercontent.com" (the
   site address does not exist yet), with the same numbers.
6. Open `…/planning/prototypes/notebooks/school-day-noise.ipynb` the same way and **Run all**.
   - Part 0: note how long the cell takes (Colab shows it under the cell) and whether Colab asks
     to restart the session after installing ObsPy.
   - Note the total time.
   - Check: Part 2 shows "Monday 2 am: level 4.1 nm/s" and "Monday 1 pm: level 63.0 nm/s".
   - Part 3: "Quiet level … 4.5 nm/s".
   - Part 5: Monday "7:00 18:00".
7. Try **File → Save a copy in Drive** and note where the copy goes.
8. Optional: repeat step 3 on a Chromebook, and on a school network if you can.

Send M1 the times, the version line, anything that differed and any warning text.

## Appendix B. Files in this study

| File | What |
| --- | --- |
| `planning/plan-notebooks.md` | This plan |
| `planning/notebooks-sources.md` | Source log: Colab, Binder, JupyterLite, ObsPy, Pages, the science, our measurements |
| `planning/prototypes/notebooks/aftershock-lab.ipynb` | Notebook 1 (no outputs stored) |
| `planning/prototypes/notebooks/school-day-noise.ipynb` | Notebook 2 (no outputs stored) |
| `planning/prototypes/notebooks/requirements.txt` | Pinned versions |
| `planning/prototypes/notebooks/data/` | Saved copies (4 files, about 306 KB) and their provenance (`README.md`) |

The spike scripts (JupyterLite probe, headless-Chrome runner, notebook builders) are in the
session scratchpad, not the repo. The D session rewrites the runner as
`tools/notebooks/lite-check.mjs`.

## Response to the critiques

*To be added after R5 (Claude) and R6 (Codex).*
