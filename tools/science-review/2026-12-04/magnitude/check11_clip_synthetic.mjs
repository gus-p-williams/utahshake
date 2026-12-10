// Check 11: isClipped() (lib/signal.js) on synthetic 16-bit records: clean rail, rail with 0-7 count
// dither, and a clean rail plus one glitch sample beyond it.
// Run: node /home/claude/review/magnitude/check11_clip_synthetic.mjs
import { pathToFileURL } from 'node:url';
const { isClipped, flatTopInfo } = await import(pathToFileURL('/mnt/user-data/uploads/2026_11_Shake/docs/app/js/lib/signal.js').href);
const n = 3000, rail = 32767;
let seed = 3; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const make = (mode) => Float32Array.from({ length: n }, (_, i) => {
  let x = Math.round(80000 * Math.sin(2 * Math.PI * 2 * i / 100) * Math.exp(-(((i - 1500) / 600) ** 2)));
  if (Math.abs(x) >= rail) { x = Math.sign(x) * rail; if (mode === 'dither') x -= Math.sign(x) * Math.floor(rnd() * 8); }
  if (mode === 'glitch' && i === 2900) x = 33000; if (mode === 'glitch' && i === 2950) x = -33000;
  return x;
});
for (const m of ['clean', 'dither', 'glitch']) {
  const d = make(m); const f = flatTopInfo(d);
  console.log(`${m.padEnd(6)}: isClipped ${isClipped(d)}  longest run at extreme ${f.longestRun}  samples at |x|>=32765: ${d.filter((x) => Math.abs(x) >= 32765).length}`);
}
