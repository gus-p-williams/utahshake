# Plan: beach balls and fault planes (focal mechanisms)

*Session P9-focal. Version 1, 2026-12-10, for Gus and M1-master; Cleat (DRI) suggested the
module. A planning study: nothing here is on the site, and nothing is a decision until Gus makes
it. Companions: the source log `planning/focal-sources.md`; the check scripts and their printed
results in `tools/focal-check/` (kept in the repo, not on the site: they are the reference
numbers and test fixtures for the build, section 6); five figures in `planning/img/focal-*.png`,
drawn by `tools/focal-check/figures.py` (D16). US spelling.*

When a fault slips, the rock on one side pushes the ground toward some stations and pulls it
away from others. At each station, the first P wave moves the ground **up (a push)** or
**down (a pull)**. Mark each station on a map of the directions the waves left the quake (a
*lower-hemisphere stereonet*), and the pushes and pulls fall into four quadrants split by two
planes at right angles. Shade the pushes and you have a **beach ball**. One plane is the fault;
the other, the *auxiliary plane*, is its mirror image, and the first motions alone can't tell
them apart. The pattern tells normal, reverse and strike-slip faulting apart.

## Summary

**The data are there, and students can do it.** What we checked (section 2):

| Question | Answer |
| --- | --- |
| Do the UUSS analysts' P picks in ComCat carry first-motion polarity? | **Yes.** 1,096 of 1,740 P picks (63%) on 52 Utah quakes say up or down; every arrival also has UUSS's **takeoff angle**. Our samples: Magna 38 up, 11 down; Junction 7 up, 4 down; Kenilworth 0 up, 17 down |
| Which Utah quakes have a published mechanism? | **131 since 1989** in ComCat, 110 of them University of Utah moment tensors. Normal 67, oblique 35, strike-slip 27, reverse 2; 66 of the 67 normal ones stretch within 45° of east–west. **Of our Quake Explorer samples only Magna has one** |
| Do the analysts' polarities fit the published mechanisms? | **89%** (771 of 869, 46 quakes), leaving out stations right on a nodal plane |
| Can students read first motions on vertical records? | **Yes, at most stations.** A clear first swing at 53 of 54 picked stations for Magna, 54 of 64 for a 2026 M3.5 in West Valley City, 39 of 41 for a 2026 M4.7 near the Utah–Wyoming line, 19 of 33 for Junction. These readings agree with the analysts at 142 of 146 stations |
| Do the student-style first motions fit the published mechanism? | **Mostly.** A simple grid search on them lands about 10–13° from UUSS's mechanism for Magna and West Valley City. For the M4.7 the stations leave a 105° gap, and the answer is loose |
| Magna: which plane slipped? | **The gently west-dipping one.** 1,833 aftershocks fit a plane dipping 22–26° west, 14° from UUSS's 34° W plane and 83° from its steep plane. That fits the papers: the Wasatch fault's deep part. A 2024 study debates the fault's shape |

**Recommendation: (c), both, linked, in three phases.**

1. **Phase 1, a made-up "Beach Ball Builder"** (working name), a full app like Build a Wiggle,
   first under "In development". Sliders for strike, dip and rake drive three linked views: the
   fault block moving in 3-D, the beach ball, and a map of stations, each showing its push or
   pull. Presets: Utah's three kinds of faulting, Magna, a blast and a mine collapse. A new
   science page, "Faults and beach balls", goes with it. **Medium.**
2. **Phase 2, Quake Explorer F, "Which way did the fault move?"**, a prototype tab like E.
   Students read the first motion at 15–50 stations of a real quake, see each one land on the
   ball at UUSS's takeoff angle, and drag the two planes to split pushes from pulls (a misfit
   count scores them). The Check shows UUSS's moment tensor. For Magna, the aftershocks then
   pick the fault plane. Main quakes: **Magna** (sample exists) and **West Valley City 2026**
   (normal, new sample), with a strike-slip contrast and **Kenilworth's all-pulls puzzle**.
   **Medium, at the upper end.**
3. **Phase 3:** activity cards after testers (one for each app, D19), the hands-on demo (section
   4.4), a cross-section cell in the Aftershock Lab notebook, and a mechanism layer in the
   proposed catalog tool (I7). **Small.**

**Takeoff angles** (section 3): use **UUSS's own**, which come with each pick in ComCat. Where
there are none (school Shakes, computer picks), compute them in the browser from UUSS's
flat-layer model (about 40 lines; 85% fit against UUSS's 89%). **Draw our own beach balls**
(section 4.1): no maintained, permissively licensed JavaScript library exists. Ours matches
ObsPy's equal-area drawing on 99.5% or more of pixels.

**Standards:** GEOL.3.3 (stresses and fault types: the core), ESS.2.3 and GEOL.3.2 (Utah's
stretching as a plate-tectonic pattern), CS 9/10.DA.3 and CS 11/12.DA.1; ESS.4.1 for Magna and
the Wasatch fault. PHYS.4.1 only weakly (section 1.5).

**Questions for Cleat** (section 7): class or club; how he teaches it now; which quakes; what
hands-on part he has in mind.

## 1. What students learn

### 1.1 Faults and stress

Rock under stress breaks along a fault, and the blocks slide. Three kinds (Figure 1):

- **Normal:** the crust is **stretched**; the block above a slanting fault (the *hanging wall*)
  slides down. Utah's Wasatch fault is one.
- **Reverse** (or thrust): the crust is **squeezed**; the hanging wall is pushed up.
- **Strike-slip:** the blocks slide **sideways** past each other, on a near-vertical fault:
  *right-lateral* (dextral) or *left-lateral* (sinistral). GEOL.3.3 names all four words.

Most slips are a mix (*oblique*). **Utah is stretching east–west**: western Utah and Nevada,
the Basin and Range, are being pulled apart, and the mechanisms show it (Figure 2). Of the 131
Utah quakes with a mechanism in ComCat, 67 are normal, 35 oblique, 27 strike-slip and only 2
reverse. In 66 of the 67 normal ones, the stretching direction (the *T axis*) lies within 45° of
east–west. In southwestern Utah it turns toward northwest–southeast, with more strike-slip and
oblique quakes. The University of Utah's moment tensor catalog found the same (Whidden and
Pankow, 2012).

