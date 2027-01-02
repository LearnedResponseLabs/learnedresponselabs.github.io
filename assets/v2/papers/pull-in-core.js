// The mathematics of the picture pull-in.js. Three corners of a weighted polygon are picked with chance proportional to the square of area times weights, and the Rényi entropies say how random this pick is.
// For three rows this is the choice of columns in "When does the regular polygon stop being the most random?". SPDX-License-Identifier: Apache-2.0
const PullIn = (() => {
  'use strict';
  const TAU = 2 * Math.PI, groups = {}, all = {};
  // n corners, n even. The odd ones are pulled in together, and s says how far: 0 is the regular polygon, and at 1 they lie in the middle of the sides between the others.
  // At the distance r from the center they get the weight w with w³r² = 1. So a triangle of three of them keeps its area times weights. The even corners have distance and weight 1.
  const shape = (n, s, equal = false) => { const r = 1 - s * (1 - Math.cos(TAU / n)); return { n, r, w: equal ? 1 : r ** (-2 / 3) }; };
  const corner = ({ n, r }, j) => { const d = j % 2 ? r : 1, a = TAU * j / n; return [d * Math.sin(a), -d * Math.cos(a)]; };
  // Twice the area of a triangle, times the weights of its corners.
  const size = (P, t) => { const [a, b, c] = t.map(j => corner(P, j)); return Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) * P.w ** t.filter(j => j % 2).length; };
  const triples = n => all[n] ||= [...Array(n).keys()].flatMap(i => [...Array(n).keys()].slice(i + 1).flatMap(j => [...Array(n).keys()].slice(j + 1).map(k => [i, j, k])));
  // Triangles that turn or flip into each other have the same size. One of each kind, with their number.
  function kinds(n) {
    if (groups[n]) return groups[n]; const seen = new Set(), L = [], name = ([a, b, c]) => (a * n + b) * n + c;
    for (const t of triples(n)) if (!seen.has(name(t))) { const had = seen.size; for (let u = 0; u < n; u += 2) for (const v of [1, -1]) seen.add(name(t.map(j => ((v * j + u) % n + n) % n).sort((x, y) => x - y))); L.push([t, seen.size - had]); }
    return groups[n] = L;
  }
  // The logarithms of the chances, each with the number of triangles that have it. Flat triangles are never picked.
  const logs = P => { const L = kinds(P.n).map(([t, m]) => [size(P, t), m]).filter(([d]) => d > 1e-12), z = Math.log(L.reduce((a, [d, m]) => a + m * d * d, 0)); return L.map(([d, m]) => [2 * Math.log(d) - z, m]); };
  const entropy = (L, a) => a === 1 ? -L.reduce((s, [l, m]) => s + m * Math.exp(l) * l, 0) : Math.log(L.reduce((s, [l, m]) => s + m * Math.exp(a * l), 0)) / (1 - a);
  // So many equally likely triangles would be as random.
  const worth = (L, a) => Math.exp(entropy(L, a));
  // By how many percent the worth of a shape exceeds that of the regular polygon. Both are given by their logarithms.
  const gain = (L, L0, a) => 100 * Math.expm1(entropy(L, a) - entropy(L0, a));
  // The index between ½ and 2 from which the shape wins. At ½ it loses, and in this range its curve changes sides at most once. null: it never wins.
  function from(L, L0) { if (!(gain(L, L0, 2) > 0)) return null; let a = .5, b = 2; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; gain(L, L0, m) > 0 ? b = m : a = m; } return b; }
  const chance = (P, t) => { P.sum ??= kinds(P.n).reduce((a, [u, m]) => a + m * size(P, u) ** 2, 0); return size(P, t) ** 2 / P.sum; };
  // A pick: u is a random number between 0 and 1.
  function pick(P, u) { let last; for (const t of triples(P.n)) { const p = chance(P, t); if (p > 1e-20) last = t; u -= p; if (u < 0) return t; } return last; }
  // Random numbers that are the same at every visit.
  const dice = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  return { shape, corner, size, triples, kinds, logs, entropy, worth, gain, from, chance, pick, dice };
})();
if (typeof module !== 'undefined') module.exports = PullIn;
