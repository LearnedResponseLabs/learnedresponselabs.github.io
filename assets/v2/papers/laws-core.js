'use strict';
/* Spiral sheets and their four laws, for n = 10 labels and corners with k = 5 labels. For the paper "Four Laws of a Folded Sheet".
   Take ten points u = exp(i t) in this order on the unit circle, and a number q with 0 <= q < 1. The corner S is
     on the open sheet      (product of 1 + q u, over the labels in S, minus 1) / q, which is the sum of the u for q = 0
     on the folded sheet     product of u + q
   Up to motions and scaling these are the sheets of Theorem 2 for two complex pairs of zeros. For q = 0 the sheet is critical.
     Laws.sheet(t, q)   this sheet, together with all other sheets that have its outline. They form a region with nine dimensions, with coordinates X, and X = 0 is the spiral itself:
       corners(X)       the places [x, y] of the 26 corners, open and folded
       laws             the four laws of the spiral: ten numbers each, the waves cos t, sin t, cos 2t, sin 2t divided by |1 + q u|^2, minus their mean
       broken(X)        how steep the total of Theorem 1 is for each of these laws, among all sheets with this outline. 0 means that the law holds
       left(X)          how many laws the sheet X has, not counting the constant one
       follow(...)      what happens if a hand pulls one inner corner and the creases resist like rubber
   Sheets are matrices with positive minors, and places come from Lemma 1 of "Which Sheet Fits the Circle?". Labels are 0, ..., 9 here, sets are bit masks, and complex numbers are pairs [re, im]. SPDX-License-Identifier: Apache-2.0 */
