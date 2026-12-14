# Quake Locator notes

Quake Locator (its folder and addresses still say wave-race; it was called Wave Race until
November 2026). The code keeps the old name too: the `WAVE_RACE` config, the `js/wave-race/`
folder and the `uhsn.waveRace.*` storage keys, so no link or saved pick breaks.

How the app behind the [Quake Locator guide](../apps/wave-race.md) works inside. The shared code
layout, local preview and conventions are in [Architecture](architecture.md); the data
services and their licenses are in [Data sources and licensing](data-sources.md).

## Files

| File | What it does |
| --- | --- |
| `docs/app/wave-race/index.html` | The Quake Locator page |
| `docs/app/js/wave-race/app.js` | The Quake Locator page controller |
| `docs/app/js/lib/locate.js` | S-P distance, grid-search epicenter, misfit, uncertainty |
| `docs/app/js/lib/clock-window.js` | The record's window on clock time (`recordWindow`), so the time axis doesn't give the origin away (D49; `tests/clock-window.test.js`) |
| `docs/app/js/lib/stations.js` | Which stations to show for a quake |
| `docs/app/js/ui/trace-view.js` | Canvas seismogram with zoom, pan, picks |
| `docs/app/js/ui/map-view.js` | Leaflet map: stations, circles, epicenters, the student's pin |
| `docs/app/js/ui/page.js` | Shared with the other apps: credits footer (`showCredits`), Live/Offline badge (`showSourceBadge`), CSV download (`csvRow`, `downloadCsv`), HTML escaping (`esc`) |
| `docs/app/js/config.js` | Schools, stand-in stations, defaults, presets (classic quakes, each with a `note`) and the "For a clear S − P, try …" line under them (`CLEAR_S_HINT`), credit texts (`ATTRIBUTION`) |
| `docs/app/js/lib/clear-s.js` | How clearly S stands out over the P coda; behind the "clear S at N of M stations" notes (run offline by `tools/quake-explorer/clear-s-check.mjs`, checked by `tests/clear-s.test.js`; the app doesn't run it) |
| `docs/app/data/samples/uu80162166/` | The offline sample quake (M3.3 near Junction); waveforms from 20 s before the origin (downloaded again on 2026-12-14 with `tools/samples/fetch-sample.mjs uu80162166 --waveforms-only`, every overlapping sample identical to the old 10 s file) |

## Data flow in Quake Locator { #data-flow-in-wave-race }

```mermaid
flowchart TD
  U[Student picks a quake] --> E[getEvent]
  E --> S[getStations near the quake]
  E --> A[getAnalystPicks]
  S --> C[selectStations: school stand-ins + helpers around the quake]
  A --> C
  C --> W[getWaveforms: one POST for all channels]
  W --> F[filter, draw, pick P and S]
  F --> G[student places a pin: misfitAt]
  F --> L[locateGrid: best epicenter]
  G --> R[reveal official location]
  L --> R
```

Every call goes through the DataSource object, never straight to a web service (see
[Data access](architecture.md#data-access)).

## Page address options

Add `?source=sample` to the Quake Locator address to use the offline sample, and
`?event=<ComCat id>` to open a quake directly. When a quake loads, the app writes its ID into
the address, so teachers can share the address to send a class to the same quake.

## Choices specific to Quake Locator { #choices-specific-to-wave-race }

- **The location is hidden until "reveal".** The event list shows time and magnitude only,
  because the USGS place name gives the answer away. The UUSS analysts' picks are the answer
  key and can be shown after the reveal.
- **So is the origin time, to the second** (D49; `planning/plan-wadati.md` section 4.1 and
  B1–B3). Finding it is what the Wadati step does, so nothing may show it before Reveal:
  - The time axis is Utah clock time, "s after 10:44 PM MDT" (shorter, without the zone, on
    screens of 480 px or less: `TraceView`'s `axisUnitShort`). It counts from the whole minute
    at or before the record's start. Quake Explorer keeps "s after origin".
  - The record starts on a whole 5 seconds, 10–15 s before the origin
    (`recordWindow` in `lib/clock-window.js`), so its start pins the origin only to within 5 s.
    For that, the data must start earlier than the window: the app downloads
    `WAVE_RACE.fetchPadSec` (10 s) more than `preOriginSec`, and the offline sample holds 20 s
    before the origin. Otherwise the trace's first sample would mark the origin exactly;
    `tests/clock-window.test.js` checks every offline sample.
  - The picker's readouts give clock times ("P 10:44:22.50 PM"); the quake list and the summary
    give the quake's time to the minute ("about 10:44 PM MDT"); the summary gives the second only
    after Reveal, and the Reveal box gives the official origin time and its place on the axis.
  - The CSV has `P_s` and `S_s`, seconds on the axis, and a line naming their minute; the
    `# quake` line (ID and origin time) is written only after Reveal.
- **Ten stations per quake: the school stand-ins plus helpers around the quake.** The five
  schools sit in a north–south line in central Utah, so for most quakes they do not surround
  the epicenter. `selectStations()` adds helpers that fill empty compass quadrants first, then
  the nearest. Within each pass, stations where UUSS analysts picked P and S come first
  (their arrivals are known to be clear).
- **Velocity defaults** (Vp 5.8, Vs 3.3 km/s, so 7.66 km per second of S − P) were calibrated
  against UUSS analyst picks; the textbook 6.0 and 3.5 made distances about 10% too long.
  Students can still edit them. `tools/quake-explorer/sp-constant.mjs` reruns the check (its
  table: `tools/quake-explorer/data/sp-constant.json`). It lists 34 events, 33 quakes and a
  blast (left out); 30 quakes have a station where the analysts picked both P and S (132 records),
  and over the 28 with at least two, the median quake needs 7.66. Over the 22 quakes it locates,
  these speeds give the smallest median epicenter error of the options tried (2.2 km); on the
  held-out quakes alone the textbook 6.0 and 3.5 do slightly better (2.5 against 3.0 km), but
  they miss the Kanosh M3.3 by 23 km and the offline sample by 17 km (science review 2026-12-04,
  L6; Gus kept 5.8 and 3.3 on 2026-12-10).
- **Picks and the student's pin** are kept in the browser's `localStorage` per quake, for
  convenience only, and are included in the CSV download, `quake-locator-<quake id>.csv`
  (built with `csvRow` and saved with `downloadCsv` from `ui/page.js`).

The reasons are logged as decisions D9, D10, D11, D14 and D49 in
[planning/decisions.md](https://github.com/gus-p-williams/utahshake/blob/main/planning/decisions.md)
on GitHub.

## Figures in the Quake Locator guide { #figures-in-the-wave-race-guide }

The seismogram figures in `docs/apps/img/` are SVG files made from the offline sample with
the app's own parser and filter, and the screenshots are taken from the app in headless
Chrome. Regenerate them after changing the app's look or the sample:

```bash
node tools/figures/trace-figures.mjs      # picking-*.svg (no install needed)
cd tools/figures && npm install           # once: puppeteer-core, uses your installed Chrome
node ../serve.mjs                         # in another terminal
node screenshots.mjs                      # wave-race-*.png; set CHROME=... if Chrome is elsewhere
node screenshots.mjs choose               # just one shot: choose (step 1, live list), picker or locate
```

The step 1 screenshot shows the live quake list, so it changes each time it is retaken. The
science figures are listed in [Architecture](architecture.md#figures-in-the-docs).
