// The twisted sunrise integral and the terms of its expansion, for momentum s below 9 and twist t between -1 and 1. No drawing here, so it can be tested on
// its own. Each term is an integral over a square, 6 * (N/D)^(2k) / D, as in the paper. SPDX-License-Identifier: Apache-2.0
(function (root) {
  'use strict';
  // Gauss points on [0, 1], crowded towards 0, where late terms live, by a = x * x.
  const M = 40, X = [], W = []; for (let i = 0; i < M; i++) { let x = Math.cos(Math.PI * (i + .75) / (M + .5)), d = 1; for (let q = 0; q < 60; q++) { let p = 1, o = 0; for (let j = 0; j < M; j++) { const r = ((2 * j + 1) * x * p - j * o) / (j + 1); o = p; p = r; } d = M * (x * p - o) / (x * x - 1); const h = p / d; x -= h; if (Math.abs(h) < 1e-15) break; } const u = (1 + x) / 2; X.push(u * u); W.push(2 * u / ((1 - x * x) * d * d)); }
  const nodes = []; X.forEach((a, i) => X.forEach((b, j) => nodes.push([6 * W[i] * W[j], (1 + a) * (1 + b) * (1 + a * b) + a * b, a * b, (1 - a) * (1 - b) * (1 - a * b)])));
  // The first K terms at momentum s, and the whole sum at twist t.
  function terms(s, K) { const J = Array(K).fill(0); for (const [w, D1, ab, N] of nodes) { const D = D1 - s * ab, z = (N / D) ** 2; let v = w / D; for (let k = 0; k < K; k++) { J[k] += v; v *= z; } } return J; }
  function whole(s, t) { let S = 0; for (const [w, D1, ab, N] of nodes) { const D = D1 - s * ab; S += w * D / (D * D - t * t * N * N); } return S; }
  const slope = s => { let S = 0; for (const [w, D1, ab] of nodes) S += w * ab / (D1 - s * ab) ** 2; return S; };
  // Where the integral gets its value: the shape H + t C <= level, seen so that its six arms stand evenly. reach() is its size in one direction.
  const q2 = Math.SQRT2, q6 = Math.sqrt(6);
  const value = (x, y, t) => { const w1 = x / q2 + y / q6, v = w1 - q2 * x, u = 2 * y / q6, a = Math.exp(u), b = Math.exp(v); return (1 + a + b) * (1 + 1 / a + 1 / b) + t * (a - b) * (b - 1) * (1 - a) / (a * b); };
  function reach(a, level, t) { let lo = 0, hi = 14; const c = Math.cos(a), s = Math.sin(a); for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (value(m * c, m * s, t) < level) lo = m; else hi = m; } return lo; }
  const api = { terms, whole, slope, value, reach };
  if (typeof module !== 'undefined') module.exports = api; else root.Sunrise = api;
})(typeof self !== 'undefined' ? self : this);
