// The site's Python notebooks (docs/notebooks/*.ipynb; docs/developers/notebooks.md). These
// checks need no Python: tools/notebooks/check.py runs the notebooks themselves (in CI), and
// tools/notebooks/lite-check.mjs runs notebook 1 in the browser.
//  - Hygiene: no stored outputs; never Raspberry Shake's servers; the first cell's headings; the
//    data credit in the first and last cells; no names asked for; %pip pins match requirements.txt.
//  - Saved copies: every fallback address names a file that is in docs/notebooks/data/.
//  - Figures: each tagged plotting cell has its picture in docs/apps/img/, and its hub shows it.
//  - Pins: requirements.txt (docs and Binder) and the CI tools pinned with ==; Binder's Python.
//  - Key numbers: tools/notebooks/expected.json's texts appear on the hub pages and in the
//    notebooks (check.py makes sure the notebooks still give them).
//  - Links: ../lab/ links open a notebook that JupyterLite carries; Colab, Binder and GitHub
//    links name files that exist; each hub has the run buttons its notebook needs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lf, markdownLinks } from './helpers/prototypes.js';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const at = (...p) => path.join(ROOT, ...p);
const read = (...p) => lf(fs.readFileSync(at(...p), 'utf8'));
const NB_DIR = 'docs/notebooks';
const HOW = 'See docs/developers/notebooks.md.';

const NOTEBOOKS = fs.readdirSync(at(NB_DIR)).filter((f) => f.endsWith('.ipynb')).sort();
const nb = Object.fromEntries(NOTEBOOKS.map((f) => [f, JSON.parse(read(NB_DIR, f))]));
const src = (cell) => (Array.isArray(cell.source) ? cell.source.join('') : cell.source);
const cellsOf = (f, type) => nb[f].cells.filter((c) => !type || c.cell_type === type);
const allText = (f) => nb[f].cells.map(src).join('\n');
const flat = (s) => s.replace(/\s+/g, ' ');
const EXPECTED = JSON.parse(read('tools/notebooks/expected.json'));
const LITE = JSON.parse(read('tools/notebooks/lite-contents.json')).files;
const liteNotebooks = LITE.filter((f) => f.endsWith('.ipynb'));

