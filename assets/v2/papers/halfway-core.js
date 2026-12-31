// The numbers behind the picture "halfway". T is the inside of a solid in four dimensions with the corners 2 to 7, and the floor of the picture is its slice through the corners 2, 4 and 6.
// A place on the floor is [a, b, c]: the shares of the corners 2, 4 and 6, in whole units of 1/3000. Uses no other script. SPDX-License-Identifier: Apache-2.0
const Halfway = (() => {
  'use strict';
  const N = 3000, LOW = 60, NEAR = 150, THIRD = N / 3;
  // The piece S reaches exactly the places that can be mixed from the corners 3 to 7. The corners 2, 4, 6 and the corners 3, 5, 7 have the same center. So a share a of corner 2 can be
  // replaced by a of 3, a of 5 and a of 7, if one takes a away from 4 and from 6. This is the only way within the slice, and it needs b - a >= 0 and c - a >= 0.
  const left = ([a, b, c]) => [b - a, c - a];
  // 1: S reaches this place and all places around it. 0: S stops here. -1: S does not come near.
  const state = w => Math.sign(Math.min(...left(w)));
  // The place of the floor closest to real shares x with sum 1. In a triangle with equal sides this is the closest point also on paper. No share gets below LOW, because T has no edge of its own.
  function closest(x) {
    const low = LOW / N, y = x.slice(); let free = [0, 1, 2];
    for (;;) { const s = (1 - low * (3 - free.length) - free.reduce((t, i) => t + x[i], 0)) / free.length, bad = free.filter(i => x[i] + s < low); for (const i of free) y[i] = x[i] + s; if (!bad.length) return y; for (const i of bad) y[i] = low; free = free.filter(i => !bad.includes(i)); }
  }
  // The same in whole units. Two equal shares stay equal, so that a dot that moves along a line where S stops never leaves it by a rounding.
  function whole(x) {
    const y = closest(x), w = y.map(v => Math.max(LOW, Math.round(v * N))), same = [[0, 1, 2], [0, 2, 1], [1, 2, 0]].find(([i, j]) => Math.abs(y[i] - y[j]) < 1e-9);
    if (same) { const [i, j, k] = same; w[j] = w[i]; w[k] = N - 2 * w[i]; if (w[k] < LOW) { w[k] = LOW; w[i] = w[j] = (N - LOW) / 2; } return w; }
    const k = w.indexOf(Math.max(...w)); w[k] += N - w[0] - w[1] - w[2]; return w;
  }
  // A place that comes to rest close to a line where S stops is put exactly on it: b = a up to c, or c = a up to b. Both lines begin at the center.
  function snap([a, b, c]) {
    if (Math.max(a, b, c) - Math.min(a, b, c) <= NEAR) return [THIRD, THIRD, THIRD];
    if (Math.abs(a - b) <= NEAR && c > Math.max(a, b)) { const m = Math.floor((a + b) / 2); return [m, m, N - 2 * m]; }
    if (Math.abs(a - c) <= NEAR && b > Math.max(a, c)) { const m = Math.floor((a + c) / 2); return [m, N - 2 * m, m]; }
    return [a, b, c];
  }
  // A place on a line where S stops, close to w but not at the center, where both lines begin. From a place on one of the lines: the mirror image on the other.
  function line([a, b, c]) {
    if (a === b && b === c) return [500, 2000, 500];
    if (state([a, b, c]) === 0) return [a, c, b];
    const on = (p, q) => Math.min(800, Math.max(LOW, Math.floor((p + q) / 2))), m = on(a, b), n = on(a, c), A = [m, m, N - 2 * m], B = [n, N - 2 * n, n], far = v => (v[0] - a) ** 2 + (v[1] - b) ** 2 + (v[2] - c) ** 2;
    return far(A) < far(B) ? A : B;
  }
  // The shares in whole percent. They add up to 100, equal shares look equal, and corner 2 looks smaller or larger than the smaller one of the others exactly when it is. null: one third each.
  function shares(w) {
    const s = state(w), [a, b, c] = w; if (a === b && b === c) return null;
    // Two equal shares are rounded alike, and the third one gets the rest. 34: a little more than a third must not look like less.
    const third = a === b ? 2 : a === c ? 1 : b === c ? 0 : -1; if (third >= 0) { const e = w[(third + 1) % 3], q = Math.max(e > THIRD ? 34 : 0, Math.round(e / 30)), r = [q, q, q]; r[third] = 100 - 2 * q; return r; }
    const p = w.map(x => Math.floor(x / 30)), order = [0, 1, 2].sort((i, j) => w[j] % 30 - w[i] % 30 || i - j); for (let i = 0; p[0] + p[1] + p[2] < 100; i++) p[order[i]]++;
    const big = p[1] >= p[2] ? 1 : 2; while (s > 0 ? p[0] >= Math.min(p[1], p[2]) : p[0] <= Math.min(p[1], p[2])) { p[0] -= s; p[big] += s; }
    return p;
  }
  return { N, LOW, NEAR, THIRD, left, state, closest, whole, snap, line, shares };
})();
if (typeof module !== 'undefined') module.exports = Halfway;
