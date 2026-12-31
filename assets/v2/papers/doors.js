// Live picture for "Which pieces of the amplituhedron fit together?": a hexagon that stands for the matrix, and a spot in it at which the picture cuts across the region. The cut is a fan, and two pieces of the
// region fill it from its two ends, like sliding doors. The reader drags a corner until the doors overlap. Uses doors-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, out, btns, BLUE, GOLD, INK, SOFT, RULE, PAPER, line, dot, area, curve, word, clamp, mix, show, keys, glider } = Pic, { whole, place, sign, delta, crossings, fan, spot, allowed, closest, move, inner, slack, GRID } = Doors;
  // Four hexagons to start from, corners 0 to 5. In each of them the pieces do not overlap. In the one called MEET they do.
  const HEX = [
    [[50, 205], [214, 284], [292, 232], [308, 108], [212, 34], [78, 70]],
    [[62, 238], [228, 286], [312, 196], [286, 84], [196, 28], [52, 118]],
    [[40, 168], [176, 288], [296, 264], [322, 150], [262, 44], [112, 40]],
    [[74, 262], [246, 278], [322, 188], [300, 74], [190, 34], [46, 134]]
  ], MEET = [[75, 220], [149, 286], [324, 206], [310, 108], [135, 56], [35, 87]], PIECES = [[0, 3, 4], [1, 2, 5]], walk = glider(), drift = glider(), far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), grain = p => p.map(v => Math.round(v * GRID) / GRID), polar = (c, r, a) => [c[0] + r * Math.cos(a), c[1] - r * Math.sin(a)];
  // P: the corners. own: a spot that the reader has chosen, or null, and then the picture chooses it. pick: what the arrow keys move, a corner or 6, the spot.
  let shape = 0, P = HEX[0], own = null, pick = 4;
  const angle = (p, q) => Math.atan2(p[1] - q[1], q[0] - p[0]), from = (a, b) => { while (a < b) a += 2 * Math.PI; while (a >= b + 2 * Math.PI) a -= 2 * Math.PI; return a; };
  const pie = (c, a, b, r, col, o) => { const k = Math.max(1, Math.ceil((b - a) / .05)); return area([c, ...[...Array(k + 1)].map((_, i) => polar(c, r, a + (b - a) * i / k))], col, o); };
  const here = (Q = P.map(whole)) => own ? whole(own) : spot(Q);
  function said(d, F) {
    if (!own) return d > 0 ? 'The two pieces overlap' : d < 0 ? 'The two pieces do not overlap' : 'The three long diagonals just meet';
    if (F.edge) return 'This spot is exactly on an edge';
    return F.first && F.second ? (F.meet > 0 ? 'At this spot they overlap' : F.meet < 0 ? 'At this spot there is a gap' : 'At this spot the doors just touch') : F.first ? 'Only the blue piece reaches this spot' : F.second ? 'Only the gold piece reaches this spot' : 'Neither piece reaches this spot';
  }
  function draw() {
    const Q = P.map(whole), d = sign(delta(Q)), p = here(Q), c = place(p), F = fan(Q, p), R = clamp(Math.min(c[0], 360 - c[0], c[1], 316 - c[1]) - 5, 30, 76);
    // The ends of the fan and of the two doors: away from corner 0, towards 5, towards 4, away from 1.
    const a = angle(P[0], c), b = from(angle(c, P[5]), a), blue = from(angle(c, P[4]), a), gold = from(angle(P[1], c), a), sight = (s, t, col, d = far(s, t)) => d > 14 ? line(s, t, col, 1.7, { strokeDasharray: '1 5', strokeLinecap: 'round' }) : '';
    show(PIECES.map((I, k) => area(I.map(i => P[i]), k ? GOLD : BLUE, { fillOpacity: .1 })).join('') + [[0, 3], [1, 4], [2, 5]].map(([i, j]) => line(P[i], P[j], RULE, 1.4)).join('') + (d > 0 ? area(crossings(Q).map(place), INK, { fillOpacity: .16, stroke: INK, strokeWidth: 1.4, strokeLinejoin: 'round' }) : '') + curve([...P, P[0]], INK, 2.2)
      + sight(P[0], c, BLUE) + sight(P[1], c, GOLD) + sight(polar(c, R, blue), P[4], BLUE, far(c, P[4]) - R) + sight(polar(c, R, b), P[5], GOLD, far(c, P[5]) - R) + pie(c, a, b, R, PAPER, { fillOpacity: .88, stroke: SOFT, strokeWidth: 1.2, strokeLinejoin: 'round' })
      + (F.first ? pie(c, a, blue, R, BLUE, { fillOpacity: .56, class: 'first' }) : '') + (F.second ? pie(c, gold, b, R, GOLD, { fillOpacity: .56, class: 'second' }) : '') + (F.meet > 0 ? pie(c, gold, blue, R, INK, { fillOpacity: .88, class: 'both' }) : '') + dot(c, 6.5, PAPER, { stroke: INK, strokeWidth: 2 })
      + P.map((q, i) => dot(q, 11, PIECES[0].includes(i) ? BLUE : GOLD, { stroke: PAPER, strokeWidth: 2 }) + word(q[0], q[1] + 4.5, i, { c: PAPER })).join('') + Direct.grip(pick < 6 ? P[pick] : c, pick < 6 ? 19 : 14), said(d, F), 'New hexagon', d > 0 ? 'Pull them apart' : 'Push together');
  }
  // As soon as a corner moves, the picture chooses the spot again. It glides there, and it stays inside the hexagon even if the corner is faster.
  function free() { if (!own) return; const s = own; drift.glide([1], [0], ([u]) => { const q = mix(place(spot(P.map(whole))), s, u); own = u ? closest(inner(P), q) || q : null; draw(); }, 350); }
  function corner(i, q) { P = move(P, i, q); if (own) { const t = closest(inner(P), own); own = t ? grain(t) : null; } draw(); }
  const seat = q => { drift.stop(); own = grain(closest(inner(P), q)); draw(); }, near = p => { let b = -1, d = 28; P.forEach((q, i) => { const e = far(p, q); if (e < d) { d = e; b = i; } }); return b; };
  Direct.on(svg, {
    grab: p => near(p) >= 0 || far(place(here()), p) < 24,
    tap: p => { const i = near(p); if (i >= 0) { pick = i; return draw(); } pick = 6; walk.glide(place(here()), closest(inner(P), p), seat, 350); },
    drag: p => { const i = near(p), o = i < 0 ? place(here()) : P[i], d = [o[0] - p[0], o[1] - p[1]]; let first = true; return q => { const to = [q[0] + d[0], q[1] + d[1]]; if (first) { walk.stop(); pick = i < 0 ? 6 : i; if (i >= 0) free(); first = false; } if (i < 0) seat(to); else corner(i, to); }; }
  });
  // All corners go to the hexagon H, one after the other in small steps, and it stays convex on the way.
  function all(H) { const S = P; own = null; drift.stop(); walk.glide([0], [1], ([u]) => { if (u === 1) P = H; else S.forEach((p, i) => { P = move(P, i, mix(p, H[i], u)); }); draw(); }, 900); }
  // Moves one corner so that the doors overlap, or leave a gap, in a way that is easy to see: the wider the angle and the shorter the way, the better. If no corner can do it alone, all of them move.
  function slide() {
    const want = delta(P.map(whole)) > 0n ? -1 : 1, A = P.map((_, i) => allowed(P, i)); let best = null;
    for (let r = 12; r < 300; r += 12) for (let i = 0; i < 6; i++) for (let k = 0; k < 16; k++) { const to = [P[i][0] + r * Math.cos(k * Math.PI / 8), P[i][1] + r * Math.sin(k * Math.PI / 8)]; if (closest(A[i], to) !== to) continue; const s = want * slack(P.map((p, j) => j === i ? grain(to) : p)), v = Math.min(s, .4) - r / 500; if (s > .2 && (!best || v > best.v)) best = { i, to, v }; }
    walk.stop(); if (!best) return all(want > 0 ? MEET : HEX[shape]); pick = best.i; free(); walk.glide(P[best.i], best.to, q => corner(best.i, q), 900);
  }
  const other = () => { shape = (shape + 1) % HEX.length; all(HEX[shape]); }, step = (x, y) => s => { walk.stop(); const k = s ? 2 : 7; if (pick < 6) { free(); corner(pick, [P[pick][0] + k * x, P[pick][1] + k * y]); } else { const c = place(here()); seat([c[0] + k * x, c[1] + k * y]); } }, choose = i => () => { pick = i; draw(); };
  keys({ ArrowLeft: step(-1, 0), ArrowRight: step(1, 0), ArrowUp: step(0, -1), ArrowDown: step(0, 1), Enter: slide, s: choose(6), S: choose(6), ...Object.fromEntries(P.map((_, i) => [i, choose(i)])) });
  out.style.flex = '1 0 100%';          // the line below the picture has a row of its own, so the buttons stay where they are whatever it says
  btns[0].addEventListener('click', other); btns[1].addEventListener('click', slide); draw();
})();
