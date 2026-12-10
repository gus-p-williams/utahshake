// JupyterLite check: open notebook 1 in the BUILT site's /lab/ in headless Chrome, run every
// cell in the browser's own Python (Pyodide), and check its numbers, as a student's
// Chromebook would. Part of the integration checklist, next to tools/site-check.mjs.
//
//   C:/Users/williagp/anaconda3/Scripts/mkdocs build --strict -d site
//   python tools/notebooks/build_lite.py site/lab
//   node tools/notebooks/lite-check.mjs [site] [options]
//
// Options:
//   --block-usgs        make earthquake.usgs.gov unreachable: the notebook must use its saved copy
//   --slow              throttle to about a busy school network and a slow computer
//                       (10 Mbit/s, 40 ms, CPU 4x slower): an estimate, not a Chromebook
//   --twice             reload once more and time a second visit (Python comes from the cache)
//   --screenshot <png>  save a picture of the page after the run
//   --notebook <name>   another notebook from tools/notebooks/lite-contents.json
//
// After the last cell it runs the same probe as tools/notebooks/check.py
// (tools/notebooks/probes/<notebook>.py) and checks the facts in tools/notebooks/expected.json
// inside the browser's Python. Fails (exit 1) on a cell error, a fact that differs on the saved
// copy (live: a warning), a live run that fell back to the saved copy when USGS was not
// blocked (a warning: USGS may be down), or a request to a host outside ALLOWED, the list on
// Teachers › Before class.
//
// Needs puppeteer-core (once: cd tools/figures && npm install) and Google Chrome (CHROME= if it
// is not in the default place). Chrome runs with its own temporary profile.
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const puppeteer = createRequire(path.join(ROOT, 'tools/figures/package.json'))('puppeteer-core');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
// Hosts the browser may contact besides our own site (Teachers › Before class lists them).
const ALLOWED = ['cdn.jsdelivr.net', 'pypi.org', 'files.pythonhosted.org', 'earthquake.usgs.gov'];

const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const opt = (f) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : null; };
const positional = args.filter((a, i) => !a.startsWith('--') && !['--screenshot', '--notebook'].includes(args[i - 1]));
const SITE = path.resolve(positional[0] || path.join(ROOT, 'site'));
const NOTEBOOK = opt('--notebook') || 'aftershock-lab.ipynb';
const lite = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/notebooks/lite-contents.json'), 'utf8')).files;
if (!lite.includes(NOTEBOOK)) { console.error(`${NOTEBOOK} is not in tools/notebooks/lite-contents.json`); process.exit(2); }
if (!fs.existsSync(path.join(SITE, 'lab', 'files', NOTEBOOK))) {
  console.error(`No JupyterLite build with ${NOTEBOOK} at ${path.join(SITE, 'lab')}. Run python tools/notebooks/build_lite.py ${path.join(SITE, 'lab')} first.`);
  process.exit(2);
}
const probe = fs.readFileSync(path.join(ROOT, 'tools/notebooks/probes', NOTEBOOK.replace(/\.ipynb$/, '.py')), 'utf8');
const facts = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/notebooks/expected.json'), 'utf8'))[NOTEBOOK].facts;
const factsCode = `${probe}
import json as _j2
_facts = _j2.loads(r'''${JSON.stringify(facts)}''')
_bad = []
for _f in _facts:
    try:
        _now = _f["template"].format(**_values)
    except Exception as _e:
        _now = "cannot fill: " + repr(_e)
    if _now != _f["text"]:
        _bad.append([_f["template"], _now, _f["text"]])
print("UHSN_FACTS " + _j2.dumps(_bad))
`;

// A static server for the built site (the Service Worker JupyterLite needs works on 127.0.0.1).
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.ipynb': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.ico': 'image/x-icon', '.wasm': 'application/wasm', '.woff': 'font/woff', '.woff2': 'font/woff2',
  '.csv': 'text/csv', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain', '.whl': 'application/zip' };
