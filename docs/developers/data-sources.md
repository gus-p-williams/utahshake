# Data sources and licensing

The technical details of where the apps get their data and the rules that come with it.
Students and teachers: [Our stations and data](../theory/stations.md) explains the same in
plain language.

## What the apps use today

| Data | Service | Used for |
| --- | --- | --- |
| Earthquake list and details | USGS ComCat, [FDSN event service](https://earthquake.usgs.gov/fdsnws/event/1/) (GeoJSON) | Quake list, official locations |
| Analyst picks | ComCat `phase-data` product (QuakeML), from University of Utah Seismograph Stations | Choosing clear stations; answer key after "reveal" |
| Magnitudes and Wood-Anderson amplitudes | The same `phase-data` file ([below](#magnitudes)) | The Check in Quake Explorer E |
| Station list | EarthScope [FDSN station service](https://service.earthscope.org/fdsnws/station/1/) (text) | Stations near each quake |
| Waveforms | EarthScope [FDSN dataselect](https://service.earthscope.org/fdsnws/dataselect/1/) (miniSEED, POST) | Seismograms |
| Map tiles | [OpenStreetMap](https://www.openstreetmap.org/copyright) | Base map |
| Wind speed (figures only, not the apps) | [Iowa Environmental Mesonet](https://mesonet.agron.iastate.edu/) (ASOS, Milford airport MLF) | The wind figure on Reading a seismogram (`tools/figures/seismogram-figures.mjs`) |
| Travel times (distant quakes) | Bundled table `docs/app/data/traveltimes-iasp91.json` (iasp91, Kennett and Engdahl 1991, made with ObsPy TauP); no web service | Quake Explorer D |

All of these allow requests from any web page (CORS `Access-Control-Allow-Origin: *`,
checked 2026-11-23), so the apps need no server of our own.

The stations are the **University of Utah Regional Seismic Network, network code UU**. Only
velocity sensors (`HH?`, `EH?`, `BH?`) are used; strong-motion accelerometers (`EN?`) are
skipped because they are too noisy for small quakes.

## Magnitudes (Quake Explorer E) { #magnitudes }

UUSS's magnitudes come from the same `phase-data` QuakeML as the analyst picks: the network
magnitudes (ML, method `RichterMl2`; Md; sometimes Mw), every channel's Wood-Anderson
amplitude (`AML`: the full peak-to-peak swing, in meters; half of it, in millimeters, is the
number in Richter's formula) with its station magnitude and weight (0: no station correction,
not averaged), and the coda durations (`END`).

- **One file per quake.** `EarthScopeUSGSSource` fetches a quake's phase-data file once
  (`_phaseDataXml`, kept per quake while the page is open; a failed fetch is not kept, so the
  next call tries again) and reads both `getAnalystPicks` and `getMagnitudes` from it. Where
  ComCat lists several phase-data products, it takes UUSS's (source `uu`), otherwise the first
  (for the picks). `getMagnitudes` reads magnitudes only from UUSS's own product: with another
  network's it returns `null`, so E's Check falls back instead of calling that network's ML
  the University of Utah's.
- **`getMagnitudes(eventId)` is optional** on a DataSource. It returns what
  `uussMagnitudes(xml)` in `lib/magnitude.js` makes:
  `{ network: [{type, value, method, stationCount, preferred}], amplitudes: [{net, sta, loc,
  cha, amlMeters, swingMm, stationML, weight}], durations: [{net, sta, loc, cha, endSec,
  stationMd, weight}] }`, or `null` when ComCat has no phase-data file. Offline, `SampleSource`
  reads the same shape from the sample's `uuss-magnitudes.json`, written by
  `tools/quake-explorer/sample-amplitudes.mjs` with the same function.
- **Without it**, E's Check compares with the event's own magnitude, named by its type
  ([Quake Explorer notes](quake-explorer.md#e)). That happens when a source returns `null` or
  lacks the method: `UHSNSource` does not pass `getMagnitudes` on to its fallback source yet.

## Credits shown in the apps

Every page that shows data cites its source in a credits footer. The texts are `ATTRIBUTION`
in `js/config.js`; `showCredits(el, keys)` in `js/ui/page.js` writes the entries a page names
(Quake Locator: waveforms, events and map; Quake Explorer adds magnitudes and travel times)
and adds an "About the data ↗" link to
[Our stations and data](../theory/stations.md). The map also shows the OpenStreetMap credit
in its corner (`ui/map-view.js`).

- Waveforms: University of Utah Seismograph Stations, network UU
  ([doi:10.7914/SN/UU](https://doi.org/10.7914/SN/UU)), via EarthScope Data Services.
- Earthquake locations and analyst picks: U.S. Geological Survey ComCat / University of Utah
  Seismograph Stations.
- Magnitudes and Wood-Anderson amplitudes: University of Utah Seismograph Stations, via USGS
  ComCat (Quake Explorer).
- Map data © OpenStreetMap contributors.
- Travel times for distant quakes: the iasp91 Earth model (Kennett and Engdahl, 1991), via
  ObsPy TauP (Quake Explorer).

## Licenses and rules

- **UU network data** are openly available through EarthScope; cite the network DOI.
- **USGS ComCat** data are U.S. Government public domain; credit the USGS.
- **OpenStreetMap** data are ODbL; the attribution is shown on the map. Light classroom use fits
  the [tile usage policy](https://operations.osmfoundation.org/policies/tiles/). If use grows a
  lot, switch to a tile provider with an agreement.
- **Raspberry Shake network data are not used.** The Raspberry Shake license does not allow
  back-end or app integration of its network data, or a "network"-style page of other Shakes.
  UHSN's own school Shakes, read directly from the devices by DRI, are UHSN's data. For the
  wider Raspberry Shake network, link out to StationView and DataView.
- **Student data:** none is collected. Before adding anything that stores student work on a
  server, read the R277-487 notes under "Fit with Utah state requirements" in the
  [planning evaluation](https://github.com/gus-p-williams/utahshake/blob/main/planning/evaluation.md#fit-with-utah-state-requirements)
  (on GitHub; the planning files are not part of this site).

## Offline samples

`docs/app/data/samples/<event id>/` holds one quake's data for schools whose networks block
the services above:

```
event.json      the quake (same shape as the live source returns)
stations.json   stations shown for it
picks.json      UUSS analyst picks
waveforms.mseed 90 s of miniSEED per channel
ABOUT.txt       provenance and credits
```

Make a new one with `node tools/samples/fetch-sample.mjs <ComCat id>`. The script also checks
that the analysts' S − P times locate the quake within a few km. Add the ID to `PRESET_EVENTS`
in `config.js` if it should appear as a classic quake, with a `note` on what it is good for;
`node tools/quake-explorer/clear-s-check.mjs --live <id>` counts how many of its stations show
a clear S (for the "clear S at N of M stations" notes). `npm test` runs real-data checks on
every sample.

**Quake Explorer's samples** live beside them in `docs/app/data/samples/qe-*/` and are listed
under `"explorer"` in `samples/index.json` (Quake Locator reads only the `"samples"` list). They
have more stations and longer windows (a record section out to 300 or 400 km; half an hour for
a distant quake), full channel metadata (direction, sensitivity, units, clipping), and extra
files: `computer-picks.json` (AIC picks, labeled as computer picks, where the analysts made
none), `sample.json` (`"kind": "explorer"` and the commands that made it) and, for the Utah
quakes, `uuss-magnitudes.json` (UUSS's magnitudes and amplitudes, [above](#magnitudes)). Make
one with `node tools/quake-explorer/make-sample.mjs`; see
[Quake Explorer notes](quake-explorer.md#rebuilding-the-samples-and-the-answer-key).
`tests/explorer-sample.test.js` checks them. The Junction sample also has both horizontal
sensors wherever a station has them, for investigation E (`add-horizontals.mjs` appends them
to `waveforms.mseed`).

E's **Kanosh pair**, `qe-kanosh-pair/`, sits beside them under `"pairs"` in
`samples/index.json`: two quakes at one station (`pair.json`, `waveforms.mseed`, `ABOUT.txt`;
made by `tools/quake-explorer/make-pair.mjs`). It is not a quake students choose, and E reads
it directly, not through a DataSource.

## The school Shakes: UHSNSource (first version) { #uhsn }

`js/data/uhsn.js` is the first **UHSNSource**: it reads files laid out as the UHSN data
specification describes (version 1.1, `planning/spec-uhsn-data.md` on GitHub; the planning files
are not on this site): `stations.json`, `index.json`, one availability file per station and
year, and one miniSEED file per channel and UTC day with a JSON "sidecar" beside it. It is the
reference client for DRI's future server, and the
[School Shake Viewer](shake-viewer.md) (a prototype) uses it today on a test folder.

- **Routing.** Requests for stations listed in `stations.json` go to the files; everything else
  (University of Utah stations, USGS quakes and picks) goes to the fallback source, by default
  `EarthScopeUSGSSource`.
- **Few bytes.** For a window, it reads the index (what is published, up to `publicUntil`), each
  day's sidecar, and then only the part of the day file it needs, with an HTTP `Range` request
  steered by the sidecar's seek table (about 50 KB for a few minutes). A server that ignores
  `Range` and sends the whole file still works.
- **Days and midnight.** A record that starts before midnight UTC lives in the earlier day's
  file, so the reader also checks the previous day. A window across midnight joins two files.
- **Not yet published.** Nothing after `publicUntil` is returned; each trace carries
  `publicUntilMs` so a page can say "data up to 9:00 PM" and shade the rest.
- **No data versus blocked.** A 404 means "not published"; a network error means the server
  could not be reached (the spec asks for CORS headers on every response so the two differ).
- **Data paused.** `publishState()` reports a server whose `index.json` was generated more
  than an hour ago: its publish step (every 10 minutes) has stalled, and a page says "data
  paused" (spec 7.5).

The header-only miniSEED reader behind it (record times, gaps, coverage, seek tables, byte
ranges, and the status words `dayStatus`, `channelStatus`, `publishPaused`) is
`js/lib/mseed-index.js`. The test folder in `docs/app/data/uhsn-demo/v1/` is made by
`node tools/uhsn-test/make-tree.mjs --demo` from University of Utah data (see
`tools/uhsn-test/README.md`); `tests/uhsn-demo-tree.test.js` checks it against the spec, and
`tests/uhsn-source.test.js` tests the reader. `node tools/serve.mjs` answers `Range` requests
and sends CORS headers, like the server the spec describes.

**The checker for DRI's server.** `tools/uhsn-test/check-tree.mjs` tests a folder or a server
address against the spec (fields and types, the cutoff, sidecars and seek tables, status
words, and for an address CORS on every answer, ranges, content types and caching) and prints
a report of FAIL, warn and note lines. DRI runs it with Node.js 22 or later and nothing else
installed: `node tools/uhsn-test/check-tree.mjs https://<host>/uhsn/v1/`, before going live and
after any change to the publish step; exit status 0 means nothing failed. Its pure checks are
in `check-lib.mjs` (`tests/uhsn-check.test.js`); `tests/uhsn-check-tree.test.js` runs it on the
test folder, as a folder and served by `serve.mjs`, and on broken copies.

Still to do (spec section 12): mapping the schools in `config.js` to their Shakes, a "School
Shakes" choice in Quake Locator and Quake Explorer, computer picks for school Shakes, and the
checker's JSON Schema files and fixtures.

## Adding a data source

Write a class with the methods listed in `js/data/datasource.js` (UHSNSource and
EarthScopeUSGSSource are examples):

```js
export class MySource {
  name = 'My source';
  live = true;
  async getEvents({ startMs, endMs, minMag, region }) { /* → QuakeEvent[] */ }
  async getEvent(id) { /* → QuakeEvent */ }
  async getStations({ lat, lon, maxKm, atMs }) { /* → Station[] with channels */ }
  async getWaveforms(requests, startMs, endMs) { /* → Trace[] (NaN in gaps) */ }
  async getAnalystPicks(eventId) { /* → [] if none */ }
  async getMagnitudes(eventId) { /* optional: UUSS's magnitudes (see Magnitudes above), or null */ }
}
```

The shapes are documented in `js/lib/fdsn.js` (QuakeEvent, Station) and `js/lib/signal.js`
(Trace). Return it from `sourceFromUrl()` (for example for `?source=…`) and add tests for any
new parsing in `tests/`.

Raspberry Shakes record at 100 samples per second on `EHZ` (and `EHN`/`EHE` on an RS3D), which
`chooseChannels()` already accepts.
