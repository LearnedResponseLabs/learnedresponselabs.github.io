// Live picture for "One bit, five sites and the value of adaptive inspection": how much of what one bit offers a sender gets for a number of opened reports, under three
// rules. Uses the series page's policies.js and bit-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { btns, BLUE, GOLD, INK, SOFT, RULE, PAPER, line, dot, box, curve, word, clamp, show, rail, sweep, stop } = Pic, RAIL = 266, FLOOR = 226, HIGH = 104, X = k => 36 + 57.6 * k, Y = g => FLOOR - HIGH * g, RULES = ['seq', 'plan', 'cap'], NAME = { seq: 'Stop when ready', plan: 'Set in advance', cap: 'Hard limit' }, FULL = { seq: 2.03, plan: 4.4, cap: 5 }; let kind = 'seq', k = 1;
  const paths = Object.fromEntries(['seq', 'plan'].map(r => [r, [...Bit.T[r], [5, Bit.full]].map(t => [X(t[0]), Y(Bit.gain(t[1]))])])); paths.cap = Bit.T.cap.flatMap((t, i) => [[X(i), Y(Bit.gain(t[1]))], [X(Math.min(5, i + 1)), Y(Bit.gain(t[1]))]]);
  const got = (r, k) => Bit.gain(Bit.price(Bit.lottery(r, k)).error), used = () => kind === 'cap' ? Math.floor(k + 1e-9) : Math.min(k, Bit.T[kind].at(-1)[0]), luck = () => { let s = 22432; return () => (s = s * 48271 % 2147483647) / 2147483647; };
  function draw() {
    const g = got(kind, k), rec = Bit.record(Bit.lottery(kind, k), luck()); let body = '';
    // One example: five reports, closed until the sender opens them.
    rec.arrive.forEach((s, i) => { const x = 28 + 64 * i, open = rec.opened.includes(i), at = [x + 24, 45]; body += open ? box(x, 22, 48, 38, PAPER, { rx: 4, stroke: GOLD, strokeWidth: 2.6 }) + word(at[0], at[1] + 3, s === '?' ? '★' : s, { big: true, c: s === '?' ? GOLD : INK }) : box(x, 22, 48, 38, SOFT, { rx: 4, opacity: .22 }) + curve([[x + 2, 24], [x + 24, 43], [x + 46, 24]], SOFT, 1.8); });
    body += line([36, FLOOR], [324, FLOOR], RULE, 2) + line([36, Y(1)], [324, Y(1)], RULE, 2) + word(36, Y(1) - 9, 'all of it', { at: 'start' }) + RULES.filter(r => r !== kind).map(r => curve(paths[r], SOFT, 1.8, { opacity: .7 })).join('') + curve(paths[kind], BLUE, 3.4);
    for (const r of RULES) body += dot([X(FULL[r]), Y(1)], 5, r === kind ? GOLD : PAPER, { stroke: r === kind ? GOLD : SOFT, strokeWidth: 2 }) + word(X(FULL[r]) + (r === 'cap' ? 4 : r === 'plan' ? -4 : 0), Y(1) - 11, FULL[r], { c: r === kind ? GOLD : '', big: r === kind });
    body += line([X(k), Y(g)], [X(k), RAIL], BLUE, 1.4, { opacity: .6 }) + dot([X(k), Y(g)], 6.5, BLUE, { stroke: PAPER, strokeWidth: 1.6 }); const u = used();
    show(body + rail(RAIL, k / 5, [[0, 'open nothing'], [1, 'open all five']]), `${NAME[kind]}: ${kind === 'cap' ? u : u.toFixed(1)} open, ${g > 1 - 1e-9 ? 100 : (Math.floor(1e4 * g) / 100).toFixed(g > .99 ? 2 : 0)}%`);
  }
  const high = p => p[1] < 72, set = v => { k = 5 * v; draw(); }, near = p => { const at = clamp((p[0] - 36) / 57.6, 0, 5); return RULES.map(r => ({ r, d: Math.abs(Y(got(r, at)) - p[1]) })).sort((a, b) => a.d - b.d)[0]; };
  sweep(RAIL, () => k / 5, set, { tap: p => { if (high(p)) { k = clamp(Math.floor((p[0] - 28) / 64) + 1, 0, 5); draw(); return; } const q = near(p); if (q.d < 14) kind = q.r; set(clamp((p[0] - 36) / 288, 0, 1)); }, other: p => high(p) ? q => { stop(); k = clamp((q[0] - 20) / 64, 0, 5); draw(); } : null, enter: () => { kind = RULES[(RULES.indexOf(kind) + 1) % 3]; draw(); }, step: .02 });
  btns[0].addEventListener('click', () => { kind = RULES[(RULES.indexOf(kind) + 1) % 3]; draw(); }); draw();
})();
