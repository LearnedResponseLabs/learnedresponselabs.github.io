// Live picture for "Cycles of Luce permutations": one race as dots, the longest loops of thirty races, and the bias to drag. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { btns, BLUE, GOLD, INK, RULE, line, box, word, show, rail, sweep } = Pic, N = 300, M = 30, S = 206, X = 16, Y = 14; let v = .3, seed = 1;
  // The middle of the rail is a bias of the size of the square root of n.
  const beta = u => Math.sqrt(N) * 2 ** (10 * (u - .5)), pct = x => Math.round(100 * x) + '%'; let C = [];
  const deal = () => { C = Array.from({ length: M }, (_, k) => Race.clocks(N, seed * 1000 + k)); };
  function draw() {
    const d = beta(v) / N, first = Race.places(C[0], d), { loop, size } = Race.loops(first), big = size.indexOf(Math.max(...size)), top = C.map((y, k) => Math.max(...(k ? Race.loops(Race.places(y, d)).size : size)) / N), mean = top.reduce((a, b) => a + b) / M; let blue = '', gold = '';
    first.forEach((p, i) => { const s = `M${(X + i / N * S).toFixed(1)} ${(Y + S - p / N * S).toFixed(1)}h.01`; if (loop[i] === big) gold += s; else blue += s; });
    show(box(X, Y, S, S, 'none', { stroke: RULE, strokeWidth: 1.5 }) + `<path d="${blue}" stroke="${BLUE}" stroke-width="3" stroke-linecap="round" opacity=".55"/><path d="${gold}" stroke="${GOLD}" stroke-width="4.6" stroke-linecap="round"/>` + word(X + S / 2, 240, 'runner') + `<g transform="translate(${X - 4} ${Y + S / 2}) rotate(-90)">${word(0, 0, 'place')}</g>`
      + top.map((s, k) => box(244, Y + k * S / M, 100, S / M - 1.6, RULE) + box(244, Y + k * S / M, 100 * s, S / M - 1.6, GOLD, { opacity: k ? .6 : 1 })).join('') + line([306.2, Y - 5], [306.2, Y + S + 5], INK, 1.8) + word(294, 240, 'fair races: 62%') + rail(272, v, [[0, 'less bias'], [.5, 'β = √n'], [1, 'more bias']]), `Longest loops: ${pct(mean)} on average`);
  }
  sweep(272, () => v, u => { v = u; draw(); }, { tap: () => btns[0].click(), enter: () => btns[0].click() }); btns[0].addEventListener('click', () => { seed++; deal(); draw(); }); deal(); draw();
})();
