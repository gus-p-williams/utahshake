# Plan: "When did it happen?", a Wadati diagram for students

*Session P8-wadati, for Gus and M1-master; Cleat (DRI) suggested the module. Version 2,
2026-12-11, after M1's review (`planning/review-m1-wadati.md`; the response table is at the end),
with Gus's answers to G1–G6 the same day (section 6). Version 1: 2026-12-10. **2026-12-14:
Cleat's answers to his five questions and to seven build questions (B1–B8) are in section 6;
where they differ from the sections above, section 6 wins.** A planning study: nothing here is on
the site yet. Companions: the source log
`planning/wadati-sources.md`, the check scripts and their table in `tools/wadati-check/` (kept in
the repo, not on the site; section 2.1 says why), and the figure `planning/img/wadati-mockup.svg`.
US spelling.*

At each station, plot S − P against the time P arrived. If the ratio of the P and S speeds
(Vp/Vs) is the same along every path, the points fall on a straight line:

  tS − tP = (Vp/Vs − 1) · (tP − t0)

Where the line reaches S − P = 0 is the **origin time** t0, the moment the quake started. Its
slope is **Vp/Vs − 1**. No location, no distances and no wave speeds are needed.

## Summary

**It works on our data, with three cautions.** We fitted Wadati lines to the University of Utah
analysts' P and S picks for 34 events: the 33 of `tools/quake-explorer/data/magnitude-events.json`
(the list D17's S − P check used) plus Enterprise. One is a quarry blast, so 33 quakes (section 2).

| Quake (analysts' picks unless noted) | Stations with P and S | Distances | Vp/Vs | Origin time minus UUSS's | Leave any one station out |
| --- | --- | --- | --- | --- | --- |
| Enterprise M3.4 (D9's live test) | 14 | 16–80 km | 1.72 | −0.03 s | −0.14 to +0.23 s |
| Magna M5.7, 2020 | 5 | 4–52 km | 1.73 | +0.05 s | −0.12 to +0.12 s |
| Junction M3.3, live | 4 | 29–77 km | 1.81 | +0.12 s | **−3.78 to +0.35 s** |
| Junction, Quake Locator's offline sample | 3 | 29–77 km | 1.82 | +0.32 s | **−3.17 to +1.20 s** |
| The same, plus SGU (S from the Quake Locator card's answer key) | 4 | 29–114 km | 1.77 | −0.10 s | −0.57 to +0.32 s |
| Kanosh M3.3 | 4 | 14–57 km | 1.91 | +0.92 s | +0.52 to +1.86 s |
| Kanosh M3.3, Quake Locator's 10 stations, S wherever it stands out (analysts' and computer's picks) | 8 | 14–141 km | 1.68 | −0.87 s | −1.48 to −0.45 s |
| **24 quakes with 3+ stations** (median) | 3–14 | 0–97 km | **1.73** (half within 1.68–1.75) | **0.30 s apart** (90% within 2.0 s; signed median +0.01 s) | 2.3 s wide with 3–4 stations |
| **11 quakes with 5+ stations** (median) | 5–14 | | **1.72** (half within 1.70–1.73) | **0.20 s apart** (90% within 0.6 s; signed median +0.05 s) | 0.20 s wide |

- **Origin time.** Five or more stations, one within about 25 km: a few tenths of a second.
  Three or four: usually within a second, but one station can move it by seconds.
  - **Our class example is fragile.** Junction's offline sample rests on WCU, its one far
    station; without it the origin time moves 3.5 s. Adding SGU, which the Quake Locator card
    already suggests, fixes it.
  - **Three of 24 quakes were off by 2–3 s.** Two had no station closer than 29–33 km, so the line
    ran a long way back from the data; one (Fayette) had one far S pick 1.3 s off.
- **Vp/Vs.** Median 1.72–1.73; one ratio fitted to all 30 quakes at once gives 1.71. That is
  just under the 1.74 in UUSS's location models (its 1981–2012 documentation) and below the 1.76
  of our apps' 5.8 and 3.3 km/s, which were chosen for distance, not the ratio (D9; L6, option
  A; section 2.6). **From 3–4 stations the ratio is uncertain by about ±0.15** (Kanosh: 1.91 from
  4 stations, 1.70 from 28), so rock can be read only from 8+ stations or many quakes.
- **Distance.** Fit stations within 150 km; show 150–200 km as "check" and beyond 200 km hollow.
  Beyond about 250 km the points sit 3–11 s above the line: the first P took a faster path deep
  down and the big S did not, the bend Quake Explorer A shows.
- **Rough picks.** Random errors up to ±0.3 s on S (our guess, for trials to measure) shift the
  origin time by a few tenths. A consistent error does not average out: every S 0.3 s late moves
  it about 0.4 s early, however many stations there are.

**The plan** (Gus decided G1–G6 on 2026-12-11; section 6):

- **(a) A new step in Quake Locator, "When did it happen?",** after Locate and before Reveal
  (G3). It uses the P and S students already picked there. As with "Place my own epicenter",
  they drag a line, then press **Find the best line**, and read the origin time and the P ÷ S
  speed ratio. **Reveal** adds UUSS's origin time.
- **A prototype first** (G6; D36, D43): a Prototype badge, a row under "In development", and no
  activity card until Gus graduates it.
- **Two phases.** Phase 1 (G1): Quake Locator stops giving the answer away; its axis, readouts,
  summary and CSV show clock time (section 4.1), and the CSV's new seconds column lets a class
  draw the diagram in a spreadsheet. Phase 2: the step itself.
- **The speeds stay 5.8 and 3.3 km/s** (G2). The step and the science section explain why the
  measured 1.72 differs from the apps' 1.76.
- **Later, a club notebook** (section 3).

**Effort:** medium-large for one follow-up D session, in two phases. Phase 1's largest part is
retaking the guide's figures and screenshots.

**Questions:**

- **For Cleat** (section 6): answered on 2026-12-14, with eight build questions (B1–B8). Both
  physics and Earth science; a printable warm-up table; Kanosh and Junction plus SGU; FORGE as
  the hook; extras later. The step starts behind `?wadati=1`.
- **Gus's G1–G6:** answered on 2026-12-11 (section 6). Besides the plan above: no outside
  critiques, since Cleat is the expert reader (G4), and the check scripts stay in the repo (G5).
  The plan keeps its length.

## 1. What students learn

1. **When the quake happened, without knowing where.** Each station is a stopwatch that started
   at an unknown moment. The farther the station, the later P arrives and the longer S trails
   it, so S − P grows in step with the P time.
   - **Run the line back to S − P = 0.** That is where a station would see P and S arrive
     together: at the point underground where the quake started, the instant it started.
   - **Depth doesn't change the line.** It only lengthens both travel times, by the same ratio.
     A station right above Enterprise, 12 km down, would still see S − P of about 1.6 s. A deep
     quake just leaves a longer stretch of line to extend.
   - **Where and when.** This is the other half of what professionals solve for. Locating a quake
     (`docs/theory/locating.md:116`) says so but gives students nothing to do about it.
   - **Extending a line far beyond the data is risky,** and the leave-one-out range shows it.
2. **Vp/Vs is a fingerprint of the rock.**
   - The slope gives the ratio of the two speeds, even though neither speed is known.
   - In a "Poisson solid" Vp/Vs = √3 ≈ 1.73 (Poisson's ratio 0.25). Most crustal rock lies
     between Poisson's ratios of 0.2 and 0.3 (Bormann et al. 2012).
   - Granite is low, about 1.71, and quartz-rich rock lower still. Gabbro is high, about 1.84
     (Christensen 1996). Water-filled cracks raise the ratio and dry cracks lower it (O'Connell
     and Budiansky 1974).
   - **A Utah example: Utah FORGE** near Milford, where water was pumped into hot rock in 2024.
     A data-repository report (not a reviewed paper) on its borehole microquakes found 1.86, from
     more than 27,000 arrival-time differences. It says some high values "may be associated with
     injected fracturing fluids" (Gritto and Jarpe 2025). Our quakes give 1.71–1.73.
   - **Students meet Poisson's ratio only as a name.** One rule of thumb is enough: "near 1.73:
     ordinary crust". It holds only for a line with 8 or more stations, or for many quakes
     pooled. A class line from 3–5 stations is uncertain by about ±0.15, so a 1.9 from it
     says "add stations", not "wet rock".
3. **Why our apps use 1.76 and the rock says 1.72.**
   - The apps' 5.8 and 3.3 km/s are tuned so that k, the km per second of S − P, comes out right
     on real quakes (D9, L6).
   - From the formula k = Vp ÷ (Vp/Vs − 1), the same k with Vp/Vs = 1.72 means an average P speed
     of about 5.5 km/s. Short paths through slow surface rock bring the average down
     (section 2.6).
   - The lesson: a pair of numbers can be right for one job and slightly off for another.
4. **Lines that bend are telling you something.** Past about 200 km the points rise off the
   line: the first P took a faster path deep down, but the big S did not. It is the same faster
   rock below the crust that Quake Explorer A finds.

**Standards** (the codes already used on the site; paraphrases from the crosswalk):

| Standard | Where it shows up |
| --- | --- |
| PHYS.4.1 (wave speed depends on the medium) | P and S cross the same rock at different speeds, and their ratio depends on what the rock is and what fills its cracks |
| ESS.2.2 (model Earth's interior from seismic evidence) | Vp/Vs as evidence of rock type and fluids; the bend past 200 km shows faster rock below |
| ESS.4.1 (hazards; why monitoring exists) | Origin time is one of the first things a network reports about a quake; how it is found with no location |
| CS 9/10.DA.3 (visualizations of real phenomena) | A graph that makes an invisible moment visible: the line's crossing |
| CS 11/12.DA.1 (computational models from data) | A straight-line model fitted by least squares; outliers; leave-one-out range; why extrapolation is fragile |
| GEOL.3.x (elective) | As ESS.2.2 |

## 2. Does it work on our data?

### 2.1 What we checked, and how

- **Script.** `tools/wadati-check/wadati-check.mjs` → `wadati-check.json`, using the apps' own
  modules (`fitLine`, `EarthScopeUSGSSource`, `aicPick`). It stays in the repo (Gus, G5)
  because L6's lesson was that a calibration with no script behind it cannot be checked; the D
  session's reference tests read its table.
- **Events.** 34: the 33 of `magnitude-events.json` (23 training, 10 holdout) plus Enterprise.
  The one quarry blast had a single usable station. Every station where UUSS analysts picked both
  P and S counts, whatever its network or sensor (the diagram needs no position). That gives 154
  pairs from 32 quakes, 30 of them with two or more.
- **Fit.** Ordinary least squares of S − P on the P time, per quake.
  - **Robust variant:** leaves out, one at a time, any point more than 1 s from the line through
    the others (4 or more points; at most a quarter of them).
  - **Leave-one-out range:** refits with each station left out in turn.
- **Reference.** UUSS's catalog origin time. It is not the truth: it comes from a HYP2000
  location with a layered model. UUSS's 1981–2012 documentation gives that model's S speeds from
  Vp/Vs = 1.74; we could not confirm the value in use today.
  - In a layered crust the slope leans toward the ratio of the deepest layer crossed, and the
    crossing is not exactly the origin time (Kisslinger and Engdahl 1973).
  - So a difference of a few tenths of a second is a tie.
- **Computer picks.** The offline samples' AIC picks (on the vertical sensor), and, for six
  quakes out to 320 km, new AIC picks with the apps' picker. S was picked on the horizontals
  (signal at least 3 times the noise), and P on the vertical (5 times) where the analysts had
  none.
- **Rough picks.**
  - Every S moved at random by up to ±0.1, 0.2, 0.3 or 0.5 s, and every P by up to ±0.05 s;
    2,000 tries each, from a fixed seed.
  - And every S 0.3 s late.
  - Nobody has measured how far students' S picks fall from the analysts'. ±0.3 s is our guess,
    and the trials should measure it (section 5).

### 2.2 Results, quake by quake

The headline numbers are in the Summary table. The full table, all 34 events, is in the JSON.

- **Good cases.** Quakes with many stations and one close to the quake give clean lines:
  - Enterprise: 14 stations, scatter 0.23 s, origin −0.03 ± 0.23 s, Vp/Vs 1.721 ± 0.020.
  - Magna: 5 stations, 4–52 km; +0.05 ± 0.12 s, 1.730 ± 0.016.
  - Four quakes 13–16 km northeast of Milford: 8–13 stations each; +0.07 to +0.31 s, 1.72–1.75.
  - Elmo (8 stations) and Kanarraville M3.9 (7): within 0.3 s; 1.70 and 1.73.
- **Bad cases.** The three worst had 4–6 stations each: a Junction M3.0 (−3.0 s, 1.53), Mount
  Pleasant (−2.1 s, 1.65) and Fayette (−2.0 s, 1.59).
  - **Junction M3.0 and Mount Pleasant** had no station closer than 29–33 km. The nearest P came
    5.1–5.9 s after the quake, so the line had to be extended far back. That does not always
    fail: the Junction M3.3, the same day at the same place with the same nearest station, was
    off by only +0.12 s.
  - **Fayette** had stations 18–23 km away. Its error came from one far S pick: TMU, 65 km away,
    sits 1.3 s off the line through the others. Without it: 1.76 and −0.63 s.
  - **By the nearest station.** Over the 24 quakes with 3+ stations, those whose nearest P came
    within 4 s of the quake (19 quakes, Fayette among them) were off by 0.30 s at the median,
    worst 2.0 s. The other 5 were off by 0.73 s, worst 3.0 s.
- **Junction, our class example, is fragile.**
  - **Live (4 stations).** MTPU, BHUT and TCRU, 29–38 km away, span only 1.9 s of P time, so
    WCU, 77 km away, sets the slope alone. Leaving WCU out gives 1.48 and −3.78 s.
  - **Offline sample (3 stations).** Leave any one station out, and the origin time ranges from
    −3.17 to +1.20 s and the ratio from 1.50 to 1.89.
  - **A fourth station fixes it.** With the S times in the Quake Locator card's answer key:
    - SGU (114 km) gives −0.10 s, with a leave-one-out range of −0.57 to +0.32 s.
    - DWU (65 km) gives +0.33 s, but its range is still −0.14 to +1.21 s: it adds little spread
      in P time.
    - Moving SGU's S half a second either way moves the origin time to −0.43 or +0.20 s.
- **The tie between the two answers.** A low Vp/Vs goes with an early origin time, quake after
  quake, and a high one with a late origin time. The crossing sits about one average P travel
  time before the points, a median of 6.5 s at our quakes. So a slope off by 0.05 moves it by
  about half a second (median 0.47 s), more when every station is far.
- **The robust rule cuts both ways.** It left out one point at 3 of 24 quakes:
  - It helped at Fayette (−2.04 → −0.63 s) and at a quake near Kanosh (−0.66 → +0.22 s).
  - It hurt at Junction (+0.12 → −3.78 s), where the point it dropped was the one holding the
    line up.
  - So the class version flags points more than 1 s off the line and lets students decide
    (section 4.3).
- **The leave-one-out range shows how much one station matters,** not where the true time lies.
  - With 3–4 stations it is 2.3 s wide at the median (up to 12 s).
  - With 5 or more it is 0.20 s wide, narrower than the few tenths by which a good line and
    UUSS's time can differ: it held UUSS's origin time at only 3 of those 11 quakes.

### 2.3 How many stations

Random subsets of the 7 quakes with 8 or more stations (300 per quake), compared both with each
quake's fit using all its stations and with UUSS's origin time:

| Stations | Origin time moves from the all-station line (median / 90%) | Origin time minus UUSS's (median / 90%) | Vp/Vs moves by (median / 90%) |
| --- | --- | --- | --- |
| 2 | 0.24 / 2.8 s | 0.35 / 2.8 s | 0.05 / 0.51 |
| 3 | 0.11 / 0.81 s | 0.25 / 0.80 s | 0.02 / 0.16 |
| 4 | 0.07 / 0.54 s | 0.23 / 0.56 s | 0.02 / 0.10 |
| 5 | 0.06 / 0.41 s | 0.22 / 0.47 s | 0.01 / 0.07 |
| 6 | 0.05 / 0.31 s | 0.21 / 0.39 s | 0.01 / 0.05 |
| All (8–14) | 0 | 0.16 / 0.23 s | 0 |

- **No 8-station row.** 3 of the 7 quakes have exactly 8 stations, so most of that row would be
  their own fit.
- **These seven are good quakes.** Most have a station close by. Real quakes with only 3–4
  stations usually have none, and they do worse (section 2.2: 0.30 s at the median, 90% within
  2.0 s).
- **Minimum and target.** Three stations, the same minimum as locating, give an answer. Five or
  more, spread out in time and with one near the quake, give a dependable one.

### 2.4 Distance range, and the bend

- **Analysts' S picks stop short.** None of the 154 pairs is farther than 97 km; UUSS's location
  page says S picks are used within about 80 km. To test farther, we used computer picks.
- **Six quakes out to 320 km, each against its line through the stations within 150 km:**
  - **Within 150 km:** 10–28 stations a quake; median distance from the line −0.10 to +0.08 s.
  - **150–200 km:** few stations at most quakes; medians −1.3 to +1.4 s. The two quakes with the
    most stations there (Torrey 20, Kanosh 6) stay within about 0.3 s.
  - **200–250 km:** −0.4 to +4.1 s.
  - **250–320 km:** **+3.1 to +10.9 s above the line**, at every quake.
- **Why, in a simple crust.** Take Quake Explorer's reveal model: 6.1 and 7.8 km/s, Moho at
  37 km.
  - Beyond about 190–200 km, P along the top of the mantle (Pn) comes first.
  - A point that pairs Pn with the big S (Sg) sits Vp/Vs × (how much earlier Pn came) above the
    line: about 3–5 s at 250 km and 6–8 s at 300 km.
  - That is the right size for what we see. In figure panel b, Kanosh's stations at 248 km and
    beyond rise off the line.
- **Why the fit stops at 150 km.** UUSS's own Wasatch Front model has 7.5 km/s rock from
  25.4 km down. In that model, P along it comes first from about 105–120 km. By 150 km, a point
  pairing it with the crustal S would sit 1.4–2.0 s above the line.
  - Our data rise later than that: within 150 km the points stay on the line.
  - But in the 150–200 km band the quakes' medians range from −1.3 to +1.4 s.
  - Quake Locator takes school stand-ins out to 220 km (`config.js`, `maxStandInKm`), and
    Enterprise's TMU at 214 km is what moves its Quake Locator answer to +1.00 s (section 2.5).
- **The rule.**
  - Fit the line through stations within 150 km.
  - Show 150–200 km as "check": ringed and left out, but a student can tap one in.
  - Draw stations beyond 200 km hollow and leave them out, as a "what bends here?" question.
  - A Pn paired with its own S (Sn) would stay on the line, but on these records the S that
    stands out is the crustal one.

### 2.5 Computer picks, and rough picks

- **Computer picks agree in a broad way.** With computer picks added where the analysts made
  none, the stations within 150 km gave Vp/Vs 1.69–1.77 and origin times −0.88 to +0.51 s from
  UUSS's at the six quakes.
  - Where the analysts had only 3–4 stations, more stations changed the answer a lot. Kanosh went
    from 1.91 / +0.92 s with 4 analyst stations to 1.70 / −0.20 s with 28.
- **The offline samples' computer picks are weaker.** They are made on the vertical sensor.
  - Junction within 150 km: 9 stations, 1.71, −0.64 s (leave one out: −1.03 to −0.34 s).
  - Magna's mainshock: unusable, because most of its records are clipped (its note among Quake
    Locator's classic quakes).
- **Quake Locator's actual 10 stations,** with S wherever it stands out (analysts or computer):

  | Quake | Stations with P and S | Vp/Vs | Origin time minus UUSS's | No S pair (why) |
  | --- | --- | --- | --- | --- |
  | Junction | 5 | 1.72 | −0.73 s | ELU, DWU, MSU (up–down sensor only, no analysts' S); SUU, FOR6 (no S the computer could pick) |
  | Kanosh M3.3 | 8 | 1.68 | −0.87 s | ELU, WCU (up–down only) |
  | Enterprise | 8 | 1.85 | +1.00 s | ELU (up–down only); SUU (no S the computer could pick) |

  - **Enterprise's set includes TMU at 214 km,** with computer P and S. Without it, its 7 analyst
    stations give 1.77 and +0.39 s, so a class should expect "within about a second" from its
    own picks.
  - **Why Quake Locator's notes count more stations with a clear S** (7 of 10 for Junction, all
    10 for Kanosh). They count S that stands out on any sensor, the up–down one included: S at
    least 3 times the P coda (`lib/clear-s.js`). Our check picked S by computer only on the
    sideways sensors, which is stricter. A student can pick S on an up–down trace, as the card
    does at WCU.
- **Rough picks** (S by up to ±0.3 s, P by up to ±0.05 s):
  - Offline sample, 3 stations: within 0.34 s of UUSS's at the median, 0.72 s at 90% (0.32 s
    with the analysts' own picks). Vp/Vs moves by 0.02 (90%: 0.05). With ±0.5 s: 1.0 s at 90%.
  - Enterprise, 14 stations: 0.11 s and 0.28 s; Vp/Vs moves by 0.01.
  - **A consistent error is different.** Every S picked 0.3 s late lifts every point by 0.3 s.
    The slope stays, and the origin time moves 0.3 ÷ slope earlier: 0.33–0.42 s at these quakes,
    with 3 stations or 14. The trials should look for this, not only for scatter.
- **Holding the ratio fixed** (a "going further" for clubs):
  - Each station then gives its own origin time, t0 = tP − (S − P) ÷ (Vp/Vs − 1); one station
    is enough.
  - Held at 1.73, the median station-by-station origin time is within 0.20 s of UUSS's (90%:
    0.64 s; median offset +0.01 s) over 32 quakes; held at the apps' 1.758, 0.19 s late.
  - **It helps only where the free line is poorly placed:** Quake Locator's 8 Kanosh stations,
    0.13 s held against 0.87 s free. For the offline sample it is worse, 0.61 s against 0.34 s
    (±0.3 s picks), because the sample's own ratio, 1.82, is far from 1.73.
  - The match at 1.73 is partly built in (UUSS's model uses a ratio near it). The free line
    assumes no ratio, which is why it is the class version.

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
- **Utah's number.** One ratio fitted to all 30 quakes at once (a line per quake, one shared
  slope) gives **1.71**, consistent with UUSS's 1.74.
- **For the apps.** Our apps' 1.76 is fine for distance, which is what Gus decided in L6
  (option A). So the apps keep their speeds, and the step and the science section explain the
  difference (Gus, G2).

## 3. Where it lives

| Option | For | Against | Verdict |
| --- | --- | --- | --- |
| **(a) A step in Quake Locator** after picking: "When did it happen?" | Students already have their own P and S at up to 10 stations; no new data or loading; the natural partner of locating (where and when); same "your try, then the computer's" pattern; the Vp/Vs result talks to the speed boxes on the same page | Quake Locator shows the origin time in five places today (section 4.1); one more step in the most-used app; student picks give "within about a second", not tenths | **Chosen** (Gus, G3), as a prototype step first (G6) |
| (b) Part of Quake Explorer A | 24+ stations with picks to 300 km; could show the bend | A is built on known distances and the professionals' picks, with time zero at the origin by design; a Wadati view there only re-plots picks students did not make | Not now; perhaps a "Wadati view" of the reveal later, for the bend |
| (c) A new Quake Explorer investigation | Fits Predict · Explore · Why? · Check; its own card | Quake Explorer has no per-station picking panel; it would need one, or reuse the professionals' picks as in (b) | Not now |
| (d) Its own small app | Clean; could hide distances entirely | Duplicates Quake Locator's picking; another app to keep up | No |
| (e) A notebook (P7's plan, live since D47) | Many quakes at once from ComCat picks: a histogram of Vp/Vs, a map by region, FORGE's 1.86, the bend, the "modified" Wadati diagram (Chatelain 1978: station differences, no origin time) | Club and research track only | **Later, for clubs**; it can be like notebook 1 (no ObsPy, runs in JupyterLite): the QuakeML is plain XML, and the apps already fetch it in the browser |
| (f) No new app code: the CSV | Quake Locator's "Download my picks" already has P and S as UTC clock times; a spreadsheet trendline gives slope and crossing | The CSV's `# quake` line holds the official origin time; ISO times need a formula | **Now** as an extension idea for teachers, with the formula and a warning; **easy** after phase 1's seconds column (section 4.4) |

**Activity cards (D19, many-to-many):**

- **While it is a prototype (G6):** no new card. The Quake Locator hub's step 4 section carries the
  Prototype badge, and its "At a glance" box says no card yet.
- **Now (phase 1 or sooner):** one extension line in the Quake Locator card, the spreadsheet
  version (f).
- **When Gus graduates it:**
  - **New card, "When did the quake start?"** It uses **Quake Locator** (step 4), with **Quake
    Waves** as an optional warm-up (P and S leave together; the race). Before this: the Quake
    Locator card. 15 minutes as a continuation of a Quake Locator lesson, or a class period with
    the "Going further" items. The Quake Locator hub then lists two cards.
  - **"How fast is the rock?" card (Quake Explorer A):** one line linking its "P ÷ S" to the new
    card. A's ruler ratio and the Wadati ratio measure the same thing two ways.
- **Later:** the notebook gets its own hub page under P7's plan.

## 4. Design

### 4.1 The answer must not show before Reveal (phase 1)

- **The problem.** Quake Locator shows the official origin time in five places:
  - the seismograms' axis, "s after origin" (`ui/trace-view.js`, `axisUnit`), so zero *is* the
    origin time;
  - the picker's readouts, "P 5.07 s" (`wave-race/app.js:98`, `secAfterOrigin`; lines 356–357);
  - the quake summary, to the second (`app.js:180`);
  - the quake list, to the second;
  - the CSV's `# quake,<id>,<origin time>` line (`app.js:554`), written whether or not the
    answer is revealed.
- **Decided (Gus, G1), as phase 1:**
  - The axis reads **clock time**: "seconds after 10:44 PM MDT" (Utah time, like the list). Real
    seismograms, and the school Shakes in the School Shake Viewer, run on clock time. The viewer
    already labels its zoom this way (`shake-viewer/app.js:562`). `axisUnit` is set per view, so
    Quake Explorer's views are untouched.
  - The picker's readouts give the clock time, for example "P 10:44:20.65 PM".
  - The summary and the list show the time to the minute.
  - The record starts at a whole 5 seconds 10–15 s before the quake, so its start doesn't give
    the origin away either.
  - The CSV gains `P_s` and `S_s` (seconds after the record's first whole minute, the axis's
    clock), and writes the `# quake` line only after Reveal.
  - The location is already hidden this way ("finding it is your job"). The time joins it.
- **The cost:**
  - the guide's picker screenshot and Figures 3–5 (axis labels);
  - the card's answer key, which gains clock times next to the seconds after the quake.
  - The worked example and the science pages keep "seconds after the quake", since they explain
    travel time.
- **The cheaper alternative, not chosen.** Keep the axis and say in the Wadati step that its zero
  came from UUSS. It is honest, but it turns a discovery into a check, and sharp students will
  notice.

### 4.2 What students do (Quake Locator, step 4; phase 2)

The step opens once three stations have both picks. It shows a Wadati chart of the student's
own picks: one dot per station, labeled with its code; S − P up the side; P time across, in clock
time. The sketch uses the offline sample's analysts' picks plus the card's DWU and SGU; the
figure below is drawn from real picks.

```
4. When did it happen?  [Prototype]
 S − P (s)
 16 ┤
 14 ┤                                        ● SGU
 12 ┤                                 .·´
 10 ┤                           ● WCU          ↔ Drag the line's ends to fit the dots
  8 ┤                       ● DWU
  6 ┤               ● TCRU
  4 ┤          ● MTPU
  2 ┤     .·´
  0 ┼─◯──────────────────────────────────────────── P arrival (s after 10:44 PM MDT)
     15        20        25        30        35
 [Draw my own line]  [Find the best line]   Tap a dot to leave that station out
 Your line:  the quake started at 10:44:15.1 PM · P ÷ S speed = 1 + slope = 1.80
 Best line (5 stations):  10:44:15.4 PM · P ÷ S speed 1.77
   Leave any one station out: 10:44:15.0 to 10:44:15.9 PM · 1.75 to 1.82
```

1. **Predict** (a prompt above the chart): "Where on this graph would a station be if it sat at
   the point underground where the quake started?" Answer: at S − P = 0, at the moment the quake
   started.
2. **Draw my own line:** two handles, like Quake Explorer A's rulers; arrow keys nudge the
   selected end, and the handles work by touch. The readout gives the clock time where the line
   meets zero, and 1 + slope as "P ÷ S speed".
3. **Find the best line:** least squares, with the same readout.
   - **With 5 or more stations** it also gives the **leave-one-out range**, the plain-words
     check, like Quake Locator's "rough uncertainty". It answers "how much does any one station
     matter?", not "where is the true time?" (section 2.2).
   - **With 3–4 stations** it says instead: "With this few stations, one of them can move the
     answer by seconds: add another station, best a far one."
   - The standard error is not shown to students.
4. **Why?** (a short text under the readout): two sentences on why the line meets zero at the
   start, and what the ratio means for rock: "near 1.73: ordinary crust; with fewer than about 8
   stations, read it only roughly". A link goes to the science section.
5. **Reveal** (the existing button) adds UUSS's origin time as a green tick on the time axis,
   with the difference in seconds. It also adds the analysts' picks as small gray squares, if
   "Show the analysts' picks" is on.
6. **Going further** (in the guide's step 4; the card later):
   - Use your origin time to get each station's P travel time, tP − t0. With its distance from
     your best epicenter, compute that station's own P speed.
   - Try Utah's ratio, 1.72, in the speed boxes two ways:
     - Keep P at 5.8 and set S to 5.8 ÷ 1.72 = 3.37. The km per second of S − P rises from 7.66
       to 8.06, the circles grow about 5%, and the fit usually gets worse.
     - Set P to 5.5 and S to 5.5 ÷ 1.72 = 3.20. That gives 7.64, so the circles barely change.
     - Why? k = Vp ÷ (ratio − 1). With the rock's ratio, only an average P speed near 5.5 gives
       the right distances (section 1, item 3).

**On-plot hints (D35):**

- "↔ Drag the line's ends", bold until first used.
- A ring and a note on any dot more than 1 s off the best line: "check this S pick". The
  Wadati diagram is a classic pick checker (Havskov and Ottemöller 2010; Chatelain 1978).
- Stations at 150–200 km: ringed and left out of the best line, with "check: the first P may
  have taken a faster path deep down". A tap puts one in.
- Stations beyond 200 km: hollow and left out, with "far: the first P may have taken the fast
  path under the crust" and a link to Quake Explorer A.

**The CSV** gains three comment lines: your line, the best line and the leave-one-out range.
Nothing is sent anywhere; picks stay in `localStorage` as now. No names, no accounts.

**Figure.** `planning/img/wadati-mockup.svg` (two panels from real picks, D16) shows what the
chart and the science section's figure would look like.

- **Panel a:** Enterprise's 14 stations, 1.72 and −0.03 s.
- **Panel b:** Kanosh to 314 km, fitted within 150 km (28 stations: 1.70, −0.20 s), with
  150–200 km ringed and beyond 200 km hollow. The points leave the line beyond about 240 km.
- **Time across in Utah clock time,** as in the design.

![Two Wadati diagrams from real picks: Enterprise with 14 stations on a line that meets S − P = 0 at UUSS's origin time; Kanosh out to 314 km, fitted within 150 km, where the farthest points rise above the line](img/wadati-mockup.svg)

### 4.3 The fit, outliers and the check

- **Fit:** ordinary least squares of S − P on the P time, with `fitLine` from `lib/linefit.js`
  (already in the app).
  - Origin time = −intercept ÷ slope; Vp/Vs = 1 + slope.
  - Leave-one-out range (5 or more stations): refit with each station left out, and report the
    lowest and highest origin time and ratio.
  - Fewer than 3 stations: no fit, and a note asking for more.
- **Outliers:** no automatic removal in the class version.
  - The section 2.2 rule helped at two quakes and wrecked Junction.
  - Points more than 1 s off are flagged, and the student re-picks or taps to leave the station
    out. The readout says how many stations are in the line.
- **The check:** UUSS's origin time from the event (already loaded), shown after Reveal.
- **The answer key** (the hub's step 4 section while it is a prototype; the card's later) gives
  the analysts' Wadati for the offline sample from section 2.2: 3 stations, +0.32 s with a
  leave-one-out range of −3.17 to +1.20 s (why the step asks for more); plus SGU, −0.10 s,
  range −0.57 to +0.32 s.
- **SGU becomes needed for this step,** not optional as in the Quake Locator card today
  (`teachers/wave-race-card.md:60`). It is already the fourth station of the card's group
  competition; the card says so at graduation.
- **What to expect from students' picks:** about a second, better with more stations and one
  close to the quake.

### 4.4 The spreadsheet version (option f)

- **After phase 1:** plot `S_minus_P_s` (up) against `P_s` (across) and add a linear trendline.
  - The origin time is −intercept ÷ slope, in seconds after the minute the CSV names.
  - The ratio is 1 + slope.
- **Today:** `P_time_utc` is an ISO time such as `2026-10-31T04:44:20.650Z`. The formula
  `=MID(E2,15,2)*60+MID(E2,18,6)` gives seconds after the hour (UTC).
  - Warn teachers that the CSV's `# quake` line, below the station rows, is the answer: use it
    as the check, or delete it before class.
  - This is why (f) is "easy" only after phase 1.

## 5. Effort, the D session, and tests

| Piece | Effort |
| --- | --- |
| **Phase 1.** Quake Locator stops showing the origin time: axis (`axisUnit`, `refMs` at the whole minute), picker readouts, summary and list to the minute, window start; CSV `P_s`/`S_s` and the `# quake` line after Reveal; tests | Small to medium |
| Phase 1: retake the picker screenshot and Figures 3–5; the card's answer key in clock times; the card's spreadsheet line | Medium (mostly figures) |
| **Phase 2.** `lib/wadati.js`: fit, leave-one-out range, fixed-ratio origin, distance classes; tests | Small |
| Phase 2: the step 4 panel: chart, draggable line (keyboard and touch), best line, tap to leave out, hints, readouts, Reveal, CSV lines; fits a 390 px phone | Medium |
| Phase 2: prototype status (badge, In development row, hub section), science section and figure, crosswalk rows, menus and records; M1's review | Small to medium |
| At graduation: the card "When did the quake start?" and one line in "How fast is the rock?" | Small |
| Later: club notebook | Medium |

**Total: medium-large.** Phase 1 is useful alone (no answer on the axis; the spreadsheet
version) and can be its own short session.

**Follow-up session D-wadati** (its own worktree and branch, e.g. `-wadati` on `wadati`), in order:

*Phase 1 (G1)*

1. **Quake Locator on clock time:** `wave-race/app.js` and its `TraceView` instances
   (`axisUnit`, `refMs`; reuse the viewer's "s after <clock>" pattern), the picker's readouts,
   the summary and list formats, the window start.
2. **The CSV:** `P_s` and `S_s` columns; the `# quake` line only after Reveal. Tests for both.
3. **Figures:** retake the outputs of `tools/figures/screenshots.mjs` and `trace-figures.mjs`.
4. **The card:** answer key with clock times; the spreadsheet line (section 4.4). Integration
   checklist.

*Phase 2 (G3, G6)*

5. **`docs/app/js/lib/wadati.js`** with `tests/wadati.test.js`: synthetic lines, and reference
   tests on `tools/wadati-check/wadati-check.json`:
   - Enterprise 1.721 ± 0.005 and −0.03 ± 0.05 s;
   - the offline sample 1.819 and +0.32 s, leave-one-out −3.17 to +1.20 s;
   - the offline sample plus SGU 1.772 and −0.10 s.
6. **The step 4 panel** (`wave-race/wadati-view.js` or similar): reuse Quake Explorer A's ruler
   handling for the line; keyboard and touch; hints; distance classes; the CSV lines.
7. **Prototype status** (G6; `developers/adding-an-app.md#prototype-tabs`, as Quake Explorer E):
   - the Prototype badge on the step;
   - a row in All apps' In development section;
   - the hub's step 4 section and "At a glance" ("none yet: a prototype, being tested").
8. **Docs:**
   - the guide's new step 4 ("Reveal" becomes step 5), with a screenshot and "Going further";
   - a section "When did it happen? The Wadati diagram" on `theory/locating.md`, with a figure
     drawn by a script from real picks (panel a);
   - one paragraph in "Which speeds?" (`theory/s-minus-p.md:47`) on the measured ratio (1.71
     pooled; why the apps keep 1.76, G2).
9. **Records:** `developers/wave-race.md` (including `tools/wadati-check/`), `architecture.md`, a
   decision, the source log. Then the integration checklist, including the site check at
   390 px: the chart must fit a phone and its handles must work by touch.

*Done when* a class can pick, locate, draw the line, find the best line and reveal on the
offline sample and on live Kanosh, and the reference tests pass.

*Trials* (after phase 2; next step 3 in CLAUDE.md) should record how far students' S picks fall
from the analysts': the spread, and whether they run consistently late (section 2.5).

## 6. Questions

**For Cleat: answered** (Cleat, 2026-12-14). The answers come first; the questions as asked
follow, unchanged.

| Q | Answer |
| --- | --- |
| 1. Level | **Both** physics and Earth science. A class step after locating, as recommended; clubs go further. |
| 2. How taught; a printable table? | **As recommended:** a printable warm-up first (below), then the app with the students' own picks. |
| 3. Which quakes | **Kanosh M3.3 and the offline Junction sample plus SGU,** as suggested. |
| 4. Rock talk | **Use the FORGE numbers** as the hook: 1.86 at FORGE (a data-repository report, which says only that some high values *may* be linked to the injected fluids) against 1.71–1.73 for our quakes. The rule of thumb "near 1.73: ordinary crust" stays, with its 8-station caution. |
| 5. Anything to add | **Later.** The fixed-ratio origin time and the station-difference ("modified") diagram are not in the first build. |

**The printable warm-up (answer 2):**

1. About 10 minutes, no computers. A table of the offline Junction sample's analyst picks plus
   SGU: station, P time in clock time (seconds after 10:44 PM MDT) and S − P. Students plot it on
   graph paper, rule a line and read where it crosses S − P = 0.
   - Drawing the line by hand shows what "Find the best line" does.
   - Covering one point and redrawing shows how far the crossing moves: the leave-one-out range
     without the math.
   - Analysts' picks, so the warm-up's answer doesn't depend on picking skill.
2. Then the app with the students' own picks; compare with the table's crossing, then Reveal.
3. For physics classes, a second table for Kanosh (4 analyst stations: 1.91; 28 stations: 1.70)
   leads to "fewer stations, less certain" and to FORGE.
4. The table's numbers are written by a script from `tools/wadati-check/wadati-check.json`, never
   typed. It lives in the hub's step 4 section while the step is a prototype, and on the card
   after graduation.

**Build questions B1–B8** (from reading the code on 2026-12-14; Cleat took every recommendation):

| | Question | Decision |
| --- | --- | --- |
| B1 | **The record's start gives the origin away.** The offline sample's traces begin exactly 10 s before the origin, so a window starting 10–15 s before it (section 4.1) leaves a blank strip whose edge marks the answer. | **Re-download the offline sample with more lead time** (about 20 s), and pad live downloads by a new setting in `config.js`, separate from `preOriginSec`, so the tools that cut windows keep their behavior. The window then starts on a whole 5 s, 10–15 s before the origin. Check that the new download matches the old one sample for sample where they overlap (the answer key, Figures 3–5 and the home banner must not move). **Fallback** if it doesn't: start the window 5–10 s before the origin, inside the data we have. Either way the start pins the origin only to within 5 s. |
| B2 | Axis ticks: seconds after the whole minute (55, 60 … 140) or after the window's start (0–85, like the School Shake Viewer)? | **The whole minute,** so the axis, the picker's readouts and the CSV's `P_s`/`S_s` share one clock. |
| B3 | On narrow screens the axis unit shrinks to "s" and loses the clock. | **A short clock label on phones,** e.g. "s after 10:44". |
| B4 | Which distance sorts stations into fit (< 150 km), check (150–200 km) and far (> 200 km)? The official epicenter's would give the location away before Reveal. | **Each station's distance from its own S − P** (what Quake Locator already shows). No location is needed. |
| B5 | The Junction sample's three analyst stations are fragile (leaving WCU out moves the answer 3.5 s). Require SGU? | **Recommend, don't require:** the guide says to pick SGU before step 4, and the 3–4 station note names it. |
| B6 | The prototype step sits in the most-used app. | **Behind a URL switch, `?wadati=1`, until the first class trial;** testers get the link, regular lessons are unchanged. The Prototype badge and the In development row (G6) link to the switched-on page. |
| B7 | Retaking the guide's screenshots and Figures 3–5 needs `npm install` in `tools/figures` and Chrome. | **On Gus's machine,** where it is already set up. |
| B8 | Where these answers go. | **Here, section 6,** committed by path on `main`. |

**The questions as asked:**

1. **Level:** a class step after locating (our recommendation), or mainly for clubs? Physics,
   Earth science, or both?
2. **How has he taught it?**
   - By hand on graph paper from a table of picks? With which data?
   - Should the card offer a printable table (the offline sample's picks, plus SGU) as a
     no-computer warm-up?
3. **Which quakes?** We suggest Kanosh (29 km from Millard High School; S stands out at all 10
   of Quake Locator's stations, 2 of them only on the up–down trace) and the offline Junction
   sample with SGU. Does he have a favorite, or a sequence near one of the five schools?
4. **Rock talk:** stop at "1.73 is ordinary crust", or go on to Poisson's ratio? Is FORGE's 1.86
   a good hook for these schools? (It is a data-repository report, and it says only that some
   high values may be associated with the injected fluids.)
5. **Anything he would add,** for example the fixed-ratio origin time, or the station-difference
   ("modified") diagram for clubs?

**For Gus: answered** (Gus, 2026-12-11; all as recommended, and the plan keeps its length, no
cuts):

- **G1. Quake Locator stops showing the origin time.** Yes, as phase 1: clock time on the axis
  and in the picker; the summary and the list to the minute; the CSV's `# quake` line only after
  Reveal (section 4.1).
- **G2. The speeds.** Keep 5.8/3.3, and explain the 1.72-against-1.76 difference in the step and
  in the science section (as in L6, option A).
- **G3. Where.** A step in Quake Locator (section 3, option a).
- **G4. Outside critiques.** None. Cleat, a seismologist, is the expert reader.
- **G5. The check scripts.** `tools/wadati-check/` stays in the repo; it is the source of the
  reference tests.
- **G6. Prototype first.** Yes: a Prototype badge, an In development row, and no card until it
  graduates (D36, D43).

## Appendix: files

- `planning/plan-wadati.md`: this plan.
- `planning/wadati-sources.md`: the source log.
- `planning/img/wadati-mockup.svg`: the figure, drawn by `node tools/wadati-check/wadati-figure.mjs`.
- `tools/wadati-check/wadati-check.mjs`: the checks in section 2 (seven parts; its header gives
  the method). It writes `tools/wadati-check/wadati-check.json`.
  - The first run downloads picks from ComCat and waveforms from EarthScope, cached in the system
    temp folder.
  - Rerun: `node tools/wadati-check/wadati-check.mjs` (add `--pairs` to print every station).
  - Version 2 adds:
    - leave-one-out ranges;
    - the nearest-station split and the trade-off number;
    - subsets against UUSS's origin time;
    - every S 0.3 s late;
    - the offline sample with the card's stations;
    - UUSS's model;
    - why stations give no pair.
  - Every version 1 number is unchanged.

Data: University of Utah Seismograph Stations (network UU, doi:10.7914/SN/UU) via EarthScope;
locations, origin times and analyst picks via USGS ComCat. No Raspberry Shake data; no student
data.

## Response to M1's review (2026-12-11)

| Point | Response | What changed |
| --- | --- | --- |
| E1. The bad-quake explanation (Fayette) | Accepted | Fayette is now explained by one far S pick (TMU, 1.3 s off; 1.76 and −0.63 s without it). The other two had no station closer than 29–33 km. The Junction M3.3 shows that geometry alone doesn't decide (§2.2, Summary) |
| E2. Junction's fragility | Accepted | Leave-one-out column in the Summary table. Junction live (1.48, −3.78 s without WCU) and the offline sample (−3.17 to +1.20 s) in §2.2. The range is shown only with 5+ stations (§4.2), and goes in the answer key. SGU is needed for the step: with it, −0.10 s and a range of −0.57 to +0.32 s, a new part of the check script (§4.3). The sketch is redrawn with real picks |
| E3. Four Milford quakes, not three | Accepted | §2.2 |
| E4. Stale lines (D17, D19, source log branch) | Accepted | "Wait for D17" removed; the docs step names "Which speeds?" (`s-minus-p.md:47`). Option (e) says notebooks are live (D47). The source log points at main |
| M1. Rock rules from 3–4 stations | Accepted | One rule, "near 1.73: ordinary crust", only for 8+ stations or many quakes. A 3–5-station ratio is about ±0.15, and the step says so (§1, §4.2, Summary). The "well above 1.8" rule is dropped |
| M2. The 200 km cutoff untested | Accepted | Fit within 150 km; 150–200 km ringed "check" (left out, tap to add); beyond 200 km hollow. UUSS's model is added to the script: its 7.5 km/s layer gives P first from 105–120 km, and 1.4–2.0 s above the line by 150 km. Our data stay on the line within 150 km. Also the 220 km stand-ins and Enterprise's TMU (§2.4, §4.2; figure panel b) |
| M3. ±0.3 s is an assumption | Accepted | Labeled a guess, for trials to measure. A consistently-late case is added to the script: every S 0.3 s late moves the origin time 0.33–0.42 s early at any number of stations (§2.1, §2.5, §5) |
| M4. Subsets against each quake's own fit | Accepted | Both comparisons are in the table now. The 8-station row is dropped (3 of 7 quakes have exactly 8), with an "all stations" reference row (0.16 / 0.23 s). Also why these seven flatter real few-station quakes (§2.3) |
| M5. "Steadier than the free line" | Accepted | Fixed-ratio is steadier only when the line is poorly placed (QL Kanosh 0.13 against 0.87 s). The offline sample does worse (0.61 against 0.34 s), because its own ratio is 1.82 (§2.5) |
| M6. FORGE overstated | Accepted | Named as a data-repository report, not a reviewed paper, and quoted: "may be associated with injected fracturing fluids" (§1, question 4; source log) |
| M7. The 15 s example | Accepted | The median mean P travel time is 6.5 s, so a slope off by 0.05 moves the crossing by about half a second (median 0.47 s; new in the script) (§2.2) |
| M8. "On the quake"; depth | Accepted | "At the point underground where the quake started", plus why depth doesn't change the line (Enterprise: about 1.6 s straight above) (§1, §4.2) |
| M9. Today's UUSS ratio | Accepted | Hedged: the 1.74 is from the 1981–2012 documentation, and today's value is not confirmed (§2.1, §2.5, Summary) |
| G-a. Prototype status | Accepted | Recommended as a prototype step (badge, In development row, no card until it graduates), and new question G6 (Summary, §3, §5); Gus chose it on 2026-12-11 |
| G-b. Three more places show the origin time | Accepted | The picker readouts, the summary and the CSV `# quake` line, with the axis and the list, in §4.1. Added to phase 1 and the effort table |
| G-c. Spreadsheet times | Accepted | Phase 1 adds `P_s`/`S_s` columns. Until then: a formula, and a warning that the `# quake` line is the answer (§4.4) |
| G-d. Pooled ratio; Kisslinger and Engdahl | Accepted | Pooled 1.71 in the Summary and §2.6; the layered-crust caveat in §2.1 |
| G-e. The speed swap | Accepted | "Going further" now does both: P 5.8 with S = 5.8 ÷ 1.72 (k 8.06, circles about 5% bigger, usually a worse fit), and P 5.5 with S = 3.20 (k 7.64, circles barely change), with the reason (§4.2) |
| G-f. Effort | Accepted | Medium-large, in two phases; phase 1 can stand alone. It reuses the viewer's "s after <clock>" (`shake-viewer/app.js:562`); `axisUnit` is per view (§4.1, §5) |
| Nit: event counts | Accepted | 34 events, 33 quakes and one blast. The script header now says six quakes for check 6 |
| Nit: Summary column | Accepted | The aggregate rows say "apart" (the median size) and give the signed medians (+0.01, +0.05 s) |
| Nit: mockup axis | Accepted | The figure now reads "seconds after 6:40 PM MST (Utah time)", and the origin times are in Utah time |
| Nit: Kanosh −0.21 against −0.20 | Accepted | The script now stores times to the millisecond, so the figure's fit matches: −0.20 s everywhere |
| Nit: clear-S counts | Accepted | Explained in §2.5: the app's notes count S on any sensor (up–down included). The check picked S only on sideways sensors, and the script now lists why each missing station gave no pair. Question 3 is reworded |
| Nit: "as observed" | Accepted | "The right size for what we see" (§2.4) |
| Nit: "Sn is weak" | Changed | Dropped. The plan now says what our own records show: the S that stands out is the crustal one (§2.4) |
| M1's note across both plans (shared panel) | Agreed | Nothing to change here: option (a) needs no new per-station panel |
