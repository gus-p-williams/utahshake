// Every app page must be on the one list of apps, docs/apps/index.md (decision D17), so
// nothing students can open is missing from the menus. An app page is a folder
// docs/app/<name>/ with an index.html, except the shared folders (vendor, js, css, data)
// and redirect stubs: old addresses kept so links keep working, marked in their <head> with
//   <meta name="uhsn-redirect" content="<new address>">
// "On the list" means a Markdown link whose address contains ../app/<name>/
// (for example [Open Quake Locator](../app/wave-race/index.html)).
//
// Prototypes (docs/developers/adding-an-app.md#in-development) are the apps listed in the
// page's "## In development: please test" section (parser: tests/helpers/prototypes.js).
// A prototype app shows the Prototype badge, <span class="badge prototype">, in its top bar,
// and its hub is in mkdocs.yml under Apps › In development. Other apps have neither, so an
// app that graduates must drop the badge and move its menu entry.
// A prototype TAB (one investigation inside a finished app, adding-an-app.md#prototype-tabs) is
// listed in that section by a link with an inv=<tab> query. Its tab button carries the badge,
// marked data-prototype-tab="<tab>", and its hub has a section { #<tab in lower case> } that the
// card links. A finished app shows the badge only for its listed prototype tabs. A prototype STEP
// (Quake Locator's step 4, ?wadati=1) is listed like a tab, by a <step>=1 query; its badge sits
// in the step's heading, <h2 id="tab-<step>">.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { APP_LIST as APP_LIST_URL, lf, markdownLinks, prototypes, sitePrototypes, stripCode } from './helpers/prototypes.js';

const APP_DIR = fileURLToPath(new URL('../docs/app/', import.meta.url));
const APP_LIST = fileURLToPath(APP_LIST_URL);
const MKDOCS = fileURLToPath(new URL('../mkdocs.yml', import.meta.url));
const SHARED = new Set(['vendor', 'js', 'css', 'data']);
const REDIRECT = /<meta\b[^>]*\bname\s*=\s*["']uhsn-redirect["']/i;

/** Names of the folders in `dir` that hold an app page (sorted). */
function appFolders(dir) {
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !SHARED.has(d.name))
    .filter((d) => {
      const page = path.join(dir, d.name, 'index.html');
      return fs.existsSync(page) && !REDIRECT.test(fs.readFileSync(page, 'utf8'));
    })
    .map((d) => d.name)
    .sort();
}

// markdownLinks(md), from tests/helpers/prototypes.js: the addresses of the Markdown links in
// `md` ([text](address) and [ref]: address), ignoring comments and code.

/** Folders in `folders` that no link in `links` points to. */
const unlisted = (folders, links) => folders.filter((name) => !links.some((l) => l.includes(`../app/${name}/`)));

/**
 * The order of the All apps page (docs/developers/adding-an-app.md#app-list): the apps, then
 * Animations, then In development, the last section of apps you can open. Only "## Coming next"
 * (planned apps with no guide yet) may follow In development; it comes last, and it has nothing
 * to open: no Open buttons (.md-button) and no links to app pages (../app/). Returns the
 * problems found ([] if none). Comments and code are ignored.
 */
function orderProblems(md) {
  const lines = stripCode(md).split('\n');
  const heads = [];
  lines.forEach((line, i) => {
    const m = /^##\s+(.*?)\s*(?:\{[^}]*\})?\s*$/.exec(line);
    if (m) heads.push({ i, name: m[1] });
  });
  const isNext = (h) => /^Coming next$/i.test(h.name);
  const problems = [];
  const dev = heads.findIndex((h) => /^In development\b/i.test(h.name));
  if (dev >= 0) {
    for (const h of heads.slice(dev + 1).filter((x) => !isNext(x))) {
      problems.push(`"## ${h.name}" comes after In development: only "## Coming next" may follow it`);
    }
  }
  const next = heads.findIndex(isNext);
  if (next >= 0) {
    if (next < heads.length - 1) problems.push('"## Coming next" must be the last section of the page');
    const body = lines.slice(heads[next].i, heads[next + 1]?.i ?? lines.length).join('\n');
    if (/\bmd-button\b/.test(body) || markdownLinks(body).some((l) => l.includes('../app/'))) {
      problems.push('"## Coming next" has an Open button or a link to an app page: a planned app has nothing to open yet ' +
        '(when it does, move it up to In development or the list at the top)');
    }
  }
  return problems;
}

