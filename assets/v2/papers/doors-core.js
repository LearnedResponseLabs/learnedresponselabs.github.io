// The mathematics behind the picture of "Which pieces of the amplituhedron fit together?", for k = m = 2 and seven labels: a convex hexagon stands for the matrix, and at a point p of it the cut across
// the region is a fan of directions. The region fills the fan from "away from corner 0" to "towards 5". The first piece fills it up to "towards 4", the second one from "away from 1". README.md says why.
// Every yes or no is decided with whole numbers. SPDX-License-Identifier: Apache-2.0
const Doors = (() => {
  'use strict';
  // A point of the drawing as whole numbers [x, y, w], in sixteenths of a unit: it stands at (x / w, y / w) / 16.
  const GRID = 16, whole = p => [BigInt(Math.round(p[0] * GRID)), BigInt(Math.round(p[1] * GRID)), 1n], place = p => [0, 1].map(e => Number(p[e] * 65536n / p[2]) / 65536 / GRID), sign = x => x > 0n ? 1 : x < 0n ? -1 : 0;
  // Positive if a, b, c turn counterclockwise on the page, where y points down.
  const turn = (a, b, c) => a[1] * (b[0] * c[2] - b[2] * c[0]) - a[0] * (b[1] * c[2] - b[2] * c[1]) - a[2] * (b[0] * c[1] - b[1] * c[0]);
  const plus = (s, a, t, b) => a.map((v, i) => s * v + t * b[i]);
  // The number Delta of the paper: [025][134] - [014][235]. The two pieces have a common point if and only if it is positive.
  const delta = Q => turn(Q[0], Q[2], Q[5]) * turn(Q[1], Q[3], Q[4]) - turn(Q[0], Q[1], Q[4]) * turn(Q[2], Q[3], Q[5]);
  // Where the long diagonals cross: 03 with 25, 03 with 14, 14 with 25.
  const crossings = Q => { const t = (a, b, c) => turn(Q[a], Q[b], Q[c]); return [plus(t(0, 2, 5), Q[3], t(2, 3, 5), Q[0]), plus(t(0, 1, 4), Q[3], t(1, 3, 4), Q[0]), plus(t(1, 2, 5), Q[4], t(2, 4, 5), Q[1])]; };
  // What the cut at p shows: is each piece there, and if both are, do they overlap (1), leave a gap (-1) or touch (0)? A piece is there if p is strictly inside its triangle. On an edge of a triangle p is a
  // limiting case, and then the picture says only this.
  function fan(Q, p) {
    const at = (a, b, c) => Math.min(...[[a, b], [b, c], [c, a]].map(([i, j]) => sign(turn(Q[i], Q[j], p)))), one = at(0, 3, 4), two = at(1, 2, 5), first = one > 0, second = two > 0;
    return { first, second, edge: one === 0 || two === 0, meet: first && second ? -sign(turn(Q[1], Q[4], p)) : null };
  }
  // The point that the picture chooses by itself. If the pieces overlap: a point of the small triangle between the long diagonals, which is the set of all points where they do. It is close to the corner
  // 03 x 25, where the overlap is widest. If they do not: a point close to the same crossing where both pieces come, a part s of the way from there to the middle of the side 50. The parts are rounded to
  // 1/1024, so the point is exact.
  function spot(Q) {
    const C = crossings(Q);
    if (delta(Q) > 0n) { const [a, b, c] = C, w = a[2] * b[2] * c[2]; return [0, 1].map(e => 14n * a[e] * b[2] * c[2] + 3n * b[e] * a[2] * c[2] + 3n * c[e] * a[2] * b[2]).concat(20n * w); }
    const c = C[0], M = plus(1n, Q[0], 1n, Q[5]), P = C.map(place), m = place(M), far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), G = [0, 1].map(e => (P[0][e] + P[1][e] + P[2][e]) / 3);
    const stop = (a, b) => { const u = Number(turn(Q[a], Q[b], c)) / Number(c[2]), v = Number(turn(Q[a], Q[b], M)) / 2; return v < 0 ? u / (u - v) : 1; };          // how far one can go before the line ab
    const s = Math.min(.5, 1.6 * far(P[0], G) / far(P[0], m), .6 * stop(4, 0), .6 * stop(5, 1)), k = BigInt(Math.max(4, Math.floor(1024 * s)));
    return plus((1024n - k) * 2n, c, k * c[2], M).map((v, e) => e === 2 ? 2048n * c[2] : v);
  }
  // Keeps the hexagon convex: three neighbors in a row always span a triangle of at least LEAST square units, and all corners stay in the box. The allowed places for one corner form a convex polygon,
  // so on the straight way to the new place nothing goes wrong either. Gives the allowed place closest to q.
  const LEAST = 1500, BOX = [20, 340, 20, 292], area = (a, b, c) => (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]);
  const clip = (R, h) => R.flatMap((p, i) => { const q = R[(i + 1) % R.length], a = h(p), b = h(q), cut = [0, 1].map(e => p[e] + (q[e] - p[e]) * a / (a - b)); return a >= 0 ? (b >= 0 ? [p] : [p, cut]) : b >= 0 ? [cut] : []; });
  const rules = (P, i) => { const n = k => P[(i + k + 6) % 6]; return [x => area(n(-2), n(-1), x), x => area(n(-1), x, n(1)), x => area(x, n(1), n(2))].map(h => x => h(x) - LEAST); };
  const allowed = (P, i) => rules(P, i).reduce(clip, [[BOX[0], BOX[2]], [BOX[1], BOX[2]], [BOX[1], BOX[3]], [BOX[0], BOX[3]]]);
  function closest(R, q) {
    if (R.length < 3) return null; const d = R.map((a, i) => { const b = R[(i + 1) % R.length], u = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * u[0] + (q[1] - a[1]) * u[1]) / (u[0] ** 2 + u[1] ** 2 || 1))); return [a[0] + t * u[0], a[1] + t * u[1]]; });
    const s = R.map((a, i) => { const b = R[(i + 1) % R.length]; return Math.sign((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])); }); if (s.every(v => v >= 0) || s.every(v => v <= 0)) return q;
    return d.reduce((b, p) => Math.hypot(p[0] - q[0], p[1] - q[1]) < Math.hypot(b[0] - q[0], b[1] - q[1]) ? p : b);
  }
  // The corners after corner i has gone as close to q as it may, on the grid of sixteenths. Of the grid places around the closest allowed place it takes the first one that is allowed, and else it stays.
  function move(P, i, q) {
    const to = closest(allowed(P, i), q); if (!to) return P; const R = rules(P, i), near = to.map(v => Math.round(v * GRID)), spots = [-1, 0, 1].flatMap(x => [-1, 0, 1].map(y => [(near[0] + x) / GRID, (near[1] + y) / GRID])).sort((a, b) => Math.hypot(a[0] - to[0], a[1] - to[1]) - Math.hypot(b[0] - to[0], b[1] - to[1]));
    const s = spots.find(p => p[0] >= BOX[0] && p[0] <= BOX[1] && p[1] >= BOX[2] && p[1] <= BOX[3] && R.every(h => h(p) >= 0)); return s ? P.map((p, k) => k === i ? s : p) : P;
  }
  // The hexagon without a rim of 6 units: where the spot can stand.
  const inner = P => P.reduce((R, p, i) => { const q = P[(i + 1) % 6], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return clip(R, x => area(x, q, p) / -l - 6); }, P);
  // How far the doors overlap at the point that the picture chooses, as an angle: from "away from 1" to "towards 4", below zero for a gap. Only for choosing a move; what the picture says rests on delta().
  function slack(P) { const c = place(spot(P.map(whole))), x = [c[0] - P[1][0], c[1] - P[1][1]], y = [P[4][0] - c[0], P[4][1] - c[1]]; return Math.atan2(y[0] * x[1] - y[1] * x[0], x[0] * y[0] + x[1] * y[1]); }
  return { GRID, whole, place, sign, turn, delta, crossings, fan, spot, allowed, closest, move, inner, slack };
})();
if (typeof module !== 'undefined') module.exports = Doors;
