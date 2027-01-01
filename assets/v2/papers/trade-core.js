// The mathematics behind the picture of "How much does one disk carry?": for given data the four solutions, their parts of the amplitude, and the marks of each disk. No drawing here. SPDX-License-Identifier: Apache-2.0
const Trade = (() => {
  'use strict';
  // The frame (13) of the paper. The data are eight numbers: the point (u, v, nu, r), and the projection, whose hexagon has the corners (U + a H + b R, V + c H + d R).
  const U = [2, 1, -1, -2, -1, 1], V = [0, 1, 1, 0, -1, -1], H = [2, -1, -1, 2, -1, -1], R = [0, 1, -1, 0, 1, -1], SIGN = [1, -1, 1, -1, 1, -1], ALL = [0, 1, 2, 3, 4, 5];
  const at = (p, x) => p.reduceRight((s, a) => s * x + a, 0), slope = p => p.slice(1).map((a, i) => a * (i + 1)), times = (p, q) => { const r = Array(p.length + q.length - 1).fill(0); p.forEach((a, i) => q.forEach((b, j) => { r[i + j] += a * b; })); return r; };
  const det = (a, b) => a[0] * b[1] - a[1] * b[0];
  // The six ways through the grid of the nine sums w_i + w_j with i odd and j even. They give the whole amplitude as a sum of positive terms.
  const WAYS = []; for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) { let i = 0, j = 0; const p = [[0, 1]]; for (let s = 0; s < 4; s++) { if (s === a || s === b) i++; else j++; p.push([2 * i, 2 * j + 1]); } WAYS.push(p); }
  function frame(d) {
    const [u, v, nu, r, a, b, c, e] = d, w = ALL.map(i => 2 + u * U[i] + 3 * v * V[i] + nu * H[i] + 3 * r * R[i]), lam = ALL.map(i => [U[i] - u + a * (H[i] - nu) + b * (R[i] - r), V[i] - v + c * (H[i] - nu) + e * (R[i] - r)]);
    return { w, lam, whole: WAYS.reduce((s, p) => s + p.reduce((q, [i, j]) => q / (w[i] + w[j]), 1), 0) };
  }
  // The column g for the dependency c, with brackets that are twelve times the determinants, as in the paper.
  const column = (lam, c) => ALL.map(i => { let g = 0; for (let j = 0; j < i; j++) g += 12 * c[j] * det(lam[j], lam[i]); return g; });
  // A, B, E and O on the pencil c_i = w_i + SIGN[i] x, as polynomials in x.
  function pencil(w, lam) {
    const lin = i => [w[i], SIGN[i]], g = [column(lam, w), column(lam, SIGN)], three = (i, j, k) => g.map(c => 12 * (c[i] * det(lam[j], lam[k]) - c[j] * det(lam[i], lam[k]) + c[k] * det(lam[i], lam[j])));
    const A = times(times(lin(0), lin(2)), lin(4)), B = times(times(lin(1), lin(3)), lin(5)), E = three(1, 3, 5), O = three(0, 2, 4), S = times(B, E); times(A, O).forEach((a, i) => { S[i] -= a; });
    return { A, B, E, O, S };
  }
  // The roots of a cubic with the coefficients p[3] = 1 down to p[0]: three real ones in increasing order, or one real one and a pair re +- i im.
  function cubic(p) {
    const s = -p[2] / 3, a = p[1] - p[2] * p[2] / 3, b = at(p, s), D = b * b / 4 + a ** 3 / 27, near = y => { for (let i = 0; i < 3; i++) { const f = at(slope(p), y); if (f) { const z = y - at(p, y) / f; if (Math.abs(z - y) < 1e-3 * (1 + Math.abs(y))) y = z; } } return y; };
    if (D > 0) { const q = Math.sqrt(D), h = -b / 2, big = Math.cbrt(h >= 0 ? h + q : h - q), y = near(s + big - a / (3 * big)), m = -(p[2] + y) / 2, n = p[1] + y * (p[2] + y); return { real: [y], pair: [m, Math.sqrt(Math.max(0, n - m * m))] }; }
    const m = 2 * Math.sqrt(-a / 3), t = Math.acos(Math.max(-1, Math.min(1, 3 * b / (a * m)))) / 3; return { real: [0, 1, 2].map(k => near(s + m * Math.cos(t - 2 * Math.PI * k / 3))).sort((x, y) => x - y), pair: null };
  }
  // All four solutions. The ordered one is the only root with six positive weights. We count from it, and then the others are the finite roots y = 1/x of a cubic that never loses its first term.
  function solve(d) {
    const f = frame(d), first = pencil(f.w, f.lam).S; let lo = -Math.min(f.w[0], f.w[2], f.w[4]), hi = Math.min(f.w[1], f.w[3], f.w[5]); const up = at(first, lo) < 0;
    for (let i = 0; i < 80 && hi - lo > 1e-15 * (1 + Math.abs(lo)); i++) { const m = (lo + hi) / 2; if ((at(first, m) < 0) === up) lo = m; else hi = m; }
    const x = (lo + hi) / 2, w = f.w.map((a, i) => a + SIGN[i] * x), P = pencil(w, f.lam), q = P.S.slice(1), p = [q[3] / q[0], q[2] / q[0], q[1] / q[0], 1], r = cubic(p);
    return { ...f, w, x, P, q0: q[0], p, others: r.real, pair: r.pair, blue: P.E[0] / (P.A[0] * q[0]) / -f.whole };
  }
  // The part of the solution at y, when the cubic has the slope `slant` there. Of the two formulas for a part it takes the one with the larger divisor.
  function part(s, y, slant) {
    const back = p => p.reduce((t, a) => t * y + a, 0), A = back(s.P.A), B = back(s.P.B), ratio = Math.abs(A) > Math.abs(B) ? back(s.P.E) / A : back(s.P.O) / B;
    return y ** 4 * ratio / (s.q0 * slant) / s.whole;
  }
  const golds = s => s.others.length === 3 ? s.others.map((y, i, o) => part(s, y, o.reduce((t, z, j) => j === i ? t : t * (y - z), 1))) : [part(s, s.others[0], (s.others[0] - s.pair[0]) ** 2 + s.pair[1] ** 2)];
  // The six points (lambda_i, g_i) of the solution y, or of the ordered one for y = null. They lie on a conic.
  const points = (s, y) => { const c = s.w.map((a, i) => y === null ? a : a * y + SIGN[i]), g = column(s.lam, c), n = Math.max(...g.map(Math.abs)); return s.lam.map((l, i) => { const p = [l[0], l[1], 3 * g[i] / n], h = Math.hypot(...p); return p.map(a => a / h); }); };
  // The marks: see the conic from one of its points, which gives places on a line, and wrap the line around the circle. Of all maps that keep angles the one is taken for which the six marks balance.
  function marks(P) {
    const T = (i, j, k) => P[i][0] * (P[j][1] * P[k][2] - P[j][2] * P[k][1]) - P[i][1] * (P[j][0] * P[k][2] - P[j][2] * P[k][0]) + P[i][2] * (P[j][0] * P[k][1] - P[j][1] * P[k][0]); let best = null;
    for (let r = 0; r < 6; r++) for (let s = r + 1; s < 6; s++) {
      const c = ALL.filter(p => p !== r && p !== s).map(p => [ALL.reduce((m, i) => i === p || i === r || i === s ? m : Math.min(m, Math.max(Math.abs(T(p, i, r)), Math.abs(T(p, i, s)))), Math.abs(T(p, r, s))), p]).sort((a, b) => b[0] - a[0]);
      if (!best || c[1][0] > best.m) best = { m: c[1][0], r, s, p: c[0][1], q: c[1][1] };
    }
    const { r, s, p, q } = best, from = (c, i) => [T(c, i, r), T(c, i, s)], z = ALL.map(i => i === p ? null : from(p, i));
    const ref = ALL.filter(i => ![p, q, r, s].includes(i)).map(i => [Math.min(...from(p, i).map(Math.abs), ...from(q, i).map(Math.abs)), i]).sort((a, b) => b[0] - a[0])[0][1], a = from(p, ref), b = from(q, ref), k = a[0] * b[1] / (a[1] * b[0]), t = from(q, p); z[p] = [k * t[0], t[1]];
    let e = z.map(([n, m]) => { const h = n * n + m * m; return [(m * m - n * n) / h, 2 * n * m / h]; });
    for (let it = 0; it < 80; it++) {
      const mean = f => e.reduce((S, x) => S + f(x), 0) / 6, m = [mean(x => x[0]), mean(x => x[1])]; if (Math.hypot(...m) < 1e-12) break;
      const u = mean(x => x[0] * x[0] - x[1] * x[1]), v = mean(x => 2 * x[0] * x[1]), n = 1 - u * u - v * v; let c = [(m[0] + m[0] * u + m[1] * v) / n, (m[1] + m[0] * v - m[1] * u) / n]; const l = Math.hypot(...c); if (l > .7) c = c.map(x => x * .7 / l);
      e = e.map(([x, y]) => { const a = x - c[0], b = y - c[1], f = 1 - (c[0] * x + c[1] * y), g = c[1] * x - c[0] * y, h = f * f + g * g; return [(a * f + b * g) / h, (b * f - a * g) / h]; });
    }
    return e.map(([x, y]) => Math.atan2(y, x));
  }
  // The path of an example: straight from `from` to `to`, and then, after the place `turn`, gently aside to `end`.
  const path = e => t => { const u = e.end ? Math.max(0, (t - e.turn) / (1 - e.turn)) : 0, w = u * u * (3 - 2 * u); return e.from.map((a, i) => { const x = a + (t / e.stop) * (e.to[i] - a); return e.end ? x + w * (e.end[i] - x) : x; }); };
  // Angles of marks seen from mark 1, clockwise, and the same for the mirror image.
  const TURN = 2 * Math.PI, mod = a => ((a % TURN) + TURN) % TURN, seen = m => m.map(a => mod(m[0] - a)), mirror = m => m.map(a => mod(-a)), far = (m, n) => m.reduce((s, a, i) => s + (mod(a - n[i] + Math.PI) - Math.PI) ** 2, 0);
  // A course: the data run along a path, and the three gold solutions form one road with two bends. A place on the road is a number z from 0 to 3. The first track, 0 < z < 1, runs forward to the right bend, the second one back to the left
  // bend, and the third one forward to the end. Near a bend the data move with the square of the distance from it, as they do on a smooth curve. Exactly at a bend two parts would be infinite, so z stays EPS away from it.
  function course(path) {
    const at = t => solve(path(t)), N = 240, EPS = 1e-3, run = Array.from({ length: N + 1 }, (_, i) => at(i / N).others.length), a = run.indexOf(3), b = run.lastIndexOf(3);
    if (a < 1 || b < a + 4 || b === N || run.slice(a, b).includes(1)) return null;
    // The two bends, by halving, and which two solutions meet there.
    const bend = (one, three) => { for (let i = 0; i < 60; i++) { const m = (one + three) / 2; if (at(m).others.length === 3) three = m; else one = m; } return three; }, L = bend((a - 1) / N, a / N), R = bend((b + 1) / N, b / N);
    const meet = (t, d) => { const o = at(t + d * 1e-9).others; return o.length < 3 ? -1 : o[1] - o[0] < o[2] - o[1] ? 0 : 1; }, l = meet(L, 1), r = meet(R, -1); if (l < 0 || r < 0 || l === r) return null;
    const c = 2 * (R - L), time = z => z < 1 ? R - c * (1 - z) ** 2 - (R - c) * (1 - z) ** 3 : z < 1.5 ? R - c * (z - 1) ** 2 : z < 2 ? L + c * (2 - z) ** 2 : L + c * (z - 2) ** 2 + (1 - L - c) * (z - 2) ** 3;
    const keep = z => { for (const k of [1, 2]) if (Math.abs(z - k) < EPS) return k + (z < k ? -EPS : EPS); return Math.max(0, Math.min(3, z)); }, track = z => z < 1 ? 0 : z < 2 ? 1 : 2, root = j => l === 1 ? j : 2 - j;
    // The place on track j where the data are those of time t, if there is one.
    const find = (j, t) => { if (j < 2 && t > R || j > 0 && t < L) return null; let x = j, y = j + 1; const up = j !== 1; for (let i = 0; i < 50; i++) { const m = (x + y) / 2; if ((time(m) < t) === up) x = m; else y = m; } return keep((x + y) / 2); };
    // Everything at the place z: the parts of all four solutions, the gold ones by track, null for two that are complex, and then the sum of their parts.
    function state(z) {
      z = keep(z); const t = time(z), s = at(t), g = golds(s), three = s.others.length === 3, j = track(z);
      return { z, t, s, blue: s.blue, held: j, pair: three ? null : 1 - s.blue - g[0], gold: [0, 1, 2].map(i => three ? { y: s.others[root(i)], part: g[root(i)] } : i === j ? { y: s.others[0], part: g[0] } : null) };
    }
    // A disk and its mirror image are the same solution. Along the road the page keeps to one of the two, so that a disk never flips over.
    const M = 100, ways = []; for (let k = 0; k <= 3 * M; k++) { const s = state(k / M), m = seen(marks(points(s.s, s.gold[s.held].y))), w = mirror(m), o = ways[k - 1]; ways.push((o ? far(w, o) < far(m, o) : m[2] > m[4]) ? w : m); }
    const look = (s, y, z) => { const m = seen(marks(points(s, y))), w = mirror(m), o = ways[Math.round(z * M)]; return far(w, o) < far(m, o) ? w : m; }, order = s => { const m = seen(marks(points(s, null))); return m[1] > m[5] ? mirror(m) : m; };
    // How much one sees move up to each place: the way along the road, and the turns of the marks on all gold disks. At some places marks race around, and a walk slows down there.
    const clock = [0]; let old = null; for (let k = 0; k <= 3 * M; k++) { const s = state(k / M), m = s.gold.map((g, j) => g && look(s.s, g.y, j === s.held ? s.z : find(j, s.t))); if (old) clock.push(clock[k - 1] + 1 / M + .13 * Math.max(...m.map((a, j) => a && old[j] ? Math.max(...a.map((x, i) => Math.abs(mod(x - old[j][i] + Math.PI) - Math.PI))) : 0))); old = m; }
    const seenAt = z => { const k = Math.min(3 * M - 1, Math.floor(z * M)); return clock[k] + (z * M - k) * (clock[k + 1] - clock[k]); }, placeAt = c => { let a = 0, b = 3 * M; while (b - a > 1) { const m = a + b >> 1; if (clock[m] <= c) a = m; else b = m; } return (a + (c - clock[a]) / (clock[b] - clock[a])) / M; };
    return { at, L, R, time, track, state, find, look, order, keep, seenAt, placeAt };
  }
  return { frame, solve, golds, points, marks, part, path, course, SIGN, U, V, H, R };
})();
if (typeof module !== 'undefined') module.exports = Trade;
