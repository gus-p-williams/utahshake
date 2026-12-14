# Quake Locator

Find where a real Utah earthquake happened from the waves it sent to stations around it.

[Open Quake Locator](../app/wave-race/index.html){ .md-button .md-button--primary }

!!! abstract "At a glance"
    - **You will:** pick the P and S waves on real seismograms, turn the time between them into
      distances, find where the quake was, and see how close you got to the official answer.
    - **Time:** about 15 minutes as a class demo, or a full class period (45–55 minutes) in pairs.
    - **Works on:** any browser, including Chromebooks. No install, no accounts.
    - **The science:** [Seismic waves](../theory/waves.md) · [Reading a seismogram](../theory/seismograms.md) · [Distance from S minus P](../theory/s-minus-p.md) · [Locating a quake](../theory/locating.md)
    - **For teachers:** [Quake Locator activity card](../teachers/wave-race-card.md) · [Standards](../teachers/standards.md#wave-race)
    - **Data:** [Our stations and data](../theory/stations.md)
    - **For developers:** [Quake Locator notes](../developers/wave-race.md)

When an earthquake happens, two kinds of waves race outward: the fast **P wave** and the
slower **S wave**. The farther a station is from the quake, the bigger the gap between them.
In Quake Locator you measure that gap on real seismograms from University of Utah stations,
turn it into a distance, and use several stations to find where the quake was. Then you
compare your answer with the official one.

!!! info "Whose stations?"
    Until the Raspberry Shakes at the UHSN schools stream their data, a University of Utah
    station near each school **stands in** for it. The app marks these as "stands in for …".
    Other "helper" stations are added around the quake so you can surround it.
    [Our stations and data](../theory/stations.md) lists the stand-in for each school.

!!! tip "New to P and S waves? Watch Quake Waves first"
    The [Quake Waves](quake-waves.md) animation shows P and S waves
    racing out from a quake, the seismograms they make at four stations, and how the gap
    between them turns into circles that cross at the quake. It takes well under a minute.

## The steps

### 1. Choose a quake

The list shows Utah quakes of magnitude 2 and up from the last 90 days. A ★ marks quakes
near the UHSN schools. **The location is hidden**: finding it is your job. So is the exact
time the quake started: the list gives it only to the minute. Magnitude 3 and up
is easiest; small quakes are harder to see above the background noise.

<figure markdown="span">
  ![The Quake Locator quake chooser: buttons for three classic quakes, each with a note: the 2020 Magna earthquake, famous but S is hard to see because most records are clipped; the 2026 Junction quake, clear S at 7 of 10 stations, best for S minus P; the 2026 Kanosh quake, clear S at all 10 stations, 29 km from Millard High School. Under them a line says: for a clear S minus P, try the 2026 Junction quake. Then a table of recent Utah quakes with date, time and magnitude, a star on quakes near the UHSN schools and a Load button on each row. The first star and the Use the offline sample link at the top right are outlined in orange.](img/wave-race-choose.png){ loading=lazy }
  <figcaption>Figure 1. Choosing a quake. A ★ marks quakes near the UHSN schools; where each
  quake happened is hidden. <b>Use the offline sample</b> (top right) loads a quake stored
  with the site.</figcaption>
</figure>

You can also pick one of three **classic quakes**. Each one's note says what it is good for.
"Clear S" means the S wave is at least 3 times bigger than the shaking just before it, so
you can see where it starts.

- **2026 Junction quake (M3.3):** clear S at 7 of its 10 stations, so it is the best place to
  start. It is also the offline sample.
- **2026 Kanosh quake (M3.3):** clear S at all 10 stations. It happened 29 km from Millard
  High School, one of a swarm of small quakes there that day. It needs live data.
- **2020 Magna earthquake (M5.7):** the famous one, but S is hard to see. The shaking was so
  strong that most sensors maxed out: their records are *clipped* (flat tops), and S is lost
  in them.

### 2. Pick the P and S waves

The big panel shows the selected station. A three-part station has three traces:
**Z** (up–down), **N** (north–south) and **E** (east–west). The time axis is Utah clock time:
seconds after the whole minute named at its right end, for example "s after 10:44 PM MDT", as on
real seismograms. Your picks show as clock times, such as P 10:44:22.50 PM. The axis doesn't
start at the quake: when the quake started is hidden, like where.

<figure markdown="span">
  ![The Quake Locator picking panel for station TCRU, zoomed in to about 19 to 32 seconds after 10:44 PM MDT. A blue line marks the P pick at 22.50 seconds and a red line the S pick at 27.57 seconds. The title line reads P 10:44:22.50 PM, S 10:44:27.57 PM, S minus P = 5.07 s, distance 38.8 km.](img/wave-race-picker.png){ loading=lazy }
  <figcaption>Figure 2. The picking panel, zoomed in, with P and S picked at station TCRU.
  The line above the seismogram turns S − P into a distance.</figcaption>
</figure>

1. **Pick P** is on when you open a station. Click where the **first wave** arrives: the first
   clear change from the quiet background. P is usually clearest on the **Z** trace.
2. The app then switches to **Pick S**. Click where the **second, usually bigger** wave
   arrives. S is usually clearest on the **N** and **E** traces.
3. The panel shows **S − P** in seconds and the **distance** in km.
4. Go to the next station with **▶**, or click any station in the list or on the map.

#### How to find P and S: look wide, then zoom in

Zoom in before you pick: precise picks give a precise location. The three figures below use
station TCRU and the offline sample quake. The picks shown are the ones made by University of
Utah analysts.

**First, look at the whole record.** Find where the quiet background ends. The first change
is P. A few seconds later the waves usually get clearly bigger: that is S. These are only
rough places at this zoom, because one pixel covers about a tenth of a second.

<figure markdown="span">
  ![Three seismogram traces (HHZ, HHN, HHE) from 5 to 95 seconds after 10:44 PM MDT. The traces are flat until about 22 seconds, when small waves begin (P likely here). At about 27 seconds the waves get much bigger (S likely here). After about 35 seconds the shaking slowly dies away (the coda).](img/picking-1-whole.svg){ loading=lazy }
  <figcaption>Figure 3. The whole 90-second record. The shaded boxes are where to zoom in
  next: blue for P, red for S.</figcaption>
</figure>

**Then zoom in on P** (scroll over the blue box, or press ＋). Now the quiet part looks flat,
and the very first wiggle stands out. Click exactly where the trace first leaves the
background, not at the first big peak.

<figure markdown="span">
  ![A 4-second close-up around the P arrival. The three traces are flat until 22.50 seconds after 10:44 PM MDT, where a blue line marks the P pick at the first small wiggle. Bigger waves follow.](img/picking-2-p.svg){ loading=lazy }
  <figcaption>Figure 4. Zoomed in on P: 4 seconds instead of 90. Pick the first clear
  change.</figcaption>
</figure>

**Then zoom in on S.** S arrives while the ground is still shaking from P, so look for where
the waves suddenly get **bigger and slower** (wider wiggles), usually clearest on **N** and
**E**. Pick the start of that change.

<figure markdown="span">
  ![A 5-second close-up around the S arrival. Before 27.5 seconds after 10:44 PM MDT the traces show small, steady P-wave shaking. At 27.57 seconds, marked by a red line, the waves on all three traces, especially HHN and HHE, become much bigger.](img/picking-3-s.svg){ loading=lazy }
  <figcaption>Figure 5. Zoomed in on S: the shaking from P is still there, then the S waves
  start, bigger and slower.</figcaption>
</figure>

Here S − P = 27.57 − 22.50 = **5.07 s**, which the app turns into **38.8 km**
(see [Distance from S minus P](../theory/s-minus-p.md)).

| To do this | Do this |
| --- | --- |
| Zoom in or out | Scroll over the seismogram, or use ＋ and － |
| Move left or right | Drag the seismogram, or use the ← → keys |
| See the whole record | **Whole record**, the 0 key, or double-click |
| Pick at the mouse position | Hover and press **P** or **S** |
| Move a pick | Press **Pick P** (or **Pick S**) and click again |
| Turn picking off | Esc |

The **Filter** menu changes which vibrations you see. **1–10 Hz** (the default) hides the slow
ocean hum and fast machine noise, so quake waves stand out
([why](../theory/seismograms.md#filters-and-spectrograms)). **2–8 Hz** is even cleaner for small quakes.
**Raw** shows everything.

!!! tip "You don't have to pick every station"
    Pick the stations where you can see P and S clearly. **Three stations** give a location;
    **four or more around the quake** give a much better one.

    Picking S is hard, even for professionals. For the offline sample quake, University of
    Utah analysts picked P at 9 stations but S at only 3. If you can't see a clear S, skip
    that station: a wrong S draws a wrong circle, and a skipped station draws none.

### 3. Locate the quake

Each station with both picks draws a **circle** on the map: the quake is somewhere on that
circle. Where the circles cross is the epicenter. There are two ways to find it, and you can
use both.

<figure markdown="span">
  ![The Locate panel: a map of central and southern Utah with three distance circles (purple around WCU, olive around TCRU, teal around MTPU) that cross near a purple star. A green pin, the student's guess, sits a little to the east. Below the map, the P speed, S speed and Depth boxes are outlined in orange. Below them are the buttons Move my epicenter, Find the best epicenter, Reveal the official answer and Download my picks, and the results for the guess and the best fit.](img/wave-race-locate.png){ loading=lazy }
  <figcaption>Figure 6. Three circles, a guess placed by hand (green pin) and the best fit
  from the picks (purple star). The speed and depth settings are in the orange box.</figcaption>
</figure>

**By eye: Place my own epicenter.** Press **Place my own epicenter**, then click the map where
you think the circles cross. A green pin appears. The app tells you how far, on average, your
circles miss that point. Click again, or drag the pin, to make that number smaller. Press
**Done placing** (or Esc) when you are happy.

**By computer: Find the best epicenter.** The app tries every point on a grid and keeps the one
whose distances fit your circles best (purple star). It also tells you:

- how far, on average, your circles miss that point (smaller is better);
- a rough uncertainty (dashed circle).

Try your own guess first, then let the computer search. Did it land near your pin? The
[Locating a quake](../theory/locating.md) page explains how the search works.

#### Changing the speeds and depth

The **P speed**, **S speed** and **Depth** boxes are under the map (orange box in Figure 6).
Click in a box and type a new number, or use the arrows in the box.

- The line next to them shows how many **km of distance per second of S − P** those speeds
  give. Quake Locator starts with 5.8 and 3.3 km/s, which give 7.66.
- The circles redraw as soon as you change a number. A faster S speed makes the circles bigger,
  and so does making both speeds faster together. A faster P speed on its own makes them
  smaller (6.0 and 3.3 km/s give 7.33), because the gap between the P and S speeds grows.
- A deeper quake makes the circles a little smaller, most of all for nearby stations.
- The purple star is removed, because it was found with the old numbers: press
  **Find the best epicenter** again. Your green pin stays where it is, and its "miss" number
  updates.

The theory page [Distance from S minus P](../theory/s-minus-p.md) explains these numbers.

### 4. Reveal the answer

**Reveal the official answer** shows the University of Utah / USGS location (orange star), how
many km your guess and the best fit were from it, and the official origin time: the moment the
quake started, to a hundredth of a second, and where that falls on the seismograms' time axis. For many quakes you can also show the
**picks made by University of Utah analysts** as dashed lines, to compare with yours.

**Download my picks (CSV)** saves your picks, distances, guess and best fit as a spreadsheet
file on your device. Nothing is sent anywhere. Each pick is there twice: as a UTC time
(`P_time_utc`, `S_time_utc`) and as seconds on the time axis (`P_s`, `S_s`; a line under the
table names the minute they count from). The quake's ID and official time are added only after
you press **Reveal**.

## If the school network blocks the data

If the quake list doesn't load, press **Use the offline sample** (top right). It loads a
magnitude 3.3 quake from October 2026 that is stored with the site, so you can still do every
step. Tell your teacher, too.

Teachers: see [Before class](../teachers/index.md#before-class).

## Going further

- Locate the same quake with only the school stand-in stations. Why is it harder?
  (Hint: where are the schools compared with the quake?)
- Pick the same station twice, once with Raw and once with 2–8 Hz. How much do your picks move?
- Try P speed 6.0 and S speed 3.5, the textbook values. Is your answer better or worse?
- Read [Locating a quake](../theory/locating.md) to see how professionals do it.

---

*Data: waveforms from University of Utah Seismograph Stations (network UU,
[doi:10.7914/SN/UU](https://doi.org/10.7914/SN/UU)) via EarthScope; quake locations and
analyst picks from USGS ComCat / UUSS. See [Our stations and data](../theory/stations.md).*
