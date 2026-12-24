// Live picture for "The Mullet Transform": two observers among eight places report on one hidden plane. Blue's report is the same all along one line of planes, and
// gold's report picks out the planes that fit both. Each report counts only up to a projective change of its line, so both are drawn balanced on a ring.
// Uses mullet-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { btns, BLUE, GOLD, INK, SOFT, RULE, PAPER, line, dot, curve, area, word, clamp, show, rail, sweep } = Pic, { z, plane, seen, walls, still } = Mullet, TAU = 2 * Math.PI, RAIL = 260, FLOOR = 230, HIGH = 54;
  const eight = Mullet.example(), at = x => plane(eight, x), HOME = eight.home, EYE = [64, 74], BR = [186, 74], GR = [296, 74], turn = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
  const blue = Mullet.balance(Mullet.real(still(seen(at(HOME), 0)))), dots = (x, k) => Mullet.balance(Mullet.marks(seen(at(x), k))), goal = [], memo = [];
  for (let k = 1; k < 8; k++) { const d = dots(HOME, k), a = Math.PI / 2 - Math.atan2(d[1][1], d[1][0]); goal[k] = d.map(p => turn(p, a)); }
  // Gold's points, turned to lie as near their targets as they can, and how far off they still are.
  function fit(x, k) { const d = dots(x, k), g = goal[k], c = d.reduce((s, p, i) => [s[0] + p[0] * g[i][0] + p[1] * g[i][1], s[1] + p[0] * g[i][1] - p[1] * g[i][0]], [0, 0]), q = d.map(p => turn(p, Math.atan2(c[1], c[0]))); return { q, off: Math.sqrt(q.reduce((s, p, i) => s + (p[0] - g[i][0]) ** 2 + (p[1] - g[i][1]) ** 2, 0) / 8) }; }
  const zeros = k => k === 5 ? eight.four : [HOME], lift = o => FLOOR - HIGH * Math.min(1, o / 1.4) ** .45, X = x => 36 + 288 * x;
  const shape = k => memo[k] ??= [...Array.from({ length: 241 }, (_, i) => i / 240), ...zeros(k)].sort((a, b) => a - b).map(x => [X(x), lift(fit(x, k).off)]);
  let x = .47, k = 3;
  function draw() {
    const { q, off } = fit(x, k), hit = zeros(k).some(u => Math.abs(u - x) < 1e-9), place = j => { const a = -Math.PI / 2 + j * TAU / 8; return [EYE[0] + 50 * Math.cos(a), EYE[1] + 50 * Math.sin(a)]; }, on = (c, p, r) => [c[0] + r * p[0], c[1] - r * p[1]];
    // The hidden plane, a tile that turns as the plane changes.
    const s = TAU * x, tile = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [EYE[0] + 15 * (a * Math.cos(s) + b * .35 * Math.sin(s)), EYE[1] + 15 * (b * .75 + a * .35 * Math.sin(s))]);
    let body = line(place(0), EYE, BLUE, 2, { opacity: .5 }) + line(place(k), EYE, GOLD, 2, { opacity: .5 }) + area(tile, SOFT, { opacity: .55 }); for (let j = 0; j < 8; j++) body += dot(place(j), 3.5, SOFT);
    body += dot(place(0), 9, BLUE) + dot(place(k), 9, GOLD) + Direct.grip(place(k), 16);
    body += dot(BR, 42, 'none', { stroke: RULE, strokeWidth: 2 }) + blue.map(p => dot(on(BR, p, 42), 5, BLUE)).join('') + dot(GR, 48, 'none', { stroke: RULE, strokeWidth: 2 }) + goal[k].map(p => dot(on(GR, p, 48), 8, 'none', { stroke: GOLD, strokeWidth: 1.6 })).join('') + q.map(p => dot(on(GR, p, 48), 4.4, hit ? GOLD : INK)).join('');
    body += word(EYE[0], 148, `${k} place${k > 1 ? 's' : ''} on`) + word(BR[0], 148, 'blue’s report') + word(GR[0], 148, 'gold’s report') + line([36, FLOOR], [324, FLOOR], RULE, 2) + curve(shape(k), GOLD, 2.6) + zeros(k).map(u => dot([X(u), FLOOR], 5.5, PAPER, { stroke: GOLD, strokeWidth: 2 })).join('') + line([X(x), lift(off)], [X(x), RAIL], BLUE, 1.4, { opacity: .6 }) + dot([X(x), lift(off)], 6, hit ? GOLD : INK, { stroke: PAPER, strokeWidth: 1.5 });
    show(body + rail(RAIL, x, [[.5, 'planes that give blue’s report']]), hit ? (k === 5 ? 'Both reports fit: one of 4 planes' : 'Both reports fit: the only plane') : 'Only blue’s report fits', k === 5 ? 'Another place' : 'Five places on');
  }
  const set = v => { x = zeros(k).find(u => Math.abs(u - v) < .011) ?? v; draw(); }, round = p => p[1] < 156 && p[0] < 126, pick = p => { const j = Math.round((Math.atan2(p[1] - EYE[1], p[0] - EYE[0]) + Math.PI / 2) / TAU * 8 + 8) % 8 || (p[0] < EYE[0] ? 7 : 1); if (j !== k) { k = j; draw(); } };
  sweep(RAIL, () => x, set, { other: p => round(p) ? q => pick(q) : null, tap: p => round(p) ? pick(p) : false, enter: () => { k = k % 7 + 1; draw(); }, step: .0125 });
  btns[0].addEventListener('click', () => { k = k === 5 ? 3 : 5; draw(); }); draw();
})();
