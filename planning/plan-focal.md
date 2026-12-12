# Plan: beach balls and fault planes (focal mechanisms)

*Version 2, 2026-12-11, session P10-focal-v2, after M1's review (`planning/review-m1-focal.md`).
Version 1 (2026-12-10) was by session P9-focal, which has ended. For Gus and M1-master; Cleat
(DRI) suggested the module. A planning study: nothing here is on the site. Gus answered the
questions for him on 2026-12-11 (section 7); Cleat's five questions are still open.
Companions: the source log `planning/focal-sources.md`; the check scripts and their printed
results in `tools/focal-check/` (kept in the repo, not on the site: they are the reference
numbers and test fixtures for the build, section 6); five figures in `planning/img/focal-*.png`,
drawn by `tools/focal-check/figures.py`. What changed from v1 and why: section 9. US spelling.*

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
| Which Utah quakes have a published mechanism? | **131 since 1989** in ComCat, 110 of them University of Utah moment tensors. Normal 67, oblique 35, strike-slip 27, reverse 2; 66 of the 67 normal ones stretch within 45° of east–west. **Of our Utah samples in Quake Explorer, only Magna has one** |
| Do the analysts' polarities fit the published mechanisms? | **89%** (771 of 869, 46 quakes), leaving out stations right on a nodal plane |
| Can first motions be read on vertical records? | **Yes, at most stations.** An automatic reader (a threshold rule standing in for a student) finds a clear first swing at 53 of 54 picked stations for Magna, 54 of 64 for a 2026 M3.5 in West Valley City, 39 of 41 for a 2026 M4.7 near the Utah–Wyoming line, 19 of 33 for Junction. These agree with the analysts at 142 of 146 stations. Its extra readings, where the analysts marked none, fit the mechanism less often (75% against 91%), so testers should read some by hand |
| Do the read first motions fit the published mechanism? | **Mostly.** A simple grid search on them lands about 10–13° from UUSS's mechanism for Magna and West Valley City. For the M4.7 the stations leave a 105° gap, and the answer is loose |
| Magna: which plane slipped? | **A west-dipping one.** Whichever subset of the 1,833 aftershocks we fit, the best plane dips west (toward 257–260°), 72–87° from the north-east-dipping planes of UUSS and the USGS regional solution. How steeply depends on which aftershocks are used: 22° with all 1,785 at 4–16 km depth, 42–47° without a separate shallow cluster to the east. So the aftershocks rule out the north-east-dipping planes, but can't choose among the professionals' west-dipping planes (34°, 38° and 63°). The papers read it as the Wasatch fault's deep part; its shape is debated |
| Kenilworth: a quake or a collapse? | **The first motions can't say.** All 17 analyst polarities are down, but every ray leaves nearly level, and a reverse fault seen that way also pulls everywhere: on fit alone, a reverse fault (1 wrong) does as well as a collapse (2 wrong). The case for a collapse is the setting (a coal field where at least 97% of events are mining-related) and the 17 downs. **Gus: ask UUSS first** (section 7) |

**Recommendation: (c), both, linked, in three phases.** Gus approved it, with the Builder first
(2026-12-11).

1. **Phase 1, a made-up "Beach Ball Builder,"** a full app like Build a Wiggle, first under
   "In development." Sliders for strike, dip and rake drive three linked views: the fault block
   moving in 3-D, the beach ball, and a map of stations, each showing its push or pull. Presets:
   Utah's three kinds of faulting, Magna, a blast and a mine collapse. A new science page,
   "Faults and beach balls," goes with it. **Medium**; try the 3-D block on a Chromebook first.
2. **Phase 2, Quake Explorer F ("Which way did the fault move?"),** a prototype tab like E, in
   two parts:
   - **F1, read and check** (medium to large, about the size of E): students read the first
     motion at 15–50 stations of a real quake, see each one land on the ball at UUSS's takeoff
     angle, set strike, dip and rake with sliders while a misfit count scores them, and the Check
     shows UUSS's moment tensor.
   - **F2, fit and choose** (medium): drag the two planes on the ball, let the computer try, and
     for Magna look at the aftershocks.

   Main quakes: **Magna** (sample exists) and **West Valley City 2026** (normal, new sample),
   with a strike-slip contrast and **Kenilworth's all-pulls puzzle**.
3. **Phase 3:** activity cards after testers (D19: one card per activity), the hands-on demo
   (section 4.4), Magna's cross-section in the Aftershock Lab notebook (a new tag,
   `notebooks-v2`), and a mechanism layer in the proposed catalog tool (I7). **Small.**

