// The small box that reads a note by its mark, on the helicorder and the hourly noise (D16):
// pointing at a flag or a shaded span (or tapping it, or moving the keyboard cursor onto it)
// shows when it happened, its kind and its words. The box is aria-hidden; each plot's hidden
// status line says the same for screen readers.
import { noteWhenText, kindLabel, TIME_ZONE } from '../lib/day-view.js';

const fmtSec = new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, hour: 'numeric', minute: '2-digit', second: '2-digit' });
const clock = (ms) => fmtSec.format(new Date(ms)).replace(/\s/g, ' ');

/**
 * The box's lines for these hits (lib/day-view.js noteHits), up to three:
 * [when, what], e.g. ["11:13–11:53 AM", "School day and bells: Wasatch High School: lunch"].
 */
export function tipLines(hits) {
  const lines = hits.slice(0, 3).map(({ note: n, part }) => {
    const what = `${kindLabel(n.kind)}: ${n.label || '(no words yet)'}`;
    if (part === 'p' || part === 's') return [`${part.toUpperCase()} expected ${clock(part === 'p' ? n.p : n.s)}`, what];
    return [noteWhenText(n), what];
  });
  if (hits.length > 3) lines.push(['', `and ${hits.length - 3} more`]);
  return lines;
}

/** One line of text for a screen reader. */
export const sayLine = ([when, what]) => (when ? `${when}, ${what}` : what);

/**
 * Fill the box and place it by a mark: centered on x, just above `top` if there is room,
 * otherwise just below `bottom`; kept inside the plot's width.
 * @param {HTMLElement|null} tip absolutely positioned in the plot's wrapper
 * @param {string[][]} lines [when, what] pairs; empty hides the box
 * @param {{x:number, top:number, bottom:number, width:number}|null} at px in the wrapper
 */
export function showTip(tip, lines, at) {
  if (!tip) return;
  if (!at || !lines.length) { tip.hidden = true; return; }
  tip.replaceChildren(...lines.map(([when, what]) => {
    const div = document.createElement('div');
    if (when) {
      const b = document.createElement('b');
      b.textContent = when;
      div.append(b, ' · ');
    }
    div.append(what);
    return div;
  }));
  tip.hidden = false;
  const w = tip.offsetWidth;
  const h = tip.offsetHeight;
  const above = at.top - 8 - h;
  tip.style.left = `${Math.round(Math.max(2, Math.min(at.width - w - 2, at.x - w / 2)))}px`;
  tip.style.top = `${Math.round(above >= 2 ? above : at.bottom + 8)}px`;
}
