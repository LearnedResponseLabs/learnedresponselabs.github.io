// Live picture for "Weighted Pluecker stability": five weights to pull, and a cloud of planes that never falls below a line through the corner.
// Uses the tested mathematics of weights-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, btns, BLUE, GOLD, INK, SOFT, RULE, PAPER, line, dot, area, arrow, word, clamp, show, keys, glide, stop } = Pic, W = Weights, N = 5, FLATTEST = W.best(Array(N).fill(1)).floor.toFixed(3);
  let s = 11, u = [0, 0, 1.1, 0, -.7], pick = 2, near = null, held = false; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  const planes = Array.from({ length: 330 }, () => Array.from({ length: N }, () => [.2 + rnd(), Math.PI * rnd()]).sort((a, b) => a[1] - b[1]).map(([r, a]) => [r * Math.cos(a), r * Math.sin(a)]));
  const X = v => 26 + 176 * v, Y = v => 206 - 170 * v, C = i => 60 + 60 * i, H = v => 300 - 14 * v, O = [284, 176];
  function draw() {
    const b = W.best(u.map(v => 2 ** v)), pts = planes.map(V => W.compare(V, b)), at = pts.map(p => [X(p.changed), Y(p.lost)]), f = b.floor, even = u.every(v => v === u[0]);
    const fan = (V, c, w, o) => { const top = Math.max(...V.map(v => Math.hypot(...v))); return V.map(v => arrow(O, [O[0] + 66 * v[0] / top, O[1] - 66 * v[1] / top], c, w, o)).join(''); };
    show(area([[X(0), Y(0)], [X(1), Y(f)], [X(1), Y(0)]], `color-mix(in srgb, ${BLUE} 14%, ${PAPER})`) + line([X(0), Y(0)], [X(0), Y(1)], SOFT, 1.4) + line([X(0), Y(0)], [X(1), Y(0)], SOFT, 1.4) + at.map((p, i) => dot(p, 1.9, SOFT, { opacity: .6 })).join('') + line([X(0), Y(0)], [X(1), Y(f)], BLUE, 3)
      + word(X(.97), Y(.09), 'no plane here', { at: 'end' }) + word(X(0) - 4, 24, 'loss', { at: 'start' }) + word(X(1), 226, 'change in the plane', { at: 'end' }) + (near !== null ? dot(at[near], 7, GOLD) : '')
      + word(O[0], 24, 'best plane') + fan(b.V, INK, 3) + (near !== null ? fan(planes[near], GOLD, 2.4, { opacity: .85 }) + word(O[0], 198, 'your dot', { c: GOLD }) : '')
      + line([34, H(0)], [326, H(0)], RULE, 1.4, { strokeDasharray: '4 5' }) + word(20, H(3) + 5, '×8') + word(20, H(-3) + 5, '÷8') + u.map((v, i) => line([C(i), H(3)], [C(i), H(-3)], RULE, 5, { strokeLinecap: 'round' }) + line([C(i), H(0)], [C(i), H(v)], BLUE, 5) + dot([C(i), H(v)], i === pick ? 9.5 : 8, v ? BLUE : SOFT) + word(C(i), 366, i + 1)).join('') + word(180, 250, 'weights') + (held ? '' : Direct.grip([C(pick), H(u[pick])], 18)),
    even ? `Equal weights: slope ≈ ${f.toFixed(3)}` : `Slope ≈ ${f.toFixed(3)}. The flattest is ${FLATTEST}`);
  }
  const pull = (i, v) => { v = clamp(v, -3, 3); u[i] = Math.abs(v) < .13 ? 0 : v; draw(); };
  const choose = p => { const b = W.best(u.map(v => 2 ** v)); near = Direct.nearest(planes.map((V, i) => { const c = W.compare(V, b); return { i, at: [X(c.changed), Y(c.lost)] }; }), p).i; draw(); };
  Direct.on(svg, { grab: p => u.some((v, i) => Math.hypot(C(i) - p[0], H(v) - p[1]) < 24), tap: p => { if (p[1] < 236) return choose(p); pick = clamp(Math.round((p[0] - 60) / 60), 0, 4); const w = u.slice(); w[pick] = clamp((300 - p[1]) / 14, -3, 3); glide(u, w, v => { u = v.slice(); draw(); }, 260); },
    drag: p => { if (p[1] < 236) return choose; const i = clamp(Math.round((p[0] - 60) / 60), 0, 4), off = Math.abs(p[1] - H(u[i])) < 24 ? H(u[i]) - p[1] : 0; return q => { stop(); pick = i; held = true; pull(i, (300 - q[1] - off) / 14); }; }, end: () => { held = false; } });
  keys({ ArrowLeft: () => { pick = (pick + 4) % 5; draw(); }, ArrowRight: () => { pick = (pick + 1) % 5; draw(); }, ArrowUp: () => pull(pick, u[pick] + .25), ArrowDown: () => pull(pick, u[pick] - .25), Enter: () => btns[0].click() });
  btns[0].addEventListener('click', () => glide(u, [0, 0, 0, 0, 0], v => { u = v.slice(); draw(); })); draw();
})();
