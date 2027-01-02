// Live picture for "Can the amplitude be written with positive terms only?". First a pentagon: its area as a triangle minus two corners, and without a minus sign as half of some parallelograms in its double.
// Then eight particles: the 20 terms of the usual formula and the 176 positive terms of the paper, at the same point. Uses slices.js, terms-core.js, slice-view.js, plus-terms.js and plus-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, out, btns, BLUE, GOLD, INK, SOFT, PAPER, line, dot, box, area, word, clamp, show, keys, glide, stop } = Pic, { range } = Terms, { add, unit, corners, common } = Plus, size = Plus.area;
  let many = false;
  // ---- The pentagon. Its sides keep their directions: the floor, the right wall, the right roof, the left roof and the left wall. h holds their distances from a point inside. Lengths are in units of the drawing, y upwards.
  const A = [-90, -20, 46, 146, 192], LEFT = [76, 122], RIGHT = [258, 126], SQUARE = 400, at = (O, p) => [O[0] + p[0], O[1] - p[1]], dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  let h = [28, 38, 22, 36, 36], t = [4, -8], s = null, V, E;   // t is the corner-to-corner shift of the loose copy, a point of the pentagon. On the right roof s tells how far along: there nothing overlaps.
  const shape = () => { V = corners(A, h); E = V.map((p, j) => add(p, V[(j + 4) % 5], -1)); }, big = g => corners([A[0], A[2], A[3]], [g[0], g[2], g[3]]), shift = () => s === null ? t : add(V[1], E[2], s);
  // All sides have to stay long enough to take hold of, and both drawings have to stay in their places.
  const fits = g => { const v = corners(A, g), b = big(g), side = v.map((p, j) => Plus.cross(unit(A[j]), add(p, v[(j + 4) % 5], -1))); return Math.min(...g) >= 16 && Math.min(...side) > 14 && b.every(p => p[0] > -72 && p[0] < 70) && v.every(p => Math.abs(p[0]) < 49 && p[1] < 49.5 && p[1] > -42); };
  const push = (j, d) => { const g = h.slice(), was = h[j]; let a = 0, b = 1; g[j] = d; if (!fits(g)) { for (let n = 0; n < 20; n++) { const m = (a + b) / 2; g[j] = was + m * (d - was); if (fits(g)) a = m; else b = m; } g[j] = was + a * (d - was); } h = g; shape(); if (s === null) t = inside(t); };
  // The point of the pentagon that is closest to p.
  const inside = p => { if (V.every((a, j) => Plus.cross(E[(j + 1) % 5], add(p, a, -1)) >= 0)) return p; return V.map((a, j) => { const e = E[(j + 1) % 5], u = clamp(((p[0] - a[0]) * e[0] + (p[1] - a[1]) * e[1]) / (e[0] ** 2 + e[1] ** 2), 0, 1); return add(a, e, u); }).sort((a, b) => dist(a, p) - dist(b, p))[0]; };
  // Puts the loose copy at p. Close to the right roof it snaps to it, and close to the ends of the roof to these.
  const slide = (p, snap = 7) => { p = inside(p); const e = E[2], l = Math.hypot(...e), v = add(p, V[1], -1), u = (v[0] * e[0] + v[1] * e[1]) / l ** 2, c = clamp(u, 0, 1); if (dist(p, add(V[1], e, c)) < snap) { s = c * l < 6 ? 0 : (1 - c) * l < 6 ? 1 : c; } else { s = null; t = p; } draw(); };
  // The numbers on the page, in tenths of a square of 20 by 20. Each is the true one, rounded up or down in such a way that the sums on the page are right: triangle - corner - corner = a, and rest = 2 a + overlap.
  function numbers(triangle, left, right, overlap) {
    const v = [triangle, left, right, overlap].map(x => 10 * x / SQUARE), a = Math.round(v[0] - v[1] - v[2]), near = x => [Math.round(x), Math.round(x) + (x > Math.round(x) ? 1 : -1)], one = x => (x / 10).toFixed(1);
    const [, x, y, z] = near(v[0]).flatMap(x => near(v[1]).flatMap(y => near(v[2]).map(z => [Math.abs(x - v[0]) + Math.abs(y - v[1]) + Math.abs(z - v[2]), x, y, z]))).filter(([, x, y, z]) => x - y - z === a).sort((p, q) => p[0] - q[0])[0];
    const rest = 2 * (v[0] - v[1] - v[2]) + v[3], o = near(v[3]).filter(o => o >= 0 && Math.abs(2 * a + o - rest) < 1).sort((p, q) => !p - !q)[0]; return { usual: `${one(x)} − ${one(y)} − ${one(z)} = ${one(a)}`, rest: `rest ${one(2 * a + o)} = 2 × ${one(a)}` + (overlap ? ` + ${one(o)}` : '') };
  }
  function pentagon() {
    const P = V.map(p => at(LEFT, p)), B = big(h), c1 = [B[0], V[1], V[0]], c2 = [B[2], V[4], V[3]], a = size(V), S = shift(), one = V.map(p => add(p, V[4])), loose = V.map(p => add(p, S)), both = common(one, loose), over = s === null ? Math.abs(size(both)) : 0; let m = '';
    // Left: the triangle, its two corners and the pentagon.
    m += area(B.map(p => at(LEFT, p)), 'none', { stroke: SOFT, strokeWidth: 1.4, strokeDasharray: '4 3', strokeLinejoin: 'round' }) + [c1, c2].map(c => { const q = c.map(p => at(LEFT, p)), x = [0, 1].map(i => (q[0][i] + q[1][i] + q[2][i]) / 3); return area(q, GOLD, { fillOpacity: .4 }) + word(x[0], x[1] + 5, '−', { c: INK, big: true }); }).join('') + area(P, BLUE, { fillOpacity: .1, stroke: INK, strokeWidth: 2, strokeLinejoin: 'round' }) + P.map((p, j) => dot([(p[0] + P[(j + 4) % 5][0]) / 2, (p[1] + P[(j + 4) % 5][1]) / 2], 3.2, PAPER, { stroke: INK, strokeWidth: 1.6 })).join('');
    // Right: the double, the fixed copy, the loose one, and the rest.
    m += area(V.map(p => at(RIGHT, add(p, p))), BLUE, { fillOpacity: .2, stroke: INK, strokeWidth: 2, strokeLinejoin: 'round' }); let tiles = [];
    if (s !== null) { tiles = [...Plus.rest(add(V[4], V[4]), [E[0], E[1], E[2].map(x => s * x)]), ...Plus.rest(add(S, S), [E[2].map(x => (1 - s) * x), E[3], E[4]])].filter(q => size(q) > 1); m += tiles.map(q => { const r = q.map(p => at(RIGHT, p)), x = [0, 1].map(i => (r[0][i] + r[2][i]) / 2); return area(r, BLUE, { fillOpacity: .55, stroke: PAPER, strokeWidth: 1.5, strokeLinejoin: 'round' }) + (size(q) > 260 ? word(x[0], x[1] + 5, '+', { c: INK, big: true }) : ''); }).join(''); }
    m += area(one.map(p => at(RIGHT, p)), PAPER, { stroke: SOFT, strokeWidth: 1.5, strokeLinejoin: 'round' }) + area(loose.map(p => at(RIGHT, p)), PAPER, { stroke: INK, strokeWidth: 2, strokeLinejoin: 'round' }); if (over > 1) m += area(both.map(p => at(RIGHT, p)), GOLD, { fillOpacity: .4, stroke: GOLD, strokeWidth: 1 });
    const say = numbers(size(B), Math.abs(size(c1)), Math.abs(size(c2)), over); m += Direct.grip(at(RIGHT, S), 20);
    m += word(84, 226, say.usual, { c: INK }) + word(262, 226, say.rest, { c: INK }) + word(LEFT[0], 22, 'a pentagon') + word(RIGHT[0], 22, 'double size');
    // Below: two copies and the rest as strips of equal height.
    const X = 96, K = 84 / a, strip = (y, v, c, f) => { let x = X; return v.map(w => { const b = box(x, y, w * K, 15, c, { fillOpacity: f, stroke: PAPER, strokeWidth: 1.2 }); x += w * K; return b; }).join(''); };
    m += word(X - 8, 255, 'two copies', { at: 'end' }) + word(X - 8, 281, 'the rest', { at: 'end' }) + box(X, 243, 2 * a * K, 15, 'none', { stroke: SOFT, strokeWidth: 1.4 }) + line([X + a * K, 243], [X + a * K, 258], SOFT, 1.4) + (s === null ? strip(269, [2 * a], BLUE, .3) + box(X + 2 * a * K, 269, over * K, 15, GOLD, { fillOpacity: .5 }) : strip(269, tiles.map(size), BLUE, .6)) + line([X + 2 * a * K, 238], [X + 2 * a * K, 289], SOFT, 1, { strokeDasharray: '2 3' });
    show(m, s === null ? 'The two copies overlap' : `No overlap: ${tiles.length} parallelograms`, s === null ? 'Show me' : 'Slide on', 'Eight particles');
  }
  // ---- Eight particles. The dot moves in the slice, and both formulas are worked out at its place.
  const C = SliceView.open(Slices.two, [110, 108]), BOX = [8, 240, 344, 56], G = range(6).map(g => Plus.terms.findIndex((x, i) => new Set(Plus.terms.slice(0, i + 1).map(y => y.f[0])).size > g)); let pos = C.trip[1].map(v => Math.round(2 * v)), pick = -1, piece = -1;
  const percent = x => x < .0005 ? 'less than 0.1%' : (100 * x).toFixed(1) + '%';   // no term is zero
  const where = () => [pos[0] / 2, pos[1] / 2];
  function eight() {
    const r = Terms.at(C, ...pos), p = Plus.positive(r.z), neg = r.signs.filter(v => v < 0).length, bad = p.signs.filter(v => v <= 0).length, P = C.put(where()), m = Plus.mosaic(p.values, ...BOX), share = p.values.reduce((a, b) => a + b, 0);
    let q = C.ground + C.draw(pick) + SliceView.bars(r, range(20), pick) + word(296, 20, '20 terms', { c: INK }) + word(296, 206, `${neg} negative`, { c: INK }) + dot(P, 7.5, BLUE, { stroke: PAPER, strokeWidth: 2 }) + Direct.grip(P, 17);
    q += m.map(([x, y, w, z], j) => box(x, y, w, z, BLUE, { fillOpacity: [.78, .5, .64, .42, .7, .56][G.filter(g => g <= j).length - 1], stroke: PAPER, strokeWidth: .8 })).join(''); if (piece >= 0) q += box(...m[piece], 'none', { stroke: INK, strokeWidth: 2 });
    q += word(8, 232, '176 terms', { at: 'start', c: INK }) + word(352, 232, piece < 0 ? `${bad} negative` : `term ${piece + 1}: ${percent(p.values[piece] / share)} of the sum`, { at: 'end', c: INK });
    show(q, `Negative: ${neg} of 20 terms, ${bad} of 176`, 'Next part', 'The pentagon');
  }
  const draw = () => many ? eight() : pentagon();
  // The dot stays inside the shape, a little away from the edge.
  const keep = p => { const m = C.mid; const ok = q => C.shape.every((a, j) => { const b = C.shape[(j + 1) % C.shape.length], e = add(b, a, -1); return Plus.cross(e, add(q, a, -1)) / Math.hypot(...e) > 1.5; }); if (ok(p)) return p; let a = 0, b = 1; for (let n = 0; n < 16; n++) { const u = (a + b) / 2; if (ok(add(m, add(p, m, -1), u))) a = u; else b = u; } return add(m, add(p, m, -1), a); };
  const move = p => { pos = keep(p).map(v => Math.round(2 * v)); draw(); }, go = (p, ms = 500) => glide(where(), p, move, ms);
  const first = () => { if (many) return go(C.next(where()), 700); if (s === null) return glide(shift(), add(V[1], E[2], .5), p => slide(p, 1), 800, () => slide(add(V[1], E[2], .5))); const to = s < .25 ? .5 : s < .75 ? 1 : 0; glide([s], [to], v => { s = v[0]; draw(); }, 800); };
  const other = () => { stop(); many = !many; pick = piece = -1; draw(); };
  const wall = p => { const q = [p[0] - LEFT[0], LEFT[1] - p[1]], d = V.map((a, j) => { const b = V[(j + 4) % 5], e = add(a, b, -1), u = clamp(((q[0] - b[0]) * e[0] + (q[1] - b[1]) * e[1]) / (e[0] ** 2 + e[1] ** 2), 0, 1); return dist(q, add(b, e, u)); }), j = d.indexOf(Math.min(...d)); return [j, d[j], q[0] * unit(A[j])[0] + q[1] * unit(A[j])[1]]; };
  const left = p => p[0] < 142 && p[1] < 234, tile = p => { const r = Plus.positive(Terms.columns(C.rows, ...pos)); return Plus.mosaic(r.values, ...BOX).findIndex(([x, y, w, z]) => p[0] >= x && p[0] <= x + w && p[1] >= y && p[1] <= y + z); };
  Direct.on(svg, {
    grab: p => many ? dist(C.put(where()), p) < 26 : left(p) ? wall(p)[1] < 12 : dist(at(RIGHT, shift()), p) < 34,
    tap: p => {
      if (many) { if (p[1] > 222) { const j = tile([clamp(p[0], 9, 351), clamp(p[1], 241, 295)]); piece = piece === j ? -1 : j; return draw(); } if (p[0] < SliceView.L - 12) return go(C.back(p)); const b = SliceView.bar(p[0], 20); pick = pick === b ? -1 : b; return draw(); }
      if (left(p)) { const [j, off, d] = wall(p); return off < 12 ? glide([h[j]], [d], v => { push(j, v[0]); draw(); }, 350) : first(); } if (p[1] > 234) return first(); glide(shift(), inside([p[0] - RIGHT[0], RIGHT[1] - p[1]]), v => slide(v, 3), 450, () => slide(shift()));
    },
    drag: p => {
      if (many) { if (p[1] > 222) return q => { const j = tile([clamp(q[0], 9, 351), clamp(q[1], 241, 295)]); if (j !== piece) { piece = j; draw(); } }; if (p[0] >= SliceView.L - 12) return q => { const b = SliceView.bar(q[0], 20); if (b !== pick) { pick = b; draw(); } }; const f = where(); return q => { stop(); move([f[0] + q[0] - p[0], f[1] - q[1] + p[1]]); }; }
      if (left(p)) { const [j] = wall(p), f = h[j], u = unit(A[j]); return q => { stop(); push(j, f + (q[0] - p[0]) * u[0] - (q[1] - p[1]) * u[1]); draw(); }; } const f = shift(); return q => { stop(); slide([f[0] + q[0] - p[0], f[1] - q[1] + p[1]]); };
    }
  });
  const by = (x, y) => () => { stop(); if (many) move(add(where(), [x / 2, y / 2])); else slide(add(shift(), [x, y]), 5); };   // a step of 8 straight up, down or to a side has to lead away from the roof again
  keys({ ArrowRight: by(8, 0), ArrowLeft: by(-8, 0), ArrowUp: by(0, 8), ArrowDown: by(0, -8), Enter: first });
  btns[0].addEventListener('click', first); btns[1].addEventListener('click', other); out.style.flex = '1 0 100%'; [6.8, 9.3].forEach((w, i) => { btns[i].style.minWidth = w + 'em'; btns[i].style.justifyContent = 'center'; });
  shape(); draw();
})();
