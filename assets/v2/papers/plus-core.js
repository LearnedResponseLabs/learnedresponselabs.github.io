// The mathematics of the picture for "Can the amplitude be written with positive terms only?": a pentagon and its double, and the 176 positive terms for eight particles and k = 2, with exact signs. SPDX-License-Identifier: Apache-2.0
const Plus = (() => {
  'use strict';
  const T = typeof module !== 'undefined' ? require('./terms-core.js') : Terms, P = typeof module !== 'undefined' ? require('./plus-terms.js') : PlusTerms, { range, sgn, det4 } = T;
  // ---- Polygons. Sides with fixed directions, given by the angles of their normals and their distances from the origin. Corner j lies between side j and side j + 1.
  const rad = Math.PI / 180, unit = a => [Math.cos(a * rad), Math.sin(a * rad)], cross = (a, b) => a[0] * b[1] - a[1] * b[0], add = (a, b, s = 1) => [a[0] + s * b[0], a[1] + s * b[1]];
  const meet = (a, h, b, g) => { const u = unit(a), v = unit(b), d = cross(u, v); return [(h * v[1] - g * u[1]) / d, (u[0] * g - v[0] * h) / d]; };
  const corners = (A, h) => A.map((a, j) => meet(a, h[j], A[(j + 1) % A.length], h[(j + 1) % A.length])), area = p => p.reduce((s, a, j) => s + cross(a, p[(j + 1) % p.length]), 0) / 2;
  // The part of a convex polygon inside another one. Both run counterclockwise.
  const common = (p, q) => q.reduce((r, a, j) => { const b = q[(j + 1) % q.length], e = add(b, a, -1), f = x => cross(e, add(x, a, -1)); return r.flatMap((x, i) => { const y = r[(i + 1) % r.length], u = f(x), v = f(y); return [...(u >= 0 ? [x] : []), ...(u * v < 0 ? [add(x, add(y, x, -1), u / (u - v))] : [])]; }); }, p);
  // Two copies of a polygon touch in its double. The rest on one side of them: the outer path runs along each piece twice, the inner path along all pieces once and then all again.
  // To sort the inner path into the outer one, pieces change places in pairs, and each change is one parallelogram. start is where both paths begin.
  function rest(start, pieces) {
    const way = [...pieces.keys(), ...pieces.keys()], out = [];
    for (let go = true; go;) { go = false; for (let i = 0; i + 1 < way.length; i++) if (way[i] > way[i + 1]) { const p = way.slice(0, i).reduce((s, j) => add(s, pieces[j]), start), a = pieces[way[i]], b = pieces[way[i + 1]]; out.push([p, add(p, b), add(add(p, b), a), add(p, a)]); [way[i], way[i + 1]] = [way[i + 1], way[i]]; go = true; } }
    return out;
  }
  // ---- The 176 terms. Labels run from 0 to 7. small[key] are the 4 x 4 determinants of z.
  const key = s => [...s].map(x => x - 1), names = P.factors.split(' ').map(s => s[0] === '(' ? [3, ...s.slice(1, -1).split(/[*-]/).map(key)] : s.includes('^') ? [2, ...s.split('^').map(key)] : [1, key(s)]), brackets = P.brackets.split(' ').map(key);
  const terms = P.terms.split(' ').map(s => ({ f: range(4).map(i => +s.slice(2 * i, 2 * i + 2)), up: [...s.slice(8)].filter(c => c < 'a').map(c => c.charCodeAt(0) - 65), down: [...s.slice(8)].filter(c => c >= 'a').map(c => c.charCodeAt(0) - 97) }));
  const without = (I, ...out) => I.filter((_, i) => !out.includes(i));
  // z: the eight columns with 4 + 2 entries. Gives the values of all terms, and how many of them are negative and how many are zero.
  function positive(z) {
    const store = {}, small = I => store[I.join('')] ??= det4(...I.map(i => z[i])), five = (I, r) => I.reduce((s, j, i) => s + (i % 2 ? -1n : 1n) * z[j][4 + r] * small(without(I, i)), 0n), big = {};
    const six = I => big[I.join('')] ??= range(6).reduce((s, a) => range(a).reduce((t, b) => t + ((a + b) % 2 ? 1n : -1n) * (z[I[b]][4] * z[I[a]][5] - z[I[b]][5] * z[I[a]][4]) * small(without(I, a, b)), s), 0n);
    const f = names.map(([k, A, B, C, D]) => k === 1 ? six(A) : k === 2 ? five(A, 0) * five(B, 1) - five(B, 0) * five(A, 1) : small(A) * six(B) - small(C) * six(D)), b = brackets.map(small), F = f.map(Number), B = b.map(Number), sf = f.map(sgn), sb = b.map(sgn);
    const signs = terms.map(t => t.f.reduce((s, i) => s * sf[i], 1) * [...t.up, ...t.down].reduce((s, i) => s * sb[i], 1));
    return { signs, values: terms.map(t => t.f.reduce((s, i) => s * F[i], 1) * t.up.reduce((s, i) => s * B[i], 1) / t.down.reduce((s, i) => s * B[i], 1)) };
  }
  // ---- A mosaic: a rectangle cut into pieces with given shares. The pieces keep their neighbors when the shares change, since each cut depends only on how many pieces there are.
  function mosaic(w, x, y, W, H, N = W, M = H) {
    if (w.length === 1) return [[x, y, W, H]]; const m = w.length >> 1, a = w.slice(0, m), b = w.slice(m), s = v => v.reduce((p, q) => p + q, 0), u = s(a) / (s(a) + s(b)), v = m / w.length;
    return N > M ? [...mosaic(a, x, y, W * u, H, N * v, M), ...mosaic(b, x + W * u, y, W * (1 - u), H, N * (1 - v), M)] : [...mosaic(a, x, y, W, H * u, N, M * v), ...mosaic(b, x, y + H * u, W, H * (1 - u), N, M * (1 - v))];
  }
  return { unit, cross, add, corners, area, common, rest, positive, mosaic, terms, names: P.factors.split(' '), brackets: P.brackets.split(' ') };
})();
if (typeof module !== 'undefined') module.exports = Plus;
