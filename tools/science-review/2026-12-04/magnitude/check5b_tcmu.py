"""Check 5b: is Magna's TCMU EHZ (not flagged by isClipped, reads 1.4 low) saturated without flat tops?
Share of samples near the record's extremes, and the biggest |count| per 1 s window around the S wave.
Run: /home/claude/sci/bin/python -I check5b_tcmu.py"""
import numpy as np
from obspy import read
st = read('/mnt/user-data/uploads/2026_11_Shake/docs/app/data/samples/qe-magna/waveforms.mseed')
for sta in ['TCMU', 'RRCU', 'SPU', 'HRU']:
    tr = st.select(station=sta)[0]; d = tr.data.astype(float); d = d - np.median(d[:500]); e = np.abs(d).max()
    print(sta, tr.stats.channel, 'max', int(e), 'samples >=95% of max:', int((np.abs(d) >= .95 * e).sum()),
          '>=90%:', int((np.abs(d) >= .9 * e).sum()), '>=80%:', int((np.abs(d) >= .8 * e).sum()),
          'pos max', int(d.max()), 'neg max', int(d.min()))
