import json, numpy as np
from obspy import read
D='/mnt/user-data/uploads/2026_11_Shake/docs/app/data/samples/qe-junction/'
st=read(D+'waveforms.mseed').select(station='SUU')
print(st)
sta=json.load(open(D+'stations.json'))
def find_sens(s, cha):
    txt=json.dumps(s)
    return None
# find SUU entries
items = sta if isinstance(sta,list) else sta.get('stations', sta)
suu=[x for x in (items if isinstance(items,list) else []) if 'SUU' in json.dumps(x)]
print(json.dumps(suu)[:800])
