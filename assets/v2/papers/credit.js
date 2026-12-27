// Live picture for "When Does One Mistake Earn Credit?": what the best test pays for a report, by the number of bits reported and the mistakes in it.
// Uses credit-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { BLUE, GOLD, RULE, PAPER, line, dot, box, word, clamp, show, rail, sweep, glider } = Pic, own = glider(), { game, partial } = Credit, RAIL = 262, FLOOR = 212, UNIT = 60, NX = k => 84 + 33 * (k - 1); let n = 8, v = .16, goal = game(8, .79), h = goal;
  function draw() {
    const W = 232 / (n + 1), w = Math.min(30, W - 5), x = k => 104 + W * (k + .5); let body = word(14, 27, 'bits', { at: 'start' });
    for (let k = 1; k <= 8; k++) body += (k === n ? dot([NX(k), 22], 13, BLUE) : '') + word(NX(k), 27, k, k === n ? { c: PAPER, big: true } : {});
    body += ['no mistake', '1 mistake', '2 mistakes'].map((s, i) => word(14, FLOOR - UNIT * i - 24, s, { at: 'start' }) + (i ? line([14, FLOOR - UNIT * i], [340, FLOOR - UNIT * i], RULE, 1.4) : '')).join('') + line([14, FLOOR], [340, FLOOR], RULE, 2);
    h.forEach((t, k) => { for (let i = 0; i < 3; i++) { const u = clamp(t - i, 0, 1); if (u > 0) body += box(x(k) - w / 2, FLOOR - UNIT * (i + u) + (i ? 0 : 0), w, UNIT * u - (i ? 1.4 : 0), i && u < 1 - 1e-9 ? GOLD : BLUE, { rx: 2 }); } body += word(x(k), FLOOR + 17, k); });
    const c = partial(goal), q = Math.round(75 + 25 * v); show(body + rail(RAIL, v, [[0, 'claims 75%'], [1, 'claims 100%']]), `${n} bit${n === 1 ? '' : 's'}: ${c ? c : 'no'} part payment${c === 1 ? '' : 's'} for mistakes`);
  }
  const settle = () => { const g = game(n, .75 + .25 * v); if (g === goal) return draw(); const from = g.length === h.length ? h : g.map((_, i) => h[i + h.length - g.length] ?? 0); goal = g; own.glide(from, g, u => { h = u; draw(); }, 220); }, high = p => p[1] < 46, pick = p => { const k = clamp(Math.round((p[0] - 84) / 33) + 1, 1, 8); if (k !== n) { n = k; settle(); } };
  sweep(RAIL, () => v, u => { v = u; settle(); }, { tap: p => high(p) ? pick(p) : false, other: p => high(p) ? q => pick(q) : null, enter: () => { n = n % 8 + 1; settle(); }, step: .02 }); settle();
})();
