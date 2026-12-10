"""Check 1b: geo.js (sphere, R=6371) vs WGS84 ellipsoid (obspy gps2dist_azimuth, Karney/geographiclib)."""
import json
from obspy.geodetics import gps2dist_azimuth, locations2degrees

d = json.load(open('/home/claude/review/locate/c1_geo_js.json'))

print('Utah region (from 38.29N, -112.29E):')
print(f"{'d_js km':>8} {'az_js':>6} {'d_wgs84':>9} {'diff km':>8} {'diff %':>7} {'daz deg':>8}")
worst = {}
for p in d['utah']:
    m, az, baz = gps2dist_azimuth(p['la1'], p['lo1'], p['la2'], p['lo2'])
    km = m / 1000
    dd = p['dist'] - km
    da = (p['az'] - az + 180) % 360 - 180
    print(f"{p['dist']:8.2f} {p['az']:6.1f} {km:9.3f} {dd:8.3f} {100*dd/km:7.3f} {da:8.3f}")
print('\nJunction quake -> sample stations:')
for p in d['real']:
    m, az, baz = gps2dist_azimuth(p['la1'], p['lo1'], p['la2'], p['lo2'])
    km = m / 1000
    print(f"  {p['sta']:5s} js {p['dist']:7.2f} km  wgs84 {km:7.2f} km  diff {p['dist']-km:+.3f} km  az js {p['az']:6.2f} wgs84 {az:6.2f}")
print('\nTeleseismic:')
for p in d['tele']:
    m, az, baz = gps2dist_azimuth(p['la1'], p['lo1'], p['la2'], p['lo2'])
    km = m / 1000
    deg_js = p['dist'] / (3.141592653589793 * 6371 / 180)
    deg_ob = locations2degrees(p['la1'], p['lo1'], p['la2'], p['lo2'])
    extra = ''
    if 'baz' in p:
        extra = f"  baz js {p['baz']:.2f} wgs84 {baz:.2f}"
    print(f"  {p['sta']:16s} js {p['dist']:9.1f} km ({deg_js:7.3f} deg)  wgs84 {km:9.1f} km  diff {p['dist']-km:+7.1f} km ({100*(p['dist']-km)/km:+.2f}%)  obspy sph deg {deg_ob:7.3f}  az js {p['az']:6.2f} wgs84 {az:6.2f}{extra}")
