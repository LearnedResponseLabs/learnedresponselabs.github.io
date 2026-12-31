// The mathematics behind the picture of "Six points at a time": nine points in four-dimensional space, 1 to 5 on one plane and 6 to 9 on another one. The two planes have a single point in common, the joint.
// A test chooses two points to look from and six of the other seven, and asks whether the six seem to lie on one conic. There are 252 tests, equation (1.1) of the paper. All of them are computed in whole numbers.
// SPDX-License-Identifier: Apache-2.0
const Joint = (() => {
  'use strict';
  // A point is [x, y, w] in whole numbers and stands at (x / w, y / w) eighths of a unit from the joint, on its own sheet. In homogeneous coordinates of the four-dimensional space, points 1 to 5 are
  // (x, y, w, 0, 0), points 6 to 9 are (0, 0, w, x, y), and the joint is (0, 0, 1, 0, 0).
  const GRID = 8, whole = p => [BigInt(Math.round(p[0] * GRID)), BigInt(Math.round(p[1] * GRID)), 1n], place = p => [0, 1].map(e => { const s = p[2] < 0n ? -1n : 1n; return Number(s * p[e] * 1048576n / (s * p[2])) / 1048576 / GRID; });
  const two = (a, b) => a[0] * b[1] - a[1] * b[0], three = (a, b, c) => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
  const blue = i => i < 5, pick = (n, k, from = 0) => k ? [...Array(Math.max(0, n - from))].flatMap((_, i) => pick(n, k - 1, from + i + 1).map(r => [from + i, ...r])) : [[]], key = S => S.reduce((s, i) => s | 1 << i, 0), FIVES = pick(9, 5);
  // The tests in the order of the squares: seen from two gold points, from one of each kind, from two blue points; and for each pair the seven points that can be left out.
  const PAIRS = pick(9, 2).sort((a, b) => a.filter(blue).length - b.filter(blue).length || a[0] - b[0] || a[1] - b[1]), TESTS = PAIRS.flatMap(from => [...Array(9).keys()].filter(i => !from.includes(i)).map((out, row, rest) => ({ from, out, row, six: rest.filter(i => i !== out) })));
  // The two products of the equation, as places in the list of six.
  const LEFT = [[0, 1, 2], [0, 3, 4], [1, 3, 5], [2, 4, 5]], RIGHT = [[0, 1, 3], [0, 2, 4], [1, 2, 5], [3, 4, 5]];
  TESTS.forEach(t => { [t.left, t.right] = [LEFT, RIGHT].map(L => L.map(m => key([...t.from, ...m.map(i => t.six[i])]))); });
  // All determinants of five of the nine points. The two planes meet in one point only, so a determinant needs three points of one plane and two of the other one, and it is a product.
  function minors(P) { const M = new Map(); for (const S of FIVES) { const A = S.filter(blue).map(i => P[i]), B = S.filter(i => !blue(i)).map(i => P[i]); M.set(key(S), A.length === 3 ? three(...A) * two(...B) : A.length === 2 ? two(...A) * three(...B) : 0n); } return M; }
  // Which tests fail. Each point occurs twice in both products, so the signs that come from putting points in order cancel.
  function run(P) { const M = minors(P), by = L => L.reduce((s, k) => s * M.get(k), 1n); return TESTS.map(t => by(t.left) !== by(t.right)); }
  // The conic through four points and the joint, as [a, b, c, d, e] with a xx + b xy + c yy + d xw + e yw = 0, and its values.
  function through(F) { const R = F.map(([x, y, w]) => [x * x, x * y, y * y, x * w, y * w]), det = (R, C) => R.length === 1 ? R[0][C[0]] : C.reduce((s, c, i) => s + (i % 2 ? -1n : 1n) * R[0][c] * det(R.slice(1), C.filter(k => k !== c)), 0n); return [0, 1, 2, 3, 4].map(k => (k % 2 ? -1n : 1n) * det(R, [0, 1, 2, 3, 4].filter(c => c !== k))); }
  const value = ([a, b, c, d, e], [x, y, w]) => a * x * x + b * x * y + c * y * y + d * x * w + e * y * w, far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  // A point of this conic close to q, exactly: a line through q and a known point B of the conic meets it a second time, and that place has whole coordinates again. Null if there is none within `reach`.
  function onto(F, q, reach) {
    const K = through(F), Q = whole(q); let best = null, near = reach;
    for (const B of [[0n, 0n, 1n], ...F]) { const f = value(K, Q), both = value(K, B.map((v, i) => v + Q[i])) - f, X = B.map((v, i) => both * Q[i] - f * v); if (X[2] === 0n) continue; const s = X[2] < 0n ? -1n : 1n, Y = X.map(v => s * v), d = far(place(Y), q); if (d < near) { near = d; best = Y; } }
    return best;
  }
  // Where a point may stand: in its disc, whose center is 87 units beside the joint, with some room to the joint and to the other points of its sheet.
  const SHEET = [[-87, 0], [87, 0]], side = i => blue(i) ? 0 : 1, mates = (P, i) => [...P.keys()].filter(k => k !== i && blue(k) === blue(i)), rooms = (P, i) => [[[0, 0], 18], ...mates(P, i).map(k => [place(P[k]), 21])];
  const fine = (P, i, p, slip = .01) => far(p, SHEET[side(i)]) <= 76 + slip && rooms(P, i).every(([o, d]) => far(p, o) >= d - slip);
  // The closest such place to q: q itself, or a place on one of the circles, or where two of them cross.
  function free(P, i, q) {
    const C = [[SHEET[side(i)], 76], ...rooms(P, i)], cross = ([a, r], [b, s]) => { const d = far(a, b), x = (d * d + r * r - s * s) / (2 * d), h = r * r - x * x; if (!d || h < 0) return []; const u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], k = Math.sqrt(h); return [k, -k].map(k => [a[0] + x * u[0] - k * u[1], a[1] + x * u[1] + k * u[0]]); };
    const all = [q, ...C.map(([o, r]) => { const d = far(o, q); return d ? [o[0] + (q[0] - o[0]) * r / d, o[1] + (q[1] - o[1]) * r / d] : [o[0] + r, o[1]]; }), ...C.flatMap((a, k) => C.slice(k + 1).flatMap(b => cross(a, b)))];
    return all.filter(p => fine(P, i, p)).sort((a, b) => far(a, q) - far(b, q))[0];
  }
  // Puts point i on the grid close to p, so that no three points of its sheet stand in one line. The joint counts as one of them. There is always such a place: the others and the joint span at most ten lines,
  // each of them contains at most 11 of the 121 places, and 110 is less than 121. So no two points are ever in the same place, and none or twelve of the tests fail.
  const NEAR = [...Array(121).keys()].map(k => [Math.floor(k / 11) - 5, k % 11 - 5]).sort((a, b) => Math.hypot(...a) - Math.hypot(...b)), odd = (P, i) => { const S = mates(P, i).map(k => P[k]); return S.every((a, k) => two(P[i], a) !== 0n && S.slice(k + 1).every(b => three(P[i], a, b) !== 0n)); };
  const swap = (P, i, p) => P.map((v, k) => k === i ? p : v), grid = (P, i, p) => { const g = whole(p); return NEAR.map(([x, y]) => swap(P, i, [g[0] + BigInt(x), g[1] + BigInt(y), 1n])).find(Q => odd(Q, i)) || P; };
  // The points after point i has gone as close to q as it may. A blue point that comes within `reach` of the conic through the other four and the joint goes exactly onto this conic. The numbers of such a
  // point are long, so it goes back to the grid when another blue point moves.
  function seat(P, i, q, reach = 6) {
    const to = free(P, i, q); if (!to) return P; let Q = P; if (blue(i)) for (const k of mates(P, i)) if (Q[k][2] !== 1n) Q = grid(Q, k, place(Q[k]));
    Q = grid(Q, i, to); const X = blue(i) && onto(mates(Q, i).map(k => Q[k]), to, reach); return X && fine(Q, i, place(X), 6) ? swap(Q, i, X) : Q;
  }
  // A short way to make the blue curve run through the joint by moving one point: the point, and its new place. It looks around each point in wider and wider circles.
  function fit(P) {
    let best = null; for (let r = 0; r <= 170 && !best; r += 10) for (const i of [0, 1, 2, 3, 4]) { const p = place(P[i]), F = mates(P, i).map(k => P[k]); for (let a = 0; a < (r ? 12 : 1); a++) { const X = onto(F, [p[0] + r * Math.cos(a * Math.PI / 6), p[1] + r * Math.sin(a * Math.PI / 6)], 9), to = X && place(X); if (to && fine(P, i, to, 0) && (!best || far(p, to) < best.way)) best = { i, to, way: far(p, to) }; } }
    return best;
  }
  // For drawing only. The conic through five places: [a, b, c, d, e, f] with a xx + b xy + c yy + d x + e y + f = 0, of length one.
  function conic(P) {
    const u = 60, R = P.map(([x, y]) => { x /= u; y /= u; return [x * x, x * y, y * y, x, y, 1]; }), det = M => { M = M.map(r => [...r]); let d = 1; for (let i = 0; i < 5; i++) { let p = i; for (let r = i + 1; r < 5; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r; if (!M[p][i]) return 0; if (p !== i) { [M[i], M[p]] = [M[p], M[i]]; d = -d; } d *= M[i][i]; for (let r = i + 1; r < 5; r++) { const f = M[r][i] / M[i][i]; for (let c = i; c < 5; c++) M[r][c] -= f * M[i][c]; } } return d; };
    const k = [0, 1, 2, 3, 4, 5].map(c => (c % 2 ? -1 : 1) * det(R.map(r => r.filter((_, i) => i !== c)))), l = Math.hypot(...k) || 1; return k.map((v, i) => v / l / u ** [2, 2, 2, 1, 1, 0][i]);
  }
  // For drawing only. Seen from the point F of a sheet, the sheet is a line, and points S stand on it in the order of their directions. The joint is at 0, and all others are between 0 and 1.
  function edge(F, S) { const a = S.map(p => { const t = Math.atan2(p[1] - F[1], p[0] - F[0]) - Math.atan2(-F[1], -F[0]); return ((t % Math.PI) + Math.PI) % Math.PI; }), top = Math.max(...a), low = Math.min(...a); return a.map(v => Math.PI - top > low ? v / top : (Math.PI - v) / (Math.PI - low)); }
  return { GRID, SHEET, TESTS, PAIRS, whole, place, blue, side, far, run, minors, onto, free, fine, grid, seat, fit, conic, edge };
})();
if (typeof module !== 'undefined') module.exports = Joint;
