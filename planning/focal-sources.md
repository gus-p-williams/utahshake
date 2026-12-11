# Sources for the focal-mechanism plan

The source log (constraint 5, D28) for session P9-focal, 2026-12-10. It covers the facts in
`planning/plan-focal.md` and its four figures, `planning/img/focal-*.png`.

All accessed 2026-12-10. Marks:

- **[read]**: a primary page, abstract or full text read in this session (by a research
  subagent, which quoted the passages back; nothing taken from memory). "Abstract" means only
  the abstract was read;
- **[cited only]**: known only from another source's citation or a table of contents;
- **[ours]**: our own check, in `tools/focal-check/` (method in each script's header; printed
  results in `tools/focal-check/out/*.txt`);
- **not read**: we looked and could not read it, with the reason.

Publishers that refused automated fetches (HTTP 403) this session: Wiley/AGU, pubs.usgs.gov
pages, ESSOAr, MIT OpenCourseWare. Abstracts of those papers were read through the Crossref API.

## 1. Data: what ComCat holds for Utah

| Fact (plan) | Source | Quote or value |
| --- | --- | --- |
| UUSS analysts' P picks in ComCat carry a first-motion polarity (positive, negative, undecidable) and an onset (impulsive, emergent); each arrival carries the azimuth, distance and takeoff angle from UUSS's location | **[read]** USGS ComCat, phase-data product (source UU), QuakeML, e.g. event uu80162166: https://earthquake.usgs.gov/product/phase-data/uu80162166/uu/1796071333720/quakeml.xml | Pick at MSU: `<onset>impulsive</onset> <polarity>negative</polarity> <evaluationMode>manual</evaluationMode>`; its arrival: `<azimuth>21.57</azimuth> <distance>0.2392</distance> <takeoffAngle><value>96</value></takeoffAngle>` |
| 52 quakes, 1,740 P picks, 1,096 with a polarity (63%); counts per sample quake (Junction 7 up, 4 down; Magna 38 up, 11 down; Kenilworth 0 up, 17 down; and others) | **[ours]** `tools/focal-check/polarities.py`, `out/polarities.txt` | The five Quake Explorer Utah samples, the Kanosh pair, and every Utah-box quake with a mechanism from 2019 to 10 Dec 2026 |
| 131 Utah-box quakes (lat 36.75–42.5°, lon −114.25 to −108.75°) with a "moment-tensor" or "focal-mechanism" product, 1989–2026; ComCat's preferred one is a UUSS moment tensor (TDMT) for 110; no first-motion mechanism stated as such; W-phase for 3 | **[ours]** `tools/focal-check/mechanisms.py` (ComCat FDSN event service, `producttype=`), `out/mechanisms.txt`, `out/utah-mechanisms.json` | Classes of the preferred mechanism: normal 67, oblique 35, strike-slip 27, reverse 2 (from the plunges of the P, T and B axes: P ≥ 60° normal, T ≥ 50° reverse, B ≥ 60° strike-slip; after Frohlich 1992, not read here) |
| 66 of the 67 normal-faulting quakes stretch (T axis) within 45° of east–west; 106 of 126 outside the coal fields | **[ours]** same | T-axis trends 60–120° for 61 of the 67 |
| UUSS moment tensors in ComCat give the tensor and the principal axes, not the nodal planes; USGS products give the planes | **[read]** ComCat event detail GeoJSON and the UU moment-tensor QuakeML (uu60363602, uu80129556) | UU products: `tensor-mrr` … `t-axis-azimuth`, `p-axis-plunge`, `percent-double-couple`; no `nodal-plane-*`; the QuakeML has `principalAxes`, no `nodalPlanes`. Our planes come from the tensor (ObsPy `mt2plane`) |
| UUSS sends moment tensors but no first-motion focal mechanisms to ComCat; the few "focal-mechanism" products in the box are Global CMT double couples copied by the USGS and Nevada network (NN) mechanisms whose method is not stated | **[read]** ComCat products (codes and QuakeML), checked by the research subagent over a slightly larger box (141 events) and by `mechanisms.py` | Global CMT: 1989 Salina M5.2, 1992 St. George M5.9, 2010 Randolph M4.9 (codes `gcmt…`); NN: 2017 near Veyo M2.1, 2019 near Enterprise M3.8 |
| Research subagent's independent count over a larger box (36.5–42.5°, −114.5 to −108.5°): 141 events; normal 71, strike-slip 28, oblique 40, reverse 2; 127 of 138 near-horizontal T axes trend 060–150° | **[ours]** (subagent's own computation from ComCat) | Agrees with ours to within the box difference |