![Three columns: normal, reverse and strike-slip. Top: a sketch of each, seen from the side for normal and reverse (the block on the right, above a fault slanting down to the right, slides down or is pushed up; arrows at the top show the crust stretched or squeezed) and from above for strike-slip (two blocks sliding past each other). Bottom: the beach ball of each, shaded where the first motion is a push: for normal, two shaded crescents on the east and west sides; for reverse, a shaded lens in the middle; for strike-slip, shaded north-west and south-east quarters. Under each: Utah: 67, 2 and 27 of 131 mechanisms; 35 more are oblique.](img/focal-fault-types.png)

*Figure 1. The three kinds of faulting and their beach balls, with how many of Utah's 131
published mechanisms are of each kind. Mechanisms: USGS ComCat, mostly University of Utah moment
tensors.*

![A map of Utah with about 125 small beach balls at their epicenters, most with shaded crescents on their east and west sides (normal faulting), some with four quarters (strike-slip), clustered along a band from the Idaho line through Salt Lake City and central Utah to St. George. The five Phase I schools are marked in central Utah. Right: a rose diagram of stretching directions, longest toward east and west, with a smaller lobe toward north-west and south-east.](img/focal-utah-map.png)

*Figure 2. Every Utah mechanism in ComCat as a small beach ball,
and the directions Utah is stretching. The five in the coal fields are left out. Ball size grows
with magnitude.*

### 1.2 Pushes and pulls

The first P wave is a **push** (compression) where the slip shoves rock toward the station and
a **pull** (dilatation) where it draws rock away. This is the same push and pull that
[Which way the ground moves](../docs/theory/ground-motion.md#up-goes-with-away) uses at one
station ("up goes with away") and that its "Try it" questions ask about. The new
step is to look at **many stations at once**.

- How big the first push or pull is depends on direction: biggest halfway between the two
  planes, zero on them. Seismologists call this the *radiation pattern* (Appendix B gives the
  one-line formula).
- The **beach ball** is a map of directions, not of places. Each station is drawn where its
  ray *left the quake*: its compass direction (*azimuth*) around the circle, and how steeply
  down it left (*takeoff angle*) from the center (straight down) to the rim (level). Rays that
  leave upward are drawn at the opposite point; the push or pull is the same there.
- **The middle of the ball tells the kind of fault:** pulls in the middle mean normal faulting
  (rays straight down point along the squeeze), pushes in the middle mean reverse, and a line
  through the middle means strike-slip.

### 1.3 Two planes, one fault

Swap the fault plane and the slip direction and the pattern of pushes and pulls is the same.
So every beach ball has **two possible faults**. Other evidence picks one:

- **Aftershocks** spread over the plane that slipped. At Magna they lie on the gently
  west-dipping plane (section 2.5, Figure 4).
- **Mapped faults:** a plane that lines up with a known young fault is the likely one (idea I7,
  "Where are Utah's faults awake?", maps these).
- **GPS and radar** (InSAR) measure how the ground surface moved. For Magna they also favor the
  gently west-dipping plane (Pollitz and others, 2021).

### 1.4 When there is no beach ball

Not every event makes four quadrants:

- **Blasts push everywhere.** The Leamington quarry blast in our samples has two analyst
  polarities, both up. This links to E5, "Quake or blast?"
- **Collapses pull everywhere.** In the 2007 Crandall Canyon mine collapse, every first motion
  was down (Dreger and others, 2008). The **Kenilworth** sample in Quake Explorer, in the Book
  Cliffs coal field, has **all 17 analyst polarities down**. Our own reading of the records
  finds down at 19 of 21 clear stations. In that region at least 97% of the quakes are mining-related
  (UUSS, as quoted in MSHA's Crandall Canyon report). ComCat lists the event as an "earthquake",
  and we have not asked UUSS. It makes a good puzzle: no fault slip can pull at every station,
  though a reverse fault seen only through near-level rays can look the same (section 2.4).

### 1.5 Standards

| Code | What it asks | What this module gives it |
| --- | --- | --- |
| GEOL.3.3 | Stresses on the crust and the fault types they make (normal, reverse, sinistral, dextral) | The core: the Builder's block and ball for each fault type; real Utah quakes of each type |
| ESS.2.3 | How plate tectonics produces patterns at Earth's surface | Nearly all of Utah's mechanisms stretch east–west (Figure 2): the Basin and Range pulling apart |
| GEOL.3.2 | Evidence for plate tectonics, such as earthquake patterns | Same, with the fault planes behind Utah's line of quakes |
| ESS.4.1 | Natural hazards and human activity | Magna slipped on the Wasatch fault's deep part, under the Salt Lake Valley |
| CS 9/10.DA.3 | Data visualizations that help others understand real phenomena | The stereonet turns 50 squiggles into one picture |
| CS 11/12.DA.1 | Refine or create computational models from data | Dragging the planes to lower the misfit, then the computer's grid search |
| PHYS.4.1 | Frequency, wavelength and speed of waves | **Weak:** only that P is a compression wave whose first motion is a push or a pull. We suggest not claiming it |

## 2. What data exist: the real-data check

All checks are in `tools/focal-check/` (Appendix A). Data: UU stations (doi:10.7914/SN/UU) via
EarthScope; events, picks and mechanisms from USGS ComCat. Nothing from Raspberry Shake.

### 2.1 Polarities in ComCat

Each event's "phase-data" product (UU QuakeML) gives every analyst pick a `polarity` (positive =
up = push, negative = down = pull, or undecidable) and an `onset` (impulsive or emergent). Each
arrival gives UUSS's azimuth, distance and **takeoff angle**. Our app already reads this file
for the picks (`lib/fdsn.js`) but keeps neither field yet.

| Quake | P picks | Up | Down | Undecidable | Gap between stations with a polarity |
| --- | --- | --- | --- | --- | --- |
| Junction M3.3, 2026 (sample) | 33 | 7 | 4 | 22 | 119° |
| Magna M5.7, 2020 (sample) | 54 | 38 | 11 | 5 | 51° |
| Kenilworth M2.7, 2026 (sample) | 30 | 0 | 17 | 13 | 76° |
| Leamington quake M2.1 / blast M2.1 (samples) | 33 / 23 | 0 / 2 | 2 / 0 | 31 / 21 | 182° / 211° |
| Kanosh pair M3.6 / M2.5 (sample) | 28 / 14 | 5 / 2 | 2 / 0 | 21 / 12 | 144° / 265° |
| West Valley City M3.5, Feb 2026 | 64 | 31 | 7 | 26 | 42° |
| South of Evanston (in Utah) M4.7, Jan 2026 | 41 | 22 | 11 | 8 | 105° |
| **52 quakes** (samples, plus every mechanism since 2019) | **1,740** | | | | |

Of the 1,740 P picks, 1,096 (63%) have a polarity. Small quakes have few: the analysts mark a
polarity only where the first swing is clear.

### 2.2 Published mechanisms

ComCat holds 131 Utah-region quakes with a mechanism, 1989–2026 (Figure 2):

- **Who made them:** ComCat's preferred one is a **University of Utah moment tensor** (TDMT,
  from regional waveforms) for 110, a USGS regional moment tensor for 14, and for the other 7 an
  older catalog copy, a Global CMT solution or a Nevada network one. The USGS W-phase solution
  exists for only three (Magna among them).