**Takeoff angles** (section 3): use **UUSS's own**, which come with each pick in ComCat. Where
there are none (school Shakes, computer picks), compute them in the browser from UUSS's
flat-layer model (about 40 lines; 85% fit against UUSS's 89%). A table from TauP with iasp91 is
slightly closer to UUSS's angles but fits about as well, and needs a table file. **Draw our own
beach balls** (section 4.1): no maintained, permissively licensed JavaScript library exists. Ours
puts the nodal lines where ObsPy's equal-area drawing does (99.5% or more of pixels), and its
shading matches the moment tensor's sign at every pixel.

**Standards:** GEOL.3.3 (stresses and fault types: the core), ESS.2.3 and GEOL.3.2 (Utah's
stretching as a plate-tectonic pattern), CS 9/10.DA.3 and CS 11/12.DA.1; ESS.4.1 for Magna and
the Wasatch fault. PHYS.4.1 is left off (Gus, 2026-12-11; section 1.5).

**Questions for Cleat** (section 7, all five open): class or club; how he teaches it now; which
quakes; what hands-on part he has in mind; how far to go (the ball and two planes, or takeoff
angles and fitting too).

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

![A map of Utah with 126 small beach balls at their epicenters, most with shaded crescents on their east and west sides (normal faulting), some with four quarters (strike-slip), clustered along a band from the Idaho line through Salt Lake City and central Utah to St. George. The five Phase I schools are marked in central Utah. Right: a rose diagram of stretching directions, longest toward east and west, with a smaller lobe toward north-west and south-east.](img/focal-utah-map.png)

*Figure 2. Utah's mechanisms in ComCat as small beach balls, and the directions Utah is
stretching: 126 of the 131. The five in the Wasatch Plateau and Book Cliffs coal fields are left
out, since mining may cause some of them. Ball size grows with magnitude. Mechanisms: USGS
ComCat, mostly University of Utah moment tensors.*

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
  (rays straight down point along the squeeze), pushes in the middle mean reverse, and two
  straight lines crossing at the middle mean strike-slip on near-vertical faults.

### 1.3 Two planes, one fault

Swap the fault plane and the slip direction and the pattern of pushes and pulls is the same.
So every beach ball has **two possible faults**. Other evidence picks one:

- **Aftershocks** spread over the plane that slipped. At Magna they dip west, which rules out
  the steep north-east-dipping plane; how steeply they dip depends on which aftershocks are used
  (section 2.5, Figure 4).
- **Mapped faults:** a plane that lines up with a known young fault is the likely one (idea I7,
  "Where are Utah's faults awake?", maps these).
- **GPS and radar** (InSAR) measure how the ground surface moved. For Magna they favor a
  shallowly west-dipping plane (Pollitz and others, 2021).

### 1.4 When there is no beach ball

Not every event makes four quadrants:

- **Blasts push everywhere.** The Leamington quarry blast in our samples has two analyst
  polarities, both up. This links to E5, "Quake or blast?"
- **Collapses pull everywhere.** In the 2007 Crandall Canyon mine collapse, every first motion
  was down (Dreger and others, 2008).
- **Kenilworth, a puzzle.** The Kenilworth sample in Quake Explorer, in the Book Cliffs coal
  field, has **all 17 analyst polarities down**. Our automatic reading of the records finds down
  at 19 of 21 clear stations. The two ups, DCU and OWUT, are on the rim, 110 and 124 km away,
  where the analysts marked no polarity, and the reader's swing there starts 0.17–0.22 s after
  the analysts' pick.
  - **The first motions alone can't settle it.** The event is shallow (3.2 km in ComCat), so
    every ray leaves nearly level (takeoff 90–105°) and lands on the rim of the ball. A reverse
    fault seen only through near-level rays also pulls everywhere. On fit, the best reverse fault
    gets 1 station wrong and a source that pulls everywhere gets 2 (section 2.4).
  - **The mirror case is a real quake.** An M4.0, 29 km east-northeast of Torrey (10 March 2026,
    2.3 km deep), has all 22 analyst polarities up and every ray near level, and UUSS's moment
    tensor says normal faulting. A ring of pushes is what a normal fault looks like from the rim,
    just as a ring of pulls is what a reverse fault looks like.
  - **So the case for a collapse rests on the setting, not the fit:** the coal field, where at
    least 97% of the quakes are mining-related (UUSS, as quoted in MSHA's Crandall Canyon
    report); the shallow depth; and the analysts' 17 of 17 downs, the Crandall Canyon pattern.
  - ComCat lists the event as an "earthquake." **Gus: ask UUSS first, and change no site page
    until UUSS answers** (2026-12-11; section 7).
  - For students it is a good puzzle: why can't the ball tell a collapse from a fault here?

### 1.5 Standards

| Code | What it asks | What this module gives it |
| --- | --- | --- |
| GEOL.3.3 | Stresses on the crust and the fault types they make (normal, reverse, sinistral, dextral) | The core: the Builder's block and ball for each fault type; real Utah quakes of each type |
| ESS.2.3 | How plate tectonics produces patterns at Earth's surface | Nearly all of Utah's mechanisms stretch east–west (Figure 2): the Basin and Range pulling apart |
| GEOL.3.2 | Evidence for plate tectonics, such as earthquake patterns | Same, with the fault planes behind Utah's line of quakes |
| ESS.4.1 | Natural hazards and human activity | Magna slipped on a west-dipping fault under the Salt Lake Valley, read as the Wasatch fault's deep part |
| CS 9/10.DA.3 | Data visualizations that help others understand real phenomena | The stereonet turns 50 squiggles into one picture |
| CS 11/12.DA.1 | Refine or create computational models from data | Setting or dragging the planes to lower the misfit, then the computer's grid search |
| PHYS.4.1 | Frequency, wavelength and speed of waves | **Left off** (Gus, 2026-12-11): the link is only that P is a compression wave whose first motion is a push or a pull |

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

### 2.3 Can first motions be read from the records?

We read the first motion at every station with an analyst P pick using an **automatic reader**,
a stand-in for a student, not a careful one:

- It zooms on the analysts' pick on the vertical record, filtered 1–10 Hz with a forward-only
  filter.
- It takes the first point more than 4 times the noise's spread off the line as the onset, and
  checks whether the first swing goes up or down.
- It calls the swing **clear** if its peak is at least 10 times the noise's spread, **weak** at
  4–10 times.

Waveforms come from EarthScope, and each sign is checked against the sensor's metadata.

| Quake | Picked stations | Clear | Weak | Clear ones agreeing with the analysts | Gap among the clear ones |
| --- | --- | --- | --- | --- | --- |
| Magna M5.7 | 54 | 53 | 1 | 45 of 48 | 51° |
| West Valley City M3.5 | 64 | 54 | 9 | 38 of 38 | 37° |
| South of Evanston M4.7 | 41 | 39 | 2 | 33 of 33 | 105° |
| Junction M3.3 | 33 | 19 | 13 | 10 of 11 | 65° |
| Kenilworth M2.7 | 30 | 21 | 8 | 16 of 16 | 76° |

- **Clear at most stations,** even for an M2.7.
- **The reader reads more stations than the analysts marked, but the extra ones are right less
  often.** On the three quakes with a mechanism (Magna, West Valley City, south of Evanston),
  its clear readings fit the published mechanism at 91 of 100 stations where the analysts
  marked a polarity (91%), and at 15 of 20 where they marked none (75%). The analysts' caution
  is worth something. **Testers should confirm by hand:** read a quake's strip themselves and
  compare with the reader and the analysts.
- **Disagreements are teaching material.** At TMU (Wasatch Academy's stand-in), 146 km from
  Junction, the analysts marked an impulsive "up," but the reader's clear swing goes down,
  starting 0.06 s after their pick.
  - A likely cause, not tested: at that distance a small wave through deeper, faster crust can
    arrive just before the bigger direct P, and the reader may have started on the bigger wave.
  - But UUSS's own takeoff angle there (90°) is the direct wave's, so this is a guess.

  The stand-ins read clearly elsewhere: ELU in three of the four quakes where it was picked, TMU
  and SGU for Kenilworth, WCU for Junction.
- **Filtering:** the app's filters run forward in time only (`filters.js`), so they keep the sign
  of the first swing. A two-way (zero-phase) filter would smear a wiggle before the onset and
  must not be used for this.
  - The reader uses a 2nd-order Butterworth; the app's is 4th-order.
  - Rerun with the app's order, it finds slightly fewer clear swings (Magna 52, West Valley City
    53, south of Evanston 35, Junction 19, Kenilworth 19).
  - It gives the same up or down at every station clear with both: 166 of 166.

### 2.4 Do the first motions fit the published mechanism?

![Four beach balls with stations as dots (filled: up; open: down). West Valley City M3.5, 2026, normal: filled dots on the shaded east and west crescents, open dots in the white middle; 42 up, 12 down. South of Evanston M4.7, 2026, oblique, mostly strike-slip: filled dots in the shaded quadrants, open dots in the white ones; 24 up, 15 down. Junction M3.3, 2026, no published mechanism: every dot near the rim, mixed; 11 up, 8 down. Kenilworth M2.7, 2026, no published mechanism, analysts all 17 down: every dot near the rim, nearly all open; 2 up, 19 down.](img/focal-real-data.png)

*Figure 3. First motions read from the vertical records, drawn at UUSS's takeoff angles on
UUSS's mechanism where there is one. Data: UU via EarthScope; picks and mechanisms: USGS ComCat.*

- **The analysts' polarities fit** the preferred published mechanism at 771 of 869 stations
  (89%) on 46 quakes, leaving out 186 rays that leave almost along a nodal plane, where either
  answer is fair.
- **The reader's first motions fit too:** Magna 35 agree and 8 disagree (10 near a plane); West
  Valley City 36 and 5 (13 near); south of Evanston 35 and 1 (3 near).
- **A computer fit from first motions alone** finds the mechanism the readings point to.
  - It tries every strike, dip and rake 5° apart (93,312 grid points) and counts the wrong
    stations, as the standard program FPFIT does (Reasenberg and Oppenheimer, 1985).
  - Each mechanism can turn up twice on the grid, once from each of its planes, so the tie
    counts below are grid points, about twice the number of different mechanisms.
  - **Magna:** the best fits (4 wrong of 53) are all normal, 9–24° from UUSS's moment tensor,
    which itself gets 10 wrong. The start of a big rupture can differ a little from the slip
    as a whole; and the rock bends rays.
  - **West Valley City:** best fit 4 wrong of 54, 11° from UUSS's mechanism.
  - **South of Evanston:** 188 grid points tie at 1 wrong of 39, spread 2–54° from UUSS's. No
    station lies to the east, a 105° gap, so the planes can swing. A good lesson in why
    coverage matters.
  - **Junction:** 175 grid points tie at 2 wrong of 19. The quake was only 4 km deep, so every
    ray leaves nearly level and lands near the rim of the ball (Figure 3). The rim shows where
    the planes cross it, not how steeply they dip. **Junction is a poor beach-ball quake**,
    although it is our best S − P quake.
  - **Kenilworth:** the best fits are reverse faults seen through near-level rays (39 grid
    points tie at 1 wrong of 21). A source that pulls everywhere gets 2 wrong (DCU and OWUT).
    The fit can't tell them apart; the setting has to (section 1.4).

### 2.5 Magna: which plane slipped?

![Left: Magna's beach ball from the University of Utah moment tensor, with a solid blue curve for the gently west-dipping plane (34 degrees) near the west rim and a dashed orange curve for the steep plane (64 degrees north-east); filled dots on the shaded east and west parts, open dots in the white middle; 40 up, 13 down from 53 stations. Right: aftershocks seen from the south, depth 0 to 18 km against 14 km west to 14 km east of the mainshock: a cloud of gray dots at 6 to 10 km depth within about 5 km of the mainshock, and a separate cluster of open squares 5 to 14 km east, mostly 2 to 9 km deep; a star (the mainshock) at 12 km. A solid blue line (UUSS's 34-degree west plane) rises to the east through the star and a dashed orange line (its 64-degree north-east plane) crosses it steeply. A dotted black line, the best fit to all 1,785 aftershocks at 4 to 16 km (22 degrees west), and a dash-dot black line, the best fit without the eastern cluster (42 degrees west), both rise to the east. A legend below names each.](img/focal-magna.png)

