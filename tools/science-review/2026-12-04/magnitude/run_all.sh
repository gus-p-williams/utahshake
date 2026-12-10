#!/bin/sh
# Rerun every magnitude check; outputs go to out/. Order matters: dump_code.mjs first.
set -e
cd /home/claude/review/magnitude
PY=/home/claude/sci/bin/python
(cd /mnt/user-data/uploads/2026_11_Shake && node --test tests/magnitude.test.js tests/qe-magnitude.test.js tests/units.test.js) > out/node-tests.out 2>&1
node dump_code.mjs > out/dump_code.out
$PY -I check1_wa_response.py > out/check1.out
$PY -I check2_real_traces.py > out/check2.out
$PY -I check2c_which_wa.py > out/check2c.out
$PY -I check3_uuss_internal.py > out/check3.out
$PY -I check4_pair_fig2_vertical.py > out/check4.out
$PY -I check5_magna_clipping.py > out/check5.out
$PY -I check5b_tcmu.py > out/check5b.out
$PY -I check6_numbers_units.py > out/check6.out
node check7_noise_rate.mjs > out/check7.out
$PY -I check8_junction_csv.py > out/check8.out
node check10_response.mjs > out/check10.out
node check11_clip_synthetic.mjs > out/check11.out

$PY -I check9_misc.py > out/check9.out
echo done
