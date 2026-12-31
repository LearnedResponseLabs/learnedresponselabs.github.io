// Live picture for "Six points at a time": two sheets of four-dimensional space that touch in a single point, the joint. Five points lie on the blue sheet and four on the gold one. The small squares are the 252 tests
// of the paper, computed in whole numbers after every move. A tap on a square shows what that test sees. Uses joint-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, out, btns, BLUE, GOLD, INK, RULE, PAPER, line, dot, word, show, keys, glider, mix } = Pic, { TESTS, SHEET, whole, place, blue, side, far, run, grid, seat, fit, conic, edge } = Joint;
  // Three arrangements to start from, as places seen from the joint, with y pointing down. In none of them the blue curve runs through the joint.
  const START = [
    [[-128, -50], [-66, -58], [-150, 12], [-112, 58], [-52, 44], [60, -52], [120, -44], [134, 26], [70, 50]],
    [[-96, -66], [-50, -28], [-146, -26], [-134, 40], [-74, 56], [30, -33], [92, -39], [134, 49], [64, 61]],
    [[-56, -46], [-112, -64], [-154, -12], [-122, 42], [-66, 26], [51, 58], [88, -62], [128, -17], [103, 35]]
  ], R = 87, O = [180, 104], SQUARE = 7.2, walk = glider(), eye = glider(), on = p => [O[0] + p[0], O[1] + p[1]], off = p => [p[0] - O[0], p[1] - O[1]], col = i => blue(i) ? BLUE : GOLD;
  // P: the points. view: the test that the reader looks at, or -1, and then u goes from 0, the points where they are, to 1, what the test sees. pick: the point that the arrow keys move.
  // coming: the new arrangement while the points glide there. Whoever does something else in the meantime starts from there, because on the way two points can stand too close.
  let shape = 0, P = START[0].map(whole), view = -1, u = 0, pick = 4, coming = null;
  const halt = () => { if (coming) { walk.stop(); P = coming; coming = null; } };
  // The squares: 36 pairs of points to look from, in three groups, and below each other the seven points that a test can leave out.
  const cell = k => { const c = Math.floor(k / 7); return [18 + 8.6 * c + (c < 6 ? 0 : c < 26 ? 7 : 14), 231 + 8.6 * (k % 7)]; }, squares = (L, c, name) => `<path class="${name}" d="${L.map(k => { const [x, y] = cell(k); return `M${x.toFixed(1)} ${y.toFixed(1)}h${SQUARE}v${SQUARE}h-${SQUARE}z`; }).join('')}" fill="${c}"/>`;
  // A conic on one sheet. A line through a known point B of it meets it in one more point, so a line that turns around B runs along the whole curve. S are the other known points. Where two points in a row
  // are more than 3 units apart, it looks at the directions between them, so that a narrow curve keeps all its parts.
  function trace(K, s, [B, ...S]) {
    const m = SHEET[s], g = [2 * K[0] * B[0] + K[1] * B[1] + K[3], K[1] * B[0] + 2 * K[2] * B[1] + K[4]], inside = p => far(p, m) < R + 9, text = p => on(p).map(c => c.toFixed(1)).join(' '), half = a => ((a % Math.PI) + Math.PI) % Math.PI; let d = '', open = false;
    const spot = a => { const c = Math.cos(a), e = Math.sin(a), t = -(g[0] * c + g[1] * e) / (K[0] * c * c + K[1] * c * e + K[2] * e * e || 1e-30); return [B[0] + t * c, B[1] + t * e]; }, A = [...Array(90)].map((_, i) => i * Math.PI / 90).concat([Math.atan2(-g[0], g[1]), ...S.map(p => Math.atan2(p[1] - B[1], p[0] - B[0]))].map(half)).sort((a, b) => a - b);
    const go = (a, p, b, q, k) => { const i = inside(p), j = inside(q), w = far(p, q); if (k && w > 3 && (i || j)) { const c = (a + b) / 2, r = spot(c); go(a, p, c, r, k - 1); go(c, r, b, q, k - 1); } else if (i && j && w <= 3) { d += `${open ? '' : `M${text(p)}`}L${text(q)}`; open = true; } else open = false; };
    A.push(A[0] + Math.PI); A.slice(1).forEach((b, i) => go(A[i], spot(A[i]), b, spot(b), 30)); return d;
  }
  // Where a test sees each point. Two points of one sheet see this whole sheet in the joint: if several numbers are there, they stand one above the other. One point of each sheet sees both sheets as lines
  // through the joint.
  function sees(t, X) {
    const [a, b] = t.from, Z = X.map(p => p), rays = []; if (side(a) === side(b)) { const S = t.six.filter(i => side(i) === side(a)); S.forEach((i, k) => { Z[i] = [0, (k - (S.length - 1) / 2) * 14]; }); if (side(t.out) === side(a)) Z[t.out] = [0, 0]; return { Z, rays }; }
    for (const F of t.from) { const s = side(F), S = [...X.keys()].filter(i => side(i) === s && i !== F), E = edge(X[F], S.map(i => X[i])), up = (X[F][1] > 0 ? -1 : 1) * (s ? .72 : .3), w = [(s ? 1 : -1) * Math.cos(up) * 138, Math.sin(up) * 138]; S.forEach((i, k) => { Z[i] = [w[0] * E[k], w[1] * E[k]]; }); rays.push([[-w[0] * .2, -w[1] * .2], [w[0] * 1.14, w[1] * 1.14]]); }
    return { Z, rays };
  }
  function draw() {
    const fails = run(P), n = fails.filter(Boolean).length, X = P.map(place), t = view < 0 ? null : TESTS[view], { Z, rays } = t ? sees(t, X) : { Z: X, rays: [] }, Y = X.map((p, i) => mix(p, Z[i], t ? u : 0)), same = t && !rays.length ? side(t.from[0]) : -1, fade = s => t && (rays.length || same === s) ? 1 - .86 * u : 1;
    // The curves. If a test leaves out a blue point, it is about the conic through the other four and the joint. Both conics pass through these four, and so do all between them.
    let K = conic(X.slice(0, 5)), known = X.slice(0, 5); if (t && same === 1 && blue(t.out)) { known = known.filter((_, i) => i !== t.out); const to = conic([...known, [0, 0]]), s = to.reduce((v, c, i) => v + c * K[i] * 60 ** [4, 4, 4, 2, 2, 0][i], 0) < 0 ? -1 : 1; K = mix(K, to.map(v => s * v), u); }
    const gold = [[0, 0], ...X.slice(5)], curve = (K, s, L) => `<path class="${s ? 'gold' : 'blue'}" d="${trace(K, s, L)}" fill="none" stroke="${s ? GOLD : BLUE}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="${fade(s).toFixed(2)}"/>`, good = L => L.filter(k => !fails[k]), all = [...TESTS.keys()], ring = view >= 0 ? cell(view) : null;
    show([0, 1].map(s => dot(on(SHEET[s]), R, s ? GOLD : BLUE, { fillOpacity: .09 * fade(s), stroke: s ? GOLD : BLUE, strokeWidth: 1.2, strokeOpacity: .5 * fade(s) })).join('') + curve(K, 0, known) + curve(conic(gold), 1, gold) + rays.map(([a, b]) => line(on(a), on(b), INK, 2.4, { strokeOpacity: u.toFixed(2), strokeLinecap: 'round' })).join('')
      + line(on([0, -10]), on([0, 10]), INK, 1.6) + dot(O, n ? 4 : 6, PAPER, { stroke: INK, strokeWidth: n ? 2 : 3 }) + word(180, 207, 'joint')
      + Y.map((p, i) => { const q = on(p), from = t && t.from.includes(i); return `<g class="point" opacity="${(t && i === t.out ? 1 - .78 * u : 1).toFixed(2)}">${from ? dot(q, 14.5, 'none', { stroke: INK, strokeWidth: 2, strokeDasharray: '4 3', strokeOpacity: u.toFixed(2) }) : ''}${dot(q, 10, col(i), { stroke: PAPER, strokeWidth: 1.5 })}${word(q[0], q[1] + 4.5, i + 1, { c: PAPER })}</g>`; }).join('') + (t ? '' : Direct.grip(on(X[pick]), 18))
      + [[2.5, 1, 1], [15.5, 0, 1], [30.5, 0, 0]].map(([c, ...s], g) => s.map((v, k) => dot([18 + 8.6 * c + 7 * g + 4 + (k ? 5 : -5), 221], 3.6, v ? GOLD : BLUE)).join('')).join('') + squares(good(all), n ? RULE : BLUE, 'pass') + squares(all.filter(k => fails[k]), INK, 'fail') + (ring ? `<rect class="ring" x="${(ring[0] - 2.2).toFixed(1)}" y="${(ring[1] - 2.2).toFixed(1)}" width="${SQUARE + 4.4}" height="${SQUARE + 4.4}" rx="3" fill="none" stroke="${GOLD}" stroke-width="2.4"/>` : ''),
      t ? `From ${t.from.map(i => i + 1).join(' and ')}: ${t.six.map(i => i + 1).join(' ')} fit ${fails[view] ? 'no conic' : rays.length ? 'two lines' : 'a conic'}` : n ? `${n} of 252 tests fail` : 'All 252 tests pass', t ? 'Next test' : 'Look at one test', t ? 'Back' : n ? 'Fit it for me' : 'New points');
  }
  // Looking at a test, and back.
  const look = k => { view = k; u = 0; eye.glide([0], [1], v => { u = v[0]; draw(); }, 700); }, scan = k => { if (k === view && u === 1) return; eye.stop(); view = k; u = 1; draw(); }, leave = () => { eye.stop(); view = -1; u = 0; }, back = () => eye.glide([u], [0], v => { u = v[0]; draw(); }, 450, () => { leave(); draw(); });
  const next = () => { halt(); const fails = run(P), some = fails.some(Boolean); for (let k = 1; k <= 252; k++) { const j = (view + (some ? k : 37 * k) + 252) % 252; if (!some || fails[j]) return look(j); } };
  const put = (i, q, reach) => { P = seat(P, i, q, reach); draw(); }, go = (i, to, ms) => { pick = i; const from = place(P[i]); walk.glide(from, to, v => put(i, v), ms); };
  function second() {
    halt(); if (view >= 0) return back(); walk.stop(); const best = run(P).some(Boolean) && fit(P); if (best) return go(best.i, best.to, 900);
    shape = (shape + 1) % START.length; const from = P.map(place), to = START[shape]; coming = to.map(whole);
    // Each point goes straight to its new place. Two of them can meet on the way, so every frame puts them beside each other and out of line, by less than a unit, and the count stays right.
    walk.glide([0], [1], ([t]) => { if (t === 1) P = coming; else to.forEach((q, i) => { P = grid(P, i, mix(from[i], q, t)); }); draw(); }, 700, () => { coming = null; });
  }
  const near = p => P.reduce((b, q, i) => { const d = far(on(place(q)), p); return d < b[1] ? [i, d] : b; }, [-1, 1e9]), square = p => TESTS.reduce((b, _, k) => { const c = cell(k), d = far([c[0] + SQUARE / 2, c[1] + SQUARE / 2], p); return d < b[1] ? [k, d] : b; }, [-1, 1e9])[0], low = p => p[1] > 213;
  Direct.on(svg, {
    grab: p => near(p)[1] < 24,
    tap: p => { halt(); if (low(p)) return look(square(p)); if (view >= 0) return back(); const [i, d] = near(p); if (d < 15) { pick = i; return draw(); } go(i, off(p), 400); },
    drag: p => { if (low(p)) return q => scan(square([q[0], Math.max(q[1], 231)])); let i = -1, d; return q => { if (i < 0) { halt(); walk.stop(); leave(); pick = i = near(p)[0]; const s = place(P[i]); d = [s[0] - off(p)[0], s[1] - off(p)[1]]; } put(i, [off(q)[0] + d[0], off(q)[1] + d[1]]); }; }
  });
  const step = (x, y) => s => { halt(); walk.stop(); leave(); const k = s ? 1 : 4, p = place(P[pick]); put(pick, [p[0] + k * x, p[1] + k * y], s ? .7 : 3); }, choose = i => () => { halt(); leave(); pick = i; draw(); };
  keys({ ArrowLeft: step(-1, 0), ArrowRight: step(1, 0), ArrowUp: step(0, -1), ArrowDown: step(0, 1), Enter: next, ...Object.fromEntries(P.map((_, i) => [i + 1, choose(i)])) });
  out.style.flex = '1 0 100%';          // the line below the picture has a row of its own, so the buttons stay where they are whatever it says
  btns[0].addEventListener('click', next); btns[1].addEventListener('click', second); draw();
})();
