'use strict';
/* All sheets with one outline, for n = 7 labels and k = 3. They form a region with two dimensions, and the critical sheet is one of them.
     t[a]        the angles of the critical sheet. Its points on the circle are exp(2 i t[a])
     column(a)   the column a of the 3 x 7 matrix of a sheet. Rows 2 and 3 give lambda, which belongs to the outline. Row 1 is the only one that changes: it is that of the critical sheet plus X[0] B[0] + X[1] B[1]
     corners(X)  the places of all sets of three labels, on the open and on the folded sheet, from Lemma 1 of the paper: Z_S solves tau_i Z_S = f_i for the three labels i in S
   A sheet needs positive minors. They are linear in X, so the region is a convex polygon.
   Labels are 0, ..., 6 inside the program and 1, ..., 7 on the page. Complex numbers are pairs [re, im]. SPDX-License-Identifier: Apache-2.0 */
const Fits = (() => {
  const n = 7, upTo = m => Array.from({ length: m }, (_, i) => i), dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), mod = a => ((a % n) + n) % n;
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], det = (a, b, c) => dot(a, cross(b, c)), mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const angles = (() => { const s = [1, 1.25, .85, 1.15, .9, 1.2, .95], all = s.reduce((a, b) => a + b); let c = 0; return s.map(x => (c += x, (c / all * 2 * Math.PI - 1.15) / 2)); })();   // the sheet in Figure 1 of the paper
  const t = a => angles[mod(a)] + Math.PI * Math.floor(a / n);
  // Column a is the function sin(u - t[a+1]) sin(u - t[a+2]), written with 1, cos 2u and sin 2u. For k = 3 a full turn does not change it.
  const base = upTo(n).map(a => { const x = t(a + 1), y = t(a + 2); return [Math.cos(x - y) / 2, -Math.cos(x + y) / 2, -Math.sin(x + y) / 2]; });
  // lambda~, and two rows B at right angles to it and to the matrix
  const lat = upTo(n).map(a => { const s = t(a) + t(a + 1) + t(a + 2) + t(a + 3), r = Math.sin(t(a + 3) - t(a)); return [-r * Math.sin(s), r * Math.cos(s)]; });
  const B = (() => { const done = []; const add = v => { let w = [...v]; for (let r = 0; r < 3; r++) for (const d of done) { const c = dot(w, d); w = w.map((x, i) => x - c * d[i]); } const s = Math.sqrt(dot(w, w)); if (s > 1e-6) done.push(w.map(x => x / s)); return s > 1e-6; };
    for (const i of [0, 1, 2]) add(base.map(c => c[i])); for (const i of [0, 1]) add(lat.map(l => l[i])); for (let i = 0; done.length < n; i++) add(upTo(n).map(j => +(i === j))); return done.slice(5); })();
  const sets = []; for (const a of upTo(n)) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) sets.push([a, b, c]);
  const name = S => [...S].sort((a, b) => a - b).join(''), at = new Map(sets.map((S, i) => [name(S), i])), rim = upTo(n).map(a => at.get(name([a, mod(a + 1), mod(a + 2)])));
  const columns = X => base.map((c, a) => [c[0] + X[0] * B[0][a] + X[1] * B[1][a], c[1], c[2]]);
  // The minors at X = 0 and how fast they grow in the two directions.
  const minors = sets.map(S => { const at0 = det(...S.map(a => base[a])), way = B.map(b => det(...S.map(a => [b[a], base[a][1], base[a][2]]))); return [at0, ...way]; });
  const least = X => Math.min(...minors.map(m => (m[0] + m[1] * X[0] + m[2] * X[1]) / m[0]));
  // The last point on the way from X to Y at which every minor is at least SHARE of that of the critical sheet. All such points form the polygon `region`.
  const SHARE = .02;
  function toward(X, Y, share = SHARE) { let s = 1; for (const [a, b, c] of minors) { const u = a + b * X[0] + c * X[1] - share * a, v = b * (Y[0] - X[0]) + c * (Y[1] - X[1]); if (u + v < 0) s = Math.min(s, Math.max(0, u / -v)); } return [X[0] + s * (Y[0] - X[0]), X[1] + s * (Y[1] - X[1])]; }
  const region = (() => { let P = [[-99, -99], [99, -99], [99, 99], [-99, 99]]; for (const [a, b, c] of minors) { const h = p => a * (1 - SHARE) + b * p[0] + c * p[1], Q = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], u = h(p), v = h(q); if (u >= 0) Q.push(p); if (u * v < 0) Q.push([p[0] + (q[0] - p[0]) * u / (u - v), p[1] + (q[1] - p[1]) * u / (u - v)]); }); P = Q; } return P; })();
  function corners(X) {
    const C = columns(X), col = a => C[mod(a)], tau = upTo(n).map(i => { const w = cross(col(i - 2), col(i - 1)), s = dot(w, col(i)); return w.map(x => x / s); });
    let Z = [[0, 0], [0, 0], [0, 0]]; const f = [[0, 0], [0, 0], [0, 0]], put = (r, Z) => [0, 1].map(j => r[0] * Z[0][j] + r[1] * Z[1][j] + r[2] * Z[2][j]);
    for (let a = 0; a < n - 3; a++) { Z = Z.map((z, i) => z.map((x, j) => x + 2 * lat[a][j] * C[a][i])); f[a + 3] = put(tau[a + 3], Z); }
    const open = [], folded = [];
    for (const [a, b, c] of sets) { const D = det(tau[a], tau[b], tau[c]), u = cross(tau[b], tau[c]), v = cross(tau[c], tau[a]), w = cross(tau[a], tau[b]), z = [1, 2].map(i => [0, 1].map(j => -2 * (f[a][j] * u[i] + f[b][j] * v[i] + f[c][j] * w[i]) / D));
      folded.push([z[0][0] - z[1][1], z[0][1] + z[1][0]]); open.push([z[0][0] + z[1][1], z[0][1] - z[1][0]]); }                 // lambda = -2 (row 2 + i row 3) on the folded sheet, and its conjugate on the open one
    return { open, folded };
  }
  // The circle through the folded outer corners.
  const circle = (() => { const y = corners([0, 0]).folded, [p, q, r] = rim.slice(0, 3).map(i => y[i]), a = [q[0] - p[0], q[1] - p[1]], b = [r[0] - p[0], r[1] - p[1]], d = 2 * (a[0] * b[1] - a[1] * b[0]), A = dot(a, a), Q = dot(b, b), c = [(b[1] * A - a[1] * Q) / d, (a[0] * Q - b[0] * A) / d]; return { at: [p[0] + c[0], p[1] + c[1]], r: Math.hypot(...c) }; })();
  // Pulls the corner i of the open or the folded sheet to a place. The outline stays, so the corner has two ways to go, and the others follow. At the end of the region it slides along the edge.
  function follow(X, i, sheet, to) {
    const place = X => corners(X)[sheet][i], miss = X => { const p = place(X); return Math.hypot(to[0] - p[0], to[1] - p[1]); }; let e = miss(X);
    for (let r = 0; r < 25 && e > 1e-7; r++) {
      const p = place(X), h = 1e-5, J = [[h, 0], [0, h]].map(d => { const q = place([X[0] + d[0], X[1] + d[1]]); return [(q[0] - p[0]) / h, (q[1] - p[1]) / h]; }), g = [to[0] - p[0], to[1] - p[1]], a = dot(J[0], J[0]) + 1e-9, b = dot(J[0], J[1]), c = dot(J[1], J[1]) + 1e-9, u = dot(J[0], g), v = dot(J[1], g), D = a * c - b * b, cost = d => a * d[0] * d[0] + 2 * b * d[0] * d[1] + c * d[1] * d[1] - 2 * (u * d[0] + v * d[1]);
      let d = [(c * u - b * v) / D, (a * v - b * u) / D]; const T = [X[0] + d[0], X[1] + d[1]], S = toward(X, T);
      if (Math.hypot(S[0] - T[0], S[1] - T[1]) > 1e-12) { let best = Infinity; region.forEach((P, j) => { const Q = region[(j + 1) % region.length], m = [P[0] - X[0], P[1] - X[1]], w = [Q[0] - P[0], Q[1] - P[1]], A = a * w[0] * w[0] + 2 * b * w[0] * w[1] + c * w[1] * w[1], K = a * m[0] * w[0] + b * (m[0] * w[1] + m[1] * w[0]) + c * m[1] * w[1] - u * w[0] - v * w[1], s = Math.max(0, Math.min(1, -K / A)), f = [m[0] + s * w[0], m[1] + s * w[1]], k = cost(f); if (k < best) { best = k; d = f; } }); }
      let s = 1, Y = X, f = e; for (; s > 1e-3; s /= 2) { Y = [X[0] + s * d[0], X[1] + s * d[1]]; f = miss(Y); if (f < e) break; } if (f >= e - 1e-9) break; X = Y; e = f;
    }
    return X;
  }
  const radius = y => Math.hypot(y[0] - circle.at[0], y[1] - circle.at[1]) / circle.r;                                             // 1 on the circle
  const separated = (S, T) => { const a = S.filter(x => !T.includes(x)), b = T.filter(x => !S.includes(x)); let first = 0, last = 0, c = 0; for (let i = 0; i < n; i++) { const s = a.includes(i) ? 1 : b.includes(i) ? 2 : 0; if (!s) continue; if (!first) first = s; else if (s !== last) c++; last = s; } return c + (first !== last) <= 2; };
  // The facets of a crease pattern (a list of numbers of sets): white ones share two labels, black ones lie in four. Corners in the order of their labels.
  function facets(T) { const white = new Map(), black = new Map(), add = (M, key, a, i) => M.set(key, [...(M.get(key) || []), [a, i]]); for (const i of T) { const S = sets[i]; for (let a = 0; a < n; a++) S.includes(a) ? add(white, name(S.filter(x => x !== a)), a, i) : add(black, name([...S, a]), a, i); } return [[1, white], [-1, black]].flatMap(([c, M]) => [...M.values()].filter(q => q.length > 2).map(q => ({ white: c > 0, corners: q.sort((x, y) => x[0] - y[0]).map(x => x[1]) }))); }
  // Square moves of a pattern: [corner that goes, corner that comes].
  function moves(T) { const has = new Set(T), out = []; for (const i of T) { const S = sets[i]; for (const b of S) { const [a, c] = S.filter(x => x !== b), arc = (x, y) => { const o = []; for (let j = mod(x + 1); j !== y; j = mod(j + 1)) if (j !== b) o.push(j); return o; }; for (const x of arc(a, c)) for (const y of arc(c, a)) if ([[a, x], [x, c], [c, y], [y, a]].every(e => has.has(at.get(name([b, ...e]))))) out.push([i, at.get(name([b, x, y]))]); } } return out; }
  return { n, sets, at, name, rim, angles, base, lat, B, minors, least, toward, region, follow, columns, corners, circle, radius, separated, facets, moves, upTo };
})();
if (typeof module !== 'undefined') module.exports = Fits;
