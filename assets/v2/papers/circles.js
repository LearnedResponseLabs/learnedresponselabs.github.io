// Live picture for "One Circle, Unfolded": a sheet whose panels all fit circles of one size. Folding it flat brings all these circles together into one.
// Mathematics in sheet-core.js, the file behind the guide "One circle, unfolded". SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { el, svg, btns, BLUE, GOLD, INK, SOFT, PAPER, n: round, line, dot, area, curve, word, show, rail, sweep, clamp, glide, stop, slow } = Pic, S = Sheet, n = 7, k = 3, AT = [180, 152], U = 45, RAIL = 330, GAP = .2;
  let t = (() => { const g = [1, 1.25, .85, 1.15, .9, 1.2, .95], all = g.reduce((a, b) => a + b); let c = -1.15; return g.map(x => (c += x / all * S.TAU)); })(), C = [7, 14, 28, 56, 112, 97, 67, 19, 26, 81, 49, 22, 25], open = 1, chosen = null, pick = 19, turn = 0, fresh = true, about = '', way = .6, still = false;   // still: while the creases change, the shadow does not turn
  // Open and folded, the sheet is seen from above. On the way the view tilts, up to TILT, so that one sees the depth of the shadow, and `way` turns this shadow in the fourth dimension.
  const TILT = .75, half = v => v * Math.PI / 2, lean = v => TILT * Math.sin(Math.PI * v), pose = (v = open, T = t) => { const P = S.pose(n, k, T, half(v), way), c = Math.cos(lean(v)), s = Math.sin(lean(v)), see = p => [AT[0] + U * p[0], AT[1] - U * (c * p[1] + s * p[2])]; return { corner: q => see(P.corner(q)), point: (p, q) => see(P.point(p, q)), center: p => see(P.center(p)) }; };
  const where = (q, v, T) => pose(v, T).corner(q), rim = S.edge(n, k);
  const panels = D => S.panels(D, n), size = ps => Math.abs(ps.reduce((s, p, i) => { const q = ps[(i + 1) % ps.length]; return s + p[0] * q[1] - p[1] * q[0]; }, 0) / 2), corners = (p, X) => p.points.map(a => X(S.corner(p, a)));
  const inside = (ps, p) => { let c = false; ps.forEach((a, i) => { const b = ps[(i + 1) % ps.length]; if (a[1] > p[1] !== b[1] > p[1] && p[0] < a[0] + (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1])) c = !c; }); return c; };
  function draw(was = null, u = 1) {
    const at = pose(), X = at.corner, layers = was ? [[was, 1 - u], [C, u]] : [[C, 1]], round40 = Array.from({ length: 41 }, (_, i) => S.at(i / 40 * S.TAU)); let art = '';
    for (const [D, o] of layers) for (const p of panels(D).map(p => ({ p, x: corners(p, X) })).sort((a, b) => size(b.x) - size(a.x))) art += area(p.x, BLUE, { fillOpacity: (p.p.light ? .1 : .4) * o, stroke: INK, strokeWidth: 1, strokeOpacity: .6 * o, strokeLinejoin: 'round' });
    const flat = open < .004, ring = p => round40.map(q => at.point(p, q));
    for (const [D, o] of layers) for (const p of panels(D)) art += curve(ring(p), GOLD, flat ? 2.4 : 1.2, { strokeOpacity: (flat ? .5 : open > .996 ? .4 : .55) * o });
    const p = !was && panels(C).find(p => p.id === chosen); if (p) { const c = at.center(p); art += area(corners(p, X), GOLD, { fillOpacity: .22 }) + curve(ring(p), GOLD, 3) + corners(p, X).map(q => line(c, q, GOLD, 2)).join('') + dot(c, 3, GOLD); }
    for (const [D, o] of layers) for (const q of D) art += dot(X(q), rim.includes(q) ? 4.2 : 5, INK, { stroke: PAPER, strokeWidth: 1.3, opacity: o });
    const P = panels(C).length, said = p && about === 'panel' ? `Its ${p.points.length} corners are on its circle` : open < .004 ? 'All the circles have become one' : open > .996 ? `${P} panels, ${P} circles of one size` : 'On the way: a shadow from 4D';
    show(art + rail(RAIL, open, [[0, 'folded flat'], [1, 'open']]) + (fresh && !was ? Direct.grip(X(pick), 14) : ''), said, open > .5 ? 'Fold it' : 'Open it');
    idle();
  }
  // Open or folded flat, nothing turns. Then the small button that stops the turn is dimmed and says so.
  const IDLE = 'It turns only on the way'; let spin = null, name = '';
  function idle() { const flat = !(open > 0 && open < 1); if (!spin || flat === !!spin.style.opacity) return; if (flat) name = spin.title; spin.style.opacity = flat ? '.4' : ''; spin.title = flat ? IDLE : spin.title === IDLE ? name : spin.title; spin.setAttribute('aria-label', spin.title); }
  const calmly = () => { stop(); fresh = false; };
  function nearest(p, reach) { let best = null, d = reach; for (const q of C) { const x = where(q), e = Math.hypot(p[0] - x[0], p[1] - x[1]); if (e < d) { d = e; best = q; } } return best; }
  // The smallest change of the angles that brings a corner to the hand. Every circle keeps its size.
  function pull(q, to) { for (let r = 0; r < 4; r++) { const p = where(q), e = [to[0] - p[0], to[1] - p[1]]; if (Math.hypot(...e) < .3) return; const J = t.map((_, j) => { const T = [...t]; T[j] += 1e-4; const w = where(q, open, T); return [(w[0] - p[0]) / 1e-4, (w[1] - p[1]) / 1e-4]; }); let a = .03 * U * U, b = 0, d = a; for (const [v, w] of J) { a += v * v; b += v * w; d += w * w; } const det = a * d - b * b, f = [(d * e[0] - b * e[1]) / det, (a * e[1] - b * e[0]) / det]; t = S.spread(t.map((x, j) => x + clamp(J[j][0] * f[0] + J[j][1] * f[1], -.2, .2)), GAP); } }
  function swap(q) { const can = S.swaps(C, n), s = q === undefined ? [...can.values()][turn++ % can.size] : can.get(q); if (!s) return false; calmly(); const was = C; C = S.swap(C, s); chosen = null; about = ''; still = true; glide([0], [1], u => { still = u[0] < 1; draw(still ? was : null, u[0]); }, 500); return true; }
  const fold = to => { calmly(); about = ''; glide([open], [to], v => { open = v[0]; draw(); }, 1500); };
  sweep(RAIL, () => open, v => { fresh = false; about = ''; open = v < .02 ? 0 : v > .98 ? 1 : v; draw(); }, {
    hold: p => nearest(p, 15) !== null, enter: () => fold(open > .5 ? 0 : 1),
    other: p => { const q = nearest(p, 22); if (q === null) return null; const x = where(q), o = [x[0] - p[0], x[1] - p[1]]; return h => { fresh = false; about = ''; pull(q, [h[0] + o[0], h[1] + o[1]]); draw(); }; },
    tap: p => {
      const q = nearest(p, 15); if (q !== null && swap(q)) return; const at = pose(), P = panels(C).map(f => ({ f, x: corners(f, at.corner) })).filter(f => inside(f.x, p)).sort((a, b) => size(a.x) - size(b.x)); if (!P.length) return false;
      calmly(); const i = P.findIndex(f => f.f.id === chosen); chosen = P[(i + 1) % P.length].f.id; about = 'panel'; draw();
    },
  });
  slow(d => { way += 2 * d; draw(); }, { when: () => !still && open > 0 && open < 1 }); spin = el.querySelector('.spin');
  btns[0].onclick = () => fold(open > .5 ? 0 : 1); btns[1].onclick = () => swap(); draw();
})();
