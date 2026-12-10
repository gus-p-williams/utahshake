"""Check 6a: Quake Waves answer key (one-quake-two-waves.md) from the app's station layout
(docs/app/js/quake-waves/app.js: quake at (85,62) km, stations A (70,45), B (175,35), C (120,100),
D (30,100)), P 5.8, S 3.3 km/s, surface quake. The app shows .toFixed(1) times."""
import math
vp, vs = 5.8, 3.3
k = vp * vs / (vp - vs)
q = (85, 62)
for n, x, y in [('A', 70, 45), ('C', 120, 100), ('D', 30, 100), ('B', 175, 35)]:
    d = math.hypot(x - q[0], y - q[1])
    p, s = d / vp, d / vs
    print(f'{n}: {d:6.2f} km  P {p:5.2f} ({p:.1f})  S {s:5.2f} ({s:.1f})  S-P {s-p:5.2f} ({s-p:.1f})  -> {(s-p)*k:5.1f} km')
print(f'60 km block: P {60/vp:.2f} s, S {60/vs:.2f} s, S late by {60/vs-60/vp:.2f} s; lead per km {1/vs-1/vp:.4f} s')
print(f'exit ticket: 5 s -> {5*k:.1f} km, 10 s -> {10*k:.1f} km (7.7: {5*7.7:.1f}, {10*7.7:.1f}); 58 km: P {58/vp:.2f}, S {58/vs:.2f}, S-P {58/vs-58/vp:.2f}')
print(f'wave-race card exit ticket: 4.0 s * 7.66 = {4*7.66:.2f} km')
print(f'depth triangle: sqrt(10^2-8^2) = {math.sqrt(36):.1f}; sqrt(80^2-8^2) = {math.sqrt(6400-64):.2f}')
print(f'residual figure: sqrt((7.2^2+6.8^2+3.3^2)/3) = {math.sqrt((7.2**2+6.8**2+3.3**2)/3):.2f}, sum {7.2**2+6.8**2+3.3**2:.1f}')
print(f'grid: (2*150+1)^2 = {(2*150+1)**2} points; sigma = 0.2 s * k = {0.2*k:.2f} km')
print(f'travel-times table: d=0 {10/6.1:.2f} s; d=10 {math.hypot(10,10):.1f} km {math.hypot(10,10)/6.1:.2f} s; d=100 {math.hypot(100,10):.1f} km {math.hypot(100,10)/6.1:.2f} s; try-it d=20: {math.hypot(20,10)/6.1:.2f} s')
print(f'amplitude: (300/30)^1.7 = {10**1.7:.1f}')
print(f'k(6.14,3.41) = {6.14*3.41/(6.14-3.41):.2f}; k(6.14,3.67) = {6.14*3.67/(6.14-3.67):.2f}')
print(f'rulers: P MTPU->WCU {(76.91-29.05)/(12.93-5.07):.2f}; S {(76.91-29.05)/(23.33-9.21):.2f}; P MTPU->BSUT(282, 43.8 s) {(282-29.05)/(43.8-5.07):.2f}; exit (150-30)/(25-5) = {120/20:.1f}')
print(f'Magna rulers: NMU->VRUT {(397-257)/(57.0-38.8):.2f} km/s; PNSU->NMU {(257-200)/(38.8-33.0):.1f} km/s; VRUT ti 57.0-397/7.8 = {57.0-397/7.8:.2f}')
