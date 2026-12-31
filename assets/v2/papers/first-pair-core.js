// The decisions behind the picture "first-pair". A strip has four pairs of marked places, counted from the outside in: 0 and 1 belong to the letter A, 2 and 3 to B. Place i lies on the left half, and place i + 4 is its
// mirror image on the right half. t[i] is the time at which the strip tears there, a whole number. Uses no other script. SPDX-License-Identifier: Apache-2.0
const FirstPair = (() => {
  'use strict';
  const LAST = 160, GAP = 6, ALL = [0, 1, 2, 3], ONE = [0, 2], letter = i => i % 4 < 2 ? 'A' : 'B', places = on => [...on, ...on.map(i => i + 4)];
  // The first tear on the left, the first one on the right, and the first pair of which both places have torn. on: the pairs that are in use.
  function read(t, on = ALL) {
    const first = f => on.reduce((a, b) => f(b) < f(a) ? b : a), left = first(i => t[i]), right = first(i => t[i + 4]), pair = first(i => Math.max(t[i], t[i + 4])), says = [left, right, pair].map(letter);
    return { left, right, pair, says, kind: says[0] !== says[1] ? 'split' : says[2] === says[0] ? 'agree' : 'against', same: left === right };
  }
  // The free time closest to want for place i: a whole number from 0 to LAST, at least GAP away from the times of all other places in use. So no two places ever tear at the same time.
  // With way = 1 or -1 only times on that side of want count, and null says that there is none.
  function free(t, i, want, on = ALL, way = 0) {
    const others = places(on).filter(j => j !== i), w = Math.max(0, Math.min(LAST, want)); let best = null;
    for (let v = 0; v <= LAST; v++) if ((v - w) * way >= 0 && others.every(j => Math.abs(t[j] - v) >= GAP) && (best === null || Math.abs(v - w) < Math.abs(best - w))) best = v;
    return best;
  }
  // At the start the outermost pair tears first on both sides. SHOWN: both halves say A and the fold says B, and the same with the letters exchanged. The first one is the example of the paper, with the times 1 to 8.
  const time = r => 20 * r - 10, START = [1, 8, 3, 6, 2, 7, 4, 5].map(time), SHOWN = [[1, 8, 3, 6, 7, 2, 4, 5], [3, 6, 1, 8, 4, 5, 7, 2]].map(L => L.map(time));
  return { LAST, GAP, ALL, ONE, letter, places, read, free, START, SHOWN };
})();
if (typeof module !== 'undefined') module.exports = FirstPair;
