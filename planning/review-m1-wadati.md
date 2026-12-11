# M1's review of the Wadati plan, v1 (`planning/plan-wadati.md`)

*M1-master, 2026-12-11. An independent reader (a Claude subagent given the plan, the repo and
CLAUDE.md, not M1's views) reran `tools/wadati-check/`, checked the science, the constraints, the
fit with the code and the wording. M1 then checked its main points against the data and code:
the offline sample's leave-one-out range (−3.17 to +1.20 s, Vp/Vs 1.50–1.89; dropping WCU gives
1.50 and −3.17 s), Junction live's robust fit (1.48, −3.78 s, WCU left out), Fayette's (1.76,
−0.63 s, TMU left out), and the origin time still shown in Quake Locator (`app.js:98, 356`, the
picker's "P 5.07 s"; `app.js:554`, the CSV's `# quake,<id>,<origin time>` line). All confirmed.
For the author (P8-wadati): fix the points below in a v2 and add a "Response to the review" table
(each point accepted, changed or declined, with the reason). Gus's answers to G1–G5 come
separately.*

*M1's note across both plans: P9's focal plan says both modules need a new per-station panel and
should share it. They don't: this plan's recommended home is Quake Locator, which already has
per-station picking; only option (c), rated "Not now", would need one.*


Independent reviewer, 2026-12-11. No repo file changed. Both scripts were rerun and their outputs matched what is committed (git status clean afterward).

## Verdict

Every number checked reproduces exactly, and the core science is right: the Wadati equation, what the intercept and slope mean, the size of the Pn offset, and the k identity. A step in Quake Locator fits the existing code. The plan needs a v2 on five points before Cleat sees it:

1. Its explanation of the bad quakes is partly wrong (Fayette).
2. It hides how fragile the class's own example is (Junction).
3. Its rock-type rules of thumb invite reading geology from 3–4-station slopes.
4. Its 200 km fitting cutoff was never tested.
5. It misses D36/D43 prototype status and three more places where the origin time shows.

No key constraint is broken.

## Errors

**E1. The "bad cases" explanation (lines 153–155; Summary line 38).** The plan says all three bad quakes had "no station within about 18 km".
- **Fayette is the exception.** It has FLU at 18.4 km, plus ECUT and LEVU at 23 km. Its nearest P came at 3.86 s, which puts it in the plan's own "within 4 s" group (line 156); it is that group's "worst 2.0 s".
- **Its error comes from one far station.** TMU at 65 km sits 1.3 s off the line through the others. The robust rule drops it, giving 1.759 and −0.63 s (JSON `quakes[uu80130416].robust`).
- **Station geometry alone doesn't explain the Junction M3.0** (uu80162171). The Junction M3.3 occurred the same day at the same place, with the same nearest station (29 km), and was off by only +0.12 s.
- **Fix:** "Two of the three (Junction M3.0, Mount Pleasant) had no station closer than 29–33 km; Fayette's error came from one far S pick." On line 38, say 2 of 24 from extrapolation and 1 from an outlier.

**E2. "The robust rule changed little" (lines 162–163) hides the class example's fragility.**
- **Junction M3.3, live.** The robust rule drops WCU (2.4 s off) and moves the answer from 1.81 / +0.12 s to **1.48 / −3.78 s** (JSON `robust`). MTPU, BHUT and TCRU (29–38 km) span only 1.9 s of P time, so WCU alone sets the slope.
- **The offline sample (3 stations).** Leaving each station out in turn gives **−3.17 to +1.20 s and Vp/Vs 1.50–1.89**. I computed this from `offlineSamples[0].points`; dropping WCU gives 1.50 / −3.17.
- **This contradicts the design.** The sketch shows a 0.6 s leave-one-out range (line 322), and the answer key (lines 373–374) gives only "+0.32 s".
- **Fix:**
  - State this in 2.2.
  - Put the leave-one-out range in the answer key.
  - Show that range only with 5 or more stations.
  - Push the Quake Locator card's optional fourth station (SGU or DWU, `teachers/wave-race-card.md:60`) to "needed for this step".

**E3. Line 151 says "Three quakes 13–16 km northeast of Milford".** There are four: 13 km NE (8 pairs), 14 km NE (10), 15 km NNE (10) and 16 km NE (13). The ranges quoted (8–13 stations, up to +0.31 s) already include the fourth.

**E4. Stale statements.**
- Section 5, step 1 (line 391), "Wait for D17's phase 2 to merge": it merged on 2026-12-10 (D45), and `docs/theory/s-minus-p.md:47` already has "Which speeds?".
- Sources line 55 says "(branch science-fixes)": the files are on main.
- Section 3(e) and the section 5 table say "waits for D19" and "after D19": D19 merged (D47).