*Figure 4. Magna, M5.7, 18 March 2020. Left: first motions read from the records on UUSS's
mechanism. Right: the 1,815 aftershocks within 8 km north or south of the mainshock (of the 1,833
within 15 km), seen from the south. UUSS's two nodal planes are drawn through the mainshock, with
two best-fit planes: all 1,785 at 4–16 km depth, and the same without the eastern cluster (open
squares). Aftershocks: ComCat (routine UUSS locations, not relocated), M0.5 and up, to the end of
2020. Data: UU via EarthScope; picks, mechanism and aftershocks: USGS ComCat.*

- **Three professional mechanisms**, all normal faulting with planes striking roughly north–south:
  - UUSS's moment tensor (ComCat's preferred one): planes **34° W** and 64° NE;
  - the USGS regional moment tensor: **38° W** and 56° NE;
  - the USGS W-phase solution: 29° NE and **63° W**.

  Each has one plane dipping west. If the fault dips west, UUSS and the regional solution make it
  gentle (34–38°) and the W-phase steep (63°): a real disagreement between professionals.
- **What the aftershocks show** (`out/magna-aftershocks.txt`). The best-fit plane depends on
  which aftershocks are used:

  | Aftershocks used | Number | Best-fit plane | Dip, 90% range (1,000 resamples) |
  | --- | --- | --- | --- |
  | All within 15 km | 1,833 | 26° toward 258° | 24–28° |
  | Depth 4–16 km (v1's fit) | 1,785 | 22° toward 258° | 20–24° |
  | Depth 4–16 km, without the eastern cluster | 1,675 | 42° toward 258° | 38–46° |
  | All depths, without the eastern cluster | 1,686 | 47° toward 257° | 42–53° |
  | Depth 4–16 km, within 4 km of the epicenter | 1,543 | 50° toward 260° | 45–55° |

  - **What holds in every subset: the plane dips west** (toward 257–260°). It lies 72–87° from
    the north-east-dipping planes of UUSS and the USGS regional solution, and 50–77° from the
    W-phase's 29° NE plane. The aftershocks rule out the north-east-dipping planes.
  - **What does not hold: how steeply.**
    - v1's 22° leans on a separate cluster more than 5 km east of the mainshock: 147
      aftershocks, 5–14 km east, mostly 3–8 km deep (10th–90th percentile 2.6–8.2 km).
    - Without it, the main cloud is nearly a ball: its spread (one standard deviation) is 1.8,
      1.6 and 1.2 km along its three axes. Its best plane dips 42–47°.
    - That is 11–16° from UUSS's 34° W plane, 7–12° from the regional 38° W plane and 17–22°
      from the W-phase's 63° W plane. **So the aftershocks can't choose among the professionals'
      west-dipping planes.**
  - **The eastern cluster:** Kleber and others (2021) describe aftershocks concentrated in the
    Saltair graben and the West Valley fault zone, and Wells and others (2024) put some on the
    steeper, east-dipping West Valley fault. The eastern cluster may be some of these; we have
    not matched them event by event.
  - v1's angles (14° from UUSS's 34° W plane, 83° from its steep plane, and so on) were measured
    against the 1,785 at 4–16 km, not all 1,833.
- **The papers agree the fault dips west and debate its shape:**
  - The mainshock slipped "on a shallow (30–35°) west-dipping fault at ~9- to 12-km depth," read
    as the deep, curved (listric) part of the Wasatch fault (Pang and others, 2020).
  - GPS and radar give "a shallowly west-dipping plane" (Pollitz and others, 2021).
  - A later relocation (Wells and others, 2024) puts some aftershocks on the steeper,
    east-dipping West Valley fault and argues for a less curved Wasatch fault.

  We present the fault's shape as **debated** (Gus, 2026-12-11), which is good science to show
  students.
- **Cautions:** ComCat's routine locations put the mainshock at 11.9 km, below most of the
  aftershocks (6–10 km), and depths can be off by kilometers; the 1,833 are not relocated. For
  students the point that stands is the narrow one: the cloud dips west, not north-east. How
  steeply is a good question for a club, with the subsets above.

### 2.6 What this means for the module

- **Real data work** for normal faulting (Magna, West Valley City) and strike-slip or oblique
  faulting (south of Evanston, Howell 2019, Kanarraville 2023: 25 of 26 and 22 of 22 analyst
  polarities fit).
- **Reverse faulting has no good Utah example** (2 of 131: one near Helper in the coal fields,
  one near Maeser in the Uinta Basin with a reported depth of 68 km). The Builder can show it; a
  real one would come from outside Utah, or not at all.
