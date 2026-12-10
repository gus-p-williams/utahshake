# Sources for the notebook plan and the two prototype notebooks

The source log (constraint 5, D28) for session P7-notebooks, 2026-12-10. It covers the facts in
`planning/plan-notebooks.md` and the claims in the two prototype notebooks
(`planning/prototypes/notebooks/aftershock-lab.ipynb` and `school-day-noise.ipynb`).

All accessed 2026-12-10. Marks:

- **[read]**: a primary page read in this session (by a research subagent, with the quote checked
  into its notes in the session scratchpad);
- **[measured]**: our own test in this session (the spikes, plan section 9), with the method;
- **[ours]**: our arithmetic from data;
- **not read** / **not confirmed**: say why.

## 1. Google Colab

| Fact (plan or notebook) | Source | Quote or value |
| --- | --- | --- |
| In K-12 Google Workspace for Education, Colab is an Additional Service, off by default | **[read]** Google Workspace Updates, "Introducing Colab Pro and Colab Pro+ for Google Workspace", 2024-06-25, https://workspaceupdates.googleblog.com/2024/06/google-workspace-colab-pro-and-colab-pro-plus.html | "The access control for Colab is OFF by default"; "Admins are required to obtain parental consent for <18 users because Colab is included as an Additional Service." |
| The same, in Colab's FAQ | **[read]** Colab FAQ, https://research.google.com/colaboratory/faq.html | "Workspace for Education organizations are required to obtain parental consent for students' (under the age of 18)"; "Access to Colab for Workspace users is controlled by the Workspace on/off control" |
| Colab's AI features need age 18+ | **[read]** Colab FAQ (as above) | "Access to Colab's AI features requires your Google account's age to be 18+." |
| K-12 defaults for Additional Services | **[read]** Admin Help, "Service categories available to Google Workspace for Education Users", https://knowledge.workspace.google.com/admin/getting-started/editions/service-categories-available-to-google-workspace-for-education-users | "Additional Services launch default off in primary or secondary (K-12) institutions." |
| Consent for under-18s must be reconfirmed every year | **[read]** Workspace Updates, 2025-03-14, https://workspaceupdates.googleblog.com/2025/03/consent-reconfirmation-for-under-18-education-users-accessing-additional-services.html | "The requirement to review and re-confirm access to Additional Products is an annual requirement" |
| Colab is not on the list of services blocked for under-18s regardless of settings | **[read]** Admin Help, "Control access to Google services by age", https://knowledge.workspace.google.com/admin/getting-started/editions/control-access-to-google-services-by-age | The blocked list names AppSheet, Blogger, Google Ads, Analytics, Cloud Platform …, not Colab |
| Admin console path | **[read]** Admin Help, "Turn on or off additional Google services", https://knowledge.workspace.google.com/admin/users/advanced/turn-on-or-off-additional-google-services, and "Turn Google Colab on or off for users", https://knowledge.workspace.google.com/admin/users/access/turn-google-colab-on-or-off-for-users | Menu > Apps > Additional Google services > Google Colab > Service status; the row reads "Google Colab \| Write and execute Python, right in your browser. \| Terms" |
| Colab falls under the consumer Google Terms, not the Education agreement | **[read]** "Service categories …" (as above): "The Google Terms of Service and Privacy Policy govern most Additional Services"; Core Services are "provided for educational use under a school's applicable Google Workspace for Education Agreement". Colab's "Terms" link goes to https://policies.google.com/terms | Our reading: Colab is not covered by the Education agreement's data-processing terms (inference, stated as such in the plan) |
| Colab for higher education (2025) says nothing about K-12 | **[read]** blog.google, "New Google Colab features for higher education", 2025-07-18, https://blog.google/outreach-initiatives/education/colab-higher-education/ | Free Colab Pro for "faculty and students at U.S.-based higher education institutions" |
| No Colab news for K-12 since then | **[read]** Workspace Updates, label "Google Workspace for Education", posts Sept 2025 to 2026-10-01, https://workspaceupdates.googleblog.com/search/label/Google%20Workspace%20for%20Education | No Colab post found |
| US minimum age for a Google Account is 13 | **[read]** Google Account Help, "Age requirements on Google Accounts", https://support.google.com/accounts/answer/1350409 | "For all countries not listed below, 13 is the minimum age to manage your own Google Account." (the US is not listed) |
| Running Colab needs sign-in | **[read]** Machine Learning Education Help, "About Colaboratory", https://support.google.com/machinelearningeducation/answer/7656404 | "To access Colaboratory, you will need to be signed into a Google account." |
| Viewing a GitHub notebook in Colab while signed out | **not confirmed**: an anonymous fetch returns only the app shell with a "Sign in" link; the notebook loads by script. Gus checks (plan, Appendix A) | |
| Open-in-Colab URL and badge | **[read]** Colab's demo notebook "Using Google Colab with GitHub", https://github.com/googlecolab/colabtools/blob/main/notebooks/colab-github-demo.ipynb | `https://colab.research.google.com/github/<user>/<repo>/blob/<branch>/<path>`; you can "specify any valid branch for any valid repository"; badge `https://colab.research.google.com/assets/colab-badge.svg` |
| Colab's runtime today: Python 3.13.18, numpy 2.4.6, scipy 1.16.3, matplotlib 3.10.0, pandas 2.2.3; no ObsPy | **[read]** googlecolab/backend-info (pip-freeze.txt, os-info.txt; last commit 2026-12-08), https://github.com/googlecolab/backend-info | The README warns "these files do not necessarily reflect the current state of the production environment" |
| Free Colab: sessions up to 12 hours; idle timeout not published; VMs deleted | **[read]** Colab FAQ | "notebooks can run for at most 12 hours, depending on availability and your usage patterns"; "Virtual machines are deleted when idle for a while" |
| Keeping your changes: Save a copy in Drive | **[read]** colab-github-demo.ipynb (as above) | "Choose **File→Save a copy in Drive** or **File→Save a copy to GitHub**" |
| Colab's "Run anyway" warning for notebooks not written by Google | **not read** (known behavior; Gus confirms in the Colab test) | |

