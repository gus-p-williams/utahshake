"""Check 4: noise-models.js (Peterson NLNM/NHNM) against obspy get_nlnm/get_nhnm at obspy's
1001 tabulated periods; also velocity conversion and segment joins. Runs node to evaluate the app."""
import json, subprocess, sys, numpy as np
from obspy.signal.spectral_estimation import get_nlnm, get_nhnm
REPO = sys.argv[1] if len(sys.argv) > 1 else '/mnt/user-data/uploads/2026_11_Shake'
pl, vl = get_nlnm(); ph, vh = get_nhnm()
js = f"""
const M = await import('{REPO}/docs/app/js/lib/noise-models.js');
const p = {json.dumps(pl.tolist())};
const out = {{ nlnm: p.map((x) => M.modelDb(M.NLNM, x)), nhnm: p.map((x) => M.modelDb(M.NHNM, x)),
  vel: [M.accelToVelocityDb(-160, 1), M.accelToVelocityDb(-160, 0.1)],
  joins: [M.NLNM, M.NHNM].map((m) => m.slice(1, -1).map((r, i) => [r[0], (m[i][1] + m[i][2]*Math.log10(r[0])) - (r[1] + r[2]*Math.log10(r[0]))])) }};
console.log(JSON.stringify(out));
"""
r = json.loads(subprocess.run(['node', '--input-type=module', '-e', js], capture_output=True, text=True, check=True).stdout)
a = np.array(r['nlnm']); b = np.array(r['nhnm'])
print('periods compared:', len(pl), 'range', pl.min(), '-', pl.max(), 's')
print('NLNM max |app - obspy| =', np.nanmax(np.abs(a - vl)), 'dB; NaN count', np.isnan(a).sum())
print('NHNM max |app - obspy| =', np.nanmax(np.abs(b - vh)), 'dB; NaN count', np.isnan(b).sum())
i = np.nanargmax(np.abs(a - vl)); print('  worst NLNM at', pl[i], 's:', a[i], vl[i])
i = np.nanargmax(np.abs(b - vh)); print('  worst NHNM at', ph[i], 's:', b[i], vh[i])
print('accelToVelocityDb(-160 dB, 1 Hz) =', r['vel'][0], ' expected', -160 - 20*np.log10(2*np.pi))
print('accelToVelocityDb(-160 dB, 0.1 Hz) =', r['vel'][1], ' expected', -160 - 20*np.log10(2*np.pi*0.1))
for name, j in zip(['NLNM', 'NHNM'], r['joins']):
    worst = max(j, key=lambda x: abs(x[1]))
    print(f'{name} joins between segments: worst step {worst[1]:.2f} dB at {worst[0]} s')
# some reference numbers used in the docs: NLNM at 0.65 Hz
f = 0.65; print('NLNM at 0.65 Hz:', np.interp(np.log10(1/f), np.log10(pl[::-1]), vl[::-1]), 'dB')
