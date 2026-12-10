"""Check 3 (part 1): make 2 h of synthetic counts with a KNOWN acceleration PSD (-140 dB re
1 (m/s^2)^2/Hz, white) recorded through a broadband-like velocity sensor (poles/zeros in rad/s)
and through a 4.5 Hz geophone (poles/zeros in Hz), plus StationXML for both."""
import numpy as np
fs, N, P0db = 100.0, 2*3600*100, -140.0
rng = np.random.default_rng(1)
sigma = np.sqrt(10**(P0db/10) * fs / 2)   # white noise with one-sided PSD P0
acc = rng.normal(0, sigma, N)
f = np.fft.rfftfreq(N, 1/fs); A = np.fft.rfft(acc)
def tf(f, zeros, poles, hertz):
    s = 1j*(f if hertz else 2*np.pi*f)
    num = np.ones_like(s); den = np.ones_like(s)
    for z in zeros: num = num*(s - z)
    for p in poles: den = den*(s - p)
    return num/den
inst = {
 'bb': dict(zeros=[0, 0], poles=[-0.037+0.037j, -0.037-0.037j, -251.3, -131+467.3j, -131-467.3j], hertz=False, sens=5.0e8, fref=1.0),
 'geo': dict(zeros=[0, 0], poles=[-3.18+3.18j, -3.18-3.18j], hertz=True, sens=3.0e8, fref=10.0),  # 4.5 Hz, h=0.707, poles in Hz
}
for name, p in inst.items():
    H = tf(f, p['zeros'], p['poles'], p['hertz'])
    Href = tf(np.array([p['fref']]), p['zeros'], p['poles'], p['hertz'])[0]
    V = np.zeros_like(A); V[1:] = A[1:] / (2j*np.pi*f[1:])           # acceleration -> velocity
    C = V * p['sens'] * H / abs(Href)                                # velocity -> counts
    counts = np.fft.irfft(C, n=N)
    counts.astype('<f8').tofile(f'06_synth_{name}.f64')
    a0 = 1/abs(tf(np.array([p['fref']]), p['zeros'], p['poles'], p['hertz'])[0])
    zs = ''.join(f'<Zero number="{i}"><Real>{z.real if isinstance(z, complex) else z}</Real><Imaginary>{z.imag if isinstance(z, complex) else 0}</Imaginary></Zero>' for i, z in enumerate(p['zeros']))
    ps = ''.join(f'<Pole number="{i}"><Real>{complex(q).real}</Real><Imaginary>{complex(q).imag}</Imaginary></Pole>' for i, q in enumerate(p['poles']))
    ttype = 'LAPLACE (HERTZ)' if p['hertz'] else 'LAPLACE (RADIANS/SECOND)'
    xml = f'''<?xml version="1.0" encoding="UTF-8"?>
<FDSNStationXML xmlns="http://www.fdsn.org/xml/station/1" schemaVersion="1.1"><Source>test</Source><Created>2026-01-01T00:00:00</Created>
<Network code="XX"><Station code="SYN"><Latitude>40</Latitude><Longitude>-112</Longitude><Elevation>0</Elevation><Site><Name>synthetic</Name></Site>
<Channel code="HHZ" locationCode="00" startDate="2020-01-01T00:00:00"><Latitude>40</Latitude><Longitude>-112</Longitude><Elevation>0</Elevation><Depth>0</Depth><Azimuth>0</Azimuth><Dip>-90</Dip><SampleRate>100</SampleRate>
<Response><InstrumentSensitivity><Value>{p['sens']}</Value><Frequency>{p['fref']}</Frequency><InputUnits><Name>M/S</Name></InputUnits><OutputUnits><Name>COUNTS</Name></OutputUnits></InstrumentSensitivity>
<Stage number="1"><PolesZeros><InputUnits><Name>M/S</Name></InputUnits><OutputUnits><Name>V</Name></OutputUnits><PzTransferFunctionType>{ttype}</PzTransferFunctionType><NormalizationFactor>{a0}</NormalizationFactor><NormalizationFrequency>{p['fref']}</NormalizationFrequency>{zs}{ps}</PolesZeros><StageGain><Value>{p['sens']}</Value><Frequency>{p['fref']}</Frequency></StageGain></Stage>
</Response></Channel></Station></Network></FDSNStationXML>'''
    open(f'06_synth_{name}.xml', 'w').write(xml)
print('made', list(inst), 'N =', N, 'sigma_acc =', sigma)