## 2. ObsPy

| Fact | Source | Quote or value |
| --- | --- | --- |
| ObsPy 1.5.2 is the latest, 2026-11-17; wheels for CPython 3.8 to 3.14 on Linux, macOS and Windows; no pure-Python or WebAssembly wheel | **[read]** PyPI JSON, https://pypi.org/pypi/obspy/json | 1.5.0 2026-03-13, 1.5.1 2026-08-28, 1.5.2 2026-11-17 |
| ObsPy 1.5.2's Linux wheels are prebuilt (`manylinux_2_28_x86_64`, about 14.9 MB each), so pip compiles nothing. Its required dependencies are numpy, scipy, matplotlib, lxml, setuptools, sqlalchemy, decorator and requests. The geographic libraries (cartopy, pyproj, geographiclib, pyshp) are optional extras, and neither notebook uses them. | **[read]** PyPI JSON for 1.5.2, https://pypi.org/pypi/obspy/1.5.2/json, fields `urls` and `info.requires_dist` | `'cartopy; extra == "imaging"'`, `'geographiclib; extra == "geo"'` (plan section 4, step 4: pip or conda on Binder) |
| ObsPy 1.4.2 added numpy 2 support; 1.5.0 fixed a numpy 2.4 deprecation | **[read]** ObsPy CHANGELOG, https://github.com/obspy/obspy/blob/master/CHANGELOG.txt | "add support for numpy v2.0" (1.4.2); "numpy 2.4.0 deprecation expiration" (1.5.0) |
| ObsPy 1.5.1 added the "EARTHSCOPE+USGS" client mapping and made it the default, because EarthScope stopped serving events | **[read]** CHANGELOG (as above) | IRIS-now-EarthScope "discontinued serving an event web service" |
| `Client("EARTHSCOPE")` points at https://service.earthscope.org | **[measured]** ObsPy 1.5.2 in our clean env: `Client("EARTHSCOPE").base_url` | `https://service.earthscope.org` |
| 1.5.2 is a security release | **[read]** CHANGELOG | "Critical security fix"; "excludes PICKLE file format from file format autodetection" |
| ObsPy cannot run in JupyterLite's Pyodide kernel | **[measured]** `await micropip.install("obspy")` in our JupyterLite 0.8.8 build | "Can't find a pure Python 3 wheel for 'obspy'." |
| No Pyodide build of ObsPy; a request open since 2019 | **[read]** pyodide-recipes issue #177, https://github.com/pyodide/pyodide-recipes/issues/177 | Maintainer, 2025-04-22: "We know nothing about `obspy`, so it is difficult for us to build and maintain the obspy ourselves." |
| emscripten-forge builds obspy 1.5.2 for JupyterLite's xeus-python kernel (not Pyodide) | **[read]** emscripten-forge recipes, `recipes/recipes_wasm/obspy` (commit 2026-11-18), https://github.com/emscripten-forge/recipes; JupyterLite docs "pre-install packages from either conda-forge or emscripten-forge", https://jupyterlite.readthedocs.io/en/stable/howto/xeus-python/preinstalled_packages.html | Not tested here (plan, section 11) |
| An ObsPy wasm bug (memmap in the mseed reader) was fixed for 1.5.1 | **[read]** ObsPy issue #3731, https://github.com/obspy/obspy/issues/3731 | "should be fixed by #3741 (and will be in 1.5.1)" |
| ObsPy PPSD tutorial (notebook 2, Part 7) | **[read]** https://docs.obspy.org/tutorial/code_snippets/probabilistic_power_spectral_density.html (HTTP 200) | |

## 3. mybinder.org

| Fact | Source | Quote or value |
| --- | --- | --- |
| Federation today: 2i2c, BIDS, GESIS | **[read]** "The BinderHub Federation", https://mybinder.readthedocs.io/en/latest/about/federation.html | Past members include gke, ovh, turing |
| Capacity was cut; disruptions expected | **[read]** Jupyter Discourse, 2025-01-15, https://discourse.jupyter.org/t/mybinder-org-reduced-capacity-stability/31750; 2i2c blog 2025-01-29, https://2i2c.org/blog/binder-singlenode/ | "Running with a single federation member also means users can expect increased disruptions." |
| An abuse incident took a node down (Oct 2025) | **[read]** 2i2c, 2025-10-14, https://2i2c.org/blog/binder-report/ | "briefly brought down the 2i2c node" |
| Repos must contain an environment file (from March 2026) | **[read]** Jupyter Discourse, 2026-03-16, https://discourse.jupyter.org/t/ann-mybinder-org-will-no-longer-build-repos-without-any-environment-information/38461 | "will no longer build repos which don't contain any recognized environment files" |
| Limits: 1–2 GB memory, 10 minutes idle, 6 hours, 100 users per repository at once | **[read]** "Usage guidelines", https://mybinder.readthedocs.io/en/latest/about/user-guidelines.html | "guaranteed *at least* 1GB of RAM, with a *maximum* of 2GB"; "more than 10 minutes of inactivity"; "up to six hours"; "The maximum number of simultaneous users for a given repo is 100" |
| No log-in; nothing is kept; IP logs 30 days; a public launch archive | **[read]** Usage guidelines (as above) | "we don't require any kind of log-in"; "We do not offer persistent storage of any sort" |
| Launch URL | **[read]** "Configure the user interface", https://mybinder.readthedocs.io/en/latest/howto/user_interface.html | `https://mybinder.org/v2/gh/<user>/<repo>/<ref>?urlpath=lab/tree/<path>` |
| Config files repo2docker reads; a `binder/` folder overrides the root | **[read]** repo2docker, "Configuration files", https://repo2docker.readthedocs.io/en/latest/configuration/index.html | "If one of the folders `binder/` or `.binder/` exists, only configuration files in that folder are considered" |
| Build and launch times | **not documented** ("will take some time") | Plan section 9 gives none; the D session times it |

