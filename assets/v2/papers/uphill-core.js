// The mathematics of the picture uphill.js, for "Can a whirl have two best planes?": the score of the whirl with six labels on the planes that look the same after a
// third of a turn. The six labels stand on a ring, spokes and rims in turn. All spokes weigh s and all rims 1. A plane has a strength for each of the six strings between
// neighbours: x = exp(u) on three of them and y = exp(v) on the other three. check_core.py compares all this with minors of matrices. SPDX-License-Identifier: Apache-2.0
const Hill = (() => {
  'use strict';
  const { exp, log, sqrt, min, max, abs, hypot, PI } = Math, SPAN = 3, LOW = -2, HIGH = 2, SURE = sqrt(3) - 1;
  const weight = s => s ** 6 + 6 * s ** 4 + 9 * s * s + 1, share = s => s ** 6 / weight(s);          // the sum of the squares of the 17 weights, and the part of the three spokes
  const top = (x, y, s) => s ** 3 + 3 * s * s * (x + y) + 3 * s * (x * x + y * y + x * y) + x ** 3 + y ** 3, size = (x, y) => 1 + 3 * (x * x + y * y) + 3 * (x ** 4 + y ** 4 + x * x * y * y) + (x ** 3 + y ** 3) ** 2;
  // The angle, in degrees, between the vector of minors and the vector of weights. The score is the squared cosine times weight(s).
  const miss = (u, v, s) => { const x = exp(u), y = exp(v); return Math.acos(min(1, top(x, y, s) / sqrt(size(x, y) * weight(s)))) * 180 / PI; };
  // The gradient of the logarithm of the score in u and v.
  function slope(u, v, s) {
    const x = exp(u), y = exp(v), n = top(x, y, s), d = size(x, y), c = x ** 3 + y ** 3;
    return [2 * x * (3 * s * s + 3 * s * (2 * x + y) + 3 * x * x) / n - x * (6 * x + 12 * x ** 3 + 6 * x * y * y + 6 * x * x * c) / d, 2 * y * (3 * s * s + 3 * s * (2 * y + x) + 3 * y * y) / n - y * (6 * y + 12 * y ** 3 + 6 * y * x * x + 6 * y * y * c) / d];
  }
  // Newton's step, if the ground is curved like a top there.
  function step(u, v, s) {
    const h = 1e-4, g = slope(u, v, s), a = slope(u + h, v, s), b = slope(u - h, v, s), c = slope(u, v + h, s), d = slope(u, v - h, s), A = (a[0] - b[0]) / 2 / h, B = (a[1] - b[1] + c[0] - d[0]) / 4 / h, C = (c[1] - d[1]) / 2 / h, D = A * C - B * B;
    return A < 0 && D > 0 ? [(B * g[1] - C * g[0]) / D, (B * g[0] - A * g[1]) / D] : null;
  }
  // The steepest way up from a place, as a list of places. It ends where the ground is level, and it does not know beforehand where that is.
  function climb(p, s) {
    const way = [[...p]]; let [u, v] = p, h = .05;
    for (let i = 0; i < 400; i++) {
      const n = step(u, v, s);
      if (n && hypot(...n) < .12) { for (let k = 0, m = n; k < 20 && m; k++) { u += m[0]; v += m[1]; if (hypot(...m) < 1e-11) break; m = step(u, v, s); } way.push([u, v]); break; }
      const g = slope(u, v, s), a = hypot(...g) || 1, go = h => { const m = slope(u + h / 2 * g[0] / a, v + h / 2 * g[1] / a, s), b = hypot(...m) || 1; return [u + h * m[0] / b, v + h * m[1] / b]; };
      let q = go(h); while (h > 1e-5 && miss(...q, s) > miss(u, v, s)) q = go(h /= 2);          // on a narrow ridge a long step would come down on the other side
      h = min(.05, 1.6 * h); [u, v] = q; way.push(q);
    }
    return way;
  }
  // The places that miss by the same angle, seen from a top: for each level a closed line, one point for each direction. A line stops at the border of the map.
  function rings([a, b], s, levels, many = 120) {
    const out = levels.map(() => []), end = c => c > 1e-9 ? 1 : c < -1e-9 ? -1 : 0;
    for (let i = 0; i < many; i++) {
      const t = 2 * PI * i / many, c = Math.cos(t), d = Math.sin(t), far = min(end(c) ? (end(c) * SPAN - a) / c : 99, end(d) ? (end(d) * SPAN - b) / d : 99), K = 40; let r = 0, m = miss(a, b, s), j = 0; while (j < levels.length && levels[j] <= m) { out[j].push([a, b]); j++; }
      for (let k = 1; k <= K && j < levels.length; k++) { const q = far * k / K, w = miss(a + q * c, b + q * d, s); while (j < levels.length && levels[j] <= w) { let x = r, y = q; for (let n = 0; n < 9; n++) { const h = (x + y) / 2; if (miss(a + h * c, b + h * d, s) < levels[j]) x = h; else y = h; } const z = (x + y) / 2; out[j].push([a + z * c, b + z * d]); j++; } r = q; m = max(m, w); }
      for (; j < levels.length; j++) out[j].push([a + far * c, b + far * d]);
    }
    return out;
  }
  // The weight of a spoke at a place of the slider from 0 to 1, and the place from which on the three spokes have the share that Theorem 1 asks for.
  const spoke = z => exp(LOW + (HIGH - LOW) * z); let lo = 0, hi = 1; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (share(spoke(m)) < SURE) lo = m; else hi = m; }
  return { SPAN, SURE, sure: hi, weight, share, miss, slope, climb, rings, spoke };
})();
