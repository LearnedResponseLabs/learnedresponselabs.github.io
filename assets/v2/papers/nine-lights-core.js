// The ring of "Where can two particles hide?" for k + 2 visible particles: Section 6, "Nine lights". The particles stand at the angles b[0] < b[1] < ..., in
// degrees and clockwise, and k - 1 walls turn together inside, with their middles evenly spaced. Gap g lies between the particles g and g + 1, counted from 0.
// Places on the ring have numbers too: 2.5 is the middle of gap 2. No gap is as wide as the distance of two walls. This ring keeps a bit away from that.
// SPDX-License-Identifier: Apache-2.0
const NineLights = (() => {
  const lap = (x, n) => ((x % n) + n) % n, upTo = n => Array.from({ length: n }, (_, i) => i), clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const apart = n => 360 / (n - 3), narrow = n => 90 / n, wide = n => .96 * apart(n);
  const gapsOf = b => b.map((a, i) => (b[i + 1] ?? b[0] + 360) - a);
  const angleOf = (b, x) => { const n = b.length, j = Math.floor(x), i = lap(j, n); return b[i] + (x - j) * gapsOf(b)[i] + 360 * Math.round((j - i) / n); };
  const numberOf = (b, a) => { const y = b[0] + lap(a - b[0], 360), i = b.filter(v => v <= y).length - 1; return i + (y - b[i]) / gapsOf(b)[i]; };
  // A wall is in the way at the gap where its middle stands and at the two beside it. Each gap has three lights, and every wall in its way puts one out.
// A middle that lines up with a particle counts as just past it.
  const wallsOf = (b, spin) => upTo(b.length - 3).map(m => spin + m * apart(b.length));
  const inWay = (b, spin) => { const at = wallsOf(b, spin).map(a => Math.floor(numberOf(b, a + 1e-10))); return b.map((_, g) => at.filter(x => lap(x - g + 1, b.length) < 3).length); };
  const roomOf = (b, g) => angleOf(b, g + 2) - angleOf(b, g - 1);
  // So many walls are in the way at gap g at its best turn. This is the number of steps behind the gap: Theorem 7.
  const leastOf = (b, g) => Math.floor(roomOf(b, g) / apart(b.length) + 1e-9);
  // The nearest turn of the walls with the fewest in the way at gap g.
  const bestSpin = (b, g, now) => { const s = apart(b.length), free = Math.max(0, roomOf(b, g) - leastOf(b, g) * s), mid = angleOf(b, g - 1) + (free + s) / 2; return now + lap(mid - now + s / 2, s) - s / 2; };
  // The two ends of a wall with its middle at place x. They stay near particles, and sweep over a gap when the middle passes a particle.
  const endsOf = x => { const e = Math.floor(x), t = 2 * (x - e) - 1, s = t * t * t / 2; return [e - 1 + s, e + 2 + s]; };
  // Wall m lies on layer m % layersOf(walls). Two on one layer are at least three wall distances apart, so they never overlap.
  const layersOf = walls => [3, 4, 5].find(t => upTo(walls).every(d => !d || d % t || walls - d > 2));
  // Particle h goes to the angle a. The one opposite stays, and the others are pushed or pulled along.
  function withParticle(b, h, a) {
    const n = b.length, lo = narrow(n), hi = wide(n), half = n >> 1, q = upTo(n + 1).map(j => angleOf(b, h - half + j));
    const put = (j, from, to, x) => { q[j] = clamp(x, Math.max(q[from] + (j - from) * lo, q[to] - (to - j) * hi), Math.min(q[from] + (j - from) * hi, q[to] - (to - j) * lo)); };
    put(half, 0, n, a); for (let j = half - 1; j > 0; j--) put(j, 0, j + 1, q[j]); for (let j = half + 1; j < n; j++) put(j, j - 1, n, q[j]);
    return b.map((_, i) => { const j = lap(i - h + half, n); return q[j] - 360 * Math.round((h - half + j - i) / n); });
  }
  // The rings shown first, by their gaps. All gaps equal is the symmetric flag of the paper.
  const START = { 6: [75, 45, 62, 50, 72, 56], 7: [47, 56, 50, 55, 48, 54, 50], 9: [31, 44, 34, 46, 38, 42, 33, 44, 48] };
  const start = (n, from = 0) => { let a = from; return (START[n] || upTo(n).map(() => 360 / n)).map(w => (a += w) - w); };
  return { lap, upTo, clamp, apart, gapsOf, angleOf, numberOf, wallsOf, inWay, roomOf, leastOf, bestSpin, endsOf, layersOf, withParticle, start };
})();
if (typeof module !== 'undefined') module.exports = NineLights;
