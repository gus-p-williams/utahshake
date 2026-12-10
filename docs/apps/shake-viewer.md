# School Shake Viewer

A day of one seismometer on one page, with your own notes on it: bells, buses, a game, a drop
experiment, a quake. It is a prototype being tested, to try now and to choose what the
school version should do.

[Open the School Shake Viewer](../app/shake-viewer/index.html){ .md-button .md-button--primary }

!!! warning "A prototype: not ready for classrooms yet"
    Built for Gus, Dale and Cleat to try and to choose what the school version should do. It
    has no activity card yet, and it reads University of Utah stations until the school Shakes
    send data.

!!! abstract "At a glance"
    - **You will:** open a day of a seismometer, read it as a 24-hour helicorder, zoom into
      anything that stands out, look at its spectrogram, compare the noise hour by hour, write
      notes on the record and download a window as a spreadsheet file (CSV).
    - **Time:** about 10 minutes to try everything.
    - **Works on:** any browser, including Chromebooks and phones. No install, no accounts.
      The example comes with the site; another day of a Utah station is a 6–10 MB download.
    - **The science:** [Beyond one seismogram](../theory/plots.md) (the helicorder and the
      seismic carpet) · [Reading a seismogram](../theory/seismograms.md) ·
      [Frequencies, fading and sound](../theory/frequencies.md) (the spectrogram)
    - **For teachers:** none yet: a prototype being tested. Activity cards come once Dale
      and Cleat choose the school Shake activities.
    - **Data:** [Our stations and data](../theory/stations.md). A file you open stays on your
      device.
    - **For developers:** [School Shake Viewer notes](../developers/shake-viewer.md)

## What it is for

Raspberry Shake's own viewers already show a sharing Shake live, with a 24-hour plot and a
spectrogram. This viewer is meant for what they can't do: the class's own **notes on the
record** (bells, buses, games, drops), the **numbers** to download, and later a comparison
with professional stations and an experiment mode for drop tests. It reads files first, so it
works today with a day file a teacher downloads from the school's Shake, and later with the
files DRI's server will publish.

It never reads data from Raspberry Shake's servers: only a file from your own Shake, University
of Utah stations, or files laid out the way UHSN's own server will publish them.

## 1. Choose where the data come from

Nothing loads until you ask. The quickest start is **Try the example**: station HEB near Heber
City on Tuesday, November 17, 2026 (a regular school day in Wasatch County), from 5 am to 9 pm,
with two schools' bell times as notes. Its data come with this site, so it works even where the
school network blocks other data services.

Or choose one of three sources:

- **A day file from the Shake.** A Shake keeps one file per channel per day (UTC), named like
  `AM.R1234.00.EHZ.D.2026.329`. A teacher downloads it from the Shake's own web page, on a
  computer inside the school (the Shake's address, then Actions › Downloads › Data; not yet
  tried on a UHSN Shake). Choose the file, or drop it on the page: it is read in your browser
  and nothing is uploaded. Open two days to follow an evening across midnight UTC (a 7 pm game
  is 02:00 UTC the next day).