## 4. JupyterLite and Pyodide

| Fact | Source | Quote or value |
| --- | --- | --- |
| jupyterlite-core 0.8.8 (2026-12-04), jupyterlite-pyodide-kernel 0.8.8 (2026-12-08) | **[read]** PyPI, https://pypi.org/project/jupyterlite-core/, https://pypi.org/project/jupyterlite-pyodide-kernel/ | Used in our spike |
| The kernel uses Pyodide 314.0.8 (Python 3.14.2) | **[read]** pyodide-kernel release v0.8.8, https://github.com/jupyterlite/pyodide-kernel/releases/tag/v0.8.8; **[measured]** `sys.version` in our build: 3.14.2 | "Update to pyodide 314.0.8" |
| Pyodide loads from cdn.jsdelivr.net by default | **[read]** JupyterLite docs, https://jupyterlite.readthedocs.io/en/stable/howto/configure/advanced/offline.html; **[measured]** our network log | "By default the Pyodide files are fetched from a CDN." |
| The kernel also fetched the `comm` package from pypi.org and files.pythonhosted.org at start | **[measured]** worker network log, notebook 1 in our build | `https://pypi.org/simple/comm/`, two files from files.pythonhosted.org |
| `disablePyPIFallback` stops that | **[read]** pyodide-kernel `kernel.ts` comment | "Do not try pypi.org if `piplite.install` fails against local URLs" |
| Self-hosting Pyodide: `--pyodide <tarball>` or `pyodideUrl`; full distribution 337.5 MB compressed, core 6.8 MB | **[read]** https://jupyterlite.readthedocs.io/en/stable/howto/pyodide/pyodide.html; release assets, https://github.com/pyodide/pyodide/releases/tag/314.0.8 | "The full Pyodide distribution can be pretty heavy (several hundred MB)" |
| Package versions in Pyodide 314.0.8: numpy 2.4.6, scipy 1.18.0, matplotlib 3.10.8, pandas 3.0.2 | **[read]** https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide-lock.json; **[measured]** imports in our build print the same | |
| `open_url` is synchronous and text-only | **[read]** https://pyodide.org/en/stable/usage/api/python-api/http.html | "Fetches a given URL synchronously. The download of binary files is not supported." |
| `open_url` works inside JupyterLite's kernel worker; `requests` works; plain `urllib.request` fails | **[measured]** probe notebook in our build | `open_url` USGS OK; `requests` 200; urllib: `RuntimeError('TLS not supported in this environment')` |
| `requests`/urllib3 work natively in Pyodide | **[read]** https://pyodide.org/en/stable/usage/wasm-constraints.html; https://urllib3.readthedocs.io/en/stable/reference/contrib/emscripten.html | "Requests also works out of the box." |
| USGS and EarthScope send CORS headers; the browser can fetch both | **[measured]** `curl -D` on the USGS event service: `Access-Control-Allow-Origin: *`; probe: EarthScope station text via `open_url`, dataselect miniSEED via `pyfetch` (5,120 bytes, status 200) | |
| Files beside the notebook are readable by the kernel (`open("data/x.csv")`) | **[read]** https://jupyterlite.readthedocs.io/en/stable/howto/content/python.html; **[measured]** probe and notebook 1 fallback with USGS blocked | "the contents of the user's _File Browser_ and some kernels, including the Pyodide kernel, are automatically synchronized" |
| On GitHub Pages this uses the Service Worker (Pages can't send COOP/COEP headers) | **[read]** GitHub community discussion #13309, https://github.com/orgs/community/discussions/13309 (open since 2022); ServiceWorker docs, https://jupyterlite.readthedocs.io/en/stable/howto/configure/advanced/service-worker.html | Service Worker needs https or localhost; "Private Browsing in Firefox is known to not work" |
| Edits are stored in the browser (IndexedDB), per site and browser; a local copy wins over a newer server copy; clearing browser data loses them | **[read]** https://jupyterlite.readthedocs.io/en/stable/quickstart/using.html; https://jupyterlite.readthedocs.io/en/stable/howto/content/files.html; Troubleshooting page | "None of your data leaves your browser unless…"; "A user's locally-modified copy will take precedence over any server contents, even if the server contents are newer." |
| A notebook asking for kernel `python3` opens on the Pyodide kernel without a dialog | **[measured]** both notebooks' metadata say `python3`; JupyterLite started "Python (Pyodide)" with no prompt | |
| The build needs `jupyter-server` to add notebooks | **[measured]** build without it: "RuntimeError: jupyter-server is not installed. You cannot add custom content to jupyterlite." | |
| The site works under a subpath (as Pages serves it, `/utahshake/lab/`) with no `--base-url` | **[measured]** our build served at `http://127.0.0.1:8765/site/`: notebook 1 ran in full | |
| `--contents <folder>` copies the folder's files into the site's root, not the folder | **[measured]** `--contents nbsrc/data` put `magna-2020-usgs.csv` at `files/` beside the notebook, not at `files/data/` | So the workflow stages a folder that holds `data/` |
| Two build gotchas: the build cache `.jupyterlite.doit.db` can skip merging `jupyter-lite.json` after the output folder is deleted; a second build's output inside the lite folder is read as config | **[measured]** our rebuilds (the merge returned after deleting the cache; the build warned "Skipping site-nomaps\jupyter-lite.json") | A clean CI checkout avoids both |
| Build size 70 MB (811 files), of which source maps 50 MB; with `--no-sourcemaps` 21 MB (530 files) | **[measured]** our build; docs: `--no-sourcemaps` "creates a _drastically_ smaller overall build", https://jupyterlite.readthedocs.io/en/stable/howto/configure/advanced/optimizations.html | |
| Browsers Pyodide supports | **[read]** https://pyodide.org/en/stable/usage/index.html | Chrome 112, Firefox 112, Safari 16.4 or later |
| No Chromebook guidance found | **[read]** jupyterlite issue #941, https://github.com/jupyterlite/jupyterlite/issues/941 (asks that it "work offline on students' Chromebooks") | |

## 5. Putting notebooks on the site, CI, Pages

| Fact | Source | Quote or value |
| --- | --- | --- |
| mkdocs-jupyter 0.27.0 (2026-10-22) needs Python ≥ 3.12, nbconvert, jupytext, ipykernel; options `execute`, `include_source`, `show_input`, `ignore_h1_titles`, `remove_tag_config`, `allow_errors` | **[read]** https://pypi.org/project/mkdocs-jupyter/; https://github.com/danielfrg/mkdocs-jupyter | "admonitions won't work with mkdocs-jupyter" (unless the new opt-in `markdown_cell_processor: mkdocs`) |
| Known bug: with `markdown_cell_processor: mkdocs` and `--strict`, a stray code block of CSS shows; fixed, not released | **[read]** mkdocs-jupyter issue #286 | |
| mkdocs-material 9.8.2 is marked "Inactive" on PyPI | **[read]** https://pypi.org/project/mkdocs-material/ | "Development Status :: 7 - Inactive" (fits D4: Material reaches end of life 2027-05-05) |
| mkdocs-jupyterlite 0.4.2 embeds JupyterLite in an iframe; Material's narrow column makes it switch to its phone layout | **[read]** https://pypi.org/project/mkdocs-jupyterlite/ | |
| JupyterLite CLI: `--contents`, `--output-dir`, `--base-url`, `--apps`, `--no-sourcemaps` | **[read]** https://jupyterlite.readthedocs.io/en/stable/reference/cli.html | |
| The jupyterlite/demo template builds with `jupyter lite build --contents content --output-dir dist` | **[read]** https://github.com/jupyterlite/demo | |
| The JupyterLite REPL takes `?kernel=…&code=…&execute=…` | **[read]** https://jupyterlite.readthedocs.io/en/stable/quickstart/embed-repl.html | |
| CI tools: nbconvert `--execute`, nbclient, nbmake, nbstripout | **[read]** https://nbconvert.readthedocs.io/en/latest/execute_api.html; https://pypi.org/project/nbclient/; https://pypi.org/project/nbmake/; https://pypi.org/project/nbstripout/ | These run normal Python, not Pyodide |
| GitHub Pages: sites up to 1 GB; deploys time out after 10 minutes; 100 GB a month soft bandwidth; no custom headers | **[read]** "GitHub Pages limits", https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits | "Published GitHub Pages sites may be no larger than 1 GB." |
| Our site today is about 21 MB | **[measured]** `du -sh site` after a local `mkdocs build` | |

## 6. Utah privacy registry

| Fact | Source | Value |
| --- | --- | --- |
| The Utah Student Privacy Alliance registry needs a login | **[read]** https://sdpc.a4l.org/about_alliance.php?state=UT (redirects to an error page: "You are not a registered user.") | Not searched |
| No Utah agreement naming Colab, Binder or JupyterLite was found on the open web | Web search, 2026-12-10 | **not confirmed** (Dale and Cleat, or district staff, can check the registry) |

## 7. Our measurements (spikes, plan section 9)

All on Gus's machine (Windows 11, home or office network), 2026-12-10.

| Measurement | Method | Result |
| --- | --- | --- |
| Fresh `pip install obspy`, clean conda env | `conda create -p <scratch>/envs/obspy python=3.12` (39 s), then `pip install --no-cache-dir obspy` | 1 min 43 s; about 92 MB of wheels (scipy 36.7, obspy 14.8, numpy 12.6, matplotlib 9.3, pillow 7.3, lxml 4.1 MB, …) |
| `pip install obspy` when numpy, scipy and matplotlib are already there (as in Colab) | Uninstall obspy, reinstall with `--no-cache-dir` | 18 s (one 14.8 MB wheel); `import obspy` 1.7 s |
| Notebook 1, ordinary Python | `nbconvert --execute`: base Anaconda (3.12.9, numpy 1.26.4, matplotlib 3.11.1) offline and live; clean env (3.12.16, numpy 2.5.5, matplotlib 3.11.2) live | 10–13 s; same numbers everywhere |
| Notebook 1, JupyterLite | headless Chrome 158 (puppeteer-core), fresh profile, `notebook:run-all-cells`, localhost server | Notebook open 2.6 s, kernel ready 12 s, all cells 21 s; second visit kernel ready 9–10 s |
| Same, throttled (10 Mbit/s, 40 ms, CPU slowed 4×) | CDP `Network.emulateNetworkConditions` and `Emulation.setCPUThrottlingRate` on the page and its worker | Kernel ready 41 s, all cells 53 s. An estimate for a classroom Chromebook, not a measurement on one |
| Download for a first visit to notebook 1 in JupyterLite | Per-request sizes from the network log (compressed) | About 6.3 MB from our site + 23.0 MB from cdn.jsdelivr.net + about 0.01 MB from PyPI + the USGS list (475 KB before compression) ≈ 30 MB |
| Notebook 1 with USGS blocked (JupyterLite) | Chrome `--host-resolver-rules=MAP earthquake.usgs.gov 127.0.0.1:9` | "Could not reach the USGS (JsException), so using the saved copy."; same results |
| Both notebooks with no `data/` folder beside them (as in Colab) | Offline mode from an empty folder; the planned site address answered 404, the second address pointed at a local server | Both fetched the saved copy from the second address; same results |
| Notebook 2, live | Clean env, `nbconvert --execute` | 2 min 27 s (EarthScope download of the week about 2 min 13 s, varies) |
| Notebook 2, offline (bundled data) | Same, `UHSN_OFFLINE=1` | 13 s; same numbers as live |
| EarthScope refused one bulk request of 168 windows (a CloudFront error page), twice; 24, 48 and 96 windows worked | ObsPy `get_waveforms_bulk` for UU.HEB | So notebook 2 asks for one day (24 windows) at a time, with 3 tries |

## 8. Science in the notebooks

| Claim | Source | Quote or value |
| --- | --- | --- |
| Magna mainshock: 2020-03-18 13:09:31.53 UTC (7:09 am MDT), Mw 5.7, 40.751 N 112.078 W, depth 11.9 km, event uu60363602 | **[read]** USGS event page, https://earthquake.usgs.gov/earthquakes/eventpage/uu60363602, and the catalog query (data/README.md) | Last updated 2026-07-31 in ComCat |
| 2,533 earthquakes within 20 km, 2020-03-11 to 2020-12-31; none in the week before | **[ours]** from the saved query | |
| Biggest aftershock M4.59 (Mw), 53 minutes after; gap 1.11 | **[ours]** | |
| Båth's law: the biggest aftershock is about 1.2 smaller | Båth, M. (1965). Lateral inhomogeneities of the upper mantle. *Tectonophysics* 2, 483–514. doi:10.1016/0040-1951(65)90003-X (DOI resolves) | Standard value 1.2 |
| A step of 1 in magnitude is about 32 times the energy; 1.1 steps about 45 times ("a fortieth") | **[ours]** 10^(1.5 × 1.1) = 44.7 | |
| Gutenberg–Richter law | Gutenberg, B., & Richter, C. F. (1944). Frequency of earthquakes in California. *BSSA* 34, 185–188. doi:10.1785/BSSA0340040185 (resolves) | |
| Maximum-likelihood b with the rounding correction | Aki, K. (1965). *Bull. Earthq. Res. Inst. Univ. Tokyo* 43, 237–239; Utsu, T. (1965). *Geophys. Bull. Hokkaido Univ.* 13, 99–103 | **not read** here (standard; the formula is the one in the science review, idea 2). The ΔM/2 term is often credited to Utsu (1966); worth a check by the critics |
| Mc by maximum curvature + 0.2 | Woessner, J., & Wiemer, S. (2005). *BSSA* 95, 684–698. doi:10.1785/0120040007 (resolves) | **not read** here; the +0.2 correction is the standard citation for MAXC |
| Magna: Mc 0.7; b = 0.86 ± 0.03 after day 1 (stable 0.84–0.90 for Mc 0.7–1.5); 0.64–0.73 with the first day kept | **[ours]** notebook 1, Parts 3–4 | |
| Omori (1894); Omori–Utsu form | Omori, F. (1894). *J. Coll. Sci. Imp. Univ. Tokyo* 7, 111–200; Utsu, T. (1961). *Geophys. Mag.* 30, 521–605 | **not read** (standard) |
| Maximum-likelihood fit of Omori–Utsu | Ogata, Y. (1983). *J. Phys. Earth* 31, 115–124. doi:10.4294/jpe1952.31.115 (resolves) | |
| Magna: p = 1.10, c = 0.126 day, K = 237 per day (M0.7+, 90 days); p ≈ 1.27 from 10 days | **[ours]** notebook 1, Part 5 | |
| The USGS forecasts aftershocks with the Reasenberg–Jones model; its ranges include random variability; it can do poorly when large aftershocks trigger their own | **[read]** USGS, "Aftershock Forecast: Scientific Background", https://earthquake.usgs.gov/data/oaf/background.php | "We use the statistical model of aftershock rate developed by Reasenberg and Jones (1989, 1994)"; "forecasts with uncertainty bounds that reflect the parameter uncertainty, as well as random variability"; "may perform poorly for sequences with large aftershocks that trigger many of their own aftershocks" |
| Reasenberg–Jones model | Reasenberg, P. A., & Jones, L. M. (1989). *Science* 243, 1173–1176. doi:10.1126/science.243.4895.1173 (resolves) | |
| Next-day forecasts: inside the 90% range on 23 of 30 days; average miss 5.6 against 25.0 for "tomorrow like today"; M4+ chance next week 33% (day 1) to 5% (days 21, 28); an M4.17 at day 27.57 and an M4.19 at day 29.02 | **[ours]** notebook 1, Parts 6–7 | |
| HEB: Heber, UT; 40.5015 N, 111.33583 W; 1,925 m; Geotech S-13, 1 Hz; 100 sps; one poles-and-zeros stage, sensitivity 6.6306e9 counts per meter at 5 Hz | **[read]** EarthScope StationXML for UU.HEB.01.EHZ (saved as data/HEB.xml) | |
| HEB "about 7 km east of Heber City" | Our site, `docs/theory/plots.md`, Figure 2 caption (its sources: `planning/plots-sources.md`) | |
| HEB's velocity response: 1 at 5 Hz, 0.54 at 10 Hz, 0.066 at 15 Hz, 0.006 at 20 Hz (also ELU's L-4c) | **[measured]** `get_evalresp_response_for_frequencies(..., output="VEL")` | Why notebook 2 uses 2–8 Hz and a pre-filter to 12 Hz. With 5–20 Hz the day/night ratio collapsed from about 7 (counts) to 1.2 (nm/s): electronic noise blown up above 10 Hz |
| TMU: 39.2965 N, 111.20817 W, 2,731 m; Trillium Horizon 120 with a Centaur digitizer (HHZ); flat response 0.5–40 Hz | **[read]** EarthScope StationXML for UU.TMU.01.HHZ | |
| The five stand-ins sit high on mountainsides, 2,000–3,000 m up; none shows people's rhythm as clearly as HEB | Our site, `docs/theory/plots.md`, "Months at a glance" | Our spike: TMU, same week, no daily pattern |
| HEB, week of 2026-11-16 (Utah time), 2–8 Hz: quiet level 4.5 nm/s (1–4 am); Monday 2 am 4.1, 1 pm 63.0 nm/s; weekdays above 3× quiet from 7:00 to 17:00–18:00 (Friday 8:00–17:00); Saturday only at noon; Sunday never | **[ours]** notebook 2, Parts 2–5 (live and offline) | |
| Spectra: day 18–27 dB above night from 1.5 to 8 Hz, about equal below 1 Hz; night 11–20 dB above Peterson's low-noise model at 0.7–5 Hz, rising to 28–35 dB at 8–10 Hz | **[ours]** Welch spectra of the two bundled windows | |
| Peterson's noise models | Peterson, J. (1993). Observations and modeling of seismic background noise. USGS Open-File Report 93-322. doi:10.3133/ofr93322 (resolves) | ObsPy's `get_nlnm`, `get_nhnm` |
| ObsPy | Beyreuther, M., et al. (2010). *SRL* 81, 530–533. doi:10.1785/gssrl.81.3.530; Krischer, L., et al. (2015). *Comput. Sci. Discov.* 8, 014003. doi:10.1088/1749-4699/8/1/014003 (both resolve) | |
| UU network DOI | doi:10.7914/SN/UU resolves to the FDSN page for UU | |

