// The app's own iasp91 P time for Sand Point at SGU (teleseism.js + the bundled table).
import { readFileSync } from 'node:fs';
const REPO = process.argv[2] ?? '/mnt/user-data/uploads/2026_11_Shake';
const T = await import(`${REPO}/docs/app/js/lib/teleseism.js`);
const table = JSON.parse(readFileSync(`${REPO}/docs/app/data/traveltimes-iasp91.json`, 'utf8'));
const ev = JSON.parse(readFileSync(`${REPO}/docs/app/data/samples/qe-sand-point/event.json`, 'utf8'));
const st = JSON.parse(readFileSync(`${REPO}/docs/app/data/samples/qe-sand-point/stations.json`, 'utf8')).find((s) => s.sta === 'SGU');
const deg = T.distanceDeg(st.lat, st.lon, ev.lat, ev.lon);
console.log(JSON.stringify({ deg, ...T.bodyWaveTimes(table, deg, ev.depthKm) }));
