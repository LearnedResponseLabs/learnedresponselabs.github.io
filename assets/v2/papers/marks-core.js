// The least worst-case error when a record of accuracy 3/4 imitates one of accuracy 13/16, for one to five bits, if disagreements are marked at rate r.
// The formulas of the paper's theorems on three, four and five positions. SPDX-License-Identifier: Apache-2.0
const Marks = (() => {
  'use strict';
  const P = .75, Q = 13 / 16, C = [1, 5, 10, 10, 5, 1], rates = (p, r) => { const u = 2 * p * (1 - p) * r; return [p - u / 2, 1 - p - u / 2, u]; }, top = x => Math.max(0, x), base = n => n < 5 ? Q ** n - P ** n : 34039 / 262144;
  function extra(n, r) {
    if (n < 3) return 0; if (n === 3) return 9 * r * top(42000 * r - 5697 * r * r - 27392) / (2 ** 22 * (8 - 3 * r));
    const [A, B, u] = rates(P, r), [a, b, v] = rates(Q, r);
    if (n === 4) { const h = A / (A + B), L = base(4) + A ** 4 - a ** 4, J = A ** 3 * B - a ** 3 * b, U = u ** 4 - v ** 4, g = A / (3 * A + B); return Math.max((2 * h - 1) * L, L - J, L - J + (4 * g - 1) * (-J - U / 16)); }
    const z = B / A, y = b / a, X = C.map((c, f) => c * (u / 2) ** f * A ** (5 - f)), Y = C.map((c, f) => c * (v / 2) ** f * a ** (5 - f)), m = X.map((x, f) => x - Y[f]), w = C.map((_, f) => f + (5 - f) * z), G = j => 5 * (a ** 4 * b - A ** 4 * B) - m.slice(j).reduce((s, x, i) => s + x * w[j + i], 0);
    const all = [2, 3, 4].reduce((s, f) => s + (5 - f) * (z - y) * Y[f], 0), whole = Q ** 5 - P ** 5 - base(5); return Math.max(all, ...[1, 2, 3, 4].map(j => whole - m.slice(1, j + 1).reduce((s, x) => s + x, 0) + G(j + 1) / w[j]));
  }
  return { base, extra };
})();
if (typeof module !== 'undefined') module.exports = Marks;
