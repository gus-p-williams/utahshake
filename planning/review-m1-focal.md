# M1's review of the focal-mechanism plan, v1 (`planning/plan-focal.md`)

*M1-master, 2026-12-11. An independent reader (a Claude subagent given the plan, the repo and
CLAUDE.md, not M1's views) reran `tools/focal-check/` (all five scripts reproduce `out/` exactly),
checked the science, the constraints, the fit with the code and the wording. M1 then checked its
main points: the 80–120 km jumps in `out/takeoff.txt` are head2 and head3 (crustal layers), with
head4 (the mantle) first only at 300 km; Kenilworth's grid search gives "best misfit 1 (39
mechanisms tie); classes {'reverse': 39}" (`out/first-motions.txt`); and a refit of
`out/magna-aftershocks.json` gives a plane dipping 22° toward 258° for all 1,785 aftershocks at
4–16 km, but 42° toward 258° without those more than 5 km east, with spreads of 1.8, 1.6 and
1.2 km (nearly a ball). All confirmed. For the author: fix the points below in a v2 and add a
"Response to the review" table (each point accepted, changed or declined, with the reason). The
P9 session has ended, so a new P session takes the v2.*


**Verdict.** The numbers are solid: all five check scripts rerun offline and reproduce the committed outputs exactly, and every count, percentage and angle in the plan matches them. The recommendation (Builder first, then Quake Explorer F) is sound and keeps to the constraints. There are four science errors to fix before Cleat sees it:
- "Pn" is the wrong name for the 80–150 km arrivals.
- Magna's "aftershocks decide" rests on a small shallow cluster.
- The data don't show "a collapse fits better" for Kenilworth.
- "Nothing better than (a)" in the takeoff table is wrong.

The beach-ball check against ObsPy is sound but described too strongly.

## Reproduction

I ran mechanisms, polarities, first_motions, magna_aftershocks and takeoff (uhsn-sci, cache) with stdout sent to a temporary folder. `diff --strip-trailing-cr` against `out/*.txt` shows **no differences**; only the line endings differ. The rewritten `out/first-motions.json` and `utah-mechanisms.json` are byte-identical, so git shows no changes and nothing needed restoring. figures.py was not run.

## Errors

1. **"Pn" is misnamed** (lines 213–214, 298–299, 312, 506, 557).
   - In `out/takeoff.txt`, the jumps at 80–120 km go to head2 (67°, along the 6.4 km/s layer that starts at 15.5 km) and head3 (52°, along the 7.5 km/s layer that starts at 25.4 km). Both are crustal layers. The mantle wave (head4, 7.9 km/s, 48°) comes first only at 300 km in that table.
   - The site already says Pn comes first for Junction "only beyond about 200 km" (`docs/theory/s-minus-p.md:113-114`; D45).
   - UUSS's own takeoff angle at TMU for Junction is 90°, not a head-wave angle. Our reader's down swing there begins 0.06 s *after* the analysts' impulsive "up" pick. So the TMU explanation is an untested guess stated as fact.
   - **Fix:** say "a small wave through deeper, faster crust" in 2.3, section 3 and section 8. Rename the test at line 506 "the jump to a deeper-layer wave". Present TMU as a likely cause, not the cause.

2. **Magna: the 22–26° plane depends on a separate cluster** (lines 29, 263–266, 276, 553–554). I refit `out/magna-aftershocks.json`:

   | Aftershocks used | n | Best-fit plane | Bootstrap dip, 90% range |
   | --- | --- | --- | --- |
   | All, depth 4–16 km | 1,785 | 22° toward 258° | 20–24° |
   | East ≤ 5 km (92% of them) | 1,686 | 47° toward 257° | 42–54° |
   | Within 4 km of the mainshock | 1,594 | 52° W | |
   | East > 5 km | 147 | (the shallow 2–9 km cluster in Figure 4, 8–11 km east) | |

   - Without the eastern cluster, the main cloud is 16° from UUSS's 34° W plane and 17° from the W-phase 63° W plane, so it cannot choose between the professionals.
   - The main cloud's spread along its three axes is 1.8, 1.6 and 1.3 km: almost a ball, not a sheet.
   - What holds in every subset: the plane dips **west** (257–258°), 74–83° from the north-east-dipping planes.
   - **Fix:** claim "the aftershocks dip west, not north-east". Drop "decide" between the W-phase and the regional solutions (line 554). Give the subset sensitivity in the cautions. Link the eastern cluster to Kleber 2021 ("Saltair graben and West Valley fault zone", already in the log) and Wells 2024.
   - Smaller point: line 263 says "1,833 … fit a plane", but the 14/17/83/42/50° angles are measured against the 1,785-event fit (`magna_aftershocks.py:96-97`).

