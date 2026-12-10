# Saved copies for the prototype notebooks

Each notebook downloads its data live. If the network blocks the service (or
`USE_SAVED_COPY = True`, or the environment variable `UHSN_OFFLINE=1` in CI), it reads these
files instead. They are the same requests the notebooks make, saved on 2026-12-10 by session
P7-notebooks. Data credits are in each notebook's first and last cells.

| File | Used by | What it is | Made by |
| --- | --- | --- | --- |
| `magna-2020-usgs.csv` (207 KB) | `aftershock-lab.ipynb` | USGS ComCat events within 20 km of 40.751 N, 112.078 W, 2020-03-11 to 2020-12-31: 2,533 earthquakes (1,657 md, 873 ml, 3 mw), all located by UU, status reviewed. Columns kept: time, latitude, longitude, depth, mag, magType, id, type. | `https://earthquake.usgs.gov/fdsnws/event/1/query?format=csv&starttime=2020-03-11&endtime=2020-12-31&latitude=40.751&longitude=-112.078&maxradiuskm=20&orderby=time-asc`, trimmed to those columns |
| `HEB.xml` (7 KB) | `school-day-noise.ipynb` | StationXML with the response of UU.HEB.01.EHZ (Geotech S-13, 1 Hz; one poles-and-zeros stage, sensitivity 6.6306e9 counts per meter at 5 Hz) | EarthScope FDSN station service, `level=response`, 2026-11-16 to 2026-11-23 |
| `HEB-2026-11-16-two-hours.mseed` (88 KB) | `school-day-noise.ipynb` | Two 10-minute windows of UU.HEB.01.EHZ, 100 samples per second: 2026-11-16 09:20–09:30 and 20:20–20:30 UTC (Monday 2:20 am and 1:20 pm, Utah time) | EarthScope FDSN dataselect |
| `HEB-2026-11-16-hourly.csv` (4 KB) | `school-day-noise.ipynb` | The hourly noise levels (nm/s, 2–8 Hz) for the week of Monday 2026-11-16, Utah time, as written by the notebook's own Part 3 (`hourly-levels.csv`) on a live run | the notebook itself |

Credits: earthquakes, U.S. Geological Survey ComCat; locations, magnitudes and waveforms,
University of Utah Seismograph Stations (network UU, doi:10.7914/SN/UU), waveforms and station
metadata via EarthScope. No data from Raspberry Shake servers.
