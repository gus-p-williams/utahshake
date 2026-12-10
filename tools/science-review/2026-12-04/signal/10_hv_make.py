"""Check 5 (part 1): synthetic 3-component ambient noise with a known H/V: Z white, N and E white
times G(f) = 1 + 2 exp(-(log2 f)^2 / (2*0.25^2)) (H/V = 3 at 1 Hz). 1 h at 100 Hz."""
import numpy as np
fs, N = 100.0, 3600 * 100
rng = np.random.default_rng(7)
f = np.fft.rfftfreq(N, 1 / fs)
G = np.ones_like(f); G[1:] = 1 + 2 * np.exp(-np.log2(f[1:]) ** 2 / (2 * 0.25 ** 2))
z = rng.normal(size=N)
n = np.fft.irfft(np.fft.rfft(rng.normal(size=N)) * G, n=N)
e = np.fft.irfft(np.fft.rfft(rng.normal(size=N)) * G, n=N)
# one short burst (a "footstep") in the N record at 1000 s, to exercise window rejection
n[100000:100050] += 40 * np.hanning(50)
np.vstack([z, n, e]).astype('<f8').tofile('10_hv_synth.f64')
print('wrote 3 x', N)
