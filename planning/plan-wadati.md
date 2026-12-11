# Plan: "When did it happen?", a Wadati diagram for students

*Session P8-wadati. Version 1, 2026-12-10, for Gus and M1-master; Cleat (DRI) suggested the
module. A planning study: nothing here is on the site, and nothing is a decision until Gus makes
it. Companions: the source log `planning/wadati-sources.md`, the check scripts and their table in
`tools/wadati-check/` (kept in the repo, not on the site; section 2.1 says why), and the figure
`planning/img/wadati-mockup.svg`. US spelling.*

At each station, plot S − P against the time P arrived. If the ratio of the P and S speeds
(Vp/Vs) is the same along every path, the points fall on a straight line:

  tS − tP = (Vp/Vs − 1) · (tP − t0)

Where the line reaches S − P = 0 is the **origin time** t0, the moment the quake started. Its
slope is **Vp/Vs − 1**. No location, no distances and no wave speeds are needed.

## Summary

**It works on our data, with two cautions.** We fitted Wadati lines to the University of Utah
analysts' P and S picks for the 33 quakes of session D17's S − P check, which include Junction,
Magna, Kanosh and Enterprise (section 2).

| Quake (analysts' picks unless noted) | Stations with P and S | Distances | Vp/Vs | Origin time minus UUSS's |
| --- | --- | --- | --- | --- |
| Enterprise M3.4 (D9's live test) | 14 | 16–80 km | 1.72 | −0.03 s |
| Magna M5.7, 2020 | 5 | 4–52 km | 1.73 | +0.05 s |
| Milford M3.1 | 13 | 0–82 km | 1.73 | +0.31 s |
| Junction M3.3, live | 4 | 29–77 km | 1.81 | +0.12 s |
| Junction, Quake Locator's offline sample | 3 | 29–77 km | 1.82 | +0.32 s |
| Kanosh M3.3 | 4 | 14–57 km | 1.91 | +0.92 s |
| Kanosh M3.3, Quake Locator's 10 stations, S wherever it stands out (analysts' and computer's picks) | 8 | 14–141 km | 1.68 | −0.87 s |
| **24 quakes with 3+ stations** (median) | 3–14 | 0–97 km | **1.73** (half within 1.68–1.75) | **0.30 s** (90% within 2.0 s) |
| **11 quakes with 5+ stations** (median) | 5–14 | | **1.72** (half within 1.70–1.73) | **0.20 s** (90% within 0.6 s) |

- **Origin time.** With five or more stations, including one within about 25 km, the line gives
  the origin time to a few tenths of a second. With three or four stations it is usually within
  a second. Without a station near the quake, the line must be extended back a long way and a
  small tilt can move the crossing by 2–3 s: that happened at 3 of 24 quakes.
- **Vp/Vs.** The median is 1.72–1.73. That is just under the 1.74 in UUSS's location models (its
  1981–2012 documentation), and below the 1.76 implied by our apps' 5.8 and 3.3 km/s.
  - The apps' pair was chosen to get the km per second of S − P right (D9; L6, option A), not
    the ratio. Section 2.6 explains why both can be true. The same numbers answer D17's question:
    k grows with distance because the average P speed grows, while Vp/Vs stays about 1.73.
- **Distance.** Keep stations within about 200 km. Farther out, the first P has raced along the
  top of the mantle (Pn) but the big S has not. Beyond about 250 km those points sit 3–11 s above
  the line: the same bend Quake Explorer A shows.
- **Rough picks.** Moving every S by up to ±0.3 s (student-quality picks) shifts the origin time
  by a few tenths of a second and Vp/Vs by about 0.02. Which stations go in matters more than
  how carefully each one is picked.

**Recommendation:**

- **(a) A new step in Quake Locator, "When did it happen?",** after Locate and before Reveal.
  Students already pick P and S at up to 10 stations there; the Wadati diagram uses exactly
  those picks and nothing else.
- **Pattern.** It follows Quake Locator's "Place my own epicenter, then Find the best epicenter":
  drag a line, then **Find the best line**. Students read the origin time and the P ÷ S speed
  ratio. **Reveal** adds UUSS's origin time.
- **A new activity card,** "When did the quake start?", and a short section on Locating a quake.
- **Prerequisite: Quake Locator's time axis must read clock time,** not "seconds after the
  quake". Today the axis's zero gives the answer away (section 4.1).
- **Before the app work, a zero-code version:** students plot the clock times already in
  Quake Locator's CSV in a spreadsheet. **Later, a club notebook** (section 3).

**Effort:** medium for one follow-up D session. The clock-time axis is the largest ripple, since
it changes the guide's figures and screenshots. The CSV extension is small and could go into the
Quake Locator card now.

**Questions:**

- **For Cleat** (section 6): class or club, how he has taught it, and which quakes.
- **For Gus:**
  - the clock-time axis;
  - keeping 5.8/3.3 and explaining the 1.72 against 1.76 (recommended);
  - critics or not.

## 1. What students learn

1. **When the quake happened, without knowing where.** Each station is a stopwatch that started
   at an unknown moment. The farther the station, the later P arrives and the longer S trails
   it, so S − P grows in step with the P time. Run the line back to where S − P would be zero.
   That is the station that would sit on the quake: P and S arrive together the instant the
   quake starts.
   - This is the other half of what professionals solve for: *where* and *when*. Locating a
     quake (`docs/theory/locating.md:116`) says so but has nothing for students to do about it.
   - It also shows that extending a line far beyond the data is risky.
2. **Vp/Vs is a fingerprint of the rock.**
   - The slope gives the ratio of the two speeds, even though neither speed is known.
   - In a "Poisson solid" Vp/Vs = √3 ≈ 1.73 (Poisson's ratio 0.25). Most crustal rock lies
     between Poisson's ratios of 0.2 and 0.3 (Bormann et al. 2012).
   - Granite is low, about 1.71, and quartz-rich rock lower still. Gabbro is high, about 1.84
     (Christensen 1996).
   - Water-filled cracks raise the ratio and dry cracks lower it (O'Connell and Budiansky 1974).
   - Utah has its own example: Utah FORGE near Milford, where water was pumped into hot rock in
     2024. A Wadati analysis of more than 27,000 arrival-time differences from its microquakes
     found 1.86 (Gritto and Jarpe 2025). The quakes in our check give about 1.72.
   - Students meet Poisson's ratio only as a name. Two rules of thumb are enough: "near 1.73:
     ordinary crust" and "well above 1.8: wet, cracked or mafic rock".
3. **Why our apps use 1.76 and the rock says 1.72.** The apps' 5.8 and 3.3 km/s are tuned so
   that k, the km per second of S − P, comes out right on real quakes (D9, L6). From the formula
   k = Vp ÷ (Vp/Vs − 1), the same k with Vp/Vs = 1.72 means an average P speed of about
   5.5 km/s. Short paths through slow surface rock bring the average down (section 2.6). The
   lesson: a pair of numbers can be right for one job and slightly off for another.
4. **Lines that bend are telling you something.** Past about 200 km the points rise off the
   line: the first P took the fast path under the crust (Pn), but the big S did not. It is the
   same Moho that Quake Explorer A finds.

**Standards** (the codes already used on the site; paraphrases from the crosswalk):

| Standard | Where it shows up |
| --- | --- |
| PHYS.4.1 (wave speed depends on the medium) | P and S cross the same rock at different speeds, and their ratio depends on what the rock is and what fills its cracks |
| ESS.2.2 (model Earth's interior from seismic evidence) | Vp/Vs as evidence of rock type and fluids; the bend past 200 km shows the faster mantle below the crust |
| ESS.4.1 (hazards; why monitoring exists) | Origin time is one of the first things a network reports about a quake; how it is found with no location |
| CS 9/10.DA.3 (visualizations of real phenomena) | A graph that makes an invisible moment visible: the line's crossing |
| CS 11/12.DA.1 (computational models from data) | A straight-line model fitted by least squares; outliers; leave-one-out range; why extrapolation is fragile |
| GEOL.3.x (elective) | As ESS.2.2 |

## 2. Does it work on our data?

### 2.1 What we checked, and how

- **Script.** `tools/wadati-check/wadati-check.mjs` → `wadati-check.json`, using the apps' own
  modules (`fitLine`, `EarthScopeUSGSSource`, `aicPick`). It is kept in the repo because L6's
  lesson was that a calibration with no script behind it cannot be checked; the D session's
  reference tests read its table.
- **Quakes.** D17's 33 (the training and holdout events of
  `tools/quake-explorer/data/magnitude-events.json`, plus Enterprise); the one quarry blast had a
  single usable station. Every station where UUSS analysts picked both P and S counts, whatever
  its network or sensor (the diagram needs no position): 154 pairs from 32 quakes, 30 with two or
  more.
- **Fit.** Ordinary least squares of S − P on the P time, per quake. A "robust" variant leaves
  out, one at a time, any point more than 1 s from the line through the others (with 4 or more
  points; at most a quarter of them).
- **Reference.** UUSS's catalog origin time. It is not the truth: it comes from a HYP2000
  location with a layered model, whose S speeds used Vp/Vs = 1.74 (UUSS's 1981–2012 page). A
  difference of a few tenths of a second is a tie.
- **Computer picks.** The offline samples' AIC picks (on the vertical sensor), and, for six
  quakes out to 320 km, new AIC picks with the apps' picker: S on the horizontals (signal at
  least 3 times the noise) and P on the vertical (5 times) where the analysts had none.
- **Student-rough picks.** Every S moved at random by up to ±0.1, 0.2, 0.3 or 0.5 s, and every P
  by up to ±0.05 s; 2,000 tries each, from a fixed seed.

### 2.2 Results, quake by quake

The headline numbers are in the Summary table. The full table, 33 quakes, is in the JSON.

- **Good cases.** Quakes with many stations and one close to the quake give clean lines:
  - Enterprise: 14 stations, scatter 0.23 s, origin −0.03 ± 0.23 s, Vp/Vs 1.721 ± 0.020.
  - Magna: 5 stations, 4–52 km; +0.05 ± 0.12 s, 1.730 ± 0.016.
  - Three quakes 13–16 km northeast of Milford: 8–13 stations each; +0.07 to +0.31 s, 1.72–1.75.
  - Elmo (8 stations) and Kanarraville M3.9 (7): within 0.3 s; 1.70 and 1.73.
- **Bad cases.** The three worst are a Junction M3.0 (−3.0 s, 1.53), Mount Pleasant (−2.1 s,
  1.65) and Fayette (−2.0 s, 1.59). All had 4–6 stations and **no station within about 18 km**:
  the nearest P came 3.9–5.9 s after the quake, so the line had to be extended far.
  - Over the 24 quakes with 3+ stations, those whose nearest P came within 4 s of the quake
    (19 quakes) were off by 0.30 s at the median, worst 2.0 s. The other 5 were off by 0.73 s,
    worst 3.0 s.
- **The tie between the two answers.** A slope off by 0.05 moves the origin time by about a
  second when the stations average 15 s of travel. That is why a low Vp/Vs goes with an early
  origin time, and a high one with a late origin time, quake after quake.
- **The robust rule changed little.** It left out one point at 3 of 24 quakes, and the medians
  barely moved. For a class, a flag on a point more than 1 s off the line does more good than
  leaving points out automatically (section 4.3).

### 2.3 How many stations

Random subsets of the 7 quakes with 8 or more stations (300 per quake), compared with each
quake's fit using all its stations:

| Stations | Origin time moves by (median / 90%) | Vp/Vs moves by (median / 90%) |
| --- | --- | --- |
| 2 | 0.24 / 2.8 s | 0.05 / 0.51 |
| 3 | 0.11 / 0.81 s | 0.02 / 0.16 |
| 4 | 0.07 / 0.54 s | 0.02 / 0.10 |
| 5 | 0.06 / 0.41 s | 0.01 / 0.07 |
| 6 | 0.05 / 0.31 s | 0.01 / 0.05 |
| 8 | 0.01 / 0.14 s | 0.00 / 0.03 |

- **Minimum and target.** Three stations, the same minimum as locating, give an answer. Five or
  more, spread out in time, give a dependable one.
- **One near station.** One station close to the quake is worth more than another far one.

### 2.4 Distance range, and Pn

- **Analysts' S picks stop short.** None of the 154 pairs is farther than 97 km; UUSS's location
  page says S picks are used within about 80 km. To test farther, we used computer picks.
- **Six quakes out to 320 km, each against its line through the stations within 150 km:**
  - **Within 150 km:** 10–28 stations a quake; median distance from the line −0.10 to +0.08 s.
  - **150–200 km:** few stations at most quakes; medians −1.3 to +1.4 s. The two quakes with the
    most stations there (Torrey 20, Kanosh 6) stay within 0.3 s.
  - **200–250 km:** −0.4 to +4.1 s.
  - **250–320 km:** **+3.1 to +10.9 s above the line**, at every quake.
- **Why.** A simple two-layer crust (Quake Explorer's reveal model: 6.1 and 7.8 km/s, Moho at
  37 km) puts Pn first beyond about 190–200 km. A point that pairs Pn with the big S (Sg) sits
  Vp/Vs × (how much earlier Pn came) above the line: about 3–5 s at 250 km and 6–8 s at
  300 km, as observed.
  - Figure panel b shows it for Kanosh: the stations at 248 km and beyond (BSUT, BGU, SPU and
    MCU) rise off the line.
- **The rule.** Draw the line through stations within about 200 km. Farther stations can be
  shown as a "what bends here?" question, but not fitted. A Pn paired with an Sn would stay on
  the line, but Sn is weak and students will pick Sg.

### 2.5 Computer picks, and picks as rough as a student's

- **Computer picks agree in a broad way.** With computer picks added where the analysts made
  none, the stations within 150 km gave Vp/Vs 1.69–1.77 and origin times −0.88 to +0.51 s from
  UUSS's at the six quakes.
  - Where the analysts had only 3–4 stations, more stations changed the answer a lot. Kanosh went
    from 1.91 / +0.92 s with 4 analyst stations to 1.70 / −0.20 s with 28: with so few
    stations, one or two S picks tilt the line.
- **The offline samples' computer picks are weaker.** They are made on the vertical sensor.
  - Junction within 150 km: 9 stations, 1.71, −0.64 s.
  - Magna's mainshock: unusable, because most of its records are clipped (its note among Quake
    Locator's classic quakes).
- **Quake Locator's actual 10 stations,** with S wherever it stands out (analysts or computer):

  | Quake | Stations with P and S | Vp/Vs | Origin time minus UUSS's |
  | --- | --- | --- | --- |
  | Junction | 5 | 1.72 | −0.73 s |
  | Kanosh M3.3 | 8 | 1.68 | −0.87 s |
  | Enterprise | 8 | 1.85 | +1.00 s |

  Enterprise's set includes TMU at 214 km, with computer P and S. Without it, its 7 analyst
  stations give 1.77 and +0.39 s. So a class should expect "within about a second" from its own
  picks.
- **Student-rough picks** (S by up to ±0.3 s, P by up to ±0.05 s):
  - Offline sample, 3 stations: the origin time is within 0.34 s of UUSS's at the median, 0.72 s
    at 90% (0.32 s with the analysts' own picks). Vp/Vs moves by 0.02 (90%: 0.05).
  - Enterprise, 14 stations: 0.11 s and 0.28 s; Vp/Vs moves by 0.01.
  - With S off by up to ±0.5 s, the offline sample is within 1.0 s at 90%.
  - Random pick errors matter less than the choice of stations.
- **Holding the ratio fixed** (a "going further" for clubs):
  - Each station then gives its own origin time, t0 = tP − (S − P) ÷ (Vp/Vs − 1); one station
    is enough.
  - Held at 1.73, the median station-by-station origin time is within 0.20 s of UUSS's (90%:
    0.64 s; median offset +0.01 s) over 32 quakes, steadier than the free line.
  - Held at the apps' 1.758, it runs 0.19 s late at the median.
  - The close match at 1.73 is partly built in: UUSS's origin times come from a model with
    1.74. The free line assumes no ratio at all, which is why it is the class version.

### 2.6 What it says about Utah's rock and the S − P constant

Each station's own ratio tS ÷ tP, timed from UUSS's origin, by distance (154 analyst pairs):

| Distance | Pairs | Median tS ÷ tP | Average P speed along the path | k = Vp ÷ (Vp/Vs − 1) | D17's measured k |
| --- | --- | --- | --- | --- | --- |
| 0–20 km | 61 | 1.68 | 4.7 km/s | 6.8 | 6.78 |
| 20–50 km | 53 | 1.73 | 5.5 km/s | 7.5 | 7.38 |
| 50–100 km | 40 | 1.73 | 5.8 km/s | 8.0 | 7.88 |

- **Beyond 20 km the ratio stays at 1.73** while the average P speed rises. So D17's finding
  that k grows with distance is a growth of Vp (longer paths dive into faster rock), not a change
  in Vp/Vs.
- **Within 20 km, read the ratio with care.** There tP is only 1.5–3 s, so 0.1 s of origin-time
  error moves the ratio by 0.03–0.05. The 1.68 there is not a solid result.
- **For the apps.** The measured Vp/Vs (1.72–1.73) is consistent with UUSS's 1.74. Our apps'
  1.76 is fine for distance, which is what Gus decided in L6 (option A). The card and the
  science section should explain the difference rather than change the speeds (section 6,
  question G2).

## 3. Where it lives

| Option | For | Against | Verdict |
| --- | --- | --- | --- |
| **(a) A step in Quake Locator** after picking: "When did it happen?" | Students already have their own P and S at up to 10 stations; no new data or loading; the natural partner of locating (where and when); same "your try, then the computer's" pattern; the Vp/Vs result talks to the speed boxes on the same page | Quake Locator's axis is "s after origin" today (must become clock time); one more step in the most-used app; student picks give "within about a second", not tenths | **Recommended** |
| (b) Part of Quake Explorer A | 24+ stations with picks to 300 km; could show the Pn bend | A is built on known distances and the professionals' picks, with time zero at the origin by design; a Wadati view there only re-plots picks students did not make | Not now; perhaps a "Wadati view" of the reveal later, for the bend |
| (c) A new Quake Explorer investigation | Fits Predict · Explore · Why? · Check; its own card | Quake Explorer has no per-station picking panel; it would need one, or reuse the professionals' picks as in (b) | Not now |
| (d) Its own small app | Clean; could hide distances entirely | Duplicates Quake Locator's picking; another app to keep up | No |
| (e) A notebook (P7's plan) | Many quakes at once from ComCat picks: a histogram of Vp/Vs, a map by region, FORGE's 1.86, the Pn bend, the "modified" Wadati diagram (Chatelain 1978: station differences, no origin time) | Club and research track only; waits for D19's notebook setup | **Later, for clubs**; it can be notebook 1-style (no ObsPy, runs in JupyterLite): the QuakeML is plain XML, and the apps already fetch it in the browser |
| (f) Today, no code: the CSV | Quake Locator's "Download my picks" already has P and S as UTC clock times; a spreadsheet trendline gives slope and crossing | Spreadsheet skills; clock times need converting to seconds | **Now**, as an extension idea in the Quake Locator card |

**Activity cards (D19, many-to-many):**

- **New card, "When did the quake start?"** It uses **Quake Locator** (step 4), with **Quake
  Waves** as an optional warm-up (P and S leave together; the race). Before this: the Quake
  Locator card. 15 minutes as a continuation of a Quake Locator lesson, or a class period with
  the "Going further" items. The Quake Locator hub then lists two cards.
- **Quake Locator card:** one extension line, the CSV version (f).
- **"How fast is the rock?" card (Quake Explorer A):** one line linking its "P ÷ S" to the new
  card. A's ruler ratio and the Wadati ratio measure the same thing two ways.
- **Later:** the notebook gets its own hub page and card under P7's plan.

## 4. Design

### 4.1 The time axis comes first

- **The problem.** Quake Locator's seismograms read "s after origin" (`ui/trace-view.js`,
  `axisUnit`), so zero *is* the official origin time. Its quake list also shows the time to the
  second.
- **Recommendation (G1):**
  - Quake Locator's axis reads **clock time**: "seconds after 10:44 pm" (Utah time, like the
    list). Real seismograms, and the school Shakes in the School Shake Viewer, run on clock time.
  - The list shows the time to the minute.
  - The record starts at a whole 5 seconds 10–15 s before the quake, so its start doesn't give
    the origin away either.
  - The location is already hidden this way ("finding it is your job"). The time joins it.
- **The cost:** the guide's picker screenshot and Figures 3–5 (axis labels), and the card's
  answer key, which gains clock times next to the seconds after the quake. The worked example
  and the science pages keep "seconds after the quake", since they explain travel time.
- **The cheaper alternative.** Keep the axis and say in the Wadati step that its zero came from
  UUSS. It is honest, but it turns a discovery into a check, and sharp students will notice.

### 4.2 What students do (Quake Locator, step 4)

The step opens once three stations have both picks. It shows a Wadati chart of the student's
own picks: one dot per station, labeled with its code; S − P up the side; P time across, in clock
time. (The sketch's numbers are illustrative; the figure below is drawn from real picks.)

```
4. When did it happen?
 S − P (s)                                               ● WCU
 10 ┤                                              .·´
  8 ┤                                         .·´
  6 ┤                     ● TCRU         .·´        ↔ Drag the line's ends to fit the dots
  4 ┤               ● MTPU  .·´  ◉ SGU   ← "more than 1 s off the line: check this S pick"
  2 ┤          .·´
  0 ┼─────◯───────────────────────────────────────────── P arrival (s after 10:44 pm)
     10    15    20    25    30
 [Draw my own line]  [Find the best line]   Tap a dot to leave that station out
 Your line:  the quake started at 10:44:15.3 pm · P ÷ S speed = 1 + slope = 1.76
 Best line:  10:44:15.9 pm (leave any one station out: 15.6 to 16.2) · P ÷ S = 1.82
```

1. **Predict** (a prompt above the chart): "Where would a station sitting right on the quake be
   on this graph?" Answer: at S − P = 0, at the moment the quake started.
2. **Draw my own line:** two handles, like Quake Explorer A's rulers; arrow keys nudge the
   selected end. The readout gives the clock time where the line meets zero, and 1 + slope as
   "P ÷ S speed".
3. **Find the best line:** least squares, with the same readout. It also gives the
   **leave-one-out range** ("leave any one station out: 15.6 to 16.2"), the plain-words
   uncertainty, like Quake Locator's "rough uncertainty". The standard error is not shown to
   students.
4. **Why?** (a short text under the readout): two sentences on why the line meets zero at the
   start, and what 1.73 means for rock. A link goes to the science section.
5. **Reveal** (the existing button) adds UUSS's origin time as a green tick on the time axis,
   with the difference in seconds. It also adds the analysts' picks as small gray squares, if
   "Show the analysts' picks" is on.
6. **Going further** (the card): put your ratio into the speed boxes (keep P at 5.8, set S to
   5.8 ÷ ratio) and watch the circles. Use your origin time to get each station's P travel time,
   tP − t0. With its distance from your best epicenter, compute that station's own P speed.

**On-plot hints (D35):**

- "↔ Drag the line's ends", bold until first used.
- A ring and a note on any dot more than 1 s off the best line: "check this S pick". The
  Wadati diagram is a classic pick checker (Havskov and Ottemöller 2010; Chatelain 1978).
- Stations beyond 200 km are drawn hollow and left out of the line, with the note "far: the
  first P may have taken the fast path under the crust" and a link to Quake Explorer A.

**The CSV** gains three comment lines: your line, the best line and the leave-one-out range.
Nothing is sent anywhere; picks stay in `localStorage` as now. No names, no accounts.

**Figure.** `planning/img/wadati-mockup.svg` (two panels from real picks, D16) shows what the
chart and the science section's figure would look like. Panel a: Enterprise's 14 stations,
1.72 and −0.03 s. Panel b: Kanosh to 314 km, leaving the line beyond about 240 km.

![Two Wadati diagrams from real picks: Enterprise with 14 stations on a line that meets S − P = 0 at UUSS's origin time; Kanosh out to 314 km, where the farthest points rise above the line](img/wadati-mockup.svg)

### 4.3 The fit, outliers and the check

- **Fit:** ordinary least squares of S − P on the P time, with `fitLine` from `lib/linefit.js`
  (already in the app).
  - Origin time = −intercept ÷ slope; Vp/Vs = 1 + slope.
  - Leave-one-out range: refit with each station left out, and report the lowest and highest
    origin time and ratio.
  - Fewer than 3 stations: no fit, and a note asking for more.
- **Outliers:** no automatic removal in the class version.
  - The section 2.2 rule changed little and is fragile with 4 points.
  - Points more than 1 s off are flagged, and the student re-picks or taps to leave the station
    out. The readout says how many stations are in the line.
- **The check:** UUSS's origin time from the event (already loaded), shown after Reveal.
  - The card's answer key gives the analysts' Wadati for the offline sample: 1.82 and +0.32 s
    from 3 stations.
  - It also says what to expect from students' picks: about a second, better with more stations
    and one close to the quake.

## 5. Effort, the D session, and tests

| Piece | Effort |
| --- | --- |
| CSV extension line in the Quake Locator card (option f) | Small; could go in with the next card edit |
| `lib/wadati.js`: fit, leave-one-out range, fixed-ratio origin, far-station flag; tests | Small |
| Quake Locator on clock time: axis, list to the minute, window start; retake its screenshots and Figures 3–5; answer key | Medium (mostly figures) |
| Step 4 panel: chart, draggable line, best line, tap to leave out, hints, readouts, Reveal, CSV lines | Medium |
| Science section and figure; new card; crosswalk rows; menus and records | Small to medium |
| Club notebook (later, after D19) | Medium |

**Follow-up session D-wadati** (its own worktree and branch, e.g. `-wadati` on `wadati`), in order:

1. **Wait for D17's phase 2 to merge:** it is editing `s-minus-p.md`, and the S − P numbers come
   from its `sp-constant.json`.
2. **`docs/app/js/lib/wadati.js`** with `tests/wadati.test.js`: synthetic lines, and a reference
   test on `tools/wadati-check/wadati-check.json` (Enterprise 1.721 ± 0.005 and −0.03 ± 0.05 s;
   the offline sample 1.819 and +0.32 s).
3. **Quake Locator on clock time:** `wave-race/app.js` and `ui/trace-view.js` (`refMs` at the
   whole minute, `axisUnit`), the list's time format and the window start; retake the outputs of
   `tools/figures/screenshots.mjs` and `trace-figures.mjs`; the card's answer key.
4. **The step 4 panel** (`wave-race/wadati-view.js` or similar): reuse Quake Explorer A's ruler
   handling for the line; keyboard and touch; hints; the CSV lines.
5. **Docs:** the guide's new step 4 ("Reveal" becomes step 5) with a screenshot; a section "When
   did it happen? The Wadati diagram" on `theory/locating.md`, with a figure drawn by a script
   from real picks (panel a); one paragraph in `s-minus-p.md`, "Which speeds?", on the measured
   ratio.
6. **Teacher materials:** the card "When did the quake start?" (with "At a glance" box and answer
   key); the extension lines in the Quake Locator and "How fast is the rock?" cards; the
   crosswalk rows, the Teachers table and the hub's "At a glance".
7. **Records:** `developers/wave-race.md` (including `tools/wadati-check/`), `architecture.md`, a
   decision, the source log. Then the integration checklist, including the site check at 390 px:
   the chart must fit a phone and its handles must work by touch.

*Done when* a class can pick, locate, draw the line, find the best line and reveal on the
offline sample and on live Kanosh, and the reference tests pass.

## 6. Questions

**For Cleat** (he suggested it):

1. **Level:** a class step after locating (our recommendation), or mainly for clubs? Physics,
   Earth science, or both?
2. **How has he taught it?**
   - By hand on graph paper from a table of picks? With which data?
   - Should the card offer a printable table (the offline sample's picks, plus a near station)
     as a no-computer warm-up?
3. **Which quakes?** We suggest Kanosh (29 km from Millard High School; clear S at all 10
   stations) and the offline Junction sample. Does he have a favorite, or a sequence near one of
   the five schools?
4. **Rock talk:** stop at "1.73 is ordinary crust", or go on to Poisson's ratio? Is FORGE's 1.86
   (injected water) a good hook for these schools?
5. **Anything he would add,** for example the fixed-ratio origin time, or the station-difference
   ("modified") diagram for clubs?

**For Gus:**

- **G1.** Quake Locator's axis to clock time, and the list to the minute (section 4.1)?
  Recommended: yes.
- **G2.** Keep 5.8/3.3 and explain the 1.72-against-1.76 difference in the card and science
  section? Recommended: yes, consistent with L6, option A.
- **G3.** Where: a step in Quake Locator (recommended), or a Quake Explorer investigation?
- **G4.** Two independent critics (Claude and Codex) for this plan, or M1's read only?
- **G5.** Keep `tools/wadati-check/` in the repo (recommended; it is the source of the reference
  tests), or move it to `planning/`?

## Appendix: files

- `planning/plan-wadati.md`: this plan.
- `planning/wadati-sources.md`: the source log.
- `planning/img/wadati-mockup.svg`: the figure, drawn by `node tools/wadati-check/wadati-figure.mjs`.
- `tools/wadati-check/wadati-check.mjs`: the checks in section 2 (seven parts; its header gives
  the method). It writes `tools/wadati-check/wadati-check.json`.
  - The first run downloads picks from ComCat and waveforms from EarthScope, cached
    in the system temp folder.
  - Rerun: `node tools/wadati-check/wadati-check.mjs` (add `--pairs` to print every station).

Data: University of Utah Seismograph Stations (network UU, doi:10.7914/SN/UU) via EarthScope;
locations, origin times and analyst picks via USGS ComCat. No Raspberry Shake data; no student
data.
