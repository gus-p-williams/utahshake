# School Shake Viewer notes

How the [School Shake Viewer](../apps/shake-viewer.md) works inside. It is a prototype under
[In development](adding-an-app.md#in-development) (session D11-viewer-proto, 2026-11-25), built
from the "file-first viewer" in the feasibility review of a school Shake viewer
(`planning/review-shake-viewer.md` on GitHub, steps V1 and V2). Size M: no experiment mode yet.

## Files

```
docs/app/shake-viewer/index.html     the page (top bar with the Prototype badge, five cards, note colors)
docs/app/js/shake-viewer/
  app.js                             controller: the three data paths, the day, zoom, notes, legends, CSV
  helicorder-view.js                 the 24-hour helicorder (canvas): marks, shading, labels, click and keys
  noise-view.js                      hourly noise bars (canvas), with the notes' marks
  mark-tip.js                        the box that reads a note by its mark (both plots)
  zoom-filter.js                     the zoom panel's Filter menu and the spectrogram's band, in step
  config.js                          stand-in stations (channel, position), the example, filters
docs/app/js/lib/day-view.js          pure logic: local days, geometry, gaps, notes (files, merging,
                                     marks under a point, legend entries), arrivals, CSV
docs/app/js/lib/mseed-index.js       miniSEED headers: record times, gaps, coverage, seek, ranges
docs/app/js/data/uhsn.js             UHSNSource: the UHSN data layout (see Data sources)
docs/app/data/notes/heb-example.json the example notes (bell times in Heber City)
docs/app/data/uhsn-demo/v1/          the test folder in the UHSN layout (made by a script)
tools/uhsn-test/make-tree.mjs        makes a test folder from University of Utah data
tools/figures/shake-viewer-screens.mjs  the guide's screenshots (apps/img/sv-*.png)
tests/day-view.test.js, shake-viewer-marks.test.js, shake-viewer-zoom-filter.test.js,
  mseed-index.test.js, uhsn-source.test.js, uhsn-demo-tree.test.js
```

It reuses: `lib/helicorder.js` (lines, pen, gaps), `lib/carpet.js` (`stepLevels`, the noise
measure), Quake Explorer's `SpectrogramView` and `lib/spectral.js` (`stft`), `ui/trace-view.js`,
`data/mseed.js` (seisplotjs's miniSEED parser) and the new `filteredLong` in `data/filters.js`
(a day filtered at once: gaps bridged, filtered, put back; the spec's shared processing).
`TraceView` and `SpectrogramView` gained an `axisUnit` option ("s after 12:15:00 PM" instead of
"s after origin"); the default is unchanged. `SpectrogramView` also has `bandStyle: 'edges'`
(session D16-viewer-fixes): the picture is never dimmed, only the band's two edges are drawn
(dashed), and the label on the plot is `traceBandLabel` ("Trace above: 1–10 Hz · the spectrogram
shows every frequency"; raw: "unfiltered"). The default, `'dim'`, is what Quake Explorer B uses
and is unchanged; `tests/shake-viewer-zoom-filter.test.js` checks that B doesn't set it.

## Data paths

| Choice | Where from | How |
| --- | --- | --- |
| A day file from the Shake | The teacher's device | `File.arrayBuffer()` → `parseMiniseed`; several files are merged per channel; nothing leaves the browser |
| A Utah station | EarthScope | `EarthScopeUSGSSource.getWaveforms` for the local day (two UTC days, one request) |
| School Shakes | The test folder, or `?uhsn=<base>` | `UHSNSource.getWaveforms` ([Data sources](data-sources.md#uhsn)); with `?uhsn=`, the panel adds "Data paused" when the server's `index.json` is more than an hour old (`publishState`, spec 7.5). The bundled folder is a fixed snapshot, so not there |

None reads Raspberry Shake's servers (CLAUDE.md, constraint 1). Quakes come from the USGS
catalog; travel times from Quake Locator's speeds (within 150 km) or the iasp91 table.

**Which 24 hours.** A day chosen by date is a local day, midnight to midnight Mountain time
(`localDay`; 23 or 25 hours when the clocks change). A file shows its UTC day first, as the
Shake keeps it, and offers the local days its data touch. The record is cut to the window, so
sample 0 is the window's start, which is always on the hour (the hourly levels line up).

**Nothing loads until a button is pressed** (Gus, 2026-11-25). **Try the example** opens HEB on
November 17, 2026 from the test folder that comes with the site, so it downloads nothing from
EarthScope (if `?uhsn=` points at a server without HEB, it falls back to EarthScope).

**Address options.** `?source=file|uu|uhsn`, `&station=UU.HEB`, `&date=2026-11-17` fill in the
choices and wait for a click; `&uhsn=` a base address ending in `/` reads another server in the
UHSN layout. The page rewrites the address after each load, so a tester can send a link to what
they see.

## The helicorder

`HelicorderView` draws the lines once per size, theme, record and scale into an off-screen
canvas, then on each frame: note spans behind, the record, the "not published yet" shading,
the labels of long stretches with no data, the spans' top strips, the flags at each note's
start and quakes' P/S marks, the zoom box (yellow), the pointer. A note selected in the list,
or under the pointer, is drawn emphasized (span outlined, bigger flag). The pen scale is
`countsPerLine(background, gain)`: the background is the median of the day's one-minute RMS
values, so the usual shaking fills about a tenth of the line spacing, as on the science page's
helicorder; **Size − +** changes `gain` by 1.5×. "Minutes per line" (`rowSec`) only lays out
the day.

On-plot labels (D35): the helicorder's label sits in a 38 px strip above the first line, the
noise chart's likewise, the zoom trace's just above it, and the spectrogram keeps its own.
Keyboard: arrows move a cursor (one minute, Shift five; up and down a line), Enter zooms or
places a note, Escape cancels placing; a hidden status line reads the time and any note there.

**Marks explain themselves** (D16, Gus 2026-11-30). Each plot's legend (above it) is built by
`legendEntries` from what is drawn: a flag per kind with notes at one time, a span per kind with
spans, P and S, the zoom box ("What Zoom in shows") and "Not published yet"; nothing else. The
pictures in the legend and the notes list are small SVGs (`markIcon` in `app.js`) in the kind's
CSS color. Pointing at a mark (`noteHits`: a flag or P/S mark within 7 px on the line under the
pointer, then the spans covering it), tapping it, or the keyboard cursor within half a minute,
shows `mark-tip.js`'s box; clicking also calls `onSelectNote`. Clicking a mark still zooms in.
The noise chart draws flags but no P or S, so it asks `noteHits` for flags only (otherwise a
quake's P, a few seconds after its flag, would win and hide the flag); its keyboard cursor reads
the hour's notes and Enter selects the first. Its legend lists "Not published yet" only when a
whole hour is shaded (`shadeStepMs`).

**No data.** `noDataSpans` finds stretches of at least 10 minutes with no samples (before the
record, NaN runs, after it), up to `publicUntil`; `app.js` labels them "no data from … to …",
or, for the bundled test folder's start, "not in the test folder, which starts at 5:00 AM".
The noise chart labels the same stretches.

## The zoom panel

`state.zoom` is the window loaded (Zoom length, centered where the helicorder was clicked);
the trace can be zoomed and slid inside it. The yellow box on the helicorder is `zoomView()`,
the part on screen: `app.js` wraps `traceView.draw` (as `followTraceView` does) to move the box
and the panel's title after every zoom and slide. CSV and "Note this window" use the same view.
**Zoom in** on a note with a start and end opens it at its own length (plus half a minute each
side); the Zoom length menu then lists and selects that length, "41 min (note length)"
(`zoomLengthMenu`), so the menu always says how long a window is open.

Filter and band (`zoom-filter.js`): the menu holds the presets (the helicorder's bands, then
raw) and, once a band has been dragged on the spectrogram, that band ("2–8 Hz (from the
spectrogram)"). Choosing in the menu calls `spectro.setBand` with the preset's edges (none for
raw); a drag calls `onBand`, which selects the dragged band in the menu
(`afterSpectrogramBand`); a double-click or Escape clears it, which means raw.

Frequency axis (Gus, 2026-11-30): **linear | log** under the spectrogram, linear by default,
calls `spectro.setLogFreq` (the shared view's log axis, which Quake Explorer D and B's distant
quakes already use: each pixel row is drawn at its own frequency, blending the two nearest
bins, so nothing is resampled). On log, 1–10 Hz takes about half the plot (the axis starts at
the first bin above 0.4 Hz). The band is kept in Hz, so its edges, the drag and the labels follow
either axis; `freqToFrac` and `fracToFreq` are the mapping, tested in
`tests/spectrogram-axis.test.js`, which also checks that Quake Explorer keeps its own axes with
no toggle.

## Notes

A note is `{id, start, end, kind, label, source, p, s}`, times in ms (UTC). Kinds, in legend
order: school, traffic, event, experiment, quake, weather, station, other (the review's section
4.1); colors are CSS variables `--note-<kind>` in the page. The file (`notesFile`,
`parseNotesFile`):

```json
{ "version": 1, "format": "uhsn-notes", "station": "UU.HEB", "title": "…",
  "notes": [ { "start": "2026-11-17T15:00:00.000Z", "end": null, "kind": "school",
               "label": "Wasatch High School: 1st period starts (8:00)", "source": "…" } ] }
```

Notes are kept per station in `localStorage` (`uhsn.shakeViewer.notes.<NET.STA>`) and in the
file the teacher downloads. Files keep no ids, and `parseNotesFile` gives every note read a new
id even if a file has "id" fields (hand-numbered ids would collide). Times are whole
milliseconds (`makeNote` rounds them, as the file's ISO times do), so a note read back is the
same note. `mergeNotes` treats an incoming note as one already there when `noteKey` matches:
for a quake marked from the catalog, its source (the event id), so marking the quakes again,
even after a reload, updates them; for any other note, its times, kind and words. A match
replaces the note and keeps its id. Labels are cut to 120 characters
with control characters removed and are always escaped. No student data: the page says so where
notes are written. The example's bell times are sourced in each note and in
`planning/shake-viewer-sources.md`.

The list shows each note as a readable line (`noteWhenText`, `kindLabel`, the words) with
**Zoom in**, **Edit** and **Delete**; Edit opens the fields of that one note (`state.editingId`),
and edits update the line and the plots in place (the list is re-sorted on Done). Clicking a
line selects the note (`state.selectedId`); the plots emphasize it, and a click on a mark
selects its note and scrolls only the list (not the page) to it.

**A new day starts clean.** `showDay` counts days (`state.dayId`), cancels placing a note, and
clears the zoom, the dragged band and the selection. Anything that awaits a reply (the example
notes, Mark quakes, `showDay`'s own repaint) checks the count afterwards and drops a reply that
belongs to the day before, so it can't be saved under the new station.

## The test folder

`node tools/uhsn-test/make-tree.mjs --demo` writes `docs/app/data/uhsn-demo/v1/` (about 4 MB):
UU.HEB.01.EHZ from 12:00 UTC on November 17, 2026 to 04:00 UTC on November 18, published up
to 04:00 (9 pm Mountain time), so it crosses UTC midnight and ends partway through a day. Its
records are copied byte for byte from EarthScope (whose answers trim the first and last record
to the window, so the script drops those). It keeps UU codes (`net` "UU", `loc` "01") and
`model` "test: UU station", where a real tree has `AM` codes and a Raspberry Shake model; see
its `ABOUT.txt`. Without `--demo` it writes any stations and span to
`tools/uhsn-test/out/` (git-ignored); `tools/uhsn-test/README.md` has the options.

## Checks

`npm test` runs `day-view.test.js` (time zones, geometry, levels, notes files including the
example's labels against their times, arrivals, CSV), `shake-viewer-marks.test.js` (legend
entries from what is drawn, the note under a point on each plot, note times, merging, quakes
through a notes file and marked again, ids in files, no-data stretches and the test folder's
5 am start), `shake-viewer-zoom-filter.test.js` (each filter's band edges on the spectrogram,
the menu and a drag in step, the label on the plot, the Zoom length menu, and the two band
styles as drawn on a recording stub), `mseed-index.test.js` (against
seisplotjs on a real sample), `uhsn-source.test.js` (a made-up folder across midnight, with
and without `Range`), `uhsn-demo-tree.test.js` (the test folder against the spec) and
`uhsn-check-tree.test.js` (the checker for DRI's server on the test folder). After
regenerating the test folder, run `node tools/uhsn-test/check-tree.mjs docs/app/data/uhsn-demo/v1`.
Try the page with `node tools/serve.mjs` and open `/app/shake-viewer/`.
