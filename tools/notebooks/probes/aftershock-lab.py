# Probe for aftershock-lab.ipynb (tools/notebooks/check.py and lite-check.mjs run it after the notebook's
# last cell, in the same kernel). It collects the results in _values and prints them as
# one line, "UHSN_CHECK " + JSON. Keep it to plain Python: it also runs in the browser.
import json as _json
def _chance(D, M):
    K_D, c_D, p_D, _ = fit_omori(times, 0, D)
    n_week = K_D * float(omori_integral(c_D, p_D, D, D + 7))
    return 100 * (1 - math.exp(-n_week * 10 ** (-b * (M - Mc))))
_b_range = [b_value(m_round[use], m)[0] for m in (0.7, 0.9, 1.1, 1.3, 1.5)]
_p10 = fit_omori(times, 0, 10)[2]
_p280 = fit_omori(times, 0, 280)[2]
_m4 = {D: int(np.sum((days >= D) & (days < D + 7) & (mag >= 4))) for D in (1, 7, 21, 28)}
def _forecasts(start):
    out = []
    for D in FORECAST_DAYS:
        K_D, c_D, p_D, _ = fit_omori(times, start, D)
        e = K_D * float(omori_integral(c_D, p_D, D, D + 1))
        lo, hi = poisson_range(e)
        a = int(np.sum((times >= D) & (times < D + 1)))
        out.append((e, lo, hi, a, p_D))
    return out
def _covered(e, lo, hi):                       # chance a correct Poisson forecast lands in [lo, hi]
    k, pr, s = 0, math.exp(-e), 0.0
    while k <= hi:
        if k >= lo: s += pr
        k += 1; pr *= e / k
    return s
_f0, _f25 = _forecasts(0), _forecasts(0.25)
_t2 = days[(days > 1e-6) & (m_round >= 2.0 - 1e-9)]
_K2, _c2, _p2, _ = fit_omori(_t2, 0, 90)
_ml = use & (mag_type == "ml")
_aft1 = use & (mag < 1.0); _big = use & (mag >= 1.5)
_early = (days > 1e-6) & (days < 2 / 1440) & (mag_type == "md")
_values = {
    "live": source.startswith("live"), "n": len(rows), "before": int(np.sum(days < -1e-6)),
    "n_md": int(np.sum(mag_type == "md")), "n_ml": int(np.sum(mag_type == "ml")), "n_mw": int(np.sum(mag_type == "mw")),
    "biggest_mag": float(mag[biggest]), "biggest_min": float(days[biggest] * 1440),
    "gap": float(MAINSHOCK_MAG - mag[biggest]),
    "m_most": float(m_most), "Mc": float(Mc), "b": float(b), "b_err": float(b_err), "n_b": int(n_b),
    "b_min": float(min(_b_range)), "b_max": float(max(_b_range)),
    "b_kept": float(b_value(m_round[after], Mc)[0]),
    "p": float(p), "c": float(c), "c_min": float(c * 1440), "K": float(K), "n_fit": int(np.sum(times < FIT_END)),
    "p10": float(_p10), "p280": float(_p280),
    "inside": int(inside), "n_days": int(len(R)),
    "miss": float(np.mean(np.abs(R[:, 0] - R[:, 3]))), "miss_lazy": float(np.mean(np.abs(R[:, 4] - R[:, 3]))),
    "m4_d1": _chance(1, 4), "m4_d7": _chance(7, 4), "m4_d21": _chance(21, 4), "m4_d28": _chance(28, 4),
    "m5_d1": _chance(1, 5), "real_m4_d21": _m4[21], "real_m4_d28": _m4[28],
    "above": ", ".join(str(D) for D, f in zip(FORECAST_DAYS, _f0) if f[3] > f[2]),
    "n_above": sum(f[3] > f[2] for f in _f0), "n_below": sum(f[3] < f[1] for f in _f0),
    "sum_fc": sum(f[0] for f in _f0), "sum_real": sum(f[3] for f in _f0),
    "correct_inside": sum(_covered(*f[:3]) for f in _f0),
    "miss_wo1": float(np.mean(np.abs(R[1:, 0] - R[1:, 3]))), "lazy_wo1": float(np.mean(np.abs(R[1:, 4] - R[1:, 3]))),
    "lazy_d1": float(abs(R[0, 4] - R[0, 3])),
    "p_d1": float(_f0[0][4]), "p_wk_min": float(min(f[4] for f in _f0[:7])), "p_wk_max": float(max(f[4] for f in _f0[:7])),
    "inside_25": sum(f[1] <= f[3] <= f[2] for f in _f25), "sum_fc_25": sum(f[0] for f in _f25),
    "p_d1_25": float(_f25[0][4]), "n_below_25": sum(f[3] < f[1] for f in _f25),
    "b_ml": float(b_value(m_round[_ml], 1.5)[0]), "b_ml_err": float(b_value(m_round[_ml], 1.5)[1]),
    "b_mc15": float(b_value(m_round[use], 1.5)[0]),
    "c2": float(_c2), "c2_min": float(_c2 * 1440), "p2": float(_p2),
    "md_small": float(np.mean(mag_type[_aft1] == "md")), "ml_big": float(np.mean(mag_type[_big] == "ml")),
    "early_md_min": float(mag[_early].min()), "early_md_max": float(mag[_early].max()),
    "energy": float(10 ** (1.5 * round(MAINSHOCK_MAG - mag[biggest], 1))),
}
print("UHSN_CHECK " + _json.dumps(_values))
