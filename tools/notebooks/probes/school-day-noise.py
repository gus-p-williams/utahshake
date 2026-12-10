# Probe for school-day-noise.ipynb (tools/notebooks/check.py and lite-check.mjs run it after the notebook's
# last cell, in the same kernel). It collects the results in _values and prints them as
# one line, "UHSN_CHECK " + JSON. Keep it to plain Python: it also runs in the browser.
import json as _json, math as _math
_lv = {name: hour_level(two.slice(t1, t2)[0])[0] for name, (t1, t2) in examples.items()}
def _rule(T):
    out = {}
    for d in range(7):
        busy = np.where(level[d] >= T * quiet)[0]
        out[day_names[d].split()[0]] = f"{busy[0]}:00 to {busy[-1] + 1}:00" if len(busy) else "never"
    return out
_night = level[:, [0, 1, 2, 3, 4, 5, 22, 23]] / quiet
_spec = {name: spectrum(two.slice(t1, t2)[0]) for name, (t1, t2) in examples.items()}
_f = _spec["Monday 2 am"][0]
_band = (_f >= 1.5) & (_f <= 8)
_diff = _spec["Monday 1 pm"][1][_band] - _spec["Monday 2 am"][1][_band]
_low = (_f >= 0.6) & (_f <= 1.0)
_lo_diff = _spec["Monday 1 pm"][1][_low] - _spec["Monday 2 am"][1][_low]
_p, _db = get_nlnm()                                  # periods from longest to shortest
_sel = (_f >= 0.7) & (_f <= 5)
_above = _spec["Monday 2 am"][1][_sel] - np.interp(np.log10(_f[_sel]), np.log10(1 / _p), _db)
_r = np.abs(ch.response.get_evalresp_response_for_frequencies(np.array([5.0, 10.0, 15.0]), output="VEL"))   # at exactly 5, 10, 15 Hz
_values = {
    "live": client is not None, "n_hours": int(np.sum(np.isfinite(level))),
    "sensor": ch.sensor.description if ch.sensor else "", "elevation": float(sta_info.elevation),
    "resp10": float(_r[1] / _r[0]), "resp15": float(_r[2] / _r[0]),
    "level_2am": _lv["Monday 2 am"], "level_1pm": _lv["Monday 1 pm"], "quiet": float(quiet),
    "night_max": float(np.nanmax(_night)), "night_max_up": _math.ceil(10 * float(np.nanmax(_night))) / 10,
    "weekday_peak": float(np.nanmax(np.nanmedian(level[:5], axis=0) / quiet)),
    "weekend_peak": float(np.nanmax(np.nanmedian(level[5:], axis=0) / quiet)),
    "rule2": _rule(2), "rule3": _rule(3), "rule5": _rule(5),
    "diff_p10": float(np.percentile(_diff, 10)), "diff_p90": float(np.percentile(_diff, 90)),
    "diff_low": float(np.median(_lo_diff)),
    "above_nlnm_p10": float(np.percentile(_above, 10)), "above_nlnm_p90": float(np.percentile(_above, 90)),
}
print("UHSN_CHECK " + _json.dumps(_values))
