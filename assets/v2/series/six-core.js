// Six particles in the simplest theory: the mathematics behind the picture on the page of the series "Marked disks". No drawing here, so that it can be tested alone. SPDX-License-Identifier: Apache-2.0
// Marks 1, 5 and 6 are pinned at 0, 1 and infinity. Marks 2, 3 and 4 roll between 1 and 5. Marks 1 and 5 push them, and they push one another with the strength c.
// The strengths are our own choice. Each order of 2, 3 and 4 has exactly one place of rest: the energy is convex as long as no two marks meet.
const Six = (() => {
  'use strict';
  const LOW = [3, 4, 4], HIGH = [5, 4, 3], ORDERS = ['234', '243', '324', '342', '423', '432'], PAIRS = [[0, 1], [0, 2], [1, 2]];   // the push of mark 1 and of mark 5 on 2, 3, 4
  const order = x => [0, 1, 2].sort((i, j) => x[i] - x[j]).map(i => i + 2).join('');
  // The force on each free mark, and the table H that says how the forces change.
  function forces(c, x) {
    const g = x.map((v, i) => LOW[i] / v - HIGH[i] / (1 - v)), H = x.map((v, i) => [0, 1, 2].map(j => i === j ? LOW[i] / v ** 2 + HIGH[i] / (1 - v) ** 2 : 0));
    for (const [i, j] of PAIRS) { const d = x[i] - x[j], q = c / d ** 2; g[i] += c / d; g[j] -= c / d; H[i][i] += q; H[j][j] += q; H[i][j] -= q; H[j][i] -= q; }
    return { g, H };
  }
  const det = H => H[0][0] * (H[1][1] * H[2][2] - H[1][2] * H[2][1]) - H[0][1] * (H[1][0] * H[2][2] - H[1][2] * H[2][0]) + H[0][2] * (H[1][0] * H[2][1] - H[1][1] * H[2][0]);
  const solve = (H, g) => { const D = det(H); return [0, 1, 2].map(k => det(H.map((r, i) => r.map((v, j) => j === k ? g[i] : v))) / D); };   // Cramer's rule, and H is positive definite
  // One small step of the way to rest. u is the part of the way still to go that the step may take, and no gap shrinks by more than half, so the marks keep their order.
  function roll(c, x, u) {
    const { g, H } = forces(c, x), s = solve(H, g).map(v => v * u), at = [0, 1, 2].sort((i, j) => x[i] - x[j]), y = [0, ...at.map(i => x[i]), 1], d = [0, ...at.map(i => s[i]), 0]; let k = 1;
    for (let p = 0; p < 4; p++) if (d[p + 1] < d[p]) k = Math.min(k, (y[p + 1] - y[p]) / (d[p] - d[p + 1]) / 2);
    return x.map((v, i) => v + k * s[i]);
  }
  // The place of rest for an order of the free marks, such as '243'.
  function rest(c, w) { let x = [0, 0, 0]; [...w].forEach((k, i) => { x[k - 2] = (i + 1) / 4; }); for (let i = 0; i < 200; i++) { const y = roll(c, x, 1), d = Math.max(...y.map((v, j) => Math.abs(v - x[j]))); x = y; if (d < 1e-15) break; } return x; }
  // The number of a disk: 1 over the gaps between neighbors in the order 1 2 3 4 5, squared, over the determinant of H.
  const number = (c, x) => 1 / (x[0] * (x[1] - x[0]) * (x[2] - x[1]) * (1 - x[2])) ** 2 / det(forces(c, x).H);
  // The 14 drawings of six particles in a fixed order: three lines inside that do not cross, each with the strength of the particles on one side of it. [i, j] stands for the particles i to j.
  const LINES = [[1, 2], [2, 3], [3, 4], [4, 5], [1, 3], [2, 4], [3, 5], [1, 4], [2, 5]], cross = ([a, b], [c, d]) => (a < c && c <= b && b < d) || (c < a && a <= d && d < b);
  const DRAWINGS = LINES.flatMap((p, i) => LINES.slice(i + 1).flatMap((q, j) => cross(p, q) ? [] : LINES.slice(i + j + 2).filter(r => !cross(p, r) && !cross(q, r)).map(r => [p, q, r])));
  const push = (c, i, j) => j === 5 ? HIGH[i - 2] : i === 1 ? LOW[j - 2] : c;   // between marks i < j among 1 to 5. Between 1 and 5 the strength is not needed: no line has both on one side
  const line = (c, [i, j]) => { let s = 0; for (let a = i; a < j; a++) for (let b = a + 1; b <= j; b++) s += push(c, a, b); return s; };
  const drawn = c => DRAWINGS.map(t => 1 / t.reduce((p, l) => p * line(c, l), 1));
  // Everything that the picture shows for one strength: the places of rest, and the share of each disk in the sum of the drawings.
  function all(c) { const D = drawn(c), sum = D.reduce((a, b) => a + b, 0), at = {}, share = {}; for (const w of ORDERS) { at[w] = rest(c, w); share[w] = number(c, at[w]) / sum; } return { c, at, share, sum, drawn: D.map(v => v / sum) }; }
  // The rim: mark 1 stands at 200 degrees, mark 5 at -20 and mark 6 at the bottom. angle(x) is the place of x on it, back(a) undoes it.
  const T = Math.tan(55 * Math.PI / 180), angle = x => Math.PI / 2 - 2 * Math.atan((2 * x - 1) * T), back = a => (1 + Math.tan((Math.PI / 2 - a) / 2) / T) / 2;
  return { LOW, HIGH, ORDERS, PAIRS, LINES, DRAWINGS, order, forces, det, roll, rest, number, push, line, drawn, all, angle, back };
})();
if (typeof module !== 'undefined') module.exports = Six;