## 2. Magna, 18 March 2020

| Fact (plan) | Source | Quote or value |
| --- | --- | --- |
| Three moment tensors and their planes: UUSS TDMT 182/34/−52 and 319/64/−112 (95% double couple; planes computed from the tensor); USGS W-phase Mww 5.7 325/29/−114 and 172/63/−77; USGS regional Mwr 5.6 178.5/38/−63 and 326/56/−110 | **[read]** ComCat event uu60363602, moment-tensor products uu60363602_mt1, us_60008hqt_mww, us_60008hqt_mwr | As listed; ComCat's preferred product is UUSS's (weight 157 against 68 and 8) |
| Aftershocks (ComCat, M0.5+, within 15 km, to 31 Dec 2020; 1,833 quakes) fit a plane striking 168° and dipping 22–26° toward the west; UUSS's 34° W plane is 14° from it, USGS Mwr's 38° W plane 17°, the W-phase planes 42° and 50° | **[ours]** `tools/focal-check/magna_aftershocks.py`, `out/magna-aftershocks.txt` | Routine UUSS locations, not relocated: depths can be off by kilometers |
| The mainshock slipped on a shallow (30–35°) west-dipping fault at about 9–12 km, the Wasatch fault's deep, curved (listric) part | **[read: abstract]** Pang, G., Koper, K. D., Mesimeri, M., Pankow, K. L., et al. (2020). Seismic analysis of the 2020 Magna, Utah, earthquake sequence: Evidence for a listric Wasatch fault. *Geophysical Research Letters* 47(18), e2020GL089798. https://doi.org/10.1029/2020GL089798 | "resolve oblique‐normal slip on a shallow (30–35°) west‐dipping fault at ~9‐ to 12‐km depth"; near-surface "steep dip (~70°) … support a curved, or listric, fault shape". How they chose the plane: not read (paywall; the preprint refused the fetch) |
| GPS and InSAR: slip on a shallowly west-dipping plane, perhaps the down-dip Wasatch fault | **[read: abstract]** Pollitz, F. F., Wicks, C. W., and Svarc, J. L. (2021). *Seismological Research Letters* 92(2A), 741–754. https://doi.org/10.1785/0220200312 | "predominantly normal slip, distributed on a shallowly west-dipping plane, possibly augmented by afterslip on a steeply northeast-dipping plane"; "may have occurred on the down-dip extension of the Wasatch fault" |
| Geology: a gently dipping part of the Salt Lake City segment; aftershocks in the Saltair graben and West Valley fault zone | **[read: abstract]** Kleber, E. J., et al. (2021). Geologic setting, ground effects, and proposed structural model for the 18 March 2020 Mw 5.7 Magna, Utah, earthquake. *SRL* 92(2A), 710–724. https://doi.org/10.1785/0220200331 | "on a relatively gently dipping part of the Salt Lake City segment, with aftershocks concentrated in the Saltair graben and West Valley fault zone" |
| A later relocation disagrees about the fault's shape: some aftershocks on the steeper, east-dipping West Valley fault; a "minimally listric" Wasatch fault | **[read: abstract]** Wells, D., Lomax, A., Baker, B., Bartley, J., and Pankow, K. (2024). *Bulletin of the Seismological Society of America* 114(4), 1902–1919. https://doi.org/10.1785/0120230247 | Some aftershocks may lie on "the more steeply, eastward dipping, and poorly understood West Valley fault"; "a simpler, minimally listric Wasatch fault geometry, contrary to what has been previously proposed". 68 first-motion mechanisms |
| Hundreds of aftershock first-motion mechanisms, by hand and by machine learning | **[read: abstract]** Holt, M. M., Baker, B., Pechmann, J., Koper, K., and Farrell, J. (2021). Poster abstract, SSA Annual Meeting. https://seismosoc.secure-platform.com/a/solicitations/24/sessiongallery/385/application/6506 | "493 focal mechanisms; 71 are from MPFM and 422 are from MLFM"; manually picked nodal planes "generally strike north-south and have a median dip of 50°"; an eastern cluster unresolved by "a large number of first motion misfits" |
| Low-angle normal slip near the base of a listric range-bounding fault | **[read: abstract]** Wesnousky, S. G. (2021). *SRL* 92(2A), 755–772. https://doi.org/10.1785/0220200314 | "interpreted to represent low-angle normal slip near the base of a listric Wasatch range bounding fault" |
| No surface rupture | **[read: abstract]** Hiscock, A. I., et al. (2023). *Geology of the Intermountain West* 10, 113–129. https://doi.org/10.31711/giw.v10.pp113-129 | "No primary surface fault rupture was observed" |