- **Pick quakes deeper than about 7 km with stations all around.** Shallow ones put every
  station on the rim.
- **One sign around the rim is a puzzle, not an answer.** All pulls (Kenilworth) or all pushes
  (Torrey, 2026) from near-level rays fit a collapse or a blast, and also a reverse or a normal
  fault. F flags these and says why (section 6, the one-sign rule).
- **Use the analysts' pick time as the zoom point** and let students judge up, down or "can't
  tell." Then compare with the analysts' polarity: agreement is high, and the few disagreements
  are worth a discussion: as with P and S picks, differences between careful readers are
  teaching material.

## 3. Takeoff angles

A station's place on the ball needs its takeoff angle: how steeply the ray left the quake. It
depends on the distance, the quake's depth and the rock speeds.

- **Near the quake** the first P comes **up** from below (takeoff over 90°).
- **Farther out**, past 80–120 km depending on depth, the first P is a wave that went **down** to
  a deeper, faster layer of the crust and ran along it. It leaves at about 67° or 52° from
  straight down (Figure 5, left).
- **The wave along the top of the mantle (Pn)** comes first only much farther out: beyond about
  260 km in UUSS's flat model (`out/takeoff.txt`). For Junction, the site says beyond about
  200 km (`docs/theory/s-minus-p.md`, D45), a different calculation. Both are well beyond the
  80–120 km jumps.

![Left: takeoff angle (0 = straight down) against distance (0 to 300 km). Gray dots, UUSS's angles for 1,096 arrivals: above 90 degrees (upward) near the quake, falling to just over 90 by 100 km, with a second band near 50 degrees beyond about 120 km. Blue lines, a flat-layer Utah crust for quakes 4 and 12 km deep, follow the dots: they fall from 170 to just above 90 degrees, then jump down to 67 and 52 degrees where the first wave switches to deeper, faster layers. Right: two maps of first motions around the epicenter (filled: up; open: down). Normal, West Valley City: mostly up all around, with down to the far north and south. Oblique, south of Evanston: down to the north-west and the south-east, up to the west and south-west and the north-east.](img/focal-takeoff.png)

*Figure 5. Left: UUSS's takeoff angles and those of a flat-layer Utah crust (UUSS's Wasatch Front
model, 1981–2012). Right: the same first motions as Figure 3 placed on a map, the "azimuth only"
shortcut. Data: takeoff angles and picks, UUSS via USGS ComCat; first motions read from UU
records (doi:10.7914/SN/UU) via EarthScope; mechanisms: USGS ComCat.*

We compared four ways to get the angle with **UUSS's own** (from its location program, which
come in ComCat with every arrival), on the 869 polarities of section 2.4:

