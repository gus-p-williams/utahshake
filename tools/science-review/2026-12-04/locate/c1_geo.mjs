// Check 1a: geo.js vs an independent spherical implementation (Vincenty-form
// great-circle formula with atan2, and spherical azimuth) at many random pairs.
// Writes c1_geo_js.json for the Python ellipsoid comparison.
import fs from 'node:fs';
import { distanceKm, azimuthDeg, destination, localProjection } from
  '/mnt/user-data/uploads/2026_11_Shake/docs/app/js/lib/geo.js';

const R = 6371.0;
const rad = Math.PI / 180;
// Independent: spherical "Vincenty" great-circle (well conditioned everywhere).
function gcIndep(la1, lo1, la2, lo2) {
  const p1 = la1 * rad, p2 = la2 * rad, dl = (lo2 - lo1) * rad;
  const num = Math.hypot(Math.cos(p2) * Math.sin(dl),
    Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl));
  const den = Math.sin(p1) * Math.sin(p2) + Math.cos(p1) * Math.cos(p2) * Math.cos(dl);
  return R * Math.atan2(num, den);
}
// Independent azimuth via 3-D vectors: north/east components of the direction to p2.
function azIndep(la1, lo1, la2, lo2) {
  const v = (la, lo) => [Math.cos(la * rad) * Math.cos(lo * rad), Math.cos(la * rad) * Math.sin(lo * rad), Math.sin(la * rad)];
  const a = v(la1, lo1), b = v(la2, lo2);
  const east = [-Math.sin(lo1 * rad), Math.cos(lo1 * rad), 0];
  const north = [-Math.sin(la1 * rad) * Math.cos(lo1 * rad), -Math.sin(la1 * rad) * Math.sin(lo1 * rad), Math.cos(la1 * rad)];
  const dot = (x, y) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2];
  return ((Math.atan2(dot(b, east), dot(b, north)) / rad) + 360) % 360;
}

let seed = 12345;
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
let maxDd = 0, maxDaz = 0;
const pairs = [];
for (let i = 0; i < 20000; i++) {
  const la1 = rnd() * 180 - 90, lo1 = rnd() * 360 - 180, la2 = rnd() * 180 - 90, lo2 = rnd() * 360 - 180;
  const d1 = distanceKm(la1, lo1, la2, lo2), d2 = gcIndep(la1, lo1, la2, lo2);
  maxDd = Math.max(maxDd, Math.abs(d1 - d2));
  if (d2 > 1 && d2 < Math.PI * R - 1) {
    let da = Math.abs(azimuthDeg(la1, lo1, la2, lo2) - azIndep(la1, lo1, la2, lo2));
    da = Math.min(da, 360 - da);
    maxDaz = Math.max(maxDaz, da);
  }
}
console.log(`random global pairs (20000): max |dist geo.js - indep| = ${maxDd.toExponential(2)} km; max |az diff| = ${maxDaz.toExponential(2)} deg`);

// Utah-region and teleseismic pairs for the ellipsoid comparison (done in Python).
const utah = [];
const ref = { lat: 38.29, lon: -112.29 };
for (const d of [10, 30, 50, 100, 200, 300]) {
  for (const az of [0, 45, 90, 135, 180, 270]) {
    const p = destination(ref.lat, ref.lon, az, d);
    utah.push({ la1: ref.lat, lo1: ref.lon, la2: p.lat, lo2: p.lon,
      dist: distanceKm(ref.lat, ref.lon, p.lat, p.lon), az: azimuthDeg(ref.lat, ref.lon, p.lat, p.lon) });
  }
}
// Real station pairs from the Junction sample + Sand Point -> SGU.
const S = JSON.parse(fs.readFileSync('/mnt/user-data/uploads/2026_11_Shake/docs/app/data/samples/uu80162166/stations.json'));
const ev = JSON.parse(fs.readFileSync('/mnt/user-data/uploads/2026_11_Shake/docs/app/data/samples/uu80162166/event.json'));
const real = S.map((s) => ({ sta: s.sta, la1: ev.lat, lo1: ev.lon, la2: s.lat, lo2: s.lon,
  dist: distanceKm(ev.lat, ev.lon, s.lat, s.lon), az: azimuthDeg(ev.lat, ev.lon, s.lat, s.lon) }));
const sp = { lat: 54.5652, lon: -160.4689 };
const sgu = { lat: 39.18233, lon: -111.64467 };
const tele = [{ sta: 'SGU<-SandPoint', la1: sp.lat, lo1: sp.lon, la2: sgu.lat, lo2: sgu.lon,
  dist: distanceKm(sp.lat, sp.lon, sgu.lat, sgu.lon), az: azimuthDeg(sp.lat, sp.lon, sgu.lat, sgu.lon),
  baz: azimuthDeg(sgu.lat, sgu.lon, sp.lat, sp.lon) }];
for (const [la2, lo2] of [[0, 30], [-20, 100], [35, 140], [-40, -70], [60, 10]]) {
  tele.push({ sta: `SGU->${la2},${lo2}`, la1: sgu.lat, lo1: sgu.lon, la2, lo2,
    dist: distanceKm(sgu.lat, sgu.lon, la2, lo2), az: azimuthDeg(sgu.lat, sgu.lon, la2, lo2) });
}
// localProjection accuracy as used by the grid search (centroid of Junction S-P stations).
const proj = localProjection(38.5, -112.2);
let maxRel = 0;
for (const d of [50, 100, 200, 300]) for (const az of [0, 45, 90]) {
  const p = destination(38.5, -112.2, az, d);
  const xy = proj.toXY(p.lat, p.lon);
  maxRel = Math.max(maxRel, Math.abs(Math.hypot(xy.x, xy.y) - d) / d);
}
console.log(`localProjection: max relative flat-vs-great-circle error out to 300 km = ${(100 * maxRel).toFixed(2)}% (only used to lay out grid nodes; misfit uses great circles)`);
fs.writeFileSync('/home/claude/review/locate/c1_geo_js.json', JSON.stringify({ utah, real, tele }, null, 1));
console.log('wrote c1_geo_js.json');
