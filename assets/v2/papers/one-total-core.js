// The mathematics behind one-total.js: a convex polygon, the triangles that tile it, and the area that each of them stands for at a point.
// SPDX-License-Identifier: Apache-2.0
const OneTotal = (() => {
  'use strict';
  // A convex polygon is the amplituhedron with k = 1 and m = 2. Its tiles are the triangles on three of its corners, and its tilings are its
  // triangulations. At a point Y the form of the triangle abc is (2 area abc)² / (D(ab) D(bc) D(ca)) dx dy, where D(ab) is twice the signed
  // area of the triangle Y, a, b. Corners are listed counterclockwise, with y upward.
  const POLY = [[.93, .40], [.12, .98], [-.82, .62], [-.98, -.30], [-.18, -1], [.80, -.66]];
  const less = (p, q) => [p[0] - q[0], p[1] - q[1]], cross = (u, v) => u[0] * v[1] - u[1] * v[0], D = (Y, a, b) => cross(less(b, a), less(Y, a));
  const term = (P, Y, [a, b, c]) => D(P[c], P[a], P[b]) ** 2 / (D(Y, P[a], P[b]) * D(Y, P[b], P[c]) * D(Y, P[c], P[a]));
  // The line ab as a point: it lies in the direction from Y that is perpendicular to the line, at 1 / (distance from Y to the line).
  const dual = (P, Y, a, b) => { const u = less(P[b], P[a]), d = D(Y, P[a], P[b]); return [u[1] / d, -u[0] / d]; };
  const tileArea = (P, Y, [a, b, c]) => [dual(P, Y, a, b), dual(P, Y, b, c), dual(P, Y, c, a)], shape = (P, Y) => P.map((_, i) => dual(P, Y, i, (i + 1) % P.length));
  const area = ps => ps.reduce((s, p, i) => s + cross(p, ps[(i + 1) % ps.length]), 0) / 2;
  // A triangulation is a sorted list of cuts [a, b] with a < b.
  const key = cuts => cuts.map(c => c.join('')).sort().join(' '), side = (n, a, b) => b - a === 1 || b - a === n - 1;
  function tiles(n, cuts) {
    const has = (a, b) => side(n, a, b) || cuts.some(c => c[0] === a && c[1] === b), out = [];
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) if (has(a, b) && has(b, c) && has(a, c)) out.push([a, b, c]);
    return out;
  }
  // Takes one cut away and draws the other diagonal of the four corners around it.
  function flip(n, cuts, i) { const [a, c] = cuts[i], far = tiles(n, cuts).filter(t => t.includes(a) && t.includes(c)).map(t => t.find(x => x !== a && x !== c)).sort((x, y) => x - y); return cuts.map((k, j) => j === i ? far : k); }
  const inside = (P, Y, t) => t.every((a, i) => D(Y, P[a], P[t[(i + 1) % 3]]) > 0);
  // The tile with the point, and the others.
  const split = (P, Y, cuts) => { const all = tiles(P.length, cuts), home = all.find(t => inside(P, Y, t)); return { home, others: all.filter(t => t !== home) }; };
  // All triangulations in a round, each one flip from the one before. The first is the zigzag, and the round is found by trying.
  function tour(n) {
    const zig = []; for (let a = 0, b = n - 1; b - a > 2;) { if (zig.length % 2) b--; else a++; zig.push([a, b]); }
    const many = [1, 1]; for (let i = 2; i < n - 1; i++) many[i] = many[i - 1] * 2 * (2 * i - 1) / (i + 1);
    const path = [zig], used = new Set([key(zig)]), near = c => c.map((_, i) => flip(n, c, i));
    const walk = () => { const here = path.at(-1); if (path.length === many[n - 2]) return near(here).some(c => key(c) === key(zig)); for (const c of near(here)) if (!used.has(key(c))) { used.add(key(c)); path.push(c); if (walk()) return true; path.pop(); used.delete(key(c)); } return false; };
    if (!walk()) throw Error('no round'); return path;
  }
  return { POLY, D, term, dual, tileArea, shape, area, key, tiles, flip, inside, split, tour };
})();
if (typeof module !== 'undefined') module.exports = OneTotal;
