# All apps

Every classroom app runs in any browser, including Chromebooks. No install, no accounts. Each
card says whether the app uses real data (records from seismic stations in Utah) or made-up
waves that show one idea clearly. Pick an app to jump to its card.

<nav class="al-strip" aria-label="Jump to an app" markdown>

-   [Quake Locator](#quake-locator)

    --8<-- "img/graphics/thumb-quake-locator.svg"

-   [Quake Explorer](#quake-explorer)

    --8<-- "img/graphics/thumb-quake-explorer.svg"

-   [Quake Waves](#quake-waves)

    --8<-- "img/graphics/thumb-quake-waves.svg"

-   [Build a Wiggle](#build-a-wiggle)

    --8<-- "img/graphics/thumb-build-a-wiggle.svg"

-   [School Pulse](#school-pulse) <span class="al-tag">coming soon</span>

    --8<-- "img/graphics/thumb-school-pulse.svg"

-   [Phone Bench](#phone-bench) <span class="al-tag">prototype</span>

    --8<-- "img/graphics/thumb-phone-bench.svg"

-   [School Shake Viewer](#shake-viewer) <span class="al-tag">prototype</span>

    --8<-- "img/graphics/thumb-shake-viewer.svg"

-   [Quake Explorer E](#quake-explorer-e) <span class="al-tag">prototype</span>

    --8<-- "img/graphics/thumb-quake-explorer-e.svg"

-   [How P and S waves move rock](#wave-motion) <span class="al-tag">animation</span>

    --8<-- "img/graphics/thumb-wave-motion.svg"

</nav>

<div class="grid cards" markdown>

- **Quake Locator**{ #quake-locator }

    --8<-- "img/graphics/thumb-quake-locator.svg"

    *Real data: seismograms from Utah stations.*

    Pick the P and S waves of a real Utah earthquake at several stations, turn the time
    between them into distances, and find where the quake happened. Then compare with the
    University of Utah's answer. New to P and S waves? Watch [Quake Waves](../apps/quake-waves.md)
    first.

    [Open Quake Locator](../app/wave-race/index.html){ .md-button .md-button--primary }

    [Quake Locator guide](../apps/wave-race.md)

- **Quake Explorer**{ #quake-explorer }

    --8<-- "img/graphics/thumb-quake-explorer.svg"

    *Real data: seismograms from Utah stations.*

    Four investigations with real seismograms: measure how fast the rock is, find the notes
    in the shaking and hear them, see which way the ground moved, and read the message from
    a big quake on the far side of the world. A fifth, on magnitude, is
    [in development](#in-development).

    [Open Quake Explorer](../app/quake-explorer/index.html){ .md-button .md-button--primary }

    [Quake Explorer guide](../apps/quake-explorer.md)

- **Quake Waves**{ #quake-waves }

    --8<-- "img/graphics/thumb-quake-waves.svg"

    *No real data: a cartoon.*

    P and S waves race out from a quake to four stations. See the seismograms appear, and
    watch the S − P distances cross at the quake. A good warm-up for Quake Locator.

    [Open Quake Waves](../app/quake-waves/index.html){ .md-button .md-button--primary }

    [Quake Waves guide](../apps/quake-waves.md) ·
    [Watch it on Locating a quake](../theory/locating.md#watch-it-happen)

- **Build a Wiggle**{ #build-a-wiggle }

    --8<-- "img/graphics/thumb-build-a-wiggle.svg"

    *No real data: you make the waves.*

    Add up to three sine waves with sliders and watch their sum, the wiggle a seismometer
    would record, and its spectrum, which finds every wave again. Add noise, filter out notes,
    and see why a far quake sounds lower than a near one. A good warm-up for the notes in
    Quake Explorer.

    [Open Build a Wiggle](../app/build-a-wiggle/index.html){ .md-button .md-button--primary }

    [Build a Wiggle guide](../apps/build-a-wiggle.md) ·
    [Use it on Frequencies, fading and sound](../theory/frequencies.md#any-wiggle-is-a-sum-of-sine-waves)

- **School Pulse**{ #school-pulse } (coming soon)

    --8<-- "img/graphics/thumb-school-pulse.svg"

    *Real data: noise records from stations near the schools.*

    See the daily rhythm of a school in its seismic noise: class changes, weekends, holidays.

</div>

## In development: please test { #in-development }

These apps, and one investigation inside Quake Explorer, are prototypes. They are here for Gus,
Dale and Cleat to try before they are ready for classrooms. Each card says what to test. Send what you find to Gus by email. The site
collects nothing: your results stay on your device until you send them.

<div class="grid cards" markdown>

- **Phone Bench**{ #phone-bench }

    --8<-- "img/graphics/thumb-phone-bench.svg"

    *Prototype, being tested. No station data: it reads this device's own sensors.*

    A one-page test for trial T1 of the phone activities. It measures how a phone's browser
    reads the motion sensor: readings per second and their timing jitter, the rounding step
    of the readings, the noise at rest, and taps on the table. It also shows how the
    permission prompt behaves. An optional part checks the microphone's sample rate, also on
    a Chromebook or laptop. Not ready for classrooms yet; phones in class need the district's
    policy (Utah's phone law, SB 69, 2026).

    **Test:** on an iPhone or iPad (Safari) and an Android phone (Chrome). Lay the phone
    flat on a table and press Start. Hands off for 30 s, then tap the table 5 times. Did the
    permission prompt appear (iPhones need a tap on Allow)? Do the results look sensible?

    **Send:** press Copy results and paste them into an email to Gus, with the phone's make
    and model. Download CSV saves every reading, if he asks for it.

    [Open Phone Bench](../app/phone-bench/index.html){ .md-button .md-button--primary }

    [Phone Bench guide](../apps/phone-bench.md)

- **School Shake Viewer**{ #shake-viewer }

    --8<-- "img/graphics/thumb-shake-viewer.svg"

    *Prototype, being tested. Real data: University of Utah stations, a Shake's day file,
    or a test folder in the UHSN data layout.*

    A day of one seismometer on one page: a 24-hour helicorder, a zoom with its spectrogram,
    the noise in each hour, the class's own notes drawn on the record (bells, buses, quakes),
    and a CSV of any window. Its example, HEB near Heber City with the bell times of two
    schools as notes, comes with the site. For choosing what the school version should do.

    **Test:** on a laptop or Chromebook (and a phone, if you like). Press Try the example, then
    a day at your school's stand-in; zoom in, drag on the spectrogram, add a note, mark the
    quakes, download a CSV. If you can, open a day file from a Shake.

    **Send:** an email to Gus: what was useful, what was confusing, what a class would need.

    [Open the School Shake Viewer](../app/shake-viewer/index.html){ .md-button .md-button--primary }

    [School Shake Viewer guide](../apps/shake-viewer.md)

- **Quake Explorer E: How big was it?**{ #quake-explorer-e }

    --8<-- "img/graphics/thumb-quake-explorer-e.svg"

    *Prototype, being tested: one investigation inside Quake Explorer. Real data: seismograms
    from Utah stations.*

    A fifth investigation in Quake Explorer: measure a quake's magnitude the way the
    University of Utah does. Two nearby quakes at one station show what one step of magnitude
    means. Then the app marks the biggest swing at each station, students check a few marks,
    slide Richter's distance curve through the stations, and compare with the University of
    Utah's magnitude. It has no activity card yet; its teacher notes are in the guide.

    **Test:** on a laptop or Chromebook (and a phone, if you like). Open E with the Junction
    quake: do part 1, then part 2. Move one mark, drag the red curve, choose a prediction and
    press Reveal. Then try a recent Utah quake from the list. Is each step clear? Is the curve
    easy to drag, and with the arrow keys?

    **Send:** an email to Gus: what was clear, what was confusing, how long it took, and your
    curve's magnitude against the University of Utah's.

    [Open investigation E](../app/quake-explorer/index.html?event=uu80162166&inv=E){ .md-button .md-button--primary }

    [Investigation E in the Quake Explorer guide](../apps/quake-explorer.md#e)

</div>

## Animations

A short cartoon of one idea, shown on the science page it belongs to. It has no guide of its
own and uses no real data.

<div class="grid cards" markdown>

- **How P and S waves move rock**{ #wave-motion }

    --8<-- "img/graphics/thumb-wave-motion.svg"

    A P wave and an S wave cross a block of rock. P squeezes and stretches the rock along its
    path; the slower S shakes it up and down. The wave travels on, but the rock comes back to
    where it started.

    [Open the animation](../app/wave-motion/index.html){ .md-button .md-button--primary }

    [Watch it on Seismic waves](../theory/waves.md#two-body-waves)

</div>

*Data: University of Utah seismic stations and the USGS earthquake catalog. See
[Our stations and data](../theory/stations.md).*

---

*Layout option A (prototype, session D18-apps-layout). The live page is
[All apps](../apps/index.md); the other options are listed on [Layout options](index.md).*
