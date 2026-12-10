# All apps: layout options (session D18-apps-layout)

The question (Gus): the All apps page (`docs/apps/index.md`) gives every app a card with a
picture, title, data line and a long description, so you have to scroll to see every app. In
Phase 0, four prototype layouts were built as pages on the `apps-layout` branch, under a
temporary "Layout options (prototype)" menu group (`docs/layouts/`). Phase 1 made Gus's choice
the All apps page and removed the prototypes. They are still in git at commit `c11d0d6`.

## Gus's choice (2026-12-10)

**D**, with three changes:

- **The table of contents stays.** My suggestion to hide it is dropped.
- **In development goes last,** after the animation. D now runs: apps, then Animations, then
  In development.
- **Apps first, not the animation.** I built the animation-first order as **D2** (the animation,
  then the apps under a new "Apps" heading, then In development). Gus chose D: apps first.

Both pages also drop the note under "Animations" ("A short cartoon of one idea, shown on the
science page it belongs to. It has no guide of its own and uses no real data."). The row already
says *Made-up waves: a cartoon.*, and its second button goes to Seismic waves. Without the note,
D2's first laptop screen shows Quake Locator as well as the animation. D and D2 differ only in
order.

## Phase 1 (2026-12-10): D is the All apps page

- `docs/apps/index.md` is D. The links point within `docs/apps/` again, and the prototype
  footer is gone.
- School Pulse's line keeps "noise records from stations near the schools", which D's short
  line had lost. It has no More, because it has no guide yet.
- The CSS in `docs/stylesheets/extra.css` keeps only D's rules, renamed from the prototype
  prefix `al-`:
    - `app-rows` for the lists;
    - `app-more` for the More box;
    - `app-sr` for the words only screen readers hear.
- `docs/layouts/` and the "Layout options (prototype)" menu group are gone.
- **Tests:**
    - `site-graphics.test.js` reads the rows in `<div class="app-rows">` (and still any grid
      cards), with "row" in its messages.
    - `app-list.test.js` has a new case for the real page's order: In development last runs
      to the end of the page, and links inside a More count.
    - The parser is unchanged.
- **`adding-an-app.md`:**
    - Step 3 gives a row's anatomy: name, picture, one line with its data tag, Open and Guide
      with `aria-label`, then More.
    - It also gives the order: apps, Animations, In development last.
    - Prototypes, prototype tabs, graduating, dropping and "What the tests check" follow suit.
    - "card" becomes "row" wherever it meant All apps. Activity cards keep their name.
- **"card" becomes "row"** in `developers/index.md`, `architecture.md` (the test list) and two
  comments in `tools/figures/site-graphics.mjs`. No graphic changed.
- **`tools/figures/apps-layout-screens.mjs`** now measures only the All apps page, writing to
  a temp folder by default. The record below (`apps-layout/`) stays as Phase 0 left it.

| Option | What it does | Long text |
| --- | --- | --- |
| **A. Index strip** | Picture-and-title tiles at the top (2 rows on a laptop) jump to the full cards, which are unchanged | unchanged |
| **B. Compact cards with More** | The same grid of cards: picture, title, one line, Open and Guide side by side | behind **More** in each card, closed (for prototypes: "More, and what to test") |
| **C. Compact list** | One row per app: small picture, title, one line, Open and Guide on the right | moves to each app's guide |
| **D. Rows with More** (my option; Gus's choice) | C's rows; apps, then Animations, then In development | behind **More** under each row, closed |
| **D2. D, animation first** | D with the animation first, then "Apps", then In development | as D |

The one-line descriptions in B, C and D are new writing, and Gus should check them. Each one starts with the data tag
the page promises (D34): *Real data.*, *Made-up waves: a cartoon.*, *Prototype. Real data.*

## Measurements

From `tools/figures/apps-layout-screens.mjs` (headless Chrome on the built site; numbers in
`apps-layout/measurements.json`). "Screens" counts from the top of the page in viewport heights:
1.0 means the item is just visible on the first screen; 2.5 means two and a half screens down.
A real 1366 × 768 laptop shows about 650 px under the browser's bars, so real counts there are
about 15% higher.

| | Live | A | B | C | D | D2 |
| --- | --- | --- | --- | --- | --- | --- |
| **1366 × 768** apps' names on the first screen (of 9) | 2 | 9 | 4 | 4 | 3 | 2 (the animation and Quake Locator) |
| screens until every app's name has been seen | 5.2 | 0.6 | 3.1 | 2.3 | 2.5 | 2.6 |
| screens until every Open button has been seen | 5.5 | 5.8 | 3.4 | 2.3 | 2.5 | 2.6 |
| whole page | 5.9 | 6.3 | 3.9 | 2.9 | 3.1 | 3.2 |
| whole page with every More open | | | 6.5 | | 5.6 | 5.7 |
| **390 × 844** apps' names on the first screen | 1 | 9 | 2 | 3 | 2 | 1 |
| screens until every app's name has been seen | 6.8 | 0.8 | 4.3 | 2.8 | 3.0 | 3.1 |
| screens until every Open button has been seen | 7.2 | 7.5 | 4.6 | 2.9 | 3.1 | 3.2 |
| whole page | 7.5 | 8.0 | 5.1 | 3.4 | 3.7 | 3.8 |

D's numbers are from the reordered page without the Animations note. The new order alone
changed nothing; dropping the note made D about 0.1 screen shorter.

**Hiding the table of contents (dropped: Gus keeps it).** For the record, hiding the right-hand
table of contents (front matter `hide: [toc]`) widens the text column on a 1366 px screen. The
"names seen" measure (simulated) then drops to C 2.0, D 2.2, D2 2.3, B 3.05, live 4.5. Phones
have no such column. In D2 the table of contents lists three sections: Animations, Apps, In
development.

The phone layouts got one pass only (Gus: phones are low priority for now).

## Screenshots

- `apps-layout/compare-1366.png` and `compare-390.png`: all six pages side by side at the same
  scale, light mode, with a dashed line at each screen height and a red line where the last
  app's name has been seen.
- Whole pages, light and dark, at both widths, for the live page and every option, plus B and D
  with every More open: `apps-layout/<page>-<width>-<light|dark>.jpg`. They are in the
  worktree folder `G:\GIT_Repo\2026_11_Shake-appslayout\planning\apps-layout\`, kept out of git
  (10 MB). They were made by the script as it was at `c11d0d6`. Since Phase 1 the script
  measures only the All apps page (`mkdocs build --strict -d site`, then
  `node tools/figures/apps-layout-screens.mjs`; pictures go to a temp folder).

## What the reader gains and loses

- **A** shows every app at once, and the cards stay as they are. But the page gets longer, and
  reaching an app's Open button still takes one jump, then a scroll. It fixes "see every app"
  but not "too much".
- **B** halves the scrolling and keeps the large pictures (D42) and the card look. The
  description, and for prototypes what to test and send, takes one click on More. Testers have to open
  More to find their instructions.
- **C** is the shortest page: every app is a single row, and the Open button is always beside it.
  The descriptions leave the page, so a teacher who is browsing must open a guide to learn more. The
  pictures are smaller (8rem wide, against about 16rem on a card).
- **D** is nearly as short as C and loses nothing from the page. The description and the testers' notes are one
  click away under each row. It has C's smaller pictures, and a row is a line taller because
  of its More.
- **D2** is D with the animation first. A reader meets the P and S cartoon before the apps, and
  the table of contents gets an "Apps" entry. The cost is small: on a laptop's first screen
  the animation takes the place of two apps (Quake Explorer and Quake Waves), and every app is
  seen 0.1 screen later.

What C would move, and where it already is (checked against the hubs):

| Card text | Already in |
| --- | --- |
| Quake Locator: what you do; "Watch Quake Waves first" | `wave-race.md`: the intro, the At a glance "You will", and the tip box |
| Quake Explorer: four investigations; E in development | `quake-explorer.md`: the intro and the At a glance (with E) |
| Quake Waves: what you see; warm-up; "Watch it on Locating a quake" | `quake-waves.md`: the intro, the At a glance, and the Locating a quake link at line 61 |
| Build a Wiggle: what you do; warm-up; "Use it on Frequencies" | `build-a-wiggle.md`: the intro, the At a glance, and the Frequencies link at line 91 |
| School Pulse: one sentence | stays on the page as its one line (no hub yet) |
| Phone Bench: what it measures; SB 69; Test; Send | `phone-bench.md`: "Why this test", the warning box, `#steps`, `#what-to-send-to-gus` |
| School Shake Viewer: description; HEB example; Test; Send | `shake-viewer.md`: the intro, "What it is for", section 1, `#what-to-try-and-send` |
| Quake Explorer E: description; no card yet | `quake-explorer.md#e` and its warning box |
| **Quake Explorer E: Test and Send** | **nowhere yet.** Phase 1 adds them to `#e`, and E's warning box (which now says "see In development") points to them |
| The P/S animation: what it shows | `theory/waves.md#two-body-waves`, the caption under the embedded animation |

Nothing else is lost.

## Keyboard and screen readers

- **All options:** app titles are bold text, not headings, as on the live page, so a
  screen-reader user moves through the page by list item or by link, not by heading. In B, C and D
  the short "Open" and "Guide" buttons carry full names for screen readers
  (`aria-label="Open Quake Locator"`; the visible word is part of the name, as WCAG asks).
- **A:** the strip is a `nav` landmark ("Jump to an app"), a list of 9 links. After a jump,
  the next Tab continues inside that card (its Open button, or a link in its description first),
  and the card gets an outline.
- **B and D:** each More is a native `details`/`summary`, so it works with no script. Tab reaches it,
  and Enter or Space opens it. A screen reader hears "More about Quake Locator, collapsed"
  (hidden words name the app). It adds 9 Tab stops. Closed text is skipped by Tab and by
  screen readers until it is opened. Chrome, which Chromebooks run, finds text inside a closed More with
  Ctrl+F and opens it. Other browsers are not checked. The site search indexes it either way.
- **C:** the fewest Tab stops: Open and Guide per row, plus "What to test" for prototypes.

## Work to adopt each option (Phase 1)

I tried each option in place of `docs/apps/index.md` and ran `app-list`, `site-graphics`,
`teacher-cards` and `doc-links`:

| | A | B | C | D |
| --- | --- | --- | --- | --- |
| Tests as they are | pass | 1 fails: `site-graphics`' card parser matches `<div class="grid cards"` with its closing quote, so the extra class `al-cards` hides every card | same failure (`al-list`) | same failure (`al-list`) |
| Test change | none needed. Worth adding a check that every card has a strip tile and every tile a card | drop the extra class (scope the CSS another way) or loosen the pattern | loosen the pattern to `/<div class="(?:grid cards\|al-list)\b/` (one line; all 29 tests then pass) | the same one line |
| `app-list.test.js` (every app listed, In development, badge, nav) | unchanged | unchanged | unchanged | unchanged |
| Prototype badge | unchanged: no option touches the apps' top bars. The page says "Prototype." in each prototype's line (A: "prototype" on its tile) | same | same | same |
| Page and CSS | strip and ids on titles; about 20 lines of CSS | rewrite 9 cards; about 30 lines | rewrite as rows; about 25 lines | rows with More; about 45 lines |
| Other pages | none | none | E's Test and Send into `quake-explorer.md#e` | none |
| `adding-an-app.md` step 3 and `#in-development` | add "and a tile in the strip" | card anatomy: one line, Open and Guide, the rest (Test and Send for prototypes) in More | card becomes row; a prototype's Test and Send live in its guide | row with More, Test and Send inside it |
| Snag | each thumb appears twice, so its SVG clip id repeats (it draws fine, but the HTML is invalid until `site-graphics.mjs` makes the strip its own copies) | | | |

`doc-links.test.js`, `teacher-cards.test.js` and the strict build pass in every case. Phase 1
also removes `docs/layouts/`, the menu group and the other options' CSS (all scoped to `al-`
classes in `docs/stylesheets/extra.css`).

**With In development last (D and D2, 2026-12-10).** I tried both in place of the live page with
the one-line change to the test: all 29 tests pass, and the parser still finds exactly the two
prototype guides (Phone Bench, School Shake Viewer) and E. The In development section now runs
to the end of the page, so the data credit falls inside it. That is harmless: its link,
`../theory/stations.md`, is not a guide in `docs/apps/`. Phase 1 should also:

- in `adding-an-app.md`, "What the tests check": the section runs "to the next `## ` heading
  or the end of the page". Also say in step 3 that In development comes last, so nothing that
  links a guide goes after it.
- in `app-list.test.js`, add a case with In development last to the parser test. Its sample
  page now has In development before Animations.
- for D2: step 3's "top grid" becomes the "Apps" section, under the animation.

## Recommendation

*First recommendation (before Gus chose):* D, with the table of contents hidden. C for the
cleanest page; B if the bigger pictures matter more than length; A alone doesn't shorten the
page.

**Gus chose D (2026-12-10).** Between the two orders, I recommend **D: apps first.** This is
the page students and teachers come to for an app, and on a laptop D's first screen shows three
of them. If the animation should greet readers, D2 costs little: two apps leave the first screen,
and every app is seen 0.1 screen later. Either way it is about half the live page's scrolling
(2.5 or 2.6 screens against 5.2), every Open button sits beside its app, and nothing leaves the
page.

## See them live

The All apps page, as adopted:

```
cd G:\GIT_Repo\2026_11_Shake-appslayout
C:\Users\williagp\anaconda3\Scripts\mkdocs.exe serve -a 127.0.0.1:8001
```

Then open http://127.0.0.1:8001/utahshake/apps/ (port 8001, so it doesn't clash with a
`mkdocs serve` already running on main). The dark-mode switch is the sun icon in the header.

The option pages (A, B, C, D, D2 and their index) are at commit `c11d0d6`. To see them again,
check that commit out in a separate worktree and serve it the same way
(`/utahshake/layouts/`).
