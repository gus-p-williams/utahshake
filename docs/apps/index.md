# All apps

Every classroom app runs in any browser, including Chromebooks. No install, no accounts. Each
line says whether the app uses real data (records from seismic stations in Utah) or made-up
waves that show one idea clearly; **More** under it tells the rest. After the apps come a short
[animation](#animations), the apps that are still being tested
([In development](#in-development)), and the apps [coming next](#coming-next).

<div class="app-rows" markdown>

- **Quake Locator**

    --8<-- "img/graphics/thumb-quake-locator.svg"

    *Real data.* Pick P and S at several stations and find where a Utah quake happened.

    [Open](../app/wave-race/index.html){ .md-button .md-button--primary aria-label="Open Quake Locator" } [Guide](wave-race.md){ .md-button aria-label="Quake Locator guide" }

    ??? app-more "More<span class='app-sr'> about Quake Locator</span>"

        *Real data: seismograms from Utah stations.*

        Pick the P and S waves of a real Utah earthquake at several stations, turn the time
        between them into distances, and find where the quake happened. Then compare with the
        University of Utah's answer. New to P and S waves? Watch
        [Quake Waves](quake-waves.md) first. One more step, "When did it happen?", is in
        development ([below](#in-development)).

- **Quake Explorer**

    --8<-- "img/graphics/thumb-quake-explorer.svg"

    *Real data.* Four investigations: how fast the rock is, a quake's notes, which way the
    ground moved, a quake far away.

    [Open](../app/quake-explorer/index.html){ .md-button .md-button--primary aria-label="Open Quake Explorer" } [Guide](quake-explorer.md){ .md-button aria-label="Quake Explorer guide" }

    ??? app-more "More<span class='app-sr'> about Quake Explorer</span>"

        *Real data: seismograms from Utah stations.*

        Four investigations with real seismograms: measure how fast the rock is, find the
        notes in the shaking and hear them, see which way the ground moved, and read the
        message from a big quake on the far side of the world. A fifth, on magnitude, is
        [in development](#in-development).

- **Quake Waves**

    --8<-- "img/graphics/thumb-quake-waves.svg"

    *Made-up waves: a cartoon.* P and S waves race to four stations. A warm-up for Quake
    Locator.

    [Open](../app/quake-waves/index.html){ .md-button .md-button--primary aria-label="Open Quake Waves" } [Guide](quake-waves.md){ .md-button aria-label="Quake Waves guide" }

    ??? app-more "More<span class='app-sr'> about Quake Waves</span>"

        *No real data: a cartoon.*

        P and S waves race out from a quake to four stations. See the seismograms appear,
        and watch the S − P distances cross at the quake. A good warm-up for Quake Locator.
        [Watch it on Locating a quake](../theory/locating.md#watch-it-happen).

- **Build a Wiggle**

    --8<-- "img/graphics/thumb-build-a-wiggle.svg"

    *Made-up waves: you make them.* Add sine waves and see their sum and its spectrum. A
    warm-up for Quake Explorer's notes.

    [Open](../app/build-a-wiggle/index.html){ .md-button .md-button--primary aria-label="Open Build a Wiggle" } [Guide](build-a-wiggle.md){ .md-button aria-label="Build a Wiggle guide" }

    ??? app-more "More<span class='app-sr'> about Build a Wiggle</span>"

        *No real data: you make the waves.*

        Add up to three sine waves with sliders and watch their sum, the wiggle a
        seismometer would record, and its spectrum, which finds every wave again. Add noise,
        filter out notes, and see why a far quake sounds lower than a near one. A good
        warm-up for the notes in Quake Explorer.
        [Use it on Frequencies, fading and sound](../theory/frequencies.md#any-wiggle-is-a-sum-of-sine-waves).

</div>

## Animations

<div class="app-rows" markdown>

- **How P and S waves move rock**

    --8<-- "img/graphics/thumb-wave-motion.svg"

    *Made-up waves: a cartoon.* P squeezes and stretches the rock; S shakes it up and down.

    [Open](../app/wave-motion/index.html){ .md-button .md-button--primary aria-label="Open the animation How P and S waves move rock" } [Seismic waves](../theory/waves.md#two-body-waves){ .md-button aria-label="Watch it on Seismic waves" }

    ??? app-more "More<span class='app-sr'> about the animation</span>"

        A P wave and an S wave cross a block of rock. P squeezes and stretches the rock along
        its path; the slower S shakes it up and down. The wave travels on, but the rock comes
        back to where it started.

</div>

## In development: please test { #in-development }

These apps, two Python notebooks, one investigation inside Quake Explorer and one step inside
Quake Locator are prototypes.
They are here for Gus, Dale and Cleat to try before they are ready for classrooms. Each one's **More** says what to
test. Send what you find to Gus by email. The site collects nothing: your results stay on your
device until you send them.

<div class="app-rows" markdown>

- **Phone Bench**

    --8<-- "img/graphics/thumb-phone-bench.svg"

    *Prototype. Reads this device's own sensors.* How a phone's browser reads its motion
    sensor: trial T1.

    [Open](../app/phone-bench/index.html){ .md-button .md-button--primary aria-label="Open Phone Bench" } [Guide](phone-bench.md){ .md-button aria-label="Phone Bench guide" }

    ??? app-more "More, and what to test<span class='app-sr'> on Phone Bench</span>"

        *Prototype, being tested. No station data: it reads this device's own sensors.*

        A one-page test for trial T1 of the phone activities. It measures how a phone's
        browser reads the motion sensor: readings per second and their timing jitter, the
        rounding step of the readings, the noise at rest, and taps on the table. It also shows
        how the permission prompt behaves. An optional part checks the microphone's sample
        rate, also on a Chromebook or laptop. Not ready for classrooms yet; phones in class
        need the district's policy (Utah's phone law, SB 69, 2026).

        **Test:** on an iPhone or iPad (Safari) and an Android phone (Chrome). Lay the phone
        flat on a table and press Start. Hands off for 30 s, then tap the table 5 times. Did
        the permission prompt appear (iPhones need a tap on Allow)? Do the results look
        sensible?

        **Send:** press Copy results and paste them into an email to Gus, with the phone's
        make and model. Download CSV saves every reading, if he asks for it.

- **School Shake Viewer**

    --8<-- "img/graphics/thumb-shake-viewer.svg"

    *Prototype. Real data.* A day of one seismometer: helicorder, spectrogram, hourly noise
    and the class's notes.

    [Open](../app/shake-viewer/index.html){ .md-button .md-button--primary aria-label="Open the School Shake Viewer" } [Guide](shake-viewer.md){ .md-button aria-label="School Shake Viewer guide" }

    ??? app-more "More, and what to test<span class='app-sr'> on the School Shake Viewer</span>"

        *Prototype, being tested. Real data: University of Utah stations, a Shake's day file,
        or a test folder in the UHSN data layout.*

        A day of one seismometer on one page: a 24-hour helicorder, a zoom with its
        spectrogram, the noise in each hour, the class's own notes drawn on the record (bells,
        buses, quakes), and a CSV of any window. Its example, HEB near Heber City with the
        bell times of two schools as notes, comes with the site. For choosing what the school
        version should do.

        **Test:** on a laptop or Chromebook (and a phone, if you like). Press Try the
        example, then a day at your school's stand-in; zoom in, drag on the spectrogram, add a
        note, mark the quakes, download a CSV. If you can, open a day file from a Shake.

        **Send:** an email to Gus: what was useful, what was confusing, what a class would
        need.

- **Quake Explorer E: How big was it?**

    --8<-- "img/graphics/thumb-quake-explorer-e.svg"

    *Prototype. Real data.* One more investigation in Quake Explorer: measure a quake's
    magnitude.

    [Open](../app/quake-explorer/index.html?event=uu80162166&inv=E){ .md-button .md-button--primary aria-label="Open investigation E" } [Guide](quake-explorer.md#e){ .md-button aria-label="Investigation E in the Quake Explorer guide" }

    ??? app-more "More, and what to test<span class='app-sr'> on investigation E</span>"

        *Prototype, being tested: one investigation inside Quake Explorer. Real data:
        seismograms from Utah stations.*

        A fifth investigation in Quake Explorer: measure a quake's magnitude the way the
        University of Utah does. Two nearby quakes at one station show what one step of
        magnitude means. Then the app marks the biggest swing at each station, students check
        a few marks, slide Richter's distance curve through the stations, and compare with the
        University of Utah's magnitude. It has no activity card yet; its teacher notes are in
        the guide.

        **Test:** on a laptop or Chromebook (and a phone, if you like). Open E with the
        Junction quake: do part 1, then part 2. Move one mark, drag the red curve, choose a
        prediction and press Reveal. Then try a recent Utah quake from the list. Is each step
        clear? Is the curve easy to drag, and with the arrow keys?

        **Send:** an email to Gus: what was clear, what was confusing, how long it took, and
        your curve's magnitude against the University of Utah's.

- **Quake Locator step 4: When did it happen?**

    --8<-- "img/graphics/thumb-quake-locator-wadati.svg"

    *Prototype. Real data.* One more step in Quake Locator: find when a quake started from
    your own P and S picks.

    [Open](../app/wave-race/index.html?source=sample&event=uu80162166&wadati=1){ .md-button .md-button--primary aria-label="Open Quake Locator with step 4" } [Guide](wave-race.md#wadati){ .md-button aria-label="Step 4 in the Quake Locator guide" }

    ??? app-more "More, and what to test<span class='app-sr'> on Quake Locator step 4</span>"

        *Prototype, being tested: one step inside Quake Locator, shown only from this link.
        Real data: seismograms from Utah stations.*

        A Wadati diagram: S − P against the time P arrived, one dot per station you picked.
        Students draw a line through the dots, then let the app find the best one. Where the
        line reaches S − P = 0 is when the quake started, with no location and no wave speeds;
        its slope gives the ratio of the P and S speeds, a fingerprint of the rock. Reveal
        gives the University of Utah's time to compare. It has no activity card yet; its teacher
        notes are in the guide.

        **Test:** on a laptop or Chromebook (and a phone or tablet, if you like). The link
        opens the offline Junction quake. Pick P and S at MTPU, TCRU, WCU and SGU, then open
        step 4: draw your own line, press Find the best line, tap a dot to leave its station
        out, then Reveal. Try a recent Utah quake too (press Use live data: step 4 stays on).
        Are the line's ends easy to drag, by touch and with the arrow keys?

        **Send:** an email to Gus: what was clear, what was confusing, how long it took, and
        your line's start time against the University of Utah's.

- **Aftershock Lab**

    --8<-- "img/graphics/thumb-aftershock-lab.svg"

    *Prototype. Real data. A Python notebook that runs in your browser.* How fast the 2020
    Magna aftershocks died away, and forecasts to score.

    [Open](../lab/notebooks/index.html?path=aftershock-lab.ipynb){ .md-button .md-button--primary aria-label="Open Aftershock Lab in your browser" } [Guide](aftershock-lab.md){ .md-button aria-label="Aftershock Lab guide" }

    ??? app-more "More, and what to test<span class='app-sr'> on Aftershock Lab</span>"

        *Prototype, being tested. Real data: 2,533 quakes from the USGS catalog. A Python
        notebook: it runs in the browser, with no account and nothing to install.*

        Students use the real list of quakes after the 2020 Magna earthquake to find which
        quakes the network caught, measure how many small quakes come for each big one (the
        b-value), fit Omori's law for how fast aftershocks die away, then forecast each next
        day and score their forecasts. Two class periods. Its guide also offers Colab and a
        download.

        **Test:** on a Chromebook or laptop, on a school network if you can. Press Open and
        time how long Python takes to load (up to a minute the first time). Run every cell
        (Run › Run All Cells): do all the plots appear? Try one Try this box.

        **Send:** an email to Gus: the device and network, the load time, and anything that was
        confusing or broke.

- **Find the school day in the noise**

    --8<-- "img/graphics/thumb-school-day-noise.svg"

    *Prototype. Real data. A Python notebook that needs Colab or Binder.* A week of shaking
    near Heber City, in real units: when does the working day start?

    [Open in Colab](https://colab.research.google.com/github/gus-p-williams/utahshake/blob/notebooks-v1/docs/notebooks/school-day-noise.ipynb){ .md-button .md-button--primary aria-label="Open Find the school day in the noise in Colab" } [Guide](school-day-noise.md){ .md-button aria-label="Find the school day in the noise guide" }

    ??? app-more "More, and what to test<span class='app-sr'> on Find the school day in the noise</span>"

        *Prototype, being tested. Real data: a week of University of Utah station HEB. A
        Python notebook with ObsPy: it runs in Google Colab, in Binder, or on a computer with
        Python, not in the browser alone.*

        Students download a week of ground shaking, remove the instrument's response to get
        the ground's speed in nanometers per second, and find when the working day starts and
        ends with a rule they can test. Practice for School Pulse and, later, for each school's
        own Shake. One or two class periods. Its guide has the Binder button and a download.

        **Test:** in Colab if you have a Google account, or in Binder from the guide. Time the
        start and the whole run (about 3 minutes). Do the numbers match the guide?

        **Send:** an email to Gus: which route you used, the times, any warning text, and
        anything that was confusing or broke.

</div>

## Coming next { #coming-next }

Apps we plan to build. There is nothing to open or test yet.

<div class="app-rows" markdown>

- **School Pulse**

    --8<-- "img/graphics/thumb-school-pulse.svg"

    *Real data: noise records from stations near the schools.* See the daily rhythm of a school
    in its seismic noise: class changes, weekends, holidays.

    School Pulse will show weeks of a school's noise at a glance, so weekends, holidays and the
    clock change stand out; the [School Shake Viewer](shake-viewer.md) shows one day in detail.
    Preview it on Beyond one seismogram:
    [Months at a glance: the seismic carpet](../theory/plots.md#months-at-a-glance-the-seismic-carpet).

</div>

*Data: University of Utah seismic stations and the USGS earthquake catalog. See
[Our stations and data](../theory/stations.md).*
