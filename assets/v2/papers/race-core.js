// Races for the live pictures: runner i of n has an exponential clock, and a larger slope d favors low numbers more. No drawing here, so it can be tested on its own.
// SPDX-License-Identifier: Apache-2.0
const Race = (() => {
  'use strict';
  const rng = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = (t + Math.imul(t ^ t >>> 7, 61 | t)) ^ t; return (((t ^ t >>> 14) >>> 0) + .5) / 4294967296; };
  // Logs of n unit exponential times. Keeping them fixed lets a race change smoothly with the bias.
  const clocks = (n, seed) => { const u = rng(seed), y = new Float64Array(n); for (let i = 0; i < n; i++) y[i] = Math.log(-Math.log(u())); return y; };
  // place[i] is the finishing place of runner i when its rate is exp(-d i).
  function places(y, d) { const n = y.length, key = new Float64Array(n), order = new Uint32Array(n), place = new Uint32Array(n); for (let i = 0; i < n; i++) { key[i] = y[i] + d * i; order[i] = i; } order.sort((a, b) => key[a] - key[b]); for (let k = 0; k < n; k++) place[order[k]] = k; return place; }
  // The loops of a ranking: loop[i] numbers the loop of runner i, and size lists their lengths.
  function loops(place) { const n = place.length, loop = new Int32Array(n).fill(-1), size = []; for (let s = 0; s < n; s++) if (loop[s] < 0) { let k = 0; for (let i = s; loop[i] < 0; i = place[i]) { loop[i] = size.length; k++; } size.push(k); } return { loop, size }; }
  // The finest way to join loops so that no two of them cross on the circle. Returns piece[i] and the piece sizes.
  function pieces(place) {
    const { loop, size } = loops(place), up = size.map((_, i) => i), root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, left = size.slice(), stack = [], here = size.map(() => false);
    for (const raw of loop) { let r = root(raw); if (here[r]) while (stack.at(-1) !== r) { const q = stack.pop(); here[q] = false; const p = stack.pop(); here[p] = false; const m = p === r || q !== r ? p : q, o = m === p ? q : p; up[o] = m; left[m] += left[o]; here[m] = true; stack.push(m); r = root(r); } else { stack.push(r); here[r] = true; } if (--left[r] === 0) { stack.pop(); here[r] = false; } }
    const name = new Map(), sizes = [], piece = Array.from(loop, l => { const r = root(l); if (!name.has(r)) { name.set(r, sizes.length); sizes.push(0); } const k = name.get(r); sizes[k]++; return k; }); return { piece, sizes };
  }
  // When the gap after label j opens for good: the least slope at which every earlier label is ahead of every later one. Labels further than `reach` never matter in practice.
  function opening(y, j, reach = 70) { let b = 0; for (let a = j; a >= Math.max(0, j - reach); a--) for (let c = j + 1; c <= Math.min(y.length - 1, j + reach); c++) { const s = (y[a] - y[c]) / (c - a); if (s > b) b = s; } return b; }
  // The chance that a standard normal value is below z.
  function normal(z) { const t = 1 / (1 + .2316419 * Math.abs(z)), p = Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI) * t * (.319381530 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z > 0 ? 1 - p : p; }
  return { rng, clocks, places, loops, pieces, opening, normal };
})();
if (typeof module === 'object') module.exports = Race;
