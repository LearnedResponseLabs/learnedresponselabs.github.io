// The two rings of rods for one cell of planes in "The critical variety of a positroid cell": the cell in Gr(4,6) with permutation 3, 1, 6, 2, 4, 5. Its crossings form a triangle
// 2, 3, 1 and a quadrilateral 2, 4, 5, 6 that share the label 2. A plane of the cell is a set of rod lengths, up to the size of each ring, and it comes from angles exactly if both
// rings close (Theorem 7 of the paper). A ring is a list of shares that add up to 1, in order from the shared corner. SPDX-License-Identifier: Apache-2.0
const TwoRings = (() => {
  const LABELS = [[2, 3, 1], [2, 4, 5, 6]], START = [[.30, .37, .33], [.21, .31, .20, .28]], LEAST = .05, MOST = .62, sum = l => l.reduce((a, x) => a + x, 0), top = l => l.indexOf(Math.max(...l));
  const closes = l => 2 * Math.max(...l) < sum(l) - 1e-9;
  // Angles between 0 and pi that add up to pi and whose sines are proportional to the rods, with the diameter of the circle through the corners. Null if the ring stays open.
  function angles(l) {
    if (!closes(l)) return null; const i = top(l), L = l[i], turn = t => l.map(x => Math.asin(Math.min(1, x * t))), small = sum(turn(1 / L)) >= Math.PI; let lo = 0, hi = 1 / L;
    // The middle of the circle lies inside the ring, or beyond its longest rod. The angle of that rod is then more than 90 degrees.
    const short = t => { const a = turn(t); return small ? sum(a) < Math.PI : sum(a) > 2 * a[i]; };
    for (let k = 0; k < 90; k++) { const m = (lo + hi) / 2; if (short(m)) lo = m; else hi = m; } const t = (lo + hi) / 2, a = turn(t); a[i] = small ? a[i] : Math.PI - a[i]; return { a, D: 1 / t };
  }
  // Places of the corners with the shared corner at 0. The first number points away from the other ring. An open ring lies flat: `chain` is the row of the other rods, `rod` the two ends
  // of the long one, and `gap` the piece by which it is too long.
  function places(l) {
    const c = angles(l), i = top(l); if (c) { let s = 0; const at = [[0, 0]]; for (let j = 0; j < l.length - 1; j++) { s += 2 * c.a[j]; at.push([c.D * Math.sin(s / 2) ** 2, c.D / 2 * Math.sin(s)]); } return { at, ...c, open: false }; }
    const U = sum(l.slice(0, i)), V = sum(l.slice(i + 1)), gap = Math.max(0, l[i] - U - V), up = V === 0 || U > 0 && U < V, at = []; let s = 0; for (let j = 0; j < l.length; j++) { at.push([0, j <= i ? s : s - U - V]); s += j === i ? 0 : l[j]; }
    return { at, open: true, long: i, gap, loose: up ? i : (i + 1) % l.length, rod: up ? [[0, U + gap], [0, -V]] : [[0, U], [0, -V - gap]] };
  }
  // One rod gets a new share and the others keep their proportions.
  function stretch(l, i, x) { const rest = l.filter((_, j) => j !== i), was = sum(rest), v = Math.max(LEAST, Math.min(MOST, 1 - LEAST * was / Math.min(...rest), x)); return l.map((y, j) => j === i ? v : y * (1 - v) / was); }
  return { LABELS, START, LEAST, MOST, closes, angles, places, stretch, top, sum };
})();
if (typeof module !== 'undefined') module.exports = TwoRings;
