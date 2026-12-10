import numpy as np
from obspy import read
D='/mnt/user-data/uploads/2026_11_Shake/docs/app/data/samples/qe-junction/'
st=read(D+'waveforms.mseed').select(station='SUU'); st.detrend('demean')
for band in [(1,5),(8,20)]:
    s=st.copy().filter('bandpass',freqmin=band[0],freqmax=band[1],corners=4,zerophase=True)
    r={tr.stats.channel: np.sqrt(np.mean((tr.data/959730000.)**2))*1e9 for tr in s}
    print(band, {k:round(v,2) for k,v in r.items()}, 'Z/H', round(r['EHZ']/np.sqrt((r['EHN']**2+r['EHE']**2)/2),3))
