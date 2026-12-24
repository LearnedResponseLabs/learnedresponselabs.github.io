// Live picture for "A Gaussian Motif Hierarchy for Distinguishing Network Growth Mechanisms": two bells show how far apart two growth rules lie, in the limit, when
// all patterns up to a chosen size are counted. Uses the explainer's core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { BLUE, GOLD, INK, SOFT, RULE, PAPER, line, dot, curve, area, word, clamp, show, rail, sweep, glide } = Pic, BASE = 146, S = 27, RAIL = 262, ROW = 190, spot = m => 40 + 40 * (m - 2); let m = 5, v = .6, wide = null;
  const c = () => 1.5 + 4.5 * v, apart = (m, c) => Math.sqrt(8 * Motif.evidence('H', m - 2, c, .5));
  function draw(d = apart(m, c())) {
    wide = d; const D = Math.min(8, d), bell = k => { const ps = []; for (let x = -3.6; x <= 3.601; x += .12) ps.push([180 + S * (k * D / 2 + x), BASE - 112 * Math.exp(-x * x / 2)]); return ps.filter(p => p[0] > 8 && p[0] < 352); };
    let body = [[-1, BLUE], [1, GOLD]].map(([k, t]) => { const ps = bell(k); return area([[ps[0][0], BASE], ...ps, [ps.at(-1)[0], BASE]], t, { opacity: .2 }) + curve(ps, t, 3); }).join('') + line([14, BASE], [346, BASE], RULE, 2);
    body += word(14, 20, 'one choice per newcomer', { at: 'start', c: BLUE }) + word(346, 20, 'one per link', { at: 'end', c: GOLD });
    // Wider gaps than the drawing holds: the base line is cut in the middle.
    if (d > D) body += line([176, BASE], [184, BASE], PAPER, 5) + [174, 182].map(x => line([x, BASE + 7], [x + 5, BASE - 7], SOFT, 1.8)).join('') + word(180, BASE - 14, 'not to scale');
    for (let k = 2; k <= 9; k++) { const x = spot(k), on = k === m, ps = Array.from({ length: k }, (_, i) => { const a = -Math.PI / 2 + 2 * Math.PI * i / k; return [x + 11 * Math.cos(a), ROW + 11 * Math.sin(a)]; }); body += curve([...ps, ps[0]], on ? INK : SOFT, 1.6, { opacity: on ? 1 : .5 }) + ps.map(p => dot(p, on ? 3 : 2.4, on ? INK : SOFT)).join('') + word(x, ROW + 33, k, { c: on ? INK : '', big: on }); }
    body += dot([spot(m), ROW], 18, 'none', { stroke: INK, strokeWidth: 1.6 }) + Direct.grip([spot(m), ROW], 20);
    show(body + rail(RAIL, v, [[0, 'faint copying'], [1, 'stronger copying']]), m < 5 ? `Up to ${['two', 'three', 'four'][m - 2]} vertices: no difference` : `Up to ${['five', 'six', 'seven', 'eight', 'nine'][m - 5]} vertices: ${d < 9.95 ? d.toFixed(1) : Math.round(d).toLocaleString('en')} widths apart`);
  }
  const to = k => { k = clamp(k, 2, 9); if (k === m) return; m = k; glide([wide], [apart(m, c())], u => draw(u[0]), 350); }, row = p => p[1] > ROW - 28 && p[1] < ROW + 42, pick = p => to(Math.round((p[0] - 40) / 40) + 2);
  sweep(RAIL, () => v, x => { v = x; draw(); }, { tap: p => row(p) ? pick(p) : false, other: p => row(p) ? q => pick(q) : null, enter: () => to(m === 9 ? 2 : m + 1) }); draw();
})();
