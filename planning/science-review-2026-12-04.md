# Science review: physics, math and analysis (2026-12-04)

Independent check of the apps' science code and the student and teacher pages, done
for Gus on 4 December 2026 in a Claude (Cowork) session. Every finding below was
reproduced numerically; the scripts and their outputs are in
`tools/science-review/2026-12-04/` (see its README to rerun them).

**Bottom line.** The science is in good shape. Every core numerical routine matches a
reference implementation (scipy, ObsPy) to rounding, and nearly every number quoted on the
pages reproduces. There are **three errors**: two in the distant-quake travel-time table, and
one bad station channel presented as a property of the ground. There are also **12 misleading
points** and **20 nits**. None were raised in the earlier critiques (R1–R4, the co-PI review)
except where noted.

## How it was checked

- Repo copied from `G:\GIT_Repo\2026_11_Shake` on 2026-12-04 (code, docs, tests, offline samples,
  planning). `npm test` in the copy: 373 pass, 4 skipped, 6 fail. All 6 failures are files not copied
  (built site, site graphics, the demo day files, `tools/uhsn-test`), not code problems.
- Python with numpy, scipy and ObsPy 1.5.2: TauP iasp91, Wood-Anderson simulation, PPSD, Peterson
  models, Konno–Ohmachi, polarization. Node 22 imports the app's own modules, so each comparison
  is the app's code against an independent implementation on the same input: synthetic signals
  with known answers, plus the offline samples' real records and UUSS picks and amplitudes.
- Three parallel reviews (locating and travel times; magnitude; signal processing), then the
  errors were re-checked separately (`spot/`).
- The organization's claude-science plugin was not loaded in this session (it was enabled
  after the session started), so the same method was done by hand: each run's code and
  output are kept.

## Errors (fix first)

| ID | Where | Problem | Evidence | Fix |
| --- | --- | --- | --- | --- |
| L1 | `tools/quake-explorer/traveltime_table.py:23,50` → `docs/app/data/traveltimes-iasp91.json`; `lib/teleseism.js` `bodyWaveTimes`; `quake-explorer/travel-time-chart.js:92-101`; `inv-d.js` reveal | The table's "first P" is TauP's first P-type arrival of any kind. From 99° to 158° that is **Pdiff**, which diffracts around the core: too weak to see in practice, and 2.5–3.6 minutes ahead of PKIKP/PKP, the core waves students would see. The chart draws "P (Earth model)" straight through the shaded core shadow. That contradicts travel-times.md Figure 4 and the far-side card ("direct P waves disappear there"). | `locate/c4_traveltimes.out`. Re-check `spot/spot_tt.py`: table phase is Pdiff at 100–158°. At 120° Pdiff is 913.8 s and PKIKP 1130.6 s. | Store P, Pdiff and PKIKP/PKP as separate columns, or leave Pdiff out of "first P" beyond ~100°. Break the chart's P curve at ~98°. Fix `tests/teleseism.test.js:41`, which currently accepts Pdiff at 120°. |
| L2 | same table (`S_PHASES`); `lib/teleseism.js:66-71` `distanceFromSP`; chart S curve | From 84° on, the table's "S" is **SKS** (it crosses the core as a P wave). The table's S − P then grows only 0.5–1 s per degree. A student who picks the direct S, the larger and more visible wave, gets a wrong distance: a quake at 86° comes out at 94.1°, and from 88° the panel shows "–". The far-side card recommends quakes at 25–90°. | `locate/c4b_teleseism_js.out`; `spot/spot_tt.py` (at 86°: SKS 1385.7 s, S 1395.0 s) | Invert S − P against direct S/Sdiff only, and stop the inversion at ~83°, or label SKS. Recommend 25–80° quakes on the card. |
| S1 | `docs/theory/frequencies.md:160,174-177,282-294`; `docs/teachers/notes-of-a-quake.md:141-152,187-192` | SUU's vertical channel (EHZ) is faulty at low frequency. The pages present its output as ground physics: SUU "keeps far more high notes… probably the station's own ground", and the quake-or-blast example (Figure 4, card) uses SUU EHZ's ratios. The project already treats this channel as faulty for magnitude (critique-r3 S4) and H/V (plots-sources.md), but not here. | `signal/21_suu_vertical.txt`. Re-check `spot/spot_suu2.py` (Junction quake): at 1–5 Hz the vertical is 0.14× the horizontals; at 8–20 Hz it is 0.81×. All three channels carry the same S-13 metadata. On SUU's horizontals the blast/quake P/S contrast disappears; healthy NLU HHZ shows both contrasts (high/low 0.27 vs 0.76; P/S 0.55 vs 0.22). | Rebuild Figure 4 and the card's numbers from NLU HHZ (or SUU's horizontals for high/low only). Turn SUU's vertical into a "how to spot a bad channel" example on Reading a seismogram. |

