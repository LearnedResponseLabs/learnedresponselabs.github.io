// Live picture for "What neighbor degrees reveal about network growth": two links trade ends, the network changes, and every vertex's report stays the same.
// Uses the explainer's core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { BLUE, GOLD, INK, SOFT, PAPER, line, dot, word, clamp, show, rail, sweep, glide, stop } = Pic, RAIL = 262, AT = [[57, 53], [-30, 27], [30, 27], [30, -27], [-30, -27], [79, -6], [-57, -53], [-64, 53]].map(([x, y]) => [108 + x * 1.36, 118 - y * 1.5]), NAME = 'ABCDEFGH', mid = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
  // Links B-C and D-E become B-E and D-C: each keeps one end, and the other ends change places.
  const ends = u => [mid(AT[2], AT[4], u), mid(AT[4], AT[2], u)], rows = Reports.reports(0), lean = [0, 1].map(x => (Reports.ratio(x) - 1) * 100); let u = 0;
  function draw() {
    const [p, q] = ends(u), full = u === 0 || u === 1; let body = Reports.fixed.map(([i, j]) => line(AT[i], AT[j], SOFT, 2.2, { opacity: .75 })).join('') + line(AT[1], p, GOLD, 4.5, { strokeLinecap: 'round' }) + line(AT[3], q, GOLD, 4.5, { strokeLinecap: 'round' });
    body += AT.map((z, i) => dot(z, 12, PAPER, { stroke: INK, strokeWidth: 1.8 }) + word(z[0], z[1] + 5, NAME[i])).join('') + (full ? '' : dot(p, 6, GOLD) + dot(q, 6, GOLD)) + Direct.grip(p, 17);
    body += word(262, 20, 'own') + word(283, 20, 'neighbors’', { at: 'start' });
    rows.forEach((r, i) => { const y = 44 + 22 * i; body += word(240, y, NAME[i]) + word(262, y, r.degree, { big: true }) + r.around.map((d, k) => word(287 + 12 * k, y, d)).join(''); });
    const l = lean[u < .5 ? 0 : 1]; body += word(180, 232, `leans to ${l > 0 ? 'one choice per newcomer' : 'one choice per link'}`, { c: full ? l > 0 ? BLUE : GOLD : SOFT });
    show(body + rail(RAIL, u, [[0, 'one network'], [1, 'the other']]), full ? u ? 'Ends traded, and no report changed' : 'All eight reports are the same' : 'Two links are trading ends');
  }
  const set = v => { u = v < .02 ? 0 : v > .98 ? 1 : v; draw(); }, rest = () => { if (u > 0 && u < 1) glide([u], [u < .5 ? 0 : 1], v => set(v[0]), 260); }, along = z => { const a = AT[2], b = AT[4]; return ((z[0] - a[0]) * (b[0] - a[0]) + (z[1] - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2); };
  const vertex = z => AT.findIndex(p => Math.hypot(p[0] - z[0], p[1] - z[1]) < 19), carry = (i, z) => { const d = [AT[i][0] - z[0], AT[i][1] - z[1]]; return w => { AT[i] = [clamp(w[0] + d[0], 16, 222), clamp(w[1] + d[1], 18, 212)]; draw(); }; };
  const near = z => Math.min(...ends(u).map(e => Math.hypot(e[0] - z[0], e[1] - z[1]))) < 30, flip = () => glide([u], [u < .5 ? 1 : 0], v => set(v[0]), 600);
  sweep(RAIL, () => u, set, { end: rest, hold: z => near(z) || vertex(z) >= 0, tap: flip, enter: flip, other: z => { if (!near(z)) { const v = vertex(z); return v < 0 ? null : carry(v, z); } const e = ends(u), k = Math.hypot(e[0][0] - z[0], e[0][1] - z[1]) <= Math.hypot(e[1][0] - z[0], e[1][1] - z[1]) ? 0 : 1, off = u - (k ? 1 - along(z) : along(z)); return w => { stop(); set(clamp((k ? 1 - along(w) : along(w)) + off, 0, 1)); }; }, step: 1 }); draw();
})();
