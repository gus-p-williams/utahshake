"""Check: 'strongest notes near 0.051 Hz' at SGU for Sand Point (notes-of-a-quake answer key):
amplitude spectrum (Hann, demeaned) of the whole 31-min vertical record, decimated to 20 sps."""
import os, sys, json, numpy as np
from scipy import signal
from obspy import read, UTCDateTime
ROOT = sys.argv[1] if len(sys.argv) > 1 else '/mnt/user-data/uploads/2026_11_Shake/docs/app/data/samples'
d = os.path.join(ROOT, 'qe-sand-point'); ev = json.load(open(os.path.join(d, 'event.json')))
t0 = UTCDateTime(ev['timeMs'] / 1000)
tr = read(os.path.join(d, 'waveforms.mseed')).select(station='SGU', channel='HHZ').merge(fill_value=0)[0]
tr.trim(t0 - 60, t0 + 1800)
x = signal.decimate(tr.data.astype(float), 5, ftype='fir', zero_phase=True)
x -= x.mean(); w = np.hanning(len(x)); nfft = 1 << int(np.ceil(np.log2(len(x))))
a = np.abs(np.fft.rfft(x * w, nfft)); f = np.fft.rfftfreq(nfft, 1 / 20)
k = np.argmax(a * (f > 0.01)); print(f'strongest note: {f[k]:.4f} Hz (period {1/f[k]:.1f} s)')
