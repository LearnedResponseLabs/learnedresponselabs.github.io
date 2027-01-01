// The decisions behind the picture "margins". 288 simulated graphs lie at their true places: from left to right the mean of a habit, from below to above its variance. Each has an estimate and a box around it, and one size governs all boxes.
// A box is computed as in Section 5 of the paper, in whole numbers of units of 1/2^24. All products stay below 2^53, so they are exact. Uses no other script but the list of dots. SPDX-License-Identifier: Apache-2.0
const Margins = (() => {
  'use strict';
  const data = typeof MarginsData !== 'undefined' ? MarginsData : require('./margins-data.js'), { frame, widths, sizes } = data, D = 2 ** 24, MOST = 2000, ALL = data.dots.length;
  const dots = data.dots.map(([px, py, x, y, need, kind]) => ({ at: [px, py], x, y, need, kind })), [FLOOR, ARCH] = [0, 1].map(k => dots.filter(d => d.kind === k));
  // The four scales of a box belong to one of eighteen cells of estimates.
  const scales = ({ x, y }) => widths[3 * Math.min(5, Math.floor(6 * x / D)) + Math.min(2, Math.floor(3 * D * y / Math.max(1, x * (D - x))))];
  // The whole part of a square root. The loops mend a rounded value.
  const root = q => { let r = Math.floor(Math.sqrt(q)); while (r * r > q) r--; while ((r + 1) * (r + 1) <= q) r++; return r; };
  // The box of a graph at size k, a whole number: left, right, bottom and top. What no distribution can have is cut away.
  function box(d, k) {
    const [a, b, c, e] = scales(d), low = Math.max(0, d.y - k * c), q = D * D - 4 * D * low, r = root(q), m = Math.floor((D - r - (r * r < q ? 1 : 0)) / 2), left = Math.max(m, d.x - k * a), right = Math.min(D - m, d.x + k * b), z = Math.max(left, Math.min(right, D / 2));
    return [left, right, low, Math.min(d.y + k * e, Math.ceil(z * (D - z) / D))];
  }
  // A box holds its dot from the size on that the dot needs.
  const holds = (d, k) => d.need <= k, held = (L, k) => L.filter(d => holds(d, k)).length;
  // Nine of ten boxes are right. So are they on the floor and on the arch, or not.
  const ninth = (L, k) => 10 * held(L, k) >= 9 * L.length, unfair = k => ninth(dots, k) && 4 * held(ARCH, k) <= 3 * ARCH.length;
  // The dot that is ringed at first: of the dots on the arch that the smaller size of the paper misses, the one nearest to the middle.
  const off = d => Math.abs(d.at[0] - frame.left - frame.wide / 2), FIRST = ARCH.filter(d => !holds(d, sizes[0])).reduce((a, b) => off(b) < off(a) ? b : a);
  return { frame, sizes, D, MOST, ALL, dots, FLOOR, ARCH, scales, box, holds, held, ninth, unfair, START: 500, FIRST };
})();
if (typeof module !== 'undefined') module.exports = Margins;