3. **Kenilworth: "a collapse fits better" (line 247) is not what the numbers show.**
   - The grid search finds 39 reverse faults with 1 wrong. An all-pulls source gets 2 wrong: DCU and OWUT read up. Both are on the rim, both were left undecidable by the analysts, and their signal-to-noise ratios are 19 and 12.
   - The case for a collapse comes from the setting (coal field, 3.2 km deep, 97% of events there mining-related) and all 17 analyst polarities being down, not from fit.
   - The test at line 510 ("flagged 'no fault fits both'") contradicts the grid result and needs a stated rule, for example "every clear reading has the same sign".
   - **Fix:** reword along those lines.

4. **Takeoff option (b): "Nothing better than (a)" (line 314) is wrong.**
   - TauP with iasp91 is *closer* to UUSS's angles than the flat layers: median difference 0.7° against 1.6°, and 83% against 78% within 10°.
   - It also fits slightly more polarities: 85.4% against 85.0% (`out/takeoff.txt`).
   - **Fix:** say "about the same, and needs a table file". Also cite this in question 7 for Gus: it suggests UUSS no longer uses the documented 1981–2012 model.

## Misleading or unsupported

1. **The drawing check (lines 52–53, 333–336) compares lines, not shading.**
   - The plot_mt score is `max(agree, 100-agree)` (`figures.py:155,174`): it compares where the nodal lines fall, not which side is shaded. A ball with pushes and pulls swapped would also score 99.5%.
   - The shading is in fact confirmed two other ways:
     - plot_dc agrees on 96–98% of pixels, with shading compared;
     - the straight-down ray equals Mrr. This tests only the center, so it misses mirror errors, and it says nothing when Mrr = 0 (strike-slip on vertical planes).
   - "Inside the circle" is actually r < 0.97.
   - **Fix:** reword the claim. Make `focal-draw.test.js` compare shading against the tensor's r·M·r at grid points, not boundaries only.

2. **"The way a careful student would" (lines 27, 195–198, 209–210) overstates the reading check.**
   - The reader is an automatic threshold reader: onset at 4× the noise's spread, "clear" at 10×.
   - Its filter is a 2nd-order Butterworth (`first_motions.py:95`), while the app's is 4th-order (`filters.js` header).
   - The extra readings are less reliable. At stations the analysts left undecidable, the clear readings fit the published mechanism at 15 of 20 (75%). Where the analysts marked a polarity, they fit at 91 of 100 (91%) (Magna, West Valley City, south of Evanston).
   - **Fix:** change "sees more" to "reads more, but the extra ones are right less often". Have testers confirm by hand.

3. **The overlap with P8 is overstated** (lines 382–383, 489, question 6 at 546–547).
   - P8 recommends a step in Quake Locator, which already has per-station picking. It rates a new Quake Explorer investigation "Not now" (`plan-wadati.md:266-268`), so no shared panel is needed.
   - There is no clash: P8 claims no Quake Explorer letter and adds sections to `locating.md` and `s-minus-p.md`, not a new page.
   - **Fix:** rewrite question 6.

## Gaps