- **None is a first-motion mechanism from UUSS.** UUSS publishes moment tensors, made from whole
  waveforms, not from polarities. So polarities and mechanisms are **independent**: checking
  one against the other is a real test.
- **Size:** 104 of the 131 are M3.5 and up; few smaller quakes get one. **Junction (M3.3), Kenilworth,
  Leamington and Kanosh have none; Magna has three** (section 2.5).
- UUSS's products give the tensor and its principal axes but not the nodal planes. An app gets
  the planes from the P and T axes in a few lines (Appendix B).

### 2.3 Can students read first motions?

We read the first motion at every station with an analyst P pick, the way a careful student
would. Zoom on the analysts' pick on the vertical record, filtered 1–10 Hz with a forward-only
filter like the app's. Then see whether the first swing goes up or down and stands clear of the
noise (at least 10 times the noise's spread). Waveforms from EarthScope; the sign checked against
each sensor's metadata.

| Quake | Picked stations | Clear | Weak | Clear ones agreeing with the analysts | Gap among the clear ones |
| --- | --- | --- | --- | --- | --- |
| Magna M5.7 | 54 | 53 | 1 | 45 of 48 | 51° |
| West Valley City M3.5 | 64 | 54 | 9 | 38 of 38 | 37° |
| South of Evanston M4.7 | 41 | 39 | 2 | 33 of 33 | 105° |
| Junction M3.3 | 33 | 19 | 13 | 10 of 11 | 65° |
| Kenilworth M2.7 | 30 | 21 | 8 | 16 of 16 | 76° |

- **Clear at most stations,** even for an M2.7, and clear more often than the analysts marked a
  polarity: the analysts are cautious, and a student who reads the swing at 1–10 Hz sees more.
- **Disagreements are teaching material.** At TMU (Wasatch Academy's stand-in), 146 km from
  Junction, the analysts marked "up" but the clear swing near their pick goes down. At that
  distance a small wave along the top of the mantle (Pn) arrives just before the bigger crustal
  P (Pg), so the first swing is easy to miss. The stand-ins read clearly elsewhere: ELU in three
  of the four quakes where it was picked, TMU and SGU for Kenilworth, WCU for Junction.
- **Filtering:** the app's filters run forward in time only (`filters.js`), so they keep the sign
  of the first swing. A two-way (zero-phase) filter would smear a wiggle before the onset and
  must not be used for this.

### 2.4 Do the first motions fit the published mechanism?

![Four beach balls with stations as dots (filled: up; open: down). West Valley City M3.5, 2026, normal: filled dots on the shaded east and west crescents, open dots in the white middle; 42 up, 12 down. South of Evanston M4.7, 2026, oblique, mostly strike-slip: filled dots in the shaded quadrants, open dots in the white ones; 24 up, 15 down. Junction M3.3, 2026, no published mechanism: every dot near the rim, mixed; 11 up, 8 down. Kenilworth M2.7, 2026, no published mechanism, analysts all 17 down: every dot near the rim, nearly all open; 2 up, 19 down.](img/focal-real-data.png)

*Figure 3. First motions read from the vertical records, drawn at UUSS's takeoff angles on
UUSS's mechanism where there is one. Data: UU via EarthScope; picks and mechanisms: USGS ComCat.*

- **The analysts' polarities fit** the preferred published mechanism at 771 of 869 stations
  (89%) on 46 quakes, leaving out 186 rays that leave almost along a nodal plane, where either
  answer is fair.
- **Our readings fit too:** Magna 35 agree and 8 disagree (10 near a plane); West Valley City
  36 and 5 (13 near); south of Evanston 35 and 1 (3 near).
- **A computer fit from first motions alone** finds the mechanism a careful student could reach:
  it tries every strike, dip and rake 5° apart (about 93,000 mechanisms) and counts the wrong
  stations, as the standard program FPFIT does (Reasenberg and Oppenheimer, 1985).
  - **Magna:** the best fits (4 wrong of 53) are all normal, 9–24° from UUSS's moment tensor,
    which itself gets 10 wrong. The start of a big rupture can differ a little from the slip
    as a whole; and the rock bends rays.
  - **West Valley City:** best fit 4 wrong of 54, 11° from UUSS's mechanism.
  - **South of Evanston:** 188 mechanisms tie at 1 wrong of 39, spread 2–54° from UUSS's. No
    station lies to the east, a 105° gap, so the planes can swing. A good lesson in why
    coverage matters.
  - **Junction:** 175 mechanisms tie at 2 wrong of 19. The quake was only 4 km deep, so every
    ray leaves nearly level and lands near the rim of the ball (Figure 3). The rim shows where
    the planes cross it, not how steeply they dip. **Junction is a poor beach-ball quake**,
    although it is our best S − P quake.
  - **Kenilworth:** all-pulls fits only a reverse fault seen through near-level rays (39 tie at
    1 wrong); a collapse fits better (section 1.4).

### 2.5 Magna: which plane slipped?

![Left: Magna's beach ball from the University of Utah moment tensor, with a solid blue curve for the gently west-dipping plane (34 degrees) near the west rim and a dashed orange curve for the steep plane (64 degrees north-east); filled dots on the shaded east and west parts, open dots in the white middle; 40 up, 13 down from 53 stations. Right: aftershocks seen from the south, depth 0 to 18 km against 14 km west to 14 km east of the mainshock; a cloud of gray dots at 6 to 10 km depth; a star (the mainshock) at 12 km; a solid blue line (the 34-degree west plane) rising to the east through the star, a dotted black line (best fit to the aftershocks, 22 degrees west) nearly parallel to it through the cloud, and a dashed orange line (the 64-degree north-east plane) crossing them steeply.](img/focal-magna.png)

*Figure 4. Magna, M5.7, 18 March 2020. Left: first motions on UUSS's mechanism. Right: the 1,815
aftershocks within 8 km north or south of the mainshock, seen from the south, against the two nodal planes drawn through the
mainshock. Aftershocks: ComCat (routine UUSS locations, not relocated), M0.5 and up, to the end
of 2020.*

- **Three professional mechanisms**, all normal faulting with planes striking roughly north–south:
  - UUSS's moment tensor (ComCat's preferred one): planes **34° W** and 64° NE;
  - the USGS regional moment tensor: **38° W** and 56° NE;
  - the USGS W-phase solution: 29° NE and **63° W**. Its gentle plane dips the other way, a
    real disagreement between professionals.
- **The aftershocks decide.** 1,833 aftershocks (M0.5 and up, within 15 km, to the end of 2020)
  fit a plane striking 168° and dipping **22–26° to the west**. That plane lies 14° from UUSS's
  34° W plane and 17° from the USGS regional 38° W plane, but 83° from UUSS's steep plane. It is
  42° and 50° from the two W-phase planes.
- **The papers agree on the plane:** slip "on a shallow (30–35°) west-dipping fault at ~9- to
  12-km depth", read as the deep, curved (listric) part of the Wasatch fault (Pang and others,
  2020). GPS and radar give "a shallowly west-dipping plane" (Pollitz and others, 2021). A later
  relocation (Wells and others, 2024) puts some aftershocks on the steeper, east-dipping West
  Valley fault and argues for a less curved Wasatch fault. The debate is about the fault's
  shape, which is good science to show students. **Gus: please confirm** we present it as
  "debated".
- **Cautions:** ComCat's routine locations put the mainshock at 11.9 km, below most of the
  aftershocks (6–10 km), and depths can be off by kilometers; the 1,833 are not relocated. For
  students the point stands: the cloud slants gently west, not steeply east.

### 2.6 What this means for the module

- **Real data work** for normal faulting (Magna, West Valley City) and strike-slip or oblique
  faulting (south of Evanston, Howell 2019, Kanarraville 2023: 25 of 26 and 22 of 22 analyst
  polarities fit).
- **Reverse faulting has no good Utah example** (2 of 131: one near Helper in the coal fields,
  one near Maeser in the Uinta Basin with a reported depth of 68 km). The Builder can show it; a
  real one would come from outside Utah, or not at all.
- **Pick quakes deeper than about 7 km with stations all around.** Shallow ones put every
  station on the rim.
- **Use the analysts' pick time as the zoom point** and let students judge up, down or "can't
  tell". Then compare with the analysts' polarity: agreement is high, and the few disagreements
  are worth a discussion: as with P and S picks, differences between careful readers are
  teaching material.

## 3. Takeoff angles

A station's place on the ball needs its takeoff angle: how steeply the ray left the quake. It
depends on the distance, the quake's depth and the rock speeds. Near the quake the first P comes
**up** from below (takeoff over 90°). Farther out, past about 80–120 km depending on depth, the
first P has gone **down** to faster rock deep in the crust or at the top of the mantle and run
along it; it leaves about 67° or 52° from straight down (Figure 5, left).

![Left: takeoff angle (0 = straight down) against distance (0 to 300 km). Gray dots, UUSS's angles for 1,096 arrivals: above 90 degrees (upward) near the quake, falling to just over 90 by 100 km, with a second band near 50 degrees beyond about 120 km. Blue lines, a flat-layer Utah crust for quakes 4 and 12 km deep, follow the dots: they fall from 170 to just above 90 degrees, then jump down to 67 and 52 degrees where the first wave switches to deeper, faster layers. Right: two maps of first motions around the epicenter (filled: up; open: down). Normal, West Valley City: mostly up all around, with down to the far north and south. Oblique, south of Evanston: down to the north-west and the south-east, up to the west and south-west and the north-east.](img/focal-takeoff.png)

*Figure 5. Left: UUSS's takeoff angles and those of a flat-layer Utah crust. Right: the same
first motions as Figure 3 placed on a map, the "azimuth only" shortcut.*

We compared four ways to get the angle with **UUSS's own** (from its location program, which
come in ComCat with every arrival), on the 869 polarities of section 2.4:

| Way | What it needs | Fit to the published mechanism | What it gets wrong |
| --- | --- | --- | --- |
| **(d) UUSS's angles** from the QuakeML | Nothing: they come with the picks | **88.7%** | Only for stations UUSS picked; not for school Shakes or computer picks |
| **(a) Flat layers in the browser**: UUSS's "Wasatch Front" model (3.4, 5.9, 6.4, 7.5 and 7.9 km/s; layer tops 0, 1.4, 15.5, 25.4, 42 km), the first arrival of the direct wave or of a wave along a faster layer | Depth, distance; about 40 lines of code | **85.0%** (median 1.6° from UUSS's; 90% within 31°) | Flat, uniform layers; no Colorado Plateau model; no station heights. Near the distance where Pn overtakes the crustal P it can pick the wrong one, a 40° jump |
| **(b) A table made offline** with ObsPy TauP (the same layers on iasp91's mantle; or plain iasp91) | A JSON table by depth and distance | 84.9% (Utah layers), 85.4% (iasp91) | Nothing better than (a), and one more file to keep; iasp91's crust is not Utah's |
| **(c) Azimuth only**: every station on the rim (takeoff 90°), or a map of first motions | Nothing | 84.0% on the rim | Most local rays leave nearly level, so the rim scores well. But the rim shows only where the planes cross it: **it cannot show how steeply they dip**, or tell a normal fault (pulls in the middle) from a strike-slip one. On a map (Figure 5, right) a strike-slip quake shows rough quadrants; a normal one shows pushes almost everywhere |

**Recommendation:** use (d) whenever UUSS picked the station; fall back to (a) in the browser
for any other station, and say so on screen ("angle computed from a simple Utah crust"). Skip
(b). Use (c) only as a **teaching step** in the Builder: the station map beside the ball shows
why a map of first motions is not yet a beach ball. Ask UUSS which velocity model it has used
since 2012: the documented one is for 1981–2012.

## 4. Visualizing faults: the options

### 4.1 How a beach ball is drawn, and whose code

- **The projection:** lower hemisphere, **equal area** (Schmidt). A ray leaving at takeoff angle
  *i* and azimuth *φ* is drawn at radius √2·sin(*i*/2) (1 at the rim) in direction *φ*. Upward
  rays are drawn at the opposite point. Equal area keeps the quadrants' sizes honest. The other
  common projection (stereographic) swells the rim.
- **The fill:** for each pixel, compute the P radiation for that ray (Appendix B) and shade it
  if positive. That is exact and about 30 lines on a canvas. The two planes are drawn as curves
  on top, for crisp lines and for dragging.
- **Checked:** our Python version of exactly this matches ObsPy's equal-area moment-tensor
  drawing (`plot_mt`) on 99.5–99.7% of pixels inside the circle for six mechanisms. The
  difference is edge pixels. Our push and pull signs check against the tensor too: a ray straight
  down must equal Mrr, and it does.
  - **A trap for the tests:** ObsPy's `beach()` with strike, dip and rake (its `plot_dc`) draws
    the planes as **ellipses**, an approximation from the old MATLAB code. It differs from the
    true curves on 2–4% of the ball. Test against `plot_mt`, not `plot_dc`.
- **Libraries:** none worth taking.
  - ObsPy (LGPL-3.0) is Python, for offline checks only.
  - The JavaScript ones are unmaintained (savage13/beachball, LGPL-2.1, 2023;
    seismic-beachballs, Apache-2.0, 2017) or of unclear license: beachball-js says it is MIT
    but also that it ports ObsPy's LGPL code.
  - seisplotjs, which we already vendor, reads QuakeML mechanisms but draws none.
  - **Write our own** `lib/focal.js`, as we did for the spectrogram.

### 4.2 (a) A made-up "Beach Ball Builder"

A full app like Build a Wiggle: no data, instant, works offline.

- **Controls:** strike, dip and rake sliders (arrow keys too), with the words beside them
  ("dips 50° toward the east", "the hanging wall slides down and a little to the left"). A
  **depth** slider for the station map.
- **Three linked views:**
  1. **The fault block** in 3-D: a box cut by the fault plane, the hanging wall sliding along
     the slip direction (an animation on Play), with squeeze and stretch arrows for the P and T
     axes. Drawn in SVG from a fixed, turnable viewpoint (two convex pieces, painted back to
     front): no WebGL library (three.js alone would add several hundred KB). Fallback if 3-D proves
     confusing: a map view and a cross-section side by side, as in Figure 1.
  2. **The beach ball**, with both planes; the one chosen as the fault drawn solid. "Swap the
     planes" shows the same ball from the other fault, the auxiliary-plane lesson in one click.
  3. **A station map:** 12–24 made-up stations at chosen distances around the epicenter, each a
     filled or open dot, and each also drawn on the ball at its takeoff angle (computed as in
     section 3a). Change the depth and watch the dots slide across the ball. This shows why a
     map of first motions is not a beach ball (section 3c).
- **Presets:** Utah normal (strike 0, dip 50, rake −90), strike-slip (right-lateral), reverse;
  **Magna** (UUSS's mechanism); **a blast** (all pushes, an explosion, not a double couple) and
  **a mine collapse** (all pulls), drawn as single-color balls with a note.
- **Predict first**, as elsewhere: "Before you move the rake to −90, which way will the middle of
  the ball turn?"

### 4.3 (b) A real-data investigation: Quake Explorer F

Quake Explorer's pattern fits: Predict · Explore · Why? · Check.

1. **Predict:** "Utah is stretching east–west. Will the stations to the east and west of the
   quake see pushes or pulls? The station right above it?"
2. **Read first motions:** a strip of zoomed vertical records, one per station (about 1 s around
   the analysts' P pick, 1–10 Hz forward filter). For each: **Up**, **Down** or **Can't tell**.
   About 15 stations for a class (the clearest, chosen to cover all directions), all of them for
   a club. P8's Wadati plan notes Quake Explorer has no per-station picking panel. Build this
   strip once and let both use it.
3. **Watch the ball fill:** each answer lands as a dot at UUSS's takeoff angle.
4. **Fit the planes:** drag the two planes (or set strike, dip and rake; they stay at right
   angles). The misfit count shows how many dots are on the wrong side. Then **"Let the computer
   try"**: the grid search of section 2.4, in the browser (93,000 trials × 50 stations; time it
   on a Chromebook, and use a coarser first pass if it is slow, as FPFIT does).
5. **Check:** UUSS's moment tensor, the analysts' polarities beside the students' own, and the
   kind of fault.
6. **Which plane?** For Magna, the aftershock cross-section of Figure 4 with both planes drawn
   in: students choose. For others: the mapped faults (link to I7).

**Quakes:** Magna (offline sample exists; add its polarities, takeoff angles and mechanisms, and
the aftershocks, which the Aftershock Lab notebook also uses) and West Valley City, Feb
2026 (normal, 54 clear stations, in the Salt Lake Valley; a new sample). Contrast: south of
Evanston, Jan 2026, or Howell, 2019 (strike-slip; new sample). Puzzle: Kenilworth (all pulls;
sample exists). Live: any Utah quake in the list with a moment tensor and phase data, flagged
like the clear-S hints (D33).

### 4.4 (d) A hands-on demo

We found no high-school paper or block activity for beach balls (IRIS and USGS have animations
and a mine-collapse fact sheet; SERC's are college level). A proposal for Cleat to judge:

- **Fault blocks:** two blocks of wood or foam, cut along a slanting plane. Slide them to show
  normal and reverse, and lay them flat for strike-slip. A rubber band stretched across the
  normal fault shows the east–west stretching.
- **Stations around a table:** with the strike-slip blocks on a table, four students stand at
  the corners. As the teacher slides the blocks, each says whether the block nearest them moved
  **toward** them (push) or **away** (pull). Four quadrants appear, with no math.
- **A ball you can hold:** an old tennis ball or an orange with the quadrants drawn on it, cut
  in half: the lower half is the beach ball.

### 4.5 Recommendation: (c), both, linked

- The **Builder** teaches the idea (fault types, the radiation pattern, two planes) in one
  period, needs no data, and works on any school network.
- **F** is where it becomes science: real records, students' own readings, a professional answer
  to check against, and the aftershocks that pick the fault.
- They share one module (`lib/focal.js`), and each links to the other: from F's Check, "Open
  this mechanism in the Builder"; from the Builder's Magna preset, "Try it on the real records".
- **Order:** Builder first. It is smaller, it settles the drawing code and the tests, and it is
  useful on its own if F waits.

## 5. Where it lives, and the activity cards

| Piece | Home | Why there |
| --- | --- | --- |
| Beach Ball Builder | A new app, `app/beach-ball/`, under Apps › In development, then promoted (D36) | Made-up, like Build a Wiggle; a full app with a guide (D34) |
| F. Which way did the fault move? | Quake Explorer, a prototype tab like E (D43) | Same quakes, picks and data path; Predict · Explore · Why? · Check |
| "Faults and beach balls" | A new science page in The Science, after "Which way the ground moves" | Fault types, pushes and pulls, the ball, two planes, Utah's stretching (Figures 1, 2, 5 redrawn for the site) |
| Club extension | A section in the Aftershock Lab notebook: Magna's cross-section and the plane fit | The notebook already loads Magna's aftershocks (P7's prototype; D19-notebooks is building it) |
| Utah's beach balls | A layer in the proposed catalog tool (I7, E14) | Figure 2 as a map students can explore |
| Its own app (not recommended) | | Would duplicate Quake Explorer's quake loading and picks |

**Activity cards (D19):**

1. **"Pushes and pulls"** (class, one period): the hands-on demo, then the Builder. Uses: Beach
   Ball Builder. Standards GEOL.3.3, ESS.2.3, CS 9/10.DA.3.
2. **"Which way did the fault move?"** (class or club, one period; a 15-minute demo with Magna):
   Quake Explorer F. Before this: Quake Explorer C ("Which way did the ground move?") and the
   Builder. Standards GEOL.3.3, GEOL.3.2, ESS.4.1, CS 11/12.DA.1.
3. Later, **I7's card** links to both.

The Builder's hub lists card 1 (and card 2 as a warm-up); Quake Explorer's hub adds card 2.

**Later, with school Shakes (setup S):** one Shake gives one dot, too few for a ball. A card
could ask "Does our Shake agree?": read its first motion for a regional quake and place it on
UUSS's ball. Five school dots would add stations UUSS doesn't have. First check each Shake's
sign: compare its first motion with a nearby UU station's for the same quake. Nothing goes to or
from Raspberry Shake servers, and no Shake is moved (D26).

## 6. Effort, build order and tests

**Effort:** Phase 1 **medium**; Phase 2 **medium, upper end** (a new data path, the reading
strip, a drag-the-planes view, new samples); Phase 3 **small**. Together about the size of
investigation E plus Build a Wiggle.

**What a follow-up D session builds, in order:**

1. **`docs/app/js/lib/focal.js`** with tests:
   - the geometry: fault normal and slip vector, the P amplitude, the other plane, the P, T and
     B axes, the kind of fault (from the axes' plunges), planes from given P and T axes;
   - the equal-area projection and the plane curves;
   - the flat-layer takeoff angle;
   - the grid search and the angle between two mechanisms (Kagan).

   Port from `tools/focal-check/fc_common.py`, `figures.py` and `takeoff.py`.
2. **Test fixtures** from `tools/focal-check/` (like `taup_fixture.py`):
   - ObsPy's `aux_plane` and `mt2plane` for about 50 random mechanisms;
   - UUSS's tensors with ObsPy's planes;
   - `plot_mt` rasters for 6 mechanisms (or the nodal-curve points);
   - takeoff angles from the flat layers and from TauP with the same model;
   - Magna's and West Valley City's saved first motions with their expected best fits.
3. **The Builder** (`app/beach-ball/`): the three views, presets, guide `apps/beach-ball.md`
   with screenshots (`tools/figures/…-screens.mjs`), an All apps row with its picture
   (`site-graphics.mjs`), the Apps menu, the Prototype badge.
4. **The science page** "Faults and beach balls", with site versions of Figures 1, 2 and 4
   (`tools/figures/science-focal.mjs`, real data, D16), and its row in the standards crosswalk.
5. **The data path:**
   - `lib/fdsn.js` keeps `polarity` and `onset` and reads each arrival's azimuth and takeoff
     angle;
   - both data sources get `getMechanisms()` (ComCat moment-tensor and focal-mechanism
     products; planes from the axes when only axes are given);
   - samples gain a `focal.json` (polarities, takeoff angles, mechanisms; for Magna the
     aftershocks);
   - new samples: West Valley City 2026 and a strike-slip quake.
6. **Quake Explorer F** (prototype): the reading strip (shared with P8's step if built first or
   later), the ball with dots, plane dragging with misfit, the computer's fit, the Check, the
   Magna cross-section.
7. **Phase 3 (after testers):** the two activity cards, the notebook section, the catalog-tool
   layer.

**Tests** (in `npm test` unless noted):

- `focal.test.js`:
  - the other plane, the axes and the class against the ObsPy fixtures (within 0.5°);
  - planes from P and T axes reproduce the USGS planes for Magna (within 1°);
  - a ray straight down gives Mrr;
  - every point of a plane curve has zero amplitude.
- `focal-draw.test.js`: the raster against the `plot_mt` fixtures (at least 99% of pixels).
- `focal-takeoff.test.js`:
  - flat layers against the Python values (within 0.1°) and TauP (within 2° away from the
    crossover distances);
  - the jump to Pn falls between 80 and 130 km for depths 4–12 km.
- `focal-fit.test.js`:
  - the grid search on Magna's saved first motions lands within 25° of UUSS's mechanism, and
    on West Valley City's within 15°;
  - Kenilworth's all-pulls is flagged ("no fault fits both").
- `focal-data.test.js`: the samples' polarity counts match `tools/focal-check/out/` (Junction 7
  up and 4 down; Magna 38 and 11; Kenilworth 0 and 17); every focal sample carries its
  mechanism's maker and credit.
- The usual guards: app list, doc links, teacher cards (D19), site graphics, the site check at
  three widths.
- **Not automated:** dragging the planes by mouse, touch and keyboard; the 3-D block on a
  Chromebook.

## 7. Questions

**For Cleat:**

1. **Level:** a regular class (Earth science, geology) or mainly clubs and the research track?
   The Builder suits both; F's full version (all stations, the computer fit) suits clubs.
2. **How do you teach it now?** Paper stereonets, an animation (IRIS's "Focal Mechanisms
   Explained"), a block model? What should we not repeat?
3. **Which quakes?** We suggest Magna 2020 and the 2026 West Valley City M3.5 (normal), a
   strike-slip quake (2026 near the Utah–Wyoming line, or Howell 2019), and Kenilworth as a
   puzzle. Others you use?
4. **The hands-on part:** what did you have in mind? Would the blocks, the stations around a
   table and the cut ball (4.4) work in your classes?
5. **Depth of detail:** stop at "the ball shows the kind of fault and two possible planes", or
   go on to takeoff angles and fitting?

**For Gus:**

1. **The plan:** (c) in phases, Builder first? Two critics (R in Claude and Codex) before a D
   session?
2. **Names:** "Beach Ball Builder" and "F. Which way did the fault move?"
3. **Kenilworth:** the sample's first motions all pull, which suggests a mine collapse. Should
   M1 ask UUSS, and should the Kenilworth pages (Quake Explorer C, "Which way the ground moves")
   say so? Today they call it a quake.
4. **Magna:** present the fault's shape as debated (Pang and others, 2020, against Wells and
   others, 2024)?
5. **PHYS.4.1:** leave it off this module's standards (1.5)?
6. **Order with P8:** both plans add a step to an app and want a per-station panel for picks or
   first motions. If both go ahead, build the panel once (whichever comes first).
7. **UUSS:** which velocity model does it use now (the documented one is for 1981–2012)? Not
   needed to build, since we use its takeoff angles.

## 8. Risks and limits

- **Professionals disagree** (Magna's W-phase against the two regional solutions). We show it as
  science, not as error, and let the aftershocks decide.
- **Rays near a plane** can go either way; F should accept "can't tell" and count those as
  neither right nor wrong.
- **Far stations** (beyond about 100 km): the first P may be a small Pn before a bigger Pg
  (TMU for Junction). The reading strip should zoom on the analysts' pick and say so.
- **Shallow quakes** put every station on the rim, where the dip can't be read (Junction,
  Kenilworth). Choose deeper quakes for F's main examples.
- **Moment tensor against first motions:** the start of the rupture and the slip as a whole can
  differ by 10–20°. The Check should say "close", not "exact".
- **Data:** ComCat products can be revised. The samples freeze them, with the maker and date in
  their ABOUT.txt and the page credit (UU via EarthScope; USGS ComCat; the mechanism's maker).
- **Constraints:** no Raspberry Shake servers, no student data (answers stay in the browser, as
  in Quake Explorer), browser-only, every page credits its data.

## Appendix A: the check scripts

`tools/focal-check/` (Python, ObsPy 1.5.2 in the `uhsn-sci` environment). Downloads are cached in
`tools/focal-check/.cache/` (git-ignored, about 45 MB); searches end on 2026-12-10 so reruns give
the same events. Printed results are in `out/*.txt`; `out/utah-mechanisms.json` (the 131
mechanisms, with maker and method) and `out/first-motions.json` (every station's reading) are
kept as reference data. Run in this order:

| Script | What it checks | Output |
| --- | --- | --- |
| `mechanisms.py` | Utah mechanisms in ComCat: makers, planes, kinds, stretching directions | `out/mechanisms.txt`, `out/utah-mechanisms.json` |
| `polarities.py` | Analyst polarities in ComCat and their fit to the mechanisms | `out/polarities.txt` |
| `first_motions.py` | First motions read from the vertical records; agreement; grid search | `out/first-motions.txt`, `out/first-motions.json` |
| `magna_aftershocks.py` | The plane of Magna's aftershocks against each nodal plane | `out/magna-aftershocks.txt` |
| `takeoff.py` | Takeoff angles four ways against UUSS's | `out/takeoff.txt` |
| `figures.py` | The beach-ball check against ObsPy; Figures 1–5 | `out/figures.txt`, `out/beachball-check.json`, `planning/img/focal-*.png` |

## Appendix B: the recipe, for the D session

Coordinates: x north, y east, z down. Strike φs clockwise from north; dip δ to the right of
strike; rake λ in the fault plane from the strike direction (negative = normal, positive =
reverse; Aki and Richards' convention, as used by ComCat, GMT and ObsPy).

- Fault normal **n** = (−sin δ sin φs, sin δ cos φs, −cos δ).
- Slip **d** = (cos λ cos φs + cos δ sin λ sin φs, cos λ sin φs − cos δ sin λ cos φs, −sin λ sin δ).
- Ray leaving at azimuth φ and takeoff *i* (0 = straight down): **r** = (sin *i* cos φ,
  sin *i* sin φ, cos *i*).
- **P amplitude** A = 2 (**n**·**r**)(**d**·**r**), from −1 to 1: positive is a push (first motion
  up), negative a pull. Upward rays (*i* > 90°) are drawn at φ + 180°, 180° − *i*; A is the same.
- **Equal-area radius** ρ = √2 sin(*i*/2): 0 at the center, 1 at the rim.
- **The other plane:** swap **n** and **d** (flip both if the new normal points down), then read
  its strike, dip and rake back.
- **Axes:** T = (**n** + **d**)/√2, P = (**n** − **d**)/√2, B = **n** × **d**. From given P and T
  axes (UUSS's products): **n** = (T + P)/√2 and **d** = (T − P)/√2.
- **Kind of fault** from the plunges: P ≥ 60° normal; T ≥ 50° reverse; B ≥ 60° strike-slip;
  otherwise oblique.
- **Plane curve:** with **a** along strike, (cos φs, sin φs, 0), and **b** down dip,
  (−cos δ sin φs, cos δ cos φs, sin δ), the points cos θ **a** + sin θ **b**, θ from 0 to 180°.
- **Grid search:** strike 0–355°, dip 5–90°, rake −180–175°, all 5° apart (93,312 mechanisms);
  misfit = stations whose sign of A differs from the reading. Report every tie, not one winner.
- **Angle between two mechanisms (Kagan):** the smallest rotation between their (T, P, B) frames
  over the four symmetric choices.

Checked numerically in `tools/focal-check/` against ObsPy (the other plane, planes from the
tensor, the drawing) and against Mrr for a ray straight down. The textbook formulas themselves
were not read in a book this session (`focal-sources.md`, section 6).
