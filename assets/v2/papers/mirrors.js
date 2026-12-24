// Live picture for "Hyperbolic Coxeter Realizations of Chiseled Secondary Polytopes": walk up to an edge of the solid and see its mirror images close up
// round it. The ball is all of hyperbolic space, drawn so that planes stay flat. The mathematics is in mirror-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { btns, BLUE, GOLD, INK, SOFT, RULE, PAPER, line, dot, area, word, clamp, show, rail, glide, stop, turntable, rx, ry, mm, mul } = Pic, M = Mirrors, { cross } = M;
  const O = [180, 130], K = 116, RAIL = 284, len = a => Math.hypot(...a), unit = a => { const l = len(a) || 1; return a.map(x => x / l); }, flat = p => [p[0] / p[3], p[1] / p[3], p[2] / p[3]], to = p => [O[0] + K * p[0], O[1] - K * p[1]];
  // A turn by an angle about an axis.
  const about = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a), d = 1 - c; return [[c + x * x * d, x * y * d - z * s, x * z * d + y * s], [y * x * d + z * s, c + y * y * d, y * z * d - x * s], [z * x * d - y * s, z * y * d + x * s, c + z * z * d]]; };
  let s = 0, edge = M.edges.find(e => e.m === 3), W = M.ring(edge), seen = [], rock = 0;
  const near = () => clamp(s / .6, 0, 1), many = () => 1 + Math.floor((2 * edge.m - 1) * clamp((s - .42) / .5, 0, 1) + 1e-9), choose = e => { edge = e; W = M.ring(e); };
  const ends = (R, B) => edge.e.map(v => mul(R, flat(M.act(B, M.V[v]))));
  // Which copy hides which: next to each other round the edge, the one on the reader's side of their common mirror is in front.
  function order(sets, R) {
    const m = sets.length, up = sets.map((A, k) => mul(R, M.act(A, M.N[k % 2 ? edge.j : edge.i]))[2] > 0), first = up.findIndex((u, k) => u && !up[(k + m - 1) % m]), rank = Array(m).fill(0); if (first < 0) return sets.map((_, k) => k);
    for (let q = 1; q < m; q++) { const k = (first + q) % m; if (!up[(k + m - 1) % m]) break; rank[k] = q; } for (let q = 1; q < m; q++) { const k = (first + m - q) % m; if (up[k]) break; rank[k] = Math.max(rank[k], q); }
    return sets.map((_, k) => k).sort((a, b) => rank[a] - rank[b]);
  }
  function draw(R) {
    const B = M.bring(M.middle(edge), near()), sets = W.map(w => M.times(B, w)), cnt = many(), all = order(sets, R).filter(k => k < cnt), far = 1 - clamp(s / .5, 0, 1); let body = ''; seen = [];
    for (const k of all) {
      const A = sets[k], q = M.V.map(v => to(mul(R, flat(M.act(A, v))))), front = M.F.map((f, i) => ({ f, i, n: unit(mul(R, M.act(A, M.N[i]))) })).filter(z => z.n[2] > 1e-6), vis = new Set(front.map(z => z.i));
      body += front.map(({ f, n }) => { const lit = clamp(.4 + .62 * (n[0] * -.35 + n[1] * .55 + n[2] * .72), .26, 1); return area(f.map(v => q[v]), `color-mix(in srgb, ${k % 2 ? GOLD : BLUE} ${Math.round(82 * lit)}%, ${PAPER})`, { stroke: PAPER, strokeWidth: .9, strokeLinejoin: 'round' }); }).join('');
      if (!k) { M.edges.forEach(e => { if (vis.has(e.i) || vis.has(e.j)) { seen.push({ e, a: q[e.e[0]], b: q[e.e[1]] }); if (e.m === 2 && far) body += line(q[e.e[0]], q[e.e[1]], GOLD, 3.4, { strokeLinecap: 'round', opacity: far.toFixed(2) }); } }); }
    }
    const [a, b] = ends(R, B), hid = !seen.some(z => z.e === edge), top = a[2] > b[2] ? a : b, d = unit([a[0] - b[0], a[1] - b[1], a[2] - b[2]]), full = cnt === 2 * edge.m;
    // The chosen edge, and the angle written into each copy when the edge points at the reader.
    if (cnt > 1) body += dot(to(top), 5, INK, { stroke: PAPER, strokeWidth: 2 }); else if (!hid) body += line(to(a), to(b), PAPER, 7, { strokeLinecap: 'round' }) + line(to(a), to(b), INK, 3.6, { strokeLinecap: 'round' });
    if (cnt > 1 && Math.abs(d[2]) > .8) all.forEach(k => { const c = mul(R, flat(M.act(sets[k], [0, 0, 0, 1]))), h = c.reduce((t, x, i) => t + x * d[i], 0), o = unit([c[0] - h * d[0], c[1] - h * d[1], c[2] - h * d[2]]), r = edge.m === 2 ? 40 : 44, p = to(top); body += word(p[0] + r * o[0], p[1] - r * o[1] + 5, `${180 / edge.m}°`, { c: INK, halo: true }); });
    show(dot(O, K, `color-mix(in srgb, ${SOFT} 7%, ${PAPER})`, { stroke: RULE, strokeWidth: 1.5 }) + body + rail(RAIL, s, [[0, 'whole solid'], [1, 'at the edge']]), cnt === 1 ? `The marked edge has ${180 / edge.m}°` : full ? `${cnt} × ${180 / edge.m}° = 360°, no gap left` : `${cnt} of ${2 * edge.m} copies round the edge`, s > .5 ? 'Step back' : 'Walk to it');
  }
  // On the way in the edge turns until it points almost at the reader.
  function put(v) {
    const old = s; s = clamp(v, 0, 1); let R = table.now();
    if (s > old) { const [a, b] = ends(R, M.bring(M.middle(edge), near())), d = unit([a[0] - b[0], a[1] - b[1], a[2] - b[2]]), g = d[2] < 0 ? d.map(x => -x) : d, z = unit([.16, .2, 1]), x = cross(g, z), l = len(x), full = Math.atan2(l, g[0] * z[0] + g[1] * z[1] + g[2] * z[2]); if (l > 1e-6 && old < .62) R = mm(about(unit(x), full * Math.min(1, (s - old) / (.62 - old))), R); }
    table.set(R); table.draw();
  }
  const go = v => glide([s], [v], u => put(u[0]), 1900), low = p => p[1] > RAIL - 24;
  const table = turntable(mm(rx(.35), ry(-.3)), draw, {
    tap: p => {
      if (p && low(p)) return go(clamp((p[0] - 36) / 288, 0, 1)); if (s > .5) return go(0);
      if (!p) { choose(seen[(seen.findIndex(z => z.e === edge) + 1) % seen.length].e); return; }
      let best = null, gap = Infinity; for (const z of seen) { const g = Direct.gap(p, z.a, z.b); if (g < gap) { gap = g; best = z.e; } } if (best) { choose(best); go(1); }
    },
    hold: p => low(p) && (() => { const off = Math.abs(p[0] - 36 - 288 * s) < 26 ? 36 + 288 * s - p[0] : 0; return q => { stop(); put((q[0] + off - 36) / 288); }; })(),
    // Next to the edge the slow turn becomes a slow sway, so that the edge keeps pointing at the reader.
    turn: (d, R) => { if (s < .4) return mm(ry(d), R); const was = Math.sin(rock); rock += 5 * d; return mm(ry(.3 * (Math.sin(rock) - was)), R); }
  });
  btns[0].addEventListener('click', () => go(s > .5 ? 0 : 1));
  { const inner = seen.filter(z => z.e.m === 3 && Math.hypot(z.a[0] - z.b[0], z.a[1] - z.b[1]) > 40).sort((x, y) => Math.hypot((x.a[0] + x.b[0]) / 2 - O[0], (x.a[1] + x.b[1]) / 2 - O[1]) - Math.hypot((y.a[0] + y.b[0]) / 2 - O[0], (y.a[1] + y.b[1]) / 2 - O[1])); if (inner[0]) choose(inner[0].e); table.draw(); }
})();
