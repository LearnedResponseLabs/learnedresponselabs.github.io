// The mathematics of the picture wave-readings.js, from the smallest example of "How many tiles does an amplituhedron tiling need?" (k = 1, n = 6).
// Each tile has one solution, a point on a ring. Tile i sits at 60 i degrees, clockwise from the top. A wave is the square of a quadratic form with zeros at two
// feet. Drawn on the ring, a quadratic form is a constant plus a cosine. check_core.py compares all this with the paper's definitions.
// SPDX-License-Identifier: Apache-2.0
const Wave = (() => {
  'use strict';
  const SUM = 90, SETS = [[1, 3, 5], [2, 4, 6]], at = i => 60 * i, cos = d => Math.cos(d * Math.PI / 180);
  // The height at a place, scaled so that three evenly spaced readings add up to SUM.
  const height = ([a, b], p) => { const c = cos((b - a) / 2); return SUM * (cos(p - (a + b) / 2) - c) ** 2 / (1.5 + 3 * c * c); };
  // The way from one place to another, the short way round.
  const way = (from, to) => ((to - from + 180) % 360 + 360) % 360 - 180;
  const on = (feet, i) => feet.some(f => Math.abs(way(f, at(i))) < 1e-6);
  // Whole numbers for three readings, rounded so that they add up to SUM.
  function whole(r) { const n = r.map(Math.floor), by = [0, 1, 2].sort((i, j) => r[j] - n[j] - r[i] + n[i]); for (let k = 0; n[0] + n[1] + n[2] < SUM; k++) n[by[k % 3]]++; return n; }
  return { SUM, SETS, at, height, way, on, whole };
})();
