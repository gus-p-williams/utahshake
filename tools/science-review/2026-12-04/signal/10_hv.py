"""Check 5 (part 3): independent H/V (scipy + obspy Konno-Ohmachi window) on the same synthetic
records and windows; compare with hv.js. Also KO smoothing of an arbitrary spectrum."""
import json, numpy as np
from scipy import signal
from obspy.signal.konnoohmachismoothing import konno_ohmachi_smoothing_window as kow
d = json.load(open('10_hv_js.json'))
c = np.array(d['centers'])
bf = np.array(d['binFreqs']); amps = np.array(d['amps'])
ko_ob = np.array([kow(bf, fc, 40.0, normalize=True) @ amps for fc in c])
print('Konno-Ohmachi (b=40) app vs obspy window (normalize=True): max relative diff', np.max(np.abs(np.array(d['ko']) / ko_ob - 1)))
all_ = np.fromfile('10_hv_synth.f64', '<f8'); N = len(all_) // 3
z, n, e = all_[:N], all_[N:2*N], all_[2*N:]
L = 8192; win = signal.windows.tukey(L, 0.1); bfreq = np.fft.rfftfreq(L, 0.01)
W = np.array([kow(bfreq, fc, 40.0, normalize=True) for fc in c])
curves = []
for s in range(0, N - L + 1, L):
    if s in d['rejectedStarts']: continue
    sp = [W @ np.abs(np.fft.rfft(signal.detrend(x[s:s+L], type='linear') * win)) for x in (z, n, e)]
    curves.append(np.sqrt((sp[1]**2 + sp[2]**2) / 2) / sp[0])
mean = np.exp(np.mean(np.log(curves), axis=0))
print('H/V geometric-mean curve: app vs independent, max relative diff', np.max(np.abs(np.array(d['mean']) / mean - 1)))
i = np.argmax(mean * (c > 0.3) * (c < 10)); print('independent peak', c[i], mean[i], '| app', d['pk'])
# Tukey window definition check (app: fraction 0.1 -> m = 0.05 n cosine on each side)
print('app windows used:', d['nKept'], 'of', d['nWin'], '; rejected start sample(s):', d['rejectedStarts'], '(burst at sample 100000)')
