# UHSN: ideas for new apps, activities and Python notebooks

*Draft for discussion, 10 December 2026, for Dale Anderson and Cleat (DRI UHSN team), from Gus
Williams. Nothing here is decided. It follows the overview and the questions document ("UHSN
classroom activities by setup", activities E1–E14, S1–S18, R1–R8, P1–P6) sent on 24 November.*

## Bottom line

- **18 ideas for new apps and activities** (I1 to I18), on top of the 46 activities in the
  questions document. Seventeen work today with University of Utah and USGS data; five of those
  grow into school-Shake activities when the school data reach a DRI server; one needs new
  hardware.
- **We suggest starting with five.** All work today; one is small, four are medium.
  1. **I1 Warning Clock:** how many seconds of warning each school town would get from a
     Wasatch Front quake. Utah has no warning system, and every student asks.
  2. **I2 Aftershock Lab:** the 2020 Magna aftershocks, built as the catalog tool already
     proposed for E5 and E14, so one app serves three activities. Its club version is already
     a working prototype notebook.
  3. **I3 Shake Your School:** why quakes hurt some buildings and not others, with model
     buildings on a real Magna record.
  4. **I8 Template Hunter:** a "find more like this" button in the School Shake Viewer; the
     same button later runs Bus Detective (S4) and Signal Detective (S5) on the school's Shake.
  5. **I11 How Low Can We Hear?:** the smallest quake the schools could detect, mapped: what
     the school Shakes add to Utah's network.
- **Python notebooks** give clubs and the research track real research tools and their own
  code; classes stay in the browser. Two prototype notebooks are built and tested:
  **Aftershock Lab** (I2), which runs in the browser with no account, and **Find the school day
  in the noise** (with ObsPy, the seismologists' Python toolkit; the first step of I12).
- **No idea breaks our rules:** no data from Raspberry Shake's servers, no student accounts,
  browser-only in class.

### What we need from you

1. **Which ideas first?** In the table below, mark your top three 1, 2 and 3 in the
   Pick column, and yes, maybe or no for the others. A yes commits no one to a date. Your
   answers to the questions document still come first.
2. **Classes or clubs?** Should the ideas you pick serve regular science classes, clubs and the
   research track, or both? The table's "For" column is our guess; correct it where you
   disagree.
3. **Google accounts:** does each school give students Google (Workspace for Education)
   accounts, and is Google Colab switched on for them? Yes, no or don't know for each school is
   enough. It matters mainly for the second notebook; the first needs no account.
4. **A notebook trial:** which school, and which teacher, would try the Aftershock Lab notebook
   (about two class periods) with a club or an advanced class this school year?

## The 18 ideas at a glance

**Effort:** *small*, an add-on to an existing app; *medium*, a new investigation or small app;
*large*, a new app with new methods, a trained model or hardware. **For:** *class*, *club*
(clubs and the research track) or *both*. **●** our first five; **★** the science review's
first five. Details of each idea are in Appendix A.

| ID | Idea | What students find out | Effort | For | Pick |
| ------ | -------------------- | ------------------------------------ | ----------- | -------- | ------- |
| **A** | **Hazards and forecasts** | | | | |
| I1 | Warning Clock ● ★ | Seconds of warning each school town would get, and why some get none | Small | Class | |
| I2 | Aftershock Lab ● ★ | How fast Magna's aftershocks faded; forecast the next week and score it | Medium | Both | |
| I3 | Shake Your School ● ★ | Which buildings a real quake shakes most, and why (resonance) | Medium | Class | |
| I4 | Elastic Rebound Ledger | GPS shows Utah stretching; how long the Wasatch Fault takes to reload | Medium | Both | |
| I5 | Tides and the Quake Test | Why a Shake can't see the tides; whether tides trigger quakes | Small | Club | |
| I6 | Fluid Fingerprints | Whether the tiny quakes at Utah FORGE followed the pumped water | Medium | Club | |
| I7 | Where are Utah's faults awake? | Quakes against mapped faults, and how deep they go | Small | Class | |
| **B** | **Finding and sorting signals** | | | | |
| I8 | Template Hunter ● ★ | Repeats of one blast, aftershock or bus hidden in a day of records | Medium | Both | |
| I9 | Cepstrum of a Blast | Whether a blast was many charges fired in a row | Medium | Club | |
| I10 | Phase-picking AI ★ | Whether a neural network picks P and S as well as students and analysts | Large | Club | |
| I11 | How Low Can We Hear? ● | The smallest quake our schools could detect, mapped across Utah | Medium | Both | |
| I12 | Seismic Natural Experiments | How much of the noise is people, proven with snow days and closures | Medium | Both | |
| **C** | **Waves, rock and sources** | | | | |
| I13 | Fading Rock | Which region's rock carries shaking farther | Medium | Club | |
| I14 | How Big Is the Fault Patch? | The size of the slipped fault patch, from a quake's notes | Medium | Club | |
| I15 | Rolling Ground | How surface waves roll the ground, from a quake and from stomps | Medium | Both | |
| I16 | Tomography Toy | Hidden fast and slow rock, from arrival times alone | Large | Club | |
| I17 | Noise Interferometry | Two stations "hearing" each other through background noise | Large | Club | |
| I18 | Shockwave Hunter | Where a boom came from, with air-pressure sensors at several schools | Large | Club | |

### By effort and when they can start

"Works today" means with University of Utah and USGS data (setup E in the questions document);
"grows with school Shakes" means the same activity moves to the school's own Shake (setup S)
once its data reach a DRI server.

| Effort | Works today | Works today, grows with school Shakes | Needs new hardware |
| -------------- | ------------------------------ | ------------------------------ | -------------------------- |
| Small | I1, I5, I7 | | |
| Medium | I2, I3, I4, I6, I9, I13, I14 | I8, I11, I12, I15 | |
| Large | I16, I17 | I10 | I18 |

### Where they would live

Most ideas fit apps we have or already plan, so they add investigations rather than new apps:

- **The catalog tool** (proposed for E5 and E14): I2, I5, I7, and the class version of I4.
- **Quake Explorer** (new investigations): I13, I14 and I15, and I9 after a notebook.
- **School Shake Viewer:** I8. **School Pulse** (next to be built): I12. **Quake Waves:** I1.
- **New apps:** I3, I11, and I18 if schools get air-pressure Shakes.
- **Notebooks:** the two prototypes are I2's club version and the first step of I12. I10, I6
  and I17 start as notebooks, as do the real-data parts of I4, I14 and I16 (a made-up-grid app
  first for I16).

## Why these five

The science review that proposed 17 of the ideas (an independent check of our apps' physics, 4
December 2026) recommended **I1, I2, I3, I8 and I10**. We agree with four and swap one:

- **I11 How Low Can We Hear?** comes in. It answers the question the network exists for, what
  the school Shakes add. It works today on the stand-ins, reuses the magnitude and noise code,
  and becomes S9 (Our Shake vs the pros) and research project D when school data arrive.
- **I10 Phase-picking AI** becomes a later club notebook rather than an app. The trained
  pickers are small and openly licensed ("What we checked"), but they expect three directions
  of motion, and we don't yet know whether each school's Shake records one or three. A notebook
  tests that quickly, before anyone builds a browser version.
- **I7** is ours, not the review's: a small catalog-tool investigation that gives the plate
  tectonics standard (ESS.2.3) a second activity; only E1 has it today.

Three of the five need small code fixes first, which the review also asked for: I2 and I11 a
standard b-value fit and a stated completeness magnitude (the Aftershock Lab notebook already
does both), and I8 the improved test for clipped records.

## Python notebooks

A notebook is a page of text, Python code and results (numbers, plots) that a student reads,
runs and changes step by step. Our plans have always had notebooks for the research track (the
overview's Appendix E). A separate plan (`planning/plan-notebooks.md`) covers how to offer them
on our site, with two prototype notebooks built and tested; this section says what notebooks are
for and which come first.

**The first two notebooks:**

1. **Aftershock Lab**, the club version of I2: the 2020 Magna sequence's completeness
   magnitude, b-value and decay, and next-day forecasts that students score. It needs only
   numpy and matplotlib, so it runs in the browser on our site with no account (JupyterLite),
   as well as in Colab or Binder. The I2 app stays for classes.
2. **Find the school day in the noise**, close to the first step of I12: ObsPy downloads a
   week of a station's records, removes the instrument's response, and gives hourly noise and
   spectra; students find when the working day starts and ends. It practices on HEB, a station
   near Heber City, because the stand-in stations sit on quiet mountainsides, and it can read a
   school's own Shake once school data reach DRI. It runs in Colab or Binder.

**What a notebook adds:** real research tools (ObsPy reads every seismic format, fetches data
from EarthScope and the USGS and corrects for the instrument; SeisBench runs trained pickers);
students' own code, every step visible and changeable; weeks of data and dozens of stations,
beyond what a page can load; and figures for a poster or a science fair. The browser apps stay
the default in class; no class activity will depend on a notebook.

**Better as notebooks, after those two:** I17 (weeks of data); I10 (a test before any browser
build); I6, I9 and I14 (fits students should see and adjust); I4 (GPS downloads); the real-data
half of I16; the club half of I5 and the rest of I12. Two more fit no app: **"Our Shake in Python"** (open a day file
from the school's Shake, filter it, compare it with the nearest University of Utah station) and
the overview's four **research projects**.

**Ways to run a notebook:**

| Way | Student account | Runs where | ObsPy | Main limit |
| ---------------- | -------------- | ------------------ | --------- | -------------------------------------- |
| Google Colab | School Google account | Google's servers | Yes | The district must switch Colab on for students; Google has extra rules for under-18s |
| JupyterLite | None | Inside the browser, from our site | No | Fewer packages (numpy, scipy, matplotlib, pandas; enough for notebook 1); the first visit downloads about 30 MB from our site and cdn.jsdelivr.net, so school filters must allow both; work saved only in that browser |
| Binder | None | A free shared service | Yes | Slow start; stops after 10 idle minutes; 1–2 GB; 100 users at once; capacity dropped in 2025 |
| Local install | None | Anaconda on a club computer | Yes | An install IT must allow; not on Chromebooks |
| DRI JupyterHub (later) | None (temporary users) | A DRI server | Yes | DRI runs it; open to anyone with the link |

We create no accounts. Colab uses the school's own Google accounts, so whether students may use
it is the district's call (question 3). Students' work stays in their own account or browser;
we collect nothing.

## The rules every idea keeps

- **No data from Raspberry Shake's servers.** School-Shake ideas (I8, I11, I12, I15, I18) read
  our own Shakes, through the DRI server or a day file from the Shake; no page shows other
  people's Shakes.
- **No student accounts or personal information** (Utah rule R277-487): answers stay on the
  student's device; notebooks run without our accounts.
- **Browser-only in class;** notebooks are for clubs, the research track and advanced students.
- **Installed Shakes stay put:** campus parts move the source, never the Shake. Every page
  credits its data (University of Utah, USGS, and FORGE, GPS or fault maps where used).

## What we checked

The review marked four facts "verify"; we checked them and two more. Links and dates are in the
project's source log (`planning/ideas-sources.md`); the main sources are the
[ShakeAlert FAQ](https://www.shakealert.org/faq/), Kilb and others (2023),
[Evaluating an earthquake early warning system in Utah](https://central.scec.org/node/55284),
the [FORGE 2024 catalogs](https://www.osti.gov/biblio/2455012), the Raspberry Shake manual's
[Raspberry Boom page](https://manual.raspberryshake.org/boom.html),
[Rohay (1999)](https://www.osti.gov/biblio/15002440), and the
[PhaseNet](https://github.com/AI4EPS/PhaseNet),
[EQTransformer](https://github.com/smousavi05/EQTransformer) and
[SeisBench](https://github.com/seisbench/seisbench) code.

| Fact | What we found | Status |
| ------------------------ | ------------------------------------------------------------ | ------------------ |
| Phase-picker licenses (I10) | PhaseNet, EQTransformer and GPD: MIT, with trained weights included and no separate weights license. SeisBench: GPL-3.0, each model's weights under its own license. Browser engines ONNX Runtime Web (MIT) and TensorFlow.js (Apache 2.0) run on a Chromebook's processor. Models are 3–5 MB. No browser version found | Verified; each weights file's own terms still to read |
| FORGE catalog public (I6) | The 2022 and 2024 stimulation catalogs are published through the Department of Energy (OSTI, Geothermal Data Repository); 2024 includes injection conditions | Published; format, license and counts not read |
| RS&BOOM needs (I18) | Level, in its case, one air port open; a tube to the outside helps indoors; wind noise is the main problem; infrasound 0.05–20 Hz; timing ±10 ms | Verified (manual); sensitivity not found |
| Ripple-fire delays (I9) | 17–42 ms between holes, 30–100 ms or more between rows; most common in one study, 25 and 84 ms; at a distance, 2–3 shots 80–150 ms apart, with bumps mainly below 10 Hz | Partly: some sources read as abstracts only |
| Early warning in Utah (I1) | ShakeAlert covers California, Oregon and Washington; the 2023 Wasatch Front study estimated 15–30 s before noticeable shaking and an alert every 2–3 years | Verified |
| Sensors to locate a boom (I18) | Three fix position and time (geometry); no published guide to their spacing found | Not verified |

## Appendix A: The ideas in detail

Each entry opens with the driving question in students' words, then gives what students do, the physics and
math, the setup and data, effort, audience, the activities it extends, Utah standards (†: not
yet in the website's crosswalk; Appendix D) and risks.

### A. Hazards and forecasts

#### I1 Warning Clock ● ★

*"If a big quake hits Salt Lake City, how many seconds of warning would Nephi get, and why
would people near the quake get none?"*

- **Students:** click a quake on a Utah map; watch P reach the nearest stations, the alert go
  out and S sweep toward the schools; add stations and watch the blind zone shrink.
- **Physics and math:** $T = D/V_S - (r/V_P + t_d)$: S's travel time minus the time for P to
  reach the nearest station and for the alert to go out (Figure 1).
- **Setup** E · **Data** station positions and the apps' wave speeds · **Effort** small ·
  **For** class · **Extends** E2, E1, E14 · **Standards** ESS.2.6†, ESS.4.1, PHYS.4.1, GEOL.5.2†
- **Risks:** it times S, not the strongest shaking, so real warnings are shorter. Utah has no
  warning system (ShakeAlert covers California, Oregon and Washington); a 2023 Wasatch Front
  study estimated 15–30 s before noticeable shaking, which students can compare with their own.

![Figure 1. Seconds of warning before S in a simple model: a quake 10 km under Salt Lake City, the apps' wave speeds, an alert 4 s after P reaches the first station. The school towns get 30 to 56 s; within about 16 km of the epicenter (29 km with sparse stations) there is none.](img/ideas-warning-clock.png)

#### I2 Aftershock Lab ● ★

*"After the Magna quake, how fast did the aftershocks die down, and could we have forecast
tomorrow's?"*

- **Students:** count the 2020 Magna aftershocks by day and by magnitude; forecast the next week
  from the first days; score the forecast.
- **Physics and math:** Omori–Utsu decay $n(t) = K/(t+c)^p$ (the rate roughly halves each time
  the elapsed time doubles); Gutenberg–Richter with a maximum-likelihood b-value (about ten
  times fewer quakes per magnitude step); first, the magnitude above which the catalog is
  complete.
- **Setup** E · **Data** the USGS catalog (the prototype notebook reads 2,533 quakes within
  20 km of the mainshock) · **Effort** medium (the club notebook exists) · **For** both ·
  **Extends** E14, E11, E5 · **Standards** ESS.4.1, CS 9/10.DA.3, CS 11/12.DA.1
- **Risks:** the catalog misses small aftershocks in the first hours; classes need a guided
  version. Say "forecast", never "prediction".

#### I3 Shake Your School ● ★

*"Why are some buildings hurt in an earthquake and others not, and which of ours would the
Magna quake have shaken most?"*

- **Students:** stand model buildings (weights on springs) on a real Magna record; see which
  sway most; draw the response spectrum; estimate their gym's period (roughly 0.1 s per story);
  add damping.
- **Physics and math:** $\ddot{x} + 2\zeta\omega_0\dot{x} + \omega_0^2 x = -a_g(t)$, stepped
  through time; at resonance the sway reaches about $1/(2\zeta)$ times the ground's (ten times
  at 5% damping).
- **Setup** E · **Data** one or two unclipped strong-motion records of Magna, stored with the
  site · **Effort** medium · **For** class · **Extends** Build a Wiggle, R4, R7, P4 ·
  **Standards** PHYS.4.1, PHYS.1.1†, ESS.2.6†, GEOL.5.2†
- **Risks:** real buildings are not single springs; the page must not seem to rate a real
  school building's safety.

#### I4 Elastic Rebound Ledger

*"If the land under Utah is slowly stretching, how long does the Wasatch Fault take to store up
a big quake?"*

- **Students:** fit years of GPS positions across the Wasatch Front to get each station's speed;
  the difference is the stretching rate; divide one big quake's slip by it and compare with the
  time between big quakes found in trenches.
- **Physics and math:** $x(t) = x_0 + vt$ plus a yearly wobble; strain rate = speed difference
  ÷ distance; time between quakes ≈ slip ÷ slip rate.
- **Setup** E · **Data** open GPS time series saved as a small file; Utah Geological Survey
  fault studies · **Effort** medium · **For** both · **Extends** E14 · **Standards** ESS.2.3,
  GEOL.3.3, ESS.4.1, CS 11/12.DA.1
- **Risks:** many faults share the stretching, so the answer is a range, not a date; the GPS
  providers' terms need checking.

#### I5 Tides and the Quake Test

*"The Moon lifts the ground twice a day. Why can't our Shake see it, and does it set off
quakes?"*

- **Students:** compute the tidal pull and what a Shake's sensor feels at that slow rate; test
  whether Utah quakes favor one phase of the tide, after removing aftershocks.
- **Physics and math:** tidal acceleration $2GM_{\text{Moon}}R/d^3 \approx 1.1\times10^{-6}$
  m/s²; at a 12.4-hour period a 4.5 Hz sensor responds about $10^{-11}$ as strongly as usual;
  the Schuster test, $p = e^{-R^2/N}$.
- **Setup** E · **Data** the USGS catalog; tide phase computed in the browser · **Effort**
  small · **For** club · **Extends** E14, I2 · **Standards** PHYS.3.1†, PHYS.4.1, CS 11/12.DA.1
- **Risks:** the likely answer is "no clear effect", a sound result teachers should expect.

#### I6 Fluid Fingerprints (Utah FORGE)

*"When engineers pumped water deep under Milford for a geothermal reservoir, did the tiny
quakes follow the water?"*

- **Students:** map the Utah FORGE stimulation quakes stage by stage; plot distance from the
  well against time since pumping began; fit the cloud's edge.
- **Physics and math:** pressure spreads by diffusion, so the edge grows as
  $r(t) = \sqrt{4\pi D t}$; $D$ says how easily water moves through the rock.
- **Setup** E · **Data** the published 2022 and 2024 FORGE catalogs (2024 with injection
  conditions) · **Effort** medium · **For** club · **Extends** E14, E5 (quakes people cause) ·
  **Standards** ESS.4.1, ESS.4.3†, CS 11/12.DA.1
- **Risks:** the catalogs' format, license and credit are still to read; we should tell the
  FORGE and University of Utah teams. A study of the 2022 stimulation suggests the rock opened
  as a crack, so the simple fit may fail: worth discussing.

#### I7 Where are Utah's faults awake? (new in this document)

*"Do Utah's quakes line up with its mapped faults, and how deep do they go?"*

- **Students:** map decades of quakes over the mapped young faults; draw a cross-section across
  the Wasatch Front and see where quakes stop with depth; find quakes on no mapped fault.
- **Physics and math:** a stretching crust breaks on normal faults; the cold upper crust breaks
  while warmer rock below flows; cross-sections.
- **Setup** E · **Data** the USGS catalog; USGS and Utah Geological Survey maps of young
  (Quaternary) faults · **Effort** small · **For** class · **Extends** E1, E14 ·
  **Standards** ESS.2.3, GEOL.3.2, GEOL.3.3, CS 9/10.DA.3
- **Risks:** depths can be off by kilometers far from stations, and many quakes sit on no mapped
  fault: honest results to discuss.

### B. Finding and sorting signals

#### I8 Template Hunter ● ★

*"Does the same quake, blast or bus happen again and again, and can we find the ones nobody
noticed?"*

- **Students:** mark one event; the app slides it along a day of records and scores the
  likeness at each moment; students set a threshold, check finds by eye and count hits, misses
  and false alarms.
- **Physics and math:** normalized cross-correlation (−1 to 1); a threshold from the spread of
  scores; events match only if their sources lie within about a quarter wavelength of each
  other.
- **Setup** E, then S · **Data** day-long records, which the School Shake Viewer loads; the
  site's stacking code has the cross-correlation · **Effort** medium · **For** both ·
  **Extends** E12, E5, S4, S5 · **Standards** CS 9/10.AP.1†, CS 11/12.DA.1, ESS.4.1, PHYS.4.1
- **Risks:** a whole day is heavy for a Chromebook (it needs the fast FFT method); clipped
  records and machine noise give false matches.

#### I9 Cepstrum of a Blast

*"Can a seismogram show that a blast was many small charges set off in a row?"*

- **Students:** compare spectra of quakes and mine blasts; find evenly spaced bumps in a blast's
  spectrum; the cepstrum turns the spacing into one peak at the delay.
- **Physics and math:** a source repeated after a delay $\tau$ puts bumps every $1/\tau$ Hz;
  the cepstrum (the spectrum of the log spectrum) peaks at $\tau$.
- **Setup** E · **Data** University of Utah records of labeled Utah blasts · **Effort** medium ·
  **For** club · **Extends** E5, E7, research project A · **Standards** PHYS.4.1, PHYS.4.4†,
  ESS.4.1, CS 11/12.DA.1
- **Risks:** records hold notes only up to 50 Hz, and far away the bumps show mainly below
  10 Hz. Delays between holes (often 17–42 ms) put bumps 24–59 Hz apart, out of reach; delays
  between rows (about 80–150 ms) give 7–12 Hz, which can show. Layered ground makes bumps too.

#### I10 Phase-picking AI ★

*"Can a neural network pick P and S as well as you, or as well as the professionals?"*

- **Students:** run a trained picker on records they picked by hand; compare it with their
  picks, a simple trigger and the analysts'; score precision and recall; find where it fails.
- **Physics and math:** the network gives each moment a probability of P, S or noise; a
  threshold turns that into picks.
- **Setup** E, then S · **Data** three-direction records and analyst picks the apps already
  use · **Effort** large · **For** club · **Extends** E12, E1, research project B ·
  **Standards** CS 11/12.DA.1, CS 9/10.AP.7†, PHYS.4.1 (Utah has no computer science standard
  on artificial intelligence)
- **Risks:** the best-known pickers expect three directions at 100 readings a second; a
  one-direction Shake is untested. We found no browser version. It must not replace students'
  own picking.

#### I11 How Low Can We Hear? ●

*"What is the smallest quake our schools could detect, and where in Utah could one hide?"*

- **Students:** measure each station's noise in a quiet hour; turn it into the smallest
  magnitude that would stand out at each distance (Richter's curve, from the magnitude page);
  map it with and without the school Shakes; compare with the catalog.
- **Physics and math:** detected when the swing beats the noise by a set factor at enough
  stations: $M_{\min}(r) = \log_{10}(\text{SNR}\times A_{\text{noise}}) - \log_{10}A_0(r)$.
- **Setup** E, then S · **Data** noise levels the site computes, station positions, the
  catalog; later our own Shakes' noise · **Effort** medium · **For** both · **Extends** S9, E11,
  S3, research project D · **Standards** ESS.4.1, PHYS.4.1, CS 9/10.DA.3, CS 11/12.DA.1
- **Risks:** a Shake in a busy school is noisy by day, so the answer changes by the hour (a
  lesson in itself); the model is simpler than real detection.

#### I12 Seismic Natural Experiments

*"How much of our seismometer's noise is people, and can we prove it rather than just see it?"*

- **Students:** pick a natural experiment (a snow day, spring break, the clock change, the March
  2020 school closures); compare noise before and after at a town station and at a control
  station far from people; resample days for a confidence range.
- **Physics and math:** difference-in-differences; bootstrap intervals; a wind turbine's tone =
  blades × rpm ÷ 60.
- **Setup** E, then S · **Data** hourly noise levels, which School Pulse needs anyway; the
  second prototype notebook computes them with ObsPy ·
  **Effort** medium · **For** both · **Extends** E4, S3, S6 · **Standards** CS 11/12.DA.1,
  CS 9/10.DA.3, PHYS.4.1
- **Risks:** weather and other events confound. Utah's schools closed on 16 March 2020, two days
  before the Magna quake filled the same weeks with aftershocks: a lesson in confounding.

### C. Waves, rock and sources

#### I13 Fading Rock

*"Does the rock under the Colorado Plateau carry shaking farther than the rock under the Basin
and Range?"*

- **Students:** measure how a quake's high notes fade with distance east and west of the Wasatch
  Front; compare the rates; time how fast the record's tail (the coda) dies.
- **Physics and math:** beyond spreading, waves lose a fraction of their energy each cycle:
  $\ln(A\,r)$ falls with slope $-\pi f/(Qv)$; the coda dies as $t^{-1}e^{-\pi f t/Q_c}$. Only
  comparisons are reliable.
- **Setup** E · **Data** University of Utah records of quakes seen by many stations ·
  **Effort** medium · **For** club · **Extends** E11, E7 · **Standards** PHYS.2.1, PHYS.4.1,
  ESS.2.2, CS 11/12.DA.1
- **Risks:** each station's ground adds scatter, so it needs many stations; faulty channels
  (SUU's vertical) must be left out.

#### I14 How Big Is the Fault Patch?

*"Can a quake's notes tell us how big a patch of fault slipped?"*

- **Students:** measure a quake's spectrum at several stations, corrected for fading; find the
  corner where it bends down; turn it into the patch's size; compare small and larger quakes.
- **Physics and math:** Brune's model $\Omega(f) = \Omega_0/(1 + (f/f_c)^2)$; radius
  $r \approx 0.37\,\beta/f_c$; stress drop $\Delta\sigma = 7M_0/(16r^3)$.
- **Setup** E · **Data** University of Utah broadband records of quakes from about M2.5 ·
  **Effort** medium · **For** club · **Extends** E7, E11, Quake Explorer E · **Standards**
  PHYS.4.1, PHYS.2.1, GEOL.3.3, CS 11/12.DA.1
- **Risks:** the path and the ground under each station bend spectra too, so sizes are good to a
  factor of two or three; small quakes' corners lie above 50 Hz, out of reach.

#### I15 Rolling Ground

*"Does the ground roll like an ocean wave when a surface wave passes?"*

- **Students:** watch the ground's path in a distant quake's surface waves (an ellipse, rolling
  backward at the top); measure the up-down to sideways ratio and lag; at school, stomp at
  measured distances from a three-direction Shake.
- **Physics and math:** Rayleigh waves travel at about 0.92 of the S speed; on uniform ground
  the up-down motion is about 1.5 times the sideways and a quarter cycle out of step.
- **Setup** E; S or R with a three-direction Shake (the source moves, never the Shake) ·
  **Data** three-direction records · **Effort** medium · **For** both · **Extends** E10, R1, R7
  · **Standards** PHYS.4.1, ESS.2.2
- **Risks:** it needs three-direction sensors, and each school's model is still unknown; near a
  stomp several wave types mix, so the campus part needs a trial.

#### I16 Tomography Toy

*"Can arrival times alone reveal hidden blocks of fast and slow rock?"*

- **Students:** on a made-up grid, hide blocks, send rays and solve for the blocks from the
  times; test what a station layout can see (a checkerboard test); then try real Utah picks.
- **Physics and math:** $t_i = \sum_j l_{ij}s_j$ (path length × slowness), solved by repeated
  small corrections (the Kaczmarz method).
- **Setup** E · **Data** analyst picks the apps already read · **Effort** large (the made-up
  grid alone: medium) · **For** club · **Extends** E8, E9 · **Standards** ESS.2.2, GEOL.3.1,
  CS 9/10.AP.1†, CS 11/12.DA.1
- **Risks:** with few stations, real results are easy to over-read; the made-up grid carries
  most of the teaching.

#### I17 Noise Interferometry

*"Can two seismometers hear each other with no quake at all, just from background noise?"*

- **Students:** cross-correlate and stack days of noise at two stations; a wave appears
  traveling between them; measure its speed and its changes through the seasons.
- **Physics and math:** averaged long enough, the cross-correlation of scattered noise
  approaches the wave one station would send the other.
- **Setup** E · **Data** weeks of continuous broadband records, hundreds of megabytes ·
  **Effort** large · **For** club · **Extends** "Beyond one seismogram" (cross-correlation),
  E6 · **Standards** PHYS.4.1, ESS.2.2, CS 11/12.DA.1
- **Risks:** heavy data and computing (a notebook, not an app); a Shake's 4.5 Hz sensor hears
  the 0.2 Hz ocean hum poorly.

#### I18 Shockwave Hunter

*"Where did that boom come from, from the air waves alone?"*

- **Students:** with air-pressure sensors at three or more schools, time a boom at each and
  locate it, as in Quake Locator but with the speed of sound; correct for temperature and wind;
  discuss why a jet's boom sweeps along a line.
- **Physics and math:** arrival-time differences give hyperbolas that cross at the source;
  $c \approx 331.3 + 0.606\,T$ m/s ($T$ in °C), plus or minus the wind; three sensors fix
  position and time, a fourth checks.
- **Setup** S or R, with Raspberry Shake & Boom units (a vertical sensor plus an air-pressure
  sensor) · **Data** our own Shakes only, never Raspberry Shake's servers · **Effort** large ·
  **For** club · **Extends** R8, S6, research project A · **Standards** PHYS.4.1, CS 11/12.DA.1
- **Risks:** we may not have the hardware (each school's model is still open). Indoors the air
  sensor hears doors and heating, so it needs a tube to the outside; wind is its worst noise;
  over tens of kilometers the air's layers bend sound.

## Appendix B: What exists today

On the website, <https://gus-p-williams.github.io/utahshake/>, in any browser, with no install
and no accounts:

- **[Quake Locator](https://gus-p-williams.github.io/utahshake/apps/wave-race/)** (E1): pick P
  and S at stations near the schools, find the quake, compare with the University of Utah.
- **[Quake Explorer](https://gus-p-williams.github.io/utahshake/apps/quake-explorer/)**: four
  investigations on real records: rock speed (E9), notes and sound (E7), ground motion (E10), a
  quake far away (E8).
- **[Quake Waves](https://gus-p-williams.github.io/utahshake/apps/quake-waves/)** (E2), a
  cartoon of P and S, and **[Build a Wiggle](https://gus-p-williams.github.io/utahshake/apps/build-a-wiggle/)**,
  sine waves and their spectrum.
- **In development, being tested by us:**
  [Quake Explorer E](https://gus-p-williams.github.io/utahshake/apps/quake-explorer/#e)
  (magnitude, E11), the
  [School Shake Viewer](https://gus-p-williams.github.io/utahshake/apps/shake-viewer/) (a day of
  one seismometer, with the class's notes) and
  [Phone Bench](https://gus-p-williams.github.io/utahshake/apps/phone-bench/) (phone trial T1).
- Ten [science pages](https://gus-p-williams.github.io/utahshake/theory/), now with
  [magnitude](https://gus-p-williams.github.io/utahshake/theory/magnitude/) and
  [Beyond one seismogram](https://gus-p-williams.github.io/utahshake/theory/plots/), and six
  [activity cards](https://gus-p-williams.github.io/utahshake/teachers/). School Pulse (E4, S3)
  is the next app.

## Appendix C: Where the review's ideas went

The review numbered its ideas 1 to 17: 1 Warning Clock → I1; 2 Aftershock and b-value Lab → I2;
3 Shake Your School → I3; 4 Template Hunter → I8; 5 Cepstrum of a Blast → I9; 6 Phase-picking
AI → I10; 7 How Low Can We Hear? → I11; 8 Shockwave Hunter → I18; 9 Rolling Ground → I15;
10 Seismic Natural Experiments → I12; 11 Noise Interferometry → I17; 12 Fading Rock → I13;
13 How Big Is the Fault Patch? → I14; 14 Fluid Fingerprints → I6; 15 Elastic Rebound Ledger →
I4; 16 Tomography Toy → I16; 17 Tides and the Quake Test → I5. I7 is new here.

## Appendix D: Standards codes not yet on the website

Marked † in Appendix A; shortened from the Utah SEEd standards and the Utah computer science
standards (2019). The website's crosswalk says "GEOL.3.x"; the exact Geology codes are GEOL.3.1
(Earth's interior), GEOL.3.2 (plate tectonics, including earthquake patterns) and GEOL.3.3
(stresses in the crust, fault types).

| Code | What it asks |
| ------------ | ------------------------------------------------------------------------------ |
| ESS.2.6 | Evaluate design solutions that reduce the effects of natural disasters, such as earthquakes, on humans |
| ESS.4.3 | Evaluate design solutions for developing, managing and using energy and mineral resources |
| PHYS.1.1 | Relate the net force on an object to its change in motion (Newton's second law) |
| PHYS.3.1 | Use Newton's law of gravitation to compare the scale of gravitational and electric fields |
| PHYS.4.4 | Explain the stability of digital transmission and storage of information, including the limits sampling rates set |
| GEOL.5.2 | Evaluate design solutions that mitigate geologic hazards, minimize damage and preserve life |
| CS 9/10.AP.1 | Design algorithms to solve computational problems, combining original and existing ones |
| CS 9/10.AP.7 | Iteratively evaluate and refine a computational artifact's performance and reliability |
