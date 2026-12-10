// Measure and screenshot the All apps page (docs/apps/index.md) in headless Chrome, at
// 1366×768 and 390×844, light and dark. Run it after adding an app to see how long the page has
// grown.
//
//   C:/Users/williagp/anaconda3/Scripts/mkdocs build --strict -d site
//   node tools/figures/apps-layout-screens.mjs [site] [out]   (defaults: site/, <temp>/uhsn-apps-layout/)
//
// Session D18-apps-layout used it to compare four prototype layouts of the page; Gus chose the
// rows with More (2026-12-10). Those pages, this script as it was then, and the results are in
// git at commit c11d0d6; the comparison is planning/apps-layout.md, with its pictures and
// numbers in planning/apps-layout/ (the default out folder is elsewhere, so they stay as they
// are).
//
// It records, in <out>/measurements.json, for each width:
//  - titlesSeen: how many apps' names are on the first screen, without scrolling;
//  - screensToSeeAll: the bottom of the last app's name, in screen heights from the top of the
//    page (1.0 = it just fits on the first screen; 2.5 = two and a half screens down);
//  - screensToOpenAll: the same for the last app's Open button;
//  - pageScreens: the whole page, in screen heights; pageScreensAllOpen: with every More open.
// An app's "name" is its bold title. Closed "More" boxes are not counted. Screenshots:
// <out>/<page>-<width>-<light|dark>.jpg (whole page), <out>/<page>-<width>-light-more-open.jpg,
// and <out>/compare-<width>.png with a line at each screen height.
// Needs puppeteer-core (cd tools/figures && npm install) and Google Chrome (or set CHROME=).
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const puppeteer = createRequire(path.join(ROOT, 'tools/figures/package.json'))('puppeteer-core');
const SITE = path.resolve(process.argv[2] || path.join(ROOT, 'site'));
const OUT = path.resolve(process.argv[3] || path.join(os.tmpdir(), 'uhsn-apps-layout'));
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const PAGES = [
  { key: 'apps', label: 'All apps', url: '/apps/' },
];
const SIZES = [[1366, 768], [390, 844]];
// The nine entries of All apps: names as the pages show them, and the address of each Open button.
const APPS = [
  { name: 'Quake Locator', titles: ['Quake Locator'], open: '/app/wave-race/(index\\.html)?$' },
  { name: 'Quake Explorer', titles: ['Quake Explorer'], open: '/app/quake-explorer/(index\\.html)?$' },
  { name: 'Quake Waves', titles: ['Quake Waves'], open: '/app/quake-waves/(index\\.html)?$' },
  { name: 'Build a Wiggle', titles: ['Build a Wiggle'], open: '/app/build-a-wiggle/(index\\.html)?$' },
  { name: 'School Pulse', titles: ['School Pulse'], open: null }, // coming soon: no Open button
  { name: 'Phone Bench', titles: ['Phone Bench'], open: '/app/phone-bench/(index\\.html)?$' },
  { name: 'School Shake Viewer', titles: ['School Shake Viewer'], open: '/app/shake-viewer/(index\\.html)?$' },
  { name: 'Quake Explorer E', titles: ['Quake Explorer E: How big was it?', 'Quake Explorer E'], open: '[?&]inv=E\\b' },
  { name: 'P/S motion animation', titles: ['How P and S waves move rock'], open: '/app/wave-motion/(index\\.html)?$' },
];
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.xml': 'application/xml', '.woff2': 'font/woff2' };

if (!fs.existsSync(path.join(SITE, 'sitemap.xml'))) {
  console.error(`No built site at ${SITE}. Run mkdocs build first.`);
  process.exit(2);
}
fs.mkdirSync(OUT, { recursive: true });

