// Linked hands on one dial. Each hand is pulled toward every hand it is linked to, a little for each link. SPDX-License-Identifier: Apache-2.0
const Nudge = (() => {
  'use strict';
  const N = 40;
  // About half of the pairs are linked. Hands 0 and 1 are the pair in question.
  function web(seed = 7) { let g = seed; const rnd = () => (g = g * 48271 % 2147483647) / 2147483647, A = Array.from({ length: N }, () => new Float64Array(N)); for (let i = 0; i < 40; i++) rnd(); for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) A[i][j] = A[j][i] = rnd() < .5 ? 1 : 0; return A; }
  // Hand 0 starts opposite the others and hand 1 is turned aside by a. Returns the angles of all hands at steps + 1 evenly spaced times up to T.
  function run(A, link, a, T, steps = 110) {
    const B = A.map(r => Float64Array.from(r)); B[0][1] = B[1][0] = link; let x = new Float64Array(N); x[0] = Math.PI; x[1] = a;
    const pull = x => { const c = x.map(Math.cos), s = x.map(Math.sin), v = new Float64Array(N); for (let i = 0; i < N; i++) { let p = 0, q = 0; const r = B[i]; for (let j = 0; j < N; j++) { p += r[j] * s[j]; q += r[j] * c[j]; } v[i] = (p * c[i] - q * s[i]) / N; } return v; }, step = (x, v, h) => x.map((y, i) => y + h * v[i]), h = T / steps, out = [x];
    for (let k = 0; k < steps; k++) { const p = pull(x), q = pull(step(x, p, h / 2)), r = pull(step(x, q, h / 2)), s = pull(step(x, r, h)); x = x.map((y, i) => y + h * (p[i] + 2 * q[i] + 2 * r[i] + s[i]) / 6); out.push(x); } return out;
  }
  return { N, web, run };
})();
if (typeof module !== 'undefined') module.exports = Nudge;
