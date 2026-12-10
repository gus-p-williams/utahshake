"""Check 6: stack.js crossCorrelation vs numpy Pearson at every lag and obspy correlate_template."""
import json, numpy as np
from obspy.signal.cross_correlation import correlate_template
d = json.load(open('11_stack_js.json'))
t = np.array(d['template']); rec = np.array(d['record']); lags = np.array(d['lags'])
ref = np.array([np.corrcoef(t, rec[300 + L:300 + L + len(t)])[0, 1] for L in lags])
print('crossCorrelation vs numpy Pearson (corrcoef) at every lag: max |diff|', np.max(np.abs(ref - d['cc'])))
ob = correlate_template(rec[200:200 + len(t) + 200], t, mode='valid', normalize='full', demean=True)
print('vs obspy correlate_template(normalize=full, demean=True): max |diff|', np.max(np.abs(ob - np.array(d['cc']))))