/** Does `html` show the Prototype badge (an element with classes "badge" and "prototype")?
 *  With `topbarOnly`, only inside <header class="topbar">…</header>. HTML comments don't count. */
function hasPrototypeBadge(html, { topbarOnly = false } = {}) {
  let text = html.replace(/<!--[\s\S]*?-->/g, '');
  if (topbarOnly) {
    text = /<header\b[^>]*\bclass\s*=\s*["'][^"']*\btopbar\b[^"']*["'][^>]*>([\s\S]*?)<\/header>/i.exec(text)?.[1] ?? '';
  }
  return [...text.matchAll(/\bclass\s*=\s*(["'])(.*?)\1/g)]
    .some((m) => { const cls = m[2].split(/\s+/); return cls.includes('badge') && cls.includes('prototype'); });
}

/** The Prototype badges in `html` (comments ignored), each as { tab }: its data-prototype-tab value, or null. */
function prototypeBadges(html) {
  const text = html.replace(/<!--[\s\S]*?-->/g, '');
  return [...text.matchAll(/<[a-z][a-z0-9]*\b([^>]*)>/gi)]
    .filter((m) => {
      const cls = /\bclass\s*=\s*(["'])(.*?)\1/.exec(m[1])?.[2].split(/\s+/) ?? [];
      return cls.includes('badge') && cls.includes('prototype');
    })
    .map((m) => ({ tab: /\bdata-prototype-tab\s*=\s*["']([^"']*)["']/.exec(m[1])?.[1] ?? null }));
}

/** The inside of the tab button (or a prototype step's heading, h2/h3) with id "tab-<tab>" in `html`, or null. */
function tabButton(html, tab) {
  const re = new RegExp(`<(button|h2|h3)\\b[^>]*\\bid\\s*=\\s*["']tab-${tab}["'][^>]*>([\\s\\S]*?)</\\1>`, 'i');
  return re.exec(html.replace(/<!--[\s\S]*?-->/g, ''))?.[2] ?? null;
}

/** Hub slugs in mkdocs.yml's nav under Apps › In development (null if there is no such group). */
function navInDevelopment(yml) {
  const indent = (l) => /^ */.exec(l)[0].length;
  /** The lines nested under the first line matching `re` (blank lines and comments dropped). */
  const nested = (lines, re) => {
    const i = lines?.findIndex((l) => re.test(l)) ?? -1;
    if (i < 0) return null;
    const out = [];
    for (const l of lines.slice(i + 1)) {
      if (!l.trim() || /^\s*#/.test(l)) continue;
      if (indent(l) <= indent(lines[i])) break;
      out.push(l);
    }
    return out;
  };
  const group = nested(nested(nested(lf(yml).split('\n'), /^nav:\s*$/), /^\s*- Apps:\s*$/), /^\s*- In development:\s*$/);
  return group && [...new Set(group.map((l) => /\bapps\/([a-z0-9-]+)\.md\b/.exec(l)?.[1]).filter(Boolean))].sort();
}

// --- Unit checks on a made-up tree -----------------------------------------------------------
test('folder scan: app pages only (no shared folders, redirect stubs or folders without a page)', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uhsn-app-list-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const put = (rel, text = '<!DOCTYPE html><title>x</title>') => {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), text);
  };
  put('index.html', '<meta name="uhsn-redirect" content="../apps/">'); // the old launcher: a file, not a folder
  put('zeta-app/index.html');
  put('alpha-app/index.html');
  put('old-name/index.html', '<head><meta charset="utf-8">\n  <meta name="uhsn-redirect" content="../alpha-app/">');
  put('vendor/index.html');
  put('css/app.css', '');
  put('js/alpha-app/app.js', '');
  put('data/samples/x/event.json', '{}');
  put('notes/readme.txt', '');
  assert.deepEqual(appFolders(dir), ['alpha-app', 'zeta-app']);
});

test('list check: a Markdown link containing ../app/<name>/ counts; comments, code and look-alikes do not', () => {
  const md = [
    '[Open Quake Locator](../app/wave-race/index.html){ .md-button }',
    '[ref]: ../app/ref-app/',
    '<!-- [Hidden](../app/hidden/index.html) -->',
    '```', '[In code](../app/in-code/)', '```',
    'Inline `[x](../app/inline/)` code.',
    '[Similar](../app/wave-race-2/index.html)',
    'Plain text ../app/plain/ is not a link.',
  ].join('\n');
  const links = markdownLinks(md);
  assert.deepEqual(unlisted(['wave-race', 'ref-app', 'hidden', 'in-code', 'inline', 'plain', 'wave-race-2'], links),
    ['hidden', 'in-code', 'inline', 'plain']);
  assert.deepEqual(unlisted(['wave-race'], ['../app/wave-race-2/index.html']), ['wave-race']);
});

test('prototype check: links in the In development section are prototypes; the top grid and Animations are not', () => {
  const md = [
    '# All apps', '',
    'See [In development](#in-development).', '',
    '<div class="grid cards" markdown>', '',
    '- **Top app**', '',
    '    [Open Top app](../app/top-app/index.html){ .md-button .md-button--primary }', '',
    '    [Top app guide](top-app.md)', '',
    '</div>', '',
    '## In development: please test { #in-development }', '',
    'Send what you find to Gus.', '',
    '<div class="grid cards" markdown>', '',
    '- **Proto app**', '',
    '    *Prototype, being tested.*', '',
    '    [Open Proto app](../app/proto-app/index.html){ .md-button .md-button--primary }', '',
    '    [Proto app guide](proto-app.md) · [Its science](../theory/waves.md#two-body-waves)', '',
    '<!-- [Hidden](../app/hidden-proto/index.html) [Hidden guide](hidden-proto.md) -->',
    '```', '## Not a heading in code', '[In code](../app/in-code/)', '```', '',
    '### A subheading stays in the section', '',
    '[Proto two](../app/proto-two/index.html)', '',
    '</div>', '',
    '## Animations', '',
    '[Open the animation](../app/cartoon/index.html){ .md-button }', '',
    '[Cartoon notes](cartoon.md)',
  ];
  // Windows checkouts have CRLF line endings; both must parse the same.
  for (const md2 of [md.join('\n'), md.join('\r\n')]) {
    assert.deepEqual(prototypes(md2), { apps: ['proto-app', 'proto-two'], hubs: ['proto-app'], tabs: [], guides: [] });
    // Prototypes still count as listed for the app-list check, like every other card.
    assert.deepEqual(unlisted(['top-app', 'proto-app', 'proto-two', 'cartoon', 'hidden-proto', 'in-code'], markdownLinks(md2)),
      ['hidden-proto', 'in-code']);
  }
  // No section, no prototypes.
  assert.deepEqual(prototypes(md.slice(0, md.indexOf('</div>')).join('\n')), { apps: [], hubs: [], tabs: [], guides: [] });
});

test('prototype check: In development as the last section runs to the end of the page, More boxes included', () => {
  // A page with no Coming next: the apps, Animations, then In development last.
  const md = [
    '# All apps', '',
    '<div class="app-rows" markdown>', '',
    '- **Top app**', '',
    '    [Open](../app/top-app/index.html){ .md-button } [Guide](top-app.md){ .md-button }', '',
    '    ??? app-more "More<span class=\'app-sr\'> about Top app</span>"', '',
    '        A warm-up for [Proto app](proto-app.md).', '',
    '</div>', '',
    '## Animations', '',
    '<div class="app-rows" markdown>', '',
    '- **Cartoon**', '',
    '    [Open](../app/cartoon/index.html){ .md-button } [Seismic waves](../theory/waves.md#two-body-waves){ .md-button }', '',
    '</div>', '',
    '## In development: please test { #in-development }', '',
    '<div class="app-rows" markdown>', '',
    '- **Proto app**', '',
    '    [Open](../app/proto-app/index.html){ .md-button } [Guide](proto-app.md){ .md-button }', '',
    '    ??? app-more "More, and what to test<span class=\'app-sr\'> on Proto app</span>"', '',
    '        **Test:** on a laptop. [Its science](../theory/waves.md)', '',
    '- **Big App E: How big?**', '',
    '    [Open](../app/big-app/index.html?event=x1&inv=E){ .md-button } [Guide](big-app.md#e){ .md-button }', '',
    '</div>', '',
    '*Data: see [Our stations and data](../theory/stations.md).*',
  ].join('\n');
  assert.deepEqual(prototypes(md), {
    apps: ['proto-app'], hubs: ['proto-app'], tabs: [{ app: 'big-app', tab: 'E' }], guides: ['big-app#e'],
  });
  assert.deepEqual(unlisted(['top-app', 'cartoon', 'proto-app', 'big-app'], markdownLinks(md)), []);
  assert.deepEqual(orderProblems(md), []);
});

test('order check: only Coming next may follow In development; it comes last and has nothing to open', () => {
  const page = (...sections) => ['# All apps', '', '- **Top app**', '', '    [Open](../app/top-app/index.html){ .md-button }', '',
    ...sections.flat()].join('\n');
  const animations = ['## Animations', '', '- **Cartoon**', '', '    [Open](../app/cartoon/index.html){ .md-button }', ''];
  const dev = ['## In development: please test { #in-development }', '', '- **Proto app**', '',
    '    [Open](../app/proto-app/index.html){ .md-button } [Guide](proto-app.md){ .md-button }', ''];
  const next = ['## Coming next { #coming-next }', '', '<div class="app-rows" markdown>', '', '- **Planned**', '',
    '    --8<-- "img/graphics/thumb-planned.svg"', '',
    '    *Real data.* What it will do. Unlike [Proto app](proto-app.md); a preview on [Plots](../theory/plots.md#carpet).', '',
    '</div>', '', '*Data: see [Our stations and data](../theory/stations.md).*'];

  // The real page's order: apps, Animations, In development, Coming next.
  const good = page(animations, dev, next);
  assert.deepEqual(orderProblems(good), []);
  // In development stops at Coming next: links there are not prototypes.
  assert.deepEqual(prototypes(good), { apps: ['proto-app'], hubs: ['proto-app'], tabs: [], guides: [] });
  // Coming next with no In development, or nothing after In development, is fine too.
  assert.deepEqual(orderProblems(page(animations, next)), []);
  assert.deepEqual(orderProblems(page(animations, dev)), []);
  // A subheading inside Coming next is not a section; code is ignored.
  assert.deepEqual(orderProblems(page(animations, dev, next, ['', '### More plans', '', '```', '## Animations', '```'])), []);

  // Animations after In development.
  assert.equal(orderProblems(page(dev, animations, next)).length, 1);
  assert.match(orderProblems(page(dev, animations, next))[0], /"## Animations" comes after In development/);
  // Coming next not last.
  assert.match(orderProblems(page(animations, next, dev)).join('\n'), /must be the last section/);
  // Something to open under Coming next: a button, or a link to an app page.
  const withButton = page(animations, dev, [...next, '', '[Open](../app/planned/index.html){ .md-button }']);
  assert.match(orderProblems(withButton).join('\n'), /has an Open button or a link to an app page/);
  const withLink = page(animations, dev, [...next, '', 'Try the [demo](../app/planned/).']);
  assert.match(orderProblems(withLink).join('\n'), /has an Open button or a link to an app page/);
});

test('the All apps page keeps its order: only Coming next follows In development, with nothing to open', () => {
  assert.deepEqual(orderProblems(fs.readFileSync(APP_LIST, 'utf8')), []);
});

test('prototype tab check: an app link with inv=<tab> names a tab, and <hub>.md#<anchor> its guide, not a hub', () => {
  const md = [
    '## In development: please test { #in-development }', '',
    '- **Big App E: How big?**', '',
    '    [Open E](../app/big-app/index.html?event=x1&inv=E){ .md-button }', '',
    '    [E in the Big App guide](big-app.md#e)', '',
    '- **Proto app**', '',
    '    [Open Proto app](../app/proto-app/index.html)', '',
    '    [Proto app guide](proto-app.md)', '',
    '## Animations',
  ].join('\n');
  assert.deepEqual(prototypes(md), {
    apps: ['proto-app'], hubs: ['proto-app'], tabs: [{ app: 'big-app', tab: 'E' }], guides: ['big-app#e'],
  });
  // Each badge says which tab it belongs to; the tab button is found by its id.
  const html = '<nav><button id="tab-D">D</button><button type="button" id="tab-E" role="tab">E ' +
    '<span class="badge prototype" data-prototype-tab="E">Prototype</span></button></nav>' +
    '<p><span class="badge prototype">Prototype</span></p><!-- <span class="badge prototype"> -->';
  assert.deepEqual(prototypeBadges(html), [{ tab: 'E' }, { tab: null }]);
  assert.match(tabButton(html, 'E'), /data-prototype-tab="E"/);
  assert.equal(tabButton(html, 'D'), 'D');
  assert.equal(tabButton(html, 'F'), null);
});

test('prototype step check: an app link with <step>=1 names a step, found by its heading', () => {
  const md = [
    '## In development: please test { #in-development }', '',
    '- **Big App step 4**', '',
    '    [Open](../app/big-app/index.html?source=sample&event=x1&step4=1){ .md-button }', '',
    '    [Guide](big-app.md#step4)', '',
    '- **Not a step**', '',
    '    [Open](../app/other-app/index.html?n=10)', '',
    '## Animations',
  ].join('\n');
  assert.deepEqual(prototypes(md), {
    apps: ['other-app'], hubs: [], tabs: [{ app: 'big-app', tab: 'step4' }], guides: ['big-app#step4'],
  });
  const html = '<section><h2 id="tab-step4"><span class="step">4</span> Step four ' +
    '<span class="badge prototype" data-prototype-tab="step4">Prototype</span></h2></section>';
  assert.match(tabButton(html, 'step4'), /data-prototype-tab="step4"/);
});

test('badge check: the Prototype badge counts in the top bar, not in comments or elsewhere when topbarOnly', () => {
  const bar = (h1) => `<header class="topbar">\n  <div class="brand"><h1>${h1}</h1></div>\n</header>\n<main></main>`;
  assert.equal(hasPrototypeBadge(bar('X <span class="badge prototype" title="t">Prototype</span>'), { topbarOnly: true }), true);
  assert.equal(hasPrototypeBadge(bar("X <span class='prototype badge'>Prototype</span>"), { topbarOnly: true }), true);
  assert.equal(hasPrototypeBadge(bar('X <!-- <span class="badge prototype">Prototype</span> -->')), false);
  assert.equal(hasPrototypeBadge(bar('X <span class="badge live">Live data</span>')), false);
  assert.equal(hasPrototypeBadge(bar('X <span class="badge-prototype">P</span>')), false);
  const outside = bar('X') + '\n<p><span class="badge prototype">Prototype</span></p>';
  assert.equal(hasPrototypeBadge(outside, { topbarOnly: true }), false);
  assert.equal(hasPrototypeBadge(outside), true);
});

test('nav check: hubs nested under nav › Apps › In development', () => {
  const yml = [
    'validation:', '  nav:', '    omitted_files: warn', '  - In development:', '      - X: apps/not-nav.md',
    'nav:', '  - Home: index.md', '  - Apps:', '      - apps/index.md', '      - Top: apps/top-app.md',
    '      - In development:', '          # a comment', '          - Proto: apps/proto-app.md', '',
    '          - Two: apps/proto-two.md', '  - Teachers:', '      - In development:', '          - T: apps/teachers-only.md',
  ].join('\r\n');
  assert.deepEqual(navInDevelopment(yml), ['proto-app', 'proto-two']);
  assert.equal(navInDevelopment('nav:\n  - Apps:\n      - Top: apps/top-app.md\n'), null);
});

// --- The real site ------------------------------------------------------------------------------
test('every app page in docs/app/ is linked from docs/apps/index.md', (t) => {
  const folders = appFolders(APP_DIR);
  t.diagnostic(`app pages: ${folders.join(', ')}`);
  assert.ok(folders.includes('wave-race'), 'the folder scan found no wave-race folder: is APP_DIR right?');
  const missing = unlisted(folders, markdownLinks(fs.readFileSync(APP_LIST, 'utf8')));
  assert.deepEqual(missing, [], missing.map((name) => `docs/app/${name}/ is not on docs/apps/index.md: add a card ` +
    `with a link to ../app/${name}/index.html (or, if the folder only forwards to a new address, mark its page ` +
    'with <meta name="uhsn-redirect" content="…">)').join('\n'));
});

test('prototype apps (In development on All apps) show the Prototype badge in their top bar; no other app does', (t) => {
  const folders = appFolders(APP_DIR);
  const { apps } = sitePrototypes();
  t.diagnostic(`prototype apps: ${apps.join(', ') || 'none'}`);
  for (const name of apps) {
    assert.ok(folders.includes(name), `the In development section of docs/apps/index.md links ../app/${name}/, ` +
      `which is not an app page in docs/app/`);
  }
  for (const name of folders) {
    const html = fs.readFileSync(path.join(APP_DIR, name, 'index.html'), 'utf8');
    if (apps.includes(name)) {
      assert.ok(hasPrototypeBadge(html, { topbarOnly: true }), `docs/app/${name}/index.html is a prototype (In development ` +
        'on docs/apps/index.md): put <span class="badge prototype">Prototype</span> in the h1 of its <header class="topbar">');
    } else {
      // A finished app may show the badge only for its prototype tabs, each badge saying which.
      const tabs = sitePrototypes().tabs.filter((x) => x.app === name).map((x) => x.tab);
      for (const b of prototypeBadges(html)) {
        assert.ok(b.tab && tabs.includes(b.tab), `docs/app/${name}/index.html shows the Prototype badge` +
          (b.tab ? ` for tab ${b.tab}, which is not listed` : ' without data-prototype-tab="<tab>"') + ' in the In ' +
          'development section of docs/apps/index.md: drop the badge (it graduated) or list its card there');
      }
    }
  }
});

test('prototype tabs: listed with their guide section, badged on their tab button, inside a finished app', (t) => {
  const { apps, tabs, guides } = sitePrototypes();
  t.diagnostic(`prototype tabs: ${tabs.map((x) => `${x.app}#${x.tab}`).join(', ') || 'none'}`);
  for (const { app, tab } of tabs) {
    const where = `the In development card for ${app}, tab ${tab}`;
    assert.ok(appFolders(APP_DIR).includes(app), `${where}: docs/app/${app}/ is not an app page`);
    assert.ok(!apps.includes(app), `${where}: ${app} is also listed as a whole prototype app; list it one way`);
    const html = fs.readFileSync(path.join(APP_DIR, app, 'index.html'), 'utf8');
    const button = tabButton(html, tab);
    assert.ok(button !== null, `${where}: docs/app/${app}/index.html has no <button id="tab-${tab}">`);
    assert.ok(prototypeBadges(button).some((b) => b.tab === tab), `${where}: put <span class="badge prototype" ` +
      `data-prototype-tab="${tab}">Prototype</span> in its <button id="tab-${tab}">`);
    const anchor = tab.toLowerCase();
    assert.ok(guides.includes(`${app}#${anchor}`), `${where}: link its guide section, ${app}.md#${anchor}, in the card`);
    const hub = lf(fs.readFileSync(fileURLToPath(new URL(`../docs/apps/${app}.md`, import.meta.url)), 'utf8'));
    assert.match(hub, new RegExp(`^#+ .*\\{ #${anchor} \\}`, 'm'), `docs/apps/${app}.md: no section { #${anchor} } for tab ${tab}`);
  }
});

test('prototype hubs are in mkdocs.yml under Apps › In development, and no other hub is', (t) => {
  const { hubs } = sitePrototypes();
  const nav = navInDevelopment(fs.readFileSync(MKDOCS, 'utf8'));
  t.diagnostic(`prototype hubs: ${hubs.join(', ') || 'none'}; nav Apps › In development: ${nav?.join(', ') ?? 'no group'}`);
  if (hubs.length) assert.ok(nav, 'mkdocs.yml: add a group "- In development:" under nav › Apps for the prototype hubs');
  for (const slug of hubs) {
    assert.ok(nav.includes(slug), `apps/${slug}.md is linked from the In development section of docs/apps/index.md: ` +
      `list it in mkdocs.yml under Apps › In development (link only a prototype's own guide in that section)`);
  }
  for (const slug of nav ?? []) {
    assert.ok(hubs.includes(slug), `mkdocs.yml lists apps/${slug}.md under Apps › In development, but the In development ` +
      `section of docs/apps/index.md does not link ${slug}.md: if the app graduated, move its menu entry up into Apps`);
  }
});
