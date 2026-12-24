// Live picture for "Two excluded minors": six points stand for six arrows. Raise the weight on three of them and point 0 lands on a line that nobody asked for.
// Uses the tested mathematics of the longer explainer (explainers/two-minors/core.js). SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, BLUE, GOLD, INK, SOFT, RULE, line, dot, area, word, clamp, show, keys } = Pic, corner = { 1: [66, 196], 3: [180, 30], 5: [294, 196] }, LO = 1, HI = 5, X = a => 36 + 288 * (a - LO) / (HI - LO), K = Six.T.findIndex(t => t.join() === '0,1,5');
  let a = 1.4, q = null, frame = 0;
  function draw() {
    const r = Six.best('P', a, q); q = r.q; const P = Six.place(q, corner), vol = Six.coordinates(q, a)[K], on = q.z < 1e-7;
    show(area([P[0], P[1], P[5]], GOLD, { opacity: .24 }) + line(P[1], P[5], on ? GOLD : SOFT, on ? 5 : 1.6, on ? {} : { strokeDasharray: '4 6' }) + line(P[3], P[5], RULE, 1.4) + line(P[1], P[3], BLUE, 4) + P.map((p, i) => { const big = i > 1 && i < 5; return dot(p, big ? 4 + 2.6 * Math.sqrt(a) : 7, i ? INK : GOLD) + (i === 0 ? word(p[0], p[1] + 27, 0) : i === 3 ? word(p[0] + 24, p[1] + 5, 3) : i === 1 ? word(p[0] - 19, p[1] + 5, 1) : i === 5 ? word(p[0] + 19, p[1] + 5, 5) : word(p[0] + (i === 2 ? -20 : 20), p[1] - 2, i)); }).join('')
      + line([X(LO), 312], [X(HI), 312], RULE, 6, { strokeLinecap: 'round' }) + line([X(LO), 312], [X(a), 312], BLUE, 6, { strokeLinecap: 'round' }) + dot([X(a), 312], 10, BLUE) + Direct.grip([X(a), 312], 18) + word(clamp(X(a), 36, 324), 292, '×' + a.toFixed(1), { big: true }) + word(X(LO), 340, '×1') + word(X(HI), 340, '×5') + word(180, 340, 'weight on 2, 3 and 4'),
    on ? 'Box 0, 1, 5 has gone flat' : `Box 0, 1, 5 has size ${vol.toFixed(3)}`);
  }
  const put = v => { Pic.stop(); a = clamp(v, LO, HI); cancelAnimationFrame(frame); frame = requestAnimationFrame(draw); };
  Direct.on(svg, { grab: Pic.held, drag: p => { const from = a, near = p[1] > 270; return u => put(near ? LO + (u[0] - 36) / 288 * (HI - LO) : from + (u[0] - p[0]) / 288 * (HI - LO)); }, tap: p => { const to = p[1] > 270 ? LO + (p[0] - 36) / 288 * (HI - LO) : a > 4.5 ? 1 : 5; Pic.glide([a], [clamp(to, LO, HI)], v => { a = v[0]; draw(); }, 900); } });
  keys({ ArrowLeft: () => put(a - .1), ArrowRight: () => put(a + .1), Enter: () => Pic.glide([a], [a > 4.5 ? 1 : 5], v => { a = v[0]; draw(); }, 1400) }); draw();
})();
