// Live picture for "Total variation of Luce permutations": the best score of a finishing order in a fair race and in a biased one, with a cutoff to move. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { BLUE, GOLD, INK, SOFT, line, dot, area, curve, word, show, rail, sweep, clamp } = Pic, P = Race.normal, MAX = 14, X = z => 24 + 312 * (z + 3) / 10, Y = p => 196 - 400 * p, bell = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI); let v = .42, cut = 1.6;
  // With beta = lambda / sqrt(n) the best score is normal with spread 1 in both races, and its mean moves by lambda / (2 sqrt 3).
  const gap = () => v * MAX / (2 * Math.sqrt(3)), pts = (m, a = -3, b = 7) => Array.from({ length: 71 }, (_, i) => { const z = a + (b - a) * i / 70; return [X(z), Y(bell(z - m))]; });
  function draw() {
    const m = gap(), hit = 1 - P(cut - m), miss = 1 - P(cut), best = 2 * P(m / 2) - 1, tail = (k, c) => area([[X(cut), Y(0)], ...pts(k, cut, 7), [X(7), Y(0)]], c, { opacity: .32 });
    show(tail(m, GOLD) + tail(0, BLUE) + line([X(-3), Y(0)], [X(7), Y(0)], SOFT, 1.4) + curve(pts(0), BLUE, 3) + curve(pts(m), GOLD, 3) + word(X(0) - (m < 1.4 ? 34 : 0), Y(.4) - 10, 'fair', { c: BLUE }) + word(X(m) + (m < 1.4 ? 38 : 0), Y(.4) - 10, 'biased', { c: GOLD }) + line([X(cut), Y(.36)], [X(cut), Y(0) + 6], INK, 2.4) + dot([X(cut), Y(0) + 6], 9, INK) + word(clamp(X(cut), 40, 320), 228, 'cutoff')
      + word(24, 254, 'detection minus false alarms:', { at: 'start' }) + word(336, 254, `${(100 * (hit - miss)).toFixed(0)}, best ${(100 * best).toFixed(0)}`, { at: 'end', c: INK }) + rail(282, v, [[0, 'no bias'], [.5, 'bias × √n = 7'], [1, '14']]), `Detects ${(100 * hit).toFixed(0)}%, false alarms ${(100 * miss).toFixed(0)}%`);
  }
  const move = q => { cut = clamp((q[0] - 24) / 312 * 10 - 3, -3, 7); draw(); };
  sweep(282, () => v, u => { v = u; draw(); }, { tap: move, other: p => Math.abs(p[0] - X(cut)) < 30 || p[1] > 190 ? move : null, enter: () => { cut = gap() / 2; draw(); } }); draw();
})();
