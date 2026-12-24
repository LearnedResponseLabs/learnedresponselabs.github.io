// Live picture for "Choosing the Third Reading". A hidden curve is read at 1 and 2 and at a third setting that you drag; a rival curve through the same three points is drawn while one exists.
// SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  // The mathematics. With shares b (of the total) and d (of the squares), the reading at factor t is the first reading R0 times G(t).
  const G = (t, b, d) => (1 + (t - 1) * b) ** 2 / (1 + (t * t - 1) * d);
  // The only other pair (b, d) with the same readings at 1, 2 and s, from the quadratic of Section 2.
  function rival(b, d, s) { const r = G(2, b, d), h = G(s, b, d), a = 3 * r * (s - 1) ** 2 - h * (s * s - 1), p = 3 * r * (s - 1) * (2 - s); if (Math.abs(a) < 1e-12) return null; const x = -2 * p / a - 1 - b; return [x - 1, (x * x - r) / (3 * r)]; }
  // Which pairs come from a positive plane with three rows, when any number of columns is allowed (Section 5): 1 < B and 1 < A < 2B + 1.
  function plane(R0, b, d) { if (!(b > 0 && b < 1 && d > 0 && d < 1)) return false; const A = R0 * b * b / d, B = R0 * (1 - b) ** 2 / (1 - d); return A > 1 && B > 1 && A < 2 * B + 1; }
  const rule = (b, d) => 16 * G(2, b, d) <= 15 ? 14 : 1 / 7;
  const HIDDEN = [[6, .6, .6], [6, .3, .2], [5, .6, .55], [4, .4, .32]];
  if (typeof module === 'object') { module.exports = { G, rival, plane, rule, HIDDEN }; return; }

  const { svg, btns, BLUE, GOLD, INK, SOFT, RULE, line, dot, curve, word, clamp, show, keys } = Pic;
  const X0 = 30, W = 312, LO = Math.log2(1 / 16), HI = 4, x = t => X0 + (Math.log2(t) - LO) / (HI - LO) * W; let which = 0, s = 1 / 5;
  const frac = t => t >= 1 ? '×' + (t < 9.95 ? t.toFixed(1).replace('.0', '') : Math.round(t)) : '÷' + (1 / t < 9.95 ? (1 / t).toFixed(1).replace('.0', '') : Math.round(1 / t));
  function draw() {
    const [R0, b, d] = HIDDEN[which], T = Array.from({ length: 81 }, (_, i) => 2 ** (LO + (HI - LO) * i / 80)), o = rival(b, d, s), two = o && plane(R0, ...o), best = rule(b, d), vals = T.map(t => G(t, b, d)), hi = Math.max(...vals, two ? Math.max(...T.map(t => G(t, ...o))) : 0), lo = Math.min(...vals), top = Math.max(1.14, hi * 1.04), base = Math.min(.5, lo * .9), y = v => 214 - (v - base) / (top - base) * 176, at = t => [x(t), y(G(t, b, d))], spot = at(s);
    show(line([X0 - 8, 224], [X0 + W + 6, 224], SOFT, 1.4) + [1 / 16, 1 / 4, 1, 4, 16].map(t => line([x(t), 220], [x(t), 228], SOFT, 1.4) + word(x(t), 246, frac(t))).join('') + word(180, 268, 'factor on one column')
      + line([x(best), 26], [x(best), 224], RULE, 9) + word(clamp(x(best), 44, 316), 20, 'rule: ' + frac(best))
      + (two ? curve(T.map(t => [x(t), y(G(t, ...o))]), GOLD, 3, { strokeDasharray: '8 6' }) : '') + curve(T.map(at), BLUE, 3.4)
      + line([spot[0], spot[1]], [spot[0], 224], INK, 1.4, { strokeDasharray: '3 4' }) + dot(at(1), 6.5) + dot(at(2), 6.5) + dot(spot, 9, INK) + dot([spot[0], 224], 6, INK) + Direct.grip(spot, 19) + word(clamp(spot[0], 34, 326), spot[1] - 17 < 34 ? spot[1] + 30 : spot[1] - 17, frac(s), { big: true, halo: true }),
    two ? 'Two curves fit all three' : 'Only one curve fits', 'Another plane');
  }
  const move = v => { s = 2 ** clamp(v, LO, HI); for (const t of [1, 2]) if (Math.abs(Math.log2(s / t)) < .16) s = t * 2 ** (s < t ? -.16 : .16); draw(); }, next = () => { which = (which + 1) % HIDDEN.length; draw(); };
  btns[0].addEventListener('click', next);
  Direct.on(svg, { grab: Pic.held, drag: p => { const off = Math.abs(p[0] - x(s)) < 26 ? x(s) - p[0] : 0; return q => move(LO + (q[0] + off - X0) / W * (HI - LO)); } });
  keys({ ArrowLeft: () => { const t = Math.log2(s); move(Math.abs(t - .16) < .01 ? -.16 : Math.abs(t - 1.16) < .01 ? .84 : t - .1); }, ArrowRight: () => { const t = Math.log2(s); move(Math.abs(t + .16) < .01 ? .16 : Math.abs(t - .84) < .01 ? 1.16 : t + .1); }, Enter: next });
  draw();
})();