## Misleading or unsupported

**M1. Rock rules of thumb on one quake (lines 97–98, 334–335).**
- "Well above 1.8: wet, cracked or mafic rock" will be read against single-quake class fits.
- The plan's own fits with 3–4 stations range from 1.53 to 1.94. Lines 159–161 show that Vp/Vs error tracks origin-time error quake by quake, so this spread is mostly fit error, not rock.
- Kanosh with 4 analyst stations gives 1.91 (leave-one-out 1.83–2.04), against 1.70 with 28 stations. A class would "find" wet or mafic rock under Kanosh.
- **Fix:** use the rule only for 8 or more stations or many quakes pooled. Have the card say a 3-station ratio is uncertain by about ±0.15 (section 2.3, 90% column).

**M2. The 200 km cutoff (lines 44, 200, 348) is untested as a fitting limit.**
- Every check fitted stations within 150 km. In the 150–200 km band, the medians reach −1.3 and +1.4 s (line 190).
- UUSS's Wasatch Front model (fetched from quake.utah.edu on 2026-12-11) has 7.5 km/s rock from 25.4 km down. By my arithmetic (surface source), a P refracted along it arrives before Pg beyond about 140 km.
- This matters in practice: Quake Locator takes school stand-ins out to 220 km (`config.js` `maxStandInKm`). Enterprise's TMU at 214 km is what moves its Quake Locator answer to +1.00 s (line 224).
- **Fix:** fit within 150 km, ring 150–200 km as "check", and draw stations beyond 200 km hollow.

**M3. "Student-quality" picks of ±0.3 s (lines 47, 141, 227) are an assumption, not a measurement.**
- Random errors average out; consistent ones don't. If students pick every S 0.3 s late, the line shifts up and the origin time moves about 0.3 ÷ 0.73 ≈ 0.4 s early, whatever the number of stations.
- **Fix:** label it as an assumption, add a consistently-late case, and measure it in the trials.

**M4. The 2.3 subset table is optimistic.** It compares each subset with the quake's own all-station fit, which measures self-consistency, not accuracy. Also, 3 of the 7 quakes have exactly 8 pairs, so the 8-station row is mostly zero by construction. **Fix:** compare against UUSS's origin time, or drop the 8-station row and say why.

**M5. "Steadier than the free line" (line 237) does not hold for the offline sample.** Held at 1.73, its median error is 0.61 s; the free line gives 0.34 s (`fixedRatio.noise`). Say so.

**M6. FORGE 1.86 "(injected water)" (line 428; lines 94–96) is overstated.**
- The source is a DOE data-repository record (GDR 1723), not a reviewed paper.
- It says only that the 1.86 "supports" reading some anomalies as ones that "may be associated with injected fracturing fluids". That is a differential Wadati analysis of borehole microquakes.
- **Fix:** hedge the claim and name the kind of source.

**M7. The 15 s example (line 160) is not typical.** The P travel time averaged over each quake's stations has a median of 6.5 s across the 24 quakes. So a slope off by 0.05 typically moves the origin time by about 0.45 s, not a second.

**M8. "The station that would sit on the quake" (lines 81–83, 325–326).** Students will read "on the quake" as the epicenter. At Enterprise's 12 km depth, a station right above it still sees S − P ≈ 12.07 ÷ 7.66 ≈ 1.6 s.
- **Fix:** say "at the point underground where it started".
- Add one sentence that the line does not depend on depth. The brief asked about depth, and the plan never discusses it.

**M9. Line 135–136 states as fact that today's UUSS origin times use Vp/Vs 1.74.** The source is the 1981–2012 page, and the log marks the current model "not verified". Hedge it as the Summary does.

## Gaps (for Gus to decide)

**G-a. Prototype status (D36, D43).**
- A new step inside a finished app is the "prototype tab" case (`developers/adding-an-app.md#prototype-tabs`): Quake Explorer E got a badge and an In development entry, and no activity card until it graduates.
- The plan proposes a new activity card at once and never mentions a badge.
- Add a question for Gus.

**G-b. The origin time still shows in three places that section 4.1 misses:**
- the picker title, "P 5.07 s" (`wave-race/app.js:98, 356–357`, `secAfterOrigin`);
- the quake summary, to the second (`app.js:180`);
- the CSV line `# quake,<id>,<ISO origin time>` (`app.js:554`). The download is not held back until Reveal, so option (f) hands students the answer.

Add these to the list of changes and to the effort estimate.

**G-c. Option (f) spreadsheet.** The P times are ISO strings that spreadsheets don't parse well (S_minus_P_s is already there). Give the formula, or add a column with P in seconds.

