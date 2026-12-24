// Every way to cut six points in space into three tetrahedra, by two planes through three of the points. A cut may not run through the inside of a face left
// by the cut before it. No drawing here, so it can be tested on its own. Uses the cutting functions of series/core.js. SPDX-License-Identifier: Apache-2.0
(function (root) {
  'use strict';
  const ids = [0, 1, 2, 3, 4, 5], name = q => q.slice().sort().join('');
  // Returns the ways, the fullest first. v is the share of the solid that the three tetrahedra fill, and cuts is what Core.scene takes.
  function ways(P, C = root.Core) {
    const size = q => Math.abs(C.dot3(C.cross3(C.minus(P[q[1]], P[q[0]]), C.minus(P[q[2]], P[q[0]])), C.minus(P[q[3]], P[q[0]]))) / 6, whole = C.volume3(ids, P), seen = new Map();
    for (const t of C.cuts3(ids, P)) {
      const [l, r] = C.cut3(ids, t, P), k = l.length > 4 ? 0 : 1, five = k ? r : l, four = k ? l : r;
      for (const s of C.cuts3(five, P)) { const [a, b, h] = C.cut3(five, s, P), rest = t.filter(i => !s.includes(i)).map(i => C.over(h, P[i])); if (rest.some(x => x > 0) && rest.some(x => x < 0)) continue; const id = [four, a, b].map(name).sort().join('|'); if (!seen.has(id)) seen.set(id, { id, v: (size(four) + size(a) + size(b)) / whole, cuts: [[0, t], [k, s]] }); }
    }
    return [...seen.values()].sort((x, y) => y.v - x.v);
  }
  if (typeof module !== 'undefined') module.exports = { ways, ids }; else root.Split = { ways, ids };
})(typeof self !== 'undefined' ? self : this);
