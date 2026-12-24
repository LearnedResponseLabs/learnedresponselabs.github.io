// Two observers of one plane in five-space. Eight fixed vectors are the rows (1, t, t^2, t^3, t^4) for t = 1..8. SPDX-License-Identifier: Apache-2.0
const Mullet = (() => {
  'use strict';
  const z = j => [0, 1, 2, 3, 4].map(k => ((j % 8 + 8) % 8 + 1) ** k), add = (...a) => a[0][1].map((_, k) => a.reduce((s, [c, v]) => s + c * v[k], 0));
  const det = M => { M = M.map(r => r.slice()); let d = 1; for (let c = 0; c < M.length; c++) { let p = c; for (let r = c + 1; r < M.length; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; if (!M[p][c]) return 0; if (p !== c) { [M[p], M[c]] = [M[c], M[p]]; d = -d; } d *= M[c][c]; for (let r = c + 1; r < M.length; r++) { const f = M[r][c] / M[c][c]; for (let k = c; k < M.length; k++) M[r][k] -= f * M[c][k]; } } return d; };
  // One plane, by the six numbers of place 0, and the line of planes through it from which the observer at place 0 sends the same report: all planes that share
  // with it what the observer five places on sees of the last two lines, and that lie in its span with the first vector. t = 0 is the plane itself.
  const OWN = [2.2119, -.62639, -.72777, -3.1228, 2.5861, -.63234];
  function example() { const [q, h, T, d, e, f] = OWN, Y = [add([1, z(0)], [q, z(1)], [h, z(2)]), add([1, z(0)], [T, z(5)], [d, z(6)]), add([1, z(0)], [e, z(6)], [f, z(7)])], p = seen(Y, 5); return { U: Y[0], V: p.V, W: p.W, home: .371988679934643, four: [.12762370881897556, .371988679934643, .6276237088097347, .8719886799060468] }; }
  // The slider's own scale: x runs once round the line of planes, set so that the four planes that fit from five places on are evenly spread.
  const plane = (own, x) => { const u = Math.tan(Math.PI * (x - .5)), t = (-4.382475399294857 - 10.30344038036283 * u) / (1 + 4.958616357596691 * u); return [own.W, own.V, add([1, own.U], [t, z(0)])]; };
  // The six numbers of a plane as seen from place i: where it meets three of the eight vectors' spans.
  function seen(Y, i) {
    const Z = a => z(i + a - 1), vol = (a, b) => det([...Y, a, b]), two = (a, b, c) => { const g = [[a, b], [a, c], [b, c]].map(([u, v]) => vol(u, v)); return [-g[1] / g[2], g[0] / g[2]]; };
    // a + p b + r c lies in Y exactly when adding any vector to it leaves the volume zero.
    const [q, h] = two(Z(1), Z(2), Z(3)), [T, d] = two(Z(1), Z(6), Z(7)), [e, f] = two(Z(1), Z(7), Z(8)), V = add([1, Z(1)], [T, Z(6)], [d, Z(7)]), W = add([1, Z(1)], [e, Z(7)], [f, Z(8)]), U = add([1, Z(1)], [q, Z(2)], [h, Z(3)]);
    const b = (a, b, c) => det([V, W, Z(a), Z(b), Z(c)]), N = b(1, 3, 4), D = b(1, 2, 4), E = N + q * b(2, 3, 4), F = h * N * N / (D * E), A = q * F / ((1 + q) * ((1 + q) ** 2 + F));
    return { q, h, T, d, e, f, F, A, U, V, W, Z };
  }
  // The second kind of report: 0, infinity and these six, up to a common factor.
  const walls = ({ d, e, f, A }) => [...[d, e, f].map(a => (1 + a) / a), ...[d, e, f].map(a => (1 + a) ** 2 / (1 + A * a))].map(v => v / (1 - A));
  // The first kind: the eight places where a map of degree five, tau -> num / den, stands still.
  function still(s) {
    const { q, d, e, f, F, Z } = s, W = s.W, mul = (a, b) => { const c = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((v, j) => c[i + j] += x * v)); return c; }, plus = (a, b, k = 1) => Array.from({ length: Math.max(a.length, b.length) }, (_, i) => (a[i] || 0) + k * (b[i] || 0));
    const V = t => add([1, Z(1)], [t, Z(6)], [d, Z(7)]), U = h => add([1, Z(1)], [q, Z(2)], [h, Z(3)]), lin = g => [g(0), g(1) - g(0)], br = (a, b, c) => lin(t => det([V(t), W, Z(a), Z(b), Z(c)])), an = (a, b, c) => lin(h => det([U(h), W, Z(a), Z(b), Z(c)]));
    const N = br(1, 3, 4), D = br(1, 2, 4), E = plus(N, br(2, 3, 4), q), L = an(1, 5, 6), G = an(1, 5, 7), R = plus(L, an(7, 5, 6), d), N2 = mul(N, N), DE = mul(D, E).map(x => F * x), sub = l => plus(N2.map(x => x * l[0]), DE, l[1]);
    const num = mul([0, 1], mul(sub(L), sub(L))), den = mul(sub(G), sub(R)).map(x => x * d), der = a => a.slice(1).map((x, i) => x * (i + 1)); return plus(mul(der(num), den), mul(num, der(den)), -1);
  }
  // Points of a line, drawn on a ring: the number v sits at the angle 2 atan v. The eight points of the second report, 0 and infinity first.
  const angle = v => 2 * Math.atan(v), ringed = as => as.map(a => [Math.cos(a), Math.sin(a)]);
  function marks(p) { const v = walls(p).map(x => x * (1 - p.A)), size = Math.exp(v.reduce((s, x) => s + Math.log(Math.abs(x)), 0) / 6); return ringed([0, Math.PI, ...v.map(x => angle(x / size))]); }
  // The real zeros of a polynomial of even degree, drawn on the ring in the same way after a change of scale.
  function real(c) { const m = c.length - 1, k = Math.abs(c[0] / c[m]) ** (1 / m), a = c.map((x, i) => x * k ** i), big = Math.max(...a.map(Math.abs)), f = t => { const C = Math.cos(t / 2), S = Math.sin(t / 2); let r = 0; for (let i = 0; i <= m; i++) r += a[i] / big * S ** i * C ** (m - i); return r; }, out = []; let l = -Math.PI, fl = f(l); for (let i = 1; i <= 720; i++) { const r = -Math.PI + i * Math.PI / 360, fr = f(r); if (fl < 0 !== fr < 0) { let u = l, v = r; for (let j = 0; j < 45; j++) { const w = (u + v) / 2; if (f(w) < 0 === fl < 0) u = w; else v = w; } out.push((u + v) / 2); } l = r; fl = fr; } return ringed(out); }
  // The projective change of the ring after which its points have their centre of mass in the middle. It is unique up to a turn.
  function balance(ps) { for (let k = 0; k < 80; k++) { const w = [0, 1].map(i => ps.reduce((s, p) => s + p[i], 0) / ps.length); if (Math.hypot(...w) < 1e-9) break; ps = ps.map(([x, y]) => { const a = [x - w[0], y - w[1]], b = [1 - w[0] * x - w[1] * y, w[1] * x - w[0] * y], d = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }); } return ps; }
  return { z, det, add, example, plane, seen, walls, still, marks, real, balance };
})();
if (typeof module !== 'undefined') module.exports = Mullet;