1. **The effort estimate looks optimistic** (lines 456–458).
   - Phase 2 adds a new data path, two new samples, the reading strip, coupled plane-dragging on a stereonet (mouse, touch and keyboard), the grid search and the cross-section. That is more than E was.
   - Suggest F1 (read, see the ball, Check, with sliders) and then F2 (dragging, the computer's fit, the aftershocks).
   - Decide the 3-D block's fallback early.
   - Section 8 lists no risk for the user interface itself.

2. **The test guard conflicts with line 446.** `tests/teacher-cards.test.js:46-53` fails if the Builder's hub lists card 2 while card 2 names the Builder only under "Before this" (D25). Either list the Builder under card 2's "Apps and tools", or leave card 2 off the Builder's hub.

3. **Faulty channels are not mentioned.** SUU's vertical from 2025 on (D45) and SGU's 2020 and Dec 2023–May 2024 problems. The reading strip and F's live mode should carry Quake Explorer's existing SUU and SGU notes.

4. **The notebook section** (lines 433 and 492):
   - Changing Aftershock Lab needs a new tag (`notebooks-v2`) and the links moved to it (CLAUDE.md, next step m).
   - Its `magna-2020-usgs.csv` (2,533 rows) is a different selection from the 1,833. Say which one F and the notebook use.

5. **Source log** (constraint 5):
   - Frohlich (1992), the fault classes; Kagan (1991), the angle; and Aki and Richards (the convention, and Box 4.4 behind `mt_use`) are named but have no full reference, link or access date.
   - `focal-sources.md:4` says "four figures"; there are five.
   - Figure 5's caption has no data credit.

## Nits

- Line 432 says Figures 1, 2 and 5 are redrawn for the site; line 480 says 1, 2 and 4.
- Line 45, "one for each app, D19": D19 is one card per *activity*.
- Line 25: the Sand Point sample (M7.3, Alaska) will have a USGS moment tensor; say "Utah samples".
- Line 90, "Every Utah mechanism …" contradicts "the five in the coal fields are left out".
- Line 111, "a line through the middle": for strike-slip, both planes cross the middle as straight lines.
- Line 233, "about 93,000 mechanisms": every double couple appears twice on the grid (once per plane). So the tie counts (175, 188, 39) are roughly twice the number of distinct mechanisms.
- Line 59 lists 4 questions for Cleat; section 7 has 5.
- Line 433, "D19-notebooks is building it": it was merged (D47).
- Line 8 cites D16 for Python figures. Section 6, step 4 should say that `science-focal.mjs` imports `lib/focal.js` (the apps' own code).
- Line 367: the "Utah normal" preset dips east, but the Wasatch fault dips west; consider strike 180.
- Line 413: cutting a tennis ball or an orange needs a knife; the teacher should cut it beforehand.

## Verified OK

- **Every number** in the Summary, sections 2.1–2.6 and 3, and Appendix A matches `out/` and the JSON files:
  - 1,096/1,740 picks on 52 quakes, and all the per-sample counts;
  - 131 mechanisms (110 UU; 67/35/27/2; 66 of 67; 104 of M3.5 and up; 7 others; 3 W-phase);
  - 771/869 polarities and 186 near a plane;
  - clear readings 53/54, 54/64, 39/41, 19/33, 21/30, and 142/146 agreeing with the analysts;
  - fits 35/8/10, 36/5/13, 35/1/3;
  - grid-search ties and Kagan angles 9–24° and 11°, misfit 10, gap 105° (to the east);
  - the Magna planes and 1,815 aftershocks;
  - Howell 2019 and Kanarraville 2023 (25/26 and 22/22); the Helper reverse event (−3.3 km deep) and Maeser (68 km);
  - takeoff 88.7/85.0/84.9/85.4/84.0%, 1.6°, 31°;
  - the figure alt-text counts.
- **Polarity convention:**
  - All 1,096 polarities are on vertical channels.
  - Every arrival carries a takeoff angle.
  - All non-polar picks are "undecidable".
  - Signs are corrected by channel dip and sensitivity, and the analysts' "positive" matches ground-up at 142 of 146 stations.
- **Geometry:** Aki and Richards' n and d; T = (n+d)/√2 and P = (n−d)/√2; Frohlich's thresholds; the equal-area radius √2 sin(i/2); upgoing rays drawn opposite; the plane curves; the Kagan angle over the four symmetries; plot_dc's ellipses (confirmed by 2–4% disagreement).
- **Literature:** the quotes from Pang 2020, Pollitz 2021, Wells 2024 and Dreger 2008, and the MSHA 97%, match the log.
- **Constraints:**
  - No Raspberry Shake servers: the scripts call only USGS and EarthScope (`fc_common.py`).
  - No student data; browser-only.
  - D26 holds: the hands-on demo and the school-Shake idea move no Shake.
  - GEOL.3.2 and 3.3 were read from the PDF (`ideas-sources.md:91`). The crosswalk has only GEOL.3.x, so new rows are needed. ESS and CS wording matches `standards.md`.
  - US spelling; no money costs.
- **The repo has everything the plan names:**
  - `lib/fdsn.js` `parseQuakeMLPicks` drops polarity and onset, as the plan says;
  - `filters.js` is causal;
  - `getMagnitudes` is in both data sources;
  - `tools/quake-explorer/taup_fixture.py`, `*-screens.mjs` and `site-graphics.mjs` exist;
  - Quake Explorer has A–E, C's title matches, and the `#up-goes-with-away` anchor exists;
  - the sample ids exist, and I7, E5 and E14 are real.
- **The plan is consistent with D19 and D36:** cards come after testers, and the Builder and F stay prototypes.
