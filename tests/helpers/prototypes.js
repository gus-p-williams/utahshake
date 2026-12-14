// Shared by tests/app-list.test.js and tests/teacher-cards.test.js (not a test file itself:
// `npm test` runs only tests/**/*.test.js).
//
// Prototypes are the apps in the "## In development: please test" section of the All apps
// page, docs/apps/index.md (docs/developers/adding-an-app.md#in-development). In that section,
// a link containing ../app/<slug>/ names a prototype app page, and a link to <slug>.md (a page
// next to index.md, that is, an app hub) names a prototype hub. The section runs from its
// heading to the next "# " or "## " heading. HTML comments and code are ignored.
//
// A prototype TAB is one investigation inside a finished app (Quake Explorer's E;
// docs/developers/adding-an-app.md#prototype-tabs). Its card links the app page with an inv=<tab>
// query (../app/quake-explorer/index.html?event=…&inv=E): that names the tab, not a prototype
// app. Its guide is a section of the app's hub (quake-explorer.md#e), not a prototype hub, so
// it needs no menu entry of its own. A prototype STEP (Quake Locator's step 4, D49) works the
// same way, switched on by its own <step>=1 query (…/wave-race/index.html?…&wadati=1): its "tab"
// is the step's name (wadati), and its guide the hub section wave-race.md#wadati.
import fs from 'node:fs';

export const APP_LIST = new URL('../../docs/apps/index.md', import.meta.url);

/** Files may have Windows line endings (CRLF) on checkout; the parsers expect \n. */
export const lf = (s) => s.replace(/\r\n/g, '\n');

/** `md` without HTML comments, fenced code blocks and inline code (fence lines become empty). */
export function stripCode(md) {
  let fence = '';
  return lf(md).replace(/<!--[\s\S]*?-->/g, '').split('\n').map((line) => {
    const f = /^[ \t>]*(`{3,}|~{3,})/.exec(line)?.[1];
    if (fence) { if (f && f[0] === fence[0] && f.length >= fence.length) fence = ''; return ''; }
    if (f) { fence = f; return ''; }
    return line.replace(/(`+).+?\1/g, '');
  }).join('\n');
}

/** Addresses of the Markdown links in `md` ([text](address) and [ref]: address), ignoring comments and code. */
export function markdownLinks(md) {
  return [...stripCode(md).matchAll(/\]\(\s*<?([^\s)>]+)|^ {0,3}\[[^\]\n]+\]:\s*<?([^\s>]+)/gm)].map((m) => m[1] ?? m[2]);
}

/** The "## In development" section of `md`, comments and code removed ('' if there is none). */
export function inDevelopmentSection(md) {
  const lines = stripCode(md).split('\n');
  const i = lines.findIndex((l) => /^##\s+In development\b/i.test(l));
  if (i < 0) return '';
  const end = lines.findIndex((l, j) => j > i && /^#{1,2}\s/.test(l));
  return lines.slice(i, end < 0 ? undefined : end).join('\n');
}

const uniqueSorted = (xs) => [...new Set(xs.filter(Boolean))].sort();

/**
 * The prototypes listed in the All apps page `md`: { apps: app folder slugs, hubs: hub slugs,
 * tabs: [{app, tab}] prototype tabs inside finished apps, guides: ["<hub slug>#<anchor>"] the
 * hub sections those tabs link as their guides }.
 */
export function prototypes(md) {
  const links = markdownLinks(inDevelopmentSection(md));
  const appLinks = links.map((l) => ({ l, app: /\.\.\/app\/([a-z0-9-]+)\//.exec(l)?.[1] })).filter((x) => x.app);
  const tabs = new Map();
  for (const { l, app } of appLinks) {
    const tab = tabOf(l);
    if (tab) tabs.set(`${app}#${tab}`, { app, tab });
  }
  return {
    apps: uniqueSorted(appLinks.filter(({ l }) => !tabOf(l)).map(({ app }) => app)),
    hubs: uniqueSorted(links.map((l) => /^(?:\.\/)?([a-z0-9-]+)\.md$/.exec(l)?.[1])
      .filter((slug) => slug !== 'index')),
    tabs: [...tabs.values()].sort((a, b) => `${a.app}#${a.tab}`.localeCompare(`${b.app}#${b.tab}`)),
    guides: uniqueSorted(links.map((l) => /^(?:\.\/)?([a-z0-9-]+)\.md#([a-z0-9-]+)$/.exec(l))
      .map((m) => m && `${m[1]}#${m[2]}`)),
  };
}

/** The inv=<tab> in an app link's query (a prototype tab), or the <step> of a <step>=1 (a
 * prototype step), or null. */
function tabOf(link) {
  return /[?&]inv=([A-Za-z0-9]+)/.exec(link)?.[1] ?? /[?&]([a-z][a-z0-9-]*)=1(?=[&#]|$)/.exec(link)?.[1] ?? null;
}

/** The prototypes on the real All apps page. */
export const sitePrototypes = () => prototypes(fs.readFileSync(APP_LIST, 'utf8'));
