// Live picture for "Openness and singularities of rank-two critical varieties": four arrows end on the curve x^2 + bxy + y^2 = 1, and two of them are asked to
// land on the axes. Uses the explainer's core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, btns, BLUE, GOLD, SOFT, RULE, line, dot, curve, arrow, clamp, show, rail, keys, glide, stop } = Pic;
  const O = [180, 128], U = 58, FAR = 2.05, RAIL = 280, at = ([x, y]) => [O[0] + U * x, O[1] - U * y]; let c = 1.6, d = -.7, s = .34, hold = 0;
  const bend = () => 6 * 10 ** (2.6 * s), one = v => Math.abs(Math.abs(v) - 1) < 1e-9;
  function draw() {
    const B = bend(), [, , p, q] = Four.columns(c, d, B), both = one(c) && one(d), ring = (z, k) => dot(at(z), 11, 'none', { stroke: GOLD, strokeWidth: 2.4, strokeDasharray: one(k ? d : c) ? '' : '4 3.5' });
    let body = line(at([-2.2, 0]), at([2.2, 0]), RULE, 2) + line(at([0, -2.05]), at([0, 2.05]), RULE, 2);
    // The four places at length 1.
    body += [[1, 0], [-1, 0], [0, 1], [0, -1]].map(z => dot(at(z), 3.5, SOFT)).join('');
    const ps = Four.branch(B, FAR); for (const g of [1, -1]) body += curve(ps.map(([x, y]) => at([g * x, g * y])), BLUE, 2.6, { opacity: .8 });
    body += arrow(O, at([1, 0]), SOFT, 3) + arrow(O, at([0, 1]), SOFT, 3) + arrow(O, at(p), GOLD, 3.6) + arrow(O, at(q), GOLD, 3.6) + ring([c, 0], 0) + ring([0, d], 1) + Direct.grip(at(hold ? [0, d] : [c, 0]), 17);
    show(body + rail(RAIL, s, [[0, 'loose'], [1, 'squeezed']]), both ? 'Reached exactly: one of the four' : `Off by ${Four.gap(c, d, B).toPrecision(2)}, never quite there`, both ? 'Other lengths' : 'Both to length 1');
  }
  const snap = v => { const a = clamp(Math.abs(v), .5, 1.9), g = v < 0 ? -1 : 1; return g * (Math.abs(a - 1) < .07 ? 1 : a); }, low = p => p[1] > RAIL - 24;
  const put = p => { if (hold) d = snap((O[1] - p[1]) / U); else c = snap((p[0] - O[0]) / U); draw(); }, take = p => { hold = Direct.gap(p, at([0, d]), at([0, 0])) < Direct.gap(p, at([c, 0]), at([0, 0])) || Math.abs(p[1] - O[1]) > Math.abs(p[0] - O[0]) ? 1 : 0; const r = at(hold ? [0, d] : [c, 0]); return Math.hypot(r[0] - p[0], r[1] - p[1]) < 30 ? [r[0] - p[0], r[1] - p[1]] : [0, 0]; };
  Direct.on(svg, { grab: p => Pic.held(p) || [[c, 0], [0, d]].some(v => Math.hypot(p[0] - at(v)[0], p[1] - at(v)[1]) < 26),
    tap: p => { if (low(p)) glide([s], [clamp((p[0] - 36) / 288, 0, 1)], v => { s = v[0]; draw(); }, 350); else { take(p); put(p); } },
    drag: p => { if (low(p)) { const off = Math.abs(p[0] - 36 - 288 * s) < 26 ? 36 + 288 * s - p[0] : 0; return q => { stop(); s = clamp((q[0] + off - 36) / 288, 0, 1); draw(); }; } const o = take(p); return q => { stop(); put([q[0] + o[0], q[1] + o[1]]); }; } });
  const by = v => { stop(); s = clamp(s + v, 0, 1); draw(); }, move = v => { stop(); if (hold) d = snap(d + v); else c = snap(c + v); draw(); };
  keys({ ArrowLeft: () => by(-.03), ArrowRight: () => by(.03), ArrowUp: () => move(.1), ArrowDown: () => move(-.1), Enter: () => { hold = 1 - hold; draw(); } });
  btns[0].addEventListener('click', () => { const to = one(c) && one(d) ? [1.6 * Math.sign(c), .7 * Math.sign(d)] : [Math.sign(c), Math.sign(d)]; glide([c, d], to, v => { [c, d] = v; draw(); }, 600); }); draw();
})();
