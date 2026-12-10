"""Check 1: the Wood-Anderson transfer function and the app's frequency-domain simulation.

Independent implementation: H_v(s) = V * s / (s^2 + 2 h w0 s + w0^2)  (ground velocity -> trace
displacement), evaluated with scipy.signal.freqs from poles/zeros; compared with the app's
woodAndersonGain() and with woodAnderson() on steady sinusoids at several sample rates
(dumped by dump_code.mjs). Also a time-domain (bilinear-transform) simulation to show the
frequency-domain method has no sampling-rate warping, and the 2080/0.7 vs 2800/0.8 difference.
Run: /home/claude/sci/bin/python -I check1_wa_response.py
"""
import json, numpy as np
from scipy import signal

D = json.load(open('/home/claude/review/magnitude/out/code_dump.json'))

def H_vel(f, V=2800.0, T0=0.8, h=0.8):
    w0 = 2 * np.pi / T0
    b = [V, 0.0]                       # V*s
    a = [1.0, 2 * h * w0, w0 * w0]
    _, H = signal.freqs(b, a, worN=2 * np.pi * np.atleast_1d(f))
    return H * 1000.0                  # mm per (m/s)

print('== transfer function: app vs independent (mm per m/s of ground velocity)')
mx = 0
for g in D['gain']:
    f = g['f']; app = complex(g['re'], g['im']); ind = H_vel(f)[0]
    rel = abs(app - ind) / abs(ind)
    mx = max(mx, rel)
    print(f"f={f:6.2f} Hz |app|={abs(app):12.5e} |ind|={abs(ind):12.5e} rel.diff={rel:.2e} "
          f"phase app={np.angle(app, deg=True):7.2f} ind={np.angle(ind, deg=True):7.2f}  disp.gain={abs(ind)/1000*2*np.pi*f:7.1f}")
print('max relative difference', mx)

print('\n== sinusoids through the app\'s woodAnderson() (1e-6 m/s), steady-state peak vs |H|')
worst = []
for s in D['sins']:
    f, sr = s['f'], s['sr']
    exp = 1e-6 * abs(H_vel(f)[0])
    ny = sr / 2
    # the app tapers 0.85-0.95 Nyquist and ramps up 0.1-0.2 Hz
    note = ''
    if f >= 0.85 * ny: note = '(in the app\'s Nyquist taper)'
    if f <= 0.2: note = '(in the app\'s high-pass ramp)'
    r = s['peakMm'] / exp
    hp = s['halfPPmm'] / exp if s['halfPPmm'] else float('nan')
    print(f"sr={sr:4d} f={f:6.2f}  app peak/|H|={r:.4f}  app halfPP/|H|={hp:.4f} {note}")
    if not note: worst.append(abs(r - 1))
print('max |ratio-1| outside the tapers:', max(worst))

print('\n== time-domain bilinear simulation (the common alternative), 1e-6 m/s sinusoid')
for sr in [20, 40, 100]:
    w0 = 2 * np.pi / 0.8; h = 0.8
    bz, az = signal.bilinear([2800e3, 0.0], [1, 2 * h * w0, w0 * w0], fs=sr)
    for f in [1, 3, 5, 8]:
        if f >= sr / 2: continue
        t = np.arange(int(120 * sr)) / sr
        y = signal.lfilter(bz, az, 1e-6 * np.sin(2 * np.pi * f * t))
        pk = np.abs(y[int(60 * sr):]).max()
        print(f"sr={sr:4d} f={f:4.1f}  bilinear/|H| = {pk / (1e-6 * abs(H_vel(f)[0])):.4f}")

print('\n== nominal (2800, h 0.8) vs measured (2080, h 0.7) Wood-Anderson: log10 amplitude ratio by frequency')
for f in [0.5, 1, 1.25, 2, 3, 5, 10]:
    r = abs(H_vel(f)[0]) / abs(H_vel(f, V=2080, h=0.7)[0])
    r08 = abs(H_vel(f)[0]) / abs(H_vel(f, V=2080, h=0.8)[0])
    print(f"f={f:5.2f}  log10(2800/0.8 / 2080/0.7) = {np.log10(r):+.3f}   log10(2800/0.8 / 2080/0.8) = {np.log10(r08):+.3f}")
print('log10(2800/2080) =', round(np.log10(2800 / 2080), 4))

# Kanosh: velocity vs WA ratio claim is checked in check4.
