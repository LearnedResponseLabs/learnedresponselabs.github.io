'use strict';
/* A critical sheet. Take n points on a circle of radius 1, in this order, and a largest collection C of k-sets of points that are pairwise weakly separated (a plabic tiling).
     corner S        open at the sum of its points, folded at their product, as complex numbers
     light panel K   has k - 1 points, and its corners are K + a        dark panel L   has k + 1 points, and its corners are L - a
   In the plane of every panel, the corner for the point a sits at the point a of the circle. So all panels fit the same circle.
   Sets are bit masks. The angles satisfy t[0] < ... < t[n-1] < t[0] + 2 pi. Complex numbers are pairs [re, im]. */
const Sheet = (() => {
  const TAU = 2 * Math.PI, bits = m => { const o = []; for (let i = 0; m >> i; i++) if (m >> i & 1) o.push(i); return o; };
  const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], at = t => [Math.cos(t), Math.sin(t)];
  // around the circle, the points that belong to only one of the two sets change sides at most twice
  function separated(S, T, n) { const a = S & ~T, b = T & ~S; let first = 0, last = 0, c = 0; for (let i = 0; i < n; i++) { const s = a >> i & 1 ? 1 : b >> i & 1 ? 2 : 0; if (!s) continue; if (!first) first = s; else if (s !== last) c++; last = s; } return c + (first !== last) <= 2; }
  const edge = (n, k) => Array.from({ length: n }, (_, a) => { let m = 0; for (let j = 0; j < k; j++) m |= 1 << (a + j) % n; return m; });
  const key = C => [...C].sort((a, b) => a - b).join();
  function tiling(n, k, random = Math.random) { // the k-sets in random order, each kept if it is separated from all kept before
    const all = []; for (let m = 0; m < 1 << n; m++) if (bits(m).length === k) all.push(m);
    for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
    const C = edge(n, k); for (const S of all) if (!C.includes(S) && C.every(T => separated(S, T, n))) C.push(S); return C;
  }
  function panels(C, n) { // `who`: the points at which the corners of the panel sit
    const L = new Map(), D = new Map(), add = (M, b, a) => M.set(b, (M.get(b) || 0) | a);
    for (const S of C) for (let a = 1; a < 1 << n; a <<= 1) S & a ? add(L, S ^ a, a) : add(D, S | a, a);
    const o = []; for (const [M, light] of [[L, true], [D, false]]) for (const [base, who] of M) if (bits(who).length > 2) o.push({ light, base, who, points: bits(who), id: (light ? 'L' : 'D') + base }); return o;
  }
  const corner = (p, a) => p.light ? p.base | 1 << a : p.base & ~(1 << a);
  function swaps(C, n) { // corner R+a+c -> R+b+d, if R+a+b, R+b+c, R+c+d, R+d+a are corners too, with a, b, c, d in this order around the circle
    const has = new Set(C), o = new Map(), arc = (a, c, S) => { const r = []; for (let i = (a + 1) % n; i !== c; i = (i + 1) % n) if (!(S >> i & 1)) r.push(i); return r; };
    for (const S of C) { const p = bits(S); for (let i = 0; i < p.length && !o.has(S); i++) for (let j = i + 1; j < p.length && !o.has(S); j++) { const a = p[i], c = p[j], R = S ^ 1 << a ^ 1 << c, k = (x, y) => has.has(R | 1 << x | 1 << y);
      for (const b of arc(a, c, S)) for (const d of arc(c, a, S)) if (k(a, b) && k(b, c) && k(c, d) && k(d, a)) o.set(S, { from: S, to: R | 1 << b | 1 << d, base: R, around: [a, b, c, d] }); } }
    return o;
  }
  const swap = (C, s) => C.map(S => S === s.from ? s.to : S);
  function all(C, n, limit = Infinity) { const list = [C], index = new Map([[key(C), 0]]); for (let i = 0; i < list.length && list.length < limit; i++) for (const s of swaps(list[i], n).values()) { const D = swap(list[i], s), q = key(D); if (!index.has(q)) { index.set(q, list.length); list.push(D); } } return { list, index }; }

  // ---- positions
  const sum = (m, V) => { let x = 0, y = 0; for (const a of bits(m)) { x += V[a][0]; y += V[a][1]; } return [x, y]; }, turn = (m, t) => bits(m).reduce((s, a) => s + t[a], 0);
  /* The sheet at the angles t. half: half of the angle at every crease, from 0 (folded) to pi/2 (open). In four dimensions a corner is at (cos(half) product, sin(half) sum).
     The drawing turns these four coordinates and leaves one out: place gives the shadow in space. For the folded and the open sheet nothing is lost. */
  function pose(n, k, t, half, way = 0) {
    const V = t.map(at), mid = V.reduce((s, v) => [s[0] + v[0] * k / n, s[1] + v[1] * k / n], [0, 0]), off = at(-(k - 1) * t.reduce((a, b) => a + b, 0) / n), c = Math.cos(half), s = Math.sin(half), w = at(way);
    const open = m => { const x = sum(m, V); return [x[0] - mid[0], x[1] - mid[1]]; }, folded = m => mul(off, at(turn(m, t)));
    const place = (y, x) => { const d = [y[0] - x[0], y[1] - x[1]]; return [c * c * y[0] + s * s * x[0], c * c * y[1] + s * s * x[1], s * c * (w[0] * d[0] - w[1] * d[1])]; }, four = (y, x) => [c * y[0], c * y[1], s * x[0], s * x[1]];
    const on = (p, q) => { const x = open(p.base), y = folded(p.base); return p.light ? [mul(y, q), [x[0] + q[0], x[1] + q[1]]] : [mul(y, [q[0], -q[1]]), [x[0] - q[0], x[1] - q[1]]]; }; // the point q of the circle, in the plane of panel p
    return { V, open, folded, place, four, on, corner: S => place(folded(S), open(S)), center: p => place([0, 0], open(p.base)), point: (p, q) => place(...on(p, q)) };
  }

  // ---- energies of a panel, from the angles of its points
  const arcs = (p, t) => p.map((a, i) => (i + 1 < p.length ? t[p[i + 1]] - t[a] : t[p[0]] + TAU - t[a]) / 2); // half of the arc between neighbours; together pi
  const balanced = (p, t) => arcs(p, t).reduce((s, u) => s + Math.cos(u), 0), near = (p, t) => { let s = 0; for (let i = 0; i < p.length; i++) for (let j = 0; j < i; j++) s += 1 / (2 * Math.abs(Math.sin((t[p[i]] - t[p[j]]) / 2))); return s; };
  const cut = p => p.slice(2).map((c, i) => [p[0], p[i + 1], c]); // into triangles
  function inner(q, t) { const [a, b, c] = q.map(i => at(t[i])), d = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1]), A = d(b, c), B = d(c, a), C = d(a, b), s = A + B + C; return { at: [0, 1].map(i => (A * a[i] + B * b[i] + C * c[i]) / s), r: balanced(q, t) - 1 }; } // the circle inside a triangle
  const total = (n, k, t) => { let s = 0; for (let j = 1; j <= k; j++) for (let a = 0; a < n; a++) s += Math.cos((t[(a + j) % n] + (a + j >= n ? TAU : 0) - t[a]) / 2); return s; }; // light panels of level k together, for the balanced push cos u
  const triangles = (n, k) => ({ light: k * (n - k - 1), dark: (k - 1) * (n - k) }); // when all panels are cut
  /* the closest angles with a gap of at least g between neighbours. If one point is held, it pushes the others along like beads on a ring. */
  function spread(t, g, held = -1) {
    const n = t.length, q = [...t]; if (held < 0) { for (let r = 0; r < 60; r++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, d = g - (q[j] + (j ? 0 : TAU) - q[i]); if (d > 0) { q[i] -= d / 2; q[j] += d / 2; } } return q; }
    const w = i => { const j = held + i; return [((j % n) + n) % n, TAU * Math.floor(j / n)]; }, get = i => { const [j, o] = w(i); return q[j] + o; }, put = (i, v) => { const [j, o] = w(i); q[j] = v - o; };
    for (let i = 1; i < n; i++) put(i, Math.max(get(i), get(i - 1) + g)); for (let i = n - 1; i > 0; i--) put(i, Math.min(get(i), get(i + 1) - g)); return q;
  }
  return { TAU, bits, mul, at, separated, edge, key, tiling, panels, corner, swaps, swap, all, pose, arcs, balanced, near, cut, inner, total, triangles, spread };
})();
if (typeof module !== 'undefined') module.exports = Sheet;