function filesUnder(dir) {
  if (!fs.existsSync(at(dir))) return [];
  return fs.readdirSync(at(dir), { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? filesUnder(`${dir}/${d.name}`) : [`${dir}/${d.name}`]);
}
function pins(file) {
  return read(file).split('\n').map((l) => l.replace(/#.*/, '').trim()).filter(Boolean);
}
const pinMap = (file) => Object.fromEntries(pins(file).map((l) => l.split('==')));

test('there are notebooks, each with its numbers in expected.json and a probe', () => {
  assert.ok(NOTEBOOKS.length >= 2, `found ${NOTEBOOKS.length} notebooks in ${NB_DIR}`);
  for (const f of NOTEBOOKS) {
    assert.ok(EXPECTED[f], `${f} has no entry in tools/notebooks/expected.json. ${HOW}`);
    assert.ok(fs.existsSync(at('tools/notebooks/probes', f.replace('.ipynb', '.py'))), `${f}: no probe in tools/notebooks/probes/`);
  }
  for (const k of Object.keys(EXPECTED).filter((k) => k.endsWith('.ipynb'))) {
    assert.ok(NOTEBOOKS.includes(k), `expected.json names ${k}, which is not in ${NB_DIR}`);
  }
});

test('notebooks are saved without outputs', () => {
  for (const f of NOTEBOOKS) {
    for (const c of cellsOf(f, 'code')) {
      assert.deepEqual(c.outputs, [], `${f}: cell ${c.id} has stored outputs (clear them before saving)`);
      assert.equal(c.execution_count, null, `${f}: cell ${c.id} has an execution count (clear outputs)`);
    }
  }
});

test('nothing in the notebooks, their data or tools points at Raspberry Shake servers', () => {
  const files = [...filesUnder(NB_DIR), ...filesUnder('tools/notebooks'), ...filesUnder('binder')]
    .filter((f) => !/\.(mseed|png)$/.test(f));
  for (const f of files) {
    // raspberryshake.org (FDSN, StationView) and raspishake.org (their CAPS/SeedLink servers)
    assert.doesNotMatch(read(f), /raspberryshake|raspishake/i, `${f} mentions a Raspberry Shake server (constraint 1: never their servers)`);
  }
});

test('each notebook opens with the standard first cell and credits its data', () => {
  for (const f of NOTEBOOKS) {
    const md = cellsOf(f, 'markdown');
    const first = src(nb[f].cells[0]);
    assert.equal(nb[f].cells[0].cell_type, 'markdown', `${f}: the first cell must be text`);
    assert.match(first, /^# \S/, `${f}: the first cell starts with the title (# ...)`);
    for (const h of ['Who it is for', 'Time', 'What you need', 'What you hand in', 'How to run it', 'Data']) {
      assert.ok(first.includes(`**${h}`), `${f}: the first cell needs **${h}** (planning/plan-notebooks.md section 6)`);
    }
    const last = src(md.at(-1));
    for (const [name, text] of [['first', first], ['last', last]]) {
      assert.ok(text.includes('doi:10.7914/SN/UU'), `${f}: the ${name} text cell must credit UU (doi:10.7914/SN/UU), constraint 5`);
    }
    const code = cellsOf(f, 'code').map(src).join('\n');
    if (/earthquake\.usgs\.gov/.test(code)) assert.match(first + last, /ComCat/, `${f} uses the USGS: credit ComCat in its first and last cells`);
    if (/EARTHSCOPE|service\.earthscope\.org|"IRIS"/.test(code)) assert.match(first, /EarthScope/, `${f} uses EarthScope: say so in the first cell`);
    assert.match(allText(f), /Do not type your name/, `${f}: the answer sheet says not to type a name (constraint 2)`);
  }
});

test('%pip installs in the notebooks use the pinned versions', () => {
  const pinned = pinMap(`${NB_DIR}/requirements.txt`);
  for (const f of NOTEBOOKS) {
    for (const m of allText(f).matchAll(/^\s*[%!]pip install([^\n]*)/gm)) {
      const pkgs = m[1].split(/\s+/).filter((w) => w && !w.startsWith('-'));
      assert.ok(pkgs.length, `${f}: empty pip install`);
      for (const p of pkgs) {
        const [name, ver] = p.split('==');
        assert.ok(ver, `${f}: pip install ${p} has no pinned version`);
        assert.equal(pinned[name], ver, `${f}: pip install ${p}, but ${NB_DIR}/requirements.txt pins ${name}==${pinned[name]}`);
      }
    }
  }
});

test('the notebooks in JupyterLite need nothing that the browser cannot run', () => {
  for (const f of LITE) assert.ok(fs.existsSync(at(NB_DIR, f)), `lite-contents.json names ${f}, which is not in ${NB_DIR}`);
  for (const f of liteNotebooks) {
    const code = cellsOf(f, 'code').map(src).join('\n');
    assert.doesNotMatch(code, /^\s*(import|from)\s+obspy\b/m, `${f} is in JupyterLite but imports ObsPy, which Pyodide lacks`);
    assert.doesNotMatch(code, /[%!]pip install/, `${f} is in JupyterLite: it must not need pip`);
  }
});

test('saved-copy addresses name files that are in docs/notebooks/data/', () => {
  const SITE = 'https://gus-p-williams.github.io/utahshake/';
  const RAW = /^https:\/\/raw\.githubusercontent\.com\/gus-p-williams\/utahshake\/(main|notebooks-v\d+)\/docs\//;
  for (const f of NOTEBOOKS) {
    const code = cellsOf(f, 'code').map(src).join('\n');
    const urls = [...code.matchAll(/"(https:\/\/(?:gus-p-williams\.github\.io|raw\.githubusercontent\.com)\/[^"]+)"/g)].map((m) => m[1]);
    assert.ok(urls.some((u) => u.startsWith(SITE)) && urls.some((u) => RAW.test(u)),
      `${f}: the saved copy needs a fallback on our site and on GitHub (Colab has no data folder)`);
    for (const u of urls) {
      const rel = u.startsWith(SITE) ? u.slice(SITE.length) : u.replace(RAW, '');
      assert.ok(rel.startsWith('notebooks/data/'), `${f}: ${u} is not in docs/notebooks/data/`);
      assert.ok(fs.existsSync(at('docs', rel)), `${f}: ${u} names docs/${rel}, which does not exist`);
    }
    // a folder address is completed by the names the notebook asks for
    if (urls.some((u) => u.endsWith('/'))) {
      const names = [...code.matchAll(/saved_file\(\s*"([^"]+)"/g)].map((m) => m[1]);
      for (const name of names) assert.ok(fs.existsSync(at(NB_DIR, 'data', name)), `${f}: saved_file("${name}") is not in ${NB_DIR}/data/`);
    }
    const local = [...code.matchAll(/"(data\/[^"]+\.[a-z]+)"/g)].map((m) => m[1]);
    for (const p of local) assert.ok(fs.existsSync(at(NB_DIR, p)), `${f}: "${p}" is not in ${NB_DIR}/`);
  }
  assert.deepEqual(filesUnder(NB_DIR).filter((f) => f.endsWith('.md')), [],
    'no Markdown in docs/notebooks/: MkDocs would make it a page (strict build fails); provenance lives in docs/developers/notebooks.md');
});

test("each tagged plotting cell has its picture, and its hub page shows it", () => {
  const made = new Set();
  for (const f of NOTEBOOKS) {
    const page = read(EXPECTED[f].page);
    for (const c of nb[f].cells) {
      const fig = c.metadata?.uhsn?.figure;
      if (!fig) continue;
      assert.equal(c.cell_type, 'code', `${f}: figure tag ${fig} on a text cell`);
      made.add(`${fig}.png`);
      assert.ok(fs.existsSync(at('docs/apps/img', `${fig}.png`)), `${f}: docs/apps/img/${fig}.png is missing; run python tools/notebooks/figures.py`);
      assert.ok(page.includes(`img/${fig}.png`), `${EXPECTED[f].page} does not show img/${fig}.png`);
    }
  }
  const prefixes = new Set([...made].map((n) => n.split('-')[0]));
  for (const png of fs.readdirSync(at('docs/apps/img')).filter((n) => prefixes.has(n.split('-')[0]) && n.endsWith('.png'))) {
    assert.ok(made.has(png), `docs/apps/img/${png} has no tagged notebook cell (left over?)`);
  }
});

test('versions are pinned, and Binder matches the notebooks', () => {
  for (const file of [`${NB_DIR}/requirements.txt`, 'binder/requirements.txt', 'tools/notebooks/requirements-ci.txt']) {
    for (const l of pins(file)) assert.match(l, /^[A-Za-z0-9_.-]+==[0-9][0-9A-Za-z.]*$/, `${file}: "${l}" is not pinned with ==`);
  }
  assert.deepEqual(pinMap('binder/requirements.txt'), pinMap(`${NB_DIR}/requirements.txt`),
    'binder/requirements.txt must list the same pins as docs/notebooks/requirements.txt');
  const py = read('binder/runtime.txt').trim();
  assert.match(py, /^python-3\.\d+$/, 'binder/runtime.txt names a Python version, e.g. python-3.12');
  for (const wf of ['.github/workflows/pages.yml', '.github/workflows/notebooks.yml']) {
    if (!fs.existsSync(at(wf))) continue;
    for (const m of read(wf).matchAll(/python-version:\s*['"]?([0-9.]+)/g)) {
      assert.equal(`python-${m[1]}`, py, `${wf} uses Python ${m[1]}, but binder/runtime.txt says ${py}`);
    }
  }
  // CI's constraints file holds the same pins (docs/developers/notebooks.md#updating-the-pins)
  const CON = 'tools/notebooks/constraints-ci.txt';
  const norm = (n) => n.toLowerCase().replace(/[-_.]+/g, '-');
  const con = Object.fromEntries(Object.entries(pinMap(CON)).map(([n, v]) => [norm(n), v]));
  for (const file of [`${NB_DIR}/requirements.txt`, 'tools/notebooks/requirements-ci.txt']) {
    for (const [n, v] of Object.entries(pinMap(file))) {
      assert.equal(con[norm(n)], v, `${CON} has ${n} ${con[norm(n)] ?? 'missing'}, but ${file} pins ${v}: remake it with uv pip compile`);
    }
  }
  assert.match(read(CON), new RegExp(`--python-version ${py.replace('python-', '').replace('.', '\\.')}\\b`),
    `${CON} was not made for ${py}`);
});

test("expected.json's key numbers appear on the hub pages and in the notebooks", () => {
  for (const f of NOTEBOOKS) {
    const { page, facts } = EXPECTED[f];
    const where = { page: flat(read(page)), notebook: flat(allText(f)) };
    assert.ok(facts.length >= 5, `${f}: expected.json has only ${facts.length} facts`);
    for (const fact of facts) {
      assert.ok(fact.template && typeof fact.text === 'string', `${f}: a fact needs a template and its text`);
      for (const w of fact.in) {
        assert.ok(where[w] !== undefined, `${f}: unknown place "${w}" for ${fact.text}`);
        assert.ok(where[w].includes(flat(fact.text)), `${f}: "${fact.text}" is not in the ${w === 'page' ? page : 'notebook'}. ${HOW}#when-a-number-changes`);
      }
    }
  }
});

// Every link on the site's pages (Markdown and raw HTML) that leads to a notebook.
function siteLinks() {
  const out = [];
  for (const file of filesUnder('docs').filter((f) => f.endsWith('.md'))) {
    const md = read(file);
    const hrefs = [...md.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    for (const l of [...markdownLinks(md), ...hrefs]) out.push({ file, l });
  }
  return out;
}

test('links into JupyterLite open a notebook that it carries', () => {
  const lab = siteLinks().filter(({ l }) => /(^|\/)lab\//.test(l));
  assert.ok(lab.length >= 2, 'the site should link JupyterLite at least from the hub and All apps');
  for (const { file, l } of lab) {
    const m = /^(?:\.\.\/)+lab\/notebooks\/index\.html\?path=([^&#]+)$/.exec(l);
    assert.ok(m, `${file}: ${l} should be ../lab/notebooks/index.html?path=<notebook> (JupyterLite's notebook view)`);
    assert.ok(liteNotebooks.includes(m[1]), `${file}: ${l} opens ${m[1]}, which tools/notebooks/lite-contents.json does not put into JupyterLite`);
    const target = path.join(path.dirname(at(file)), l.split('?')[0]);
    assert.ok(fs.existsSync(target), `${file}: ${l} does not resolve to docs/lab/notebooks/index.html`);
  }
  // docs/lab/ holds only the placeholder that tools/notebooks/build_lite.py replaces
  assert.deepEqual(filesUnder('docs/lab'), ['docs/lab/notebooks/index.html']);
  assert.match(read('docs/lab/notebooks/index.html'), /uhsn-lite-placeholder/);
});

test('Colab, Binder and GitHub links name files that exist, and notebooks open on one tag', () => {
  const REF = '(main|notebooks-v\\d+)';
  const kinds = [
    ['Colab', new RegExp(`^https://colab\\.research\\.google\\.com/github/gus-p-williams/utahshake/blob/${REF}/(.+)$`)],
    ['Binder', new RegExp(`^https://mybinder\\.org/v2/gh/gus-p-williams/utahshake/${REF}\\?urlpath=lab/tree/(.+)$`)],
    ['GitHub', new RegExp(`^https://github\\.com/gus-p-williams/utahshake/blob/${REF}/(.+)$`)],
  ];
  let seen = 0;
  const tags = new Set();
  for (const { file, l } of siteLinks()) {
    for (const [kind, re] of kinds) {
      if (!l.includes(kind === 'Colab' ? 'colab.research' : kind === 'Binder' ? 'mybinder.org' : 'github.com/gus-p-williams/utahshake/blob')) continue;
      const m = re.exec(l);
      assert.ok(m, `${file}: ${kind} link ${l} is not in the expected form (docs/developers/notebooks.md#links)`);
      const target = decodeURIComponent(m[2].split(/[?#]/)[0]);
      assert.ok(fs.existsSync(at(target)), `${file}: ${kind} link names ${target}, which does not exist`);
      if (target.startsWith('docs/notebooks/') || kind === 'Binder') {
        // a tag, so that the hub page's numbers match the notebook that opens (#links)
        assert.match(m[1], /^notebooks-v\d+$/, `${file}: ${kind} link to ${target} should name the tag notebooks-vN, not ${m[1]}`);
        tags.add(m[1]);
      }
      seen++;
    }
  }
  assert.ok(seen >= 4, `only ${seen} Colab/Binder/GitHub links found`);
  assert.ok(tags.size <= 1, `notebook links name different tags (${[...tags].join(', ')}): use the newest everywhere`);
});

test('each hub page has the run buttons its notebook needs', () => {
  for (const f of NOTEBOOKS) {
    const page = EXPECTED[f].page;
    const md = read(page);
    const links = [...markdownLinks(md), ...[...md.matchAll(/href="([^"]+)"/g)].map((m) => m[1])];
    const has = (re) => links.some((l) => re.test(l));
    const esc = f.replace(/[.]/g, '\\.');
    assert.ok(has(new RegExp(`^\\.\\./notebooks/${esc}$`)), `${page}: no Download link to ../notebooks/${f}`);
    assert.match(md, new RegExp(`\\(\\.\\./notebooks/${esc}\\)\\{[^}]*download=`), `${page}: the Download button needs a download attribute`);
    assert.ok(has(new RegExp(`colab\\.research\\.google\\.com/.+/docs/notebooks/${esc}$`)), `${page}: no Open in Colab link`);
    if (liteNotebooks.includes(f)) {
      assert.ok(has(new RegExp(`lab/notebooks/index\\.html\\?path=${esc}$`)), `${page}: ${f} runs in JupyterLite, so link it first`);
    } else {
      assert.ok(has(new RegExp(`mybinder\\.org/.+docs/notebooks/${esc}$`)), `${page}: ${f} needs Python with ObsPy: link Binder`);
      assert.ok(!has(/lab\/notebooks\/index\.html/), `${page}: ${f} is not in JupyterLite, so no browser button`);
    }
    for (const credit of ['doi:10.7914/SN/UU', 'EarthScope']) {
      if (credit === 'EarthScope' && !/EarthScope/.test(src(nb[f].cells[0]))) continue;
      assert.ok(md.includes(credit), `${page}: credit ${credit} (constraint 5)`);
    }
    if (/ComCat/.test(src(nb[f].cells[0]))) assert.match(md, /ComCat/, `${page}: credit USGS ComCat (constraint 5)`);
    assert.doesNotMatch(md, /adult testers/i, `${page}: say "being tested" (D38)`);
  }
});
