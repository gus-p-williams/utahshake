"""List the traces in every sample waveforms.mseed (station, channel, rate, length)."""
import sys, glob, os
from obspy import read
root = sys.argv[1] if len(sys.argv) > 1 else '/mnt/user-data/uploads/2026_11_Shake/docs/app/data/samples'
for f in sorted(glob.glob(os.path.join(root, '*/waveforms.mseed'))):
    st = read(f)
    st.merge(method=0, fill_value=None)
    print('==', os.path.basename(os.path.dirname(f)), len(st), 'traces')
    for tr in st:
        print('  ', tr.id, tr.stats.sampling_rate, f'{tr.stats.npts/tr.stats.sampling_rate:.0f}s', tr.stats.starttime)
