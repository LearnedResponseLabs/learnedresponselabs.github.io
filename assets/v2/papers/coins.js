// Live picture for "Gaussian residuals under adaptive observations of independent blocks": watch fair coins one at a time, stop when you like, and see how the final
// score is still spread. Uses the explainer's core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { btns, BLUE, GOLD, INK, SOFT, RULE, PAPER, line, dot, box, curve, area, word, clamp, show, rail, sweep, glide } = Pic, M = 100, L = 22, R = 222, B = 232, MID = 116, U = 3.5, RAIL = 262, px = k => L + (R - L) * k / M, py = s => MID - U * s; let seed = 5, k = 38, told = false, walk;
  // A walk that ends level has no winner, so the next one is taken.
  const toss = () => { for (;; seed++) { const r = Peek.stream(seed); walk = [0]; for (let i = 0; i < M; i++) walk.push(walk[i] + (r() < .5 ? -1 : 1)); if (walk[M]) return; } };
  // The part of the bars that lies off the normal curve with the same mean and spread, comparing each bar with the area under the curve above its base.
  const miss = t => { const sd = Math.sqrt(t.variance), c = t.x.map((x, i) => Peek.Phi((x + .1 - t.mean) / sd) - Peek.Phi((x - .1 - t.mean) / sd)); return (t.p.reduce((s, p, i) => s + Math.abs(p - c[i]), 0) + 1 - c.reduce((s, x) => s + x, 0)) / 2; };
  function draw() {
    const s = walk[k], sign = told ? Math.sign(walk[M]) : 0, t = Peek.total(M, k, s, sign), g = t.variance > 1e-9 ? miss(t) : 0, sd = Math.sqrt(t.variance) * 10, mean = t.mean * 10, tone = told ? GOLD : BLUE, big = Math.max(...t.p, 2 / (sd * 2.5066 || 1)), len = p => 104 * p / big;
    let body = line([L, MID], [R, MID], RULE, 2) + line([B, 14], [B, 218], RULE, 2);
    // Where the rest of the walk will lie, nineteen times in twenty, as the coins left are fair.
    const fan = d => Array.from({ length: 21 }, (_, i) => { const j = k + (M - k) * i / 20; return [px(j), clamp(py(s + d * 1.96 * Math.sqrt(j - k)), 14, 218)]; }); if (k < M) body += area([...fan(1), ...fan(-1).reverse()], SOFT, { opacity: .16 });
    body += curve(walk.slice(0, k + 1).map((y, i) => [px(i), py(y)]), INK, 2.4) + dot([px(k), py(s)], 7, INK, { stroke: PAPER, strokeWidth: 1.6 }) + Direct.grip([px(k), py(s)], 16);
    t.x.forEach((x, i) => { const y = py(x * 10); if (y > 12 && y < 220 && len(t.p[i]) > .4) body += box(B + 1, y - U + .4, len(t.p[i]), 2 * U - .8, tone, { opacity: .55 }); });
    if (sd > .3) { const ps = []; for (let y = mean - 3.4 * sd; y <= mean + 3.4 * sd + 1e-9; y += sd / 10) { const q = py(y); if (q > 10 && q < 222) ps.push([B + 1 + len(2 * Math.exp(-(((y - mean) / sd) ** 2) / 2) / (sd * 2.5066)), q]); } body += curve(ps, INK, 1.8); }
    body += word(L, 24, 'score so far', { at: 'start' }) + word(344, 24, 'final score', { at: 'end' });
    show(body + rail(RAIL, k / M, [[0, 'stop at once'], [1, 'see every coin']]), k > M - 2 ? 'Nothing left to see' : `Off the curve: ${g < .0095 ? (100 * g).toFixed(1) : Math.round(100 * g)}%`, told ? 'Forget who wins' : 'Hear who wins');
  }
  // A tap on the walk goes to that coin. A tap on the bars tells who wins, or takes that back.
  const coin = p => clamp((p[0] - L) / (R - L) * M, 0, M), to = x => { k = Math.round(x); draw(); };
  sweep(RAIL, () => k / M, v => { k = Math.round(v * M); draw(); }, { step: .01, tap: p => { if (p[0] < R + 6) glide([k], [coin(p)], u => to(u[0]), 350); else { told = !told; draw(); } }, other: p => p[0] < R + 6 ? q => to(coin(q)) : null, enter: () => { told = !told; draw(); } });
  btns[0].addEventListener('click', () => { told = !told; draw(); }); btns[1].addEventListener('click', () => { seed++; toss(); draw(); }); toss(); draw();
})();
