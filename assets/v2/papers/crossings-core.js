// The mathematics of the picture for "Is passing every test enough?": a closed polygon with seven corners in the plane, for the case n = 7, k = 3 of the paper.
// The polygon belongs to a pair of positive spaces: E = (1, ..., 1) and F with the columns q_j = (-1)^j (x_j - x_(j-1)), x_0 = x_7. SPDX-License-Identifier: Apache-2.0
const Star = (() => {
  'use strict';
  const N = 7, sub = (p, q) => [p[0] - q[0], p[1] - q[1]], det = (u, v) => u[0] * v[1] - u[1] * v[0], at = (L, i) => L[(i % N + N) % N];
  const columns = X => X.map((_, i) => { const j = i + 1, d = sub(at(X, j), at(X, j - 1)); return j % 2 ? [-d[0], -d[1]] : d; });          // q_1, ..., q_7. X lists x_0, ..., x_6
  // All 21 minors of F, or all of them that a corner j changes. The pair is positive if none is zero or negative.
  const least = X => { const q = columns(X); let m = Infinity; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) m = Math.min(m, det(q[i], q[j]) / Math.hypot(...q[i]) / Math.hypot(...q[j])); return m; };
  // All signs are exact: B turns a coordinate into a whole number of steps of 2^-46, and the rest is done with whole numbers. sgn is the sign of one of them.
  const B = v => BigInt(Math.round(v * 2 ** 46)), big = p => p.map(B), sgn = v => v > 0n ? 1 : v < 0n ? -1 : 0;
  // The seven tests t_ab, for two disjoint triples of neighbors a, a+1, a+2 and b, b+1, b+2: the one other number is u, and t = f(a,u) - f(a+1,u) + f(a+2,u), with the sign that a rotation of the numbers gives.
  function tests(X) {
    const q = columns(X.map(big)), Q = i => { const s = Math.floor((i - 1) / N) % 2 ? -1n : 1n; return at(q, i - 1).map(c => s * c); };          // q_(j+7) = -q_j
    return [1, 2, 3, 4, 5, 6, 7].map(u => Number(det(Q(u), Q(u + 1)) - det(Q(u), Q(u + 2)) + det(Q(u), Q(u + 3))) / 2 ** 92);
  }
  // The seven sides as lines [a, b, c]: a point is on the good side, the right one, or on the line itself, if a x + b y + c >= 0.
  const lines = X => { const P = X.map(big); return P.map((p, i) => { const d = sub(at(P, i + 1), p); return [d[1], -d[0], det(d, p)]; }); }, value = (l, x, y, w) => l[0] * x + l[1] * y + l[2] * w;
  // Is o a good point? By Lemma 6 and Theorem 2 of the paper these are the points that are on the good side of all seven sides, the lines themselves included.
  const good = (X, o) => { const [x, y] = big(o); return lines(X).every(l => value(l, x, y, 1n) >= 0n); };
  // The corners of the region of all good points, in order. The region has no corner exactly if it is empty. It can be a single point.
  function region(X) {
    const L = lines(X), C = new Map();
    for (let i = 0; i < N; i++) for (let j = 0; j < i; j++) {
      const [a, b, c] = L[i], [d, e, f] = L[j], s = sgn(a * e - b * d), k = BigInt(s), w = k * (a * e - b * d), x = k * (b * f - c * e), y = k * (c * d - a * f);
      if (s && L.every(l => value(l, x, y, w) >= 0n)) { const q = [x, y].map(v => (v << 40n) / w); C.set(`${q}`, q.map(v => Number(v) / 2 ** 86)); }
    }
    const P = [...C.values()], m = [0, 1].map(e => P.reduce((s, p) => s + p[e], 0) / P.length); return P.sort((p, q) => Math.atan2(p[1] - m[1], p[0] - m[0]) - Math.atan2(q[1] - m[1], q[0] - m[0]));
  }
  // On which side of the line through o in the direction u the corners are, as 1 or -1. A corner on the line may count on either side, and here it counts so that the line crosses as many sides as possible.
  function sides(P, o, u) {
    const s = P.map(p => sgn(det(u, sub(p, o)))), k = s.findIndex(v => v); for (let i = 1; i < N; i++) { const j = (k + i) % N; if (!s[j]) s[j] = -s[(j + N - 1) % N]; } return s;
  }
  const crossed = s => s.map((v, i) => i).filter(i => s[i] !== at(s, i + 1));
  // The places where the line through o in the direction a meets the sides. If a corner is on the line, the place is that corner, and for a whole side on the line it is the middle.
  function hits(X, o, a) {
    const u = [Math.cos(a), Math.sin(a)].map(B), P = X.map(big), O = big(o);
    return crossed(sides(P, O, u)).map(i => { const s = Number(det(u, sub(P[i], O))), t = Number(det(u, sub(at(P, i + 1), O))), r = s === t ? .5 : s / (s - t); return X[i].map((c, e) => c + (at(X, i + 1)[e] - c) * r); });
  }
  // For each range of directions, from 0 to pi, the number of sides that the line crosses. It changes only where the line passes a corner. No range is left out, however narrow it is.
  function dial(X, o) {
    const P = X.map(big), O = big(o), V = P.map(p => sub(p, O)).filter(v => v[0] || v[1]).map(v => v[1] < 0n || !v[1] && v[0] < 0n ? v.map(c => -c) : v).sort((v, w) => -sgn(det(v, w))).filter((v, i, A) => !i || det(A[i - 1], v)), angle = v => Math.atan2(Number(v[1]), Number(v[0]));
    return V.map((v, i) => { const last = i === V.length - 1, w = last ? V[0].map(c => -c) : V[i + 1]; return { from: angle(v), to: last ? angle(V[0]) + Math.PI : angle(w), n: crossed(sides(P, O, [v[0] + w[0], v[1] + w[1]])).length }; });
  }
  const fewest = (X, o) => Math.min(...dial(X, o).map(r => r.n));
  // Moves corner i toward p, as far as the pair stays positive by the margin. The allowed places form a convex region, because every minor is linear in the place of one corner.
  function pull(X, i, p, margin = .02) {
    const go = t => X.map((c, k) => k === i ? c.map((v, e) => v + t * (p[e] - v)) : c); if (least(go(1)) >= margin) return go(1);
    let lo = 0, hi = 1; for (let k = 0; k < 30; k++) { const t = (lo + hi) / 2; least(go(t)) >= margin ? lo = t : hi = t; } return go(lo);
  }
  return { N, columns, least, tests, good, region, hits, dial, fewest, pull };
})();
if (typeof module !== 'undefined') module.exports = Star;