## Not confirmed

- Whether a public GitHub notebook can be viewed in Colab while signed out; Colab's "Run
  anyway" wording; how long `pip install obspy` takes in Colab; whether Colab asks to restart
  after it. Gus's Colab test (plan, Appendix A) answers these.
- Binder build and launch times for this repo (no environment file yet: the D session adds one).
- A real Chromebook on a school network (the throttled run is only an estimate).
- Whether the five districts turn Colab on for students, and which hosts their filters allow
  (questions for Dale and Cleat, plan section 7).
- The Utah privacy registry (login needed).
- The xeus-python kernel with emscripten-forge's ObsPy (not tested; plan section 11).
- Omori (1894) was cited from standard knowledge, not re-read. (Aki, Utsu, Woessner and Wiemer,
  Ogata and Peterson were read in session D19: section 9.)
- Session D19: Magna's published b-value and Mc (Pang et al., 2020, paywalled); Båth (1965)
  itself (paywalled; read through a review); Shi and Bolt (1982) (paywalled; through two
  reviews). See section 9.

## 9. Session D19-notebooks: the science choices, read (2026-12-10)

Session D19 built the notebooks on the site (`docs/notebooks/`). M1's science check at the merge
covers the choices below, so a research subagent read their sources (full texts unless marked),
and the notebooks' wording was changed to match (Aftershock Lab Parts 1, 3, 4, 6 and the
credits; the hub page's "The choices behind the numbers"). These rows supersede the "not read"
marks in section 8. All accessed 2026-12-10; the subagent's downloads were kept in the session
scratchpad.

