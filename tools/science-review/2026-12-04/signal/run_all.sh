#!/bin/sh
# Re-run every signal-processing check. Usage: sh run_all.sh [/path/to/repo]
# Outputs go to the matching NN_*.txt files next to each script.
set -e
cd "$(dirname "$0")"
REPO=${1:-/mnt/user-data/uploads/2026_11_Shake}
PY=/home/claude/sci/bin/python
S=$REPO/docs/app/data/samples
(cd "$REPO" && node --test tests/signal-extra.test.js tests/spectral.test.js tests/spectrogram-axis.test.js tests/spectrogram-band.test.js tests/noise.test.js tests/hv.test.js tests/stack.test.js tests/hodogram.test.js tests/motion.test.js tests/audify.test.js tests/bench.test.js tests/wiggle.test.js tests/wave-sim.test.js tests/wave-motion.test.js tests/helicorder-carpet.test.js tests/day-view.test.js tests/shake-viewer-zoom-filter.test.js) > 00_node_tests.txt 2>&1 || true
$PY -I 01_component_gains.py $S > 01_component_gains.txt
$PY -I 02_inventory_samples.py $S > 02_inventory_samples.txt 2>&1
node 03_filters.mjs $REPO && $PY -I 03_filters.py > 03_filters.txt 2>/dev/null
node 04_spectral.mjs $REPO > /dev/null && $PY -I 04_spectral.py > 04_spectral.txt
$PY -I 05_noise_models.py $REPO > 05_noise_models.txt
$PY -I 06_psd_make.py && node 06_psd.mjs $REPO && $PY -I 06_psd.py > 06_psd.txt
$PY -I 07_realdata.py $S > 07_realdata.txt 2>&1
$PY -I 07b_mtpu_bands.py > 07b_mtpu_bands.txt
(cd "$REPO" && node tools/quake-explorer/answer-key.mjs) > 07_answer_key_tool_output.txt 2>&1 || true
node 09_motion.mjs $REPO > 09_motion.txt && $PY -I 09_motion.py >> 09_motion.txt
$PY -I 10_hv_make.py && node 10_hv.mjs $REPO > 10_hv.txt && $PY -I 10_hv.py > 10_hv_py.txt
node 11_stack.mjs $REPO > 11_stack.txt && $PY -I 11_stack.py >> 11_stack.txt
node 12_audify_fir.mjs $REPO > 12_audify_fir.txt
node 13_bench.mjs $REPO > 13_bench.txt
node 14_wiggle_waves.mjs $REPO > 14_wiggle_waves.txt
$PY -I 15_sandpoint.py $S > 15_sandpoint.txt 2>&1
node 16_carpet.mjs $REPO > 16_carpet.txt
node 17_response_digital.mjs $REPO > 17_response_digital.txt
$PY -I 18_sandpoint_peak.py $S > 18_sandpoint_peak.txt
node 19_resolution.mjs $REPO > 19_resolution.txt
$PY -I 20_rt_ratios.py > 20_rt_ratios.txt && $PY -I 20b_rt_sensitivity.py > 20b_rt_sensitivity.txt
$PY -I 21_suu_vertical.py > 21_suu_vertical.txt 2>&1 && $PY -I 21b_for1_szcu.py > 21b_for1_szcu.txt
node 22b_app_ptime.mjs $REPO > 22b_app_ptime.txt && $PY -I 22_sandpoint_baz.py > 22_sandpoint_baz.txt
echo done
