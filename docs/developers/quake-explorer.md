# Quake Explorer notes

How the app behind the [Quake Explorer guide](../apps/quake-explorer.md) works inside. The
shared code layout, local preview and conventions are in [Architecture](architecture.md); the
data services and their licenses are in [Data sources and licensing](data-sources.md).

## Files

| File | What it does |
| --- | --- |
| `docs/app/quake-explorer/index.html` | The page: top bar, quake chooser, the four investigation tabs and E, a [prototype tab](#e) |
| `docs/app/css/quake-explorer.css` | Its layout, on top of `app.css` |
| `docs/app/js/quake-explorer/app.js` | Page controller: choosing a quake, tabs, page address, CSV; the shared context the investigations use |
| `docs/app/js/quake-explorer/inv-a.js` … `inv-e.js` | One controller per investigation |
| `docs/app/js/quake-explorer/magnitude-data.js` | E's data, with no drawing so `node --test` runs it: stations, swings, station magnitudes, the Kanosh pair, what the Check compares with (see [E](#e)) |
| `docs/app/js/quake-explorer/magnitude-views.js` | E's canvases: `SwingRecordView` (records as Richter's seismograph would have drawn them, swings marked) and `MagnitudeChart` (swing against distance with Richter's curve) |
| `docs/app/js/quake-explorer/steps.js` | The Predict · Explore · Why? · Check panel every investigation uses |
| `docs/app/js/quake-explorer/station-select.js` | The station menu shared by B, C and D |
| `docs/app/js/quake-explorer/data.js` | Loading a record section (`loadRecordSection`) or one station's three components (`loadStation`) from any DataSource |
| `docs/app/js/quake-explorer/config.js` | Presets (each with an offline sample), per-investigation settings |
| `docs/app/js/quake-explorer/record-section-view.js` | Canvas record section: traces by distance, rulers, picks, fitted lines, model curves, reduced time |
| `docs/app/js/quake-explorer/spectrogram-view.js` | Canvas spectrogram with a draggable band (the filter) and a play cursor; `followTraceView` keeps it in step with a TraceView. In B an on-plot hint ("↕ Drag up or down…") shows until the band is first changed, then the band readout; edges have grips (grabbed from 16 px by touch, 7 px by mouse); double-click or Esc keeps all notes. In D the spectrogram is look-only (no band, no tab stop). The School Shake Viewer uses it with `bandStyle: 'edges'` (nothing dimmed, only the edges marked; [its notes](shake-viewer.md#the-zoom-panel)); B keeps the default, `'dim'`. Edge logic tested in `tests/spectrogram-band.test.js` |
| `docs/app/js/quake-explorer/motion-view.js` | Particle motion: three-component strip, paths from above and from the side, guess / computer / true arrows, trust meter |
| `docs/app/js/quake-explorer/audio.js` | Sped-up playback with Web Audio |
| `docs/app/js/quake-explorer/travel-time-chart.js` | Travel-time chart for distant quakes |
| `docs/app/js/lib/` | Pure, tested logic: `spectral.js` (FFT, spectrogram), `traveltime.js` (Pg, Pn, crossover, crust from the intercept), `linefit.js` (speeds, two-line fit), `motion.js` (rotations, direction from P), `units.js` (counts to m/s), `picker.js` (AIC computer picks), `teleseism.js` (Earth-model travel times), `audify.js`, `record-section.js`, `hodogram.js`, `magnitude.js` (Wood-Anderson, Richter's table, the station rule, UUSS's QuakeML numbers; shared with the science page How big was it?), and additions to `signal.js` (decimate, clipping) |
| `docs/app/data/samples/qe-*/` | Six offline quakes (the `explorer` list in `samples/index.json`; Junction's has both horizontals wherever a station has them, for E), and E's Kanosh pair, `qe-kanosh-pair/` (the `pairs` list: not a quake students choose) |
| `docs/app/data/traveltimes-iasp91.json` | iasp91 Earth-model times by depth and distance, one column per wave: direct P, Pdiff, PKP/PKIKP, direct S, Sdiff, SKS (made by `tools/quake-explorer/traveltime_table.py`; checked against TauP by `tests/teleseism-reference.test.js`) |
| `tools/quake-explorer/` | Science checks (`pn-check.mjs`, `motion-check.mjs`, `blast-check.mjs`, `clear-s-check.mjs`, `magnitude-check.mjs`), UUSS's magnitudes beside each sample (`sample-amplitudes.mjs`, writing `uuss-magnitudes.json`), the answer key (`answer-key.mjs`), the sample builders (`make-sample.mjs`; `add-horizontals.mjs` adds a sample's missing horizontals; `make-pair.mjs` bundles E's Kanosh pair) and the travel-time table (`traveltime_table.py`, needs ObsPy) |

## Data flow

```mermaid
flowchart TD
  U[Student picks a quake] --> E[getEvent]
  E --> K{near Utah or far away?}
  K -- near --> A[A: getStations around the quake, selectRecordSection, one vertical channel each]
  K -- far --> D[D: getStations around the schools]
  E --> P[getAnalystPicks + saved computer picks]
  A --> W[getWaveforms]
  D --> W
  E --> L[B, C: loadStation, three components, rotated to up / north / east]
  L --> W
  K -- near --> M[E: loadMagnitudeSection, the stations of A, all three components, -10 to +150 s]
  M --> W
  W --> V[views: record section, spectrogram, particle motion, travel-time chart, swing records and magnitude chart]
  P --> V
  E --> G[getMagnitudes, at the Check in E]
  G --> V
```

Every call goes through the DataSource object (see [Data access](architecture.md#data-access)).
Offline, `SampleSource` reads the `explorer` list and only offers the stations of the
requested quake's own sample.

## Page address options

- `?source=sample` uses the offline samples.
- `?event=<ComCat id>` opens a quake; `&inv=A` (or B, C, D, E) opens an investigation.

The app writes both into the address, so a teacher can share it to send a class to the same
quake and investigation.

## Choices specific to Quake Explorer

- **Predict before checking.** The Check button stays off until a prediction is chosen
  (`steps.js`). Predictions are kept in `localStorage` per quake, for convenience only.
- **Record sections spread stations by distance**, one per 12.5 km band, preferring
  analyst-picked and three-component stations, plus the school stand-ins. The nearest stations
  alone would bunch up (around Junction, 15 FORGE stations sit at 49–74 km).
- **Computer picks fill the gaps.** The analysts pick P only out to about 180 km; the Pg → Pn
  bend shows beyond that. AIC picks (`lib/picker.js`) are saved with the samples, shown as
  squares, and labeled as computer picks.
- **The bend is shown only when it is clear:** a two-line fit with an F ratio above 12, at
  least 8 far stations and a Pn speed of 7.2–8.6 km/s known to within 0.3 km/s. Magna (2020)
  passes; Junction's few noisy far picks don't, so it gets a hint instead.
- **"True ground speed" is offered only when the records are clean**: no clipped station and
  m/s known for at least 80% of them. Many of the 2020 short-period stations were 16-bit and
  clipped in the Magna quake (`lib/signal.js` `flatTopInfo` finds them).
- **Per-quake station notes** (`stationNotes` on a preset in `quake-explorer/config.js`) are
  listed in A beside the clipped stations, for example SGU in the 2020 Magna quake.
- **How clear S is.** The presets' notes ("clear S at 17 of 24 stations: best for S − P",
  "S is hard to see", "S is faint") and the tip under Explore in A and C (`CLEAR_S_QUAKE`:
  "For a clear S, try the 2026 Junction quake", with a **Load it** button; `renderSteps`'s
  `tip`, shown with `showTip`) come from `node tools/quake-explorer/clear-s-check.mjs`. S is
  clear when the 2 s after it are at least 3 times bigger (rms) than the P coda just before
  it (`lib/clear-s.js`), counted on what each view shows: A's vertical traces at 1–10 Hz,
  C's three-component stations within 200 km at 1–5 Hz. Where the analysts picked no S, the
  S time is the saved computer pick or a fresh AIC pick, kept only if its S − P fits the crust
  model. `tests/clear-s.test.js` fails if a note's count no longer matches the samples.
- **Particle motion** uses 1–5 Hz and a window from 0.05 s before to 0.5 s after the P pick;
  stations beyond 100 km get a "far" warning. While C's tab is hidden its canvases are 0 × 0,
  so `MotionView` skips drawing (a circle's radius, `plotRadius` in `lib/hodogram.js`, is never
  negative); its ResizeObserver redraws when C is shown again. Before this, opening C by a
  quake load and switching tabs at once threw a canvas error.
- **Distant quakes** are recorded at stations near the schools, shown downsampled to 20
  samples per second; travel times come from the precomputed iasp91 table, because the
  EarthScope travel-time web service has been retired. `lib/teleseism.js` keeps each wave
  apart: direct P stops at about 98° and direct S at about 99° (the core's shadow), PKP/PKIKP
  appears from about 114°, and S − P is turned into a distance only up to about 83°, where SKS
  starts to arrive before S (`spLimitDeg`). The table's `reach` gives each wave's first and
  last distance at each depth (to 0.01°); the reader carries a wave on from its last whole
  degree up to there, also between depth rows, so no wave stops early. D's chart draws SKS
  (dashed) from where it overtakes S, and the wave through the core dashed while it is the weak
  PKIKP (114–145°), solid beyond (PKP), labeled as the science page's whole-Earth figure.

The checks behind these numbers are in section 9 of
[planning/quake-explorer.md](https://github.com/gus-p-williams/utahshake/blob/main/planning/quake-explorer.md)
on GitHub, and `tests/explorer-sample.test.js` recomputes them from the bundled samples.

## E. How big was it? (prototype) { #e }

Investigation E estimates a quake's local magnitude with the University of Utah's (UUSS's)
own recipe (decision D41): a simulated Wood-Anderson record, the biggest swing on the two
horizontal sensors, Richter's 1958 distance table, the middle value of the stations. The
science is on [How big was it?](../theory/magnitude.md), the student steps and teacher notes in
the [guide](../apps/quake-explorer.md#e). E is a
[prototype tab](adding-an-app.md#prototype-tabs): its tab button carries the Prototype badge,
its card is under In development on All apps, and it has no activity card yet.

### Files

- `js/quake-explorer/inv-e.js`: the investigation. Part 1 (the Kanosh pair), part 2 (many
  stations), the steps panel, the Check and its fallback, the CSV rows.
- `js/quake-explorer/magnitude-data.js`: everything without drawing, so `node --test` runs it.
  `loadMagnitudeSection` (stations, records, gates, station values), `measureRecord`,
  `trimEnds`, `stationResult`, `moveMark`, `summarize`, `curveSwingMm`, `aboveBelow`,
  `checkTarget`, `uussStationML`, `spread`, `preparePair`, `pairRatio`, and the settings
  `MAGNITUDE` (out to 300 km, records −10 to +150 s, `minHorizontal: 5`).
- `js/quake-explorer/magnitude-views.js`: `SwingRecordView` (records in millimeters as
  Richter's seismograph would have drawn them, one row per sensor, the biggest swing marked
  "half of this = 2.39 mm"; a row can be drawn 10 times taller) and `MagnitudeChart` (swing
  against distance, both on log scales, with Richter's curve).
- `js/lib/magnitude.js`, shared with the science page: the Wood-Anderson filter, Richter's
  table, `halfPeakToPeak` (with `MIN_REVERSAL`, below), `swingWindow`, `STATION_RULE`, `measureChannel`, `stationValue`,
  `VERTICAL_CORRECTION`, `eventML`, and `uussMagnitudes(xml)`, which reads UUSS's numbers
  from the phase-data QuakeML.
- `data/samples/qe-kanosh-pair/`: the pair for part 1 (below).

### Data flow

1. `loadMagnitudeSection(source, eventId)` asks for the quake, its analyst picks and the
   stations out to 300 km, and chooses them with A's `selectRecordSection` (one per 12.5 km
   band, plus the school stand-ins), so A and E show the same stations. It then fetches every
   channel of those stations, not only the vertical, from 10 s before to 150 s after the
   origin, in one `getWaveforms` call.
2. Each channel goes through `measureRecord`: the distance gate (10–300 km), broadband (HH)
   only for quakes of 4.5 and up, `trimEnds` (empty samples at the start or end make a record
   shorter, not gappy), then no record, flat, clipped, more than 0.5% missing, no sensitivity,
   and `measureChannel` from `lib/magnitude.js`: the Wood-Anderson record, the biggest half
   peak-to-peak swing (small reversals skipped, `MIN_REVERSAL`) inside `swingWindow` (2 s before the predicted P to 30 s, or 0.3 s per
   km, after the predicted S), and the noise gate (that swing's peak at least twice the
   biggest wiggle before P).
3. `stationResult` gives each station one value: both horizontals must pass, and the station
   magnitude is the mean of their two magnitudes (UUSS's rule). The chart plots
   `swingMm = 10^(ML − log A0(distance))`, the two swings' geometric mean, so that
   log(swing) + Richter's table = the station's magnitude for every dot.
4. `summarize` gives the middle value and the mean of the stations that count.
5. At the Check, `source.getMagnitudes(eventId)` (optional on a DataSource; see
   [Data sources](data-sources.md#magnitudes)) and `checkTarget` give what to compare with.

### The station rule and the up-down fallback

A station counts only with both sideways sensors, because UUSS measures those. Stations with
only an up-down sensor (`s.channels.length < 3`) are listed as left out ("only an up-down
sensor"), unless fewer than `MAGNITUDE.minHorizontal` (5) stations have two usable sideways
sensors. Then up-down stations count too, raised by `VERTICAL_CORRECTION` (+0.21: up-down
sensors read about 0.2 low; fitted on the review's training quakes, review 3.4), drawn as
hollow squares, with a note under the plot and in the Check. The offline Leamington quake (two
three-component stations) shows the fallback; Junction (19 stations with both) doesn't need
it. The offline Magna quake has both sideways sensors at its broadband stations within 300 km
(added for E with `add-horizontals.mjs --bands HH --maxKm 300`): 14 count, middle value 5.70
against UUSS's 5.61. Every left-out station is listed under the table with its reason (`REASONS`, from
`DROP_REASONS` in `lib/magnitude.js` plus E's own `updown`); the Station menu marks it
"(left out)".

**Short-period (EH) sensors** (science review 2026-12-04, M2). Where a station has both, E
takes the broadband (HH) sensors (`lib/fdsn.js` `chooseChannels`). A UU EH channel is a 1 Hz
geophone whose one-number sensitivity is given at 5 Hz, so it reads 29% low at 1 Hz.
`measureRecord` passes `geophoneModel` (`lib/units.js`: natural frequency from the sensor's
description, else 1 Hz; damping 0.707) to `measureChannel`, and `woodAnderson` divides that
response out: its size, raising no frequency by more than `MAX_SENSOR_BOOST` (2) so the
sensor's own low-frequency noise isn't blown up, and its phase shift. Removing the phase shift
can make a swing smaller (for Junction, WCU's up-down swing 1.30 → 1.16 mm, ML 2.99 → 2.94;
ELU, HEB, NMU's north–south and WTU's east–west a little). The model applies only to networks
in `GEOPHONE_NETWORKS` (UU), whose sensors we checked; any other short-period channel, such as
a school's Raspberry Shake (a 4.5 Hz geophone), gets none. The filter some analog-telemetry EH channels
have above about 6 Hz (NMU, WTU, HEB, DBD, ELU) is not modeled: up to about 0.05 in magnitude.

**Clipped records** (M3). For a channel that may be 16-bit (`mayBe16Bit`: short-period EH?
and SH?), `isClipped(data, cha)` (`lib/signal.js` `flatTopInfo`) also catches a record that sits
within 0.1% of a known full scale (`FULL_SCALES`, the 16-bit 32,767) with a few counts of jitter
or a spike past it, not only exact repeats of the extreme. Broadband channels are 24-bit, so a
healthy wave of theirs passing 32,767 doesn't count, and a run that holds a value past the full
scale is a crest, not a flat top. On the bundled samples the clipped set is unchanged
(14 channels).

### The Check and its fallback

`checkTarget(uuss, event)` decides what the Check compares with:

- **UUSS's ML**, when the phase-data file has one (`kind: 'ML'`). The table then adds UUSS's
  value for each station it measured: the mean of its horizontal channels' station
  magnitudes, with `*` where UUSS gave every channel weight 0 (no station correction, left
  out of its average; SGU for Junction). The panel compares the student's curve and the
  stations' middle value with it, and the station-to-station spread with UUSS's corrected
  stations'. If the catalog prefers another magnitude type, the panel says so.
- **The event's own magnitude**, when there is no phase-data file or it has no ML (some
  blasts have only Md; a quake reviewed minutes ago may have none yet): `kind: 'fallback'`,
  named by its type and marked rough unless it is an ML.
- **Nothing** (`kind: 'none'`) if the event has no magnitude either.

The reveal draws the target as a dashed green curve on the chart. After the reveal, moving a
mark or the curve updates the comparison (`renderResult`); only the first Check fetches. The middle value appears under the table only after the student
has moved the curve or pressed the Check, because finding it is the task; the curve starts at a
whole magnitude about one step below the middle value (`Math.round(median − 1)`).

### The Kanosh pair (part 1)

Two quakes near Kanosh on April 19, 2026, ten minutes and about 2 km apart (ML 3.63 and 2.52,
uu80137106 and uu80137126), at UU.MMU (location 01, a Trillium Horizon 120 broadband), 118 km
away: the science page's Figure 1. `tools/quake-explorer/make-pair.mjs` writes
`data/samples/qe-kanosh-pair/`: `waveforms.mseed` (the station's three components, 10 s before
to 90 s after each quake, EarthScope's two answers one after the other), `pair.json` (the station's
metadata, both events with the bigger first, and UUSS's ML and MMU's own swings, station
magnitudes and weights from each phase-data file) and `ABOUT.txt`. It is listed under
`"pairs"` in `samples/index.json`, so it is not a quake students choose.

`inv-e.js` fetches the folder directly (`PAIR_DIR`, relative to the module), not through the
DataSource, so part 1 works with any quake, live or offline. `preparePair` reads each quake's
window from the one file, makes the Wood-Anderson records and marks the biggest swing 10–75 s
after each origin (`PAIR_WINDOW`). The east–west sensor is shown first: 13.5 times, against
about 13 (12.9) from the magnitudes; north–south gives 12.8 (10.9 before small reversals were
skipped).

### On the plots and by keyboard

As in B (decision D35), each plot says on itself how to use it:

- **The pair:** "Same scale for both: where is the small quake?" until **Draw the small one 10
  times taller** is pressed.
- **A station's record:** the shaded window is where the app looked for the biggest swing;
  "Click a bigger swing to move the mark" is bold in the accent color until the first mark is
  moved. A click moves that row's mark to the biggest swing within ±0.5 s of it
  (`moveMark`, `MAGNITUDE.moveSec`), anywhere on the record; **Put back the app's marks**
  restores them all. A moved mark reads "your mark: half of this = … mm" and the table row
  "(your mark)".
- **The chart:** "↕ Drag the red curve up or down until it runs through the middle of the
  dots" until the curve first moves; then the line shows the curve's magnitude and how many
  stations sit above and below it. The curve's label at 100 km reads it as
  M = 3 + log(swing at 100 km). Hints shorten to fit narrow screens.

Pointer: a press within 10 px of a dot selects that station; anywhere else it starts dragging
the curve (pointer capture, `touch-action: none`). Keyboard: the chart is a tab stop; ↑ ↓
move the curve by 0.05 (Shift: 0.2), between −1 and 8; ← → step through the stations by
distance. Choosing a station (menu, dot, table row or arrows) is shared with B–D through the
app's `selectStation`.

E is offered for local quakes only (not for a distant one, D). For any quake but Junction, a
tip under Explore offers "For many stations with both sideways sensors, try the 2026 Junction
quake" with **Load it**.

**CSV** (Download my answers): the prediction, the pair's ratio, the student's curve with the
counts above and below, the middle value and mean, every station that counts (distance,
swing, up-down, "your mark"), every station left out with its reason, and UUSS's ML or the
catalog magnitude after the Check.

### Known limits

- **Windows cut by the record's end.** The swing window ends 30 s, or 0.3 s per km, after the
  predicted S, whichever is later. The offline Junction sample ends at +110 s (it was made for A–C), so windows are cut for
  stations beyond about 187 km; live records end at +150 s, cut beyond about 256 km. For
  Junction the far stations (LIUT, PNSU, HLJ, BSUT, BGU) still match UUSS within 1%, because
  the biggest swing comes early in the window.
- **WTU, Junction.** Its east–west sensor (EHE) reads about 15 times less than its north–south
  one (0.018 mm against 0.270 mm), so WTU's value, 2.57, is the lowest. UUSS did not use WTU.
  E keeps it: the teacher notes use it as a sensor problem to discuss.
- **How a swing is read (`MIN_REVERSAL`, adopted 2026-11-30, Gus).** A swing runs from one big
  turn to the next: `halfPeakToPeak` first finds every turning point, then keeps only those
  the record comes back from by at least `MIN_REVERSAL` (0.1) times the biggest swing between
  neighboring turning points, and reads the biggest step between the kept ones. UUSS doesn't
  publish how it reads the swing; this is our reading of it. On the samples' 38 horizontal
  channels within 250 km (Junction, Kenilworth, the Kanosh pair) it matches UUSS's stored
  amplitudes within 2% on 37 (32 when every reversal counts); on the 10 held-out quakes of the
  magnitude check, 5% and 10% fit about equally and 20% starts to read high, so the value was
  not tuned to the samples. Quake magnitudes move by at most 0.02. Evidence: finding (a) in
  [planning/magnitude-sources.md](https://github.com/gus-p-williams/utahshake/blob/main/planning/magnitude-sources.md)
  (on GitHub). On noisy far records (signal near the noise gate) it can join noise wiggles
  into a slightly longer swing (0.01–0.05 in magnitude on 3 of 1,881 channels in the check).
  The science page and E's Why? say it in plain words.
- **Channels that don't reproduce UUSS's amplitude within 10%:** Kenilworth's CVRU HHE (0.53,
  while its HHN matches) and, for Magna, CVRU HHE again (0.81; CVRU's east–west channel reads
  low for both quakes, a gain difference on that channel), CVRU HHN (1.22; 1.05 when every
  reversal counts) and PNSU HHN (1.43: our biggest swing comes 17 s after S, later than
  UUSS's). `tests/magnitude.test.js` names CVRU HHE, allows at most two others, and checks that
  the Junction channels the rule fixed (ZNPU HHN, FOR1 HHN, TCRU HHE, SRU HHE) match within 2%,
  reading inside the swing window as E does.
- **No station corrections.** SGU and TMU read high for most quakes (the science page explains
  it), so the mean runs a little above UUSS's ML; the middle value is safer.
- **Moving a mark needs a mouse or touch**; there is no keyboard way yet (the Station menu and
  the chart's arrow keys work). Dots are hit within 10 px for a mouse, 16 px for a finger.
- **Switching quakes while E downloads.** `latestLoader` (in `magnitude-data.js`) shares one
  download per quake and drops a result whose quake is no longer loaded, so an old quake's
  stations are never shown as the new one's; the Check's own fetch is guarded the same way,
  and `reset()` clears part 2 (table, menu, chart, record) when another quake loads.

### Tests

- `tests/qe-magnitude.test.js` runs `magnitude-data.js` on the offline samples: Junction (19
  stations with both sideways sensors, middle value 3.40, the five up-down stations left out,
  the chart's identity for every dot), FOR1's east–west swing (2.39 mm, the science page's
  Figure 2), moving and putting back a mark, the curve, the up-down fallback (Leamington),
  broadband only for Magna (14 stations, middle value 5.70), `latestLoader` when the quake
  changes mid-download, one phase-data download for picks and magnitudes (and none kept after
  a failure, and no magnitudes from another network's file), `trimEnds`, `checkTarget` and its fallbacks, `uussMagnitudes`
  against the samples' `uuss-magnitudes.json`, and the pair (13.5 and 12.8).
- `tests/magnitude.test.js` checks our Wood-Anderson against UUSS's stored amplitudes on every
  horizontal channel of the samples within 250 km (median ratio 1.00), and the small-reversal
  rule on made-up records.
- `tests/geophone.test.js` checks the geophone model against `lib/response.js`, its cap, that
  Junction's answer doesn't move, and that the table shows an up-down station's measured
  swing; `tests/clip-tolerance.test.js`
  the clip test on clean, jittered and spiked records; `tests/magnitude-page-numbers.test.js`
  the science page's numbers that come from the samples (Kanosh speeds, the worked example,
  five-station groups on Junction).
- `tests/app-list.test.js` checks the prototype tab (see
  [What the tests check](adding-an-app.md#what-the-tests-check)).

The other numbers in E's teacher notes (each station's value, the mean, above and below) come
from `loadMagnitudeSection` on the offline Junction sample; `answer-key.mjs` does not print
them yet.

## Figures in the Quake Explorer guide

The screenshots in `docs/apps/img/qe-*.png` come from the app in headless Chrome, using the
offline samples:

```bash
cd tools/figures && npm install           # once: puppeteer-core, uses your installed Chrome
node ../serve.mjs                         # in another terminal
node quake-explorer-screens.mjs           # all of them; or name some: choose, a, b, c, d, e
```

Shot `e` makes two images, `qe-e-pair.png` (part 1, the small quake drawn 10 times taller) and
`qe-e-magnitude.png` (part 2 for Junction, the curve moved to 3.40 with the arrow keys, after
the Check). E's teacher notes also show `docs/theory/img/mag-how-many.svg`, made by
`tools/figures/magnitude-check-figures.mjs` for the science page.

The figures on the science pages it uses come from `tools/figures/science-travel-times.mjs`,
`science-frequencies.mjs` and `science-ground-motion.mjs`.

## Rebuilding the samples and the answer key

```bash
node tools/quake-explorer/answer-key.mjs  # the numbers in the activity cards (offline)
node tools/quake-explorer/clear-s-check.mjs         # "clear S" counts in the presets' notes (offline)
node tools/quake-explorer/clear-s-check.mjs --live  # the same for Quake Locator's classic quakes (live)
node tools/quake-explorer/magnitude-check.mjs       # local magnitude against UUSS on QE's stations (live, cached)
node tools/quake-explorer/sample-amplitudes.mjs     # uuss-magnitudes.json beside each sample
node tools/quake-explorer/make-sample.mjs uu80162166 --dir qe-junction --section 300 \
  --threeC MTPU,TCRU,FOR1,TMU,SGU,SUU,PSUT,LIUT --pre 10 --post 110
node tools/quake-explorer/add-horizontals.mjs qe-junction  # then both horizontals wherever a station has them
node tools/quake-explorer/make-pair.mjs             # E's Kanosh pair, qe-kanosh-pair (live)
```

Each sample's `sample.json` records the exact command that made it (and any added later).