const server = http.createServer((req, res) => {
  let f = path.join(SITE, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!f.startsWith(SITE) || !fs.existsSync(f)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const BASE = `http://127.0.0.1:${server.address().port}`;

/** Runs in the page: where each app's name and Open button are, in page pixels. */
function measure(apps) {
  const article = document.querySelector('article');
  const visible = (el) => el.getClientRects().length > 0 && !el.closest('details:not([open]) > :not(summary)');
  const bottom = (el) => el.getBoundingClientRect().bottom + scrollY;
  const norm = (s) => s.replace(/\s+/g, ' ').trim();
  const names = [...article.querySelectorAll('strong')].filter(visible);
  const links = [...article.querySelectorAll('a[href]')].filter(visible);
  const rows = apps.map((a) => {
    const t = names.find((el) => a.titles.includes(norm(el.textContent)));
    const o = a.open && links.find((el) => new RegExp(a.open).test(el.href));
    return { name: a.name, title: t ? Math.round(bottom(t)) : null, open: o ? Math.round(bottom(o)) : null };
  });
  return {
    H: innerHeight,
    header: document.querySelector('.md-header')?.offsetHeight ?? 0,
    pageHeight: document.documentElement.scrollHeight,
    rows,
  };
}

const r2 = (x) => Math.round(x * 100) / 100;
const results = [];
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'uhsn-apps-layout-'));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, userDataDir: profile });
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error(`script error on ${page.url().slice(0, 80)}: ${e.message.split('\n')[0]}`));
  for (const [w, h] of SIZES) {
    await page.setViewport({ width: w, height: h });
    for (const p of PAGES) {
      for (const scheme of ['light', 'dark']) {
        await page.goto(BASE + p.url, { waitUntil: 'networkidle2', timeout: 60000 });
        if (scheme === 'dark') await page.evaluate(() => document.body.setAttribute('data-md-color-scheme', 'slate'));
        await page.evaluate(() => document.fonts.ready);
        if (scheme === 'light') {
          const m = await page.evaluate(measure, APPS);
          const missing = m.rows.filter((r) => r.title === null).map((r) => r.name);
          if (missing.length) console.error(`${p.key} ${w}px: names not found: ${missing.join(', ')}`);
          const titles = m.rows.map((r) => r.title).filter((y) => y !== null);
          const opens = m.rows.map((r) => r.open).filter((y) => y !== null);
          results.push({
            page: p.key, label: p.label, width: w, height: h, header: m.header,
            titlesSeen: titles.filter((y) => y <= h).length,
            screensToSeeAll: r2(Math.max(...titles) / h),
            screensToOpenAll: r2(Math.max(...opens) / h),
            pageScreens: r2(m.pageHeight / h),
            pageHeight: m.pageHeight,
            rows: m.rows,
          });
        }
        await page.screenshot({ path: path.join(OUT, `${p.key}-${w}-${scheme}.jpg`), fullPage: true, type: 'jpeg', quality: 80 });
        if (scheme === 'light') {
          const res = results.at(-1);
          // Every "More" open: how long the page gets when a reader opens them all.
          const n = await page.evaluate(() => {
            const ds = document.querySelectorAll('article details.app-more');
            ds.forEach((d) => { d.open = true; });
            return ds.length;
          });
          if (n) {
            res.pageScreensAllOpen = r2((await page.evaluate(() => document.documentElement.scrollHeight)) / h);
            await page.screenshot({ path: path.join(OUT, `${p.key}-${w}-light-more-open.jpg`), fullPage: true, type: 'jpeg', quality: 80 });
            await page.evaluate(() => document.querySelectorAll('article details.app-more').forEach((d) => { d.open = false; }));
          }
        }
        console.log(`${p.key} ${w}px ${scheme}`);
      }
    }
  }
  fs.writeFileSync(path.join(OUT, 'measurements.json'), JSON.stringify(results, null, 2) + '\n');

  // Side-by-side comparison, light mode: one column per page, a line at each screen height,
  // and a red line where the last app's name has been seen.
  for (const [w, h] of SIZES) {
    const cols = PAGES.map((p) => {
      const m = results.find((x) => x.page === p.key && x.width === w);
      const img = fs.readFileSync(path.join(OUT, `${p.key}-${w}-light.jpg`)).toString('base64');
      return { p, m, img };
    });
    const colW = w > 1000 ? 250 : 150;
    const scale = colW / w;
    const tallest = Math.max(...cols.map((c) => c.m.pageHeight)) * scale;
    const lines = (c) => {
      let s = '';
      for (let k = 1; k * h < c.m.pageHeight; k++) {
        s += `<div class="ln" style="top:${k * h * scale}px"><span>${k}</span></div>`;
      }
      const all = c.m.screensToSeeAll * h * scale;
      return s + `<div class="all" style="top:${all}px"></div>`;
    };
    const html = `<!DOCTYPE html><meta charset="utf-8"><style>
      body { margin: 0; padding: 16px; font: 13px system-ui, sans-serif; color: #222; background: #fff; }
      h1 { font-size: 16px; margin: 0 0 4px; } p { margin: 0 0 12px; color: #555; }
      .row { display: flex; gap: 22px; align-items: flex-start; }
      .col { width: ${colW}px; } .col b { display: block; height: 34px; }
      .shot { position: relative; width: ${colW}px; border: 1px solid #bbb; }
      .shot img { display: block; width: ${colW}px; }
      .ln { position: absolute; left: -6px; right: -6px; border-top: 2px dashed #1d4ed8; }
      .ln span { position: absolute; left: -16px; top: -9px; font-size: 11px; color: #1d4ed8; }
      .all { position: absolute; left: -6px; right: -6px; border-top: 3px solid #c0262d; }
      </style><h1>All apps at ${w}×${h}: same scale</h1>
      <p>Blue dashed lines: each screen height (${h} px). Red line: the last app's name has been seen.
      Under each name: apps on the first screen; screens to see every app; whole page.</p>
      <div class="row" style="height:${tallest + 60}px">${cols.map((c) => `<div class="col"><b>${c.p.label}<br>
      <span style="font-weight:400">${c.m.titlesSeen} of ${APPS.length} · ${c.m.screensToSeeAll} · ${c.m.pageScreens}</span></b>
      <div class="shot"><img src="data:image/jpeg;base64,${c.img}">${lines(c)}</div></div>`).join('')}</div>`;
    await page.setViewport({ width: cols.length * (colW + 22) + 40, height: 800 });
    await page.setContent(html, { waitUntil: 'load' });
    await page.screenshot({ path: path.join(OUT, `compare-${w}.png`), fullPage: true });
    console.log(`compare-${w}.png`);
  }
} finally {
  await browser.close();
  server.close();
  fs.rmSync(profile, { recursive: true, force: true });
}

for (const r of results) {
  console.log(`${r.label.padEnd(24)} ${String(r.width).padStart(4)}px  first screen ${r.titlesSeen}/${APPS.length}  ` +
    `see all ${r.screensToSeeAll}  open all ${r.screensToOpenAll}  page ${r.pageScreens}` +
    (r.pageScreensAllOpen ? `  (all More open: ${r.pageScreensAllOpen})` : ''));
}
console.log(`Pictures and measurements.json in ${OUT}`);
