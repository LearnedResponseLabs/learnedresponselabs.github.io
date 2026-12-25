// The sign test of "Fibers and branches of critical measurement maps" (Theorem 5.1) on planes with one proportional pair and mixed conic coefficient zero, in Gr(k, 2k) with d = k - 1.
// The numbers that go into the formula lie on the unit circle, on two fixed lines through its center and on d more. Line j has the tilt t[j] from the vertical, in degrees between -90
// and 90, and its tangent is the slope of the paper. Mirroring an even number of the d lines gives the same plane. SPDX-License-Identifier: Apache-2.0
const MirroredLines = (() => {
  const SAME = 1e-6, EDGE = 6, sign = x => x < 0 ? -1 : 1, clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  // Two lines on one place are forbidden: the numbers i and j of the first such pair, or null.
  const clash = t => { for (let i = 0; i < t.length; i++) for (let j = 0; j < i; j++) if (Math.abs(t[i] - t[j]) < SAME) return [j, i]; return null; };
  // All versions of the plane: every choice of sides in which the number of lines that lean to the left stays even or stays odd.
  const versions = t => { const d = t.length, odd = t.filter(x => x < 0).length % 2, out = []; for (let m = 0; m < 1 << d; m++) { const s = t.map((_, j) => m >> d - 1 - j & 1); if (s.reduce((a, x) => a + x, 0) % 2 === odd) out.push(t.map((x, j) => s[j] ? -Math.abs(x) : Math.abs(x))); } return out; };
  // How many versions work, in how many ways the plane is reached (two for each), and whether everything near it is reached too.
  const test = t => { const all = versions(t), good = all.filter(v => !clash(v)).length; return { all, good, ways: 2 * good, inside: good === all.length }; };
  // Line i turns to the tilt x. It keeps off the two fixed lines, and it catches on another line or on a mirror image.
  function turn(t, i, x, catches = 2.6) { x = ((x + 90) % 180 + 180) % 180 - 90; let a = clamp(Math.abs(x), EDGE, 90 - EDGE); for (const [j, y] of t.entries()) if (j !== i && Math.abs(a - Math.abs(y)) < catches) { a = Math.abs(y); break; } return t.map((y, j) => j === i ? sign(x) * a : y); }
  const START = { 3: [24, -48, 66], 4: [18, -36, 54, -72] };
  return { clash, versions, test, turn, START, EDGE, sign };
})();
if (typeof module !== 'undefined') module.exports = MirroredLines;
