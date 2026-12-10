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
}
print("UHSN_CHECK " + _json.dumps(_values))
