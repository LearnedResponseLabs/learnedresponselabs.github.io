// Live picture for "Five Planes from One Scale": along the bottom are the planes that fit both triples of marks, and two curves give the scale that each observer
// would report for them. The curves are those of Figure 1, from ../mullet/curves.js. Both axes are stretched, evenly for both curves. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { btns, BLUE, GOLD, INK, RULE, PAPER, line, dot, curve, word, clamp, show, rail, sweep } = Pic, poly = (k, x) => k.reduce((y, a) => y * x + a, 0);
  const L = 26, R = 336, T = 30, B = 212, RAIL = 264, MAX = .9, tone = [BLUE, GOLD], squash = t => Math.atan((t - 313) / 24), LO = squash(158), HI = squash(366);
  const X = u => L + (R - L) * (u / MAX) ** .32, up = t => (squash(t) - LO) / (HI - LO), Y = t => B - (B - T) * up(t), level = v => 313 + 24 * Math.tan(LO + (HI - LO) * v), of = i => u => poly(chartData.scales[i].coeff[0], u) / poly(chartData.scales[i].coeff[1], u);
  let v = up(315), who = 2;
  // Between two turns a curve only climbs or only falls, so it meets a level at most once.
  function meet(i, t) { const y = of(i), cuts = [1e-7, ...chartData.scales[i].turns, 3], out = []; for (let k = 1; k < cuts.length; k++) { let a = cuts[k - 1], b = cuts[k]; const f = y(a) < t; if (f === y(b) < t) continue; for (let j = 0; j < 60; j++) { const m = (a + b) / 2; if (y(m) < t === f) a = m; else b = m; } out.push((a + b) / 2); } return out.filter(u => u <= MAX); }
  const lines = [0, 1].map(i => { const y = of(i), ps = []; for (let j = 0; j <= 420; j++) { const u = MAX * Math.max(1e-7, (j / 420) ** 3.1), t = y(u); if (t < 372) ps.push([X(u), Y(t)]); else if (ps.length && i) break; } return ps; });
  function draw() {
    const t = level(v), y = Y(t), on = i => who === 2 || who === i, hits = [0, 1].map(i => on(i) ? meet(i, t) : []), n = hits.map(h => h.length), sum = n[0] + n[1];
    let body = line([L, B + 4], [R, B + 4], RULE, 2) + [0, 1].map(i => curve(lines[i], tone[i], 3, { opacity: on(i) ? 1 : .22 })).join('') + (on(0) ? dot(lines[0][0], 4, PAPER, { stroke: BLUE, strokeWidth: 2 }) : '');
    body += line([L, y], [R, y], INK, 2, { strokeDasharray: '6 5' }) + hits.map((h, i) => h.map(u => line([X(u), y], [X(u), B + 4], tone[i], 1.4, { opacity: .5 }) + dot([X(u), y], 7, tone[i], { stroke: PAPER, strokeWidth: 2 }) + dot([X(u), B + 4], 4, tone[i])).join('')).join('');
    body += word(L, 18, 'earlier', { at: 'start', c: BLUE }) + word(L + 58, 18, 'later', { at: 'start', c: GOLD }) + word(R, B + 24, 'planes that fit the marks', { at: 'end' });
    show(body + rail(RAIL, v, [[0, 'low'], [1, 'high']]), who === 2 ? `${n[0]} + ${n[1]} = ${sum} plane${sum === 1 ? '' : 's'} fit${sum === 1 ? 's' : ''}` : `${sum || 'No'} plane${sum === 1 ? ' fits' : 's fit'}`); btns.forEach((b, i) => b.setAttribute('aria-pressed', i === who));
  }
  const set = x => { v = clamp(x, 0, 1); draw(); }, high = p => (B - p[1]) / (B - T), here = p => Math.abs(p[1] - Y(level(v))) < 22;
  sweep(RAIL, () => v, set, { hold: here, tap: p => set(high(p)), other: p => { const off = here(p) ? v - high(p) : 0; let way = null; const from = v; return q => { way ??= here(p) || Math.abs(q[1] - p[1]) > Math.abs(q[0] - p[0]) ? 1 : 0; set(way ? high(q) + off : from + (q[0] - p[0]) / 288); }; }, enter: () => { who = (who + 1) % 3; draw(); } });
  btns.forEach((b, i) => b.addEventListener('click', () => { who = i; draw(); })); draw();
})();
