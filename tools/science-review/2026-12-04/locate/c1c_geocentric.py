"""Check 1c: teleseismic distance with geographic (app) vs geocentric latitudes, and the P-time effect."""
import math
from obspy.geodetics import locations2degrees
from obspy.taup import TauPyModel
f = 1 / 298.257223563
gc = lambda lat: math.degrees(math.atan((1 - f) ** 2 * math.tan(math.radians(lat))))
ev = (54.5652, -160.4689); sgu = (39.18233, -111.64467)
d_geog = locations2degrees(*ev, *sgu)
d_geoc = locations2degrees(gc(ev[0]), ev[1], gc(sgu[0]), sgu[1])
m = TauPyModel('iasp91')
tp = lambda d: m.get_travel_times(38, d, ['P'])[0].time
ts = lambda d: m.get_travel_times(38, d, ['S'])[0].time
print(f'Sand Point -> SGU: geographic-lat sphere {d_geog:.3f} deg, geocentric {d_geoc:.3f} deg; '
      f'P {tp(d_geog):.1f} vs {tp(d_geoc):.1f} s; S-P {ts(d_geog)-tp(d_geog):.1f} vs {ts(d_geoc)-tp(d_geoc):.1f} s')
