// Two ways to cut a hexagon into triangles, seen as the lower and the upper side of a solid with six corners, and the shortest pile of tetrahedra between them.
// No drawing here, so it can be tested on its own. Uses the hull of series/core.js. SPDX-License-Identifier: Apache-2.0
(function (root) {
  'use strict';
  const C = typeof module !== 'undefined' ? null : root.Core, ids = [0, 1, 2, 3, 4, 5], HEX = ids.map(i => [Math.cos(Math.PI * (i / 3 + 1 / 6)), Math.sin(Math.PI * (i / 3 + 1 / 6))]), key = T => T.map(d => d.join('')).sort().join(' '), side = (i, j) => (j - i + 6) % 6 === 1 || (i - j + 6) % 6 === 1, two = (i, j) => i < j ? [i, j] : [j, i];
  // The four corners round a diagonal of a triangulation, in order round the hexagon.
  function round(T, d) { const has = (i, j) => side(i, j) || T.some(([a, b]) => a === Math.min(i, j) && b === Math.max(i, j)), o = ids.filter(k => !d.includes(k) && has(k, d[0]) && has(k, d[1])); return [d[0], o.find(k => k > d[0] && k < d[1]), d[1], o.find(k => k < d[0] || k > d[1])]; }
  const flip = (T, d) => { const q = round(T, d); return { T: [...T.filter(x => x !== d), two(q[1], q[3])], q, from: d, to: two(q[1], q[3]) }; };
  // Height of a straight edge where two crossing diagonals meet.
  function above(q, h) { const [a, b, c, d] = q.map(i => HEX[i]), D = (c[0] - a[0]) * (d[1] - b[1]) - (c[1] - a[1]) * (d[0] - b[0]), s = ((b[0] - a[0]) * (d[1] - b[1]) - (b[1] - a[1]) * (d[0] - b[0])) / D, t = ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / D; return h[q[1]] + t * (h[q[3]] - h[q[1]]) - h[q[0]] - s * (h[q[2]] - h[q[0]]); }
  // The shortest way from one triangulation to another. With heights, only flips that go up are allowed.
  function path(S, G, h) { const goal = key(G), seen = new Map([[key(S), null]]), line = [S]; for (const T of line) { if (key(T) === goal) { const out = []; let k = goal; while (seen.get(k)) { const m = seen.get(k); out.unshift(m); k = m.was; } return out; } for (const d of T) { const m = flip(T, d); if (h && above(m.q, h) <= 0) continue; const k = key(m.T); if (!seen.has(k)) { seen.set(k, { ...m, was: key(T) }); line.push(m.T); } } } return null; }
  // Lower and upper side of the solid with these heights, or null when four corners lie in one plane.
  function sides(h, hull = C.hull3) { const P = HEX.map((p, i) => [p[0], h[i], -p[1]]), F = hull(ids, P); if (F.length !== 8) return null; const cut = up => { const m = new Map(); F.filter(f => (f.h[1] < 0) === up).forEach(({ f }) => [[0, 1], [1, 2], [0, 2]].forEach(([a, b]) => { const d = two(f[a], f[b]); if (!side(...d)) m.set(d.join(''), d); })); return [...m.values()]; }; const low = cut(false), high = cut(true); return low.length === 3 && high.length === 3 ? { P, F, low, high } : null; }
  const api = { HEX, ids, key, flip, round, above, path, sides, side };
  if (typeof module !== 'undefined') module.exports = api; else root.Pile = api;
})(typeof self !== 'undefined' ? self : this);