| Way | What it needs | Fit to the published mechanism | What it gets wrong |
| --- | --- | --- | --- |
| **(d) UUSS's angles** from the QuakeML | Nothing: they come with the picks | **88.7%** | Only for stations UUSS picked; not for school Shakes or computer picks |
| **(a) Flat layers in the browser**: UUSS's "Wasatch Front" model (3.4, 5.9, 6.4, 7.5 and 7.9 km/s; layer tops 0, 1.4, 15.5, 25.4, 42 km), the first arrival of the direct wave or of a wave along a faster layer | Depth, distance; about 40 lines of code | **85.0%** (median 1.6° from UUSS's; 78% within 10°; 90% within 31°) | Flat, uniform layers; no Colorado Plateau model; no station heights. Near 80–120 km, where a wave along a deeper layer overtakes the direct P, it can pick the wrong one: a jump of up to 40° |
| **(b) A table made offline** with ObsPy TauP (the same layers on iasp91's mantle; or plain iasp91) | A JSON table by depth and distance | 84.9% (Utah layers), 85.4% (iasp91) | **About the same as (a).** Plain iasp91 is slightly closer to UUSS's angles (median 0.7° against 1.6°; 83% against 78% within 10°) and fits 3 more polarities; but it is one more file to keep, and iasp91's crust is not Utah's |
| **(c) Azimuth only**: every station on the rim (takeoff 90°), or a map of first motions | Nothing | 84.0% on the rim | Most local rays leave nearly level, so the rim scores well. But the rim shows only where the planes cross it: **it cannot show how steeply they dip**, or tell a normal fault (pulls in the middle) from a strike-slip one. On a map (Figure 5, right) a strike-slip quake shows rough quadrants; a normal one shows pushes almost everywhere |

**Recommendation:**

- Use (d) whenever UUSS picked the station.
- Fall back to (a) in the browser for any other station, and say so on screen ("angle computed
  from a simple Utah crust").
- (b) is about as good but needs a table file: keep it in reserve if (a)'s jumps cause trouble.
- Use (c) only as a **teaching step** in the Builder: the station map beside the ball shows why
  a map of first motions is not yet a beach ball.
- That plain iasp91 sits closer to UUSS's angles than UUSS's own documented model hints that UUSS
  no longer uses the 1981–2012 model. Which model it uses now goes in the note to UUSS (Gus,
  2026-12-11; section 7). It blocks nothing, since we use UUSS's angles where they exist.

## 4. Visualizing faults: the options

### 4.1 How a beach ball is drawn, and whose code

- **The projection:** lower hemisphere, **equal area** (Schmidt). A ray leaving at takeoff angle
  *i* and azimuth *φ* is drawn at radius √2·sin(*i*/2) (1 at the rim) in direction *φ*. Upward
  rays are drawn at the opposite point. Equal area keeps the quadrants' sizes honest. The other
  common projection (stereographic) swells the rim.
- **The fill:** for each pixel, compute the P radiation for that ray (Appendix B) and shade it
  if positive. That is exact and about 30 lines on a canvas. The two planes are drawn as curves
  on top, for crisp lines and for dragging.
- **Checked** (`out/figures.txt`), on six mechanisms:
  - **The lines:** our Python version of exactly this puts the nodal lines where ObsPy's
    equal-area moment-tensor drawing (`plot_mt`) does. 99.5–99.7% of pixels agree within
    r < 0.97 of the center; the difference is edge pixels. This check compares only where the
    lines fall, not which side is shaded: it scores max(agree, 100 − agree), because our quick
    rasterizer can't untangle `plot_mt`'s patch colors. A ball with pushes and pulls swapped
    would score the same.
  - **The shading:** checked against the moment tensor itself. At every pixel of the ball,
    about 70,700 for each mechanism, the sign of our 2(**n**·**r**)(**d**·**r**) matches the sign
    of **r**·M·**r**, with M from Aki and Richards' strike–dip–rake formulas: 100%. A mirror
    image or a swapped sign would fail this.
  - ObsPy's `plot_dc` also compares shading, and agrees on 96–98% (next point); the straight-down
    ray equals Mrr.
  - **A trap for the tests:** ObsPy's `beach()` with strike, dip and rake (its `plot_dc`) draws
    the planes as **ellipses**, an approximation from the old MATLAB code. It differs from the
    true curves on 2–4% of the ball. Test against the tensor and `plot_mt`, not `plot_dc`.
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
  ("dips 50° toward the west," "the hanging wall slides down and a little to the left"). A
  **depth** slider for the station map.
- **Three linked views:**
  1. **The fault block** in 3-D: a box cut by the fault plane, the hanging wall sliding along
     the slip direction (an animation on Play), with squeeze and stretch arrows for the P and T
     axes. Drawn in SVG from a fixed, turnable viewpoint (two convex pieces, painted back to
     front): no WebGL library (three.js alone would add several hundred KB).
     - **Decide the fallback first:** build the block alone, try it on a Chromebook and with a
       few people, and only then build the rest.
     - If it reads poorly, use a map view and a cross-section side by side, as in Figure 1.
  2. **The beach ball**, with both planes; the one chosen as the fault drawn solid. "Swap the
     planes" shows the same ball from the other fault, the auxiliary-plane lesson in one click.
  3. **A station map:** 12–24 made-up stations at chosen distances around the epicenter, each a
     filled or open dot, and each also drawn on the ball at its takeoff angle (computed as in
     section 3a). Change the depth and watch the dots slide across the ball. This shows why a
     map of first motions is not a beach ball (section 3c).
- **Presets:**
  - Utah normal (strike 180, dip 50, rake −90: it dips west, like the Wasatch fault);
  - strike-slip (right-lateral) and reverse;
  - **Magna** (UUSS's mechanism);
  - **a blast** (all pushes: an explosion, not a double couple) and **a mine collapse** (all
    pulls), drawn as single-color balls with a note. The note says that near-level rays from a
    normal or a reverse fault can look the same (section 1.4).
- **Predict first**, as elsewhere: "Before you move the rake to −90, which way will the middle of
  the ball turn?"

### 4.3 (b) A real-data investigation: Quake Explorer F

Quake Explorer's pattern fits: Predict · Explore · Why? · Check.

1. **Predict:** "Utah is stretching east–west. Will the stations to the east and west of the
   quake see pushes or pulls? The station right above it?"
2. **Read first motions:** a strip of zoomed vertical records, one per station (about 1 s around
   the analysts' P pick, 1–10 Hz forward filter). For each: **Up**, **Down** or **Can't tell**.
   About 15 stations for a class (the clearest, chosen to cover all directions), all of them for
   a club. The strip is F's own; P8's Wadati step lives in Quake Locator, which already has
   per-station picking (Gus, 2026-12-11).
   - **Channel notes:** beside a record, the strip shows Quake Explorer's existing notes:
     `SENSOR_NOTES` (SUU's up-down sensor from 2025 on, D45) and the preset's `stationNotes`
     (SGU's weak record in 2020 and its weak up-down sensor from December 2023 to May 2024).
   - F leaves those channels out of the 15 it picks for a class and out of the computer's fit.
   - Neither station was picked in the five quakes we read, so no number here changes.
3. **Watch the ball fill:** each answer lands as a dot at UUSS's takeoff angle.
4. **Fit the planes:**
   - **F1:** set strike, dip and rake with sliders; the planes stay at right angles. The misfit
     count shows how many dots are on the wrong side.
   - **F2:** drag the two planes on the ball (mouse, touch and keyboard). Then **"Let the computer
     try"**: the grid search of section 2.4, in the browser (93,312 trials × 50 stations; time
     it on a Chromebook, and use a coarser first pass if it is slow, as FPFIT does).
5. **Check:** UUSS's moment tensor, the analysts' polarities beside the students' own, and the
   kind of fault. For a quake that meets the one-sign rule (Kenilworth), the Check explains why
   the ball can't decide (section 1.4).
6. **Which plane?** (F2) For Magna, the aftershock cross-section of Figure 4 with both planes
   drawn in: students see that the cloud dips west, not north-east. A club can fit the plane
   with and without the eastern cluster and see why the dip is uncertain. For other quakes: the
   mapped faults (link to I7).

**Quakes:**

- **Magna:** the offline sample exists. Add its polarities, takeoff angles and mechanisms, and
  the 1,833 aftershocks (after the mainshock, M0.5 and up, within 15 km). These are exactly the
  events in the Aftershock Lab notebook's saved copy after the same filter; `magna_aftershocks.py`
  checks the ids.
- **West Valley City, Feb 2026:** normal, 54 clear stations, in the Salt Lake Valley; a new
  sample.
- **Contrast:** south of Evanston, Jan 2026, or Howell, 2019 (strike-slip; a new sample).
- **Puzzle:** Kenilworth (all pulls; the sample exists). Its notes wait for UUSS's answer
  (section 7).
- **Live:** any Utah quake in the list with a moment tensor and phase data, flagged like the
  clear-S hints (D33), with the channel notes for its date.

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
  in half by the teacher beforehand: the lower half is the beach ball.

### 4.5 Recommendation: (c), both, linked

- The **Builder** teaches the idea (fault types, the radiation pattern, two planes) in one
  period, needs no data, and works on any school network.
- **F** is where it becomes science: real records, students' own readings, a professional answer
  to check against, and aftershocks that rule out one of the two planes.
- They share one module (`lib/focal.js`), and each links to the other: from F's Check, "Open
  this mechanism in the Builder"; from the Builder's Magna preset, "Try it on the real records."
- **Order (Gus, 2026-12-11):** Builder first. It is smaller, it settles the drawing code and the
  tests, and it is useful on its own if F waits. Then F1, then F2.

## 5. Where it lives, and the activity cards

| Piece | Home | Why there |
| --- | --- | --- |
| Beach Ball Builder | A new app, `app/beach-ball/`, under Apps › In development, then promoted (D36) | Made-up, like Build a Wiggle; a full app with a guide (D34) |
| F. Which way did the fault move? | Quake Explorer, a prototype tab like E (D43) | Same quakes, picks and data path; Predict · Explore · Why? · Check |
| "Faults and beach balls" | A new science page in The Science, after "Which way the ground moves" | Fault types, pushes and pulls, the ball, two planes, Utah's stretching (Figures 1, 2 and 4 redrawn for the site) |
| Club extension | A section in the Aftershock Lab notebook (live since D47): Magna's cross-section and the plane fit, with and without the eastern cluster | The notebook already loads Magna's aftershocks. Its saved copy (2,533 events: within 20 km, from 11 March 2020, every magnitude) is filtered to F's 1,833. A changed notebook needs a new tag, `notebooks-v2`, with the links moved to it (`docs/developers/notebooks.md#links`) |
| Utah's beach balls | A layer in the proposed catalog tool (I7, E14) | Figure 2 as a map students can explore |
| Its own app (not recommended) | | Would duplicate Quake Explorer's quake loading and picks |

**Activity cards (D19), after testers:**

1. **"Pushes and pulls"** (class, one period): the hands-on demo, then the Builder.
   - Apps and tools: Beach Ball Builder.
   - Standards: GEOL.3.3, ESS.2.3, CS 9/10.DA.3.
2. **"Which way did the fault move?"** (class or club, one period; a 15-minute demo with Magna).
   - Apps and tools: Quake Explorer (F) and the Beach Ball Builder, which F's Check opens.
   - Before this: card 1 and Quake Explorer C ("Which way did the ground move?").
   - Standards: GEOL.3.3, GEOL.3.2, ESS.4.1, CS 11/12.DA.1.
3. Later, **I7's card** links to both.

Both hubs list card 2, and the Builder's hub lists card 1 too. That matches
`tests/teacher-cards.test.js`: a hub may list only cards that name its app under "Apps and
tools," and "Before this" names a lesson, not an app the card uses (D19, D25). So the Builder
goes under card 2's "Apps and tools," not only "Before this."

**Later, with school Shakes (setup S):** one Shake gives one dot, too few for a ball. A card
could ask "Does our Shake agree?": read its first motion for a regional quake and place it on
UUSS's ball. Five school dots would add stations UUSS doesn't have. First check each Shake's
sign: compare its first motion with a nearby UU station's for the same quake. Nothing goes to or
from Raspberry Shake servers, and no Shake is moved (D26).

## 6. Effort, build order and tests

**Effort** (v2: v1's estimate was optimistic):

- **Phase 1, the Builder: medium.** The 3-D block is the main risk, so try it first and decide
  the fallback then (section 4.2).
- **Phase 2, F, in two parts:**
  - **F1, read and check: medium to large, about the size of investigation E.** This covers:
    - the new data path;
    - two new samples (West Valley City, a strike-slip quake), plus Magna's and Kenilworth's
      additions;
    - the reading strip with its channel notes;
    - the ball filling with dots;
    - sliders with the misfit count;
    - the Check.

    F1 stands on its own: a class can read, see the ball and check against UUSS.
  - **F2, fit and choose: medium.** Dragging the two linked planes on the ball by mouse, touch
    and keyboard; the computer's grid search; Magna's cross-section.
- **Phase 3: small.** The two cards, the notebook section with its new tag, the catalog layer.
- **Together, clearly more than E plus Build a Wiggle,** which v1 said.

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
   - the moment tensors of the test mechanisms (`mt_use`), and `plot_mt` rasters for 6
     mechanisms (or the nodal-curve points);
   - takeoff angles from the flat layers and from TauP with the same model;
   - Magna's, West Valley City's and Kenilworth's saved first motions with their expected best
     fits.
3. **The Builder** (`app/beach-ball/`): first the 3-D block on its own (try it, decide the
   fallback), then the three views, presets, guide `apps/beach-ball.md` with screenshots
   (`tools/figures/…-screens.mjs`), an All apps row with its picture (`site-graphics.mjs`), the
   Apps menu, the Prototype badge.
4. **The science page** "Faults and beach balls," with site versions of Figures 1, 2 and 4.
   They are drawn by `tools/figures/science-focal.mjs`, which imports `lib/focal.js`, the apps'
   own code (D16), from real data. Then its row in the standards crosswalk.
5. **The data path:**
   - `lib/fdsn.js` keeps `polarity` and `onset` and reads each arrival's azimuth and takeoff
     angle;
   - both data sources get `getMechanisms()` (ComCat moment-tensor and focal-mechanism
     products; planes from the axes when only axes are given);
   - samples gain a `focal.json` (polarities, takeoff angles, mechanisms; for Magna the 1,833
     aftershocks);
   - new samples: West Valley City 2026 and a strike-slip quake.
6. **Quake Explorer F1** (prototype): the reading strip with the channel notes, the ball with
   dots, the sliders with misfit, the Check (with the one-sign note).
7. **Quake Explorer F2:** plane dragging (mouse, touch, keyboard), the computer's fit, the Magna
   cross-section.
8. **Phase 3 (after testers):** the two activity cards, the notebook section (tag `notebooks-v2`),
   the catalog-tool layer.

**Tests** (in `npm test` unless noted):

- `focal.test.js`:
  - the other plane, the axes and the class against the ObsPy fixtures (within 0.5°);
  - planes from P and T axes reproduce the USGS planes for Magna (within 1°);
  - a ray straight down gives Mrr;
  - every point of a plane curve has zero amplitude.
- `focal-draw.test.js`:
  - **the shading:** at a grid of points across the ball, the drawn fill is a push exactly where
    the tensor's **r**·M·**r** is positive, with M computed from the tensor formulas, not from
    **n** and **d**. Test the six check mechanisms and about 50 random ones. This catches a
    mirror or a swapped sign.
  - **the lines:** the nodal-line pixels against the `plot_mt` fixtures (at least 99%).
- `focal-takeoff.test.js`:
  - flat layers against the Python values (within 0.1°) and TauP (within 2° away from the
    crossover distances);
  - for depths 4–12 km, the first jump to a deeper-layer wave falls between 75 and 125 km and
    lands on 67° or 52°, a crustal layer; the mantle wave is not first before 250 km
    (`out/takeoff.txt`: 79.5–119.5 km; the mantle from 257.5 km).
- `focal-fit.test.js`:
  - the grid search on Magna's saved first motions lands within 25° of UUSS's mechanism, and
    on West Valley City's within 15°;
  - **the one-sign rule**: a quake is flagged when every analyst polarity has the same sign and
    there are at least 8 of them. Of the 52 quakes checked, exactly two are flagged: Kenilworth
    (17 down) and Torrey 2026 (22 up, normal per UUSS) (`out/first-motions.txt`). The flag says
    the ball can't decide, not that the event is a collapse or a blast.
- `focal-data.test.js`: the samples' polarity counts match `tools/focal-check/out/` (Junction 7
  up and 4 down; Magna 38 and 11; Kenilworth 0 and 17); Magna's aftershocks number 1,833; every
  focal sample carries its mechanism's maker and credit; the reading strip shows the SUU and SGU
  notes for their dates.
- The usual guards: app list, doc links, teacher cards (D19), site graphics, the site check at
  three widths.
- **Not automated:** dragging the planes by mouse, touch and keyboard; the 3-D block on a
  Chromebook; the reading strip at phone width; testers reading first motions by hand.

## 7. Questions

**For Cleat** (all open):

1. **Level:** a regular class (Earth science, geology) or mainly clubs and the research track?
   The Builder suits both; F's full version (all stations, the computer fit) suits clubs.
2. **How do you teach it now?** Paper stereonets, an animation (IRIS's "Focal Mechanisms
   Explained"), a block model? What should we not repeat?
3. **Which quakes?** We suggest Magna 2020 and the 2026 West Valley City M3.5 (normal), a
   strike-slip quake (2026 near the Utah–Wyoming line, or Howell 2019), and Kenilworth as a
   puzzle. Others you use?
4. **The hands-on part:** what did you have in mind? Would the blocks, the stations around a
   table and the cut ball (4.4) work in your classes?
5. **Depth of detail:** stop at "the ball shows the kind of fault and two possible planes," or
   go on to takeoff angles and fitting?

**For Gus: answered 2026-12-11** (relayed by M1):

1. **The plan:** yes, (c) in phases, the Builder first, then F. No outside critiques: Cleat, a
   seismologist, is the expert reader, and M1's review stands as the review.
2. **Names:** "Beach Ball Builder" and "F. Which way did the fault move?" stay.
3. **Kenilworth:** ask UUSS first. No site page changes (Quake Explorer C, "Which way the ground
   moves") until UUSS answers. Gus or Cleat sends the question; M1 drafts it from section 1.4.
4. **Magna:** present the fault's shape as debated, with the narrower claim of section 2.5.
5. **PHYS.4.1:** left off.
6. **Order with P8:** no longer a question (note below).
7. **UUSS's current velocity model:** it goes in the same note to UUSS and blocks nothing.

**Note on P8** (Gus, 2026-12-11): the Wadati step lives in Quake Locator and enters as a
prototype. Quake Locator already has per-station picking, and P8 rates a new Quake Explorer
investigation "Not now" (`planning/plan-wadati.md`, section 3). F builds its own reading strip,
and nothing shared has to be built first. The two plans don't clash: P8 claims no Quake Explorer
letter and adds sections to existing science pages, not a new page.

**For the note to UUSS** (M1 drafts; Gus or Cleat sends):

- **Kenilworth, uu80158051 (M2.7, 2026):** does UUSS consider it mining-related (a collapse)?
  All 17 analyst polarities are down; ComCat's type is "earthquake."
- **The velocity model:** which model has UUSS used for locations and takeoff angles since 2012?
  The documented one is for 1981–2012, and plain iasp91 is closer to the angles in ComCat (median
  0.7° against 1.6°).
- **Optional:** Junction (uu80162166) at TMU. The analysts marked "up"; our 1–10 Hz reading
  swings down 0.06 s after their pick. Is there a small earlier arrival there?

## 8. Risks and limits

- **Professionals disagree** about how steeply Magna's fault dips (the W-phase's 63° W against
  the regional solutions' 34–38° W). The aftershocks rule out the north-east-dipping planes but
  don't settle the dip (section 2.5). We show this as science, not as error.
- **Rays near a plane** can go either way; F should accept "can't tell" and count those as
  neither right nor wrong.
- **Far stations** (beyond about 80 km): the first P may be a small wave through deeper, faster
  crust before the bigger direct P (perhaps TMU for Junction). The reading strip should zoom on
  the analysts' pick and say so.
- **Shallow quakes** put every station on the rim, where the dip can't be read (Junction,
  Kenilworth). And one sign around the rim fits a fault as well as a collapse or a blast
  (Kenilworth, Torrey). Choose deeper quakes for F's main examples.
- **Automatic readings** are a stand-in: they read more stations than the analysts, but the
  extra ones are right less often (75% against 91%). Testers confirm by hand before F's numbers
  go into a card.
- **Faulty channels:** SUU's up-down sensor from 2025 on, SGU in 2020 and from December 2023 to
  May 2024. F shows Quake Explorer's notes and keeps them out of the class set and the fit.
- **The user interface itself:**
  - Dragging two planes that stay at right angles, on a ball a few centimeters across, by
    trackpad on a Chromebook, by finger on a phone, and by keyboard, is new for our apps and may
    confuse.
  - A strip of 15–50 small records must stay readable at 390 px.
  - The 3-D block may read poorly on a small screen.

  So: sliders first (F1), dragging second (F2), and each tried on a Chromebook and a phone early.
- **Effort:** F is larger than v1 said; the F1/F2 split lets F1 ship as a prototype on its own.
- **Moment tensor against first motions:** the start of the rupture and the slip as a whole can
  differ by 10–20°. The Check should say "close," not "exact."
- **Data:** ComCat products can be revised. The samples freeze them, with the maker and date in
  their ABOUT.txt and the page credit (UU via EarthScope; USGS ComCat; the mechanism's maker).
- **Constraints:** no Raspberry Shake servers, no student data (answers stay in the browser, as
  in Quake Explorer), browser-only, every page credits its data.

## 9. Response to the review

M1's review of v1 (`planning/review-m1-focal.md`, 2026-12-11), point by point. New numbers come
from the v2 additions to the check scripts (Appendix A); every v1 number reruns unchanged.

| Review point | Response | What changed |
| --- | --- | --- |
| **Error 1.** "Pn" is the wrong name for the 80–120 km jumps; TMU stated as fact | Accepted | "A wave through deeper, faster crust" in 2.3, 3 (text and table), 8 and the takeoff test. `takeoff.py` now prints the first jump for depths 4–12 km (79.5–119.5 km, to 67° or 52°, crustal layers) and where the mantle wave first comes first (257.5–267.5 km). TMU is "a likely cause, not tested," with UUSS's 90° and the 0.06 s lag |
| **Error 2.** Magna's 22–26° rests on the eastern cluster; "the aftershocks decide" | Accepted | `magna_aftershocks.py` fits five subsets with a bootstrap. The claim is now "the plane dips west, not north-east" (Summary, 1.3, 2.5, 4.3, 4.5, 8); "the aftershocks decide" is gone. 2.5 gives the subset table, links the cluster to Kleber 2021 and Wells 2024, and says v1's angles used the 1,785. Figure 4 is redrawn (the cluster marked, both fits, a legend), with new caption and alt text. Our "within 4 km" subset is the epicentral distance at 4–16 km depth: 1,543 events, 50° (the review had 1,594 and 52°, definition not stated); same conclusion. The angle to the north-east planes is 72–87° for UUSS's and the regional one, 50–77° for the W-phase's (the review: 74–83°) |
| **Error 3.** Kenilworth: the fit doesn't favor a collapse; the "no fault fits both" test needs a rule | Accepted; the rule changed | Rewritten in the Summary, 1.4, 2.4 and 2.6: the fit can't decide (reverse 1 wrong, all pulls 2 wrong: DCU and OWUT, now printed); the case is the setting and the 17 downs. We found a mirror case, Torrey 2026 (22 up, normal), and use it. The rule runs on the analysts' polarities ("all one sign, at least 8"), not on every clear reading, since the reader's two rim ups would fail it. Of 52 quakes it flags only Kenilworth and Torrey, so the flag means "the ball can't decide." Gus: ask UUSS first |
| **Error 4.** Takeoff (b), "nothing better than (a)" is wrong | Accepted | Row (b): "about the same," with iasp91's 0.7° against 1.6° and 83% against 78%; (b) kept in reserve. The hint about UUSS's model is in the note to UUSS (Gus's question 7 is answered) |
| **Misleading 1.** The drawing check compares lines, not shading | Accepted | Reworded (Summary, 4.1). `figures.py` now checks the shading against the tensor's **r**·M·**r** at every pixel (100% on six mechanisms). The planned `focal-draw.test.js` does the same at grid points |
| **Misleading 2.** "A careful student" overstates the reader | Accepted | "An automatic reader" (Summary, 2.3). The 91% against 75% split is printed and stated. The reader was rerun with the app's 4th-order filter: same motion at 166 of 166 stations clear with both. Testers confirm by hand (2.3, 8) |
| **Misleading 3.** The overlap with P8 is overstated | Accepted | The shared-panel text is gone (4.3, section 6). Gus's decision on P8 replaces question 6 as a note (section 7) |
| **Gap 1.** The effort estimate is optimistic; decide the 3-D fallback early; no UI risk | Accepted | F1 and F2 (Summary, 4.3, 6). The 3-D block is built and tried first (4.2, step 3). UI risks are in section 8 |
| **Gap 2.** Card 2 and the Builder's hub conflict with `tests/teacher-cards.test.js` | Accepted | Card 2 lists the Builder under "Apps and tools" (F's Check opens it), so both hubs may list card 2 (section 5) |
| **Gap 3.** SUU's and SGU's faulty channels | Accepted | F shows Quake Explorer's notes and keeps those channels out of the class set and the fit (4.3, 6, 8). Neither was picked in the five quakes we read |
| **Gap 4.** The notebook: a new tag; which Magna set | Accepted | `notebooks-v2` with the links moved (Summary, 5, 6). The saved copy (2,533) filtered to F's selection gives the same 1,833 ids, checked by `magna_aftershocks.py` |
| **Gap 5.** The source log: references, "four figures," Figure 5's credit | Accepted | Full references for Frohlich 1992, Kagan 1991 (Crossref) and Aki and Richards 2002 (Open Library), marked "cited only." "Five figures." Figure 5's caption has its credit |
| Nit: Figures 1, 2 and 5 against 1, 2 and 4 | Accepted | 1, 2 and 4 in both places |
| Nit: "one for each app, D19" | Accepted | "D19: one card per activity" |
| Nit: Sand Point will have a USGS mechanism | Accepted | "Of our Utah samples in Quake Explorer" |
| Nit: "Every Utah mechanism" against "five left out" | Accepted | Figure 2's caption: 126 of 131, and why |
| Nit: "a line through the middle" for strike-slip | Accepted | "Two straight lines crossing at the middle" (1.2) |
| Nit: about 93,000 mechanisms; ties counted twice | Accepted | 93,312 grid points; tie counts called grid points, about twice the distinct mechanisms (2.4) |
| Nit: 4 questions for Cleat listed, 5 in section 7 | Accepted | Five in both |
| Nit: "D19-notebooks is building it" | Accepted | "Live since D47" |
| Nit: D16 cited for Python figures; `science-focal.mjs` should import `lib/focal.js` | Accepted | D16 removed from the header; step 4 says the site script imports the apps' code |
| Nit: the "Utah normal" preset dips east | Accepted | Strike 180: dips west, like the Wasatch fault |
| Nit: cutting the ball needs a knife | Accepted | "Cut in half by the teacher beforehand" |

## Appendix A: the check scripts

`tools/focal-check/` (Python, ObsPy 1.5.2 in the `uhsn-sci` environment). Downloads are cached in
`tools/focal-check/.cache/` (git-ignored, about 45 MB); searches end on 2026-12-10 so reruns give
the same events. Printed results are in `out/*.txt`; `out/utah-mechanisms.json` (the 131
mechanisms, with maker and method), `out/first-motions.json` (every station's reading) and
`out/beachball-check.json` (the drawing check) are kept as reference data. Run in this order:

| Script | What it checks | Output |
| --- | --- | --- |
| `mechanisms.py` | Utah mechanisms in ComCat: makers, planes, kinds, stretching directions | `out/mechanisms.txt`, `out/utah-mechanisms.json` |
| `polarities.py` | Analyst polarities in ComCat and their fit to the mechanisms | `out/polarities.txt` |
| `first_motions.py` | First motions read from the vertical records; agreement; grid search. v2: the fit where the analysts marked a polarity or none; the reading with the app's 4th-order filter; the one-sign rule over all 52 quakes, and Kenilworth's all-pulls misfit | `out/first-motions.txt`, `out/first-motions.json` |
| `magna_aftershocks.py` | The plane of Magna's aftershocks against each nodal plane. v2: five subsets with a bootstrap, the eastern cluster, and the notebook's saved copy filtered the same way | `out/magna-aftershocks.txt` |
| `takeoff.py` | Takeoff angles four ways against UUSS's. v2: where the first jump falls, and where the mantle wave first comes first | `out/takeoff.txt` |
| `figures.py` | The beach-ball check against ObsPy; v2: the shading against the moment tensor at every pixel; Figures 1–5 (v2 redraws Figure 4 only) | `out/figures.txt`, `out/beachball-check.json`, `planning/img/focal-*.png` |

In v2 the scripts only gained lines. Every v1 line of `out/*.txt` reruns unchanged, and so does
`out/first-motions.json`; `out/beachball-check.json` gained the shading check. Figures 1, 2, 3
and 5 are byte-identical; only Figure 4 was redrawn.

## Appendix B: the recipe, for the D session

Coordinates: x north, y east, z down. Strike φs clockwise from north; dip δ to the right of
strike; rake λ in the fault plane from the strike direction (negative = normal, positive =
reverse). This is Aki and Richards' convention (2002), as used by ComCat, GMT and ObsPy.

- Fault normal **n** = (−sin δ sin φs, sin δ cos φs, −cos δ).
- Slip **d** = (cos λ cos φs + cos δ sin λ sin φs, cos λ sin φs − cos δ sin λ cos φs, −sin λ sin δ).
- Ray leaving at azimuth φ and takeoff *i* (0 = straight down): **r** = (sin *i* cos φ,
  sin *i* sin φ, cos *i*).
- **P amplitude** A = 2 (**n**·**r**)(**d**·**r**), from −1 to 1: positive is a push (first motion
  up), negative a pull. Upward rays (*i* > 90°) are drawn at φ + 180°, 180° − *i*; A is the same.
  For a unit double couple this equals **r**·M·**r**, with M = **n d**ᵀ + **d n**ᵀ.
- **Equal-area radius** ρ = √2 sin(*i*/2): 0 at the center, 1 at the rim.
- **The other plane:** swap **n** and **d** (flip both if the new normal points down), then read
  its strike, dip and rake back.
- **Axes:** T = (**n** + **d**)/√2, P = (**n** − **d**)/√2, B = **n** × **d**. From given P and T
  axes (UUSS's products): **n** = (T + P)/√2 and **d** = (T − P)/√2.
- **Kind of fault** from the plunges: P ≥ 60° normal; T ≥ 50° reverse; B ≥ 60° strike-slip;
  otherwise oblique. These are the thresholds usually credited to Frohlich (1992); not checked
  against the paper.
- **Plane curve:** with **a** along strike, (cos φs, sin φs, 0), and **b** down dip,
  (−cos δ sin φs, cos δ cos φs, sin δ), the points cos θ **a** + sin θ **b**, θ from 0 to 180°.
- **Grid search:** strike 0–355°, dip 5–90°, rake −180–175°, all 5° apart (93,312 grid points;
  a mechanism can appear once from each of its planes); misfit = stations whose sign of A differs
  from the reading. Report every tie, not one winner.
- **Angle between two mechanisms** (Kagan, 1991): the smallest rotation between their (T, P, B)
  frames over the four symmetric choices.
- **The one-sign rule:** flag a quake when every analyst polarity has the same sign and there
  are at least 8. Say the ball can't decide, not what the event is.

Checked numerically in `tools/focal-check/` against ObsPy (the other plane, planes from the
tensor, where the drawing's lines fall), against Mrr for a ray straight down, and against the
tensor's **r**·M·**r** at every pixel. The textbook formulas themselves were not read in a book
(`focal-sources.md`, sections 6 and 9).
