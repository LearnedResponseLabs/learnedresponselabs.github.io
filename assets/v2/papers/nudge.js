// Live picture for "Testing Network Growth through Adaptive Oscillator Measurements": one hand stands opposite all others, in balance, and another is nudged. The
// balanced hand falls sooner when the two are linked. Uses nudge-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { BLUE, GOLD, INK, SOFT, RULE, PAPER, line, dot, curve, word, clamp, show, rail, sweep, stop, glide } = Pic, { N, web, run } = Nudge, A = web(), T = 11, STEPS = 110, O = [98, 122], R = 82, RAIL = 262, tip = (a, r = R) => [O[0] + r * Math.sin(a), O[1] + r * Math.cos(a)];
  const L = 226, W = 110, TOP = 34, FOOT = 206, py = v => FOOT - (FOOT - TOP) * clamp(Math.log10(v), 0, 4) / 4, px = i => L + W * i / STEPS; let a = .5, v = .44, yes, no;
  const settle = () => { yes = run(A, 1, a, T, STEPS); no = run(A, 0, a, T, STEPS); }, need = i => 1 / Math.max(1e-9, (yes[i][0] - no[i][0]) ** 2), at = f => { const i = Math.min(STEPS - 1, Math.floor(f)), u = f - i; return [yes, no].map(t => t[i].map((x, j) => x + (t[i + 1][j] - x) * u)); };
  function draw() {
    const f = v * STEPS, [y, n] = at(f), reads = 1 / Math.max(1e-9, (y[0] - n[0]) ** 2), hand = (t, c, w) => line(O, tip(t, R - 6), c, w, { strokeLinecap: 'round' }); let body = dot(O, R, 'none', { stroke: RULE, strokeWidth: 2 });
    for (let j = 2; j < N; j++) body += line(O, tip(n[j], R - 14), SOFT, 1, { opacity: .5 });
    body += hand(n[0], GOLD, 4.5) + hand(y[0], BLUE, 4.5) + hand(y[1], INK, 3.5) + dot(O, 4.5, INK) + dot(tip(y[1]), 8, INK, { stroke: PAPER, strokeWidth: 2 }) + Direct.grip(tip(y[1]), 15);
    // How many noisy readings it takes to see the difference: one over its square, on a scale of powers of ten.
    body += line([L, TOP - 8], [L, FOOT], RULE, 2) + line([L, FOOT], [L + W, FOOT], RULE, 2) + line([L, py(N * N)], [L + W, py(N * N)], SOFT, 1.6, { strokeDasharray: '4 4' }) + [[1, '1'], [100, '100'], [1e4, '10,000']].map(([k, s]) => word(L - 5, py(k) + (k > 1 ? 5 : 0), s, { at: 'end' })).join('');
    const ps = []; for (let i = 1; i <= STEPS; i++) if (need(i) < 1.1e4) ps.push([px(i), py(need(i))]); body += ps.length > 1 ? curve(ps, INK, 2.6) : ''; body += dot([px(f), py(Math.max(1, reads))], 6.5, INK, { stroke: PAPER, strokeWidth: 1.6 }) + word(L + W + 14, py(N * N) - 7, 'one hand only', { at: 'end', halo: true }) + word(L + W / 2, FOOT + 21, 'readings per link');
    const r = Math.max(1, reads), said = r > 9999 ? '' : (r < 10 ? Math.round(r) : Number(r.toPrecision(2))).toLocaleString('en');
    show(body + rail(RAIL, v, [[0, 'just let go'], [1, 'later']]), a < .02 ? 'No nudge, no fall' : v === 0 ? 'No separation yet' : said ? `About ${said} reading${said === '1' ? '' : 's'} for this link` : 'Over 10,000 readings for this link');
  }
  const near = p => Math.hypot(p[0] - tip(at(v * STEPS)[0][1])[0], p[1] - tip(at(v * STEPS)[0][1])[1]) < 30 || Math.hypot(p[0] - O[0], p[1] - O[1]) < R + 14 && p[1] > O[1] + 20, set = x => { v = x < .003 ? 0 : x; draw(); }, aim = p => { a = clamp(Math.atan2(p[0] - O[0], p[1] - O[1]), 0, Math.PI / 3); if (a < .03) a = 0; settle(); };
  sweep(RAIL, () => v, set, { tap: p => { if (near(p)) { v = 0; aim(p); draw(); } else if (p[0] > L - 8 && p[1] < FOOT + 24) glide([v], [clamp((p[0] - L) / W, 0, 1)], u => set(u[0]), 350); else return false; }, other: p => near(p) ? (() => { let first = true; return q => { stop(); if (first) { v = 0; first = false; } aim(q); draw(); }; })() : p[0] > L - 8 && p[1] < FOOT + 24 ? q => { stop(); set(clamp((q[0] - L) / W, 0, 1)); } : null });
  settle(); draw();
})();
