"""Check 7: toRadialTransverse (motion.js) vs obspy.signal.rotate.rotate_ne_rt."""
import json, numpy as np
from obspy.signal.rotate import rotate_ne_rt
d = json.load(open('09_motion_js.json'))
r, t = rotate_ne_rt(np.array(d['N']), np.array(d['E']), d['baz'])
print('toRadialTransverse vs obspy rotate_ne_rt: max |dR|', np.max(np.abs(r - d['r'])), ' max |dT|', np.max(np.abs(t - d['t'])))
