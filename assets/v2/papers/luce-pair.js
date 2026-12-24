// Live picture for "Cycle correlations in the critical window": move two runners apart and see how often they share a loop. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { BLUE, GOLD, INK, SOFT, RULE, line, dot, curve, word, show, rail, sweep, clamp, glide } = Pic, N = 300, M = 260, X = u => 40 + 284 * u, Y = p => 222 - 260 * p; let v = .34, at = [.3, .62], last = -1, seen = [];
  const clocks = Array.from({ length: M }, (_, k) => Race.clocks(N, k + 7)), TAU = () => 5 * v * v, law = d => .5 * Math.exp(-2 * TAU() * d);
  // Counts of shared loops in simulated races, at a few distances. The slope comes from tau = 6 kappa^2/pi^2 and kappa^2 = n d^2.
  function races() { if (last === v) return; last = v; const d = Math.sqrt(TAU() * Math.PI ** 2 / 6 / N), L = clocks.map(y => Race.loops(Race.places(y, d)).loop); seen = [.05, .12, .2, .3, .4, .5, .6, .7, .8, .9].map(g => { let c = 0, m = 0; for (const l of L) for (let x = 6; x + g * N < N - 5; x += 7) { m++; if (l[x] === l[Math.round(x + g * N)]) c++; } return [X(g), Y(c / m)]; }); }
  function draw() {
    races(); const d = Math.abs(at[1] - at[0]), p = law(d);
    show(line([X(0), 40], [X(1), 40], RULE, 6, { strokeLinecap: 'round' }) + line([X(at[0]), 40], [X(at[1]), 40], INK, 3) + at.map((u, i) => dot([X(u), 40], 11, i ? GOLD : BLUE)).join('') + word(X(0), 18, 'fastest', { at: 'start' }) + word(X(1), 18, 'slowest', { at: 'end' })
      + line([X(0), Y(0)], [X(1), Y(0)], SOFT, 1.4) + line([X(0), Y(0)], [X(0), Y(.54)], SOFT, 1.4) + line([X(0), Y(.5)], [X(1), Y(.5)], SOFT, 1.4, { strokeDasharray: '4 5' }) + word(X(1), Y(.5) - 8, 'no bias: 50%', { at: 'end' }) + word(X(1), 243, 'distance between them', { at: 'end' })
      + curve(Array.from({ length: 61 }, (_, i) => [X(i / 60), Y(law(i / 60))]), BLUE, 3) + seen.map(q => dot(q, 3.2, SOFT)).join('') + line([X(d), Y(0)], [X(d), Y(p)], INK, 1.4, { strokeDasharray: '3 4' }) + dot([X(d), Y(p)], 8, INK) + rail(278, v, [[0, 'no bias'], [1, 'more bias']]), `They share a loop in ${p < .01 ? '<1' : (100 * p).toFixed(0)}% of large races`);
  }
  // The first two work the runners, one at a time. The third works the chart, whose axis is the distance between them.
  const place = q => clamp((q[0] - 40) / 284, 0, 1), move = i => q => { at[i] = place(q); draw(); }, near = p => Math.abs(p[0] - X(at[0])) < Math.abs(p[0] - X(at[1])) ? 0 : 1, part = g => { const m = clamp((at[0] + at[1]) / 2, g / 2, 1 - g / 2), s = at[0] < at[1] ? 1 : -1; at = [m - s * g / 2, m + s * g / 2]; draw(); };
  sweep(278, () => v, u => { v = u; draw(); }, { hold: p => at.some(u => Math.hypot(X(u) - p[0], 40 - p[1]) < 26), tap: p => p[1] < 66 ? move(near(p))(p) : glide([Math.abs(at[1] - at[0])], [place(p)], u => part(u[0]), 350), enter: () => { at = [at[1], at[0]]; at[0] = clamp(at[0] === 1 ? .1 : at[0] + .1, 0, 1); draw(); },
    other: p => p[1] < 66 ? move(near(p)) : q => part(place(q)) }); draw();
})();
