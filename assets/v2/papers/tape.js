// Live picture for "One bit to coordinate a simulated record": how much of a long record the sender of the bit must see, under three rules, as the record grows.
// The shares and the count are the paper's limits for one bit. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { BLUE, GOLD, INK, SOFT, PAPER, line, dot, box, word, clamp, show, rail, sweep, stop } = Pic, RAIL = 262, MOST = 6000, LEAST = 1500, L = 24, W = 312, X = m => L + W * m / MOST, YS = [40, 114, 188], H = 30, luck = (() => { let s = 77; return () => (s = s * 48271 % 2147483647) / 2147483647; })(), TICKS = Array.from({ length: 240 }, (_, i) => 25 * (i + luck())), big = x => Math.round(x).toLocaleString('en'); let m = 4000;
  const RULES = [['hard limit', m => .89394 * m], ['number set in advance', m => .17441 * m], ['stop when ready', () => 226.929]];
  function draw() {
    let body = ''; RULES.forEach(([name, need], i) => { const y = YS[i], n = need(m), tone = i === 2 ? GOLD : BLUE; body += word(L, y - 9, name, { at: 'start' }) + word(L + W, y - 9, `${big(n)} marks${i ? ' on average' : ''}`, { at: 'end', c: tone }) + box(X(0), y, X(m) - X(0), H, PAPER, { rx: 4, stroke: SOFT, strokeWidth: 1.4 }) + box(X(0), y, X(n) - X(0), H, tone, { rx: 4, opacity: .85 }); for (const t of TICKS) if (t < m) body += line([X(t), y + 9], [X(t), y + H - 9], t < n ? PAPER : SOFT, 1.1, { opacity: .8 }); body += dot([X(m), y + H / 2], 8, INK, { stroke: PAPER, strokeWidth: 2 }) + Direct.grip([X(m), y + H / 2], 15); });
    show(body + rail(RAIL, (m - LEAST) / (MOST - LEAST), [[0, 'long record'], [1, 'longer record']]), `Stop when ready: 227 of ${big(m)} marks`);
  }
  const set = v => { m = Math.round((LEAST + v * (MOST - LEAST)) / 50) * 50; draw(); }, at = x => clamp(((x - L) / W * MOST - LEAST) / (MOST - LEAST), 0, 1);
  sweep(RAIL, () => (m - LEAST) / (MOST - LEAST), set, { step: .05, tap: p => set(at(p[0])), other: p => { const d = p[0] - X(m); return q => { stop(); set(at(q[0] - d)); }; } }); draw();
})();
