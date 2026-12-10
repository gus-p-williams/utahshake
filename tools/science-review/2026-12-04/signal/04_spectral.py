"""Check 2: spectral.js stft vs scipy.signal.spectrogram (Hann, constant detrend, one-sided PSD)
and amplitude scaling of amplitudeSpectrum (Hann coherent gain, scalloping)."""
import json, numpy as np
from scipy import signal
d = json.load(open('04_spectral_js.json'))
print('amplitudeSpectrum: on-bin peak', d['onBin']['peakAmp'], '(true 3); half-bin peak', round(d['halfBin']['peakAmp'],4),
      f"=> {100*(1-d['halfBin']['peakAmp']/3):.1f}% low (Hann scalloping, theory 15.1%)")
print('  zero-padded 3000->4096, 12.34 Hz amp 2: peak', round(d['padded']['peakAmp'],4), 'at', d['padded']['peakF'], 'Hz')
# Hann scalloping theory: coherent gain at half-bin offset for the symmetric Hann
n = 4096; w = np.hanning(n); k = np.arange(n)
print('  theory half-bin:', abs(np.sum(w*np.exp(-1j*np.pi*k/n)))/np.sum(w))
# stft vs scipy on 6000 samples of the same white noise
x = np.array(d['noiseX']); s = d['stftSmall']
f, t, P = signal.spectrogram(x, fs=100, window=signal.windows.hann(256, sym=True), nperseg=256, noverlap=192,
                             nfft=256, detrend='constant', scaling='density', mode='psd')
Pjs = np.array(s['power']).reshape(s['nT'], s['nF']).T  # dB, freq x time
Psc = 10*np.log10(P + 1e-20)
print('stft vs scipy.signal.spectrogram: shapes', Pjs.shape, Psc.shape, ' max |dB diff|', np.max(np.abs(Pjs - Psc)))
print('  times js', s['times'][:3], ' scipy', t[:3])
print('  white noise var 4 at 100 Hz -> expected one-sided PSD 0.08; app mean (all windows, bins 1..127):', d['noiseStft']['meanLinear'])
fw, Pw = signal.welch(x, fs=100, window='hann', nperseg=256, noverlap=192, detrend='constant')
print('  scipy welch mean (bins 1..127) on 6000 samples:', Pw[1:-1].mean(), '; bins 3..127:', Pw[3:-1].mean())
sp = np.array(d['sineStft']['power'])
print('stft of a 10.15625 Hz (on-bin) sine, amplitude 5: peak PSD (dB)', sp.max(), '-> peak*ENBW*df should be A^2/2 = 12.5:',
      10**(sp.max()/10) * 1.5 * 100/256, '(Hann ENBW 1.5 bins)')