| Choice in the notebook | Source | Quote or value |
| --- | --- | --- |
| b from the average magnitude, b = log10(e) / (M̄ − Mmin): the formula is Utsu's; Aki showed it is the maximum-likelihood estimate and gave its confidence limits | **[read]** Aki, K. (1965). *Bull. Earthq. Res. Inst. Univ. Tokyo* 43, 237–239. doi:10.15083/0000033631, https://repository.dl.itc.u-tokyo.ac.jp/record/33631/files/ji0432001.pdf | "Utsu proposed a different method, in which b is given by log10e/(M̄−Mmin)… The purpose of the present paper is to show that Utsu's estimate of b is the maximum likelihood estimate and also to give the confidence limits." Aki treats magnitudes as continuous (no ΔM/2) |
| Uncertainty b/√N | **[read]** Aki (1965), as above | Limits b(1 ± d/√n); his Table 1 gives the half-interval "in fraction of the b value", so one standard error is b/√n |
| The rounding correction, Mmin = Mc − ΔM/2, is Utsu's (not Bender's) | **[read]** Utsu, T. (1966). *J. Phys. Earth* 14(2), 37–40. doi:10.4294/jpe1952.14.37; Utsu, T. (1965). *Geophys. Bull. Hokkaido Univ.* 13, 99–103 (in Japanese). doi:10.14943/gbhu.13.99 | 1966: "If the magnitude is given at intervals of ΔM… M0 should be taken as equal to M̄0−ΔM/2." 1965 does it in a worked example ("the minimum M should be taken as 5.95, not 6.0", subagent's translation). Bender (1983, *BSSA* 73, 831–851) is the exact grouped-data method, solved numerically |
| The correction works at ΔM = 0.1 | **[read]** Tinti, S., & Gasperini, P. (2024). *GJI*. doi:10.1093/gji/ggae159; Marzocchi, W., & Sandri, L. (2003). *Ann. Geophys.* 46. doi:10.4401/ag-3472 | N = 1000, ΔM = 0.1, true b = 1: uncorrected 1.126, corrected 0.997 (fails at ΔM = 0.5). Marzocchi and Sandri call Utsu (1966) "the first paper which addressed the use of the binned magnitudes" |
| b/√N rather than Shi and Bolt's formula | Shi, Y., & Bolt, B. A. (1982). *BSSA* 72, 1677–1687. doi:10.1785/BSSA0720051677: **not read** (paywalled; its formula from the two reviews above). **[measured]** by the subagent: 2,000 simulated catalogs, N = 1000, b = 0.86, ΔM = 0.1 | True spread 0.0266; b/√N 0.0271; Shi–Bolt 0.0269 (under 1% apart for Gutenberg–Richter data; they differ only when b varies within the sample) |
| Mc by maximum curvature + 0.2, with day 1 left out | **[read]** Woessner, J., & Wiemer, S. (2005). *BSSA* 95(2), 684–698. doi:10.1785/0120040007 (from an unofficial copy of the BSSA pages; page numbers match) | "for a fast analysis of Mc, we recommend using the MAXC approach… and add a correction value (e.g., Mc = Mc(MAXC) + 0.2). This correction factor can be determined by spot-checking individual regions" (p. 697); MAXC "consistently calculating the smallest value"; for Landers, "Disregarding the first four days…". The notebook now says "suggest adding about 0.2 (checked against your own data, as Try this 2 does)" and mentions the four days |
| md and ml treated as one scale | **[read]** Koper, K. D., et al. (2016). *GRL* 43, 10,638–10,645. doi:10.1002/2016GL070742, https://stacks.cdc.gov/view/cdc/207664; **[read]** UUSS, "Summary of UUSS Magnitude Determinations 1981–2006", https://quake.utah.edu/resources/magnitude-summary/ | Koper: MC (= Md) constants from "923 earthquakes in the Utah region for which a direct ML determination was available. In this sense, MC is explicitly calibrated to agree with ML"; outside the coal-mining districts mean ML − MC = 0.048, variance 0.062 (s.d. about 0.25); inside them −0.388. UUSS: valid for 0.5 ≤ ML ≤ 5. Magna is not a mining area; Mc 0.7 is near the low end of the calibration. Pechmann et al. (2007), doi:10.1785/0120060114: **not read** |
| Magna's p compared with a published fit | **[read]** Hardebeck, J. L., et al. (USGS), "Aftershock Forecasting in the Basin and Range", slides in Utah Geological Survey Misc. Pub. 177, https://ugspub.nr.utah.gov/publications/misc_pubs/mp-177/mp-177-d2t4.pdf | Reasenberg–Jones fit for Magna: a = −2.50, **p = 1.18** (the notebook: 1.09 with its own window and Mc 0.7; 1.17 with Mc 2.0, Try this 3). No published Mc or c found. A search excerpt of Pang et al. (2020, *GRL* 47, e2020GL089798) gives background b about 0.8: **not confirmed** (paywalled), so the pages claim no published b |
| Omori–Utsu fitted by maximum likelihood; K from N/A | **[read]** Ogata, Y. (1983). *J. Phys. Earth* 31(2), 115–124. doi:10.4294/jpe1952.31.115 | Eq. 6: "ln L(K,c,p) = N ln K − p Σ ln(t_i+c) − K A(c,p)"; "∂ ln L/∂K = N/K − A(c,p)"; "the modified Omori's formula (UTSU, 1961) n(t)=K(t+c)^−p"; assumes "a certain non-stationary Poisson process" |
| A single Poisson 90% range, and why the USGS's ranges are wider | **[read]** USGS, "Aftershock Forecast: Scientific Background", https://earthquake.usgs.gov/data/oaf/background.php; van der Elst, N. J., et al. (2022). *SRL* 93, 620–640. doi:10.1785/0220210222 (abstract only) | USGS sums Poisson distributions "weighted by the probability of the corresponding a-value", for "uncertainty bounds that reflect the parameter uncertainty, as well as random variability"; "Forecasts are currently made with either the Reasenberg-Jones (1989, 1994) model or the Epidemic-Type (ETAS) model"; ETAS captured "the non-Poissonian distribution of the total number of aftershocks". The notebook now says the USGS ranges are wider for these reasons; it does not claim a named distribution |
| Båth's law: on average 1.2, with wide scatter | **[read]** Helmstetter, A., & Sornette, D. (2003). *GRL* 30(20), 2069. doi:10.1029/2003GL018186, https://arxiv.org/abs/physics/0307083; Båth (1965) itself **not read** (paywalled) | "the average magnitude difference… is 1.2… with however large fluctuations… between 0 and 3". One 1960s report credits the 1.2 to Richter (1958), so the value may be older than Båth's paper |
| Human noise mostly above 1 Hz, daily and weekly; the 2–8 Hz band | **[read]** McNamara, D. E., & Buland, R. P. (2004). *BSSA* 94, 1517–1527. doi:10.1785/012003001; Bonnefoy-Claudet, S., et al. (2006). *Earth-Sci. Rev.* 79, 205–227. doi:10.1016/j.earscirev.2006.07.004 (abstract); Lecocq, T., et al. (2020). *Science* 369, 1338–1343. doi:10.1126/science.abd2438 (abstract and supplement) | McNamara and Buland: "Cultural noise propagates mainly as high-frequency surface waves (1–10 Hz…)"; at a surface station "powers that vary by 15–20 dB" between working hours and night (5.6 to 10 times in amplitude). Bonnefoy-Claudet: above 1 Hz, "daily and weekly variations linked to human activities". Lecocq used 4–14 Hz, "set to >>1 Hz to prevent leakage of microseism". Our band's top, 8 Hz, stays below HEB's response drop (section 8) |
| Peterson's curves compared with acceleration spectra | **[read]** Peterson (1993), https://pubs.usgs.gov/of/1993/0322/ofr93-322.pdf, Table 3 (p. 33) | "NLNM_acc = A + B log10(P) dB referred to 1 (m/sec²)²/Hz". The notebook compares acceleration power with the acceleration curves, so no conversion is needed |

**Our numbers, session D19** (**[measured]** or **[ours]**, Gus's machine, Windows 11, 2026-12-10):

| Measurement | Result |
| --- | --- |
| Notebook 2, the threshold rule at 2×, 3× and 5× the quiet level (4.49 nm/s) | 2×: every day has a working day, Sunday 12:00 to 18:00. 3×: Mon 7–18, Tue 7–17, Wed 7–18, Thu 7–17, Fri 8–17, Sat 12–13, Sun never. 5×: Tue 7:00 to 14:00, Thu 7:00 to 16:00, Fri only 11:00, Sat and Sun never. Night hours (10 pm–6 am) all below 2.47× (so "below 2.5 times"); on a typical weekday (the median of the five) the busiest hour is 8.7×, on the weekend 2.9× |
| Notebook 2, spectra (the two bundled windows) | Day above night by 18 to 28 dB (10th to 90th percentile of 1.5–8 Hz), 1.8 dB below 1 Hz; night 13 to 20 dB above Peterson's low-noise model at 0.7–5 Hz. (Section 8's "11–20 dB" used a reversed period axis in an early check; fixed) |
| `check.py`, saved data | Notebook 1: 6–9 s; notebook 2: 12–13 s |
| `check.py --live` | Notebook 1: 9 s; notebook 2: 57 s. Same numbers as the saved copies |
| JupyterLite build (`build_lite.py`, `--no-sourcemaps --no-unused-shared-packages`, apps notebooks, lab, tree) | 502 files, 19.7 MB, 16–19 s |
| `lite-check.mjs` (headless Chrome, localhost) | Notebook open 3.9 s; Python ready 13.5 s; every cell run 23.1 s; second visit ready 10.8 s. Downloads: cdn.jsdelivr.net 23.0 MB, our site 5.8 MB, total 28.9 MB. Only hosts contacted: our site, cdn.jsdelivr.net, pypi.org and files.pythonhosted.org (the `comm` package), earthquake.usgs.gov |

**M1's science check at the merge (round 2), each point measured by D19 on the saved data**
(`docs/notebooks/data/`, 2026-12-10) before the text changed:

| Point | Result |
| --- | --- |
| Rounding | 2,276 of the 2,533 magnitudes have two decimals (the catalog is not rounded to 0.1). `np.round` rounds halves to even (0.15 and 0.25 both to 0.2), which makes the histogram zig-zag; the notebook now rounds halves up. Mc stays 0.7; b 0.858 → 0.861 ± 0.028 (935 quakes) |
| Magnitude types by size | Below M1.0, 90% are md; M1.0–1.5, 31%; from M1.5, 3%. On ml alone (Mc 1.5): b = 0.91 ± 0.06, against 0.93 for all types from Mc 1.5. The md quakes in the first two minutes run M3.2 to 4.17 (five of them), inside the coda of the main quake, so probably too big |
| Forecast misses | With the forecast from day 0: 23 of 30 days inside the 90% range; all 7 misses above (days 3, 8, 15, 24, 26, 27, 29), none below; the forecasts sum to 512 against 635 that happened; a perfect Poisson forecast would put 27.8 of 30 inside. p fitted on days 1 to 7 only: 1.76, 1.75, 1.71, 1.44, 1.37, 1.38, 1.37 (day 1 alone pulls it up). Starting the fit at 0.25 day: 24 of 30 inside, one below (day 18), sum 555 |
| The lazy forecast | Mean miss 5.5 (our forecast) against 25.2 ("tomorrow = today"); without day 1, 5.7 against 9.6 |
| An M4.2 in each of weeks 4 and 5 | The model's chance of an M4 or bigger in the week from day 21 is 5.4%, from day 28 4.6% (day 1: 34%; day 7: 12%); both happening, 0.054 × 0.046 = 1 in 400 |
| c and incompleteness | With Mc 2.0 instead of 0.7: c 0.126 → 0.016 day (23 minutes), p 1.09 → 1.17, close to the USGS's 1.18 |
| Small numbers | Energy per magnitude unit 10^1.5 and the M4.6/M3.5 ratio 10^(1.5 × 1.11) = 46 (so "about 1/45"); (10 + c)/(1 + c) = 8.99 ("about nine times") |
| HEB's response | At exactly 10 Hz, 0.544 of its value at 5 Hz (the round-1 0.53 was the nearest grid point); at 15 Hz, 0.066 |
| HEB at night against its own floor | Night power in counts, 2–5 Hz, is −8.9 dB; flat floor from 20 to 49 Hz, −23 dB, the same day and night, so the night signal is 13–14 dB above the system floor ("not far above the station's own electronic noise") |
| Wind | Wind reaches 1–10 Hz in our own figures (Reading a seismogram, Figure 5; Beyond one seismogram) |
