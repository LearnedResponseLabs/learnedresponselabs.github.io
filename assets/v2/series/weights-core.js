// Weighted arrows in the plane. No drawing here, so it can be tested on its own. SPDX-License-Identifier: Apache-2.0
// Label i has weight w[i]. Tile ij should have area in proportion to sqrt(w[i] w[j]); the fit of an arrangement is the squared
// cosine between its areas and those targets. The best arrangement gives label i a sector of width 2 atan(w[i]/s), where s is
// chosen so that the sectors fill a half turn. The next odd root of the same angle equation sets the least possible loss.
const Weights = (() => {
  'use strict';
  const sum = v => v.reduce((a, b) => a + b, 0), dot = (a, b) => a.reduce((t, x, i) => t + x * b[i], 0);
  const pairs = n => { const out = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) out.push([i, j]); return out; };
  // The s with sum atan(w/s) = j pi/2, or 0 when j reaches the number of labels.
  function root(w, j) { if (j >= w.length) return 0; let lo = Math.log(1e-9), hi = Math.log(1e9); for (let k = 0; k < 90; k++) { const m = (lo + hi) / 2; sum(w.map(x => Math.atan(x / Math.exp(m)))) > j * Math.PI / 2 ? lo = m : hi = m; } return Math.exp((lo + hi) / 2); }
  // Rows of a frame of unit vectors spanning the singular pair at s.
  function frame(w, s) { let turn = 0; const z = w.map(x => { const h = Math.atan(x / s), c = turn + h; turn += 2 * h; const r = Math.sqrt(x) * Math.cos(h); return [r * Math.cos(c), r * Math.sin(c)]; }), len = Math.sqrt(sum(z.map(p => p[0] * p[0]))); return [0, 1].map(k => z.map(p => p[k] / len)); }
  const arrows = rows => rows[0].map((x, i) => [x, rows[1][i]]);
  function areas(V) { const p = pairs(V.length).map(([i, j]) => V[i][0] * V[j][1] - V[i][1] * V[j][0]), n = Math.sqrt(dot(p, p)); return p.map(x => x / n); }
  function best(w) {
    const s = root(w, 1), next = root(w, 3), rows = frame(w, s), V = arrows(rows), p = areas(V), x = pairs(w.length).map(([i, j]) => Math.sqrt(w[i] * w[j])), size = Math.sqrt(dot(x, x)), want = x.map(v => v / size);
    return { w, s, rows, V, p, want, widths: w.map(v => 2 * Math.atan(v / s)), fit: dot(want, p) ** 2, floor: 1 - next / s, next };
  }
  // How far an arrangement is from the best one, and how much of the best fit it gives up.
  function compare(V, b) { const q = areas(V), o = dot(q, b.p), h = dot(q, b.want) / Math.sqrt(b.fit), changed = Math.max(0, 1 - o * o), lost = Math.max(0, 1 - h * h); return { p: q, changed, lost, ratio: changed > 1e-9 ? lost / changed : null, fit: h * h * b.fit }; }
  // The cheapest way out: tilt the best plane toward the next singular pair. phase picks one of the equally cheap directions.
  function drift(b, phase, t) { const [c, d] = frame(b.w, b.next), C = Math.cos(phase), S = Math.sin(phase), e = c.map((x, i) => C * x - S * d[i]), f = c.map((x, i) => S * x + C * d[i]), k = Math.cos(t), m = Math.sin(t); return arrows([b.rows[0].map((x, i) => k * x + m * e[i]), b.rows[1].map((x, i) => k * x + m * f[i])]); }
  function reach(b, phase) { const ok = t => Math.min(...areas(drift(b, phase, t))) >= 0; let hi = 0; while (hi < 1.5 && ok(hi + .02)) hi += .02; let lo = hi; hi += .02; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; ok(m) ? lo = m : hi = m; } return lo; }
  function path(b) { let top = [0, 0]; for (let i = 0; i < 48; i++) { const f = i * Math.PI / 24, r = reach(b, f); if (r > top[1] + 1e-9) top = [f, r]; } return { phase: top[0], end: top[1], at: t => drift(b, top[0], t * top[1]) }; }
  return { pairs, root, areas, best, compare, drift, path };
})();
if (typeof module !== 'undefined') module.exports = Weights;