## Misleading (fix when the page is next touched)

| ID | Where | What it says | What is right | Evidence |
| --- | --- | --- | --- | --- |
| L3 | `apps/quake-explorer.md:107-108`; `teachers/how-fast-is-the-rock.md:69`; `inv-a.js:132,142-145` | "Where the two lines cross tells how thick the crust is: about 37 km" | The 37.2 km comes from the Pn line's **intercept time**. The 149 km crossover alone gives 31.7 km. The reveal's model Pg/Pn curves cross at 182 km while the text says "past 149 km", because the fitted Pg line has a 1.17 s intercept the model lacks. Say "where the Pn line meets 0 km", and shift the model curves by the Pg intercept or explain the difference. | `locate/c5_refraction.out`, `c7_misc.out` |
| L4 | `theory/s-minus-p.md:105-109` | Beyond ~120 km the first P often runs along the mantle (Pn), so picks arrive early | Junction's 114–177 km picks sit on a 6.13 km/s Pg line (residuals +0.14, −0.30, −0.09 s). They look early only because 5.8 km/s is an effective average. Pg holds to ~230 km; the first Pn-like arrival is HLJ at 269 km. Say "far waves dive into deeper, faster crust"; Pn appears beyond ~200 km. | `c5_refraction.out` |
| L5 | `theory/waves.md:21-23`; `theory/travel-times.md:312-314,373` (Q8); `teachers/wave-race-card.md:160-161`; `teachers/one-quake-two-waves.md:124-125` | The S-wave cutoff near 100° is how the liquid outer core was found | In iasp91 direct S ends at 99.2° and direct P at 98.3°. That is the same geometric shadow, so the S cutoff alone is not evidence of liquid. The evidence is that **no wave crosses the outer core as a shear wave** (SKS and PKP are always P in the core); historically, Jeffreys (1926) compared tidal and seismic rigidity. Q8's answer should be "the core is in the way, as for P". | `c4_traveltimes.out` (b) |
| L6 | `theory/s-minus-p.md:57-60`; `config.js:48-49` | 5.8/3.3 km/s (7.66 km per s of S − P) is "calibrated" on UUSS picks | The analyst picks in the repo give k = 7.39 (Junction, 3 stations) or 7.41 (5 stations with Leamington). Two of the three quakes behind D9 are not in the repo. With k = 7.40 the offline 3-station error drops from 5.5 to 1.2 km. Keep the calibration script and table in the repo; consider k ≈ 7.5 or quote 7.4–7.7. | `c2_sp_constant.out`, `c3_locate_*.out` |
| M1 | `theory/magnitude.md:86-88,92` (Fig. 2 alt); `lib/magnitude.js:22` | The seismograph magnifies "about 2,000 times", but the code simulates ×2,800 and no page says so | Using 2,800 with damping 0.8 is right: it matches UUSS (median ratio 1.001). But a student converting 2.39 mm at ×2,000 gets 40% too much ground motion. The planned teacher note (`review-magnitude.md:336-337`) was never added (also R3 M1). | `magnitude/check1`, `check2c` |
| M2 | `lib/units.js:8-10`; `magnitude-data.js:69` ignores `approx` | A 1 Hz geophone is flat "about 1–40 Hz", so one sensitivity is enough | Against its 5 Hz sensitivity, a 1 Hz geophone (damping 0.7) reads 29% low at 1 Hz and 15% low at 1.25 Hz. The bundled samples are only affected by ≤0.04 magnitude, but an ML 3.6 like Kanosh (biggest swing near 1 Hz) on an EH channel would read ~0.13 low. Say "about 2–40 Hz"; prefer HH in E or correct EH with its poles and zeros (`response.js` already parses them). | `check6`, `check10` |
| M3 | `lib/signal.js:331-363` `flatTopInfo` | A clipped record repeats its exact extreme ≥ 3 times | A synthetic 16-bit clip with 0–7 counts of jitter on the limit, or one spike past it, is not flagged, and such records read 0.5–3 units low. Magna's real clips are clean and are caught. Count samples within a small tolerance of the extreme or of known full-scale values. | `check11`, `check5` |
| M4 | `theory/magnitude.md:212-214`; teacher notes | With 5 stations the middle value "usually" lands within 0.3 of UUSS | That is the average over 32 quakes. On the bundled Junction quake (the core activity) random 5-station groups land within 0.3 only 76% of the time (Magna 90%). Add one teacher line: about 1 group in 5 may miss on Junction, and why (uncorrected stations run +0.10 high). | `check4` |
| S2 | `teachers/which-way-did-it-move.md:214-217` | Sand Point at SGU: the computer says 334° against the true 312°, "about 20° off, but the right way" | With no picks, the window sits on the iasp91 P time, about 3 s before the real onset. Shifting the window −3/0/+3 s gives 125°/334°/304°. Set the window on the observed onset, or say the answer depends on the window. | `signal/22_*.txt` |
| S3 | `theory/frequencies.md:56-58`; `apps/build-a-wiggle.md:59-63` | Build a Wiggle's ideal "keep 1–10 Hz" filter is what the apps do with real seismograms | The apps use a causal 4th-order Butterworth band-pass, which fades notes gradually: 71% kept at 1 and 10 Hz, 13% at 15 Hz, 5% at 0.5 Hz. Add one sentence. | `signal/03_filters.txt` |
| S4 | `theory/frequencies.md:60-64` | The FFT finds 8 Hz by multiplying by "a test sine wave of 8 Hz and adding up" | A cosine-shaped 8 Hz note gives zero with a sine. The FFT tests with a sine and a cosine and combines them (`spectral.js:160`, `Math.hypot(re, im)`). | code |
| S5 | `lib/response.js:39-61` | Every PolesZeros stage is read as Laplace (rad/s or Hz) | `DIGITAL (Z-TRANSFORM)` stages hold z-plane values and would be misread: a 0.1 Hz digital high-pass stage makes the response 10× too high at 0.01 Hz. Only tests and figures use this today; fix before a Shake-vs-professional PPSD. | `signal/17_response_digital.txt` |

