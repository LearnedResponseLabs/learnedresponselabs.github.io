// Two fans of arrows on the two pages of an open book. An arrow is [away from the spine, along the spine].
// A box needs three arrows that do not all lie on one page. Its size is the area spanned by the two that share a page, times how far the third stands from the spine.
// Left page: arrows from the lowest to the highest. Right page: from the highest to the lowest. SPDX-License-Identifier: Apache-2.0
const Fans = (() => {
  'use strict';
  const H = Math.SQRT1_2, sum = v => v.reduce((a, b) => a + b, 0), dot = (p, q) => p.reduce((s, x, i) => s + x * q[i], 0), cross = (a, b) => a[0] * b[1] - a[1] * b[0];
  // The best arrangement for three arrows on each page. Stretching or slanting a page as a whole changes nothing.
  const BEST = [[.5, -H], [H, 0], [.5, H], [.5, H], [H, 0], [.5, -H]], PAGE = [[0, 1, 2], [3, 4, 5]];
  function boxes(X) {
    const [A, B] = PAGE.map(g => g.map(i => X[i])), p = [];
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) { for (const b of B) p.push(cross(A[i], A[j]) * b[0]); for (const a of A) p.push(cross(B[j], B[i]) * a[0]); }
    return p;
  }
  // How many equal boxes would be as even as these.
  const score = p => sum(p) ** 2 / dot(p, p), U = boxes(BEST), TOP = score(U);
  // away: the share of the squared overlap with the best that is lost. lost: the share of the score that is lost.
  function from(X) { const p = boxes(X), away = Math.max(0, 1 - dot(p, U) ** 2 / dot(p, p) / dot(U, U)), lost = Math.max(0, 1 - score(p) / TOP); return { away, lost, steep: away < 1e-7 ? null : lost / away, least: Math.min(...p) }; }
  // The gentlest way down: one fan opens wide while the other closes up.
  const GENTLE = [[.6344, 1], [-.6054, 0], [.6344, -1], [-.6344, 1], [.6054, 0], [-.6344, -1]].map(v => v.map(x => -x)), LEAST = .7421946798474;
  return { BEST, PAGE, GENTLE, LEAST, TOP, boxes, score, from };
})();
if (typeof module === 'object') module.exports = Fans;
