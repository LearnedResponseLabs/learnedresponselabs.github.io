// From a picture of chords to its web of arrows, and how many different variables the web makes. SPDX-License-Identifier: Apache-2.0
const Tiles = (() => {
  'use strict';
  // Chords are pairs [a, c] with a + 1 < c, no two with one start, and no two crossing. A chord lies in another when its marks lie within the other's.
  const inside = (p, q) => q[0] < p[0] && p[1] <= q[1], apart = (p, q) => p[1] <= q[0] || q[1] <= p[0];
  const fits = (cs, n) => cs.every(([a, c]) => a >= 1 && a + 1 < c && c + 1 < n) && cs.every((p, i) => cs.every((q, j) => j <= i || (p[0] !== q[0] && (inside(p, q) || inside(q, p) || apart(p, q)))));
  function web(cs) {
    const C = cs.map(c => c.slice()).sort((p, q) => p[0] - q[0]), up = C.map((c, i) => { let b = -1; for (let j = 0; j < i; j++) if (inside(c, C[j])) b = j; return b; }), kids = i => C.map((_, j) => j).filter(j => up[j] === i), have = new Set(), arrows = [];
    C.forEach((c, i) => { const k = kids(i); if (k.length) { if (C[k[0]][0] === c[0] + 1) have.add('a' + i); if (C[k.at(-1)][1] === c[1]) { have.add('d' + i); have.add('e' + i); } } const s = kids(up[i]), left = s[s.indexOf(i) - 1]; if (left !== undefined && C[left][1] === c[0]) have.add('b' + i); });
    const to = (u, v) => { if (have.has(u) && have.has(v)) arrows.push([u, v]); };
    C.forEach((_, i) => { const k = kids(i), f = k[0], l = k.at(-1); if (k.length) { to('a' + i, 'a' + f); to('e' + f, 'a' + i); if (f === l) to('a' + i, 'e' + i); to('e' + i, 'd' + i); to('d' + i, 'd' + l); to('d' + l, 'e' + i); to('e' + i, 'e' + l); } });
    for (let p = -1; p < C.length; p++) kids(p).forEach((j, t, s) => { if (t) { to('b' + j, 'a' + j); to('b' + j, 'd' + s[t - 1]); } });
    return { names: [...have], arrows };
  }
  const P = [67108859, 67108837], times = (a, b, p) => a * b % p, inv = (a, p) => { let [r, s, u, v] = [p, a, 0, 1]; while (s) { const q = Math.floor(r / s); [r, s] = [s, r - q * s]; [u, v] = [v, u - q * v]; } return u < 0 ? u + p : u; };
  // How many different variables lie within r changes of the start, for r = 0, 1, 2, ... Each variable is known by its value at one random starting point, modulo two primes.
  function* rings({ names, arrows }) {
    const n = names.length, at = Object.fromEntries(names.map((v, i) => [v, i])), B0 = new Int8Array(n * n); for (const [u, v] of arrows) { B0[at[u] * n + at[v]]++; B0[at[v] * n + at[u]]--; }
    const ids = new Map(), vals = [], id = v => { const k = v[0] * 67108864 + v[1]; let i = ids.get(k); if (i === undefined) { ids.set(k, i = vals.length); vals.push(v); } return i; }; let g = 48271; const rnd = () => g = g * 48271 % 2147483647;
    const first = names.map(() => id([rnd() % (P[0] - 2) + 2, rnd() % (P[1] - 2) + 2])), key = c => c.slice().sort((a, b) => a - b).join(), seen = new Set([key(first)]), end = { seeds: 1 }; let ring = [{ c: first, B: B0, from: -1 }]; yield n;
    while (ring.length) {
      const next = []; for (const { c, B, from } of ring) for (let k = 0; k < n; k++) { if (k === from) continue;
        const v = [0, 1].map(m => { const p = P[m]; let x = 1, y = 1; for (let j = 0; j < n; j++) { let b = B[j * n + k]; for (; b > 0; b--) x = times(x, vals[c[j]][m], p); for (; b < 0; b++) y = times(y, vals[c[j]][m], p); } return times((x + y) % p, inv(vals[c[k]][m], p), p); });
        const d = c.slice(); d[k] = id(v); const s = key(d); if (seen.has(s)) continue; seen.add(s); const M = new Int8Array(n * n);
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = B[i * n + k], b = B[k * n + j]; M[i * n + j] = i === k || j === k ? -B[i * n + j] : B[i * n + j] + (a > 0 && b > 0 ? a * b : a < 0 && b < 0 ? -a * b : 0); } next.push({ c: d, B: M, from: k }); }
      end.seeds = seen.size; if (!next.length) return end; ring = next; yield vals.length; }
    return end;
  }
  return { inside, apart, fits, web, rings };
})();
if (typeof module !== 'undefined') module.exports = Tiles;
