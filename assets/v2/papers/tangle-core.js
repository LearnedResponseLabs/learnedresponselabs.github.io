// Chords in a circle, given by the angles of their ends: which cross, which hang together, and the pieces that each picture stands for.
// No drawing here, so it can be tested on its own. SPDX-License-Identifier: Apache-2.0
(function (root) {
  'use strict';
  const wrap = a => ((a % 360) + 360) % 360, cross = ([a, b], [c, d]) => { const x = wrap(b - a); return (wrap(c - a) < x) !== (wrap(d - a) < x); };
  // For each chord, the first chord of its tangle, and the list of crossing pairs.
  function tangles(chords) { const X = [], own = chords.map((_, i) => i); for (let i = 0; i < chords.length; i++) for (let j = i + 1; j < chords.length; j++) if (cross(chords[i], chords[j])) X.push([i, j]); for (let go = true; go;) { go = false; for (const [i, j] of X) { const m = Math.min(own[i], own[j]); if (own[i] !== m || own[j] !== m) { own[i] = own[j] = m; go = true; } } } return { X, own, groups: [...new Set(own)] }; }
  // One version of every tangle at a time. An even number of second versions lands in one half, an odd number in the other.
  const pieces = c => [0, 1].map(half => Array.from({ length: 2 ** c }, (_, k) => Array.from({ length: c }, (_, i) => k >> i & 1)).filter(v => v.reduce((a, b) => a + b, 0) % 2 === half));
  const api = { wrap, cross, tangles, pieces };
  if (typeof module !== 'undefined') module.exports = api; else root.Tangle = api;
})(typeof self !== 'undefined' ? self : this);
