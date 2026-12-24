// Live picture for "How many messages preserve a rare signal?": the number of wrong bits the best test lets pass, by the length of the record, and the lengths at which
// one bit from the sender falls short. SPDX-License-Identifier: Apache-2.0
const Stairs = (() => { 'use strict'; const SLOPE = Math.log(13 / 12) / Math.log(13 / 9), passes = n => Math.floor(n * SLOPE), jump = n => passes(n + 1) > passes(n), short = n => jump(n) && n > 9; return { SLOPE, passes, jump, short }; })();
if (typeof module !== 'undefined') module.exports = Stairs; else (() => {
  'use strict';
  const { BLUE, GOLD, INK, SOFT, RULE, PAPER, line, dot, curve, word, clamp, show, rail, sweep } = Pic, { SLOPE, passes, jump, short } = Stairs, RAIL = 266, FLOOR = 228, N = 45, X = n => 36 + 288 * (n - 1) / (N - 1), Y = k => FLOOR - 14.5 * k; let n = 13; const steps = []; for (let i = 1; i < N; i++) steps.push([X(i), Y(passes(i))], [X(i + 1), Y(passes(i))]); steps.push([X(N), Y(passes(N))]);
  function draw() {
    const k = passes(n), bad = short(n); let body = word(24, 20, `${k ? k : 'no'} wrong bit${k === 1 ? '' : 's'} may pass`, { at: 'start' }) + word(336, 20, `one site more: ${passes(n + 1)}`, { at: 'end', c: jump(n) ? GOLD : '' });
    for (let i = 0; i < n; i++) body += dot([30 + 13.6 * (i % 23), 40 + 17 * Math.floor(i / 23)], 5, i < k ? GOLD : PAPER, { stroke: i < k ? GOLD : BLUE, strokeWidth: 1.8 });
    body += line([36, FLOOR], [324, FLOOR], RULE, 2) + line([X(1), Y(SLOPE)], [X(N), Y(N * SLOPE)], SOFT, 1.6, { strokeDasharray: '5 5' }) + curve(steps, INK, 2.4); for (let i = 1; i < N; i++) if (jump(i)) body += dot([X(i), Y(passes(i))], 5, short(i) ? GOLD : PAPER, { stroke: GOLD, strokeWidth: 2 });
    body += line([X(n), Y(k)], [X(n), RAIL], BLUE, 1.4, { opacity: .6 }) + dot([X(n), Y(k)], bad ? 8 : 7, bad ? GOLD : BLUE, { stroke: PAPER, strokeWidth: 2 });
    show(body + rail(RAIL, (n - 1) / (N - 1), [[0, '1 site'], [1, '45 sites']]), `${n} site${n > 1 ? 's' : ''}: one bit ${bad ? 'falls just short' : 'is enough'}`);
  }
  const set = v => { const k = Math.round(1 + v * (N - 1)); if (k !== n) { n = k; draw(); } }; sweep(RAIL, () => (n - 1) / (N - 1), set, { step: 1 / (N - 1), tap: p => { if (p[1] < 66) { n = clamp(Math.round((p[0] - 30) / 13.6) + 1 + (p[1] > 49 ? 23 : 0), 1, N); draw(); } else set(clamp((p[0] - 36) / 288, 0, 1)); }, enter: () => { do n = n % N + 1; while (!short(n)); draw(); } }); draw();
})();
