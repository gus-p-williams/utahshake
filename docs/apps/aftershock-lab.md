# Aftershock Lab

A Python notebook about the 2020 Magna earthquake: how many small quakes come for each big one,
how fast aftershocks die away, and whether students can forecast tomorrow. It runs in the
browser, with no account and nothing to install. It is a prototype, being tested.

[Open in your browser](../lab/notebooks/index.html?path=aftershock-lab.ipynb){ .md-button .md-button--primary } [Open in Colab](https://colab.research.google.com/github/gus-p-williams/utahshake/blob/notebooks-v1/docs/notebooks/aftershock-lab.ipynb){ .md-button } [Download the notebook](../notebooks/aftershock-lab.ipynb){ .md-button download="aftershock-lab.ipynb" }

The first time, Python takes up to a minute to load in the browser.

!!! warning "A prototype, not ready for classrooms yet"
    Built for Gus, Dale and Cleat to try before a class does. It has no activity card yet; the
    [teacher notes](#for-teachers) below stand in for one.

!!! abstract "At a glance"
    - **You will:** run a Python notebook from top to bottom, change a few settings, and use
      the real list of Magna aftershocks to measure two laws of earthquakes, forecast each next
      day and score your forecasts.
    - **Time:** two class periods of about 50 minutes: Parts 1–4, then Parts 5–8.
    - **Works on:** any browser, including Chromebooks: Python runs inside the browser. Also
      Google Colab, or Python on a computer. No accounts on our side.
    - **The science:** in the notebook itself. Related: [How big was it?](../theory/magnitude.md)
      (what a magnitude is).
    - **For teachers:** none yet: a prototype being tested. Its [teacher notes](#for-teachers)
      are below; proposed standards in the [crosswalk](../teachers/standards.md#aftershock-lab).
    - **Data:** 2,533 quakes from the USGS earthquake catalog, located by the University of
      Utah. See [Our stations and data](../theory/stations.md).
    - **For developers:** [Notebooks](../developers/notebooks.md)

## What students do

The notebook explains each step in plain words before its code, and each "Try this" box has a
hidden "Check your answer". Below are the steps with the notebook's own plots and the numbers
it gives with the saved copy of the catalog.

### 1. Get the list of quakes

The notebook asks the USGS for every quake within 20 km of the main quake, from a week before
it to December 31, 2020: 2,533 quakes. If the school's network blocks the USGS, it uses a copy
saved with the notebook and says so. None came in the week before: there was no warning.

<figure markdown="span">
  [![Two plots. Left, a map of epicenters: a dense cloud of dots around a red star, the main quake, with a second, smaller cluster to the northeast; the color of each dot shows how many days after the main quake it came. Right, magnitude against days after the main quake on a log scale from a thousandth of a day to 300 days: a cloud of dots between magnitude 0 and 2 with a few up to 4.6, and in the first hour the smallest dots are missing.](img/al-where-when.png){ loading=lazy }](img/al-where-when.png)
  <figcaption>Figure 1. Where and when. Each step to the right on the time axis is ten times
  longer than the one before.</figcaption>
</figure>

**Try this 1, Båth's law.** The biggest aftershock was M4.6, 53 minutes after the main quake:
1.1 smaller. Seismologists find the gap averages about 1.2, though it varies a lot from one
sequence to the next.

### 2. Which quakes did the network catch?

Right after a big quake, small quakes hide in the shaking and the network misses them. Statistics
need a list that is complete above some magnitude, the **magnitude of completeness**, *Mc*. The
notebook leaves out the first day, finds the most common magnitude (0.5) and adds 0.2: Mc = 0.7.

<figure markdown="span">
  [![A bar chart of how many quakes there were at each magnitude after the first day, on a log scale. The bars rise from magnitude minus 0.6 to a peak at 0.5, then fall, unevenly at first, to magnitude 4.2. A red dashed line marks Mc = 0.7.](img/al-completeness.png){ loading=lazy }](img/al-completeness.png)
  <figcaption>Figure 2. Below the most common magnitude the network starts to miss quakes, so
  the bars fall off to the left.</figcaption>
</figure>

### 3. Many small, few big: the b-value

Above *Mc*, the number of quakes falls by the same factor for each step up in magnitude (the
Gutenberg–Richter law). Its slope is ***b***. A short formula gives the most likely *b* from
the average magnitude: **b = 0.86 ± 0.03**, from 935 quakes.

<figure markdown="span">
  [![The number of quakes of each magnitude or more, on a log scale, against magnitude from 0.7 to 4.2: the dots fall along a straight red line labeled Gutenberg–Richter, b = 0.86, from about 900 quakes at magnitude 0.7 to 2 at magnitude 4.2.](img/al-b-value.png){ loading=lazy }](img/al-b-value.png)
  <figcaption>Figure 3. The Gutenberg–Richter law: on a log scale, a straight line.</figcaption>
</figure>

**Try this 2, does the answer depend on my choices?** For any *Mc* from 0.7 to 1.5, *b* stays
between 0.84 and 0.93. With the first day kept it drops to about 0.69, because the missed small
quakes make the line too flat. With only the *ml* magnitudes, b = 0.91 ± 0.06: mixing *md* and
*ml* hardly matters.

### 4. How fast does it calm down? Omori's law

The rate of aftershocks falls as *K* / (*t* + *c*)<sup>*p*</sup>. The notebook tries many pairs
of *p* and *c* (a grid search, like Quake Locator's search for the epicenter) and keeps the
pair that makes the real list of times most likely. From the first 90 days:
**p = 1.09**, c = 0.126 days (about 3 hours), K = 238 per day (*K* is the rate when *t* + *c* = 1
day).

<figure markdown="span">
  [![Two plots. Left, quakes per day against days after the main quake, both on log scales: the dots stay near 1,000 to 2,000 per day for the first few hours, then fall along a red curve labeled Omori, p = 1.09, c = 0.126 d, to about 2 per day at 90 days. Right, a likelihood map of c against p: a bright tilted streak around p = 1.1 and c = 0.1 day, with a cyan cross at the best pair.](img/al-omori.png){ loading=lazy }](img/al-omori.png)
  <figcaption>Figure 4. Left: Omori's law fitted to the first 90 days. Right: how well each pair
  of p and c fits; the bright streak shows that many pairs fit almost as well.</figcaption>
</figure>

**Try this 3, early or late?** From only the first 10 days, p = 1.30. Early in a sequence, when
people most want a forecast, the fit is least sure. With only the quakes of M2.0 or more, c drops
to 0.016 days and p = 1.17, close to the 1.18 a USGS study found for Magna: most of *c* came from
the small quakes the network missed in the first hours.

### 5. Forecast tomorrow, then score it

For each day from 1 to 30, the notebook fits Omori's law to the quakes before that day only,
forecasts the next day's count with a 90% range, and checks what happened. The real count fell
inside the range on **23 of 30 days**, and every miss was above it: the forecasts add up to 512
quakes, and 635 happened. The average miss was 5.5 quakes, against 25.2 for the lazy forecast
"tomorrow will be like today". Most of the lazy forecast's misses came on day 1, when it missed
by 479; without day 1 the averages are 5.7 against 9.6.

<figure markdown="span">
  [![Quakes of magnitude 0.7 or more each day, on a log scale, for days 1 to 30. A blue stepped line, the forecast, falls from about 125 on day 1 to about 5 by day 25, inside a shaded 90 percent range. Black dots show what happened: 23 of the 30 sit inside the range, and the other seven are all above it, on days 27 and 29 well above.](img/al-forecast.png){ loading=lazy }](img/al-forecast.png)
  <figcaption>Figure 5. Next-day forecasts, each made with only the data before that day.</figcaption>
</figure>

**Try this 4, how good is the forecaster?** A correct 90% range would hold about 28 of the 30
days. The forecasts were too low for two reasons. The range assumes each quake happens
independently of the others, but aftershocks have their own aftershocks: on days 27 and 29 an
M4.2 set off a burst. And the fits made in the first days fall off too fast: on day 1, *p* comes
out 1.76, near the top of the grid. Starting the fits 6 hours after the main quake
(`FIT_START = 0.25`) gives 24 of 30 days.

### 6. "Will there be a big one?"

The same model gives the chance of an M4 or bigger in the next week: 34% on day 1, 12% on day 7,
and 5% on days 21 and 28. An M4.2 still came in each of those last two weeks. If the model were
right, that would happen only about once in 400 tries: more likely its chances were too low, as
its daily forecasts were.

### 7. What students hand in

A short answer sheet in the notebook's Part 8, on paper or in their own document: *Mc*, *b*,
*p*, the forecast's score, and three short answers, one of them for a town council asking on day
7 whether to expect another damaging quake.

## What you can change

The "Try this" boxes and the notebook's last section suggest these settings:

| Setting | What it does | Try |
| --- | --- | --- |
| `RADIUS_KM` | How far from the main quake to count quakes | 10 or 30 km |
| `SKIP_DAYS` | How much of the start to leave out when finding *Mc* and *b* | 0.5 or 3 days |
| `FIT_END` | How many days Omori's law is fitted to | 10, then 280 |
| `FIT_MC` | The smallest magnitude in the Omori fit | 2.0 |
| `FIT_START` | Where the forecasts' fits start | 0.25 days (6 hours) |
| `FORECAST_DAYS` | Which days to forecast and score | `range(30, 91)`, a quieter stretch |
| The main quake's time, size and place | Another Utah sequence (needs the live USGS list) | |

## The choices behind the numbers { #choices }

Each choice is stated in the notebook, with its reason:

- **Magnitude of completeness:** the most common magnitude after the first day, plus 0.2 (the
  maximum-curvature method; adding 0.2 corrects its known tendency to come out low, and Try
  this 2 checks that *b* doesn't depend on it). One *Mc*
  for everything after day 1; in the Omori fit, *c* takes up the quakes still missed in the
  first hours.
- **One magnitude scale:** the list mixes *md* (from how long the shaking lasts), *ml* and three
  *mw*. The notebook treats them as one scale, as the catalog does: the University of Utah
  calibrates its *md* to agree with *ml* on average. Small quakes are mostly *md* and bigger ones
  *ml*; *b* from the *ml* quakes alone agrees within its uncertainty. The *md* of the quakes in
  the first two minutes are probably too big (measured inside the main quake's shaking).
- **The b-value:** the maximum-likelihood formula from the average magnitude, with half a
  rounding step (0.05) taken off *Mc* because the notebook rounds the magnitudes to 0.1 (the
  catalog gives most of them to two decimals); uncertainty *b*/√N.
- **Omori's law:** fitted by maximum likelihood to the quakes' times themselves, by a grid
  search over *p* (0.5 to 1.8) and *c* (0.0001 to 3 days), not to the binned rates in the plot.
- **The forecasts:** each fitted to the quakes from the main quake up to that day
  (`FIT_START = 0`), with a 90% range from the Poisson distribution, which assumes independent
  quakes. The range is too narrow for a clustered sequence, and the first days' fits fall off
  too fast, so the misses are all above it; Try this 4 makes that the lesson. The USGS's own
  forecast ranges are wider.

## Running it

- **In your browser** (the first button): JupyterLite runs Python inside the browser. Nothing
  to install, no account, and nothing is sent to us. The first visit downloads about 30 MB, most
  of it Python itself; the next visit is quicker. A student's changes stay in that browser only,
  and a managed Chromebook may clear them, so answers go on paper. A changed copy also stays in
  place when we update the notebook on the site. It needs a current Chrome,
  Edge, Firefox (not a private window) or Safari 16.4 or later.
- **In Google Colab:** needs a Google account. For school accounts, Colab is off unless the
  district turns it on, and students under 18 need parental consent first. Colab may warn that
  the notebook was not written by Google; choose **Run anyway**.
- **On a computer with Python:** download the notebook and run it with numpy and matplotlib.
  It finds its saved copy of the catalog online, or beside it in a `data` folder. You can also
  read it on [GitHub](https://github.com/gus-p-williams/utahshake/blob/notebooks-v1/docs/notebooks/aftershock-lab.ipynb).

## For teachers { #for-teachers }

Until the notebook has an activity card:

- **Before class:** open it from a student device on the school network. If Python doesn't
  load, the network blocks the sites it comes from: ask IT to allow the addresses in
  [Before class](../teachers/index.md#before-class). If only the USGS is blocked, the notebook
  uses its saved copy by itself.
- **Pacing:** Parts 1–4 in the first period (getting the list, the network's limits, the
  b-value), Parts 5–8 in the second (Omori's law, forecasting, the chance of a big one, the
  answer sheet).
- **Answers:** in each "Check your answer" box in the notebook, and the numbers above.
- **Privacy:** students never type their names in the notebook; it asks for none and sends
  nothing to us. Answers go on paper or in their own document.
- **Standards (proposed):** ESS.4.1 · CS&nbsp;9/10.DA.3 · CS&nbsp;11/12.DA.1. See the
  [crosswalk](../teachers/standards.md#aftershock-lab).

## What to test and send

**Test:** open it in your browser on a Chromebook or laptop, on a school network if you can.
JupyterLite keeps your changed copy in the browser, and it hides any newer version we put on the
site, so start each test with a fresh copy: clear this site's data first (in Chrome, the icon to
the left of the address, then **Site settings**, then **Delete data**; this also clears picks
saved by the other apps here). How long until the first cell runs? Run every cell (**Run → Run All Cells**). Do all the plots
appear? Then try one Try this box. If you have a Google account, try **Open in Colab** too.

**Send:** an email to Gus: the device and network, how long Python took to load, anything that
was confusing or broke, and how long the notebook would take a class.

*Data: earthquake list from the U.S. Geological Survey's catalog (ComCat); locations and
magnitudes from the University of Utah Seismograph Stations (network UU,
[doi:10.7914/SN/UU](https://doi.org/10.7914/SN/UU)).*
