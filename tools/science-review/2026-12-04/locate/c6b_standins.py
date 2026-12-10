"""Check 6b: school -> stand-in station distances (stations.md Figure 1) and the "nearest" claim."""
import json
from obspy.geodetics import gps2dist_azimuth
schools = {'Juab': (39.709, -111.836, 'SUU'), 'North Sanpete': (39.540, -111.463, 'ELU'),
           'Wasatch Academy': (39.547, -111.455, 'TMU'), 'Gunnison Valley': (39.153, -111.817, 'SGU'),
           'Millard': (38.969, -112.343, 'WCU')}
st = {s['sta']: s for s in json.load(open('/mnt/user-data/uploads/2026_11_Shake/docs/app/data/samples/uu80162166/stations.json'))}
for n, (la, lo, s) in schools.items():
    d = {k: gps2dist_azimuth(la, lo, v['lat'], v['lon'])[0] / 1000 for k, v in st.items() if k in ('SUU', 'ELU', 'TMU', 'SGU', 'WCU')}
    print(f'{n:16s} -> {s}: {d[s]:5.1f} km; distances to all five stand-ins: ' + ', '.join(f'{k} {v:.0f}' for k, v in sorted(d.items(), key=lambda kv: kv[1])))
