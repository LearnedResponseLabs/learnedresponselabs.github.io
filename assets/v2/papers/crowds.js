// Live picture for "What one observation can recover": two crowds of lines, one random dot from each line. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  // The best chance of telling two crowds apart from one dot. Lines have slope a or b and start uniformly between 0 and w. Heights wrap at 1.
  function guess(a, b, w, K = 400) { let s = 0; for (let k = 0; k < K; k++) { const d = Math.abs(a - b) * (k + .5) / K; s += 1 - (Math.max(0, w - d) + Math.max(0, w - (1 - d))) / w; } return .5 + s / K / 2; }
  if (typeof module === 'object') { module.exports = { guess }; return; }
  const { btns, BLUE, GOLD, INK, RULE, line, box, word, show, rail, sweep, clamp } = Pic, S = 156, Y = 12, X0 = [14, 190], N = 430; let v = .38, a = [.12, .86], rnd = Race.rng(11), D;
  const deal = () => { D = [0, 1].map(() => Array.from({ length: N }, () => [rnd(), rnd()])); }, frac = x => x - Math.floor(x), wide = () => .1 + .9 * v;
  // One line from starting height b, cut where it wraps from the top to the bottom.
  const thread = (x, s, b, c) => { const cut = s > 0 ? (1 - b) / s : 2, P = (u, y) => [x + S * u, Y + S - S * y]; return cut >= 1 ? line(P(0, b), P(1, b + s), c, 1.6) : line(P(0, b), P(cut, 1), c, 1.6) + line(P(cut, 0), P(1, b + s - 1), c, 1.6); };
  function draw() {
    const w = wide(), g = guess(a[0], a[1], w), art = [0, 1].map(k => { const c = k ? GOLD : BLUE, x = X0[k]; let d = ''; for (const [u, b] of D[k]) d += `M${(x + S * u).toFixed(1)} ${(Y + S - S * frac(a[k] * u + w * b)).toFixed(1)}h.01`; return box(x, Y, S, S, 'none', { stroke: RULE, strokeWidth: 1.5 }) + `<path d="${d}" stroke="${c}" stroke-width="3" stroke-linecap="round" opacity=".62"/>` + [.08, .5, .93].map(b => thread(x, a[k], w * b, INK)).join('') + line([x - 4, Y + S], [x - 4, Y + S - S * w], c, 5, { strokeLinecap: 'round' }) + word(x + S / 2, 190, `slope ${a[k].toFixed(2)}`, { c }); }).join('');
    show(art + rail(218, v, [[0, 'low starts'], [.4 / .9, 'lower half'], [1, 'any height']]), a[0] === a[1] ? 'Equal slopes: nothing to tell apart' : w < 1 ? `Best guess from one dot: about ${(100 * g).toFixed(0)}%` : 'One dot tells you nothing: 50%');
  }
  sweep(218, () => v, u => { v = Math.abs(u - .4 / .9) < .012 ? .4 / .9 : u; draw(); }, { other: p => { if (p[1] > 196) return null; const k = p[0] < 180 ? 0 : 1, from = a[k]; return q => { a[k] = clamp(from + (q[0] - p[0]) / S, 0, .99); draw(); }; }, tap: p => { const k = p[0] < 180 ? 0 : 1; Pic.glide([a[k]], [clamp((p[0] - X0[k]) / S, 0, .99)], u => { a[k] = u[0]; draw(); }, 400); }, enter: () => btns[0].click() }); btns[0].addEventListener('click', () => { deal(); draw(); }); deal(); draw();
})();
