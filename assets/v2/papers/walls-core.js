// Three magnets on a flat network. u, v and w say how much 1 and 2, 2 and 3, and 1 and 3 agree beyond chance. The density is the one that the paper gives for
// this case. No drawing here, so it can be tested on its own. SPDX-License-Identifier: Apache-2.0
(function (root) {
  'use strict';
  const walls = (u, v, w) => [u - v * w, v - u * w, w - u * v], density = (u, v, w) => { const [a, b, c] = walls(u, v, w); return a > 0 && b > 0 && c > 0 ? (1 + u + v + w) / (a * b * c) : Infinity; };
  // Strength of the direct links 1-2, 2-3 and 1-3, from 0 (none) to 1, found from the chances of the four states.
  function links(u, v, w) { const all = 1 + u + v + w, p1 = 1 + v - u - w, p2 = 1 + w - u - v, p3 = 1 + u - v - w, f = (a, b, c) => { const r = Math.sqrt(Math.max(0, all * a / (b * c))); return Number.isFinite(r) ? (r - 1) / (r + 1) : 1; }; return [f(p3, p1, p2), f(p1, p2, p3), f(p2, p1, p3)]; }
  // For a fixed w, the calmest point on the diagonal, and how far one can go from there in a given direction.
  function middle(w) { let a = 1e-4, b = Math.sqrt(w) - 1e-4; for (let i = 0; i < 60; i++) { const m = a + (b - a) / 3, n = b - (b - a) / 3; if (density(m, m, w) < density(n, n, w)) b = n; else a = m; } return (a + b) / 2; }
  // A point from which the whole region can be seen along straight lines, its two thin tips included: the calmest point, or a little below it when w is small.
  const centre = w => Math.min(middle(w), 1.9 * w / (1 + w));
  function reach(m, w, t) { const c = Math.cos(t), s = Math.sin(t), out = [], one = (k, d) => { if (d < -1e-12) out.push(-k / d); }; one(m * (1 - w), c - s * w); one(m * (1 - w), s - c * w); const A = -c * s, B = -m * (c + s), C = w - m * m; if (Math.abs(A) < 1e-9) one(C, B); else { const D = B * B - 4 * A * C; if (D >= 0) for (const g of [1, -1]) { const x = (-B + g * Math.sqrt(D)) / (2 * A); if (x > 1e-9) out.push(x); } } return Math.min(...out); }
  // Share of the way to the wall at which the density first reaches a level.
  function rise(m, w, t, level) { const r = reach(m, w, t), c = Math.cos(t), s = Math.sin(t); let a = 0, b = 1; for (let i = 0; i < 26; i++) { const x = (a + b) / 2; if (density(m + x * r * c, m + x * r * s, w) < level) a = x; else b = x; } return a * r; }
  const api = { walls, density, links, middle, centre, reach, rise };
  if (typeof module !== 'undefined') module.exports = api; else root.Walls = api;
})(typeof self !== 'undefined' ? self : this);
