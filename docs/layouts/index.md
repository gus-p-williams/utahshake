# Layout options for All apps (prototype)

The [All apps](../apps/index.md) page shows every app as a card with a picture, a data line
and a long description, so you have to scroll to see every app. These pages show other ways to
lay it out. Each one lists the same apps, with the same pictures and links, as the live page.
The live page is unchanged.

**Gus chose D (2026-12-10).** The table of contents stays, and In development goes last, after
the animation. D2 is the same page with the animation first.

| Option | What changes | Long text |
| --- | --- | --- |
| [A. Index strip](a-index-strip.md) | Small picture-and-title tiles at the top jump to the full cards below, which are unchanged. | Unchanged |
| [B. Compact cards with More](b-more.md) | The same cards with one line each, Open and Guide side by side. | Behind **More** (closed) in each card |
| [C. Compact list](c-list.md) | One row per app: picture, title, one line, Open and Guide. | Moves to each app's guide |
| [D. Rows with More](d-rows-more.md) | C's rows: the apps, then the animation, then In development. | Behind **More** (closed) under each row |
| [D2. D, animation first](d2-animation-first.md) | D with the animation first, then the apps, then In development. | As D |

How far you scroll, in screen heights, until every app's name has been on screen (the first
screen is 1.0), measured at 1366 × 768 and 390 × 844:

| | Live page | A | B | C | D | D2 |
| --- | --- | --- | --- | --- | --- | --- |
| Laptop, 1366 px: names seen | 5.2 | 0.6 | 3.1 | 2.3 | 2.5 | 2.6 |
| Laptop, 1366 px: Open buttons seen | 5.5 | 5.8 | 3.4 | 2.3 | 2.5 | 2.6 |
| Phone, 390 px: names seen | 6.8 | 0.8 | 4.3 | 2.8 | 3.0 | 3.1 |

*Prototype pages for session D18-apps-layout (Phase 0). The comparison and the
recommendation are in `planning/apps-layout.md` on the `apps-layout` branch.*
