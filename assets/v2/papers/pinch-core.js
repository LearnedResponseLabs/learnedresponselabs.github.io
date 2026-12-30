// The mathematics behind the picture of "Which disks carry a physical pole?": the scattering equations for eight points, solved while the reader moves towards a cut, the part of the amplitude that belongs
// to each solution, and a way to draw a solution with real marks as a disk that keeps all angles and gets a neck when one group of marks runs together. SPDX-License-Identifier: Apache-2.0
const Pinch = (() => {
  'use strict';
  const N = 8, cross = (a, b) => a[0] * b[1] - a[1] * b[0], range = n => [...Array(n).keys()], T = A => A[0].map((_, j) => A.map(r => r[j])), mul = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
  // Solves A X = B by elimination with pivots, and gives the determinant of A.
  function solve(A, B) {
    const n = A.length, M = A.map((r, i) => [...r, ...B[i]]); let d = 1;
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      if (p !== c) { [M[c], M[p]] = [M[p], M[c]]; d = -d; }
      d *= M[c][c]; for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; if (f) for (let k = c; k < M[c].length; k++) M[r][k] -= f * M[c][k]; }
    }
    return { d, X: M.map((r, i) => r.slice(n).map(v => v / r[i])) };
  }
  const det = A => solve(A, A.map(() => [])).d, four = range(8).flatMap(a => range(8).flatMap(b => range(8).flatMap(c => range(8).map(d => [a, b, c, d])))).filter(([a, b, c, d]) => a < b && b < c && c < d);
  // One point of the walk. z: eight rows (lambda | mu), lift: eight rows of two numbers. s: the coefficients of the equations, sum over j of s_ij / (x_i - x_j) = 0.
  // The marks are x_0 = -1, x_1 = 0 and x_7 = infinity, and five are free.
  function point(z, lift) {
    const lam = z.map(r => r.slice(0, 2)), mu = z.map(r => r.slice(2)), a = lam.map((l, i) => cross(l, lam[(i + 1) % N])), Q = range(N).map(() => Array(N).fill(0));
    range(N).forEach(i => { const p = (i + 7) % N, n = (i + 1) % N; Q[i][p] += 1 / a[p]; Q[i][n] += 1 / a[i]; Q[i][i] += cross(lam[n], lam[p]) / (a[p] * a[i]); });
    const B = mul(Q, mu), LL = lam.map(p => lam.map(q => cross(p, q))), BB = B.map(p => B.map(q => cross(p, q)));
    return { s: LL.map((r, i) => r.map((v, j) => v * BB[i][j])), lam, B, LL, BB, Q, a, lift, weight: null };
  }
  // Two spaces that are orthogonal to each other, for the two determinants in a part of the amplitude. The equations do not need them, so the walk goes without.
  function weight({ lam, Q, a, lift }) {
    const inv = solve([[lam[0][0], lam[7][0]], [lam[0][1], lam[7][1]]], [[1, 0], [0, 1]]).X, V = mul(Q, lift).map((r, i) => [...(i === 0 ? inv[0] : i === 7 ? inv[1] : [0, 0]), ...r]); let best = four[0], top = 0;
    for (const c of four) { const d = Math.abs(det(c.map(i => V[i]))); if (d > top) { top = d; best = c; } }
    const rest = range(N).filter(i => !best.includes(i)), W = range(N).map(() => Array(4).fill(0)), { d, X } = solve(T(best.map(i => V[i])), T(rest.map(i => V[i])));
    best.forEach((i, r) => { W[i] = X[r].map(v => -v); }); rest.forEach((i, r) => { W[i][r] = 1; });
    return { V, W, unit: -a.reduce((p, v) => p * v, 1) * d * d };
  }
  // The five equations for the free marks, and beside each the row of its derivatives, all in one list A of 5 times 6 numbers.
  const A = new Float64Array(30);
  function equations(P, x) {
    A.fill(0);
    for (let i = 2; i < 7; i++) { const r = 6 * (i - 2), s = P.s[i]; for (let j = 0; j < 7; j++) if (j !== i) { const d = 1 / (x[i] - x[j]), e = s[j] * d; A[r + 5] -= e; A[r + i - 2] -= e * d; if (j > 1) A[r + j - 2] = e * d; } }
    return A;
  }
  // How far two sets of marks differ: the largest change of a distance between two marks, as a part of that distance. Near a cut this sees a small group of marks as well as a large one.
  function off(a, b) { let m = 0; for (let i = 1; i < 7; i++) for (let j = 0; j < i; j++) { const d = b[i] - b[j], e = Math.abs((a[i] - a[j] - d) / d); if (!(e <= m)) m = e; } return m; }
  // Newton's method from the marks x. Gives null when it does not settle, or not near x.
  function settle(P, x, far = .3) {
    let y = [...x], last = 1;
    for (let k = 0; k < 20 && last > 1e-12; k++) {
      equations(P, y);
      for (let c = 0; c < 5; c++) {
        let p = c; for (let r = c + 1; r < 5; r++) if (Math.abs(A[6 * r + c]) > Math.abs(A[6 * p + c])) p = r;
        if (p !== c) for (let m = c; m < 6; m++) { const t = A[6 * c + m]; A[6 * c + m] = A[6 * p + m]; A[6 * p + m] = t; }
        for (let r = c + 1; r < 5; r++) { const f = A[6 * r + c] / A[6 * c + c]; for (let m = c; m < 6; m++) A[6 * r + m] -= f * A[6 * c + m]; }
      }
      const z = [...y]; for (let c = 4; c >= 0; c--) { let h = A[6 * c + 5]; for (let m = c + 1; m < 5; m++) h -= A[6 * c + m] * A[6 * m + 5]; A[6 * c + 5] = h /= A[6 * c + c]; z[c + 2] += h; }
      last = off(z, y); y = z; if (!(last < far)) return null;
    }
    return last < 1e-6 && off(y, x) <= far ? y : null;
  }
  // The part of the amplitude that belongs to one solution: formula (3) of the paper at a simple root.
  function part(P, x) {
    const half = (C, p, q, U) => {
      const m = p.map(a => p.map(b => a[0] * b[0] / (p[7][0] * p[7][0]))), R = range(4).map(() => Array(4).fill(0));
      for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) if (i !== j) { const e = C[i][j] / (x[j] - x[i]); m[i][j] += e; m[i][i] -= e * q[j][0] / q[i][0]; }
      for (let i = 0; i < 8; i++) for (let c = 0; c < 4; c++) { let v = 0; for (let j = 0; j < 8; j++) v += m[i][j] * U[j][c]; for (let r = 0; r < 4; r++) R[r][c] += U[i][r] * v; }
      return det(R);
    };
    let gaps = 1; for (let i = 0; i < 6; i++) gaps *= x[i + 1] - x[i];
    const { V, W, unit } = P.weight ??= weight(P), J = equations(P, x); return unit * half(P.LL, P.lam, P.B, V) * half(P.BB, P.B, P.lam, W) / (det(range(5).map(i => [...J.subarray(6 * i, 6 * i + 5)])) * gaps);
  }
  // The balance point of the marks with weights w, in the upper half plane: seen from there the marks pull equally in all directions. It is the lowest point of a convex function of the hyperbolic plane,
  // so Newton's method finds it. from: a point to start at.
  function balance(x, w, from) {
    let [u, v] = from;
    for (let k = 0; k < 60; k++) {
      let g = 0, h = 0, xx = 0, xy = 0, yy = 0;
      for (let i = 0; i < x.length; i++) { let c = 1, s = 0; if (x[i] !== Infinity) { const a = x[i] - u, m = a * a + v * v; c = (a * a - v * v) / m; s = -2 * a * v / m; } g += w[i] * c; h += w[i] * s; xx += w[i] * s * s; yy += w[i] * c * c; xy -= w[i] * c * s; }          // (c, s): the mark on the circle around the point
      const d = xx * yy - xy * xy || 1e-300, a = (yy * g - xy * h) / d, b = (xx * h - xy * g) / d, r = Math.hypot(a, b), t = r > 1e-300 ? Math.tanh(Math.min(r, 1.2) / 2) / r : 0, p = a * t, q = b * t, m = (1 - p) ** 2 + q * q;
      u -= 2 * v * q / m; v *= (1 - p * p - q * q) / m; if (r < 1e-12) break;          // to the point that lies at p + iq as seen from here
    }
    return [u, v];
  }
  // A disk for real marks x, of which those in S (true or false for each mark) form one group. The drawing is r1 M1 + r2 M2, where M1 and M2 are the maps to the unit circle that take the balance point of
  // the other group, or of S, to its middle. If the two points agree, this is a round disk. The farther they are apart, the thinner the neck between two round disks with radius r1 and r2.
  // Gives s, which is 0 for a round disk and tends to 1, and for each mark its angle on the two circles.
  function disk(x, S, seed = []) {
    const k = S.filter(Boolean).length, med = [...x].filter((v, i) => v !== Infinity).sort((a, b) => a - b), q1 = balance(x, S.map(b => b ? 1 / k : 1), seed[0] || [med[3], (med[5] - med[1]) / 2 || 1]), q2 = balance(x, S.map(b => b ? 1 : 1 / (N - k)), seed[1] || q1);
    const see = (p, q) => { const a = q[0] - p[0], b = q[1] - p[1], c = q[1] + p[1], m = a * a + c * c; return [(a * a + b * c) / m, (a * b - a * c) / m]; }, turn = (p, q, back) => { const [a, b] = see(p, q); return Math.atan2(b, a) + back; };          // where q lies in the disk around p
    const rho = Math.hypot(...see(q1, q2)), t1 = turn(q1, q2, 0), t2 = turn(q2, q1, Math.PI), on = ([u, v], t, th) => { if (t === Infinity) return -th; const a = t - u; return Math.atan2(-2 * a * v, a * a - v * v) - th; };
    return { s: rho / (1 + Math.sqrt(1 - Math.min(1, rho * rho))), a: x.map(t => on(q1, t, t1)), b: x.map(t => on(q2, t, t2)), seed: [q1, q2] };
  }
  // The edge of the disk with neck s, as points (x, y) for one round.
  function edge(s, r1, r2, n = 18) {
    const k = (1 + s) / Math.max(1e-9, 1 - s), t = range(n - 1).map(i => Math.tan(Math.PI * (i + 1) / n / 2)), h = [...new Set([...t, ...t.map(v => v * k), ...t.map(v => v / k)])].sort((a, b) => a - b), at = v => { const a = 2 * Math.atan(v / k), b = 2 * Math.atan(v * k); return [r1 * Math.cos(a) + r2 * Math.cos(b), r1 * Math.sin(a) + r2 * Math.sin(b)]; }, up = h.map(at);
    return [[r1 + r2, 0], ...up, [-r1 - r2, 0], ...up.reverse().map(([a, b]) => [a, -b])];
  }
  // One walk towards a cut. data: the eight rows at the cut, the way towards it, the lifts, the distance at the start, and the 66 solutions there. The four rows of the cut are made dependent to all
  // digits first. The walk has STEPS equal steps on a logarithmic scale and ends a million times closer to the cut. Each step starts from the marks that the steps before it suggest.
  const STEPS = 60, FAR = 1e-6, SHARP = 5e-4;
  function walk(data) {
    const [i, j] = data.at, rows = [i, i + 1, j, (j + 1) % N], cut = data.cut.map(r => [...r]), at = v => { cut[i][3] = v; return det(rows.map(r => cut[r])); }, was = cut[i][3]; for (let k = 0, v = was; k < 3; k++) { const d = at(v), e = at(v + 1); v = v - d / (e - d); cut[i][3] = v; }
    let S = range(N).map(m => m > i && m <= j); if (S.filter(Boolean).length > 4) S = S.map(b => !b);
    const spot = v => point(cut.map((r, a) => r.map((c, b) => c + data.far * FAR ** v * data.way[a][b])), data.lift), k = S.filter(Boolean).length, r2 = (k + 1) / 10, self = { S, size: k, first: range(N).find(m => S[m] && !S[(m + 7) % N]), r1: 1 - r2, r2, paths: [], spot: null, done: false, lost: 0, show: data.show, reach: 0 };
    self.spot = spot; let n = 0, seen = new Map(), base = null, last = null;
    const here = v => { if (!seen.has(v)) seen.set(v, spot(v)); return seen.get(v); };
    // Where the marks of one solution are likely to be at place t: on the parabola through three places where they are known.
    const ahead = ([p, q, r], t) => { if (!q) return p.x; const l = r ? [(t - q.v) * (t - r.v) / ((p.v - q.v) * (p.v - r.v)), (t - p.v) * (t - r.v) / ((q.v - p.v) * (q.v - r.v)), (t - p.v) * (t - q.v) / ((r.v - p.v) * (r.v - q.v))] : [(t - q.v) / (p.v - q.v), (t - p.v) / (q.v - p.v)]; return p.x.map((c, i) => i > 1 && i < 7 ? l[0] * c + l[1] * q.x[i] + (r ? l[2] * r.x[i] : 0) : c); };
    // Follows one solution to place v and keeps every place on the way. If the forecast was not sharp enough, or a mark ran off, half of the step is tried, because another solution may be close. A solution
    // is lost when even a very small step does not help.
    function follow(L, v) {
      for (let h = L.length > 1 ? Math.min(v, 2 * L.at(-1).v - L.at(-2).v) - L.at(-1).v : v / 32; L.at(-1).v < v;) {
        const was = L.at(-1).v, to = Math.abs(was + h - v) < 1e-12 ? v : was + h, guess = ahead(L.slice(-3).reverse(), to), z = settle(here(to), guess);
        if (z && off(z, guess) < SHARP) { L.push({ x: z, v: to }); h = Math.min(2 * h, v - to); } else if ((h /= 2) < 1e-9) return false;
      }
      return true;
    }
    // Goes on until `until()` says stop, so that a page can share its time. Gives true at the end of the walk. If a solution is lost, the walk ends there and `reach` stays at the last place where all are known.
    self.go = until => {
      while (!self.done) {
        seen.clear(); if (!n) self.paths = data.x.map(r => { const x = [-1, 0, ...r, Infinity]; return [{ x: settle(here(0), x) || x, v: 0 }]; }); else self.lost = self.paths.filter(L => !follow(L, n / STEPS)).length;
        if (!self.lost) self.reach = n / STEPS; self.done = !!self.lost || n === STEPS; n++; if (until && until()) break;
      }
      return self.done;
    };
    // All disks at place v of the walk, solved there: the marks x, the drawing (s, a, b), and how many powers of ten the part of each has grown by. The forecast from the nearest known places is the start.
    // Should Newton's method ever fail from there, the answer is null, and the page must not tell a number.
    self.all = v => {
      if (last && last.v === v) return last.disks; const P = spot(v), marks = self.paths.map(L => { let e = L.findIndex(p => p.v >= v); if (e < 0) e = L.length - 1; const f = Math.max(0, Math.min(e - 1, L.length - 3)), guess = ahead(L.slice(f, f + 3), v); return settle(P, guess); }); if (marks.some(x => !x)) return null;
      base ??= self.paths.map(L => part(spot(0), L[0].x)); const disks = marks.map((x, m) => { const q = disk(x, S), t = part(P, x); return { x, s: q.s, a: q.a, b: q.b, part: t, grown: Math.log10(Math.abs(t / base[m])) }; }); last = { v, disks }; return disks;
    };
    return self;
  }
  // Where the numbers of the marks stand on a disk of radius R, seen from its middle: outside of the outline, at least `room` apart, and in the same order as the marks. Beside the neck, where the outlines of
  // both pieces face each other, they stand along the line from the neck, so that numbers from different pieces do not change places.
  function numbers(q, r1, r2, R, away = 12, room = 12) {
    const n = q.a.length, at = q.a.map((a, i) => [R * (r1 * Math.cos(a) + r2 * Math.cos(q.b[i])), R * (r1 * Math.sin(a) + r2 * Math.sin(q.b[i]))]), seen = at.map(([x, y]) => [x - R * (r1 - r2), y]), turn = seen.map(([x, y]) => Math.atan2(y, x)), order = range(n).sort((i, j) => turn[i] - turn[j]), unit = v => { const h = Math.hypot(...v) || 1; return v.map(e => e / h); };
    const out = at.map((p, i) => { const f = r1 * (1 + q.s * q.s - 2 * q.s * Math.cos(q.a[i])), g = r2 * (1 + q.s * q.s + 2 * q.s * Math.cos(q.b[i])), u = unit([f * Math.cos(q.a[i]) + g * Math.cos(q.b[i]), f * Math.sin(q.a[i]) + g * Math.sin(q.b[i])]), w = unit(seen[i]), c = Math.max(0, u[0] * w[0] + u[1] * w[1]); return unit(u.map((e, k) => c * e + (1 - c) * w[k])); }), pos = at.map((p, i) => p.map((e, k) => e + away * out[i][k]));
    for (let r = 0, most = 1; r < 80 && most > .02; r++) {
      most = 0; for (const s of [1, 2, 3]) for (let k = 0; k < n; k++) {
        const i = order[k], j = order[(k + s) % n]; if ((turn[j] - turn[i] + 2 * Math.PI) % (2 * Math.PI) > 2) continue;          // j comes after i, and not from far away
        const w = unit([out[i][0] + out[j][0], out[i][1] + out[j][1]]), d = [pos[j][0] - pos[i][0], pos[j][1] - pos[i][1]], e = d[0] * w[0] + d[1] * w[1], g = d[1] * w[0] - d[0] * w[1], m = (Math.sqrt(Math.max(0, room * room - e * e)) - g) / 2;
        if (m > 0) { most = Math.max(most, m); pos[j][0] -= m * w[1]; pos[j][1] += m * w[0]; pos[i][0] += m * w[1]; pos[i][1] -= m * w[0]; }
      }
    }
    return pos;
  }
  // Half of the width of the neck, for a disk of radius 1.
  const neck = s => (1 - s * s) / (1 + s * s);
  return { N, STEPS, solve, det, point, equations, off, settle, part, balance, disk, edge, numbers, walk, neck };
})();
if (typeof module !== 'undefined') module.exports = Pinch;