## 3. Utah's stress and mechanisms in the literature

| Fact (plan) | Source | Quote or value |
| --- | --- | --- |
| Utah's moment tensor catalog, 1998–2011; mechanisms "ranging from normal to strike slip"; roughly east–west extension in northern and central Utah, turning to northwest–southeast in southwestern Utah, with more strike-slip and oblique mechanisms there | **[read]** Whidden, K. M., and Pankow, K. L. (2012). A catalog of regional moment tensors in Utah from 1998 to 2011. *SRL* 83(5), 775–783. https://doi.org/10.1785/0220120046 (full text from a Wayback copy of quake.utah.edu, 2019 snapshot; the current UUSS link returns 404; supplement not read) | "successful solutions for 44 of 63 events are obtained (70%)"; "T-axes indicate roughly east–west extension in northern and central Utah, with a rotation to northwest–southeast extension, perpendicular to the Basin and Range–Colorado Plateau boundary in southwestern Utah"; no percentages by type in the text |
| Mining-related implosive events in Utah's moment tensors (Crandall Canyon Mw 4.2; a Wyoming trona-mine roof fall) | **[read]** Whidden and Pankow (2012), as above | "implosive events can occur"; two events with significant isotropic parts |
| Whidden and Pankow (2016) is about mine collapses, not the catalog | **not read** (paywall) | Shear waves from isotropically dominated sources: Comparison of the 2013 Rudna, Poland, and 2007 Crandall Canyon, Utah, mine collapses. *BSSA* 106(2), 799–805. https://doi.org/10.1785/0120150179 |
| Older Utah stress summaries | **[cited only]** by Whidden and Pankow (2012): Arabasz, Burlacu and Pankow (2007), Utah Geological Survey Publ. 36, 237–253; Pankow, Arabasz and Burlacu (2009), UGS Publ. 38; Arabasz and Pechmann (2001), LLNL UCRL-CR-143772 | Not read |

## 4. Collapses in Utah's coal fields (Kenilworth)

| Fact (plan) | Source | Quote or value |
| --- | --- | --- |
| Crandall Canyon, 6 Aug 2007: every first motion down; an implosion, a shallow collapse | **[read: abstract and LLNL preprint]** Dreger, D. S., Ford, S. R., and Walter, W. R. (2008). Source analysis of the Crandall Canyon, Utah, mine collapse. *Science* 321(5886), 217. https://doi.org/10.1126/science.1157392 | First motions "all are initially down, or dilatational, indicative of an implosional source"; "a shallow underground collapse" |
| The same from UUSS; and in the Wasatch Plateau and Book Cliffs "at least 97%" of quakes are mining-related | **[read: via MSHA]** Pechmann, J. C., Arabasz, W. J., Pankow, K. L., Burlacu, R., and McCarter, M. K. (2008). *SRL* 79(5), 620–636. https://doi.org/10.1785/gssrl.79.5.620 (paywall), as quoted in MSHA's Crandall Canyon report, Appendix N: https://arlweb.msha.gov/fatals/2007/CrandallCanyon/AppendixN.pdf | First motion "was downward in all cases (Pechmann 2008)"; "at least 97% of the events have been identified as being related to mining activity" |
| Ford, Dreger and Walter (2008), the companion paper | **[read: one-line abstract]** *SRL* 79(5), 637–644. https://doi.org/10.1785/gssrl.79.5.637 | |
| The Kenilworth sample (uu80158051): all 17 analyst polarities down; our reading 19 of 21 clear first motions down; ComCat type "earthquake" | **[ours]** `polarities.py`, `first_motions.py` | Whether UUSS considers this event mining-related: **not checked** (a question for Gus/UUSS) |