const Laws = (() => {
  const n = 10, k = 5, TAU = 2 * Math.PI, upTo = m => Array.from({ length: m }, (_, i) => i), N = upTo(n), K = upTo(k), mod = a => ((a % n) + n) % n, bits = m => N.filter(i => m >> i & 1);
  const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], add = (a, b) => [a[0] + b[0], a[1] + b[1]], at = t => [Math.cos(t), Math.sin(t)], conj = a => [a[0], -a[1]], abs2 = a => a[0] * a[0] + a[1] * a[1], over = (a, b) => { const d = abs2(b); return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
  // Solves A x = b for several right sides at once (the columns of b), and gives the determinant of A.
  function solve(A, b) { const m = A.length, M = A.map((r, i) => [...r, ...b[i]]), w = M[0].length; let det = 1; for (let c = 0; c < m; c++) { let p = c; for (let r = c + 1; r < m; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; if (p !== c) { [M[p], M[c]] = [M[c], M[p]]; det = -det; } const d = M[c][c]; det *= d; for (let r = c + 1; r < m; r++) { const f = M[r][c] / d; if (f) for (let j = c; j < w; j++) M[r][j] -= f * M[c][j]; } }
    for (let c = m - 1; c >= 0; c--) for (let j = m; j < w; j++) { let s = M[c][j]; for (let i = c + 1; i < m; i++) s -= M[c][i] * M[i][j]; M[c][j] = s / M[c][c]; } return { x: M.map(r => r.slice(m)), det }; }
  const eye = m => upTo(m).map(i => upTo(m).map(j => +(i === j)));

  // ---- the creases: 26 sets of five labels, any two of them weakly separated. The first ten are the outline.
  const mask = s => [...s].reduce((m, c) => m | 1 << +c, 0), rim = N.map(a => K.reduce((m, j) => m | 1 << mod(a + j), 0));
  function panels(C) { // `who`: the labels of the corners. Light panels: K + a, dark ones: L - a
    const L = new Map(), D = new Map(), put = (M, b, a) => M.set(b, (M.get(b) || 0) | 1 << a); for (const S of C) for (const a of N) S >> a & 1 ? put(L, S ^ 1 << a, a) : put(D, S | 1 << a, a);
    return [[L, true], [D, false]].flatMap(([M, light]) => [...M].filter(([, who]) => bits(who).length > 2).map(([base, who]) => ({ light, base, labels: bits(who), corners: bits(who).map(a => base ^ 1 << a) })));
  }

  // ---- the spiral sheet itself
  const steps = (S, t, q) => bits(S).map(i => at(t[i])), open = (S, t, q) => { let p = [0, 0]; for (const u of steps(S, t)) p = add(p, add(u, mul([q * u[0], q * u[1]], p))); return p; }, folded = (S, t, q) => steps(S, t).reduce((p, u) => mul(p, [u[0] + q, u[1]]), [1, 0]);
  const stretch = (S, t, q) => steps(S, t).reduce((s, u) => s * Math.hypot(1 + q * u[0], q * u[1]), 1);
  /* What a label does to a place [x, y]: x goes to x + u (1 + q x), a turn and a stretch around the center -1/q, and for q = 0 a shift by u. y goes to y (u + q), a turn and a stretch by the same factor around 0.
     part: 0 to 1, the way there along a spiral. The order of the labels does not matter. */
  function act([x, y], u, q, part = 1) { const power = (z, a) => { const r = Math.hypot(...z) ** a, f = Math.atan2(z[1], z[0]) * a; return [r * Math.cos(f), r * Math.sin(f)]; }, w = power([1 + q * u[0], q * u[1]], part), s = q < 1e-9 ? [part * u[0], part * u[1]] : [(w[0] - 1) / q, w[1] / q]; return [add(s, mul(w, x)), mul(y, power([u[0] + q, u[1]], part))]; }
  const waves = (t, q) => [x => Math.cos(x), x => Math.sin(x), x => Math.cos(2 * x), x => Math.sin(2 * x)].map(f => { const v = t.map(x => f(x) / (1 + q * q + 2 * q * Math.cos(x))), m = v.reduce((a, b) => a + b) / n; return v.map(x => x - m); });

  // ---- all sheets with the same outline
  function sheet(t, q, C) {
    const inner = C.filter(S => !rim.includes(S));
    // The matrix of the spiral is that of the critical sheet with the points (u + q) / (1 + q u). Their half angles h grow with the label, and h[a + n] = h[a] + pi.
    const h0 = t.map(x => { const v = over([Math.cos(x) + q, Math.sin(x)], [1 + q * Math.cos(x), q * Math.sin(x)]), a = Math.atan2(v[1], v[0]); return (a + TAU * Math.round((x - a) / TAU)) / 2; }), h = a => h0[mod(a)] + Math.PI * Math.floor(a / n), total = (a, b) => { let s = 0; for (let j = a; j <= b; j++) s += h(j); return s; };
    // Column a is the function sin(x - h[a+1]) ... sin(x - h[a+4]), written with cos 4x, sin 4x, cos 2x, sin 2x and 1.
    const xs = K.map(i => Math.PI * i / k + .1), basis = xs.map(x => [Math.cos(4 * x), Math.sin(4 * x), Math.cos(2 * x), Math.sin(2 * x), 1]), col = solve(basis, xs.map(x => N.map(a => [1, 2, 3, 4].reduce((p, j) => p * Math.sin(x - h(a + j)), 1)))).x;   // five rows, ten columns
    const lam = N.map(a => at(total(a + 1, a + k - 1))), lat = N.map(a => { let w = mul([0, Math.sin(h(a + k) - h(a))], at(total(a, a + k))); for (let j = 0; j <= k; j++) { const v = at(2 * h(a + j)); w = over(w, [1 - q * v[0], -q * v[1]]); } return w; });
    // Rows: two for lambda, which belongs to the outline, three (V) that finish the space of the sheet, and three (B) at right angles to it and to lambda~. A sheet is [lambda, V + X B].
    const done = [], ortho = v => { let w = [...v]; for (let r = 0; r < 3; r++) for (const d of done) { const c = dot(w, d); w = w.map((x, i) => x - c * d[i]); } const s = Math.sqrt(dot(w, w)); return [w.map(x => x / s), s]; }, take = (rows, m) => { const out = []; while (out.length < m) { const best = rows.map(ortho).reduce((a, b) => b[1] > a[1] ? b : a); done.push(best[0]); out.push(best[0]); } return out; };
    const L = [0, 1].map(i => lam.map(z => z[i])); take([L[0]], 1); take([L[1]], 1); const V = take(col, 3); take([0, 1].map(i => lat.map(z => z[i])), 2); const B = take(eye(n), 3), G = N.map(i => [L[0][i], L[1][i], ...V.map(r => r[i])]), flip = solve(K.map(i => G[i]), eye(k)).det < 0 ? -1 : 1; V[0] = V[0].map(x => flip * x);
    const columns = X => N.map(i => [L[0][i], L[1][i], ...V.map((r, a) => r[i] + X[3 * a] * B[0][i] + X[3 * a + 1] * B[1][i] + X[3 * a + 2] * B[2][i])]), wrap = (c, a) => c[mod(a)];   // k is odd: after the last label the columns go on without a change of sign
    /* Lemma 1: tau(i) is at right angles to the columns i-4, ..., i-1, and tau(i) c(i) = 1. The place of S is z with tau(i) z = f(i) for all i in S.
       With `slope`, also the nine derivatives of every place. X[3r+b] adds B[b][a] to the entry r+2 of each column a. So tau(i) changes by -tau(i)[r+2] U(i,b), and f(i) by tau(i)[r+2] g(i,b). */
    const spot = z => [[z[0][0] + z[1][1], z[0][1] - z[1][0]], [z[0][0] - z[1][1], z[0][1] + z[1][0]]];
    function raw(X, sets, slope = false) {
      const c = columns(X), T = N.map(i => solve(K.map(j => wrap(c, i - k + 1 + j)), K.map(j => slope ? [+(j === k - 1), ...B.map(b => wrap(b, i - k + 1 + j))] : [+(j === k - 1)])).x), tau = T.map(t => t.map(r => r[0]));
      const Z = K.map(() => [0, 0]), Q = B.map(() => [0, 0]), f = N.map(() => [0, 0]), g = N.map(() => B.map(() => [0, 0]));
      for (let a = 0; a < n - k; a++) for (const m of [0, 1]) {
        for (const r of K) Z[r][m] += 2 * lat[a][m] * c[a][r]; f[a + k][m] = K.reduce((s, r) => s + tau[a + k][r] * Z[r][m], 0);
        if (slope) B.forEach((v, b) => { Q[b][m] += 2 * lat[a][m] * v[a]; g[a + k][b][m] = Q[b][m] - K.reduce((s, r) => s + T[a + k][r][b + 1] * Z[r][m], 0); });
      }
      return sets.map(S => {
        const at = bits(S), z = solve(at.map(i => tau[i]), at.map((i, l) => slope ? [...f[i], ...K.map(j => +(j === l))] : f[i])).x; if (!slope) return spot(z);
        const w = at.map(i => { const v = []; for (let b = 0; b < 3; b++) for (const m of [0, 1]) { let s = g[i][b][m]; for (let r = 0; r < k; r++) s += T[i][r][b + 1] * z[r][m]; v.push(s); } return v; }), d = [];
        for (let r = 2; r < k; r++) for (let b = 0; b < 3; b++) { let p = 0, q = 0, u = 0, v = 0; for (let l = 0; l < k; l++) { const c = tau[at[l]][r], x = c * w[l][2 * b], y = c * w[l][2 * b + 1], e = z[0][l + 2], h = z[1][l + 2]; p += e * x; q += e * y; u += h * x; v += h * y; } d.push([[p + v, q - u], [p - v, q + u]]); }
        return { at: spot(z), d };
      });
    }
    // The motions that take the places of Lemma 1 to those of the short formulas.
    const X0 = Array(9).fill(0), here = C.map(S => [open(S, t, q), folded(S, t, q)]), there = raw(X0, C), fit = [0, 1].map(j => { const a = there.map(p => p[j]), b = here.map(p => p[j]), mean = z => [0, 1].map(i => z.reduce((s, p) => s + p[i], 0) / z.length), ma = mean(a), mb = mean(b); let s = [0, 0], d = 0; a.forEach((p, i) => { const x = sub(p, ma), y = sub(b[i], mb); s = add(s, mul(y, conj(x))); d += abs2(x); }); const c = [s[0] / d, s[1] / d], go = z => add(mul(c, sub(z, ma)), mb); go.c = c; return go; });
    const zero = X => X.every(x => x === 0), corners = (X, sets = C) => zero(X) ? sets.map(S => [open(S, t, q), folded(S, t, q)]) : raw(X, sets).map(p => [fit[0](p[0]), fit[1](p[1])]);
    // Minors of ten neighbouring columns, and how their logarithms change with X.
    const slopes = X => { const c = columns(X); return N.map(a => { const I = solve(K.map(r => K.map(j => wrap(c, a + j)[r])), eye(k)).x; return [0, 1, 2].flatMap(r => [0, 1, 2].map(b => K.reduce((s, j) => s + I[j][r + 2] * B[b][mod(a + j)], 0))); }); };
    const minors = X => { const c = columns(X); return C.map(S => solve(bits(S).map(i => c[i]), K.map(() => [])).det); }, first = minors(X0), least = X => { const m = minors(X); return Math.min(...m.map((x, i) => x / first[i])); };
    // How far all inner corners move, as a square. Its Cholesky factor gives the right unit for slopes: per unit of this distance.
    const start = raw(X0, inner, true), J = upTo(9).map(i => start.flatMap(p => mul(fit[0].c, p.d[i][0]))), M = J.map(a => J.map(b => dot(a, b) / inner.length)), W = (() => { const R = M.map(r => r.map(() => 0)); for (let i = 0; i < 9; i++) for (let j = 0; j <= i; j++) { let s = M[i][j]; for (let l = 0; l < j; l++) s -= R[i][l] * R[j][l]; R[i][j] = i === j ? Math.sqrt(s) : s / R[j][j]; } return solve(R, eye(9)).x; })();
    const wide = Math.sqrt(rim.map(S => open(S, t, q)).reduce((s, p, _, a) => s + abs2(sub(p, [0, 1].map(i => a.reduce((x, y) => x + y[i], 0) / n))), 0) / n), white = g => W.map(r => wide * dot(r, g)), laws = waves(t, q);
    const slope = (S, v) => white(upTo(9).map(i => N.reduce((s, a) => s + (v[mod(a + k)] - v[mod(a + k - 1)]) * S[a][i], 0))), broken = X => { if (zero(X)) return [0, 0, 0, 0]; const S = slopes(X); return laws.map(v => Math.sqrt(dot(slope(S, v), slope(S, v)) / dot(v, v))); };
    // The number of laws: 9 minus the rank of the slopes for nine independent lists of numbers.
    function left(X, tol = 1e-10) { const S = slopes(X), R = N.slice(1).map(i => slope(S, N.map(j => +(i === j)))), size = Math.sqrt(Math.max(...R.map(r => dot(r, r)))); let rank = 0; for (;;) { const best = R.reduce((a, b) => dot(b, b) > dot(a, a) ? b : a), s = Math.sqrt(dot(best, best)); if (rank === 9 || s < tol * size) return 9 - rank; const e = best.map(x => x / s); rank++; R.forEach((r, i) => { for (let j = 0; j < 2; j++) { const c = dot(R[i], e); R[i] = R[i].map((x, l) => x - c * e[l]); } }); } }
    // Everything in the direction X that is still a sheet, up to a small rest: every minor keeps a share of its size.
    const SHARE = .04, within = X => { if (least(X) >= SHARE) return X; let lo = 0, hi = 1; for (let r = 0; r < 14; r++) { const s = (lo + hi) / 2; least(X.map(x => s * x)) >= SHARE ? lo = s : hi = s; } return X.map(x => lo * x); };
    /* A hand pulls the corner S to the place `to`, and the creases resist like rubber: a search from X makes the sum of the squares of log(length / length at the spiral), plus GRIP^2 times
       the square of the distance between corner and hand, as small as it can. Without a pull this is the spiral. No crease can shrink to a point, so every step is a sheet again.
       see: what one sees of a place [x, y]. Least squares with damped steps (Levenberg and Marquardt): the damping falls after a good step and rises after a bad one. */
    const GRIP = .6, creases = [...new Set(panels(C).flatMap(p => p.corners.map((A, i) => [C.indexOf(A), C.indexOf(p.corners[(i + 1) % p.corners.length])].sort((a, b) => a - b).join())))].map(e => e.split(',').map(Number)).filter(([a, b]) => !(a < n && b < n && (b - a === 1 || b - a === n - 1)));
    const long = here.map(p => p[0]), rest = creases.map(([a, b]) => Math.log(abs2(sub(long[a], long[b]))) / 2);
    // The numbers whose squares are added up, and with `slope` their derivatives.
    function rubber(X, i, to, see, slope) {
      const p = raw(X, C, slope), at = p.map(p => (p = slope ? p.at : p, [fit[0](p[0]), fit[1](p[1])])), side = creases.map(([a, b]) => sub(at[a][0], at[b][0])), e = sub(see(at[i]), to), r = [...side.map((v, l) => Math.log(abs2(v)) / 2 - rest[l]), GRIP * e[0], GRIP * e[1]]; if (!slope) return { r };
      return { r, D: upTo(9).map(x => { const d = p.map(p => mul(fit[0].c, p.d[x][0])), h = sub(see([add(at[i][0], d[i]), add(at[i][1], mul(fit[1].c, p[i].d[x][1]))]), see(at[i])); return [...creases.map(([a, b], l) => dot(sub(d[a], d[b]), side[l]) / abs2(side[l])), GRIP * h[0], GRIP * h[1]]; }) };
    }
    function follow(S, to, see = p => p[0], X = X0, rounds = 12) {
      const i = C.indexOf(S); let { r, D } = rubber(X, i, to, see, true), f = dot(r, r), damp = 1e-3;
      for (let k = 0; k < rounds; k++) {
        const H = D.map(a => D.map(b => dot(a, b))), g = D.map(a => [-dot(a, r)]); let Y, e = f;
        for (let tries = 0; tries < 9 && !(e < f); tries++, damp *= 5) { const d = solve(H.map((h, a) => h.map((x, b) => a === b ? x * (1 + damp) + 1e-9 : x)), g).x; Y = X.map((x, j) => x + d[j][0]); if (least(Y) > 0) { const s = rubber(Y, i, to, see).r; e = dot(s, s); } }
        if (!(e < f)) break; const done = f - e < 1e-6 * (1 + f); damp = Math.max(1e-7, damp / 125); X = Y; if (done) break; ({ r, D } = rubber(X, i, to, see, true)); f = dot(r, r);
      }
      return X;
    }
    return { t, q, C, inner, X0, corners, laws, broken, left, follow, within, least, slopes, wide, columns, lat, M };
  }
  // The smallest change of the angles that takes an outer corner to a place. The sheet stays a spiral with the same q. Neighbouring points keep a distance of at least GAP.
  const GAP = .3, spread = t => { const o = [...t]; for (let r = 0; r < 60; r++) for (const i of N) { const j = mod(i + 1), d = GAP - (o[j] + (j ? 0 : TAU) - o[i]); if (d > 0) { o[i] -= d / 2; o[j] += d / 2; } } return o; };
  function turn(t, q, S, to, see = p => p[0]) { const spot = t => see([open(S, t, q), folded(S, t, q)]); for (let r = 0; r < 4; r++) { const p = spot(t), e = sub(to, p); if (Math.hypot(...e) < 1e-4) break; const J = N.map(i => { const o = [...t]; o[i] += 1e-4; return sub(spot(o), p).map(x => x / 1e-4); }); let a = 0, b = 0, d = 0; for (const [v, w] of J) { a += v * v; b += v * w; d += w * w; } const z = .03 * (a + d); a += z; d += z; const det = a * d - b * b, f = [(d * e[0] - b * e[1]) / det, (a * e[1] - b * e[0]) / det]; t = spread(t.map((x, i) => x + Math.max(-.2, Math.min(.2, J[i][0] * f[0] + J[i][1] * f[1])))); } return t; }
  return { n, k, TAU, bits, mask, rim, panels, open, folded, stretch, act, waves, sheet, turn, spread, mul, add, sub, at, abs2, solve };
})();
if (typeof module !== 'undefined') module.exports = Laws;
