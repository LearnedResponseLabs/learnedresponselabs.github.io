// The mathematics behind the picture of "What does one tree amplitude remember?": a house has four corners, and a wall through any two of them, so six walls. Two straight walks through one point O cross all six.
// Along the walks O + s u and O + t v a wall is known only by its two crossings s and t. Whether three walls meet in one point is decided with whole numbers. SPDX-License-Identifier: Apache-2.0
const House = (() => {
  'use strict';
  const PAIRS = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], cross = (a, b) => a[0] * b[1] - a[1] * b[0], less = (a, b) => [a[0] - b[0], a[1] - b[1]];
  // The crossings of a house, named in the order in which they come along each walk. s = c / a on the first walk, t = c / b on the second. right[i] is the crossing of the second walk that belongs to crossing i of the first.
  function plan({ P, O, u, v }) {
    const walls = PAIRS.map(([i, j]) => { const d = less(P[j], P[i]); return { c: cross(less(P[i], O), d), a: cross(u, d), b: cross(v, d) }; }), by = e => [0, 1, 2, 3, 4, 5].sort((i, j) => walls[i].c / walls[i][e] - walls[j].c / walls[j][e]), first = by('a'), second = by('b');
    return { P, O, u, v, s: first.map(k => walls[k].c / walls[k].a), t: second.map(k => walls[k].c / walls[k].b), A: first.map(k => [BigInt(walls[k].a), BigInt(walls[k].c)]), B: second.map(k => [BigInt(walls[k].b), BigInt(walls[k].c)]), right: first.map(k => second.indexOf(k)), names: first.map(k => PAIRS[k]) };
  }
  // A wall through crossings s and t is the line x / s + y / t = 1, so three walls meet in one point when the three points (1/s, 1/t) lie on a line that misses the origin. Each point is written as whole numbers [x, y, w].
  const dual = (h, i, j) => { const [a, c] = h.A[i], [b, e] = h.B[j]; return [a * e, b * c, c * e]; }, det = (p, q, r) => p[0] * (q[1] * r[2] - q[2] * r[1]) - p[1] * (q[0] * r[2] - q[2] * r[0]) + p[2] * (q[0] * r[1] - q[1] * r[0]);
  // The wall x / s + y / t = 1 as the pair (1/s, 1/t), and the point where two walls cross.
  const THREES = [0, 1, 2, 3, 4, 5].flatMap(i => [0, 1, 2, 3, 4, 5].flatMap(j => [0, 1, 2, 3, 4, 5].map(k => [i, j, k]))).filter(([i, j, k]) => i < j && j < k), lines = (h, join) => join.map((j, i) => [1 / h.s[i], 1 / h.t[j]]);
  const meet = (h, a, b) => { const e = cross(a, b), x = (b[1] - a[1]) / e, y = (a[0] - b[0]) / e; return [h.O[0] + x * h.u[0] + y * h.v[0], h.O[1] + x * h.u[1] + y * h.v[1]]; };
  // The corners that a way to join the crossings gives: join[i] is the crossing of the second walk that crossing i of the first is joined to.
  function corners(h, join) {
    const D = join.map((j, i) => dual(h, i, j)), L = lines(h, join);
    return THREES.filter(([i, j, k]) => det(D[i], D[j], D[k]) === 0n && D[i][0] * D[j][1] !== D[i][1] * D[j][0]).map(w => ({ walls: w, at: meet(h, L[w[0]], L[w[1]]) }));
  }
  // The places in the drawing where three walls only seem to meet: their three crossings are different points, less than `size` apart. A place beside a corner that was found is left out.
  function misses(h, join, [left, right, top, low], size = 5) {
    const found = corners(h, join), L = lines(h, join), far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), out = [];
    for (const w of THREES) {
      const [a, b, c] = w.map(i => L[i]), P = [meet(h, a, b), meet(h, a, c), meet(h, b, c)], at = [0, 1].map(e => (P[0][e] + P[1][e] + P[2][e]) / 3);
      if (!found.some(f => f.walls.join() === w.join() || far(f.at, at) < 14) && at[0] > left && at[0] < right && at[1] > top && at[1] < low && far(P[0], P[1]) < size && far(P[0], P[2]) < size && far(P[1], P[2]) < size && !out.some(q => far(q, at) < 14)) out.push(at);
    }
    return out;
  }
  return { plan, corners, misses };
})();
if (typeof module !== 'undefined') module.exports = House;
