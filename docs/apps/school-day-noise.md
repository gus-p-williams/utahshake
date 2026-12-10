# Find the school day in the noise

*A practice week near Heber City.* A Python notebook that downloads a week of ground shaking,
turns it into real units with ObsPy, the toolkit seismologists use, and finds when the working
day starts and ends from the ground alone. It needs Google Colab, Binder or Python on a
computer. It is a prototype, being tested.

[Open in Colab](https://colab.research.google.com/github/gus-p-williams/utahshake/blob/notebooks-v1/docs/notebooks/school-day-noise.ipynb){ .md-button .md-button--primary } [Open in Binder](https://mybinder.org/v2/gh/gus-p-williams/utahshake/notebooks-v1?urlpath=lab/tree/docs/notebooks/school-day-noise.ipynb){ .md-button } [Download the notebook](../notebooks/school-day-noise.ipynb){ .md-button download="school-day-noise.ipynb" }

Binder needs no account but may take a few minutes to start. This notebook does not run in the
browser-only version that [Aftershock Lab](aftershock-lab.md) uses: ObsPy can't load there.

!!! warning "A prototype, not ready for classrooms yet"
    Built for Gus, Dale and Cleat to try before a class does. It has no activity card yet; the
    [teacher notes](#for-teachers) below stand in for one.

!!! abstract "At a glance"
    - **You will:** download a week of a Utah seismometer, remove the instrument's response to
      get the ground's speed in nanometers per second, measure every hour, and write a rule
      that finds the working day.
    - **Time:** one or two class periods of about 50 minutes. Running the whole notebook takes
      about 3 minutes.
    - **Works on:** any browser, in Google Colab (a Google account, if the district allows it)
      or Binder (no account). Or Python with ObsPy on a computer. No accounts on our side.
    - **The science:** [Beyond one seismogram](../theory/plots.md) (the seismic carpet and
      spectra) · [Reading a seismogram](../theory/seismograms.md) (noise, and what people
      shake)
    - **For teachers:** none yet: a prototype being tested. Its [teacher notes](#for-teachers)
      are below; proposed standards in the [crosswalk](../teachers/standards.md#school-day-noise).
    - **Data:** station HEB of the University of Utah, through EarthScope. See
      [Our stations and data](../theory/stations.md).
    - **For developers:** [Notebooks](../developers/notebooks.md)

## Why near Heber City?

Station HEB sits about 7 km east of Heber City, close enough to hear the town. The five
stand-in stations for UHSN schools sit high on mountainsides, far from people, and show no daily
rhythm (students test one in Try this 3). When the schools' own Shakes send data, the same
notebook can read them, inside the building: then it is truly the school day.

## What students do

The notebook explains each step in plain words before its code, and each "Try this" box has a
hidden "Check your answer". Below are the steps with the notebook's own plots and the numbers
it gives for the week of Monday, November 16, 2026.

### 1. Meet the station, and why we "remove the response"

A seismometer records **counts**, numbers from its electronics, and how many counts a shake makes
depends on its frequency. The **response** is the station's conversion table. HEB is a Geotech
S-13 at 1,925 m. It records 2–8 Hz well, but at 10 Hz only about half as strongly (0.54) and at
15 Hz less than a tenth (0.07).

<figure markdown="span">
  [![How strongly HEB records each frequency, on log scales, as a fraction of its value at 5 Hz: the curve rises from 0.01 at 0.1 Hz to about 1 between 1 and 10 Hz, then falls steeply, to about a millionth at 50 Hz. The band from 2 to 8 Hz is shaded green.](img/sdn-response.png){ loading=lazy }](img/sdn-response.png)
  <figcaption>Figure 1. HEB's response. Above about 10 Hz, dividing by it would multiply the
  station's own electronic hiss, so the notebook measures only in the green band.</figcaption>
</figure>

**Always look at the response before choosing a band.** The band's top, 8 Hz, stays below the
drop; its bottom, 2 Hz, leaves out the ocean's slow shaking (microseisms, from distant ocean
waves). Wind is harder: it shakes the ground at 1 to 10 Hz too, so the evidence for people is
the pattern, weekdays against weekends.

### 2. One hour, step by step

Ten minutes of each hour: remove the response, keep 2–8 Hz, measure the typical size of the
shaking in each minute (the RMS) and take the middle value. Monday at 2 am the ground moved at
**4.1 nm/s**; at 1 pm, **63.0 nm/s**. A nanometer is a millionth of a millimeter.

<figure markdown="span">
  [![Four traces, ten minutes each. Top row, Monday 2 am; bottom row, Monday 1 pm. Left column, the raw record in counts: a thin band within plus or minus 10 counts at night, and a thick band reaching plus or minus 80 counts in the day. Right column, ground speed from 2 to 8 Hz in nanometers per second: almost flat at night, and bursts up to 400 nanometers per second in the day.](img/sdn-one-hour.png){ loading=lazy }](img/sdn-one-hour.png)
  <figcaption>Figure 2. The same two hours as counts (left) and as ground speed (right).</figcaption>
</figure>

### 3. A whole week, one hour at a time

The notebook downloads one 10-minute window for every hour of the week, 168 in all, one day at a
time. The **quiet level**, the middle value of the hours from 1 to 4 am, is **4.5 nm/s**.

<figure markdown="span">
  [![Two pictures of the same week. Left, ground speed every hour from Monday to Sunday, on a log scale from about 4 to 60 nanometers per second, with nights shaded gray: tall humps every weekday, the tallest on Monday, and much lower ones on Saturday and Sunday. Right, a grid with one row per day and one column per hour, colored by how many times the quiet level each hour was: bright from about 7 am to 5 pm Monday to Thursday, dimmer on Friday, and dark on the weekend.](img/sdn-week.png){ loading=lazy }](img/sdn-week.png)
  <figcaption>Figure 3. The week as a line (left) and as a small seismic carpet (right).</figcaption>
</figure>

### 4. When does the day start and end?

A rule a computer can follow: **the day starts at the first hour that is at least 3 times the
quiet level, and ends after the last one.** Every hour from 10 pm to 6 am stayed below 2.5 times
the quiet level, so 3 times is clear of the night's ups and downs.

| Day | The day by the rule |
| --- | --- |
| Monday | 7:00 to 18:00 |
| Tuesday | 7:00 to 17:00 |
| Wednesday | 7:00 to 18:00 |
| Thursday | 7:00 to 17:00 |
| Friday | 8:00 to 17:00 |
| Saturday | 12:00 to 13:00 |
| Sunday | never above 3 times |

Each hour is measured from 20 to 30 minutes past, so "7:00 to 18:00" means the 7:20 sample was
the first busy one and the 17:20 sample the last. The real start and end are known only to
about an hour.

<figure markdown="span">
  [![Times the quiet level for each hour of the day. The Monday to Friday median, in blue, is near 1 overnight, jumps to about 6 at 7 am, peaks near 9 in the early afternoon and falls below 3 by 5 pm. The Saturday and Sunday median, in orange, stays between 1 and 3 all day. A red dashed line marks the rule, 3 times quiet.](img/sdn-rule.png){ loading=lazy }](img/sdn-rule.png)
  <figcaption>Figure 4. An average weekday against an average weekend day.</figcaption>
</figure>

**Try this 1, read the week.** Students read the start and end, compare a weekday afternoon with
Sunday's, and change the 3 to 2 and to 5. With 2, even Sunday gets a working day, 12:00 to
18:00; with 5, Tuesday's day runs only 7:00 to 14:00. Choosing the number is part of the model.

### 5. Which frequencies do people make?

A spectrum shows how strong the shaking is at each frequency. Above about 1.5 Hz the day hour is
**18 to 28 dB** stronger than the night hour (20 dB is about 10 times the shaking). Below 1 Hz
the two almost meet: that slow shaking comes from distant ocean waves, not from the town. Wind
can reach 2–8 Hz too, so if a day looks odd, check the weather for that day.

<figure markdown="span">
  [![Acceleration power in decibels against frequency from 0.6 to 12 Hz. The Monday 1 pm curve, orange, sits about 20 decibels above the Monday 2 am curve, blue, from about 1.5 Hz up; below 1 Hz they almost touch. Both lie between Peterson's low-noise model, a dashed line near minus 167 decibels, and his high-noise model, a dotted line from minus 120 to minus 92 decibels. The band from 2 to 8 Hz is shaded green.](img/sdn-spectra.png){ loading=lazy }](img/sdn-spectra.png)
  <figcaption>Figure 5. Spectra of the night and day hours against Peterson's reference curves
  for the quietest and the noisiest sites on Earth.</figcaption>
</figure>

**Try this 2.** At night HEB sits 13 to 20 dB above the low-noise model between about 0.7 and
5 Hz: a quiet site, even 7 km from a town, though at night it is not far above the station's own
electronic noise.

### 6. What students hand in

A short answer sheet in the notebook's Part 8, on paper or in their own document: the quiet
level and Monday 1 pm level, the weekday's start and end, why the response must be removed, one
Try this 3 result, and a design question for their school's own Shake.

## What you can change

These need the internet (each run downloads a new week, about 2 minutes); the saved copy covers
only the first week at HEB.

| Setting | What it does | Try |
| --- | --- | --- |
| `WEEK_START` | Which week (a Monday) | `"2026-11-23"`, Thanksgiving week |
| `STA, CHA` | Which station and channel | `"TMU", "HHZ"`, the stand-in for Wasatch Academy |
| `BAND` | Which frequencies to measure | `(1.0, 4.0)` or `(4.0, 10.0)` |
| `THRESHOLD` | The rule's "times the quiet level" | 2 or 5 |

## The choices behind the numbers { #choices }

Each choice is stated in the notebook, with its reason:

- **The band, 2–8 Hz:** below 8 Hz HEB's response is strong, so removing it doesn't blow up the
  station's own noise; above 2 Hz the ocean's slow shaking is left out. Wind reaches 2–8 Hz too,
  which is why weekdays against weekends, not one loud hour, is the evidence for people. A
  pre-filter fades out everything below 0.6 Hz and above 12 Hz before the response is divided out.
- **One level per hour:** from ten minutes of each hour (20 to 30 minutes past), the middle value
  of nine 1-minute RMS values, so one truck or one small quake doesn't count. The day's start
  and end are known to about an hour.
- **The quiet level:** the middle value of the 1 to 4 am hours over the whole week.
- **The 3 times rule:** above every night hour this week (all below 2.5 times), below most
  working hours. It is a choice, and Try this 1 tests it.

## Running it

- **In Google Colab** (the first button): needs a Google account. For school accounts, Colab
  is off unless the district turns it on, and students under 18 need parental consent first.
  The first cell installs ObsPy (about 20 seconds). Colab may warn that the notebook was not
  written by Google; choose **Run anyway**. **File → Save a copy in Drive** keeps changes.
- **In Binder:** no account. It can take a few minutes to start, it is sometimes down, and it
  forgets everything when the tab closes or sits idle for 10 minutes.
- **On a computer with Python:** download the notebook and install the versions in
  [requirements.txt](../notebooks/requirements.txt) (`pip install -r requirements.txt`). It
  finds its saved copy online, or beside it in a `data` folder. You can also read it on
  [GitHub](https://github.com/gus-p-williams/utahshake/blob/notebooks-v1/docs/notebooks/school-day-noise.ipynb).

If EarthScope can't be reached or a download fails, or with `USE_SAVED_COPY = True`, the notebook uses a saved copy
of the first week (the station's description, two hours and the hourly table) and says so.

## For teachers { #for-teachers }

Until the notebook has an activity card:

- **Before class:** check that Colab is on for your students, or try Binder from a student
  device. In Colab and Binder the notebook runs on Google's or Binder's computers, so they, not
  the school network, download the data from EarthScope. What the school's filter must allow is
  Colab itself (`colab.research.google.com` and Google's other addresses it uses, such as
  `colab.googleusercontent.com`), or `mybinder.org` and the servers its launches pass to (other
  addresses ending in `mybinder.org`, and `notebooks.gesis.org`).
- **Pacing:** Parts 1–5 in one period (the response, one hour, the week, the rule); the spectra,
  Try this 3 and the answer sheet in a second, or as homework.
- **Answers:** in each "Check your answer" box in the notebook, and the numbers above.
- **Privacy:** students never type their names in the notebook; it asks for none and sends
  nothing to us. Answers go on paper or in their own document.
- **Standards (proposed):** PHYS.4.1 · CS&nbsp;9/10.DA.3 · CS&nbsp;11/12.DA.1. See the
  [crosswalk](../teachers/standards.md#school-day-noise).

## What to test and send

**Test:** open it in Colab if you have a Google account (time the first cell, then **Runtime →
Run all**), or in Binder (time how long it takes to start). Do the numbers match this page? Then
try Thanksgiving week or TMU.

**Send:** an email to Gus: which route you used, how long it took to start and to run, any
warning text, and anything that was confusing or broke.

*Data: ground motion from the University of Utah Seismograph Stations (network UU,
[doi:10.7914/SN/UU](https://doi.org/10.7914/SN/UU)), through EarthScope. Noise models: Peterson
(1993). Software: ObsPy.*
