"""Check: do the three components of 3C stations in the offline samples have equal sensitivities?
pWaveBackAzimuth / rotateHorizontals work on raw counts, so unequal gains would bias the azimuth."""
import json, glob, os, sys
root = sys.argv[1] if len(sys.argv) > 1 else '/mnt/user-data/uploads/2026_11_Shake/docs/app/data/samples'
for f in sorted(glob.glob(os.path.join(root, '*/stations.json'))):
    for s in json.load(open(f)):
        chs = s.get('channels', [])
        if len(chs) < 3: continue
        sens = [c.get('sensitivity') for c in chs]
        names = [c['cha'] for c in chs]
        if None in sens: continue
        r = max(sens)/min(sens)
        flag = '  <-- DIFFERENT' if r > 1.01 else ''
        if flag:
            print(os.path.basename(os.path.dirname(f)), s['sta'], names, sens, f'ratio {r:.3f}', flag)
print('done')
