# Quake Explorer

Measure the Earth with one quake: how fast its rocks carry waves, what notes it plays, which
way it shakes the ground, and what a quake on the far side of the world can tell you.

[Open Quake Explorer](../app/quake-explorer/index.html){ .md-button .md-button--primary }

!!! abstract "At a glance"
    - **You will:** measure the speed of P and S waves from many stations at once, find the
      notes in the shaking and listen to them, work out which way the ground moved and where
      the quake was from a single station, and read the waves of a big quake thousands of
      kilometers away. A fifth investigation, [E. How big was it?](#e), measures a quake's
      magnitude; it is a prototype, still being tested.
    - **Time:** each of the four investigations takes about 15 minutes as a class demo, or a
      full class period (45–55 minutes) in pairs. E: a 15-minute opener, or a 45–55-minute core.
    - **Works on:** any browser, including Chromebooks. No install, no accounts.
    - **The science:** [Travel times and Earth's layers](../theory/travel-times.md) · [Frequencies, fading and sound](../theory/frequencies.md) · [Which way the ground moves](../theory/ground-motion.md) · [Distance from S minus P](../theory/s-minus-p.md) · [Reading a seismogram](../theory/seismograms.md) · [Seismic waves](../theory/waves.md) · [How big was it?](../theory/magnitude.md) (E)
    - **For teachers:** [How fast is the rock?](../teachers/how-fast-is-the-rock.md) · [What notes is the ground playing?](../teachers/notes-of-a-quake.md) · [Which way did the ground move?](../teachers/which-way-did-it-move.md) · [A message from far away](../teachers/far-side-of-the-world.md) · [Standards](../teachers/standards.md#quake-explorer) · E: none yet, a prototype; [its teacher notes](#e-teachers)
    - **Data:** [Our stations and data](../theory/stations.md)
    - **For developers:** [Quake Explorer notes](../developers/quake-explorer.md)

In [Quake Locator](wave-race.md) you were *given* two numbers: P waves travel 5.8 km/s and S waves
3.3 km/s. Where do numbers like that come from? In Quake Explorer you measure them yourself,
and more: how thick the crust under Utah is, why far-away quakes sound like a low rumble,
which way the ground moved, and how long a wave takes to cross the planet. Every answer
comes from real seismograms, and you can check it against the professionals'.

!!! info "Whose stations?"
    Until the Raspberry Shakes at the UHSN schools stream their data, a University of Utah
    station near each school **stands in** for it. Their names carry the school, for example
    "TMU (Wasatch Academy)", and they are drawn in orange in the record section.
    [Our stations and data](../theory/stations.md) lists the stand-in for each school.

!!! tip "Do Quake Locator first"
    Quake Explorer builds on [Quake Locator](wave-race.md): picking P and S, and turning the time
    between them into a distance. If P and S waves are new to you, start there.

## How every investigation works

Each investigation has a panel beside it (below it on a phone) with the same four steps:

1. **Predict first.** Choose an answer *before* you look. The **Check** button stays off until
   you do. A wrong prediction is not a failure: it is what makes the "why" interesting.
2. **Explore.** Do the measurement. Your numbers appear under the instructions as you go.
3. **Why?** The science in a few sentences, with a link to the full science page.
4. **Check.** Reveal the professionals' answer and see how close you got.

Your predictions stay in the browser on your own device; nothing is sent anywhere.

## Choose a quake

Start with one of the quakes under **Start here**, or choose from the two lists:

- **Utah quakes and blasts** (magnitude 2.5 and up, last 12 months) work in investigations
  A, B, C and E. Quarry and mine blasts are marked in orange.
- **Big quakes far away** (magnitude 6.5 and up, last 2 years) work in B, C and D.

<figure markdown="span">
  ![The Quake Explorer chooser. Under Start here, six buttons: 2026 Junction quake (M3.3), the worked example, clear S at 17 of 24 stations, best for S minus P; 2020 Magna earthquake (M5.7), look for the bend at 150 km (S is hard to see); a 2026 quarry blast near Leamington and a 2025 earthquake near Leamington, each to compare with the other; a 2026 quake recorded at Wasatch Academy, which way did it come from (S is faint); and the 2025 Sand Point, Alaska earthquake (M7.3). Below, two tables: Utah quakes and blasts, with date, time, magnitude and what it was, and Big quakes far away, with date, magnitude, where and distance in degrees.](img/qe-choose.png){ loading=lazy }
  <figcaption>Figure 1. Choosing a quake (here with the offline samples). The Start here
  quakes each suit one investigation best; their notes say which.</figcaption>
</figure>

**For a clear S** (the S ruler in A, and S − P in C), start with the Junction quake: S stands
out at 17 of the 24 stations in its record section, and at 12 of the 13 stations with three
sensors that C offers. "Stands out" means the S wave is at least 3 times bigger than the
shaking just before it. On the Magna quake S is hard to see, because many of its records
are clipped (the sensor maxed out); on the quake recorded at Wasatch Academy it is faint.
When another quake is loaded, A and C offer a **Load it** link to the Junction quake.

After you load a quake, the investigation tabs appear: A to D, and E, marked **Prototype**. A tab is grayed out when the
quake doesn't suit it: a record section (A) needs a quake near Utah, and D needs one far away.

## A. How fast is the rock? { #a }

The **record section** shows one station per line, each placed at its distance from the
quake: the nearest at the top, the farthest at the bottom. Time runs across, in seconds after
the quake. Every station is a stopwatch at a known distance, so a wave that travels at a
steady speed makes its arrivals line up. The steeper the line, the faster the wave.

<figure markdown="span">
  ![The record section for the 2020 Magna earthquake after Reveal: about 30 seismograms stacked from 12 km at the top to 397 km at the bottom, time from minus 10 to 90 seconds across. Blue circles (analyst P picks) and blue squares (computer picks) line up along a blue line labeled Pg that slopes down to the right, then, beyond about 150 km, along a steeper green line labeled Pn. Red circles and squares follow a less steep red S line. School stand-in stations are drawn in orange; clipped stations are marked clipped. The panel on the right shows the four steps (with a line suggesting the Junction quake for a clear S) and the answer: P 6.07 km/s, S 3.60 km/s, and, past 149 km, a faster 7.78 km/s line giving a crust about 37 km thick.](img/qe-a-record-section.png){ loading=lazy }
  <figcaption>Figure 2. The record section for the 2020 Magna earthquake after <b>Reveal the
  professionals' picks</b>. Past about 150 km the first arrivals follow a faster line (Pn):
  waves that raced along the top of the mantle.</figcaption>
</figure>

1. Press **P ruler**. A blue ruler appears. Drag its ends onto the first small wiggles (P) at a
   near and a far station. The ruler shows its speed in km/s.
2. Press **S ruler** and lay it along the start of the big S waves.
3. Read your speeds, and P ÷ S, in the panel.
4. Press **Reveal the professionals' picks**. Circles are picks by University of Utah analysts;
   squares are picks the computer made where the analysts made none. Lines through them give
   the professionals' speeds. How close were your rulers?

| To do this | Do this |
| --- | --- |
| Move a ruler | Drag one of its ends, or the middle to move the whole ruler |
| Zoom in time | Scroll, or **＋** and **－**; **Whole record** zooms back out |
| Move along in time | Drag an empty part of the record section |
| Use a station in B and C | Click its record |
| See how much the ground really moved | **Wiggles: true ground speed** (only for quakes whose records are all on scale) |
| Make an 8 km/s wave run straight down | Tick **Reduced time (advanced)** |

**The bend.** For the Magna quake, look past about 150 km. The first arrivals leave the P line
and follow a faster one, about 7.8 km/s. Those waves went down to the top of the mantle (the
**Moho**), raced along it in faster rock and came back up. Follow the faster line back to 0 km:
it starts about 6 s after the quake, not at 0. That late start is what the trip down to the Moho
and back up costs: those two slanted legs cross slow crust, so they take longer than covering the
same ground at mantle speed would. A thicker crust costs more, so the delay tells you how thick
the crust is: about 37 km here.
[Travel times and Earth's layers](../theory/travel-times.md) explains how.

**Each trace stretched to fit, or true ground speed?** Normally every trace is stretched to the
same height, so far, weak stations are easy to see. With **true ground speed**, every trace is
drawn on one scale in meters per second, and you see how fast the waves fade with distance.
Some quakes overloaded a few sensors ("clipped"); their true size is unknown, so the true view
is turned off for them.

## B. What notes is the ground playing? { #b }

One station's record (top) sits above its **spectrogram** (bottom): time across, frequency
(pitch) up, color for how strong the shaking is. [Reading a seismogram](../theory/seismograms.md#filters-and-spectrograms)
introduces spectrograms.

<figure markdown="span">
  ![Investigation B for the Junction quake at station MTPU, 29 km away. Top: the seismogram filtered 1 to 10 Hz, flat until P at 5 seconds, then a burst that fades by 40 seconds. Below: the spectrogram, dark before 5 seconds, then green and yellow from about 1 to 20 Hz. A bright band from 1 to 10 Hz is marked by two lines, each with a white handle in the middle; outside it the picture is dimmed. A blue label at the top of the spectrogram says "Drag up or down to choose a band of notes". The panel lists Band 1.0 to 10 Hz, how many times the quake is stronger than the noise in that band, and what a 1 Hz wave sounds like at 100 times speed.](img/qe-b-spectrogram.png){ loading=lazy }
  <figcaption>Figure 3. The Junction quake at station MTPU, 29 km away. The band marked on the
  spectrogram is the filter: the record above keeps only those notes.</figcaption>
</figure>

- **Choose the notes.** Drag up or down on the spectrogram to mark a band (the blue label on
  it says so until you do). The record above keeps only those frequencies, and the panel says
  how many times stronger the quake is than the background noise in that band. Drag the
  handle on the band's top or bottom edge to change it; double-click to keep all notes again.
  Find the band where the quake stands out most. With a keyboard: click the spectrogram, then
  ↑ ↓ move the top edge, Shift + ↑ ↓ the bottom edge, and Esc keeps all notes.
- **Listen.** Choose a **Speed-up** and press **▶ Listen**. The part of the record on screen
  plays sped up, so its notes become high enough to hear; a cursor moves across the
  spectrogram. Headphones help in class.
- **Near and far.** Press **Nearest** and **Farthest** to switch stations. Where are the high
  notes?
- **Check.** **Compare the nearest and farthest stations** measures "high notes ÷ low notes" at
  both.

**Quake or blast?** Load the 2026 quarry blast near Leamington, or the 2025 earthquake 13 km
from it. They are the same size. After the check, the panel compares both at the same station
(NLU at first): how many high notes, and how strong P is compared with S. **Open the … in B** switches to the other one.

## C. Which way did the ground move? { #c }

A three-part station has three sensors at right angles: up (Z), north (N) and east (E).
Together they record the path the ground traced. Investigation C draws that path **seen from
above** (like a map) and **seen from the side**.

<figure markdown="span">
  ![Investigation C for the quake recorded at Wasatch Academy's stand-in TMU, 68 km away, after both reveals. Top: three traces, Z, N and E, with a blue band marking the first half second of P. Middle: the path seen from above, a straight line from north-east to south-west, with a purple dashed arrow (computer, 44 degrees) and an orange arrow (true direction, 47 degrees) pointing north-east; the path seen from the side; and a panel giving the directions, the errors and two trust bars, both green. Bottom: a map of central Utah with the station, the direction lines, a gray circle for the S minus P distance and the official epicenter on it.](img/qe-c-motion.png){ loading=lazy }
  <figcaption>Figure 4. The quake recorded at TMU (the stand-in for Wasatch Academy). In the
  first half second of P the ground moved back and forth along one line, pointing at the
  quake: the computer's direction (purple) is 3° from the true one (orange).</figcaption>
</figure>

1. The blue band on the record marks the first moment of the P wave. Press **▶ Trace the
   path** to watch the ground's path being drawn.
2. **Aim your guess:** drag on **Seen from above** toward where you think the quake is.
3. Press **Lock my guess and show the computer's direction**. The computer finds the line the
   ground moved along and uses "up goes with away" to pick its end.
4. Press **Show the true direction**. The map then shows the epicenter, and the panel shows
   how one station alone can locate the quake: its direction from the P motion, its distance
   from S − P, as in Quake Locator.
5. Press **S window**, then **Turn to Z R T**: R is along the path to the quake, T is sideways.
   Which one carries the S wave?

The **trust bars** say how clear the motion is in your window: a clean line, and a clear "up
goes with away". Stations within about 100 km of the quake work best. Expect the computer to
be within about 15° for a clear P wave; sometimes it points the wrong way.

## D. A message from far away { #d }

Choose a big quake from **Big quakes far away**, or the 2025 Sand Point, Alaska earthquake
(M7.3) under **Start here**. You see half an hour of shaking at a station near the schools:
three sensors, the spectrogram, and a **travel-time chart** from a model of the whole Earth.

<figure markdown="span">
  ![Investigation D for the 2025 Sand Point, Alaska earthquake at station SGU, Gunnison Valley's stand-in, 3,985 km away. Top: half an hour of three traces; small fast wiggles start near 7 minutes, a second change near 12 minutes, and big slow waves from about 16 to 22 minutes. Middle: the spectrogram on a log frequency scale, strongest near 0.05 Hz. Bottom: the travel-time chart, minutes after the quake against distance in degrees, with a blue P curve and a red S curve from the Earth model, both ending at about 98 to 99 degrees, the core shadow shaded from 100 degrees, a dashed red line labeled SKS from about 84 degrees (S that crossed the core as P), a short dashed blue line labeled PKIKP: weak from about 114 degrees, the student's P and S picks as diamonds and a dashed line at the real distance of 35.8 degrees.](img/qe-d-distant.png){ loading=lazy }
  <figcaption>Figure 5. The 2025 Sand Point, Alaska earthquake at station SGU (the stand-in for
  Gunnison Valley), after picking P and S and the reveal.</figcaption>
</figure>

1. Press **Pick P** and click where the first small wiggles start. Zoom in with the scroll wheel.
2. Press **Pick S** and click the start of the second, bigger change. It is easiest to see on
   the north and east sensors: far away, S comes up steeply from below (about 28° from straight
   up at Sand Point's distance), so it shakes the ground mostly sideways.
3. The panel turns your S − P time into a distance, using the Earth model. This works out to
   about 83°: for S − P, choose a quake 25–80° away (the **Distance** column).
4. Press **Reveal the real distance and the model times**.
5. Find the biggest, slowest waves (choose **Notes: surface waves**). Then press **▶ Listen**.

## E. How big was it? (prototype) { #e }

!!! warning "A prototype"
    Investigation E is being tested before classes use it, so its tab is marked **Prototype**
    and it has no activity card yet; its [teacher notes](#e-teachers) are below. Testers: send
    what you find to Gus (see [In development](index.md#in-development)).

A quake's **magnitude** is one number for the whole quake. Investigation E measures it with
Richter's recipe, the one the University of Utah uses: redraw each station's record as
Richter's Wood-Anderson seismograph would have drawn it, read the biggest swing, correct it for
distance with Richter's table, and combine many stations (the University of Utah averages its
stations after correcting each one; E takes their middle value).
[How big was it? Magnitude](../theory/magnitude.md) explains each step.

**Part 1: two quakes, one station.** Two quakes near Kanosh on April 19, 2026, ten minutes and
about 2 km apart (magnitude 3.63, then 2.52), at station MMU, 118 km away. They come with the
site, whichever quake is loaded.

<figure markdown="span">
  ![Investigation E, part 1. Two records from station MMU, east–west sensor, 10 to 75 seconds after each quake, drawn in millimeters as Richter's seismograph would have drawn them. Top: magnitude 3.63, a burst of wiggles with its biggest swing marked in purple: half of this = 2.24 mm. Bottom: magnitude 2.52, drawn 10 times taller after pressing the button, with its swing marked: half of this = 0.166 mm. Under the plot: measured, 2.24 mm divided by 0.166 mm is 13.5 times taller; predicted from the magnitudes, 1.11 steps, about 13.](img/qe-e-pair.png){ loading=lazy }
  <figcaption>Figure 6. Part 1: the smaller Kanosh quake drawn 10 times taller. On the same
  scale it hardly shows.</figcaption>
</figure>

1. On the same scale, the small quake is almost a flat line. Compare the two purple marks.
2. Press **Draw the small one 10 times taller**. Now the two look alike.
3. The note under the plot divides one swing by the other and compares the answer with what
   the two magnitudes predict. Try the other **Sensor** too: why isn't it exactly 13?

**Part 2: this quake, many stations.** Press **2 · This quake, many stations**.

<figure markdown="span">
  ![Investigation E, part 2, for the Junction quake after the reveal. Top: station SGU's two sideways sensors drawn as Richter's seismograph would have drawn them, with a shaded window and the biggest swing marked in purple on each. Middle: a chart of the biggest swing at each station, in millimeters on a log scale, against distance from 10 to 300 km on a log scale; blue dots fall from upper left to lower right, school stand-ins in orange. A red curve, Richter's distance table, runs through the middle of the dots, with a label at 100 km: M = 3 + log of the swing there. A dashed green curve shows the University of Utah's magnitude, 3.30. Bottom: the station table with distance, swing, magnitude and the University of Utah's value. The panel on the right shows the steps and the result: the University of Utah's ML 3.30, the student's curve, the middle value of 19 stations, 3.40, and their mean.](img/qe-e-magnitude.png){ loading=lazy }
  <figcaption>Figure 7. Part 2 for the Junction quake after <b>Reveal the University of
  Utah's magnitude</b>. The red curve is the student's; the green one is the University of
  Utah's.</figcaption>
</figure>

1. **Check the marks.** Each station's two sideways sensors are redrawn as Richter's
   seismograph would have drawn them, and the app marks the biggest swing (purple) inside the
   shaded window, where the quake's waves are. A swing runs from one big turn of the pen to the
   next: little wiggles smaller than a tenth of the biggest swing don't end it. That rule is our
   reading of how the University of Utah measures; they don't publish it, but read this way our
   swings match theirs within 10% on 96 of every 100 sideways broadband sensors we
   checked (33 Utah quakes), most of them within 2%. Choose a
   station in the menu, or click its dot or its row in the table. If a mark sits on the wrong
   wiggle, click a bigger swing to move it;
   **Put back the app's marks** undoes your changes.
2. **Fit the curve.** Drag the red curve up or down. Its shape is Richter's distance table and
   never changes; only its height does. The label at 100 km reads it as a magnitude,
   M = 3 + log(swing at 100 km): Richter's own definition.
3. **Find the middle.** Stop where as many stations sit above the curve as below it (the panel
   counts them). That height is the middle value of the stations.
4. **Check.** Press **Reveal the University of Utah's magnitude**. The panel compares your
   curve and the stations' middle value with the University of Utah's local magnitude (ML),
   and the table adds their value for each station they measured.

| To do this | Do this |
| --- | --- |
| See a station's record | Choose it in **Station**, or click its dot or its table row |
| Move a mark | Click a bigger swing on the record |
| Move the curve | Drag up or down on the chart; or click the chart, then ↑ ↓ (Shift for bigger steps) |
| Step through the stations | Click the chart, then ← → |

**Which stations count.** Each station needs both sideways sensors, 10 to 300 km from the
quake: the University of Utah measures the sideways sensors too. Stations are left out, with
the reason under the table, when a record clipped (the real peak is hidden), barely rises
above the noise, has pieces missing, or has only an up-down sensor. When fewer than 5 stations
have both sideways sensors, stations with only an up-down sensor count too, raised by 0.21 and
drawn as squares: up-down sensors read about 0.2 low. For quakes of magnitude 4.5 and up only
broadband sensors count, since older ones saturate.

**Which quake?** The Junction quake has 19 stations with both sideways sensors (offline too).
The 2020 Magna quake shows the trap of a big quake: only broadband sensors count, the nearest
one (NOQ, 12 km) clipped, and the older sensors close by saturate, so the nearest usable station
is 69 km away. Its 14 stations give a middle value of 5.70 against the University of Utah's
5.61. The other offline quakes have only a few stations, and E says so. Live, most Utah quakes of magnitude 2.5 and up work. If the
catalog has no station values for a quake (some blasts, or a quake reviewed only minutes ago),
the check compares with the quake's own magnitude and names its type.

### Teacher notes (until E has an activity card) { #e-teachers }

- **Paths.** A 15-minute opener: part 1 alone, on a projector. The 45–55-minute core: part 2
  with the Junction quake, in pairs. A second period: the science page's
  [Make it](../theory/magnitude.md#make-it-fit-your-own-fading-curve) (students plot and fit
  the fading themselves; the CS standards rest on it), then duration magnitude and why the
  methods differ.
- **Before this:** [Quake Locator](wave-race.md) (distance from S − P) and the science page's
  first two sections. E uses logarithms, which Utah students usually meet in Secondary Math III
  (grade 11). For younger classes, the science page's table method on three stations works
  without them.
- **Standards (proposed until E graduates):** PHYS.2.1 · ESS.4.1, and CS 9/10.DA.3 ·
  CS 11/12.DA.1 with the Make it step; see the
  [crosswalk for the science page](../teachers/standards.md#magnitude).
- **Answer key, Junction quake (offline sample).** 19 stations count (WCU, DBD, ELU, BCE and HEB
  have only an up-down sensor). Their middle value is **3.40** (CVRU, 120 km), their mean 3.46;
  the University of Utah's ML is **3.30**. A curve at 3.40 has 9 stations above it and 10
  below (CVRU sits right on it). High: LIUT 4.25, SGU 3.99 (the University of Utah gives SGU no
  correction and leaves it out of its average), SZCU 3.92, TMU 3.81. Low: WTU 2.57, whose
  east–west sensor reads about 15 times less than its north–south one: a sensor problem worth
  discussing. Kanosh pair at MMU: 13.5 times on the east–west sensor, 12.8 on the north–south
  one; the magnitudes predict 12.9.
- **Prediction.** Most students choose 1.4 or 2 times. One step up is 10 times the swing: that
  is what makes magnitude a logarithm.
- **Common difficulties.** Reading 0.3 off as failure: the University of Utah's own corrected
  stations spread about ±0.25, and its methods differ by a few tenths. Moving marks onto noise
  before P: the shaded window shows where the quake is. The curve's small steps: Richter's table
  is rounded to 0.1.

??? note "How sure is \"usually\"? The numbers behind the science page"
    The science page says a group's middle value "usually lands within about 0.3" of the
    official value. These are the numbers behind it.

    <figure markdown="span">
      ![A line chart: the share of groups whose middle value lands within 0.3 of the University of Utah's magnitude, from 0 to 100%, against the number of stations in the group: 1, 3, 5 and 10. The dark blue line, 10 quakes held out from all tuning, rises from 61% with 1 station to 78% with 3, 86% with 5 and 94% with 10. A lighter line for the 22 training quakes runs almost on top of it.](../theory/img/mag-how-many.svg){ loading=lazy }
      <figcaption>Figure 8. How often a group of students lands within 0.3 of the official
      value, by the number of stations it uses. Each group takes its stations at random from
      those Quake Explorer loads and gives their middle value (400 groups per quake).</figcaption>
    </figure>

    - **Where the numbers come from:** 32 Utah-region quakes of magnitude 2.1 to 4.4 (2022–2026),
      plus Magna 2020. Ten of them, from six areas, were chosen by a fixed rule and held out
      from all tuning: nothing was adjusted after seeing them. The recipe is E's: Richter's
      simulated seismograph, both sideways sensors, Richter's table, the middle value, no
      station corrections.
    - **What they show:** with 5 stations, 86% of groups on the held-out quakes (89% on the
      others) land within 0.3; with 10 stations, 94%. Using every station Quake Explorer loads
      (11 to 23), all 32 quakes land within 0.3; on average the answer is 0.03 to 0.05 above
      the official value, because the stations have no corrections.
    - **What they don't promise:** quakes below magnitude 2, quakes above 5 whose nearby
      stations clipped, or regions outside Utah. Groups that use up-down sensors only should
      add 0.2 and use the middle value.
    - The check can be rerun on new quakes: `tools/quake-explorer/magnitude-check.mjs` in the
      site's code.

## Your answers

**Download my answers (CSV)**, under the investigations, saves your predictions, rulers, bands,
directions, picks and magnitudes for the loaded quake as a spreadsheet file on your device. Nothing is
sent anywhere.

## If the school network blocks the data

If the quake lists don't load, press **Use the offline samples** (top right). Six quakes are
stored with the site, enough for all five investigations. Tell your teacher, too.

Teachers: see [Before class](../teachers/index.md#before-class).

## Going further

- In A, cover the far stations with your hand and measure P with only the near ones. Then
  only the far ones. Why do the answers differ?
- In B, find a band where the quake almost disappears. What is left in the record?
- In C, try every station in the menu. Which ones point closest to the quake, and why?
- In D, ask each group to pick a different big quake, then put everyone's S − P on one chart
  against the real distance.
- In E, give each group five different stations. Whose middle value lands closest, and why
  does the whole class's middle value do better than most groups?

---

*Data: waveforms from University of Utah Seismograph Stations (network UU,
[doi:10.7914/SN/UU](https://doi.org/10.7914/SN/UU)) via EarthScope; quake locations and
analyst picks from USGS ComCat / UUSS; magnitudes and Wood-Anderson amplitudes from UUSS via
USGS ComCat; travel times from the iasp91 Earth model. See
[Our stations and data](../theory/stations.md).*
