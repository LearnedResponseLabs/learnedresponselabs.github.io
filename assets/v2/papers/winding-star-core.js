// The mathematics behind winding-star.js: five lines, the order in which they are read, and how often a point counts.
// SPDX-License-Identifier: Apache-2.0
const WindingStar = (() => {
  'use strict';
  // The paper's sum over one propagator for m = 2 and n = 5. Line j has the direction of NORMAL[j] turned by a right angle, and the offset d[j].
  // A point w is on its + side if w · NORMAL[j] < d[j]. ORDER[k] lists the lines as they are read. In both orders the normal turns by (k + 1)/2 full
  // turns in one round, and k is odd, so no sign has to be switched on the way from the last line back to the first.
  // For k = 3 every choice of the offsets comes from an amplituhedron. For k = 1 only those do for which the lines are the sides of a convex pentagon.
  const N = 5, NORMAL = [0, 1, 2, 3, 4].map(j => { const t = Math.PI * (.5 + .4 * j); return [Math.cos(t), Math.sin(t)]; }), ORDER = { 3: [0, 2, 4, 1, 3], 1: [0, 1, 2, 3, 4] };
  const dot = (p, q) => p[0] * q[0] + p[1] * q[1], cross = (p, q) => p[0] * q[1] - p[1] * q[0], side = (d, j, w) => d[j] - dot(NORMAL[j], w);
  const meet = (d, i, j) => { const a = NORMAL[i], b = NORMAL[j], D = cross(a, b); return [(d[i] * b[1] - d[j] * a[1]) / D, (d[j] * a[0] - d[i] * b[0]) / D]; };
  // The signs of a point in the order of the labels 1 to 5, how often they change on the way around, and how often the point then counts.
  const signs = (d, k, w) => ORDER[k].map(j => side(d, j, w) > 0 ? 1 : -1), changes = s => s.filter((x, a) => x !== s[(a + 1) % N]).length, count = (k, c) => (k + 1 - c) / 2;
  // The closed polygon has a corner where each line meets the next one. Its signed area counts every point as often as the polygon winds around it.
  const polygon = (d, k) => ORDER[k].map((j, a) => meet(d, j, ORDER[k][(a + 1) % N])), area = ps => ps.reduce((s, p, i) => s + cross(p, ps[(i + 1) % ps.length]), 0) / 2;
  // The two ends of the polygon's side on line j: first the one in the direction of the normal turned to the left.
  const ends = (d, k, j) => { const s = (k + 1) / 2; return [meet(d, j, (j + s) % N), meet(d, j, (j + N - s) % N)]; };
  function cut(ps, f) { const out = []; ps.forEach((p, i) => { const q = ps[(i + 1) % ps.length], a = f(p), b = f(q); if (a >= 0) out.push(p); if (a * b < 0) out.push([0, 1].map(t => p[t] + a / (a - b) * (q[t] - p[t]))); }); return out; }
  // All regions between the lines, inside a large square, each with its signs by line.
  function cells(d) {
    let list = [{ at: [[-9, -9], [9, -9], [9, 9], [-9, 9]], s: [] }];
    for (let j = 0; j < N; j++) list = list.flatMap(c => [1, -1].map(e => ({ at: cut(c.at, p => e * side(d, j, p)), s: [...c.s, e] })).filter(c => c.at.length > 2 && area(c.at) > 1e-6));
    return list;
  }
  const counted = (cell, k) => count(k, changes(ORDER[k].map(j => cell.s[j])));
  // The offsets of line j for which it meets all other lines inside the circle with radius r around the middle. This condition is convex in d, so a straight way between two good choices stays good.
  function room(d, j, r) {
    let lo = -Infinity, hi = Infinity;
    for (let i = 0; i < N; i++) if (i !== j) { const c = dot(NORMAL[i], NORMAL[j]), h = Math.abs(cross(NORMAL[i], NORMAL[j])) * Math.sqrt(Math.max(0, r * r - d[i] * d[i])); lo = Math.max(lo, d[i] * c - h); hi = Math.min(hi, d[i] * c + h); }
    return [lo, hi];
  }
  return { N, NORMAL, ORDER, dot, side, meet, signs, changes, count, polygon, area, ends, cells, counted, room };
})();
if (typeof module !== 'undefined') module.exports = WindingStar;
