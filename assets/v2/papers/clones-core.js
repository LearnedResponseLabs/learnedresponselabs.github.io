'use strict';
/* The model of the paper for n things, every two of them linked in both directions, in up to five dimensions. SPDX-License-Identifier: Apache-2.0
     clone (p, s)   the copy of thing p that belongs to its link with thing s. It is drawn to the center of p, and to distance 1 from the center of s
     center         the mean of the clones of a thing
     tension        1/2 sum |clone - its own center|^2 + 10 sum (|clone - center of s| - 1)^2, the energy of the paper with k = 1, g = 20, R = 1 and no push
   room is a number from 2 to 5, the dimensions that may be used. Between two whole numbers the last dimension is open only in part: a spring holds every clone near 0 there, and it gets stiffer as the room gets smaller. */
const Clones = (() => {
  const D = 5, G = 20, RATE = .02, HAND = 25;
  function random(seed) { let s = seed; return () => (s = (s * 48271) % 2147483647) / 2147483647; }
  const links = n => { const L = []; for (let p = 0; p < n; p++) for (let s = 0; s < n; s++) if (s !== p) L.push([p, s]); return L; };
  function make(n, seed = 5) { const r = random(seed); for (let i = 0; i < 9; i++) r(); return { n, links: links(n), x: links(n).map(() => Array.from({ length: D }, () => .7 * (r() - .5))), r }; }
  const centers = w => { const c = Array.from({ length: w.n }, () => Array(D).fill(0)); w.links.forEach(([p], i) => { for (let j = 0; j < D; j++) c[p][j] += w.x[i][j] / (w.n - 1); }); return c; };
  function parts(w) { const c = centers(w); let pull = 0, shell = 0; w.links.forEach(([p, s], i) => { let a = 0, b = 0; for (let j = 0; j < D; j++) { a += (w.x[i][j] - c[p][j]) ** 2; b += (w.x[i][j] - c[s][j]) ** 2; } pull += a / 2; shell += G / 2 * (Math.sqrt(b) - 1) ** 2; }); return { pull, shell }; }
  const tension = w => { const { pull, shell } = parts(w); return pull + shell; }, open = (room, j) => j < 2 ? 1 : Math.max(0, Math.min(1, room - j));
  // One step downhill. hand = { p, at } draws the center of the thing p toward a place. Returns the largest move.
  function step(w, room, hand) {
    const c = centers(w), F = w.x.map((x, i) => x.map((v, j) => v - c[w.links[i][0]][j])), back = c.map(() => Array(D).fill(0)); let most = 0;
    w.links.forEach(([, s], i) => { let b = 0; const u = w.x[i].map((v, j) => { const d = v - c[s][j]; b += d * d; return d; }); b = Math.sqrt(b) || 1e-9; const f = G * (b - 1) / b; for (let j = 0; j < D; j++) { F[i][j] += f * u[j]; back[s][j] += f * u[j] / (w.n - 1); } });
    w.links.forEach(([p], i) => { for (let j = 0; j < D; j++) { const a = open(room, j); let v = 0; if (a) { v = w.x[i][j] - RATE * (F[i][j] - back[p][j] - (hand && hand.p === p ? HAND * (hand.at[j] - c[p][j]) : 0)); v /= 1 + RATE * 3 * (1 / a - 1); } most = Math.max(most, Math.abs(v - w.x[i][j])); w.x[i][j] = v; } });
    return most;
  }
  // A dimension that has just opened is still empty, and every force in it is zero. A tiny shake lets the clones find it.
  function shake(w, room, size = 2e-3) { for (const x of w.x) for (let j = 0; j < D; j++) if (open(room, j)) x[j] += size * (w.r() - .5) * open(room, j); }
  function rest(w, room, most = 6000) { shake(w, room); for (let i = 0; i < most; i++) if (step(w, room) < 1e-7 && i > 200) break; return w; }
  // One thing more or less. A new thing starts in the middle, and the others get one more clone at their own centers.
  function resize(w, n) { const c = centers(w), v = { n, links: links(n), x: [], r: w.r }; v.x = v.links.map(([p, s]) => { const i = w.links.findIndex(([a, b]) => a === p && b === s); return i >= 0 ? [...w.x[i]] : p < w.n ? [...c[p]] : c[0].map((_, j) => c.reduce((t, q) => t + q[j], 0) / w.n); }); return v; }
  return { D, make, links, centers, parts, tension, open, step, shake, rest, resize };
})();
if (typeof module !== 'undefined') module.exports = Clones;
