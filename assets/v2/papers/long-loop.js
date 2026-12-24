// Live picture for "Extreme cycles": the longest loop of a race among 60,000 runners, and a glass to look along its stretch. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { btns, GOLD, INK, SOFT, RULE, line, box, word, show, keys, clamp, svg } = Pic, N = 60000, D = .08, BINS = 44, SEE = 72, W = 320, X = 20; let seed = 3, lo, hi, own, u = .3, fill;
  function run() { const { loop, size } = Race.loops(Race.places(Race.clocks(N, seed), D)), k = size.indexOf(Math.max(...size)); lo = N; hi = 0; loop.forEach((l, i) => { if (l === k) { lo = Math.min(lo, i); hi = Math.max(hi, i); } }); own = Array.from({ length: hi - lo + 1 }, (_, i) => loop[lo + i] === k); fill = size[k] / own.length; }
  function draw() {
    const n = own.length, wide = n / BINS, at = Math.round(u * (n - SEE)), a = X + W * at / n, b = X + W * (at + SEE) / n, H = 104, Y = 164;
    show(line([X, 26], [X + W, 26], RULE, 5, { strokeLinecap: 'round' }) + box(X + W * lo / N, 19, Math.max(5, W * n / N), 14, GOLD) + word(X, 50, '60,000 runners', { at: 'start' }) + word(X + W, 50, `the stretch: ${n.toLocaleString('en-US')} labels`, { at: 'end' })
      + Array.from({ length: BINS }, (_, i) => { const s = own.slice(Math.round(i * wide), Math.round((i + 1) * wide)), f = s.filter(Boolean).length / s.length; return box(X + W * i / BINS, Y - H, W / BINS - 1.2, H, RULE, { opacity: .55 }) + box(X + W * i / BINS, Y - H * f, W / BINS - 1.2, H * f, GOLD, { opacity: .8 }); }).join('') + line([X, Y - H * .715], [X + W, Y - H * .715], INK, 1.8, { strokeDasharray: '5 5' })
      + box(a, Y - H - 4, Math.max(6, b - a), H + 8, 'none', { stroke: INK, strokeWidth: 2.4 }) + Direct.grip([(a + b) / 2, Y - 20], 18) + line([a, Y + 4], [X, 196], SOFT, 1.2) + line([b, Y + 4], [X + W, 196], SOFT, 1.2)
      + own.slice(at, at + SEE).map((v, i) => { const x = X + W * (i + .5) / SEE; return v ? line([x, 198], [x, 232], GOLD, 3) : line([x, 222], [x, 232], SOFT, 1.6); }).join('') + word(X, 252, 'tall: in the loop', { at: 'start', c: GOLD }) + word(X + W, 252, 'dashed line: 71.5%', { at: 'end' }), `This loop fills ${(100 * fill).toFixed(1)}% of its stretch`);
  }
  const put = v => { u = clamp(v, 0, 1); draw(); }; Direct.on(svg, { grab: Pic.held, drag: () => q => put((q[0] - X) / W) }); keys({ ArrowLeft: () => put(u - .03), ArrowRight: () => put(u + .03), Enter: () => btns[0].click() });
  btns[0].addEventListener('click', () => { seed++; run(); draw(); }); run(); draw();
})();
