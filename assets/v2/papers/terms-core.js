// The terms of an amplitude at a point of a slice through the amplituhedron, from the BCFW recursion, in whole numbers, so that every sign is exact.
// Shared by the pictures for "How many terms of the amplitude are negative?" and "Can the amplitude be written with positive terms only?". SPDX-License-Identifier: Apache-2.0
const Terms = (() => {
  'use strict';
  const two = (p, q, i, j) => p[i] * q[j] - p[j] * q[i], range = n => [...Array(n).keys()], sgn = v => v > 0n ? 1 : v < 0n ? -1 : 0;
  const det4 = (a, b, c, d) => two(a, b, 0, 1) * two(c, d, 2, 3) - two(a, b, 0, 2) * two(c, d, 1, 3) + two(a, b, 0, 3) * two(c, d, 1, 2) + two(a, b, 1, 2) * two(c, d, 0, 3) - two(a, b, 1, 3) * two(c, d, 0, 2) + two(a, b, 2, 3) * two(c, d, 0, 1);
  const join = (s, x, t, y) => x.map((v, i) => s * v + t * y[i]);
  // c: n columns with 4 + k entries, z above and l below. Gives for each term the rows of l-values of its k relations, and the number J below the fraction.
  function recursion(c, k) {
    const n = c.length; if (!k) return [[[], 1n]]; if (n < k + 4) return [];
    const out = recursion(c.slice(0, -1), k);
    for (let m = 2; m < n - 2; m++) {
      const f = [c[m - 1], c[m], c[n - 2], c[n - 1], c[0]], b = f.map((_, i) => det4(...f.filter((_, j) => j !== i))), E = b.reduce((p, v) => p * v, 1n), A = join(b[0], f[0], -b[1], f[1]), W = join(b[2], f[2], -b[3], f[3]), rel = A.map((v, i) => v + W[i] + b[4] * f[4][i]).slice(4);
      for (let a = 0; a < k; a++) { const right = recursion([A, ...c.slice(m, n - 1), W], k - 1 - a); if (right.length) for (const [l, j] of recursion([...c.slice(0, m), A], a)) for (const [r, i] of right) out.push([[rel, ...l, ...r], E * j * i]); }
    }
    return out;
  }
  // A whole number as a fraction of it and a power of two, so that very large ones can be divided.
  const parts = v => { const a = v < 0n ? -v : v, h = Math.max(0, 4 * a.toString(16).length - 64); return [Number(v >> BigInt(h)), h]; }, ratio = (p, q) => { const [a, s] = parts(p), [b, t] = parts(q); return a / b * 2 ** (s - t); };
  const det = r => r.length === 1 ? r[0][0] : r[0][0] * r[1][1] - r[0][1] * r[1][0];
  // The columns of a case at a point given in half units. The first two rows move with the point, in the direction of the last one. With a number N it is the point (3 / N, 1 / N) further, and the first two rows are N times as large.
  const columns = (rows, X, Y, N = 0) => range(rows[0].length).map(j => { const l = rows.at(-1)[j], M = N || 1, e = N ? 1 : 0; return [2 * M * rows[0][j] - (M * X + 3 * e) * l, 2 * M * rows[1][j] - (M * Y + e) * l, ...rows.slice(2).map(r => r[j])].map(BigInt); });
  const value = ([r, J]) => J ? sgn(J) * Math.exp(4 * Math.log(Math.abs(ratio(det(r), 1n))) - Math.log(Math.abs(ratio(J, 1n)))) : Infinity;
  // The terms at a point: their signs, exact, their values, and the sum of all. A term with sign 0 is infinite here. The sum is still finite then, except at the edge, and its value very close by is taken for it.
  function at(c, X, Y) {
    const z = columns(c.rows, X, Y), t = recursion(z, c.k), add = u => u.reduce((s, x) => s + value(x), 0), N = 1000;
    return { z, signs: t.map(([, J]) => sgn(J)), values: t.map(value), sum: t.every(([, J]) => J) ? add(t) : place(z, c.k) ? add(recursion(columns(c.rows, X, Y, N), c.k)) * N ** (2 * c.k) : Infinity };
  }
  // Inside the shape the brackets of two pairs of neighbors are positive, up to one sign that is known: a bracket with the pair of the last and the first label, in this order, has the sign (-1)^(k+1). At the edge one of them is zero.
  const edges = n => range(n).flatMap(i => range(n).filter(j => j > i + 1 && (i || j < n - 1)).map(j => [i, i + 1, j, (j + 1) % n]));
  const place = (z, k) => { const n = z.length, s = edges(n).map(I => sgn(det4(...I.map(i => z[i]))) * (I[3] ? 1 : k % 2 ? 1 : -1)); return s.includes(0) ? 0 : s.every(v => v > 0) ? 1 : -1; };
  return { det4, recursion, columns, at, edges, place, ratio, range, sgn };
})();
if (typeof module !== 'undefined') module.exports = Terms;
