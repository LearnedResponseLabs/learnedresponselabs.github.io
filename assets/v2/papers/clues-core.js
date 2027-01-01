// The decisions behind the picture "clues". 200 dots stand for networks that were seen through a sample of their people. From left to right a dot shows what the numbers of friends say, and from below to above how many pairs of the
// sampled people have three friends in common. A straight line from one end A to another end B divides the picture. The side on the right hand of somebody who walks from A to B gets the answer "decided once", the other side the answer "each time".
// All places are whole numbers, tenths of a unit of the drawing. Uses no other script but the list of dots. SPDX-License-Identifier: Apache-2.0
const Clues = (() => {
  'use strict';
  const data = typeof CrowdsData !== 'undefined' ? CrowdsData : require('./crowds-data.js'), { once, each, frame, mid, unit, row, zero } = data, [LEFT, TOP, RIGHT, FLOOR] = frame, ENOUGH = 35;
  const dots = [...once.map(at => ({ at, once: true })), ...each.map(at => ({ at, once: false }))].map(d => ({ ...d, pairs: (zero - d.at[1]) / row }));
  // Positive on the right hand, negative on the left hand, and 0 on the line. The heights of the drawing grow downward. The products of whole numbers are exact.
  const side = ([a, b], p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
  // A dot is judged wrongly if it does not lie strictly on its own side.
  const right = (L, d) => d.once ? side(L, d.at) > 0 : side(L, d.at) < 0, wrong = L => dots.filter(d => !right(L, d)).length;
  // The line through a point in a direction, cut off at the frame, in whole tenths. The first end is where one enters the frame. null if the line misses the frame or only touches a corner.
  function cut([x, y], [u, v]) {
    let a = -Infinity, b = Infinity; for (const [p, d, lo, hi] of [[x, u, LEFT, RIGHT], [y, v, TOP, FLOOR]]) { if (Math.abs(d) < 1e-9) { if (p < lo || p > hi) return null; continue; } const s = (lo - p) / d, t = (hi - p) / d; a = Math.max(a, Math.min(s, t)); b = Math.min(b, Math.max(s, t)); }
    const l = Math.hypot(u, v); return (b - a) * l < 300 ? null : [a, b].map(t => [Math.round(x + t * u), Math.round(y + t * v)]);
  }
  const flat = L => L[0][1] === L[1][1], upright = L => L[0][0] === L[1][0];
  // The best upright line, the best level line and a line with the fewest wrong dots of all. crowds.py finds them by trying all lines, and the check does it again.
  const BEST = data.best;
  return { dots, frame, mid, unit, row, zero, ENOUGH, side, right, wrong, cut, flat, upright, BEST };
})();
if (typeof module !== 'undefined') module.exports = Clues;
