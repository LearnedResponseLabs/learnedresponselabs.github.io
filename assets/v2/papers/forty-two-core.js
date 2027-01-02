// The mathematics of the picture "When every diagram counts one". Nothing here draws. SPDX-License-Identifier: Apache-2.0
const FortyTwo = (() => {
  'use strict';
  const TAU = 2 * Math.PI, mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], div = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  // Corner j is drawn j steps clockwise from the top. As complex numbers, real part to the right and imaginary part up, the drawn corners are the ones here after a quarter turn, and a turn changes nothing below.
  const corner = (n, j) => [Math.cos(TAU * j / n), -Math.sin(TAU * j / n)];
  // Theorem 1 of the paper: the solution that belongs to a set of marked corners contributes n times the product of S/(a − b), over the marked corners a and the others b. S is the sum of the marked corners.
  // The value has a real and an imaginary part. For the polygons of the picture, with at most ten corners, a sum or a part that rounding leaves below the small numbers here is exactly zero, and all others are far larger (check_forty_two_core.py).
  function part(n, marks) {
    const on = new Set(marks), z = marks.map(j => corner(n, j)), S = z.reduce((s, c) => [s[0] + c[0], s[1] + c[1]], [0, 0]), sum = Math.hypot(...S), zero = sum < 1e-9;
    let v = [n, 0]; if (!zero) for (const a of z) for (let j = 0; j < n; j++) if (!on.has(j)) { const b = corner(n, j); v = mul(v, div(S, [a[0] - b[0], a[1] - b[1]])); }
    const size = Math.hypot(...v); return { sum: zero ? 0 : sum, value: zero ? null : v.map(x => Math.abs(x) < 1e-9 * size ? 0 : x) };
  }
  // The number of standard tableaux of a k × (n − k) rectangle, which is the sum of all contributions. A whole number below 2^53 for n ≤ 12, and so is every step.
  const tableaux = (k, n) => { const m = n - k; let t = 1; const f = []; for (let i = 0; i < k; i++) for (let j = 0; j < m; j++) f.push(i + j + 1); for (let c = 1; c <= k * m; c++) { t *= c; for (let i = 0; i < f.length;) if (t % f[i] === 0) { t /= f[i]; f.splice(i, 1); } else i++; } return t; };
  // The ways to mark k corners, one from each group of turned copies, as lists that begin with corner 0. Every one with a sum other than zero is a solution.
  const choices = (k, n) => { const all = (1 << n) - 1, out = []; for (let s = 1; s < all; s += 2) { const on = [...Array(n).keys()].filter(j => s >> j & 1); if (on.length !== k) continue; let t = s, first = true; for (let i = 1; i < n && first; i++) { t = (t << 1 | t >> n - 1) & all; first = t >= s; } if (first) out.push(on); } return out; };
  // The ways to cut an n-gon into triangles, each as a list of diagonals. Turned copies stand next to each other.
  function cuts(n) {
    const fan = (a, b) => { if (b - a < 2) return [[]]; const r = []; for (let c = a + 1; c < b; c++) for (const p of fan(a, c)) for (const q of fan(c, b)) r.push([...(c - a > 1 ? [[a, c]] : []), ...(b - c > 1 ? [[c, b]] : []), ...p, ...q]); return r; };
    const name = d => d.map(([a, b]) => a < b ? [a, b] : [b, a]).sort((p, q) => p[0] - q[0] || p[1] - q[1]), key = d => JSON.stringify(name(d)), left = new Map(fan(0, n - 1).map(d => [key(d), name(d)])), out = [];
    while (left.size) { let d = left.values().next().value; while (left.has(key(d))) { left.delete(key(d)); out.push(name(d)); d = d.map(([a, b]) => [(a + 1) % n, (b + 1) % n]); } } return out;
  }
  // The drawing that belongs to a cut: a point in each triangle, a line through each diagonal, and a leg through each side.
  function triangles(n, cut) { const on = new Set(cut.map(([a, b]) => a * n + b)), has = (a, b) => b - a === 1 || a === 0 && b === n - 1 || on.has(a * n + b), t = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) if (has(a, b) && has(b, c) && has(a, c)) t.push([a, b, c]); return t; }
  // Seven marks on a circle, each one step further than the last. The walk makes `turns` full turns in n steps. Neighbors have strength +1 and next neighbors −1, as in equation (2) of the paper with h = 1/2 everywhere.
  // The answer is the force on each mark along the circle, which is the derivative of the sum of strength × log distance. It vanishes for every mark exactly when the walk closes. Where two marks that act on each other meet, it has no value, and the answer is null.
  const push = (n, turns) => { const a = Array.from({ length: n }, (_, t) => TAU * turns * t / n), pairs = a.map((x, i) => a.flatMap((y, j) => { const d = Math.min((i - j + n) % n, (j - i + n) % n); return d === 1 || d === 2 ? [[(x - y) / 2, d === 1 ? .5 : -.5]] : []; }));
    return pairs.flat().some(([h]) => Math.abs(Math.sin(h)) < 1e-9) ? null : pairs.map(L => L.reduce((s, [h, k]) => s + k / Math.tan(h), 0)); };
  return { TAU, corner, part, tableaux, choices, cuts, triangles, push };
})();
if (typeof module !== 'undefined') module.exports = FortyTwo;
