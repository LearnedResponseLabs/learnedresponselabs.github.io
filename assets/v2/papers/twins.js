// Live picture for "Inspection Marginals and the Cost of Disclosing Ties": all sets of checked positions of even size beside all of odd size. Cover any one position and
// the two lists agree. Below, what moving from even to odd sets adds to the error. SPDX-License-Identifier: Apache-2.0
const Twins = (() => {
  'use strict';
  // Error added, in millionths, when the odd sets have weight i/24, for four, five and six positions. Computed exactly by the paper's program and rounded.
  const GAP = { 4: [0, 1.2672, 2.4907, 3.6727, 4.8153, 5.9204, 6.9899, 8.0255, 9.0286, 10.001, 10.9438, 11.8585, 12.7463, 13.6084, 14.4458, 15.2597, 16.0509, 16.8205, 17.5693, 18.2981, 19.0077, 19.6989, 20.3723, 21.0287, 21.6687], 5: [0, .1652, .3202, .4649, .5992, .7231, .8365, .9393, 1.0315, 1.1129, 1.1836, 1.2433, 1.292, 1.3297, 1.3561, 1.3711, 1.3747, 1.3667, 1.3469, 1.3153, 1.2715, 1.2156, 1.1473, 1.0663, .9725], 6: [0, -.8778, -1.7582, -2.6414, -3.5272, -4.4156, -5.3065, -6.2001, -7.0961, -7.9947, -8.8957, -9.7991, -10.7051, -11.6134, -12.5241, -13.4372, -14.3526, -15.2704, -16.1906, -17.113, -18.0378, -18.9649, -19.8942, -20.8258, -21.7597] };
  const added = (n, s) => { const i = Math.min(23, Math.floor(s * 24)), u = s * 24 - i; return GAP[n][i] * (1 - u) + GAP[n][i + 1] * u; }, size = m => [0, 1, 2, 3].reduce((s, i) => s + (m >> i & 1), 0), LISTS = [0, 1].map(k => Array.from({ length: 16 }, (_, m) => m).filter(m => size(m) % 2 === k).sort((a, b) => size(a) - size(b) || a - b));
  // The place of each row in its list once position c is covered: by what is still to be seen. With nothing covered, by size.
  const places = c => LISTS.map(l => { const order = c < 0 ? l : [...l].sort((a, b) => size(a & ~(1 << c)) - size(b & ~(1 << c)) || (a & ~(1 << c)) - (b & ~(1 << c))); return l.map(m => order.indexOf(m)); });
  return { GAP, added, LISTS, places };
})();
if (typeof module !== 'undefined') module.exports = Twins; else (() => {
  'use strict';
  const { BLUE, GOLD, INK, SOFT, RULE, PAPER, line, dot, box, curve, word, clamp, show, rail, sweep, glider } = Pic, own = glider(), { added, LISTS, places } = Twins, RAIL = 266, LEFT = [40, 260], P = 16, TOP = 27, ROW = 14.5, ZERO = 198; let c = -1, s = .6, n = 4, pos = places(-1).flat(), veil = 0;
  const cx = (k, i) => LEFT[k] + P * i + 6, cy = r => TOP + ROW * r + 6, Y = g => ZERO - 1.4 * g;
  function draw() {
    let body = word(LEFT[0] + 30, 17, 'even sets', { c: BLUE }) + word(LEFT[1] + 30, 17, 'odd sets', { c: GOLD });
    LISTS.forEach((l, k) => l.forEach((m, j) => { const y = cy(pos[8 * k + j]); for (let i = 0; i < 4; i++) body += box(cx(k, i) - 5.5, y - 5.5, 11, 11, m >> i & 1 ? [BLUE, GOLD][k] : PAPER, { rx: 2, stroke: m >> i & 1 ? 'none' : SOFT, strokeWidth: 1.2, opacity: i === c ? 1 - veil : 1 }); }));
    if (c >= 0) { for (const k of [0, 1]) body += box(cx(k, c) - 8, TOP - 4, 16, 8 * ROW + 6, SOFT, { rx: 4, opacity: .35 * veil }); for (let r = 0; r < 8; r++) body += line([LEFT[0] + 66, cy(r)], [LEFT[1] - 7, cy(r)], INK, 1.6, { opacity: .8 * veil, strokeDasharray: '1 5', strokeLinecap: 'round' }); } else body += word(180, 78, 'no two rows') + word(180, 97, 'are the same');
    body += line([36, ZERO], [324, ZERO], RULE, 2) + [4, 5, 6].map(k => curve(Array.from({ length: 25 }, (_, i) => [36 + 12 * i, Y(added(k, i / 24))]), k === n ? BLUE : SOFT, k === n ? 3.4 : 1.8, { opacity: k === n ? 1 : .7 }) + word(338, Y(added(k, 1)) + 5, k, { c: k === n ? BLUE : '', big: k === n })).join('') + word(36, 178, 'harder', { at: 'start' }) + word(36, 232, 'easier', { at: 'start' });
    const x = 36 + 288 * s, g = added(n, s); body += dot([x, Y(g)], 6.5, BLUE, { stroke: PAPER, strokeWidth: 1.6 });
    show(body + rail(RAIL, s, [[0, 'even sets only'], [1, 'odd sets only']]), `${n} positions: ${Math.abs(g) < .05 ? 'no change' : `${Math.abs(g).toFixed(1)} millionths ${g > 0 ? 'harder' : 'easier'}`}`);
  }
  const cover = k => { if (k === c) return; const from = [...pos, veil]; if (k >= 0) c = k; own.glide(from, [...places(k).flat(), k < 0 ? 0 : 1], v => { pos = v.slice(0, 16); veil = v[16]; draw(); }, 550, () => { c = k; draw(); }); };
  const high = p => p[1] < 152, column = p => { const k = p[0] < 180 ? 0 : 1, i = Math.round((p[0] - LEFT[k] - 6) / P); return clamp(i, 0, 3); }, choose = p => { n = [4, 5, 6].sort((a, b) => Math.abs(Y(added(a, clamp((p[0] - 36) / 288, 0, 1))) - p[1]) - Math.abs(Y(added(b, clamp((p[0] - 36) / 288, 0, 1))) - p[1]))[0]; draw(); };
  sweep(RAIL, () => s, v => { s = v; draw(); }, { tap: p => { if (high(p)) { const i = column(p); cover(i === c ? -1 : i); } else { choose(p); return false; } }, other: p => high(p) ? q => cover(column(q)) : null, enter: () => cover(c > 2 ? -1 : c + 1) }); draw();
})();
