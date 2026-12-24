// Live picture for "Laminar Split Tilings, Stacked Polytopes and Canonical Forms": six points in space, cut twice by planes through three of them, leave three
// tetrahedra. Gold is what they miss. The corners can be dragged. Uses split-core.js and series/core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { btns, BLUE, GOLD, INK, PAPER, dot, area, clamp, show, rail, glide, stop, turntable, rx, ry, mm, mul } = Pic, C = Core;
  const O = [180, 126], RAIL = 284, ids = [0, 1, 2, 3, 4, 5], START = [[.57, -.6, -.64], [.2, .75, -.73], [.1, -.01, .95], [-.65, -.57, .56], [-.75, -.49, -.48], [-.38, .88, .17]];
  let P = START.map(p => p.slice()), e = .5, plans = [], pick = 0, tree, marks = [], view;
  // The way on show is kept for as long as it is one of the fullest.
  function plan(keep) { const was = plans[pick] && plans[pick].id; plans = Split.ways(P); const i = plans.findIndex(p => p.id === was); pick = keep && i >= 0 && plans[i].v > plans[0].v - 1e-9 ? i : 0; build(); }
  const build = () => { tree = C.scene(plans[pick].cuts, P); };
  function draw(R) {
    view = R; const K = 104 / (1 + .42 * e), to = v => { const p = mul(R, v); return [O[0] + K * p[0], O[1] - K * p[1]]; }, lit = h => { const n = mul(R, h).map(x => -x); return clamp(.42 + .6 * (n[0] * -.35 + n[1] * .55 + n[2] * .72), .28, 1); }; let body = ''; marks = [];
    // Far pieces first. Each cut moves its two sides apart, so its plane still says which side is nearer.
    (function walk(n, off) {
      if (n.kids) { const near = mul(R, n.h)[2] > 0 ? 0 : 1; for (const k of [1 - near, near]) walk(n.kids[k], C.plus(off, n.h.slice(0, 3), (k ? -.5 : .5) * e)); return; }
      const at = p => to(C.plus(p, off)), seen = new Set(), faces = n.sides.filter(s => mul(R, s.h)[2] < 0);
      body += faces.map(s => { s.at.forEach(p => seen.add(P.indexOf(p))); return area(s.at.map(at), `color-mix(in srgb, ${BLUE} ${Math.round(80 * lit(s.h))}%, ${PAPER})`, { stroke: PAPER, strokeWidth: 1.2, strokeLinejoin: 'round' }); }).join('')
        + n.gold.filter(s => mul(R, s.h)[2] < 0).map(s => area(s.at.map(at), `color-mix(in srgb, ${GOLD} ${Math.round(100 * clamp(lit(s.h) + .12, .5, 1))}%, ${PAPER})`, { opacity: .82, stroke: PAPER, strokeWidth: 1, strokeLinejoin: 'round' })).join('');
      for (const i of seen) { const p = at(P[i]); marks.push({ i, at: p }); body += dot(p, 5.5, INK, { stroke: PAPER, strokeWidth: 1.6 }); }
    })(tree.root, [0, 0, 0]);
    const v = plans[pick].v, inside = new Set(C.hull3(ids, P).flatMap(f => f.f)).size < 6, pct = Math.min(99, Math.round(100 * v));
    show(body + (marks.length ? Direct.grip(marks.at(-1).at, 14) : '') + rail(RAIL, e, [[0, 'together'], [1, 'pulled apart']]), v > 1 - 1e-7 ? 'Filled, with no gap left' : inside ? `A point is inside: ${pct}% filled` : `${pct}% filled, gold is the gap`);
  }
  // A corner follows the pointer in the plane of the screen.
  function move(i, d) { const q = [0, 1, 2].map(k => P[i][k] + view[0][k] * d[0] + view[1][k] * d[1]), l = Math.hypot(...q), p = l > 1.25 ? q.map(x => x * 1.25 / l) : q; if (P.some((o, j) => j !== i && Math.hypot(...C.minus(o, p)) < .3)) return; const was = P[i]; P[i] = p; if (C.volume3(ids, P) < .5) { P[i] = was; return; } plan(true); }
  const low = p => p[1] > RAIL - 24, put = v => { e = clamp(v, 0, 1); table.draw(); }, hit = p => Direct.nearest(marks, p, 24);
  const table = (plan(), turntable(mm(rx(.3), ry(5.93)), draw, {
    grab: p => !!Direct.nearest(marks, p, 18), tap: p => { if (p && low(p)) glide([e], [clamp((p[0] - 36) / 288, 0, 1)], v => put(v[0]), 350); else glide([e], [e > .4 ? 0 : 1], v => put(v[0]), 700); },
    hold: p => {
      if (low(p)) { const off = Math.abs(p[0] - 36 - 288 * e) < 26 ? 36 + 288 * e - p[0] : 0; return q => { stop(); put((q[0] + off - 36) / 288); }; }
      const m = hit(p); if (!m) return null; let last = p; return q => { const k = 104 / (1 + .42 * e); move(m.i, [(q[0] - last[0]) / k, -(q[1] - last[1]) / k]); last = q; table.draw(); };
    }
  }));
  btns[0].addEventListener('click', () => { pick = (pick + 1) % plans.length; build(); table.draw(); }); btns[1].addEventListener('click', () => { P = START.map(p => p.slice()); plan(); table.draw(); });
})();
