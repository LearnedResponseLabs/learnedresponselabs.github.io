// Live picture for "Permanent cuts in Luce permutations": one line of labels splits as the bias grows, and so does the same line folded in half. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { btns, BLUE, GOLD, INK, SOFT, RULE, line, word, show, rail, sweep, clamp } = Pic, N = 32, TOP = 34, H = 176; let seed = 6, v = .56, open, fold, last;
  // The tree of a set of gaps: each block splits at the gap that opens first. Returns the splits with their time and the two parts.
  function tree(t, a, b, up = 0) { if (a === b) return { a, b, at: a, up }; let k = a; for (let j = a; j < b; j++) if (t[j] < t[k]) k = j; const l = tree(t, a, k, t[k]), r = tree(t, k + 1, b, t[k]); return { a, b, k, up, time: t[k], at: (l.at + r.at) / 2, l, r }; }
  if (typeof module === 'object') { module.exports = { tree }; return; }
  function deal() { const y = Race.clocks(N, seed * 31); open = Array.from({ length: N - 1 }, (_, j) => Race.opening(y, j)); fold = Array.from({ length: N / 2 - 1 }, (_, j) => Math.max(open[j], open[N - 2 - j])); last = [...open].sort((a, b) => a - b)[N - 3] * 1.05; draw(); }
  // The rail shows the bias on a square scale, since most gaps open early.
  const bias = () => last * v * v, Y = t => TOP + H * Math.sqrt(Math.min(1, t / last));
  function side(t, n, x0, w, now) {
    const X = i => x0 + w * (i + .5) / n, out = [], hit = t.reduce((b, s, j) => s <= now && (b < 0 || s > t[b]) ? j : b, -1);
    (function walk(q) { const y0 = Y(q.up), y1 = q.l ? Y(q.time) : TOP + H, live = q.up <= now, yn = Math.min(y1, Y(now)); if (live) out.push(line([X(q.at), y0], [X(q.at), Math.max(y0, yn)], INK, 2)); if (y1 > Math.max(y0, live ? yn : y0)) out.push(line([X(q.at), live ? Math.max(y0, yn) : y0], [X(q.at), y1], RULE, 2)); if (q.l) { const on = q.time <= now, c = q.k === hit ? GOLD : on ? INK : RULE; out.push(line([X(q.l.at), y1], [X(q.r.at), y1], c, q.k === hit ? 5 : 2)); walk(q.l); walk(q.r); } })(tree(t, 0, n - 1));
    let parts = 1; const bar = []; for (let i = 0, a = 0; i < n; i++) if (i === n - 1 || t[i] <= now) { bar.push(line([X(a) - w / n * .32, 228], [X(i) + w / n * .32, 228], BLUE, 9, { strokeLinecap: 'butt' })); if (i < n - 1) parts++; a = i + 1; } return { art: out.join('') + bar.join(''), parts };
  }
  function draw() { const now = bias(), a = side(open, N, 14, 208, now), b = side(fold, N / 2, 246, 100, now); show(word(118, 20, 'the line') + word(296, 20, 'folded in half') + a.art + b.art + line([10, Y(now)], [350, Y(now)], SOFT, 1.4, { strokeDasharray: '4 5' }) + rail(264, v, [[0, 'no bias'], [1, 'more bias']]), `The line is in ${a.parts} piece${a.parts === 1 ? '' : 's'}, the fold in ${b.parts}`); }
  sweep(264, () => v, u => { v = u; draw(); }, { tap: p => Pic.glide([v], [clamp((p[1] - TOP) / H, 0, 1)], u => { v = u[0]; draw(); }, 400), enter: () => btns[0].click() }); btns[0].addEventListener('click', () => { seed++; deal(); }); deal();
})();
