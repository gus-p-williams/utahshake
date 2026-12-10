# Sources for the science fixes (session D17-science-fixes)

Where each fact behind the fixes to the 2026-12-04 science review comes from
(`planning/science-review-2026-12-04.md`). The pages carry only the short data credit; the
detail is here. Kept in `planning/`, so it is in git but not on the website. Accessed
2026-12-10 unless noted. Numbers marked "ours" come from our own scripts, named beside them.

## L1, L2: the distant-quake table (core phases)

- **Earth model iasp91.** Kennett, B. L. N., and E. R. Engdahl (1991), Traveltimes for global
  earthquake location and phase identification, *Geophysical Journal International* 105,
  429–465, doi:10.1111/j.1365-246X.1991.tb06724.x. Core–mantle boundary 2,889 km down (the
  model's own value; theory/travel-times.md).
- **TauP**, as packaged in ObsPy 1.5.2 (`obspy.taup`, model `iasp91`): Crotwell, H. P.,
  T. J. Owens and J. Ritsema (1999), The TauP Toolkit, *Seismological Research Letters* 70,
  154–160, doi:10.1785/gssrl.70.2.154; Beyreuther, M., et al. (2010), ObsPy: a Python toolbox
  for seismology, *SRL* 81, 530–533, doi:10.1785/gssrl.81.3.530. Run in the conda env
  `uhsn-sci` (numpy, scipy, obspy 1.5.2, matplotlib), the one the review's README describes.
- **Table and fixture (ours).** `tools/quake-explorer/traveltime_table.py` writes
  `docs/app/data/traveltimes-iasp91.json` with separate columns: P (P, p, Pn, Pg), Pdiff, PKP
  (PKIKP, PKP), S (S, s, Sn, Sg), Sdiff, SKS (SKS, SKIKS), and the phase name for P, PKP, S and
  SKS. `tools/quake-explorer/taup_fixture.py` writes `tests/fixtures/taup-iasp91.json`
  (25 points, on and off the table's grid) for `tests/teleseism-reference.test.js`.
- **Phase limits (ours, TauP iasp91).** Direct P ends at the ray that grazes the core, 98.3°
  for a shallow quake; direct S at 99.2°. PKIKP from 113.7°; PKP (the outer-core branch) from
  144.6°. SKS arrives before S from 83.4° (33 km deep) down to 80.5° (700 km deep), so
  `spLimitDeg` stops S − P at about 83°, and the pages say "choose 25–80°". The shadow is drawn
  as "about 100–145° in this model". At SGU, Sand Point's P comes up 26.5° from vertical and S
  27.5° (the pages round to "about 27–28°").

## L5: the liquid outer core

- **Jeffreys (1926).** Jeffreys, H. (1926), The rigidity of the Earth's central core, *Monthly
  Notices of the Royal Astronomical Society, Geophysical Supplement* 1(7), 371–383,
  doi:10.1111/j.1365-246X.1926.tb05385.x. Read at the RAS in June 1926. Supports: the Earth as a
  whole is less rigid (from tides) than the mantle is (from seismic waves), so the core is far
  less rigid, most likely liquid. Checked: the DOI and volume/pages in
  [Scilit](https://scilit.com/publications/b705e9c0b0a8e8b9363a0750d2853649); the summary in the
  [NASA history of the core's detection](https://core2.gsfc.nasa.gov/MIRROR_www_astro_oma_be/history.html)
  and Brush, S. G. (1980), Discovery of the Earth's core, *American Journal of Physics* 48,
  705 ([ADS](https://ui.adsabs.harvard.edu/abs/1980AmJPh..48..705B/abstract)). The paper
  itself was not read.
- **Lehmann (1936).** Lehmann, I. (1936), P′, *Publications du Bureau Central Séismologique
  International, Série A, Travaux Scientifiques* 14, 87–115. Supports: weak P waves inside the
  shadow zone, explained by a solid inner core (PKIKP). Cited as it is usually given; the
  volume and first page were not checked against the original
  ([Earth magazine](https://www.earthmagazine.org/article/march-29-1936-notes-earths-inner-core/)
  confirms the title and year).
- **SKS and PKP cross the outer core as P waves:** standard phase naming (K = a P leg in the
  outer core); in TauP's phase names, and in Kennett and Engdahl (1991).

## L3: crust thickness from the Pn intercept

- **Method.** The head-wave line \(t = x/V_2 + t_i\) and, for a source at depth \(h\),
  crust \(H = \tfrac12 (t_i V_1/\cos i_c + h)\) with \(\sin i_c = V_1/V_2\): textbook refraction
  (e.g. Lowrie, W., and A. Fichtner (2020), *Fundamentals of Geophysics*, 3rd ed., Cambridge,
  section on seismic refraction). It is already in `docs/app/js/lib/traveltime.js`
  (`crustFromIntercept`).
- **Magna 2020 (ours,** `tools/quake-explorer/answer-key.mjs` **and the app's two-line fit).** Pg
  6.17 km/s with intercept 1.17 s; Pn 7.78 km/s with intercept 6.17 s; the lines cross at
  149.5 km. Crust from the Pn intercept: 37.2 km. From the crossing alone (intercepts ignored):
  31.7 km. Without the Pg shift the model curves in investigation A crossed at 182.5 km; with
  the shift, at about 149 km.

## L4: S − P far from the quake

- **Junction 2026 (ours,** the `qe-junction` sample**).** Analyst and computer P picks from 114
  to 177 km sit on a line of about 6.1 km/s, faster than the 5.8 km/s average; Pg holds to
  about 230 km, and the first arrival that looks like Pn is HLJ at 269 km. So far waves dive
  into deeper, faster crust, and Pn first arrives only beyond about 200 km. This answers the
  open question in CLAUDE.md (next step 8) about the S − P page's "beyond about 120 km".

## S1: SUU's up-down sensor

- **The fault (ours,** `tests/explorer-sample.test.js`, `tools/figures/science-frequencies.mjs`
  `badChannel`**).** Junction quake, whole quake (P − 0.5 s to S + 15 s), mean spectrum in ground
  speed: SUU EHZ ÷ its horizontals = 0.05 at 1–5 Hz (0.02–0.03 at 1–3 Hz, about 0.1 at 4–7 Hz),
  0.96 at 8–20 Hz. Healthy neighbors 0.3–0.9 at 1–5 Hz (SRU 0.69, MTPU 0.71, TMU about 0.4,
  SZCU 0.27). Leamington blast (2026-10-26): 0.13; Leamington quake (2025-10-24): 0.31
  (NLU 0.66–0.68). The plots session found it about 10× weak in night noise in 2025-01,
  2025-10 and 2026-02 (`planning/plots-sources.md`).
- **Metadata (EarthScope station service, via the samples' `stations.json`).** SUU EH? are
  Geotech S-13 (1 Hz geophones, 629 V/m/s), all three with the same sensitivity, 9.597e8
  counts per m/s at 5 Hz; so the weakness is not a metadata difference between channels. NLU
  HH? Trillium 120P; SRU HH? Trillium 120 Posthole.
- **Replacement numbers (ours,** `tools/quake-explorer/answer-key.mjs`**).** NLU HHZ, Leamington
  blast: 47 km, analyst P and S, high/low 0.267, P/S 0.55; quake: 46 km, high/low 0.756, P/S
  0.22. Twelve stations without SUU (`tools/quake-explorer/blast-check.mjs uu80161881
  uu80120191`, rerun 2026-12-10): fewer high notes in the blast at all 12, medians 0.22 against
  0.58; larger P/S at 8 of 12.
