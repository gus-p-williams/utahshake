"""Check 3 (part 3): compare the app's response amplitude, Welch PSD and accelSpectrumDb on the
synthetic records (true acceleration PSD = -140 dB) with obspy (evalresp, PPSD) and scipy."""
import json, warnings, numpy as np
from scipy import signal
from obspy import read_inventory, Trace, UTCDateTime
from obspy.signal.spectral_estimation import PPSD
warnings.filterwarnings('ignore')
d = json.load(open('06_psd_js.json'))
for name in ['bb', 'geo']:
    r = d[name]
    inv = read_inventory(f'06_synth_{name}.xml')
    resp = inv.get_response('XX.SYN.00.HHZ', UTCDateTime(2021, 1, 1))
    ev = np.abs(resp.get_evalresp_response_for_frequencies(np.array(r['testF']), output='VEL'))
    rel = np.array(r['amp'])/ev - 1
    print(f'[{name}] responseAmplitude vs obspy evalresp: max relative difference {np.max(np.abs(rel)):.2e}')
    data = np.fromfile(f'06_synth_{name}.f64', '<f8')
    f, Pw = signal.welch(data, fs=100, window='hann', nperseg=16384, noverlap=8192, detrend='linear', scaling='density')
    wj = np.array(r['welchFirst'])
    print(f'   welchPsd vs scipy.welch (periodic Hann, linear detrend, 50%): max |dB diff| (bins 1..3999) '
          f'{np.max(np.abs(10*np.log10(wj[1:]/Pw[1:4000]))):.2e}')
    db = np.array(r['db']); c = np.array(r['centers'])
    good = (c >= 0.02) & (c <= 40)
    print(f'   accelSpectrumDb (true -140 dB): min {np.nanmin(db[good]):.2f}, max {np.nanmax(db[good]):.2f}, '
          f'median {np.nanmedian(db[good]):.2f} dB over {good.sum()} centers 0.02-40 Hz')
    tr = Trace(data=data.astype(np.float64), header=dict(network='XX', station='SYN', location='00', channel='HHZ',
              sampling_rate=100.0, starttime=UTCDateTime(2021, 1, 1)))
    pp = PPSD(tr.stats, metadata=inv)
    pp.add(tr)
    per = pp.period_bin_centers; vals = np.array(pp.psd_values)  # (nseg, nper)
    med = np.median(vals, axis=0)
    # compare at the app's centers (interpolate obspy's curve in log period)
    ob = np.interp(np.log10(1/c), np.log10(per), med)
    sel = good & (c >= 1/per.max()) & (c <= 1/per.min())
    print(f'   obspy PPSD ({len(vals)} h segments) median: min {ob[sel].min():.2f}, max {ob[sel].max():.2f}; '
          f'app - obspy: mean {np.mean(db[sel]-ob[sel]):+.2f}, max |diff| {np.max(np.abs(db[sel]-ob[sel])):.2f} dB')
    for fc in [0.02, 0.05, 0.1, 1, 10, 30, 40]:
        i = np.argmin(abs(c - fc)); print(f'      {c[i]:7.3f} Hz: app {db[i]:8.2f}  obspy {ob[i]:8.2f}')
# Linear-mean vs log-mean octave averaging on a sloped spectrum: average of a PSD rising 20 dB/octave
fr = np.linspace(1/np.sqrt(2), np.sqrt(2), 2001); p = (fr)**(20/3.0103)  # +20 dB per octave
print('octave average of a +20 dB/octave PSD: linear mean ->', 10*np.log10(p.mean()), 'dB; dB mean ->', np.mean(10*np.log10(p)), 'dB')
