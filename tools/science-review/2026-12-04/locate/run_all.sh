#!/bin/sh
# Re-run every check; outputs go to *.out next to each script.
set -e
cd /home/claude/review/locate
PY="/home/claude/sci/bin/python -I"
node c1_geo.mjs > c1_geo.out
$PY c1_geo_ellipsoid.py > c1_geo_ellipsoid.out
$PY c1c_geocentric.py > c1c_geocentric.out
$PY c2_sp_constant.py > c2_sp_constant.out
node c3_locate_app.mjs > c3_locate_app.out
$PY c3_locate_indep.py > c3_locate_indep.out
$PY c4_traveltimes.py 2>&1 | grep -v "Error with this phase" > c4_traveltimes.out
$PY c4b_exact_points.py 2>&1 | grep -v "Error with this phase"
node c4b_teleseism_js.mjs > c4b_teleseism_js.out
node c5_refraction.mjs > c5_refraction.out
$PY c6_quake_waves.py > c6_quake_waves.out
$PY c6b_standins.py > c6b_standins.out
node c7_misc.mjs > c7_misc.out
$PY c7b_magna_delay.py > c7b_magna_delay.out
cd /mnt/user-data/uploads/2026_11_Shake && node --test tests/geo.test.js tests/locate.test.js tests/traveltime.test.js tests/teleseism.test.js tests/record-section.test.js tests/clear-s.test.js tests/linefit.test.js tests/explorer-sample.test.js 2>&1 | grep -E "^(not )?ok|^# (pass|fail)" > /home/claude/review/locate/tests_run.txt
