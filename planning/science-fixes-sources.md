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

# Phase 2

## L6: the S − P constant (Gus chose option A: keep 5.8 and 3.3 km/s)

- **Picks.** UUSS analyst P and S picks from the phase-data product in USGS ComCat
  (https://earthquake.usgs.gov/fdsnws/event/1/, UUSS's "uu" product), read with the app's own
  `getAnalystPicks`; station positions from the EarthScope station service. Quakes: the 23
  training and 10 holdout events in `tools/quake-explorer/data/magnitude-events.json`, plus
  Enterprise uu80164656; the Leamington blast uu80161881 left out.
- **Calibration (ours,** `tools/quake-explorer/sp-constant.mjs` **→**
  `tools/quake-explorer/data/sp-constant.json`**).** 132 station pairs with both picks from 30
  earthquakes (2020–2026), 55 stations, all within 97 km. k = distance from the quake at depth ÷
  (S − P): pooled 7.70 km/s (training 7.58, holdout 7.95); by epicentral distance 0–20 km 6.78,
  20–50 km 7.38, 50–100 km 7.88. Per quake (28 with two or more pairs): median 7.66, middle
  half 7.26–7.83. The app's 5.8/3.3 gives 7.66; the textbook 6.0/3.5 gives 8.40, more than 90%
  of the quakes. Epicenter errors (Find the best epicenter, as the app runs it) at 5.8/3.3:
  offline sample 5.5 km, Kanosh M3.3 1.1 km, Enterprise 3.2 km, median of 22 live quakes 2.2 km;
  at 5.8/3.25 (k 7.39) the offline sample is 1.1 km off. These are the numbers on the S − P
  page and the Quake Locator card; `tests/sp-constant.test.js` keeps them in step.

## L1, L2 follow-up: where each wave starts and stops

- **Reach (ours, TauP iasp91,** `tools/quake-explorer/traveltime_table.py`**).** For each
  column and depth row, the first and last distance where TauP has the wave, found by
  bisection to 0.01° and rounded inward; the table keeps it as `reach`. Examples (surface /
  33 km / 700 km): P ends at 98.39° / 98.32° / 95.63°; S ends at 99.23° / 99.15°; PKP starts at
  113.7° / 113.67°; Pdiff 98.41–158.39° at the surface. `lib/teleseism.js` reads the limits
  between depth rows, so no wave stops short by up to a degree as before.
- **Fixture.** `tools/quake-explorer/taup_fixture.py` adds points under 30° (Pn and Pg, the
  15–30° zone) and next to each wave's limits; `tests/teleseism-reference.test.js` checks the
  table against TauP to 1.0 s off the grid (largest error 0.91 s) and requires "no wave"
  wherever TauP has none.

## Helicorder: SUU's day and night (plots.md)

- **Recheck (ours,** scratch script, the figure's day: SUU 2026-10-26, EarthScope dataselect,
  median of the 1-minute RMS values, 9 am–5 pm against midnight–5 am MDT, as the figure script computes it**).** SUU EHZ (the figure's channel)
  1.72 at 1–10 Hz (1.33 at 1–5 Hz, 1.73 at 5–10 Hz); SUU EHN 6.88, EHE 4.01; NLU (healthy, for
  comparison) HHZ 1.39, HHN 1.45, HHE 1.64. The figure is unchanged. The fault does not change
  the ratio: a weak gain scales day and night alike, and the ratio is the same at 5–10 Hz, where
  the sensor works (1.73), as at 1–10 Hz (1.72), and close to healthy NLU's. So the page gives
  the numbers without a cause: this sensor 1.7, NLU 1.4–1.6, SUU's own sideways sensors 4–7
  (something near SUU shakes them more by day; we don't know what). The same note is in
  `tools/figures/plots-time.mjs`. (An earlier draft said the fault made the real difference
  bigger; M1's review, 2026-12-10, found the numbers don't support it.)

## S2: Sand Point at SGU, and the window

- **Recheck (ours,** scratch script with the app's own `loadStation`, `filteredData` 0.3–2 Hz
  and `pWaveBackAzimuth`, sample `qe-sand-point`**).** The app's Earth-model P time at SGU is
  415.9 s (35.84°, 38 km deep); the true direction is 311.8°. The default window (P − 1 s to
  P + 5 s) gives 334°. The vertical's 0.5 s RMS first rises well above the noise 2.5–3 s after
  the model time, so the real onset is about 3 s later. Windows shifted by +2 to +5 s give
  304–323°; shifted by −2 or −3 s (noise only) they give 123–125°, the wrong way. Matches the
  review's `signal/22_sandpoint_baz.txt`.

## L10, L11, L12, L14: Quake Locator pages

- **L10.** k = Vp·Vs/(Vp − Vs): 6.0 and 3.3 km/s give 7.33 (smaller than 7.66), so a faster P on
  its own makes the circles smaller.
- **L11 (the review's** `tools/science-review/2026-12-04/locate/c3_locate_app.out`**).** In 300
  trials at the offline sample's stations, the rough uncertainty circle held the true epicenter
  100% of the time with each pick off by 0.1 s, and 88% with each off by 0.2 s. An S − P error of
  0.2 s means each pick off by about 0.14 s (0.2 ÷ √2) if the two errors are independent.
- **L12 (EarthScope station service, network UU).** From Wasatch Academy: ELU 23.9 km, LEVU
  31.2 km, TMU 35.0 km. ELU and LEVU are vertical-only L-4C sensors; TMU is a Trillium Horizon
  120 three-component broadband. ELU already serves North Sanpete, so TMU stands in for
  Wasatch Academy.

## S3–S10, S12: signal processing

- **Filter (ours,** `tools/reference/bandpass_fixture.py`**, scipy 1.18.1** `signal.butter`
  **and** `sosfreqz`**).** The apps' band-pass equals `butter(4, [lo, hi], 'band')` (8 poles),
  causal. For 1–10 Hz at 100 samples/s it keeps 71% at 1 and 10 Hz, 13% at 15 Hz, 5% at 0.5 Hz
  (at 40 samples/s, 2% at 15 Hz; at 200, 15%). `tests/bandpass-reference.test.js` checks the
  app's `filteredData` against 10 scipy cases (worst 2.1e-7 in gain, 5e-5° in phase).
- **Q (S9).** Benz, H. M., A. Frankel and D. M. Boore (1997), Regional Lg attenuation for the
  continental United States, *BSSA* 87(3), 606–619, doi:10.1785/BSSA0870030606;
  https://www.usgs.gov/publications/regional-lg-attenuation-continental-united-states. Basin
  and Range Q = 235 f^0.56 fitted at 1.0–5.0 Hz (Q = 192 at 0.5–0.875 Hz), with a warning about
  higher frequencies. A Q measured from how amplitudes fall with distance, as this one is,
  includes both heat and scattering loss. Build a Wiggle's far
  quake keeps 34%, 17% and 8% at 2, 6 and 14 Hz (0.336, 0.171, 0.077).
- **Response (S5).** Checked against ObsPy 1.5.2 evalresp on two made-up StationXML files with
  digital poles and zeros (ratios agree to 1e-6). The four real response documents the PPSD
  figure uses (EarthScope station service, SRU 01.EHZ and 01.HHZ for Oct 2026, TMU 01.HHZ for Jan
  and Jul 2026, as named in `tools/figures/data/ppsd-*.json`) have only analog (LAPLACE) poles
  and zeros, so no figure changes.
- **Octave averages (S6).** ObsPy 1.5.2 `obspy/signal/spectral_estimation.py` (lines 1096–1106)
  converts to dB and then averages; `lib/psd.js` averages power. Against EarthScope MUSTANG
  noise-psd for TMU 01.HHZ, 2026-01-15 09:30–10:30 UTC
  (https://service.earthscope.org/mustang/noise-psd/1/query?target=UU.TMU.01.HHZ.M&starttime=2026-01-15T09:30:00&endtime=2026-01-15T10:30:00&format=text):
  ours +0.32 dB median (median absolute 1.23 dB), the same averaged in dB −1.40 dB, ObsPy's PPSD
  −2.06 dB. So the averaging does not explain the small gap to MUSTANG.
- **Resolution (S7).** The review's `signal/19_resolution` rerun on our code: two equal notes 2
  steps apart give two peaks in 11 of 16 phase cases, 2.5 steps apart in 16 of 16.
- **Quake ÷ noise at MTPU (S10, ours, the app's modules on** `qe-junction`**).** 1–2 Hz 2,535;
  2–5 Hz 3,090; 5–10 Hz 1,789; 10–15 Hz 2,866; 15–20 Hz 1,400; 20–25 Hz 506; 24–25 Hz 272. TMU
  and BGU unchanged. T ÷ T during P at TMU (ground-motion.md): 26.9 over the figure script's
  windows (the first 1 s of P, the first 2 s of S), 24.8 over the windows the figure draws.
- **Sensor balance (S12, motion.js comment).** In the Junction sample NMU's north sensor gives
  4.8% fewer counts per m/s than its east one (direction error at most 1.41°), WTU's 3.0%
  (0.88°); the apps leave it uncorrected.

## M1–M4, N1–N6: magnitude

- **Sources:** `planning/magnitude-sources.md`, section "Science review fixes (session
  D17-science-fixes, 2026-12-10)": Uhrhammer and Collins (1990) on 2,800 against 2,080; the UU
  short-period sensors' responses (EarthScope station service); our own runs behind the page's
  numbers; the clip test.
- **The swing match against UUSS after the geophone correction (ours, scratch script on the
  magnitude check's cache, the reading E does).** UUSS stores no swing amplitude (AML) for any
  short-period (EH) sideways sensor in the 33 quakes (HH 2,291, BH 118, EN 30), so every channel
  compared is broadband and none moved: held out 191 of 198 within 10% (96.5%), training 655 of
  674 (97.2%), all 33 quakes 846 of 872 (97.0%); within 2%, 76% held out and 87% over all 33.
  The pages now say "sideways broadband sensors".
