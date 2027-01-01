// The mathematics behind the picture of "How many folds connect the disks?": all disks along a straight road of data, the places where two of them meet, and which disks are linked that way. No drawing here. SPDX-License-Identifier: Apache-2.0
const Folds = (() => {
  'use strict';
  // A level has n rows (x, y) of numbers and three or four vectors of length n: at the place (s, t) of the map every dependency of the rows with the target (1, s, t, 0, 0) is c = m (C[0] + s C[1] + t C[2]) + p C[3] + q C[4].
  // It completes the rows (x - s, y - t) by a third number g. A disk is a dependency for which the n points (x - s, y - t, g) lie on a conic. The unknowns are m, p, q and the six coefficients of the conic, both up to a factor.
  // Newton's method works with complex numbers, kept as pairs: the number i of a list v is v[2i] + v[2i+1] sqrt(-1).
  const SIZE = .4, TINY = 2e-6, REAL = 1e-13;
  function solver(L) {
    const n = L.x.length, r = L.C.length - 2, N = r + 6, A = new Float64Array(2 * N * N), R = new Float64Array(2 * N), X = new Float64Array(2 * n), Y = new Float64Array(2 * n), G = new Float64Array(2 * n * r), cr = (i, j, o) => { o[0] = X[2 * i] * Y[2 * j] - X[2 * i + 1] * Y[2 * j + 1] - X[2 * j] * Y[2 * i] + X[2 * j + 1] * Y[2 * i + 1]; o[1] = X[2 * i] * Y[2 * j + 1] + X[2 * i + 1] * Y[2 * j] - X[2 * j] * Y[2 * i + 1] - X[2 * j + 1] * Y[2 * i]; }, o = [0, 0];
    // The equations at a place with complex coordinates: g is a linear function of m, p, q.
    function place(s, si, t, ti) {
      for (let i = 0; i < n; i++) { X[2 * i] = L.x[i] - s; X[2 * i + 1] = -si; Y[2 * i] = L.y[i] - t; Y[2 * i + 1] = -ti; } G.fill(0);
      for (let i = 1; i < n; i++) for (let j = 0; j < i; j++) { cr(j, i, o); const a = (L.C[0][j] + s * L.C[1][j] + t * L.C[2][j]) / SIZE, b = (si * L.C[1][j] + ti * L.C[2][j]) / SIZE; G[2 * i * r] += a * o[0] - b * o[1]; G[2 * i * r + 1] += a * o[1] + b * o[0]; for (let k = 1; k < r; k++) { G[2 * (i * r + k)] += L.C[2 + k][j] * o[0]; G[2 * (i * r + k) + 1] += L.C[2 + k][j] * o[1]; } }
      for (let i = 0; i < G.length; i++) G[i] *= L.scale;
    }
    // One step of Newton's method for the disk w. It returns the size of the step.
    function newton(w) {
      A.fill(0);
      for (let i = 0; i < n; i++) {
        let g = 0, h = 0; for (let k = 0; k < r; k++) { const a = G[2 * (i * r + k)], b = G[2 * (i * r + k) + 1]; g += a * w[2 * k] - b * w[2 * k + 1]; h += a * w[2 * k + 1] + b * w[2 * k]; }
        const a = X[2 * i], b = X[2 * i + 1], c = Y[2 * i], d = Y[2 * i + 1], V = [a * a - b * b, 2 * a * b, a * c - b * d, a * d + b * c, c * c - d * d, 2 * c * d, a * g - b * h, a * h + b * g, c * g - d * h, c * h + d * g, g * g - h * h, 2 * g * h], q = 2 * r; let u = 0, v = 0;
        for (let k = 0; k < 6; k++) { const x = V[2 * k], y = V[2 * k + 1], e = w[q + 2 * k], f = w[q + 2 * k + 1]; A[2 * (i * N + r + k)] = x; A[2 * (i * N + r + k) + 1] = y; u += x * e - y * f; v += x * f + y * e; } R[2 * i] = -u; R[2 * i + 1] = -v;
        const e = a * w[q + 6] - b * w[q + 7] + c * w[q + 8] - d * w[q + 9] + 2 * (g * w[q + 10] - h * w[q + 11]), f = a * w[q + 7] + b * w[q + 6] + c * w[q + 9] + d * w[q + 8] + 2 * (g * w[q + 11] + h * w[q + 10]);
        for (let k = 0; k < r; k++) { const x = G[2 * (i * r + k)], y = G[2 * (i * r + k) + 1]; A[2 * (i * N + k)] = e * x - f * y; A[2 * (i * N + k) + 1] = e * y + f * x; }
      }
      for (let k = 0; k < N; k++) { const i = k < r ? n : n + 1; A[2 * (i * N + k)] = w[2 * k]; A[2 * (i * N + k) + 1] = -w[2 * k + 1]; } R.fill(0, 2 * n);
      for (let c = 0; c < N; c++) {
        let p = c, big = -1; for (let i = c; i < N; i++) { const a = A[2 * (i * N + c)], b = A[2 * (i * N + c) + 1], h = a * a + b * b; if (h > big) { big = h; p = i; } } if (!(big > 0)) return Infinity;
        if (p !== c) { for (let j = 2 * c; j < 2 * N; j++) { const h = A[2 * c * N + j]; A[2 * c * N + j] = A[2 * p * N + j]; A[2 * p * N + j] = h; } for (let j = 0; j < 2; j++) { const h = R[2 * c + j]; R[2 * c + j] = R[2 * p + j]; R[2 * p + j] = h; } }
        const a = A[2 * (c * N + c)] / big, b = -A[2 * (c * N + c) + 1] / big;
        for (let i = c + 1; i < N; i++) { const g = A[2 * (i * N + c)], h = A[2 * (i * N + c) + 1]; if (!g && !h) continue; const x = g * a - h * b, y = g * b + h * a; for (let j = c + 1; j < N; j++) { const v = A[2 * (c * N + j)], z = A[2 * (c * N + j) + 1]; A[2 * (i * N + j)] -= x * v - y * z; A[2 * (i * N + j) + 1] -= x * z + y * v; } R[2 * i] -= x * R[2 * c] - y * R[2 * c + 1]; R[2 * i + 1] -= x * R[2 * c + 1] + y * R[2 * c]; }
      }
      for (let i = N - 1; i >= 0; i--) { let a = R[2 * i], b = R[2 * i + 1]; for (let j = i + 1; j < N; j++) { const v = A[2 * (i * N + j)], z = A[2 * (i * N + j) + 1]; a -= v * R[2 * j] - z * R[2 * j + 1]; b -= v * R[2 * j + 1] + z * R[2 * j]; } const c = A[2 * (i * N + i)], d = A[2 * (i * N + i) + 1], h = c * c + d * d; R[2 * i] = (a * c + b * d) / h; R[2 * i + 1] = (b * c - a * d) / h; }
      let size = 0, f = 0, g = 0; for (let i = 0; i < 2 * N; i++) { size += R[i] * R[i]; w[i] += R[i]; if (i < 2 * r) f += w[i] * w[i]; else g += w[i] * w[i]; } f = 1 / Math.sqrt(f); g = 1 / Math.sqrt(g); for (let i = 0; i < 2 * N; i++) w[i] *= i < 2 * r ? f : g; return Math.sqrt(size);
    }
    return { n, r, N, place, newton };
  }
  // How far two disks are apart: the squared sine of the angle between their dependencies. mirror: the second one is replaced by its complex conjugate.
  const apart = (r, u, v, mirror) => { let a = 0, b = 0; const g = mirror ? -1 : 1; for (let i = 0; i < 2 * r; i += 2) { a += u[i] * v[i] + g * u[i + 1] * v[i + 1]; b += g * u[i] * v[i + 1] - u[i + 1] * v[i]; } return Math.max(0, 1 - a * a - b * b); };
  // All disks along a road. Everything happens at the places a + z (b - a) with a complex number z. The disks are followed a little above the road, where they never meet, and from there one goes down to the road itself.
  function level(L) {
    const S = solver(L), r = S.r, far = (u, v, m) => apart(r, u, v, m), home = L.disks.map(d => { const w = new Float64Array(2 * S.N); d.forEach((a, i) => { w[2 * i] = a; }); return w; }), D = home.length;
    const at = (a, b, x, y) => S.place(a[0] + x * (b[0] - a[0]), y * (b[0] - a[0]), a[1] + x * (b[1] - a[1]), y * (b[1] - a[1]));
    at(L.home, L.home, 0, 0); home.forEach(w => { for (let i = 0; i < 5; i++) S.newton(w); for (let i = 1; i < 2 * S.N; i += 2) w[i] = 0; });
    // From the place (x, y) to (X, Y). A disk that moves far compared with its distance from another one goes again, in smaller steps, and the other one goes along. How fast a disk moved along the road gives the first guess for its next place.
    function move(a, b, U, x, y, X, Y, depth = 0) {
      const run = y === Y && X !== x, V = [], way = [], G = []; at(a, b, X, Y);
      U.forEach((u, k) => { const w = u.slice(), g = run && U.slope && U.slope[k]; if (g) for (let i = 0; i < w.length; i++) w[i] += (X - x) * g[i]; let size = 1; for (let i = 0; i < 7 && size > TINY; i++) { size = S.newton(w); if (!(size < .5)) break; } V.push(w); way.push(size <= TINY ? far(u, w) : 9); });
      const near = (k, j) => way[k] > 1e-20 && way[k] > .12 * Math.min(far(U[k], U[j]), far(V[k], V[j])), all = [...U.keys()]; let again = all.filter(k => way[k] > 1 || all.some(j => j !== k && (near(k, j) || (way[j] > 1 ? far(U[k], U[j]) < .01 : near(j, k)))));
      if (run) V.forEach((v, k) => G.push(speed(U[k], v, X - x)));
      while (again.length) {
        if (depth > 30) return null; const p = (x + X) / 2, q = (y + Y) / 2, some = again.map(k => U[k]); if (U.slope) some.slope = again.map(k => U.slope[k]); let W = move(a, b, some, x, y, p, q, depth + 1); W = W && move(a, b, W, p, q, X, Y, depth + 1); if (!W) return null;
        again.forEach((k, i) => { V[k] = W[i]; if (run) G[k] = W.slope[i]; }); const more = all.filter(k => !again.includes(k) && again.some(j => near(k, j))); again = more.length ? [...again, ...more] : []; }
      if (run) V.slope = G; return V;
    }
    // The difference of two neighbouring places of a disk, with the free factor of each of its two parts taken out, divided by the way.
    function speed(u, v, d) { const g = new Float64Array(v.length); for (const [from, to] of [[0, 2 * r], [2 * r, v.length]]) { let a = 0, b = 0; for (let i = from; i < to; i += 2) { a += v[i] * u[i] + v[i + 1] * u[i + 1]; b += v[i] * u[i + 1] - v[i + 1] * u[i]; } const h = Math.hypot(a, b) || 1; a /= h; b /= h; for (let i = from; i < to; i += 2) { g[i] = (v[i] - a * u[i] - b * u[i + 1]) / d; g[i + 1] = (v[i + 1] - a * u[i + 1] + b * u[i]) / d; } } return g; }
    // The partner of each disk: itself if it is real, else the complex conjugate one.
    const partners = U => U.map((u, i) => { if (far(u, u, true) < REAL) return i; let b = -1, d = Infinity; U.forEach((v, j) => { if (j !== i) { const h = far(u, v, true); if (h < d) { d = h; b = j; } } }); return b; });
    // The disks at another place, in the order in which they come there above the straight way.
    function go(a, b, U) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < 1e-12) return U; const m = Math.max(1, Math.ceil(d / L.step)), h = .3 / m; let V = move(a, b, U, 0, 0, 0, h); for (let k = 1; k <= m && V; k++) V = move(a, b, V, (k - 1) / m, h, k / m, h); return V && move(a, b, V, 1, h, 1, 0); }
    // The names are right if no complex meeting lies between the road and the way above it. Then the exchanges at the folds, one after the other, bring every disk back. tight: two disks nearly meet, and their complex meeting may lie there.
    const closed = events => { const p = [...Array(D).keys()]; events.forEach(({ i, j }) => { [p[i], p[j]] = [p[j], p[i]]; }); return p.every((k, i) => k === i); };
    // The course of all disks from a to b, where all of them are real at both ends, with about N places between. The way runs closer to the road if that is needed. rough: the folds may be off by a small part of the distance of two places.
    function course(a, b, U, N, rough) { for (const [n, h] of [[N, .02], [N + 7, .002], [N + 13, 2e-4], [2 * N + 3, 2e-5]]) { const c = along(a, b, U, n, h / n, rough); if (c && !c.tight && closed(c.events)) return c; } return null; }
    function along(a, b, U, N, h, rough) {
      const up = move(a, b, U, 0, 0, 0, h); if (!up) return null; const spots = [{ x: 0, up, W: U, m: partners(U) }], narrow = (rough ? .3 : .02) / N, fit = (p, q) => p.m.every((j, i) => j === i || q.m[i] === i || q.m[i] === j);
      const gap = ({ W, m }, i, j) => m[i] === i && m[j] === j ? far(W[i], W[j]) : m[i] === j ? -far(W[i], W[j]) : null, cross = (x, p, y, q) => x + (y - x) * p / (p - q);
      const visit = (x, p) => { const V = move(a, b, p.up, p.x, h, x, h), W = V && move(a, b, V, x, h, x, 0); return W && { x, up: V, W, m: partners(W) }; };
      // A new place, and more places before it, until every change of the pairs is a single one within a narrow bracket.
      const reach = (p, q, depth = 0) => {
        const changed = p.m.map((_, i) => i).filter(i => p.m[i] !== q.m[i]), wide = q.x - p.x; if (!changed.length || depth > 30 || wide < narrow && fit(p, q)) { spots.push(q); return true; }
        let x = (p.x + q.x) / 2; if (changed.length === 2 && fit(p, q) && depth % 3 < 2) { const [i, j] = changed, z = cross(p.x, gap(p, i, j), q.x, gap(q, i, j)); x = z - p.x < q.x - z ? z + .4 * narrow : z - .4 * narrow; if (!(x > p.x && x < q.x)) x = (p.x + q.x) / 2; }
        const o = visit(x, p); return !!o && reach(p, o, depth + 1) && reach(o, q, depth + 1);
      };
      for (let k = 0; k <= N + 1; k++) { const p = spots[spots.length - 1], q = visit((k ? k > N ? N : k < N ? k : N - .3 : .3) / N, p); if (!q || !reach(p, q)) return null; }
      // Close to a fold another short visit can hide. So there are a few more places on both sides of every fold, unless a finger is moving the road.
      if (!rough) {
        const old = spots.splice(0), turn = old.map((q, i) => i > 0 && q.m.some((j, k) => j !== old[i - 1].m[k])); let last = -9; spots.push(old[0]);
        for (let i = 1; i < old.length; i++) {
          const q = old[i]; if (turn[i]) { last = q.x; spots.push(q); continue; } const n = turn.indexOf(true, i), next = n < 0 ? 9 : old[n - 1].x;
          const more = [1, 3, 9, 27].flatMap(k => [last + k * narrow, next - k * narrow]).filter(x => x > old[i - 1].x + .2 * narrow && x < q.x - .2 * narrow).sort((x, y) => x - y);
          for (const x of more) { const p = spots[spots.length - 1], o = visit(x, p); if (!o || !reach(p, o)) return null; } if (!reach(spots[spots.length - 1], q)) return null;
        }
      }
      // Two disks can also meet, or nearly meet, between two places. So look closer wherever two of them are closest to each other. Their gap is a convex curve there, so it lies above the lines through neighbouring places:
      // under: how low it can go between a and b, if it has the slope u beyond a, and the slope v beyond b. If even that is above zero, the two do not meet.
      const found = [], slope = (p, q) => (q[1] - p[1]) / (q[0] - p[0]), under = (a, b, u, v) => a[1] + (isFinite(u) ? u * ((b[1] - a[1] + u * a[0] - v * b[0]) / (u - v) - a[0]) : b[1] - a[1] + v * (a[0] - b[0])); let tight = false;
      for (let i = 0; i < D; i++) for (let j = 0; j < i; j++) {
        const g = spots.map(p => gap(p, i, j));
        for (let k = 1; k < g.length - 1; k++) {
          const s = Math.sign(g[k]), at = k => s * g[k] > 0 ? [spots[k].x, s * g[k]] : null; let o = at(k - 2), p = at(k - 1), q = at(k), w = at(k + 1), z = at(k + 2); if (!p || !q || !w || q[1] > p[1] || q[1] > w[1]) continue;
          for (let n = 0; ; n++) {
            const l = slope(p, q), r = slope(q, w), c = (r - l) / (w[0] - p[0]), e = l + c * (q[0] - p[0]), least = Math.min(under(p, q, o ? slope(o, p) : -Infinity, r), under(w, q, z ? slope(w, z) : Infinity, l)); if (!(c > 0)) break;
            if (least > 0 || n > 13 || w[0] - p[0] < 1e-9) { tight ||= Math.max(least, q[1] - e * e / (4 * c)) < 9 * c * h * h; break; }
            // The next place is the lowest point of the parabola through the three, or a little beside the middle one.
            let x = q[0] - e / (2 * c); if (Math.abs(x - q[0]) < .02 * (w[0] - p[0])) x = q[0] + (w[0] - q[0] > q[0] - p[0] ? .1 : -.1) * (w[0] - p[0]); const v = visit(x, spots[k]), now = v && gap(v, i, j), y = [x, s * now]; if (now === null) break;
            if (y[1] < 0) { found.push(v); break; } if (x < q[0] === y[1] < q[1]) { z = w; w = x < q[0] ? q : y; } else { o = p; p = x < q[0] ? y : q; } if (y[1] < q[1]) q = y;
          }
        }
      }
      // A short visit found that way gets its places.
      for (const o of found.sort((p, q) => p.x - q.x)) { const k = spots.findIndex(p => p.x > o.x), rest = spots.splice(k); if (!reach(spots[k - 1], o) || !reach(o, rest[0])) return null; spots.push(...rest.slice(1)); }
      const events = [];
      for (let i = 0; i < D; i++) for (let j = 0; j < i; j++) { const g = spots.map(p => gap(p, i, j)); for (let k = 1; k < g.length; k++) if (g[k] !== null && g[k - 1] !== null && g[k] * g[k - 1] < 0) events.push({ x: cross(spots[k - 1].x, g[k - 1], spots[k].x, g[k]), i, j, out: g[k] < 0 }); }
      events.sort((p, q) => p.x - q.x); return { spots, events, tight };
    }
    // Once around the fold at the place x, on a circle of radius d: the places, and all disks there. The two disks that meet in the fold come back exchanged.
    function round(a, b, { spots }, { x, out }, d, N = 24) {
      const way = k => { const t = 2 * Math.PI * k / N, s = out ? -1 : 1; return [x + s * d * Math.cos(t), s * d * Math.sin(t)]; }, [X] = way(0), p = spots.reduce((p, q) => Math.abs(q.x - X) < Math.abs(p.x - X) ? q : p); let U = move(a, b, p.W, p.x, 0, X, 0); const list = U && [{ at: way(0), W: U }];
      for (let k = 1; k <= N && U; k++) { U = move(a, b, U, ...way(k - 1), ...way(k)); if (U) list.push({ at: way(k), W: U }); } return U && list;
    }
    return { home, go, course, round, partners, n: S.n, r, D };
  }
  // The groups of disks that the pairs connect, as the number of a group for each disk.
  function groups(D, pairs) { const g = [...Array(D).keys()], top = i => g[i] === i ? i : g[i] = top(g[i]); pairs.forEach(([i, j]) => { g[top(i)] = top(j); }); return g.map((_, i) => top(i)); }
  return { level, groups, apart };
})();
if (typeof module !== 'undefined') module.exports = Folds;
