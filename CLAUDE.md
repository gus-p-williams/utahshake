# CLAUDE.md — context for AI assistants (and new contributors)

Read this first. It summarizes what this repo is, what has been decided, and where
things stand. Keep it current: update "Status" and "Next steps" at the end of every
work session.

## What this project is

Student-facing web apps and documentation for the **Utah High School Seismic Network
(UHSN)**, run by the Desert Research Institute (DRI). UHSN installs Raspberry Shake
seismometers in small, rural Utah high schools (Phase I: Juab, North Sanpete,
Wasatch Academy, Gunnison Valley, Millard). The apps let technically strong students
see, analyze and do research with seismic data from their own school and the region.

- Owner/lead: Gus Williams (DRI UHSN team).
- Project overview (canonical since D27): `planning/evaluation.md`, "Utah High School Seismic
  Network: Student Apps and Activities"; Word copy "planning/UHSN overview - student apps and
  activities.docx". The old living claude.ai doc was deleted on 2026-11-24 (Gus); its
  23 November text is in git history.
- Questions document for Dale and Cleat: `planning/activities.md`, "UHSN classroom activities
  by setup" (46 activities by setup, IDs E1–E14, S1–S18, R1–R8, P1–P6) + Word copy
  "planning/UHSN questions - classroom activities by setup.docx". Both Word copies are built
  with `tools/planning-docx/md_to_docx.py`; images in `planning/img/`.
- Outside review of these materials (Codex, input only): `planning/co-pi-review-2026-11-24.md`
- Independent science review of the apps' code and pages (Claude Cowork, 2026-12-04):
  `planning/science-review-2026-12-04.md`, with its check scripts and outputs in
  `tools/science-review/2026-12-04/` (3 errors, 12 misleading points, 20 nits; ideas for new
  apps at the end). Fixes: session D17-science-fixes.
- Ideas for new apps, activities and Python notebooks, for Dale and Cleat: `planning/ideas.md`
  (18 ideas I1–I18, four questions; source log `planning/ideas-sources.md`) + Word copy
  "planning/UHSN ideas - new apps and notebooks.docx"; Figure 1 from
  `tools/planning-docx/ideas-figures.py`.
