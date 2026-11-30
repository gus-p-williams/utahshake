// Screenshots of the School Shake Viewer for its guide (docs/apps/img/sv-*.png).
//
//   cd tools/figures && npm install          (once: puppeteer-core, no browser download)
//   node ../serve.mjs                        (in another terminal: serves docs/ on :8001)
//   node shake-viewer-screens.mjs            (all shots), or name some: node shake-viewer-screens.mjs zoom noise
//   BASE=http://127.0.0.1:8041 node shake-viewer-screens.mjs   for another port
//
// Shots (900 px wide, light theme, a fresh browser profile, so the HEB example notes load):
//   day     sv-day.png     the helicorder of HEB on Tue Nov 17, 2026 with the example notes and
//                          the legend, the pointer on the lunch span reading its note (the "Click
//                          a line to zoom in" label still bold)
//   zoom    sv-zoom.png    the zoom panel: 12:15-12:17 pm, a burst at 12:16:27 that is not in
//                          the USGS catalog (something near the station), trace and spectrogram
//                          with the 1-10 Hz band's edges marked (the trace's filter)
//   notes   sv-notes.png   the notes list with the lunch note selected
//   noise   sv-noise.png   the hourly noise levels of the same day, 5-20 Hz, with the notes
//   school  sv-school.png  the same day from the test folder in the UHSN data layout ("Try the
//                          example"): "not in the test folder" before 5 am, "not published yet"
//                          after 9 pm
// "day", "zoom", "notes" and "noise" read HEB from EarthScope (needs the network); "school" reads
// the bundled test folder. Chrome runs headless with its own temporary profile. The viewport is
// tall enough that nothing scrolls, and shots are taken inside it (captureBeyondViewport: false):
// a shot that scrolls or resizes the page moves the pointer off the plot and hides the note's box.
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = process.env.BASE || 'http://127.0.0.1:8001';
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const SHOTS = ['day', 'zoom', 'notes', 'noise', 'school'];
const wanted = process.argv.length > 2 ? process.argv.slice(2) : SHOTS;
for (const w of wanted) if (!SHOTS.includes(w)) throw new Error(`Unknown shot "${w}"; choose from ${SHOTS.join(', ')}`);
const out = (name) => fileURLToPath(new URL(`../../docs/apps/img/${name}`, import.meta.url));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const dayShown = () => !document.getElementById('day-cards').hidden;

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'uhsn-sv-shots-'));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, userDataDir: profile });
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error('page error:', e.message));
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }]);
  await page.setViewport({ width: 900, height: 4200, deviceScaleFactor: 1.5 });
  const shot = async (selector, name) => {
    await wait(500);
    const b = await (await page.$(selector)).boundingBox();
    await page.screenshot({ path: out(name), clip: { x: b.x, y: b.y, width: b.width, height: b.height }, captureBeyondViewport: false });
    console.log(`wrote docs/apps/img/${name}`);
  };
  /** The middle of a helicorder line (30-minute lines), `minute` minutes into it, in page px. */
  const onLine = async (row, minute) => {
    const b = await (await page.$('#heli')).boundingBox();
    const left = b.width < 560 ? 44 : 70;
    const rowH = b.width < 560 ? 10 : 15;
    return { x: b.x + left + (minute / 30) * (b.width - left - 8), y: b.y + 38 + row * rowH + rowH / 2 };
  };

  if (wanted.some((w) => ['day', 'zoom', 'notes', 'noise'].includes(w))) {
    // the address fills in the choices; nothing loads until "Show the day" is pressed
    await page.goto(`${BASE}/app/shake-viewer/?source=uu&station=UU.HEB&date=2026-11-17`, { waitUntil: 'networkidle0', timeout: 120000 });
    await page.click('#uu-load');
    await page.waitForFunction(dayShown, { timeout: 120000 });
    await wait(500);
    if (wanted.includes('day')) {
      const p = await onLine(22, 22); // 11:22 am, inside the lunch note's span
      await page.mouse.move(p.x, p.y);
      await shot('#day-cards > section', 'sv-day.png');
      await page.mouse.move(1, 1);
    }
    if (wanted.includes('zoom')) {
      // a 2-minute window at 12:16 pm, chosen with the keyboard: line 25 (12:00), 16 minutes in
      await page.select('#heli-filter', 'bp1-10');
      await page.focus('#heli');
      await page.keyboard.press('Home');
      for (let i = 0; i < 24; i++) await page.keyboard.press('ArrowDown');
      for (let i = 0; i < 16; i++) await page.keyboard.press('ArrowRight');
      await page.keyboard.press('Enter');
      await page.select('#zoom-span', '120');
      await page.select('#zoom-filter', 'bp1-10');
      await page.evaluate(() => document.activeElement.blur());
      await shot('#zoom-card', 'sv-zoom.png');
    }
    if (wanted.includes('notes')) {
      await page.$$eval('#notes-list .n-pick', (bs) => bs.find((b) => /lunch/.test(b.textContent)).click());
      await page.evaluate(() => document.activeElement.blur());
      await shot('#notes-card', 'sv-notes.png');
      await page.$$eval('#notes-list .n-pick', (bs) => bs.find((b) => /lunch/.test(b.textContent)).click()); // unselect it again
    }
    if (wanted.includes('noise')) await shot('#day-cards > section:last-child', 'sv-noise.png');
  }

  if (wanted.includes('school')) {
    await page.goto(`${BASE}/app/shake-viewer/`, { waitUntil: 'networkidle0', timeout: 60000 });
    await page.click('#example'); // the example opens from the test folder
    await page.waitForFunction(dayShown, { timeout: 60000 });
    await shot('#day-cards > section', 'sv-school.png');
  }
} finally {
  await browser.close();
  fs.rmSync(profile, { recursive: true, force: true });
}