- **A Utah station.** A University of Utah station near each school (the stand-ins), or HEB near
  Heber City, where a town's daily rhythm shows clearly. Pick a day and press **Show the day**
  (a 6–10 MB download from EarthScope, the University of Utah's data service).
- **School Shakes (test folder).** The files UHSN's server will publish, read the way the
  apps will read them ([below](#the-test-folder)).

Times on the page are Mountain time. A day you choose runs from midnight to midnight; a file
from the Shake shows its own UTC day (5 pm to 5 pm in winter), and the **Show** menu offers
the local days too.

## 2. Read the day: the helicorder

![A helicorder of 48 lines of 30 minutes: thin lines at night, thick from 7 am to 3 pm, orange note flags at the bell times, the lunch note as a shaded span with a box reading it](img/sv-day.png){ loading=lazy }

*Figure 1. A day at station HEB near Heber City, Tuesday, November 17, 2026, with the example
notes (orange). The legend above the plot says what each mark is; the pointer is on the lunch
span, and the box reads its note.*

Each line is 30 minutes, read like a book: left to right, then the next line down (see
[A day at a glance](../theory/plots.md#a-day-at-a-glance-the-helicorder)). Quiet nights are
thin lines; the school day is thick. Bursts that spill over their neighbors are quakes, blasts
or something big nearby.

- **Click a line to zoom in** (tap on a phone): the label on the plot says so until you do.
  With the keyboard, Tab to the plot, move with the arrow keys and press Enter.
- **Filter:** 1–10 Hz shows quakes best; 5–20 Hz shows people and traffic.
- **Minutes per line:** 15, 30 or 60. It only lays out the 24 hours (more, shorter lines or
  fewer, longer ones); it doesn't change what Zoom in shows. **Size − +** draws the wiggles
  smaller or bigger.
- **The legend** above the plot lists only the marks drawn on it:
    - a **flag** is a note at one time, and a **shaded span** with a flag at its start is a note
      with a start and an end, both in the color of the note's kind (orange: school day and
      bells);
    - a quake also gets a small **P** and **S** where its waves should arrive;
    - the **yellow box** is what Zoom in shows;
    - gray shading is the part of the day **not published yet**.
- **Point at a flag or span** (or tap it) to read its note in a small box. Clicking it also
  zooms in there and selects the note in the list (section 4).
- Lines with no data are left blank and labeled ("no data from … to …"; for the example's early
  morning, see [the test folder](#the-test-folder)).

## 3. Zoom in: the trace and its spectrogram

![The zoom panel: two minutes at 12:15 pm with a burst at 12:16:27, its spectrogram with the 1 and 10 Hz edges marked](img/sv-zoom.png){ loading=lazy }

*Figure 2. Two minutes at HEB, 12:15 to 12:17 pm. The burst at 12:16:27 is not in the USGS quake
catalog: something near the station. Its spectrogram shows mostly low notes, 2–5 Hz. The dashed
lines at 1 and 10 Hz mark the band the trace above uses.*

- **Zoom length:** 1 minute to 1 hour, how much of the day Zoom in opens. It is the yellow box
  on the helicorder, and the box changes size with it. A note with a start and an end opens at
  its own length, and the menu says so (for example "41 min (note length)"). **◀ Earlier** and
  **Later ▶** step along the day.
- **Drag** the trace to slide it, and zoom further with the mouse wheel or **＋ −**: the yellow
  box follows, so it always shows what is on screen here.
- **The spectrogram** (as in [Quake Explorer](quake-explorer.md#b)): time across, pitch up, color
  for strength. It always shows **every frequency** from just below 1 Hz up, even when the trace
  above it is filtered: its lowest row is 0.8 Hz for zooms up to 10 minutes, 0.6 Hz up to 30
  minutes and 0.5 Hz beyond. (Lower notes, such as the ocean hum near 0.2 Hz, are left off:
  each column of the spectrogram uses only a few seconds of record, too short for such slow
  notes.)
  The band the trace uses is marked by two dashed lines, and the label on the plot says which
  ("Trace above: 1–10 Hz"; with **Raw**, no lines and "unfiltered").
- **Frequency axis: linear | log**, under the spectrogram. Linear (the default) spaces the notes
  evenly in Hz; log gives the low notes more room (1–10 Hz then takes about half the plot). The
  band, its edges and dragging work the same on both.
- **Choose the band either way:** pick one in the **Filter** menu and its edges appear on the
  spectrogram; or **drag up or down on the spectrogram** and the menu shows your band ("2–8 Hz
  (from the spectrogram)"). Drag an edge to move it; a double-click goes back to raw.
- **Note this window** turns what is on screen into a note.
- **Download CSV** saves what is on screen as a spreadsheet file: UTC time, seconds, the raw
  counts and the filtered counts, with notes at the bottom (channel, filter, credit). Up to an
  hour (360,000 rows).

## 4. Notes

![The notes list: five bell-time notes, each a line with its time, kind and words, and Zoom in, Edit and Delete; the lunch note is selected](img/sv-notes.png){ loading=lazy }

*Figure 3. The example's notes, with the lunch note selected: its span is outlined on the
helicorder and the hourly noise.*

A note says what happened at a time: bells, buses, a game, a class experiment, a quake. Each
note is a mark on the helicorder and on the hourly noise. HEB comes with example notes (the
list says so): the published bell times of Wasatch High School and Rocky Mountain Middle School
in Heber City for that Tuesday. Does the town get busier when school starts?

- Each note is one line: when (Mountain time), its kind and its words. **Click a note** to light
  up its mark on the plots; **click a mark** on a plot to find its note here.
- **Zoom in** opens the note in the zoom panel (a span at its own length). **Edit** opens its time, an optional end
  time (for a span), kind and words; **Done** closes them. **Delete** removes it.
- **Add a note on the helicorder:** the label on the plot then says "Click the line where your
  note goes", and the box by the pointer gives the time. Click, then type what happened.
- **Mark quakes (USGS)** adds the day's quakes from the U.S. Geological Survey catalog as notes:
  in the Utah region from magnitude 2, anywhere from magnitude 6. **P** and **S** mark when their
  waves should reach the station (straight lines at Quake Locator's speeds within 150 km, the
  iasp91 Earth model farther away).
- Notes stay in this browser, one set per station, unless you download them. **Download notes**
  saves them as a small file (JSON); **Open a notes file** adds them on any computer, which is
  how a class shares them. A note that is already in the list isn't added twice, and marking
  the quakes again updates them rather than adding them again. Nothing is uploaded.
- **No student names.** Write what happened, not who did it.

## 5. Noise in each hour

![Hourly noise at HEB: low at night, rising from 6 am, highest around 9 am, with the bell-time flags and the lunch span](img/sv-noise.png){ loading=lazy }

*Figure 4. The typical shaking in each hour at HEB, 5–20 Hz (the median of the one-minute RMS
values, in counts), with the example's notes: flags at the bell times, the lunch span shaded.*

Each bar is one hour; the [seismic carpet](../theory/plots.md#months-at-a-glance-the-seismic-carpet)
stacks many days of these. **Click a bar** to open that hour in the zoom panel. Choose the band
at the top right. Notes show here as on the helicorder (with their own legend); point at one to
read it. With the keyboard, Tab to the chart: the arrow keys choose an hour and read its notes,
and Enter opens it.

## The test folder { #the-test-folder }

![The same day from the test folder: blank and labeled before 5 am, shaded after 9 pm](img/sv-school.png){ loading=lazy }

*Figure 5. HEB from the test folder. Its files start at 5 am, so the lines before are blank and
labeled "not in the test folder"; they are published up to 9:00 pm, so the rest of the day is
shaded "not published yet".*

UHSN plans to collect each school Shake's data at DRI and publish it as files on the web, laid
out in a fixed way so that every app can read them. **School Shakes (test folder)**, and
**Try the example**, read a small folder that comes with this site, laid out exactly that way
and made from University of Utah data: part of HEB's November 17, as if a school's Shake had
been connected at 5 am and the last publish run were at 9 pm. The badge says how recent the
data are ("data up to 9:00 PM"), and later times are shaded. The page reads only the few
kilobytes it needs from each file.

When DRI runs a test server, add `?uhsn=` and its address to this page's address to read it
instead. If that server has not updated its files for more than an hour, the line under the
station says "Data paused".

## What to try and send

**Try:** the example, a day at your own school's stand-in, and (if you can) a day file downloaded
from a Shake. Zoom into something, choose a band in the Filter menu and on the spectrogram,
add a note, mark the quakes, download a CSV and the notes.

**Send to Gus:** what was useful, what was confusing, and what a class would need. The site
collects nothing.

**Not in this prototype yet:** an experiment mode for drop tests, comparing a school Shake with a
professional station, a clock check, several days at once, and live data.
