"""Check 1: compare the app's Butterworth band-pass (seisplotjs createButterworth(4, BAND_PASS))
with scipy.signal.butter(4, [lo, hi], 'band') applied causally (sosfilt) and zero-phase
(sosfiltfilt); report causality, magnitude/phase differences, group delay, and edge effects."""
import json, numpy as np
from scipy import signal
d = json.load(open('03_filters_js.json'))
print('case            | causal? max|h| before impulse | max |H_js|-|H_scipy| (dB, passband 0.5lo..2hi) | max phase diff (deg, |H|>-20dB) | |H| at lo, hi (js) | group delay at sqrt(lo*hi) (s)')
for c in d['cases']:
    fs, lo, hi, k0 = c['fs'], c['lo'], c['hi'], c['impulseAt']
    h = np.array(c['h'])
    pre = np.max(np.abs(h[:k0]))
    sos = signal.butter(4, [lo, hi], btype='band', fs=fs, output='sos')
    x = np.zeros_like(h); x[k0] = 1
    hs = signal.sosfilt(sos, x)
    n = len(h)
    H1 = np.fft.rfft(h[k0:]); H2 = np.fft.rfft(hs[k0:]); f = np.fft.rfftfreq(n - k0, 1/fs)
    band = (f > 0.5*lo) & (f < min(2*hi, 0.49*fs))
    dB = np.abs(20*np.log10(np.abs(H1[band])+1e-30) - 20*np.log10(np.abs(H2[band])+1e-30))
    strong = band & (np.abs(H2) > 0.1)
    ph = np.degrees(np.angle(H1[strong] / H2[strong]))
    fc = np.sqrt(lo*hi)
    # group delay from the unwrapped phase of the (scipy) impulse response: -dphi/domega
    ph2 = np.unwrap(np.angle(H2)); i = np.argmin(np.abs(f - fc))
    gd = [-(ph2[i+1]-ph2[i-1])/(2*np.pi*(f[i+1]-f[i-1]))*fs]
    a_lo = np.abs(np.interp(lo, f, np.abs(H1))); a_hi = np.abs(np.interp(hi, f, np.abs(H1)))
    print(f"fs={fs:>3} {lo}-{hi} Hz | {pre:.1e} | {dB.max():.3f} | {np.abs(ph).max():.3f} | {a_lo:.3f}, {a_hi:.3f} | {gd[0]/fs:.3f}")
    # time to first reach 10% of peak of the impulse response, as an "onset delay"
    env = np.abs(h[k0:]); t10 = np.argmax(env > 0.1*env.max())/fs; tpk = np.argmax(env)/fs
    print(f"      impulse response: 10% of peak after {t10:.3f} s, peak after {tpk:.3f} s")
# filteredData vs scipy on the test signal (demean, 5% cosine taper, causal 4-pole BP)
t = d['test']; fs = t['fs']; x = np.array(t['sig'], dtype=float)
y = x - x.mean()
N = len(y); w = int(np.floor(N*0.05))
tap = 0.5*(1-np.cos(np.pi*np.arange(w)/w)); y[:w] *= tap; y[N-w:][::-1] *= tap
sos = signal.butter(4, [1, 10], btype='band', fs=fs, output='sos')
ys = signal.sosfilt(sos, y)
fd = np.array(t['filteredData'])
print('filteredData vs scipy (same demean+taper+sosfilt): max abs diff', np.max(np.abs(fd-ys)), 'of max', np.max(np.abs(ys)))
# how much of the 0.2 Hz, 300-count hum survives 1-10 Hz, and 4 Hz amplitude in the middle
mid = slice(2000, 5000)
print('4 Hz amplitude (expected 10 * |H(4)|):', np.max(np.abs(fd[mid])), ' |H(0.2 Hz)| =', abs(signal.sosfreqz(sos, [0.2], fs=fs)[1][0]))
for f0 in [0.2, 0.5, 1, 10, 15, 20]:
    print(f'   |H({f0} Hz)| 1-10 Hz preset = {abs(signal.sosfreqz(sos, [f0], fs=fs)[1][0]):.4f}')