const server = http.createServer((req, res) => {
  let f = path.join(SITE, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!f.startsWith(SITE) || !fs.existsSync(f)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const BASE = `http://127.0.0.1:${server.address().port}`;

const problems = [];
const warnings = [];
const t0 = Date.now();
const mark = (s) => console.log(`${((Date.now() - t0) / 1000).toFixed(1).padStart(6)} s  ${s}`);
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'uhsn-lite-check-'));
const browser = await puppeteer.launch({
  executablePath: CHROME, headless: true, userDataDir: profile,
  args: ['--no-first-run', '--no-default-browser-check',
    ...(flag('--block-usgs') ? ['--host-resolver-rules=MAP earthquake.usgs.gov 127.0.0.1:9'] : [])],
});
const bytes = {};
const hosts = new Set();
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1366, height: 900 });
  const SLOW = { offline: false, latency: 40, downloadThroughput: 10e6 / 8, uploadThroughput: 5e6 / 8 };
  const track = async (session) => {
    const urls = new Map();
    await session.send('Network.enable').catch(() => {});
    if (flag('--slow')) {
      await session.send('Network.emulateNetworkConditions', SLOW).catch(() => {});
      await session.send('Emulation.setCPUThrottlingRate', { rate: 4 }).catch(() => {});
    }
    session.on('Network.requestWillBeSent', (e) => {
      urls.set(e.requestId, e.request.url);
      if (/^https?:/.test(e.request.url)) hosts.add(new URL(e.request.url).host);
    });
    // Worker requests often report encodedDataLength 0: take the largest of it, the bytes
    // received and the Content-Length header.
    const got = {};
    const len = {};
    session.on('Network.responseReceived', (e) => {
      const h = Object.fromEntries(Object.entries(e.response.headers).map(([k, v]) => [k.toLowerCase(), v]));
      len[e.requestId] = Number(h['content-length'] || 0);
    });
    session.on('Network.dataReceived', (e) => { got[e.requestId] = (got[e.requestId] || 0) + e.encodedDataLength; });
    session.on('Network.loadingFinished', (e) => {
      const u = urls.get(e.requestId);
      if (!u || !/^https?:/.test(u)) return;
      const h = u.startsWith(BASE) ? 'our site' : new URL(u).host;
      bytes[h] = (bytes[h] || 0) + Math.max(e.encodedDataLength, got[e.requestId] || 0, len[e.requestId] || 0);
    });
  };
  await track(await page.createCDPSession());
  page.on('workercreated', (w) => { track(w.client).catch(() => {}); });
  page.on('dialog', (d) => d.accept().catch(() => {}));

  const url = `${BASE}/lab/notebooks/index.html?path=${NOTEBOOK}`;
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.waitForFunction(() => window.jupyterapp?.shell?.currentWidget?.sessionContext,
    { timeout: 300000, polling: 500 });
  mark('notebook open');
  await new Promise((r) => setTimeout(r, 2000));
  if (await page.$('.jp-Dialog')) {
    problems.push(`a dialog asked something when the notebook opened: ${await page.$eval('.jp-Dialog', (d) => d.innerText.slice(0, 160).replace(/\n/g, ' | '))}`);
    await page.click('.jp-Dialog .jp-mod-accept');
  }
  const kernelReady = () => page.waitForFunction(() => {
    const k = window.jupyterapp?.shell?.currentWidget?.sessionContext?.session?.kernel;
    return k && k.status === 'idle';
  }, { timeout: 600000, polling: 500 });
  await kernelReady();
  mark(`Python ready (kernel ${await page.evaluate(() => window.jupyterapp.shell.currentWidget.sessionContext.session.kernel.name)})`);
  await page.evaluate(() => window.jupyterapp.commands.execute('notebook:run-all-cells'));
  await page.waitForFunction(() => {
    const w = window.jupyterapp.shell.currentWidget;
    const cells = w.content.model.cells;
    for (let i = 0; i < cells.length; i++) {
      const c = cells.get(i);
      if (c.type === 'code' && c.executionCount == null) return false;
    }
    return w.sessionContext.session.kernel.status === 'idle';
  }, { timeout: 1200000, polling: 1000 });
  mark('every cell run');

  const outputs = await page.evaluate(() => {
    const cells = window.jupyterapp.shell.currentWidget.content.model.cells;
    const r = [];
    for (let i = 0; i < cells.length; i++) {
      const c = cells.get(i);
      if (c.type !== 'code') continue;
      for (const o of c.toJSON().outputs) {
        if (o.output_type === 'stream') r.push({ i, kind: o.name, text: [].concat(o.text).join('') });
        else if (o.output_type === 'error') r.push({ i, kind: 'error', text: `${o.ename}: ${o.evalue}` });
        else r.push({ i, kind: Object.keys(o.data || {}).join('+') });
      }
    }
    return r;
  });
  for (const o of outputs) if (o.kind === 'error') problems.push(`cell ${o.i}: ${o.text}`);
  const printed = outputs.filter((o) => o.kind === 'stdout').map((o) => o.text).join('');
  console.log(printed.split('\n').filter((l) => /^(Python|Got|Before|Most common|b = |   p = |Inside|Average|Biggest|Gap|Could not|The USGS)/.test(l)).map((l) => '         | ' + l).join('\n'));
  const plots = outputs.filter((o) => o.kind.includes('image/png')).length;
  const nb = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/notebooks', NOTEBOOK), 'utf8'));
  const tagged = nb.cells.filter((c) => c.metadata?.uhsn?.figure).length;  // the plots the hub page shows
  if (plots < tagged) problems.push(`only ${plots} plots were drawn; the notebook has ${tagged} figure cells`);

  const text = await page.evaluate(async (code) => {
    const kernel = window.jupyterapp.shell.currentWidget.sessionContext.session.kernel;
    let out = '';
    const future = kernel.requestExecute({ code });
    future.onIOPub = (msg) => {
      if (msg.header.msg_type === 'stream') out += msg.content.text;
      if (msg.header.msg_type === 'error') out += `\nERROR ${msg.content.ename}: ${msg.content.evalue}\n`;
    };
    await future.done;
    return out;
  }, factsCode);
  const line = (tag) => text.split('\n').find((l) => l.startsWith(tag));
  if (!line('UHSN_CHECK ') || !line('UHSN_FACTS ')) {
    problems.push(`the probe did not finish: ${text.slice(-400)}`);
  } else {
    const values = JSON.parse(line('UHSN_CHECK ').slice(11));
    const bad = JSON.parse(line('UHSN_FACTS ').slice(11));
    console.log(`         | data: ${values.live ? 'live from the USGS' : 'the saved copy'}; ${facts.length - bad.length} of ${facts.length} facts as on the pages`);
    if (flag('--block-usgs') && values.live) problems.push('USGS was blocked, yet the notebook says it got the list live');
    if (!flag('--block-usgs') && !values.live) warnings.push('the notebook could not reach the USGS and used the saved copy (is USGS down?)');
    for (const [tpl, now, want] of bad) {
      const msg = `${tpl} gives "${now}", the pages say "${want}"`;
      (values.live ? warnings : problems).push(msg + (values.live ? ' (live data: a catalog revision?)' : ''));
    }
  }
  if (opt('--screenshot')) { await page.screenshot({ path: path.resolve(opt('--screenshot')) }); mark(`screenshot ${opt('--screenshot')}`); }

  if (flag('--twice')) {
    const t1 = Date.now();
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.jupyterapp?.shell?.currentWidget?.sessionContext, { timeout: 300000, polling: 500 });
    await kernelReady();
    console.log(`second visit: Python ready after ${((Date.now() - t1) / 1000).toFixed(1)} s`);
  }
} catch (err) {
  problems.push(`stopped: ${err.message.split('\n')[0]}`);
} finally {
  await browser.close();
  server.close();
  fs.rmSync(profile, { recursive: true, force: true });
}

const outside = [...hosts].filter((h) => !h.startsWith('127.0.0.1') && !ALLOWED.includes(h));
for (const h of outside) problems.push(`contacted ${h}, which is not in the allowlist on Teachers › Before class`);
const total = Object.values(bytes).reduce((a, b) => a + b, 0);
console.log('downloaded (MB, compressed):', Object.entries(bytes).sort((a, b) => b[1] - a[1])
  .map(([h, b]) => `${h} ${(b / 1e6).toFixed(1)}`).join(', '), `| total ${(total / 1e6).toFixed(1)}`);
for (const w of warnings) console.log('WARNING: ' + w);
if (problems.length) {
  console.log(`${problems.length} problem(s):\n  ` + problems.join('\n  '));
  process.exit(1);
}
console.log(`${NOTEBOOK} runs in JupyterLite. No problems found.`);
