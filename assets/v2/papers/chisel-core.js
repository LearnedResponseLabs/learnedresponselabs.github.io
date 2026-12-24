// The solid of nested cuts of a hexagon. Its first form has one corner for each way to cut the hexagon into triangles. Chiseling every corner and
// every edge gives one corner for each history of cuts. No drawing here, so it can be tested on its own. SPDX-License-Identifier: Apache-2.0
(function (root) {
  'use strict';
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => a.map((x, i) => x - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // Cuts a convex solid by one plane after another. A plane is { n, h } and keeps n.x <= h. Answers corners and, for each face, its plane and its corners in order.
  function carve(planes, R = 50, eps = 1e-9) {
    const at = []; for (let i = 0; i < 8; i++) at.push([i & 1 ? R : -R, i & 2 ? R : -R, i & 4 ? R : -R]);
    let faces = [[0, 2, 6, 4], [1, 5, 7, 3], [0, 4, 5, 1], [2, 3, 7, 6], [0, 1, 3, 2], [4, 6, 7, 5]].map(c => ({ c, k: -1 }));
    planes.forEach(({ n, h }, k) => {
      const d = at.map(p => { const v = dot(n, p) - h; return Math.abs(v) < eps ? 0 : v; }); if (!d.some((v, i) => v > 0 && faces.some(f => f.c.includes(i)))) return;
      const made = new Map(), ring = new Set(), meet = (i, j) => { const id = i < j ? i + ',' + j : j + ',' + i; if (!made.has(id)) { const t = d[i] / (d[i] - d[j]); at.push(at[i].map((x, q) => x + t * (at[j][q] - x))); made.set(id, at.length - 1); } return made.get(id); };
      faces = faces.map(f => { if (!f.c.some(i => d[i] > 0)) { return f; } const c = []; f.c.forEach((i, q) => { const j = f.c[(q + 1) % f.c.length]; if (d[i] <= 0) c.push(i); if (d[i] === 0) ring.add(i); if (d[i] * d[j] < 0) { const m = meet(i, j); c.push(m); ring.add(m); } }); return { ...f, c }; }).filter(f => f.c.length > 2);
      const r = [...ring], m = [0, 1, 2].map(q => r.reduce((s, i) => s + at[i][q], 0) / r.length), u = cross(n, Math.abs(n[0]) < .7 ? [1, 0, 0] : [0, 1, 0]), v = cross(n, u), turn = i => { const p = sub(at[i], m); return Math.atan2(dot(p, v), dot(p, u)); };
      if (r.length > 2) faces.push({ c: r.sort((a, b) => turn(a) - turn(b)), k });
    });
    const used = [...new Set(faces.flatMap(f => f.c))], id = new Map(used.map((i, j) => [i, j])); return { at: used.map(i => at[i]), faces: faces.map(f => ({ c: f.c.map(i => id.get(i)), k: f.k })) };
  }
  const HEX = [0, 1, 2, 3, 4, 5].map(i => [Math.cos(Math.PI * i / 3), Math.sin(Math.PI * i / 3)]);
  const lines = []; for (let i = 0; i < 6; i++) for (let j = i + 2; j < 6; j++) if (j - i !== 5) lines.push([i, j]);
  const cross2 = ([a, b], [c, d]) => (a < c && c < b && b < d) || (c < a && a < d && d < b), long = i => lines[i][1] - lines[i][0] === 3;
  const pairs = [], finished = []; lines.forEach((a, i) => lines.forEach((b, j) => { if (i < j && !cross2(a, b)) { pairs.push([i, j]); lines.forEach((c, k) => { if (j < k && !cross2(a, c) && !cross2(b, c)) finished.push([i, j, k]); }); } }));
  // The corner of a finished cutting: at each point of the hexagon the area of the triangles that meet there, seen in the three directions that matter.
  const joined = (S, a, b) => { const d = (b - a + 6) % 6; return d === 1 || d === 5 || S.some(i => lines[i][0] === Math.min(a, b) && lines[i][1] === Math.max(a, b)); };
  function spot(S) { const f = [0, 0, 0, 0, 0, 0]; for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) for (let c = b + 1; c < 6; c++) if (joined(S, a, b) && joined(S, b, c) && joined(S, a, c)) { const [p, q, r] = [HEX[a], HEX[b], HEX[c]], A = Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) / 2; f[a] += A; f[b] += A; f[c] += A; } const g = w => f.reduce((s, x, i) => s + x * w(i), 0); return [g(i => Math.cos(2 * Math.PI * i / 3)) / Math.sqrt(3), g(i => (-1) ** i) / Math.sqrt(6), g(i => Math.sin(2 * Math.PI * i / 3)) / Math.sqrt(3)]; }
  const spots = finished.map(spot);
  const walls = lines.map((_, i) => { const on = spots.filter((_, k) => finished[k].includes(i)); let n = [0, 0, 0]; for (let a = 1; a < on.length && Math.hypot(...n) < 1e-6; a++) for (let b = a + 1; b < on.length && Math.hypot(...n) < 1e-6; b++) n = cross(sub(on[a], on[0]), sub(on[b], on[0])); const l = Math.hypot(...n); n = n.map(x => x / l); let h = dot(n, on[0]); if (h < 0) { n = n.map(x => -x); h = -h; } return { n, h }; });
  // Every set of cuts that can stand together gets one face. A pair or a triple of cuts takes off an edge or a corner. When a long cut leaves two halves,
  // either half may be cut next, and both orders give the same pieces, so the corner's plane then passes through the crossing of the two planes for the edges.
  const depth = S => S.length === 1 ? 0 : S.length === 2 ? (S.some(long) ? 1 : .62) : S.some(long) ? 2 : 1.55;
  const sets = [...lines.map((_, i) => [i]), ...pairs, ...finished];
  const planes = u => sets.map(S => { const n = [0, 1, 2].map(q => S.reduce((s, i) => s + walls[i].n[q], 0)), l = Math.hypot(...n); return { n: n.map(x => x / l), h: (S.reduce((s, i) => s + walls[i].h, 0) - depth(S) * u) / l }; });
  const solid = u => { const P = planes(u); return carve(u > 0 ? P : P.slice(0, 9), 20); };
  // The sets of cuts whose faces meet at a corner, from few cuts to many.
  const around = (S, i) => S.faces.filter(f => f.c.includes(i)).map(f => sets[f.k]).sort((a, b) => a.length - b.length);
  const api = { carve, HEX, lines, pairs, finished, sets, solid, around, long, spots, dot, cross, sub };
  if (typeof module !== 'undefined') module.exports = api; else root.Chisel = api;
})(typeof self !== 'undefined' ? self : this);