- Notebook plan (P7): `planning/plan-notebooks.md`, with two prototype notebooks in
  `planning/prototypes/notebooks/` (Aftershock Lab, no ObsPy, runs in JupyterLite; "Find the
  school day in the noise", ObsPy) and the source log `planning/notebooks-sources.md`. Built
  by D19 (D47): the live notebooks are in `docs/notebooks/`; the prototypes go once Gus's
  Colab test passes.
- Plans for Cleat's two suggested modules (version 1, 2026-12-10; M1's reviews of 2026-12-11 in
  `planning/review-m1-wadati.md` and `planning/review-m1-focal.md`; v2 of each committed 2026-12-11
  with Gus's answers, D48):
  `planning/plan-wadati.md` (a Wadati diagram: origin time and Vp/Vs from P and S picks; source
  log `planning/wadati-sources.md`, checks in `tools/wadati-check/`, mockup
  `planning/img/wadati-mockup.svg`) and `planning/plan-focal.md` (beach balls and fault planes;
  `planning/focal-sources.md`, checks in `tools/focal-check/`, figures `planning/img/focal-*.png`).
- For DRI IT (via Cleat): `planning/brief-dri-it.md` and the data spec
  `planning/spec-uhsn-data.md` (Word copies "UHSN brief - DRI IT.docx" and "UHSN data spec -
  DRI server.docx"). Feasibility reviews: `planning/review-shake-viewer.md` and
  `planning/review-phone-recorder.md`, with their critiques (`critique-r1-claude.md`,
  `critique-r2-codex.md`) and source logs (D37).
- Staged build plan: `planning/roadmap.md`
- Decision log: `planning/decisions.md`
- `planning/` is deliberately outside `docs/`: kept in git, NOT on the website
  (it discusses things that may not happen). The repo is public, so it is still
  readable on github.com.

## Key constraints (do not violate)

1. **Raspberry Shake license.** Do not pull data from Raspberry Shake servers
   (data.raspberryshake.org FDSN, CAPS/SeedLink) into our apps or back end, do not
   build a "network-style" page of other Shakes, do not redistribute their real-time
   data. Our own UHSN Shakes, read directly (UDP datacast / SeedLink on the Shake),
   are ours. Link out to StationView/DataView for the wider network.
2. **Student data privacy (Utah R277-487, Student Data Protection Act).** No student
   accounts, names or other PII. Use class codes and anonymous labels. If that ever
   changes, a Utah Student Data Privacy Agreement with each district is required first.
3. **Browser-only for students.** Classroom apps must run in a browser (Chromebooks,
   managed laptops) with no install.
4. **Utah standards.** Each classroom app maps to Utah SEEd standards (PHYS.4.1,
   PHYS.2.1, ESS.2.2, ESS.2.3, ESS.2.6, ESS.4.1, GEOL.3.x) and CS standards
   (9/10.DA.3, 11/12.DA.1). Keep the crosswalk in the docs current.
5. **Attribution.** Every page that shows data cites its source network (e.g. UU,
   doi:10.7914/SN/UU — verify) and USGS ComCat for events. Pages keep only that short credit;
   every outside source behind a caption or claim (papers, agency pages, event lists, station
   metadata) goes in a source log in `planning/` (e.g. `planning/plots-sources.md`) with
   citation, link, access date and what it supports (Gus, D28). Event lists we compile are
   saved as data files with their provenance (e.g. `tools/figures/data/uttr-explosions.json`).
6. **Installed Shakes stay put (D26, working assumption).** No activity moves, re-levels,
   unplugs or re-orients a school's installed Shake: activities move the source or add a
   second sensor (roaming Shake, phones).

## Stack and layout (decided)

- Static browser app, plain ES modules, **no build step for the app itself**.
  Third-party libraries (seisplotjs, Leaflet) are vendored as single ESM bundles in
  `docs/app/vendor/`, regenerated by `tools/vendor/` scripts (esbuild).
- Docs: **MkDocs Material**. The app lives inside the docs tree at `docs/app/`,
  so one GitHub Pages site serves both (`/` docs, `/app/` apps).
- Hosting: GitHub Pages via GitHub Actions (`.github/workflows/pages.yml`).
- Data (until UHSN Shakes stream): EarthScope FDSN web services for University of
  Utah (UU) stations near each school, USGS FDSN event service for quakes. All access
  goes through a `DataSource` interface so the UHSN server can be swapped in later.
- Pure logic (distance, location, filters) in small modules with `node --test` tests.
- Teacher materials: one **activity card per activity**, not per app (D19). Activities and
  apps are many-to-many: a card may use several apps, or none (campus experiments, phones),
  and **an app can be used by several cards** (e.g. Quake Waves in the Quake Locator card and
  in its own card; Quake Explorer in one card per investigation). Every app has at least one
  card; each app hub lists all cards that use it; each card lists the apps it uses.
- Later: Python notebooks (ObsPy) for local/research analysis; a scheduled job for
  precomputed products (e.g. hourly noise for the seismic carpet).

Tree (see docs/developers/architecture.md for docs/app/ in detail):

```
CLAUDE.md               this file
README.md
mkdocs.yml
requirements-docs.txt
.github/workflows/      pages.yml (build docs + app, deploy)
docs/
  index.md              landing page = site map (cards per section), banner (D42)
  img/graphics/         site pictures (All apps thumbnails, home banner), from
                        tools/figures/site-graphics.mjs, included with snippets (D42)
  app/                  the static apps (index.html, js/, css/, vendor/, data/samples/)
  notebooks/            the Python notebooks (no outputs), data/ (saved copies), requirements.txt
                        (pins); served for download, Colab opens them from GitHub (D47)
  lab/                  a placeholder; the deploy builds JupyterLite here (tools/notebooks/)
  apps/                 index.md (the one app list) + one hub page per app (D17)
  theory/               "The Science": index.md, primer pages, stations.md (data/credits)
  teachers/             index.md (#before-class, Utah standards at a glance), activity cards
                        (one per activity; many-to-many with apps, D19), standards crosswalk
  developers/           index.md, architecture, data sources, adding-an-app, adding-a-card,
                        per-app notes
planning/               overview (evaluation.md), activities (questions doc), Word copies,
                        roadmap, decisions, quake-explorer plan, source logs (*-sources.md),
                        reviews (not on site)
package.json            npm test (node --test), npm run serve
tests/                  node --test for js logic + real-data sample checks
tools/                  vendor/ (esbuild bundles), samples/, figures/ (guide images, site graphics),
                        quake-explorer/ (science checks, answer key, samples),
                        planning-docx/ (Word copies), notebooks/ (run checks, figures,
                        JupyterLite build and browser check, CI pins), serve.mjs
binder/                 Binder's requirements.txt and runtime.txt (notebook 2)
```

## Setting up on a new machine (check this first)

Git does not carry installed packages (`node_modules/` is ignored), so after cloning:

| What | Needed for | Setup, once per machine |
| --- | --- | --- |
| Node 22+ | `npm test`, `node tools/serve.mjs`, `node tools/figures/trace-figures.mjs` | nothing to install: these use no packages |
| MkDocs Material | `mkdocs serve` / `mkdocs build --strict` | `pip install -r requirements-docs.txt` (conda env) |
| puppeteer-core | `tools/figures/screenshots.mjs` (guide screenshots), `tools/site-check.mjs` (site check at 3 widths) | `cd tools/figures && npm install`, plus Google Chrome installed (or set `CHROME=` to its path) |
| esbuild, seisplotjs, Leaflet | only when changing vendored library versions | `cd tools/vendor && npm install` |
| Python 3.12 env `uhsn-notebooks` | running and checking the notebooks (`tools/notebooks/check.py`, `build_lite.py`, `figures.py`) | `conda create -n uhsn-notebooks python=3.12`, then `pip install -r docs/notebooks/requirements.txt -r tools/notebooks/requirements-ci.txt -c tools/notebooks/constraints-ci.txt` (see developers/notebooks.md) |

If `tools/figures/node_modules/` is missing and screenshots need regenerating, run the
`npm install` above first; it downloads no browser and touches nothing outside that folder.

## Environment notes

- Gus's machine: Windows 11, Anaconda installed. MkDocs via `pip install -r
  requirements-docs.txt` in a conda env; preview with `mkdocs serve`.
- Claude's cloud workspace AND the Linux VM on Gus's machine (device_bash) cannot reach
  EarthScope/USGS (claude.ai network allowlist); both reach PyPI and npm. Fix: add
  service.earthscope.org and earthquake.usgs.gov under claude.ai Settings > Capabilities,
  or test real data in a browser / on the deployed Pages site.
- Claude's file-commit tool refuses `mkdocs.yml` and `.github/workflows/*.yml`
  (protected types); Gus places or approves those files himself.
- Local repo path: G:\GIT_Repo\2026_11_Shake (Windows).
- GitHub: https://github.com/gus-p-williams/utahshake (public). Site:
  https://gus-p-williams.github.io/utahshake/ (Pages source = GitHub Actions).
- On Gus's machine (Claude Code in VS Code): Git for Windows at
  `C:\Program Files\Git\cmd\git.exe` (Git Credential Manager), GitHub CLI at
  `C:\Program Files\GitHub CLI\gh.exe`, signed in as gus-p-williams (scopes repo,
  workflow). gh is not set as git's credential helper; push with
  `git -c credential.helper= -c "credential.helper=!'C:/Program Files/GitHub CLI/gh.exe' auth git-credential" push`
  or let Git Credential Manager prompt. Python/conda via Anaconda.

## Parallel sessions and integration

Gus often runs several Claude sessions on this repo at once; one "master" session plans,
sequences the work and integrates it.

- Sessions in this folder stay on `main`, edit only their own files, and commit by path
  (`git commit -- <paths>`), never `git add -A`. Code work that runs alongside others gets
  its own worktree `G:\GIT_Repo\2026_11_Shake-<short name>` and branch (e.g. `-cards` on
  `teacher-cards`, `-plots` on `plots`). A session told not to commit hands its files to the master
  session.
- Decision numbers: the next free number when the entry lands on `main`; none are reserved.
- **Session IDs** (Gus, 2026-11-24): every session has an ID `<letter><number>-<name>`, and its
  prompt's first line is "You are session <ID>." Sessions start their reports with their ID.
  Letters: **M** master (plans, reviews, integrates), **P** planning documents (`planning/`
  only), **D** development on its own branch and worktree (site, apps, figures), **R** a
  read-only review. Numbers are never reused (next free on 2026-12-14: D21, P11, R5; the next
  decision is D50). Register (master keeps it current):

  | ID | Job | Where | Status |
  | --- | --- | --- | --- |
  | M1-master | Plans, writes prompts, reviews, integrates, commits | main | active |
  | P1-activities | Questions document for Dale and Cleat (`planning/activities.md` + Word) | main folder, `planning/` | done, committed (D28) |
  | P2-overview | Project overview (`planning/evaluation.md` + Word) | main folder, `planning/` | done, committed (D28) |
  | D1-cards | "At a glance" boxes, Teachers catalog, Quake Waves card, QE follow-ups | `-cards`, branch `teacher-cards` | merged 2026-11-24 (D29) |
  | D2-plots | Six missing plots, three figure fixes | `-plots`, branch `plots` | merged 2026-11-24 (D31) |
  | D3-rename | Wave Race → Quake Locator (names only; addresses unchanged), incl. both documents | `-rename`, branch `rename` | merged 2026-11-24 (D30) |
  | D4-spelling | US spelling across the site | `-spelling`, branch `us-spelling` | merged 2026-11-24 (D32) |
  | D5-band-hint | Quake Explorer B: show on the spectrogram that dragging chooses a band | `-band`, branch `band-hint` | merged 2026-11-24 |
  | D6-clear-s | Point students to quakes with a clear S − P (Quake Explorer and Quake Locator) | `-band`, branch `clear-s` | merged 2026-11-24 (D33) |
  | D7-wiggle-app | Build a Wiggle becomes a full app (guide, Apps menu); All apps lists every app with a guide | `-wiggle`, branch `wiggle-app` | merged 2026-11-25 (D34) |
  | D8-waves-hint | Quake Waves: an on-map hint that clicking moves the quake (standalone and embedded) | `-band`, branch `waves-hint` | merged 2026-11-25 (D35) |
  | D9-small-fixes | Quake Waves keyboard control; Quake Explorer B's low-edge label; overview Figure 3 | `-fixes`, branch `small-fixes` | merged 2026-11-25 |
  | P3-viewer-review | Feasibility and effort review: a school-Shake viewer (`planning/review-shake-viewer.md`); delayed data and automated school-to-DRI upload; a brief for Cleat to take to DRI IT (`planning/brief-dri-it.md`); the data spec for DRI's server (`planning/spec-uhsn-data.md`) | main folder, `planning/` | done, committed (D37) |
  | P4-phone-review | Feasibility and effort review: a phone vibration recorder (`planning/review-phone-recorder.md`) | main folder, `planning/` | done, committed (D37) |
  | R1-app-critique | Independent critique of P3 (review, brief, spec) and P4, in Claude (`planning/critique-r1-claude.md`) | read-only except its file | done, committed |
  | R2-app-critique | The same critique, independently, in Codex (`planning/critique-r2-codex.md`) | read-only except its file | done, committed |
  | D10-phone-bench | An "In development: please test" category (All apps, Apps menu, Prototype badge, tests); the phone bench recorder for trial T1; rounding explained in its guide; a "How small a shake can it see?" section on Reading a seismogram (phone vs Shake vs broadband: step size, self-noise, frequency range) | `-bench`, branch `phone-bench` | merged 2026-11-25 (D36) |
  | D11-viewer-proto | A file-first School Shake viewer prototype under "In development" (day files, UU stand-in days, spec-layout test files; helicorder, spectrogram, noise, annotations) | `-viewer`, branch `viewer-proto` | merged 2026-11-25 (D39) |
  | D12-phyphox | Teacher page on phyphox for clubs, research and old classroom phones (why it is better, how to install, why not the default; an Open-in-phyphox link if it works) | `-phyphox`, branch `phyphox` | merged 2026-11-25 (D38); page mothballed (D40) |
  | P5-magnitude-review | Feasibility review for magnitude (Cleat's request): what students learn, Utah's magnitude methods, a check on real data, where it belongs (Quake Locator, Quake Explorer, or its own app) (`planning/review-magnitude.md`) | main folder, `planning/` | v2 done, committed; critiques R3 (Claude, `critique-r3-claude.md`) and R4 (Codex, `critique-r4-codex.md`) committed |
  | D13-magnitude | (The P5 session, new job; D41) Phase 1: Wood-Anderson module and science page "How big was it?"; phase 2: investigation E as a prototype tab in Quake Explorer | `-magpage` on `magnitude-page`, then `-qemag` on `qe-magnitude`, then `-qemag` on `mag-followups` | phase 1 merged 2026-11-25; phase 2 merged 2026-11-30 (D43); follow-ups (10% swing rule, investigation C page error) merged 2026-11-30 |
  | D14-spec-sync | Bring the demo-tree generator and comments in line with data spec 1.1; a conformance checker for DRI's server (`tools/uhsn-test/check-tree.mjs`) | `-specsync`, branch `spec-sync` | merged 2026-11-25 |
  | D15-web-design | A little visual interest without losing the minimal design: options first (app-card thumbnails, a home graphic, index icons), then build what Gus picks | `-design`, branch `web-design` | merged 2026-11-25 (D42) |
  | D16-viewer-fixes | School Shake Viewer: Gus's four usability problems (the pale red selection, the band filter not shown on the spectrogram, what notes are, the two zoom-length controls) | `-viewerfix`, branch `viewer-fixes` | merged 2026-11-30 (D44), then `viewer-axis`: the log/linear axis toggle, merged 2026-11-30 |
  | D17-science-fixes | Fix the science review's findings (`planning/science-review-2026-12-04.md`): the three errors first (distant-quake table L1/L2, SUU's faulty vertical S1), then the misleading points, reference tests and nits; the S − P constant (L6) goes to Gus | `-science`, branch `science-fixes` | phases 1 and 2 merged 2026-12-10 (D45); worktree and branch removed |
  | P6-ideas | A document for Dale and Cleat: ideas for new apps, activities and Python notebooks (`planning/ideas.md` + Word copy) | main folder, `planning/` | done, committed 2026-12-10; for Gus to send |
  | D18-apps-layout | Phase 0: four prototype layouts for the All apps page (shorter, see every app at once); Gus chose D. Phase 1: D became the All apps page (one row per app with More; In development last) | `-appslayout`, branch `apps-layout` | merged 2026-12-10 (D46); worktree and branch removed |
  | P7-notebooks | Plan for a working notebook activity (a page showing a notebook that opens to run: Colab, JupyterLite, Binder), with two prototype notebooks, one without ObsPy and one with (`planning/plan-notebooks.md`) | main folder, `planning/` | done, committed 2026-12-10; Gus approved, no critiques (a science check at D19's merge) |
  | D19-notebooks | Build P7's plan: both notebooks in `docs/notebooks/`, JupyterLite at `/lab/`, two hub pages under Apps › In development, notebook checks (`pages.yml`, new `notebooks.yml`), Binder files | `-notebooks`, branch `notebooks` | merged 2026-12-10 (D47), tag `notebooks-v1`; worktree and branch removed |
  | P8-wadati | Plan (Cleat's suggestion): a Wadati diagram for origin time and Vp/Vs from P and S picks; where it lives, a real-data check (`planning/plan-wadati.md`) | main folder, `planning/` | v1 2026-12-10; M1's review 2026-12-11 (`planning/review-m1-wadati.md`); v2 committed 2026-12-11 (response table), then Gus's answers to G1–G6 (D48); waits for Cleat's answers |
  | P9-focal | Plan (Cleat's suggestion): beach balls and fault planes: first motions, focal mechanisms, visualizing faults; a real-data check (`planning/plan-focal.md`) | main folder, `planning/` | v1 committed 2026-12-10; M1's review 2026-12-11 (`planning/review-m1-focal.md`); the session has ended; P10 wrote v2 |
  | P10-focal-v2 | Version 2 of P9's focal-mechanism plan from M1's review (`planning/review-m1-focal.md`), with a response table | main folder, `planning/`, `tools/focal-check/` | done, committed 2026-12-11 (response table, Gus's answers, D48); waits for Cleat's answers |
  | D20-wadati | Build the Wadati plan (`planning/plan-wadati.md`): phase 1, clock time in Quake Locator (the record starts on a whole 5 s; the sample re-downloaded with a lead); phase 2, a prototype step 4 "When did it happen?" behind `?wadati=1` | `-wadati`, branch `wadati` | phases 1 and 2 committed on the branch 2026-12-14 (D49); not yet merged |

  Review process for planning studies (Gus, 2026-11-25): authors (P) write; two independent
  critics (R, one in Claude and one in Codex) review without seeing each other's critique;
  the authors refine and add a "Response to the critiques" table (each point accepted,
  changed or declined, with the reason); M1 flags any disagreement between the critics for
  Gus and commits the set.

  Retired before IDs: the figures sessions, the Quake Explorer session (merged, D22–D25).

**Whenever the master session takes in another session's work** (a commit, a merge or a
finished task), it also updates everything that points at that work, so nothing live is left
out of the menus:

1. Menus and lists: `mkdocs.yml` nav (Apps, The Science, Teachers, Developers);
   `apps/index.md` (every app or animation students can open); the home page cards;
   `theory/index.md`; the Teachers activities table.
2. Cross-links: the app hub's "At a glance" box; "Used in" lines on science pages; the
   activity cards that use each app (D19); "Utah standards at a glance" and the crosswalk.
3. Developer pages: the `architecture.md` code tree, `developers/<app>.md`, and
   `adding-an-app.md` if a convention changed.
4. Records: the README app list; this file (tree, status, next steps); roadmap checkboxes;
   decisions.
5. Checks: `npm test` (includes the app-to-docs link check and the app list),
   `mkdocs build --strict -d site` (fails if a page is missing from nav), then
   `node tools/site-check.mjs site` (every page and app at 1366/1093/390 px: no sideways
   scroll, images load, no script errors); push, then confirm the Pages deploy succeeded
   (`gh run list --limit 1`).

## Status

- 2026-11-23: Planning complete (evaluation doc). Repo context files created.
  Stage 0 skeleton (mkdocs.yml, Pages workflow, placeholder app) committed and
  pushed to gus-p-williams/utahshake; Pages enabled (Actions). site_url/repo_url set.
  Checked from Gus's machine (Claude Code): USGS event, EarthScope station and
  dataselect (UU) all return 200 with `Access-Control-Allow-Origin: *`, so browser
  fetches work and Claude Code here can test with real data (no allowlist needed).
- MkDocs Material reaches end of life 2027-05-05; plan a Zensical migration test
  before then (see decisions D4).

- 2026-11-23 (later): Planning files moved to top-level `planning/` (off the site,
  decision D13). Word copy of the evaluation fixed (real equations) with
  `tools/planning-docx/`; ready to send to Dale Anderson and Cleat.
- 2026-11-23: **Stage 1 (Wave Race + Locator) built** and checked. App at
  `docs/app/wave-race/`; logic in `docs/app/js/lib/` (geo, locate, fdsn, stations,
  signal); data sources in `docs/app/js/data/`; config (schools, stand-ins, defaults,
  presets, credits) in `docs/app/js/config.js`. Offline sample uu80162166 (M3.3 near
  Junction) in `docs/app/data/samples/`. `npm test` = 32 tests incl. real-data checks.
  Docs: student guide, 3 theory pages, teacher card with answer key, standards
  crosswalk, developer architecture + data sources. Decisions D9–D13 logged.
  - Stand-ins: Juab=SUU, North Sanpete=ELU, Wasatch Academy=TMU, Gunnison Valley=SGU,
    Millard=WCU (nearest active UU velocity sensors, except Wasatch Academy: ELU is nearer
    but serves North Sanpete, so TMU, a three-component broadband 35 km away, stands in).
    SUU was dead (flat) in 2020; its up-down sensor is faulty from 2025 on (D45).
  - Default speeds 5.8/3.3 km/s (7.66 km per s of S−P), calibrated on UUSS analyst
    picks (D9); the textbook 6.0/3.5 runs ~10% long.
  - Verified in headless Chrome (puppeteer-core + system Chrome with a separate
    profile, scripts kept outside the repo): offline sample 6.0 km error from 3
    stations; live Enterprise M3.4 3.2 km from 7 stations; phone width OK.
  - Local preview: `node tools/serve.mjs` (apps) or `mkdocs serve` (full site).
- 2026-11-24: Stage 1 additions from Gus's review (decisions D14–D16):
  - Student guide figures in `docs/apps/img/`: whole record → zoom P → zoom S (SVG,
    `tools/figures/trace-figures.mjs`) and app screenshots incl. the speed settings
    (`tools/figures/screenshots.mjs`, needs `npm install` in tools/figures).
  - Wave Race "Place my own epicenter" (draggable green pin, live RMS) alongside
    "Find the best epicenter"; reveal reports both.
  - Watch the Waves animation (`docs/app/wave-animation/`, `lib/wave-sim.js`), embedded on
    the Locating a quake page; listed on the apps page; teacher card and standards updated.
  - `npm test` = 36 tests. mkdocs is in the base Anaconda env
    (`C:\Users\williagp\anaconda3\Scripts\mkdocs.exe`).
- 2026-11-24 (later): **Site navigation restructured, Phase 1 (docs side)** (D17, D18).
  No top tabs; one sidebar with Home / Apps / The Science / Teachers / Developers, each
  opening on its own `index.md`; breadcrumbs, prev/next footer. `apps/wave-race.md` is the
  Wave Race hub (Open button + "At a glance" box + guide). New: `apps/index.md`,
  `theory/index.md`, `theory/stations.md` (student data/credits page), `teachers/index.md`
  (`#before-class`: network allowlist, offline sample, `?event=` links, privacy),
  `developers/index.md`, `developers/wave-race.md` (moved out of architecture.md),
  `developers/adding-an-app.md` (checklist + hub template). The animation is now called
  **Quake Waves** in the docs. No page URLs moved. `tests/doc-links.test.js` checks links
  from the apps' HTML/JS and raw HTML in pages into the docs; `npm test` = 41 tests.
  Checked at 1366 / 1093 / 390 px in headless Chrome. Below 1220 px Material hides the
  sidebar (drawer); breadcrumbs, prev/next and the home site map cover that.
- 2026-11-24 (later): **Science figures placed** (plan + status:
  https://claude.ai/artifact/Q314GDdZvGNXHTznCLaWKQ; how-to in `planning/science-figures.md`;
  D16 extended). 10 figures and one animation on the pages:
  - Seismic waves: P/S rock-motion animation (`app/wave-motion/`, `lib/wave-motion.js`,
    iframe) and the anatomy of a seismogram (MTPU).
  - S − P: record section of all 10 sample stations, the TCRU worked example, the hidden
    triangle.
  - Locating: 1-2-3 circles, residuals, misfit map, station geometry (simulated).
  - Our stations: schools and stand-in stations map. Wave Race guide: step 1 screenshot
    (figures renumbered 1–6). Students are told picking S is hard (analysts: P at 9, S at 3).
  - Scripts in `tools/figures/` (list in developers/architecture.md#figures-in-the-docs).
    `npm test` = 44. The figures work is done, so Navigation Phase 2 can start; its top-bar
    work should include `app/wave-motion/`.
  - A separate session is building the "Reading a seismogram" page (signals and noise; plan
    doc section); it owns W3, W4, W6 and moves sections out of `theory/waves.md`.
- 2026-11-24 (later): **"Reading a seismogram" page built** (D20; reviewed and committed with fixes: wind "about 4×, up to 10× in gusts", Hz defined at first use, hum clearest on broadband; figure follow-ups in planning/science-figures.md).
  `theory/seismograms.md`, in the nav between Seismic waves and S − P; 12 figures (2 diagrams,
  W2 moved here, 9 from real records: ocean hum, wind vs airport wind near Milford, a week at
  HEB, near/regional/distant quakes at TMU, blast hours and a blast vs a quake, clipping /
  dead channel / gaps, a quake hidden in ocean hum with its spectrogram, 4 mystery records).
  `waves.md` keeps the wave physics and points to it. Scripts `seismogram-figures.mjs`
  (helpers `fdsn-cache.mjs`, `spectra.mjs`, `svg-charts.mjs`) and `seismogram-diagrams.mjs`;
  downloads cached in `tools/figures/.cache/` (git-ignored, ~0.7 GB), noise levels kept in
  `tools/figures/data/`. `npm test` = 48. Open: UHSN Shake model/geophone/digitizer for the
  instrument section (diagram is a generic geophone); no real spike example found.
- 2026-11-24 (evening): **Navigation Phase 2 done** (D21). `app/wave-animation/` →
  `app/quake-waves/` (a redirect stub keeps old links and `?embed=1` working); hub
  `apps/quake-waves.md` in the Apps menu. The HTML launcher `app/index.html` forwards to
  the All apps page (`apps/index.md`), which also lists the animations (Quake Waves, the
  P/S motion cartoon `app/wave-motion/`, no hub). One static top bar on every app
  ("UHSN · All apps", "Guide ↗", "About the data ↗"); shared helpers in
  `docs/app/js/ui/page.js`. New guards: `tests/app-list.test.js` (every app folder listed),
  `validation.nav.omitted_files` in mkdocs.yml (every page in the menu),
  `tools/site-check.mjs`. Math no longer makes phone pages scroll sideways
  (`docs/stylesheets/extra.css`). `npm test` = 51. This was the last work of the first
  master session; a new master session takes over (see "Parallel sessions").
- 2026-11-24 (night): **Quake Explorer built (Stage 3) and merged into main** (D22–D25). App
  `app/quake-explorer/` (four tabs: A record section, B spectrogram + sound, C particle
  motion, D distant quakes; each Predict · Explore · Why? · Check), hub
  `apps/quake-explorer.md` (#a–#d), science pages `theory/travel-times.md`, `frequencies.md`
  (with the Build a Wiggle animation, `app/build-a-wiggle/`), `ground-motion.md`, four
  activity cards under Teachers › Activity cards, standards rows (PHYS.2.1 added), developer
  notes. Six offline samples (2.4 MB, `explorer` list) and an iasp91 table. Merge review
  (master session 2): main merged into the branch, `npm test` = 153, strict build, site
  check of 32 pages at 3 widths; an independent read found no constraint problems and the
  answer keys reproduce. Fixed at the merge: "13 Utah quakes" in card C; Our stations and
  data covers Quake Explorer's samples, computer picks and the iasp91 credit (also README,
  data-sources); Wave Race is "Before this" on the QE cards (D19); SGU's 2020 record labelled
  in card A; hub science line, developer pages, Build a Wiggle in the Teachers table and
  architecture tree; roadmap order (Stage 3 before 2) and a plots section.
- 2026-11-24 (night, master session 2): planning. `planning/evaluation.md` is the canonical
  overview and is being rewritten; `planning/activities.md` is the questions document for
  Dale and Cleat (D27). Installed Shakes are fixed stations (D26, constraint 6). Word copies
  come from `tools/planning-docx/md_to_docx.py`. An outside review by Codex
  (`planning/co-pi-review-2026-11-24.md`) is input to both documents. Reading a seismogram's
  standards row is now PHYS.4.1 · ESS.2.2 · CS 9/10.DA.3 (Gus). The activities plan had two
  fact-check reviews (SB 69 and R277-495 wording, phone timing ±11 ms, Shake power and
  specs); its session applies them with Gus's notes.
- 2026-11-24 (night): **Teacher cards merged** (D29, session D1-cards). Every card opens with
  the seven-line "At a glance" box; the Teachers page lists cards in a catalog by setup (only
  "Browser only" so far); new card "One quake, two waves" (Quake Waves demo); the Wave Race
  card's picks match the offline key, TMU's error is explained by faster deep rock, and a
  group competition was added (Gus). `tests/teacher-cards.test.js` enforces D19 and the box;
  `tests/qe-notes-credits.test.js` covers Quake Explorer's SGU note and the iasp91 credit.
  New developer page `adding-a-card.md`. `npm test` = 166; site check 34 pages at 3 widths.
  The two documents for Dale and Cleat are committed (D28), with a cover note; they go out
  after the Wave Race → Quake Locator rename (D3-rename).
- 2026-11-24 (night): **Wave Race renamed Quake Locator** (D30, session D3-rename): names
  only, so every address, folder, code name and storage key still says wave-race; renamed
  headings keep their old anchors; the CSV download is `quake-locator-<id>.csv`.
  `tests/old-app-name.test.js` keeps the old name off the site (one developer note allowed).
  Both documents and their Word copies use the new name; the overview's diagram is now made
  by `tools/planning-docx/overview-images.mjs`. `npm test` = 168. History (decisions, the
  Quake Explorer plan, older status entries here) keeps the old name.
- 2026-11-24 (night): **Quake Explorer B shows that the band is dragged** (session
  D5-band-hint, merged): on-plot hint, edge grips, touch support, step text leads with the
  action; fixed an error on Esc or double-click (all notes); D's spectrogram is look-only.
  `npm test` = 177. Left for later: for distant quakes B's bottom edge reads 0.039 Hz while
  the panel says 0.020 Hz (the filter used).
- 2026-11-24 (night): **"Beyond one seismogram" merged** (D31, session D2-plots): a new
  science page after Reading a seismogram with seven real-data figures: a helicorder (SUU,
  Oct 26, 2026), a seismic carpet (HEB, three months; the Nov 1 clock change shows), a PPSD
  (TMU against Peterson's curves) and two comparisons, H/V (FOR4 on deep fill against CTU on
  rock), a stack of 144 rocket-motor explosions from the Utah Test and Training Range (most
  likely; ComCat labels them "quarry blast") and their cross-correlation. Library modules
  `psd`, `response`, `noise-models`, `helicorder`, `carpet`, `stack`, `hv` with tests; scripts
  `plots-*.mjs`; event list `tools/figures/data/uttr-explosions.json`; sources in
  `planning/plots-sources.md`. Also the three figure fixes on Reading a seismogram. Standards
  row PHYS.4.1 · ESS.2.2 · ESS.4.1 · CS 9/10.DA.3 · CS 11/12.DA.1 (Gus). `npm test` = 218;
  site check 35 pages. The plots worktree's figure cache is 3.4 GB (git-ignored).
- 2026-11-24 (night): **US spelling across the site** (D32, session D4-spelling): pages, alt
  text, captions, app text and seven redrawn figures; four Quake Explorer screenshots;
  "goes around" (M1). Code names and comments may stay British.
- 2026-11-24 (night): **Clear-S hints in both apps** (D33, session D6-clear-s): notes on
  every ready-made quake, Kanosh M3.3 added to Quake Locator (live only), "For a clear S…,
  try Junction" with Load it in Quake Explorer A and C; `lib/clear-s.js`,
  `tools/quake-explorer/clear-s*.mjs`, `tests/clear-s.test.js`. Merged with the spelling pass
  (M1 retook the A and C screenshots from the merged code). `npm test` = 230.
- 2026-11-24: **The two documents went to Dale and Cleat** (Gus), with the cover note: the
  overview and the questions document (D28), after the rename; every site link checked live.
- 2026-11-25: **Build a Wiggle is a full app** (D34, session D7-wiggle-app): guide
  `apps/build-a-wiggle.md` with two screenshots (`tools/figures/build-a-wiggle-screens.mjs`),
  Apps-menu entry, top bar Guide link; All apps lists every app with a guide, each card
  saying real data or made-up waves; only the P/S motion cartoon stays under Animations;
  standards PHYS.4.1 · PHYS.2.1 (crosswalk section `#build-a-wiggle`); a label-overlap fix
  in the app. **Quake Waves shows how to use it on the map** (D35, session D8-waves-hint):
  "Click the map to move the quake" and "↔ Drag to step through time" labels, bold until
  first use; logic in `js/quake-waves/map-hint.js`, tests in `tests/quake-waves-hint.test.js`;
  scale bar moved. `npm test` = 238; site check 36 pages at 3 widths.
- 2026-11-25: **Small fixes merged** (session D9-small-fixes): Quake Waves by keyboard (Tab
  to the map, arrow keys move the quake, Shift for bigger steps, screen-reader status;
  `js/quake-waves/map-keys.js`, `tests/quake-waves-keys.test.js`; closes D35's gap; also
  fixed a double animation loop on click); Quake Explorer B's distant-quake band now reads
  0.020 Hz on both the plot and the panel (`fMinReaching` and `bandOnPlot` in
  `lib/spectral.js`); the overview's Quake Waves picture retaken and its Word copy rebuilt.
  `npm test` = 256. Left as optional: D's spectrogram also starts at 0.039 Hz (no band edge
  is shown there, so nothing disagrees; the fix would mean retaking `qe-d-distant.png`).
- 2026-11-25: **"In development: please test" and Phone Bench** (D36, session D10-phone-bench):
  prototypes get a guide, an All apps card in that section, an Apps › In development menu
  group and a Prototype badge, but no activity card until Gus graduates them. Phone Bench
  (`app/phone-bench/`, `js/lib/bench.js`, `tools/phone-bench-check.mjs`) measures a phone's
  reading rate, jitter, rounding step, noise and flicker for trial T1; nothing leaves the
  device. Reading a seismogram gains "How small a shake can it see?" (phone vs Shake vs
  broadband) with a stepped-wave figure; sources in `planning/bench-sources.md`. Shared
  `downloadCsv` keeps its link for 60 s (Safari). `npm test` = 279; site check 39 pages.
- 2026-11-25: **App feasibility studies done** (D37, D38). Sessions P3 and P4 wrote
  feasibility reviews of a School Shake viewer and a phone vibration recorder; R1 (Claude)
  and R2 (Codex) critiqued them independently and agreed on the main points; the authors
  refined with response tables. Outputs: the reviews, the critiques, source logs, and for
  DRI IT a 2-page brief and a data spec (delayed data; a bridge per school reading SeedLink;
  DRI's server publishing per the spec). Gus's calls: the privacy rule for schools already
  sharing with Raspberry Shake; DRI decides license questions and computes the summaries;
  DRI and the schools handle district approvals (53G-7-228); the site is public and schools
  decide instructional use; phyphox for clubs and research. Overview fixed (R277-487 not
  being amended; rsudp not a forwarder) and its Word copy rebuilt.
- 2026-11-25: **phyphox teacher page merged** (session D12-phyphox; D38): "Phones with an
  app: phyphox" (`teachers/phyphox.md`): why it is the better instrument, why our browser
  pages are the default, old classroom phones, installing, CSV export, the rules; an "Open
  in phyphox" button (`phyphox://` link) with a ready-made experiment file, beside "Get
  phyphox". Linked from the Teachers page, the Phone Bench guide and "How small a shake can
  it see?". Prototype pages reworded to "not ready for classrooms yet" (D38). `npm test` =
  284; site check 40 pages. Not yet tried on a phone.
- 2026-11-25: **School Shake Viewer prototype merged** (D39, session D11-viewer-proto), under
  "In development": `app/shake-viewer/` (helicorder with zoom, spectrogram band filter, hourly
  noise, notes, quakes marked; CSV), reading a day file from the device, a UU stand-in day, or
  the spec's file layout through the first UHSNSource (`data/uhsn.js`); test folder
  `docs/app/data/uhsn-demo/v1/` (4.1 MB, HEB Nov 17, 2026, committed). Nothing loads on open;
  "Try the example" uses only the bundled day. `tools/serve.mjs` now answers byte ranges with
  CORS. `npm test` = 325; site check 43 pages.
- 2026-11-25: **phyphox page mothballed** (D40, Gus): our site did nothing with phyphox's data,
  so the page is off the site, kept in `planning/mothballed/` (page, experiment file, test,
  README with how it returns). It comes back with the first app that opens a phyphox
  recording, with plain steps and no "Open in phyphox" button. Links removed from the
  Teachers page, home page, Phone Bench guide and Reading a seismogram; menu entry removed.
- 2026-11-25: **Data spec 1.1 and a conformance checker** (P3, then session D14-spec-sync):
  the spec fixes the nine gaps the first reader found; the demo folder and the shared rules
  in `lib/mseed-index.js` follow it (status filling/closed; current/late/stopped measured
  against publicUntil; "data paused" when the index is over an hour old, shown by the viewer
  for `?uhsn=` servers). `node tools/uhsn-test/check-tree.mjs <folder or https://host/uhsn/v1/>`
  tests a folder or DRI's server against the spec (FAIL / warn / note, `--json`); the demo
  passes. `tools/serve.mjs` sends `.xml` as application/xml. `npm test` = 377.
- 2026-11-25: **"How big was it? Magnitude" merged** (D41, session D13-magnitude, phase 1): a
  science page after Frequencies, fading and sound, with seven real-data figures, a
  plot-and-fit task from a CSV ("Make it"), accuracy in words; `lib/magnitude.js` (simulated
  Wood-Anderson, magnification 2,800, damping 0.8, Richter's full 1958 table; a gate keeps
  stations whose quake swing is at least twice the pre-P noise) reproduces UUSS's stored
  amplitudes on the offline samples (median ratio 1.00 over 28 channels; UUSS's values saved
  as `uuss-magnitudes.json` beside each sample); `tools/quake-explorer/magnitude-check.mjs`.
  Standards PHYS.2.1 · ESS.4.1 · CS 9/10.DA.3 · CS 11/12.DA.1 (crosswalk `#magnitude`).
  Quake Explorer's SGU note now covers Dec 2023–May 2024. `npm test` = 390; site check 43.
- 2026-11-25: **Site graphics merged** (D42, session D15-web-design; Gus chose from four
  local builds): a small picture on every All apps card and on the home page's four main
  apps, and one banner under the home intro (Utah, the five schools, the Junction M3.3's P and
  S fronts and its seismogram at WCU, with the UU/USGS credit). Drawn by
  `tools/figures/site-graphics.mjs` from the apps' own code (D16) into `docs/img/graphics/`,
  inlined with `pymdownx.snippets` (new in mkdocs.yml) so they follow light and dark;
  `tests/site-graphics.test.js` requires a picture for every All apps card (adding-an-app.md
  step 3); sources in `planning/site-graphics-sources.md`. At the merge M1 changed the School
  Shake Viewer's "for adult testers" to "being tested" (D38). `npm test` = 395; site check 43.
- 2026-11-30: **Quake Explorer E merged as a prototype tab** (D43, session D13-magnitude,
  phase 2).
  - Part 1: the Kanosh pair at MMU (13.5 times measured, 12.9 predicted).
  - Part 2: each station's biggest swing on a simulated Wood-Anderson record, and Richter's
    curve dragged on a log-log chart.
  - The Check uses UUSS's ML and station values. Junction: the middle value of 19 stations is
    3.40, against ML 3.30.
  - Code: `quake-explorer/inv-e.js`, `magnitude-data.js` and `magnitude-views.js`;
    `getMagnitudes()` in both data sources; a new sample, `qe-kanosh-pair`.
  - Samples: the Junction and Magna samples gained horizontals, so offline A and C match live
    (Magna crust now 37 km; cards A and C updated).
  - Review: M1 and an independent code read; fixed a quake-switch race, stale screens and a
    mislabeled fallback.
  - The overview's Figure 2 was retaken and both planning Word copies rebuilt.
  - `npm test` = 409; site check 43.
- 2026-11-30: **Magnitude follow-ups merged** (session D13-magnitude).
  - The 10% swing rule (`MIN_REVERSAL` in `lib/magnitude.js`; Gus): a swing runs from one big
    turn of the pen to the next, and wiggles smaller than a tenth of the biggest don't end it.
    Held-out check: 5% and 10% tie and both beat the old rule, so 10% was not tuned to the
    samples.
  - The page, E's Why? and the guide call it our reading of UUSS's method. They say it matches
    within 10% on 96 of every 100 sideways sensors (M1 widened the claim from the 38 bundled
    channels).
  - Numbers that moved: the Kanosh north–south ratio 10.9 → 12.8; Figure 8 by a point; the
    TMU figure by hundredths. Junction's answer key is unchanged.
  - Investigation C no longer throws a canvas error when hidden right after opening
    (`hodogram.js` `plotRadius`, `motion-view.js`).
  - A note on `review-magnitude.md` that its numbers predate the rule. `npm test` = 411.
- 2026-11-30: **School Shake Viewer fixes merged** (D44, session D16-viewer-fixes; Gus's four
  points from testing the HEB example).
  - Legends list only the marks drawn, and pointing at a flag or span shows its note (the
    "pale red" band was the example's lunch note).
  - The spectrogram shows every frequency, with the trace's band as dashed edges
    (`bandStyle: 'edges'`; Quake Explorer B keeps `'dim'`).
  - Notes are readable lines, linked both ways with their marks.
  - "Minutes per line" and "Zoom length" (the yellow box).
  - Stretches with no data are labeled.
  - New: `lib/day-view.js` helpers, `shake-viewer/mark-tip.js` and `zoom-filter.js`; tests
    `shake-viewer-marks` and `shake-viewer-zoom-filter`.
  - M1's review (an independent code read) found and D16 fixed:
    - quake flags that couldn't be pointed at on the noise chart;
    - quakes doubled after a reload (fractional ms);
    - ids in notes files overwriting notes;
    - the noise chart's keyboard;
    - add-note mode surviving a new day;
    - the menu showing a note's own length;
    - three races.
  - `npm test` = 433; site check 43.
  - Later the same day: a "Frequency axis: linear | log" toggle under the viewer's spectrogram
    (linear by default; it uses the shared view's existing `setLogFreq`; the mapping is
    exported as `freqToFrac`/`fracToFreq`; `tests/spectrogram-axis.test.js`). `npm test` = 437.
- 2026-12-10: **Independent science review committed** (made 2026-12-04 in a Claude Cowork
  session; reviewed by M1).
  - The science is sound: the core routines match scipy and ObsPy.
  - Three errors, confirmed by M1:
    - the distant-quake table stores Pdiff (99–158°) as "P" and SKS (from 84°) as "S", so
      Quake Explorer D's chart crosses the core shadow and S − P distances beyond about 83°
      are wrong;
    - SUU's vertical (EHZ) reads a twentieth of its sideways sensors at 1–5 Hz (a healthy
      vertical: a third to two thirds), yet Frequencies and the "What notes" card present it as
      the ground's physics.
  - Fix prompt for D17-science-fixes written. Worktrees D16 `-viewerfix` and its branches
    were removed (Gus).
- 2026-12-10: **Science fixes, phase 1 merged** (D45, session D17-science-fixes).
  - Distant quakes: each wave has its own column in the iasp91 table (ObsPy TauP, checked by a
    fixture test). S − P stops at about 83°. D's chart shows the core shadow and PKP, names
    waves that went through the core, and asks for quakes 25–80° away.
  - SUU's vertical is treated as faulty. Frequencies Figure 4 and the "What notes" card use NLU;
    the Leamington pair opens at NLU; Reading a seismogram has a new Figure 11, "A faulty
    channel" (later figures 12–14).
  - Pages and cards: the outer core is liquid because waves cross it only as P; the crust from
    the Pn intercept (a late start; 37 km at Magna); far S − P (Pn first only beyond about
    200 km), which answers the old question for UUSS.
  - M1's review (an independent code read) found, and D17 fixed: the intercept called a "head
    start" on three pages; D's too-far text for deep quakes; chart labels running off far
    charts; three wording points.
  - Planning: question 9 of the questions document and its Word copy (SUU), the Quake Explorer
    plan's blast numbers, a figure number in `plots-sources.md`.
  - `npm test` = 441; site check 43.
- 2026-12-10: **Ideas document committed** (session P6-ideas; for Gus to send to Dale and Cleat).
  18 ideas (17 from the science review, one new: I7, Utah's faults), our first five (I1
  Warning Clock, I2 Aftershock Lab, I3 Shake Your School, I8 Template Hunter, I11 How Low Can
  We Hear?), four questions, notebooks matching P7's plan (two prototypes: Aftershock Lab and
  "Find the school day in the noise"). 15 pages; Gus kept Appendix A in full. Its notebook
  facts come from P7's v1.
- 2026-12-10: **Notebook plan v1 committed** (session P7-notebooks). Notebooks will live in
  `docs/notebooks/` (Gus); notebook 1 opens in JupyterLite on our site (no account), notebook 2
  in Colab or Binder; a hand-written hub page each under Apps › In development; CI runs both.
  Open for Gus: notebook 2's check in its own `notebooks.yml` (P7 and M1 recommend) or in
  `pages.yml`. Next: optional critiques (R5 Claude, R6 Codex), then a D session builds it.
- 2026-12-10: **All apps page relaid** (D46, session D18-apps-layout). Gus chose layout D from
  four prototypes: one row per app (picture, name, one line, Open and Guide, a closed More),
  then Animations, then In development last. Every app in view within 2.5 screens on a laptop
  (was 5.2), 3.0 on a phone (was 6.8). `adding-an-app.md` step 3 describes a row; tests check
  the pictures and the order. Comparison in `planning/apps-layout.md`. `npm test` = 442.
  Follow-up (Gus): School Pulse moved to a last section, "Coming next" (no buttons; every
  "coming soon" mention links there), and the P/S animation got an Apps menu entry.
  `npm test` = 444.
- 2026-12-10: **Science fixes, phase 2 merged** (D45, session D17-science-fixes).
  - The S − P constant stays 5.8/3.3 (Gus, option A): 132 analyst S − P records from 30
    quakes give typically 7.7; the S − P page and the Quake Locator card explain it, and a
    test ties their numbers to `tools/quake-explorer/data/sp-constant.json`.
  - Distant quakes: each wave's reach interpolated between depth rows; D draws SKS and labels
    "PKIKP: weak"; D says when the record ends before the surface waves (Gus).
  - SUU notes in Quake Explorer A–C and the School Shake Viewer for quakes from 2025 on (Gus);
    the helicorder's day/night numbers given plainly (this sensor 1.7×, healthy NLU about
    1.5×, SUU's sideways sensors 4–7×).
  - Magnitude: E corrects short-period records for the geophone (at most 2×); 10 held-out
    stations within 0.3: 97% → 94%; Junction's middle value still 3.40.
  - Signal wording and numbers (filter edges, octave averages, aliasing, Q), the Sand Point
    window note, and reference tests against scipy, TauP and analyst S − P. Quake Explorer C
    no longer scrolls sideways on phones (an old bug).
  - M1's independent code read found, and D17 fixed: an unsupported cause for the
    helicorder's day/night ratio; a clip test that called healthy 24-bit waves near 32,767
    counts clipped; the geophone model applied to any EH channel (now only known sensors);
    wording. `npm test` = 479; site check 43.
- 2026-12-10: **Python notebooks on the site** (D47, session D19-notebooks).
  - Aftershock Lab runs in the browser from `/lab/` (JupyterLite, built in `pages.yml` after
    its offline check) or in Colab; Find the school day in the noise runs in Colab or Binder.
    Hand-written hubs under Apps › In development, with figures from the notebooks
    (`tools/notebooks/figures.py`) and every page number tied to them (`expected.json`, 42
    facts).
  - `notebooks.yml` checks both after a change and live every Monday, without affecting
    deploys. CI pins every package (`tools/notebooks/constraints-ci.txt`, uv, Linux,
    Python 3.12). Notebook links open the tag `notebooks-v1` (a new tag per notebook change).
  - M1's review: an independent code read and a science check. D19 fixed before the merge:
    the wind claim (wind reaches 1–10 Hz; weekdays against weekends is the evidence), the
    forecast's misses (all above the range: early fits fall too fast), notebook 2's fallback,
    the RASPISHAKE guard, the school-filter hosts for Colab and Binder, and nits.
  - `npm test` = 492; site check 46 pages; lite-check 42 of 42 facts.
  - Merged by fast-forward after `notebooks.yml` passed on GitHub's Linux runners; tag
    `notebooks-v1` on 206bb9f; deploy, hub pages, `/lab/` and the tag's GitHub links checked
    live (Colab only answers a browser: Gus's test). Worktree, local and GitHub branches removed.
- 2026-12-10 (evening): **Plans for Cleat's two modules committed, not yet reviewed** (sessions
  P8-wadati and P9-focal): a Wadati diagram (`planning/plan-wadati.md`) and beach balls and
  fault planes (`planning/plan-focal.md`), with source logs, check scripts and figures.
  Committed as they stood when Gus left this machine, so they travel; M1 has not reviewed
  them (a quick scan only: no Raspberry Shake sources, no secrets). The check scripts' downloads
  are git-ignored, so a rerun on another machine fetches them again (`tools/focal-check/.cache/`
  about 45 MB; `tools/wadati-check/` uses Quake Explorer's node cache).
- 2026-12-11: **M1 reviewed both plans** (`planning/review-m1-wadati.md`,
  `planning/review-m1-focal.md`). An independent reader reran both check folders (every number
  reproduces) and checked the science, constraints and code; M1 confirmed the main points.
  - Wadati: sound; fix the bad-quake explanation (Fayette was one far S pick), Junction's
    fragility (the offline sample's leave-one-out range is −3.17 to +1.20 s), a fit limit of
    150 km rather than 200, prototype status (D36/D43), and three more places Quake Locator
    shows the origin time (the picker, the summary, the CSV).
  - Focal: sound numbers and recommendation; fix "Pn" (the 80–120 km jumps are deeper crustal
    layers), Magna (the aftershocks show a west dip but can't choose between the professionals'
    planes), Kenilworth (the fit doesn't favor a collapse; the setting does), the takeoff
    comparison, and the drawing check's wording.
  - P8's v2 committed the same day: every review point accepted (one nit changed); v1's numbers
    unchanged on rerun; the fit within 150 km with 150–200 km as "check"; phase 1 (clock time,
    nothing shows the answer before Reveal) can stand alone. P9 has ended, so P10-focal-v2 writes
    the focal v2 (prompt from M1).
  - Gus answered both plans' questions, all as recommended (D48): Wadati phase 1 (clock time),
    then a prototype step in Quake Locator, speeds stay 5.8/3.3; focal: Builder first, then F;
    no outside critiques; Kenilworth goes to UUSS before any page changes. P8 wrote the answers
    into its plan; P10 into the focal v2.
  - P10's focal v2 committed the same day: every review point accepted (the "no fault fits"
    rule now runs on the analysts' polarities: all one sign, at least 8); M1 reran the four
    changed scripts, every output and figure byte-identical, and v1's lines unchanged. New: a
    bootstrap over five Magna subsets (dip 22–50°, always west), Figure 4 redrawn, Torrey M4.0
    (2026; 22 up, a normal mechanism) as Kenilworth's mirror case, the shading checked against
    the tensor at every pixel (100%), F split into F1 and F2, and a list for the note to UUSS.
  - Gus ran both notebooks from the live hub pages with no errors: Aftershock Lab with Open in
    the browser (JupyterLite), Find the school day in the noise in Colab.
- 2026-12-14: **Wadati build, phases 1 and 2** (D49, session D20-wadati, branch `wadati`; Gus approved).
  - Phase 1: Quake Locator shows clock time. The record starts on a whole 5 s, 10–15 s before
    the origin (`lib/clock-window.js`); the axis counts seconds after the whole minute; downloads
    start `fetchPadSec` (10 s) earlier. The quake list shows the time to the minute; the exact
    origin time appears only at Reveal. CSV columns `P_s`, `S_s`. The Junction sample was
    re-downloaded from 20 s before the origin (overlap identical). Guide figures, screenshots and
    the card's answer key moved to the new axis; the card gains "When did the quake start?".
  - Phase 2: a prototype step 4, "When did it happen?", behind `?wadati=1` (`lib/wadati.js`,
    `wave-race/wadati-step.js`, `wadati-view.js`): drag your own line, then the best line;
    tap a dot to leave a station out; warnings under 5 stations (name SGU), 150–200 km "check",
    beyond 200 km "far", dots over 1 s off the line; leave-one-out range from 5 stations; CSV
    lines. Guide section `#wadati` with teacher notes and two warm-up tables
    (`tools/wadati-check/warmup-tables.mjs`); Locating a quake gains "When did it happen?"
    (Figure 5); S − P explains the speed ratio; All apps lists the step under In development.
  - Screenshots were retaken on Cleat's machine (B7 had planned Gus's).
  - `npm test` = 505; strict build; site check 46 pages at 3 widths; browser checks at 1366
    and 390 px.

## Next steps

1. **Sessions at work** (started by Gus from the master session's prompts, 2026-11-24). The
   master reviews each, commits by path or merges, and runs the integration checklist.
   a–b. *P1-activities and P2-overview* (D28): **sent to Dale and Cleat on 2026-11-24.**
      Their answers drive the roadmap's "Proposed, pending Dale and Cleat" list and the next
      activity cards; fixes to either document go back to `planning/` and its Word copy.
   c. Merged, no sessions at work: D1-cards (D29), D3-rename (D30), D5-band-hint, D2-plots
      (D31), D4-spelling (D32), D6-clear-s (D33), D7-wiggle-app (D34), D8-waves-hint (D35).
      Their worktrees and local branches were removed on 2026-11-25 (Gus), figure caches
      included; only `main` is left. D15's `-design` worktree and `web-design` branch were
      removed on 2026-11-30 (Gus), and D17's, D18's and D19's on 2026-12-10 (Gus). The empty
      folder `-qexp` was deleted on 2026-12-10. GitHub has only `main` and the tag
      `notebooks-v1` (the merged `quake-explorer` branch was deleted on 2026-11-25, Gus;
      `notebooks` on 2026-12-10).
   d. Planning set committed (D37): the two feasibility reviews, both critiques, the source
      logs, and for DRI IT the brief and the data spec. **Cleat can take the brief and spec to
      DRI IT.** After DRI picks the data path, a later session writes the polished "connect
      your school's Shake" guide (P3's draft steps are in the review, section 6).
   e. D11-viewer-proto merged (D39); testers can try the School Shake Viewer under
      "In development". P3: data spec version 1.1 (nine gaps D11 found); if Cleat hasn't
      handed the spec to DRI IT, he waits for 1.1. Later: an app that opens a phyphox
      recording (exported CSV), which also brings back the mothballed phyphox page (D40).
   f. Testers (Gus, Dale, Cleat): run Phone Bench on your own phones (iPhone and Android)
      and send Gus the results; this is trial T1 (T1a). Students may use it where a school
      agrees (D38); Wasatch Academy is the proposed first class trial (T1b).
   g. When the questions document is revised after Dale and Cleat reply, apply P4's
      corrections in `planning/review-phone-recorder.md` section 6.3 (rounding and permission
      facts in Appendices B1 and B6, the P3 ring size, old-phone requirements, the law in
      Appendix C including 53G-7-228, trials T1a/T1b in Appendix D), and add to question 9
      that SGU's vertical channel also read 2–3 units low from December 2023 to May 2024
      (P5); Quake Explorer's SGU note mentions only 2020.
   i. Magnitude (D41, D43): the science page and investigation E (a prototype tab) are live,
      with the 10% swing rule. Next: testers try E (Gus, Dale, Cleat), then a class trial; E
      graduates with an activity card, and D22, D23 and E11 change.
   k. School Shake Viewer usability (Gus, 2026-11-30, testing with HEB): merged (D44),
      with a log/linear frequency-axis toggle. Open: tapping marks on a real phone or tablet.
   l. Science review (2026-12-04, committed 2026-12-10): both phases merged (D45); the S − P
      constant stays 5.8/3.3 (Gus, option A; note under D9). Left open: UU's short-period
      sideways sensors read about 0.16 lower than broadband against UUSS (cause unknown);
      particle-motion directions use counts (at most 1.4°); B doesn't show each preset's own
      notes. E keeps the geophone correction (Gus). The review's
      17 ideas are in P6's ideas document for Dale and Cleat.
   m. Notebooks (D47): Gus ran both from the live hub pages on 2026-12-11 (Aftershock Lab in
      the browser, notebook 2 in Colab): both fine. Deleting `planning/prototypes/notebooks/`
      (and pointing `plan-notebooks.md` and `notebooks-sources.md` at `docs/notebooks/`) waits
      for Gus's OK. Not yet tried (optional): Aftershock Lab in Colab, notebook 2 in Binder.
      Then a Chromebook on a school network (jsDelivr reachable?) and a teacher trial before
      an activity card. Each change to a notebook, its data or `binder/` needs a new tag
      (`notebooks-v2`, …) and the links moved to it (`developers/notebooks.md#links`).
   n. Cleat's two modules: M1 reviewed both v1 plans on 2026-12-11 (`planning/review-m1-*.md`).
      The Wadati v2 is committed (P8, 2026-12-11; every point accepted), with Gus's answers to
      G1–G6 (D48). The focal v2 is committed (P10, 2026-12-11), with Gus's
      section 7 answers. **Cleat answered the Wadati plan's questions on 2026-12-14** (`plan-wadati.md`
      section 6: his five, plus build questions B1–B8; the step starts behind `?wadati=1`, the
      offline sample is re-downloaded with more lead time so the record's start doesn't give the
      origin away). **Phases 1 and 2 are built on branch `wadati` (D20-wadati, D49), not yet merged**;
      next, testers try the step (`?wadati=1`), then an activity card when it graduates. M1 drafts the note to UUSS from `plan-focal.md` section 7 (Kenilworth a
      mine collapse? the current velocity model? optional: Junction at TMU) for Gus or Cleat. No outside critiques (Gus). Then both
      plans go to Cleat with his questions open; a D session builds after that, when Gus says.
   j. Data spec 1.2, when next revised: say whether a filling day's sidecar is rewritten
      when no new data arrive (its coverage depends on publicUntil, which moves every run),
      and that the publish step switches a day to "closed" once publicUntil passes its end
      even with no new data (found by D14; the checker accepts either for now). Also the
      checker's JSON Schema files and fixtures (spec section 12) and product checks.
      Cleat can send DRI IT the brief and the spec (1.1); the spec's section 12 tells DRI
      how to run the checker.
   h. From P4 (section 6.4): **Gus owns Phone Bench and trial T1 for now** (may change for
      later tests); T2 and T3 get a DRI lead only if Dale and Cleat want phone activities.
      The P6 bounce timer (Chromebook microphone) **waits for Dale and Cleat's answer**
      (Gus, 2026-11-25). Still open: the proposed answer dates and defaults in P4's 5.7.
2. **Open questions for Gus / DRI:**
   a. Which Raspberry Shake model is at each school (they may differ)? The seismometer figure
      on Reading a seismogram is a generic geophone.
   b. Spelling: done (D32). US spelling in everything readers see; new writing follows it.
   c. DRI: choose a license (MIT or BSD) and add LICENSE; the public repo has none yet.
   d. `tools/figures/.cache/` holds about 715 MB (git-ignored). Gus keeps it for now.
3. **Trials:** Quake Locator, Quake Waves and each Quake Explorer investigation's 15-minute
   version with a teacher or students; someone listens to Quake Explorer's sound on a school
   device.
4. **From the Codex review, not yet assigned:** offline behavior of map tiles and picking by
   trackpad, touch and keyboard; a pilot feedback sheet; a short visual path through the long
   Reading a seismogram page. *Not doing* (Gus, 2026-11-24): labelling standards claims
   "assessed / contributes / extension"; the site is a prototype, not yet shown to teachers.
5. Phone legibility of figures: the 760 px figures shrink to about 358 px with small labels;
   consider bigger labels or a tap-to-enlarge link.
6. Stage 2: School Pulse / seismic carpet (scheduled job + heatmap; see roadmap).
7. Bump GitHub Actions to Node 24 majors (runs warn that checkout@v4, setup-python@v5,
   upload/deploy-pages target deprecated Node 20).
8. Move to DRI at some point (Gus raised it with Dale and Cleat in the cover note): the repo
   to a DRI GitHub organization (GitHub redirects old links) and the site to a DRI web server
   (update site_url/repo_url; the site is static, so any web server works). Optional: confirm
   SEEd wording against the current USBE PDF. (The question for UUSS about where Pn overtakes
   Pg is answered: beyond about 200 km, D45; plan figure S5 is no longer blocked.)
9. Delete the empty folder `G:\GIT_Repo\2026_11_Shake-appslayout` once nothing holds it open
   (D18's worktree was removed on 2026-12-10; Windows kept the folder). `-qexp` was deleted on
   2026-12-10.
