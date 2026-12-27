// Live picture for "Exact Deficiency of Repeated Binary Experiments with Partial Tie Disclosure": two readings of each bit, the record they leave, and what marking
// the disagreements adds to the error. Uses marks-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { BLUE, GOLD, INK, SOFT, RULE, PAPER, line, dot, box, curve, area, word, clamp, show, rail, sweep, stop } = Pic, { base, extra } = Marks, RAIL = 262, FLOOR = 226, X = r => 36 + 288 * r, Y = e => FLOOR - 92 * e / .0352, CX = i => 136 + 46 * i;
  // Five bits: the two readings, the coin thrown when they disagree, and the rate from which on the disagreement is marked.
  const READ = [[1, 1], [0, 1], [1, 0], [0, 0], [0, 1]], COIN = [0, 1, 0, 0, 1], FROM = [2, .12, .55, 2, .33], paths = [1, 2, 3, 4, 5].map(n => Array.from({ length: 101 }, (_, i) => [X(i / 100), Y(extra(n, i / 100))])); let n = 4, r = .4;
  const cell = (x, y, s, on, o = {}) => box(x - s / 2, y - s / 2, s, s, on ? INK : PAPER, { rx: 2, stroke: INK, strokeWidth: 1.6, ...o }), star = (x, y) => area(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 5.6 : 13; return [x + q * Math.cos(a), y + q * Math.sin(a)]; }), GOLD);
  function draw() {
    let body = word(14, 37, 'two readings', { at: 'start' }) + word(14, 87, 'the record', { at: 'start' });
    READ.forEach(([a, b], i) => { const x = CX(i), tie = a !== b, dim = i < n ? 1 : .22; body += `<g opacity="${dim}">` + cell(x, 23, 14, a) + cell(x, 41, 14, b) + line([x, 54], [x, 64], SOFT, 1.6) + (tie && r > FROM[i] ? star(x, 82) : cell(x, 82, 23, tie ? COIN[i] : a)) + '</g>'; });
    const e = extra(n, r), end = (CX(n - 1) + CX(n)) / 2; body += line([end, 14], [end, 98], BLUE, 2.4, { strokeLinecap: 'round' }) + dot([end, 56], 7, BLUE, { stroke: PAPER, strokeWidth: 2 }) + Direct.grip([end, 56], 15);
    body += line([36, FLOOR], [324, FLOOR], RULE, 2) + word(36, 128, 'error added by marks', { at: 'start' }) + paths.map((ps, i) => i + 1 === n ? '' : curve(ps, SOFT, 1.6, { opacity: .6 })).join('') + curve(paths[n - 1], BLUE, 3.4) + [3, 4, 5].map(k => word(338, Y(extra(k, 1)) + 5, k, { c: k === n ? BLUE : '', big: k === n })).join('');
    body += line([X(r), Y(e)], [X(r), RAIL], BLUE, 1.4, { opacity: .6 }) + dot([X(r), Y(e)], 6.5, BLUE, { stroke: PAPER, strokeWidth: 1.6 });
    show(body + rail(RAIL, r, [[0, 'mark nothing'], [1, 'mark them all']]), `${n} bit${n > 1 ? 's' : ''}: ${(100 * (base(n) + e)).toFixed(1)}% off, ${r ? `${e ? (100 * e < .05 ? '<0.1' : (100 * e).toFixed(1)) + '%' : 'none'} from marks` : 'nothing is marked'}`);
  }
  const high = p => p[1] < 106, pick = p => { const k = clamp(Math.round((p[0] - CX(0)) / 46 + .5), 1, 5); if (k !== n) { n = k; draw(); } };
  sweep(RAIL, () => r, v => { r = v; draw(); }, { tap: p => { if (high(p)) { n = clamp(Math.floor((p[0] - CX(0)) / 46 + .5) + 1, 1, 5); draw(); } else { r = clamp((p[0] - 36) / 288, 0, 1); draw(); } }, other: p => high(p) ? q => { stop(); pick(q); } : null, enter: () => { n = n % 5 + 1; draw(); }, step: .02 }); draw();
})();
