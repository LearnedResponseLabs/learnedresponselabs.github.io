// The rule behind cut-orders.js: which orders of three cuts leave a residue, for cuts that do not cross. It is the rule of the paper's opening:
// a cut splits one region of the polygon in two, and a region with only four corners has no pole left, so that a cut there gives 0.
// SPDX-License-Identifier: Apache-2.0
const CutOrders = (() => {
  'use strict';
  // The polygon has n corners, 0 to n - 1. A cut [a, b] joins two of them that are not neighbours.
  const step = (a, b, n) => { const d = Math.abs(a - b); return Math.min(d, n - d); }, same = (c, d) => c[0] === d[0] && c[1] === d[1] || c[0] === d[1] && c[1] === d[0];
  const cross = ([a, b], [c, d]) => { const lo = Math.min(a, b), hi = Math.max(a, b), in_ = x => lo < x && x < hi, on = x => x === lo || x === hi; return !on(c) && !on(d) && in_(c) !== in_(d); };
  const fits = (cuts, n) => cuts.every((c, i) => step(c[0], c[1], n) > 1 && cuts.slice(i + 1).every(d => !same(c, d) && !cross(c, d)));
  // An order, cut by cut: the piece that each cut goes through, as the list of its corners. It ends at the first piece with only four.
  function steps(cuts, n) {
    let parts = [[...Array(n).keys()]]; const out = [];
    for (const cut of cuts) {
      const inner = q => { const i = q.indexOf(cut[0]), j = q.indexOf(cut[1]); return i >= 0 && j >= 0 && step(i, j, q.length) > 1; }, piece = parts.find(inner), [i, j] = cut.map(x => piece.indexOf(x)).sort((x, y) => x - y), ok = piece.length > 4;
      out.push({ cut, piece, ok }); if (!ok) break; parts = [...parts.filter(q => q !== piece), piece.slice(i, j + 1), [...piece.slice(0, i + 1), ...piece.slice(j)]];
    }
    return out;
  }
  const survives = (cuts, n) => { const s = steps(cuts, n); return s.length === cuts.length && s.at(-1).ok; };
  const ORDERS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], count = (cuts, n) => ORDERS.filter(o => survives(o.map(i => cuts[i]), n)).length;
  // Cut k with its end e at the corner y. If the other end cannot stay where it is, it goes as little as it can. null if no cut fits there.
  function move(cuts, k, e, y, n) {
    const z = cuts[k][1 - e], put = x => cuts.map((c, i) => i !== k ? c : e ? [x, y] : [y, x]), all = [...Array(n).keys()].filter(x => fits(put(x), n)).sort((p, q) => step(p, z, n) - step(q, z, n));
    return all.length ? put(all[0]) : null;
  }
  return { step, same, cross, fits, steps, survives, ORDERS, count, move };
})();
if (typeof module !== 'undefined') module.exports = CutOrders;