## Nits

| ID | Where | Change |
| --- | --- | --- |
| L7 | `teleseism.js:84`; `travel-time-chart.js:83-89`; `travel-times.md:308-310`; far-side card 149, 169 | Shadow zone "about 100–145° in this model"; mention PKIKP from ~114° (Lehmann's inner-core wave) |
| L8 | `travel-times.md:303,307-308` | The ray to 97° bottoms at 2,855 km, not 2,889 km; direct P stops at the grazing ray (98.3°) |
| L9 | `travel-times.md:233` | Pn leans 0.35 s per 100 km, not 0.36 |
| L10 | `apps/wave-race.md:174` | "Faster speeds make the circles bigger" holds only for faster S, or both in proportion. A faster P alone shrinks them (k 7.66 → 7.33) |
| L11 | `theory/locating.md:76-78` | "if S − P is off by 0.2 s" (independent 0.2 s errors on each pick give 0.28 s). The rough uncertainty is conservative: in 300 trials it held the true epicenter 100%/88% of the time at 0.1/0.2 s errors |
| L12 | `theory/stations.md:15`; `config.js` comment | Not every stand-in is the nearest station: TMU (35 km) stands in for Wasatch Academy, but ELU (24 km) is nearer and already serves North Sanpete |
| L13 | far-side card 67, 85; `apps/quake-explorer.md:190` | S at 36° arrives "steeply from below" (27.5° from vertical), not "almost straight below" |
| L14 | `tests/locate.test.js:8` | Title says "about 8.4"; the default is 7.66 |
| N1 | `theory/magnitude.md:76-79` | Kanosh ground-speed ratio is about 9, not "about 10" |
| N2 | `theory/magnitude.md:141` | The three stations agree "within about 0.25" (3.06–3.32 unrounded) |
| N3 | `theory/magnitude.md:129-139` | The worked example averages swings; the app averages channel magnitudes (the geometric mean). Say so; Fig. 2 shows east–west only (2.39 mm vs the table's 1.81 mm mean) |
| N4 | `inv-e.js:91-92` | "Its height at 100 km gives the magnitude: M = 3 + log(swing)" |
| N5 | `inv-e.js:245-246,427`; `magnitude-data.js:96-97` | Up-down-only stations' "Swing (mm)" shows the raised value (×1.622); label it or show the measured swing |
| N6 | `lib/magnitude.js:262-266,320-322` | Noise gate: "almost never" passes (red noise at 15 km passed 4 of 300) |
| S6 | `lib/psd.js:92-101` | Octave averaging is on linear power; ObsPy averages dB. Up to 3 dB apart on steep slopes; probably the 0.8 dB median gap to MUSTANG. Document it |
| S7 | `theory/frequencies.md:89-99` | With Hann windows two equal notes need about 2–2.5/T to separate, not 1/T |
| S8 | `theory/seismograms.md:323-324`; `teachers/notes-of-a-quake.md:73,124,209-211`; `inv-b.js:194` | Name aliasing (more than two samples per cycle; the anti-alias filter); 50 Hz is the record's top note, not the sensor's |
| S9 | `theory/frequencies.md:110-151`; `apps/build-a-wiggle.md:64-68` | Q = 235·f^0.56 is fitted at 1–5 Hz and extrapolated to 6 and 14 Hz; loss is "heat and scattering" |
| S10 | `teachers/notes-of-a-quake.md:115`; `theory/ground-motion.md:86` | MTPU quake ÷ noise is "over 500" (20–25 Hz gives 520); T during S vs P is "about 25×", not 27× |
| S11 | `theory/plots.md:233-236`; `apps/shake-viewer.md:112-113` | +1 means "the same shape at any size"; the viewer's spectrogram starts at 0.4 Hz, so the 0.2 Hz ocean hum is not on it |
| S12 | `data/filters.js:9,32`; `lib/wave-motion.js:293`; `lib/motion.js` | "4th-order design, 8 poles"; the pulse at its cut-off is 3.5e-6; direction-finding ignores the 5–7% component gain differences at NMU/WTU (≤1.4°) |

## Verified correct (highlights)

- **Geodesy and locating.** `geo.js` matches independent formulas to 1e-10 km; sphere vs WGS84 is ≤0.24%. `locate.js` finds a synthetic quake to 0.05 km and reproduces the documented offline results: 5.5 km error, RMS 0.3 km, 17 km with textbook speeds, and every fourth-station case in the answer key. An independent scipy S − P locator gives 5.7 km; a P-only locator gives 0.65 km, which supports the "professionals use arrival times" section.
- **Travel times and the crust.** The iasp91 table matches a fresh TauP run to 0.005 s; the problem in L1/L2 is which phase is stored, not the times. The Magna two-line fit reproduces exactly: Pg 6.17, Pn 7.78 km/s, crossover 149 km, crust 37.2 km. The refraction formulas match an independent derivation, and the Sand Point numbers, class chart and exit tickets all reproduce.
- **Magnitude.** The Wood-Anderson simulation equals an independent one to 2e-16, and its constants (0.8 s, damping 0.8, ×2,800) are the ones UUSS uses. UUSS uses Richter's 1958 table on half the peak-to-peak swing (residual −0.0005 ± 0.017). The app's middle values reproduce on all five samples. The +0.21 vertical correction has the right sign and size (median 0.25 at Junction). Magna's clipped stations are flagged. The Kanosh 13.5× and FOR1's 2.39 mm reproduce, and so do the 10^1.5 energy steps, the saturation statement and the Magna ML/Md/Mw values.
- **Signal processing.** All of these match the reference to within rounding: the filters against scipy Butterworth + `sosfilt` (causal, as built); spectrograms and Welch PSD against scipy; the response against ObsPy evalresp; the Peterson models against ObsPy at all 1001 points; Konno–Ohmachi and H/V against ObsPy; cross-correlation against ObsPy; the radial/transverse rotation against ObsPy. Stacking noise falls as 1/√N. Particle-motion directions are exact on synthetics and match all 11 answer-key cases. Rayleigh retrograde motion and Love-before-Rayleigh check out on Sand Point at SGU.
- **Tests.** The suites are good regression guards, but few compare against an outside reference. They would not have caught L1, L2, S1 or M3. Add four reference tests:
  - the table against a TauP-generated fixture, with phase names;
  - the band-pass gain at its corners and one octave out;
  - k against the analyst S − P;
  - a clipped record with jitter.

## Priority order

1. L1 + L2: the travel-time table, chart and `distanceFromSP` (one script change plus the chart). Also recommend 25–80° on the far-side card.
2. S1: rebuild the quake-or-blast figure and card from a healthy station.
3. L5 and L3: the core-evidence wording and "intercept time, not crossover". These are physics misconceptions students would carry away.
4. L6: commit the S − P calibration script and table; decide k.
5. M1, M2, M3, S5: magnification note, EH response, clipping tolerance, digital stages.
6. The four reference tests above.
7. Nits, as pages are touched.

## New apps and analyses

These are gaps against `planning/activities.md` (E1–E14, S1–S18, R1–R8, P1–P6) and the roadmap. "Now" means it works with UU/USGS open data today. Facts marked verify were not checked.

| # | Idea | Driving question | Core physics/math | Data | Effort | Extends |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | **Warning Clock** (early warning) | How many seconds of warning would Nephi get from a Wasatch Fault quake? | Warning T = D/Vs − (r/Vp + t_d); blind zone D_b = Vs(r/Vp + t_d) (about 19 km for r = 10 km, t_d = 4 s); denser stations shrink it | Now | S–M | E1, E14 |
| 2 | **Aftershock and b-value Lab** | How fast does a sequence calm down; can we forecast tomorrow? | Omori–Utsu n(t) = K(t+c)^−p; Gutenberg–Richter with Aki's maximum-likelihood b = log10 e / (M̄ − (Mc − ΔM/2)); Reasenberg–Jones forecast, scored next day; Båth's law. Set Mc first | Now (Magna 2020) | M | deeper E14 |
| 3 | **Shake Your School** (response spectrum) | Why are some buildings hurt and others not; what is our gym's resonance? | Damped oscillator ẍ + 2ζω₀ẋ + ω₀²x = −a_g(t), Newmark integration; Sa(T) curve; peak gain ~1/(2ζ) at resonance | Now (bundled record) | M | Build a Wiggle, R7 |
| 4 | **Template Hunter** | Does this quarry or aftershock zone fire the same fingerprint again and again? | Normalized cross-correlation scanned over a day; MAD-based threshold; similarity within about a quarter wavelength | Now | M | E12, E5; uses `stack.js` |
| 5 | **Cepstrum of a Blast** | Can the spectrum show a ripple-fired blast? | Delay τ scallops the spectrum at f = n/τ; the cepstrum turns it into a peak at τ | Now; 100 sps is marginal (delays often 8–25 ms, verify) | M | deeper E5 |
| 6 | **Phase-picking AI in the browser** | Can a neural network pick P and S as well as you can? | Open picker (PhaseNet/EQTransformer via ONNX Runtime Web; licenses verify); precision/recall vs STA/LTA and analyst picks | Now; matches 100 sps Shakes later | L | E12 |
| 7 | **How Low Can We Hear?** (network detection limit) | What is the smallest quake our schools can detect, and where are the blind spots? | M_min(r) = log10(SNR·A_noise) + n log10 r + c from the E11 fading curve; compare with catalog Mc | UU stand-in now; Shakes for the real answer | M | S9, E11, S3 |
| 8 | **Shockwave Hunter** (infrasound location) | Where did the boom come from, from air arrivals alone? | Arrival-time hyperbolas; c ≈ 20.05√T m/s; wind term c + u·n̂; sonic booms are moving N-waves, not points | Needs ≥3 RS&BOOMs (verify) | L | deeper R8 |
| 9 | **Rolling Ground** | Does the ground roll like an ocean wave under a stomp? | Rayleigh c_R ≈ 0.92 Vs, V/H ≈ 1.5, 90° phase, retrograde; layering can flip it prograde | School RS3D | M | E10, R1 |
| 10 | **Seismic Natural Experiments** | How much of the noise is us, proven rather than seen? | Difference-in-differences against a control station, bootstrap CI; turbine tones at blades × rpm/60 | Shakes + UU controls (UU test now) | M | deeper S3, S6 |
| 11 | **Noise Interferometry** | Can two stations "hear" each other without a quake? | Cross-correlate and stack noise; the correlation's derivative ≈ the Green's function; dv/v over seasons. A 4.5 Hz geophone is weak at the microseism | UU pairs now | L (notebook) | new |
| 12 | **Fading Rock** (Q, coda Q, kappa) | Is the crust "springier" east or west of the Wasatch? | ln(A·r) vs r slope = −πf/(Qv); coda A(t) ∝ t⁻¹e^(−πft/Qc); relative values only | Now | M | deeper E11, E7 |
| 13 | **How Big Is the Fault Patch?** | Can a quake's notes tell the size of the break? | Brune Ω(f) = Ω₀/(1 + (f/fc)²), fc = 0.37β/r; M0 from Mw; Δσ = 7M0/(16r³); path and kappa bias fc | Now (UU broadband) | M | E7, E11 |
| 14 | **Fluid Fingerprints** (Utah FORGE) | Do quakes follow the water pumped in? | Diffusion front r(t) = √(4πDt) (Shapiro); b-value change during injection | Public catalog (verify) | M | new |
| 15 | **Elastic Rebound Ledger** | If the Front stretches mm per year, when does the fault slip? | GNSS x(t) = x₀ + vt + seasonal; strain rate Δv/L; recurrence = slip / slip rate | Open GNSS (bundle JSON) | M | E14 |
| 16 | **Tomography Toy** | Can arrival times alone reveal fast and slow blocks? | t_i = Σ l_ij s_j solved by Kaczmarz; checkerboard resolution test first | Now (picks) | L | E8/E9 |
| 17 | **Tides and the Quake Test** | The Moon lifts the ground tens of cm; why can't our Shake see it? Do tides trigger quakes? | Tidal accel ≈ 2GM_m R/d³ ≈ 1.1e-6 m/s²; geophone response at 2.2e-5 Hz is ~1e-11; Schuster p = exp(−R²/N) on a declustered catalog | Now | S–M | new |

**Recommended first five:**

1. **Warning Clock**: it answers a question every Utah student asks, works now, and teaches both the limits of early warning and why the blind zone exists.
2. **Aftershock Lab**: real Magna data, real statistics, and a forecast students can score.
3. **Shake Your School**: it connects shaking to the buildings students sit in, and the resonance math is visual.
4. **Template Hunter**: it is research-grade, reuses `stack.js`, and students "find hidden quakes".
5. **Phase-picking AI**: the biggest excitement and computer-science payoff; do it after 1–4 because of model size on Chromebooks.

**Fixes to make first** for ideas that touch existing code:
- Ideas 2 and 7 need a maximum-likelihood b-value, and a stated Mc method.
- Idea 4 should share the fixed clipping test (M3).
- Any distant-quake extension of D needs L1/L2 fixed first.
