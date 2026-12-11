"""Shared helpers for the focal-mechanism checks (session P9-focal, 2026-12-10).

Downloads go to tools/focal-check/.cache/ (git-ignored), keyed by URL, so every script can
be rerun offline once it has run online. Sources: USGS ComCat (events, picks, mechanisms) and
EarthScope FDSN (UU waveforms and station metadata). Never Raspberry Shake servers.
"""
import hashlib
import json
import math
import pathlib
import time
import urllib.error
import urllib.request

HERE = pathlib.Path(__file__).resolve().parent
CACHE = HERE / ".cache"
OUT = HERE / "out"
EVENT = "https://earthquake.usgs.gov/fdsnws/event/1/query"
DATASELECT = "https://service.earthscope.org/fdsnws/dataselect/1/query"
STATION = "https://service.earthscope.org/fdsnws/station/1/query"
# The checks were run on 2026-12-10; searches end there so that a rerun gives the same events.
END = "2026-12-10"
# The region UUSS reports for (a box around Utah), as used throughout these checks.
UTAH_BOX = dict(minlatitude=36.75, maxlatitude=42.5, minlongitude=-114.25, maxlongitude=-108.75)


def fetch(url, binary=False):
    """GET a URL through the cache. Returns bytes (binary) or str; None for HTTP 204/404."""
    CACHE.mkdir(exist_ok=True)
    key = hashlib.sha1(url.encode()).hexdigest()[:20]
    f = CACHE / key
    empty = CACHE / (key + ".empty")
    if f.exists():
        data = f.read_bytes()
        return data if binary else data.decode("utf-8")
    if empty.exists():
        return None
    for attempt in range(4):
        try:
            with urllib.request.urlopen(url, timeout=120) as r:
                if r.status == 204:
                    empty.write_text(url)
                    return None
                data = r.read()
                f.write_bytes(data)
                return data if binary else data.decode("utf-8")
        except urllib.error.HTTPError as e:
            if e.code in (204, 404):
                empty.write_text(url)
                return None
            if attempt == 3:
                raise
        except (urllib.error.URLError, TimeoutError):
            if attempt == 3:
                raise
        time.sleep(2 + 3 * attempt)


def query(base, **params):
    return base + "?" + "&".join(f"{k}={v}" for k, v in params.items())


def event_detail(eventid):
    return json.loads(fetch(query(EVENT, eventid=eventid, format="geojson")))


def preferred_product(detail, ptype, source=None):
    """The product ComCat lists first (its preferred one), optionally from one source."""
    prods = detail["properties"]["products"].get(ptype, [])
    if source:
        prods = [p for p in prods if p["source"] == source]
    return prods[0] if prods else None


# ---------- focal-mechanism geometry (Aki and Richards convention) ----------
# Coordinates: x north, y east, z down. Strike clockwise from north, dip to the right of
# strike, rake measured in the fault plane from the strike direction (positive = hanging
# wall up, i.e. reverse; negative = normal).

def fault_vectors(strike, dip, rake):
    """Unit normal n and slip vector d of a fault plane (x north, y east, z down)."""
    s, d, r = (math.radians(a) for a in (strike, dip, rake))
    n = (-math.sin(d) * math.sin(s), math.sin(d) * math.cos(s), -math.cos(d))
    u = (math.cos(r) * math.cos(s) + math.cos(d) * math.sin(r) * math.sin(s),
         math.cos(r) * math.sin(s) - math.cos(d) * math.sin(r) * math.cos(s),
         -math.sin(r) * math.sin(d))
    return n, u


def ray_vector(azimuth, takeoff):
    """Unit vector of a ray leaving the source: azimuth from north, takeoff from straight down."""
    a, i = math.radians(azimuth), math.radians(takeoff)
    return (math.sin(i) * math.cos(a), math.sin(i) * math.sin(a), math.cos(i))


def p_amplitude(strike, dip, rake, azimuth, takeoff):
    """P radiation of a double couple along a ray: 2 (n.r)(d.r), between -1 and 1.
    Positive = compression (push, first motion up); negative = dilatation (pull, down)."""
    n, u = fault_vectors(strike, dip, rake)
    r = ray_vector(azimuth, takeoff)
    nr = sum(a * b for a, b in zip(n, r))
    ur = sum(a * b for a, b in zip(u, r))
    return 2 * nr * ur


def pt_axes(strike, dip, rake):
    """P, T and B axes as (trend, plunge) in degrees."""
    n, u = fault_vectors(strike, dip, rake)
    t = [(a + b) / math.sqrt(2) for a, b in zip(n, u)]
    p = [(a - b) / math.sqrt(2) for a, b in zip(n, u)]
    b = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]]

    def tp(v):
        if v[2] < 0:  # point it downward
            v = [-c for c in v]
        trend = math.degrees(math.atan2(v[1], v[0])) % 360
        plunge = math.degrees(math.asin(max(-1, min(1, v[2]))))
        return round(trend, 1), round(plunge, 1)

    return {"P": tp(p), "T": tp(t), "B": tp(b)}


def fault_class(strike, dip, rake):
    """Frohlich (1992) style class from axis plunges: normal (P plunge >= 60), reverse
    (T plunge >= 50), strike-slip (B plunge >= 60), otherwise 'oblique'."""
    ax = pt_axes(strike, dip, rake)
    if ax["P"][1] >= 60:
        return "normal"
    if ax["T"][1] >= 50:
        return "reverse"
    if ax["B"][1] >= 60:
        return "strike-slip"
    return "oblique"


def aux_plane(strike, dip, rake):
    """The other nodal plane (strike, dip, rake)."""
    n, u = fault_vectors(strike, dip, rake)
    # swap roles: new normal = old slip, new slip = old normal
    n2, u2 = u, n
    if n2[2] > 0:  # the normal must point up (z down => negative z)
        n2 = tuple(-c for c in n2)
        u2 = tuple(-c for c in u2)
    dip2 = math.degrees(math.acos(-n2[2]))
    strike2 = math.degrees(math.atan2(-n2[0], n2[1])) % 360
    s2 = math.radians(strike2)
    d2 = math.radians(dip2)
    # rake from slip vector
    cos_r = u2[0] * math.cos(s2) + u2[1] * math.sin(s2)
    sin_r = -u2[2] / math.sin(d2) if abs(math.sin(d2)) > 1e-9 else 0.0
    rake2 = math.degrees(math.atan2(sin_r, cos_r))
    return round(strike2, 1), round(dip2, 1), round(rake2, 1)


def save_json(name, obj):
    OUT.mkdir(exist_ok=True)
    (OUT / name).write_text(json.dumps(obj, separators=(",", ":")))