## 5. First motions read from the records, and takeoff angles

| Fact (plan) | Source | Quote or value |
| --- | --- | --- |
| Clear first swings (peak ≥ 10 × noise, 1–10 Hz causal) at 19 of 33 picked stations (Junction), 53 of 54 (Magna), 21 of 30 (Kenilworth), 54 of 64 (West Valley City), 39 of 41 (south of Evanston); they agree with the analysts' polarities at 142 of 146 stations | **[ours]** `tools/focal-check/first_motions.py`, `out/first-motions.txt` | Waveforms: UU (doi:10.7914/SN/UU) via EarthScope FDSN; picks from ComCat |
| A grid search (strike, dip, rake every 5°) on those first motions lands 9–24° (median 13°) from UUSS's mechanism for Magna and 11° for West Valley City; south of Evanston's best fits span 2–54° | **[ours]** same | Kagan angle between double couples |
| UUSS's "Wasatch Front model": 3.4 km/s to 1.4 km, 5.9 to 15.5 km, 6.4 to 25.4 km, 7.5 to 42.0 km, 7.9 below; a Colorado Plateau model for stations on the Plateau; Vp/Vs 1.74; HYPOINVERSE | **[read]** UUSS, "Computation of UUSS Earthquake Locations: 1981–2012", https://quake.utah.edu/resources/location-computation-1981-2012/ | The model UUSS has used since 2012 (AQMS, HYPOINVERSE-2000) was not confirmed |
| Takeoff angles from flat layers, TauP (Utah layers on iasp91's mantle; plain iasp91) and a rim-only shortcut, against UUSS's own: polarities that fit the published mechanism 85.0%, 84.9%, 85.4% and 84.0%; UUSS's own angles 88.7% | **[ours]** `tools/focal-check/takeoff.py`, `out/takeoff.txt` | 869 polarities on 46 quakes; rays near a nodal plane left out |

## 6. Drawing beach balls; software and licenses

| Fact (plan) | Source | Quote or value |
| --- | --- | --- |
| Our drawing (lower hemisphere, equal area, r = √2 sin(i/2)) matches ObsPy's moment-tensor drawing (`plot_mt`) on 99.5–99.7% of pixels; ObsPy's strike/dip/rake drawing (`plot_dc`, used by `beach()` for a pure double couple) draws nodal planes as ellipses and differs on 2–4%; our P amplitude for a straight-down ray equals Mrr | **[ours]** `tools/focal-check/figures.py` (`check_against_obspy`), `out/beachball-check.json`; ObsPy 1.5.2 `obspy/imaging/beachball.py` (`plot_dc` builds the planes from `(90 - dip)` ellipses; line 464 of `plot_mt` uses `np.sqrt(2) * np.sin(takeoff / 2.)`) | Six mechanisms tested |
| ObsPy: LGPL-3.0; beach balls from strike/dip/rake or six tensor components; based on the MATLAB bb.m by Andy Michael, Chen Ji and Oliver Boyd | **[read]** ObsPy 1.5.2 docs and `LICENSE.txt`, file header of `beachball.py` | |
| Pyrocko beachball: GPL-3.0; projection 'lambert' (equal area) by default | **[read]** Pyrocko docs | |
| GMT `meca`: LGPL-3.0 or later since GMT 5; `-Sa` takes strike, dip and rake (Aki and Richards); compressional quadrants shaded | **[read]** GMT 6.7.1 docs | "By convention, the compressional quadrants… are shaded" |
| JavaScript: no maintained, permissively licensed beach-ball library. savage13/beachball (Leaflet plugin, LGPL-2.1, last commit Nov 2023); timofeevda/seismic-beachballs (Apache-2.0, last commit Sept 2017); hosein1122/beachball-js (MIT, July 2026, says it ports ObsPy's LGPL code, so its MIT license needs checking; its npm package is not found); kyleedwardbradley/focal-web (Three.js, no license). The npm name "beachball" is an unrelated Microsoft tool | **[read]** GitHub repositories and the npm registry | |
| seisplotjs (MIT; we vendor 3.3.0) reads QuakeML focal mechanisms and nodal planes but draws none | **[read]** seisplotjs 3.3.0 docs and source | |
| Textbook treatments of beach balls | **[cited only: tables of contents]** Shearer, P. M., *Introduction to Seismology*, 2nd ed. (2009), §9.3 "Radiation patterns and beach balls", p. 251, §9.3.1, p. 259; 3rd ed. (2019), §9.3, p. 246. Stein, S., and Wysession, M., *An Introduction to Seismology, Earthquakes, and Earth Structure* (2003), §4.2 "Focal mechanisms", p. 217 (search snippet only) | The radiation formula and sign conventions were **not read** in a book this session; ours are checked numerically against ObsPy (above) |
| FPFIT: the double couple that best fits first-motion polarities, by a two-stage grid search weighted by the theoretical P amplitude | **[read: overview pages]** Reasenberg, P., and Oppenheimer, D. (1985). USGS Open-File Report 85-739. https://doi.org/10.3133/ofr85739 | "a two-stage grid-search" |
| HASH: stable mechanisms that test sensitivity to errors in polarities and takeoff angles | **[read: USGS software page]** Hardebeck, J. L., and Shearer, P. M. (2002). *BSSA* 92(6), 2264–2276. https://doi.org/10.1785/0120010200; https://www.usgs.gov/node/279393 | "tests the solution sensitivity to possible errors in the first-motion input and the computed take-off angles" |

## 7. Teaching resources

| Resource | Source | What it is |
| --- | --- | --- |
| IRIS "Focal Mechanisms Explained" | **[read]** https://www.iris.edu/hq/inclass/animation/204 | Animation: from P first motions to beach balls for strike-slip, normal and thrust faults; "Intermediate"; CC BY 4.0 |
| IRIS "Investigating a Mine Collapse in Utah" | **[read]** https://www.iris.edu/hq/inclass/fact-sheet/investigating_mine_collapse | Crandall Canyon fact sheet; "Novice", 30 min; CC BY 4.0 |
| USGS "Focal Mechanisms… or 'Beachballs'" | **[read]** https://www.usgs.gov/programs/earthquake-hazards/focal-mechanisms-or-beachballs | General public; "every focal mechanism has two possible fault orientations" |
| PNSN "Focal Mechanisms" | **[read]** https://pnsn.org/education/seismology/focal-mechanisms | Plain language; "Upward (compressional) first motions are shaded dark" |
| SERC, Titus: focal mechanism sphere | **[read]** SERC/Carleton, SGT2012 activity 71588 | A see-through sphere with springs; undergraduate |
| SERC, Lewis: Slinky first motions | **[read]** SERC/Carleton, structure04 activity 4225 | College level |
| A paper cut-out beach-ball activity for high school | **not found** | Searched; none found |

## 8. Standards

| Claim | Source |
| --- | --- |
| GEOL.3.2 (plate tectonics, "Examples of evidence could include earthquake patterns"), GEOL.3.3 ("different stresses on the surface … fault types (normal, reverse, sinistral, dextral)") | **[read]** in session P6-ideas: `planning/ideas-sources.md`, "Utah standards" (Utah SEEd standards PDF) |
| ESS.2.3, ESS.4.1, PHYS.4.1, CS 9/10.DA.3, CS 11/12.DA.1 wording | The site's crosswalk, `docs/teachers/standards.md` |
