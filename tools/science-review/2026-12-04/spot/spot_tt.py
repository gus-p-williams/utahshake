import json
from obspy.taup import TauPyModel
R='/mnt/user-data/uploads/2026_11_Shake/docs/app/data/traveltimes-iasp91.json'
t=json.load(open(R)); print('keys:', list(t.keys())[:10])
m=TauPyModel('iasp91')
for d in (95,100,110,120,140,150):
    a=m.get_travel_times(10,d,['P','Pdiff','PKIKP','PKP'])
    first=min(a,key=lambda x:x.time)
    vis=[x for x in a if x.name in ('PKIKP','PKP','PKPdf')]
    print(d,'first',first.name,round(first.time,1),'| core P', (vis[0].name,round(min(x.time for x in vis),1)) if vis else None)
for d in (80,84,86,90):
    a=m.get_travel_times(10,d,['S','Sdiff','SKS'])
    print(d,[(x.name,round(x.time,1)) for x in a])