**G-d. Missing results and caveats.**
- The pooled Vp/Vs of 1.712 (JSON `pooledVpVs`) is not reported, though it is the natural "Utah crust" number.
- Kisslinger and Engdahl's layered-crust caveat (the crossing is not exactly the origin time) is in the source log but not in the plan.

**G-e. The "Going further" speed swap (lines 339–340).** Setting S to 5.8 ÷ 1.72 = 3.37 gives k = 8.06: the circles grow about 5% and the fit usually gets worse (D9, D17). Say what students should expect, or use P = 5.5 with their ratio, as section 1.3 explains.

**G-f. The effort estimate looks optimistic.**
- "Medium" covers two medium items plus small-to-medium docs. It doesn't include G-a, G-b, a touch and keyboard chart at 390 px, or M1's review.
- **Suggestion:** call it medium-large and split it into two phases: (1) clock time plus the CSV and card line, (2) step 4.
- `ui/trace-view.js` is shared with Quake Explorer B and D and the School Shake Viewer, but `axisUnit` is set per instance, and the viewer already shows "s after <clock>" (`shake-viewer/app.js:562`): reuse that.

## Nits

- **Event counts.** "33 quakes" and "D17's 33 (… plus Enterprise)" (lines 20, 127, 146): the JSON has 34 events, 33 quakes plus one blast. The script header says "the 34" on line 17 but "five quakes" for check 6, which uses six.
- **Summary table header.** In the aggregate rows, the "Origin time minus UUSS's" column holds the median absolute difference; the signed medians are +0.01 and +0.05 s.
- **Mockup axis.** It reads UTC; the design says Utah time.
- **Kanosh's origin time.** It is −0.21 s in the figure and source log but −0.20 s in the plan, from rounding of the JSON points.
- **Clear-S counts.** Q3's "clear S at all 10 stations" (quoting `config.js:82`) disagrees with the check's 8 of 10 (Junction: 7 against 5). Say why they differ.
- **"As observed" (line 197).** Kanosh's far points sit 4.9–11.5 s above the line, above the model's 3–8 s. "The right size" is more accurate.
- **"Sn is weak" (line 202)** has no source.

## Verified OK

- **Reruns.**
  - `node tools/wadati-check/wadati-check.mjs` ran from the cache with 0 network requests; the JSON is byte-identical.
  - `wadati-figure.mjs` regenerates the SVG with the same bytes.
- **Numbers that match the JSON:**
  - every row of the Summary table;
  - 154 pairs, 32 quakes, 30 with two or more;
  - the 2.2 values for Enterprise, Magna, Elmo, Kanarraville and the bad cases;
  - the 19/5 split (0.30 / 2.0 s against 0.73 / 3.0 s);
  - the whole 2.3 table;
  - the 2.4 bands and the model (3.1–4.6 s at 250 km, 6.2–7.7 s at 300 km);
  - every number in 2.5, including Enterprise without TMU (1.77, +0.39 s);
  - the fixed-ratio results (0.20 / 0.64 / +0.01 s over 32 quakes; +0.19 s at 1.758);
  - the 2.6 table, with the derived k of 6.8 / 7.5 / 8.0 against D17's 6.78 / 7.38 / 7.88 from `sp-constant.json` (both band by epicentral distance).
- **Science.**
  - The equation, t0 = −intercept ÷ slope, and Vp/Vs = 1 + slope.
  - The Pn-with-Sg offset, Vp/Vs × (tPg − tPn).
  - The identity k = Vp ÷ (Vp/Vs − 1), and 7.66 × 0.72 ≈ 5.5 km/s.
  - The Poisson-ratio conversions.
  - Consistency with D9, L6 and option A.
  - UUSS's 1.74 and "~80 km" for S picks, and GDR 1723's text, both checked online on 2026-12-11.
- **Repository references that exist as described:**
  - `fitLine`, `aicPick`, `EarthScopeUSGSSource`, and `axisUnit`/`refMs` in `ui/trace-view.js`;
  - Figures 3–5 and step 4 "Reveal" in `apps/wave-race.md`;
  - Quake Explorer A's arrow-key ruler nudge (`record-section-view.js:42`);
  - "P ÷ S" in `how-fast-is-the-rock.md`;
  - "Show the analysts' picks", "Rough uncertainty" and `localStorage` in Quake Locator;
  - `locating.md:116`;
  - the figure scripts;
  - a precedent for tests reading a JSON file under tools/ (`tests/sp-constant.test.js`).
- **Constraints.**
  - No Raspberry Shake data or servers.
  - No PII or accounts.
  - Browser-only.
  - D26 does not apply.
  - The standards codes match `teachers/standards.md`.
  - Every outside source is logged with a link and access date.
  - US spelling throughout, and no money costs.
