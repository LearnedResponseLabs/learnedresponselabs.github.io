// Live picture for "Is passing every test enough?": a closed polygon with seven corners, a point, and a line that turns around it. A band around the point is blue in the directions
// in which the line crosses six sides. The seven marks below are the tests of the paper, computed from the minors alone. All of this is decided without rounding, so the parts cannot contradict each other. Uses crossings-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, out, btns, BLUE, GOLD, INK, SOFT, RULE, PAPER, line, dot, box, area, curve, word, clamp, show, slow, keys, glider } = Pic, { N, tests, good: heart, region, hits, dial, pull } = Star;
  // The shapes to start from, each with a place for the point. The second one has no good point. S: the size of one unit; the middle of the drawing is (180, 158).
  const SHAPES = [
    [[[10, 183], [80, -235], [-212, 143], [200, -85], [-232, -93], [228, 75], [-70, -209]], [-98, 62]],
    [[[39, -38], [173, -211], [-209, 187], [187, 5], [-92, 32], [185, 72], [-21, -167]], [40, 40]],
    [[[0, 215], [92, -205], [-205, 126], [212, -52], [-214, -46], [206, 128], [-96, -200]], [120, 0]]
  ], S = .61, CX = 180, CY = 152, REACH = 22, BAND = 27, walk = glider();
  let shape = 0, X = SHAPES[0][0], o = SHAPES[0][1], turn = .5, open = false, stop = false, pick = -1, told = '', later = 0;
  const XY = p => [CX + S * p[0], CY - S * p[1]], back = p => [(p[0] - CX) / S, (CY - p[1]) / S], keep = p => [clamp(p[0], -265, 265), clamp(p[1], -240, 230)], stay = p => [clamp(p[0], -240, 240), clamp(p[1], -218, 210)],          // for a corner, and for the point, whose line has to be seen
    far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  // The line below the picture follows 350 ms after the last change, so that a screen reader says it once for each move.
  function tell(s) { if (s === told) return; const first = !told; told = s; clearTimeout(later); if (first) { out.textContent = s; return; } out.style.opacity = .4; later = setTimeout(() => { out.textContent = s; out.style.opacity = ''; }, 350); }
  const arc = (c, r, a, b, col) => { const q = t => [c[0] + r * Math.cos(t), c[1] - r * Math.sin(t)], k = Math.max(2, Math.ceil((b - a) / .12)); return curve([...Array(k + 1)].map((_, i) => q(a + (b - a) * i / k)), col, 7, { strokeLinecap: 'butt' }); };
  // The band around the point, blue first. A gold range is drawn at least .08 wide, so that it can be seen however narrow it is.
  const band = (c, D) => [...D].sort((r, s) => s.n - r.n).flatMap(r => { const d = r.n === 6 ? 0 : Math.max(0, .08 - r.to + r.from) / 2; return [0, Math.PI].map(t => arc(c, BAND, r.from + t - d, r.to + t + d, r.n === 6 ? BLUE : GOLD)); }).join('');
  // The part of the line through o that is inside the drawing.
  function reach(c, a) { const u = [Math.cos(a), -Math.sin(a)], ts = [-1, 1].map(s => Math.min(...[0, 1].map(e => { const v = s * u[e]; return Math.abs(v) < 1e-9 ? 1e9 : ((v > 0 ? [352, 300][e] : [8, 6][e]) - c[e]) / v; }))); return [c.map((v, e) => v - ts[0] * u[e]), c.map((v, e) => v + ts[1] * u[e])]; }
  // The line, its crossings and their number stand in a group of their own, the last one. The slow turn redraws only this group, so the ring that marks a handle keeps its rhythm.
  function sweep() {
    const H = hits(X, o, turn), c = XY(o), col = H.length === 6 ? BLUE : GOLD, u = [Math.cos(turn), -Math.sin(turn)], [p, q] = reach(c, turn), edge = s => c.map((v, e) => v + 12 * s * u[e]);
    svg.lastElementChild.innerHTML = (far(p, c) > 12 ? line(edge(-1), p, col, 2, { strokeDasharray: '7 5' }) : '') + (far(q, c) > 12 ? line(edge(1), q, col, 2, { strokeDasharray: '7 5' }) : '') + H.map(p => dot(XY(p), 4.5, col, { stroke: PAPER, strokeWidth: 1.5 })).join('')
      + word(12, 26, `${H.length}`, { at: 'start', big: true, halo: true }) + word(30, 25, 'sides crossed', { at: 'start', halo: true });
  }
  function draw() {
    const D = dial(X, o), least = Math.min(...D.map(r => r.n)), good = heart(X, o), T = tests(X), fails = T.filter(v => v < 0).length, G = region(X), none = !G.length, c = XY(o);
    show(((open || good) && !none ? area(G.map(XY), BLUE, { fillOpacity: .3, ...(G.length < 3 && { stroke: BLUE, strokeWidth: 6, strokeLinecap: 'round' }) }) : '') + curve([...X, X[0]].map(XY), INK, 2.2)
      + dot(c, BAND + 5, PAPER, { fillOpacity: .72 }) + band(c, D)
      + X.map((p, i) => dot(XY(p), i === pick ? 8 : 6, PAPER, { stroke: INK, strokeWidth: 2 })).join('') + dot(c, 9, good ? BLUE : GOLD, { stroke: PAPER, strokeWidth: 2 }) + Direct.grip(pick < 0 ? c : XY(X[pick]), 17) + (pick < 0 ? Direct.grip(XY(X[4]), 13) : '')
      + T.map((v, i) => { const x = 24 + 26 * i; return v < 0 ? box(x - 9, 323, 18, 18, 'none', { stroke: GOLD, strokeWidth: 2, rx: 4 }) + line([x - 4, 328], [x + 4, 336], GOLD, 2.5) + line([x + 4, 328], [x - 4, 336], GOLD, 2.5) : box(x - 9, 323, 18, 18, BLUE, { rx: 4 }) + curve([[x - 4.5, 332], [x - 1, 335.5], [x + 5, 328]], PAPER, 2.5); }).join('') + word(204, 337, fails ? `${fails} of 7 tests failed` : 'all 7 tests passed', { at: 'start' }) + '<g></g>', undefined, open ? 'Hide good points' : 'Show good points'); sweep();
    // Each of these fits into one line at the width of a phone.
    tell(stop ? 'This corner can go no farther' : none ? 'This star has no good point' : good ? 'Every line here crosses six sides' : least ? `Some line here crosses only ${least} sides` : 'Some line here misses all sides');
  }
  const place = p => { o = stay(p); draw(); }, go = p => { const f = [...o]; walk.glide(f, stay(p), place, 350); };
  function bend(i, p) { const want = keep(p); X = pull(X, i, want); stop = far(X[i], want) > 2; draw(); }
  const near = p => { if (far(XY(o), p) < REACH + 6) return -1; let b = -2, d = REACH; X.forEach((q, i) => { const e = far(XY(q), p); if (e < d) { d = e; b = i; } }); return b; };          // -1: the point, 0 to 6: a corner, -2: nothing
  Direct.on(svg, {
    grab: p => near(p) > -2, end: () => { stop = false; draw(); },
    tap: p => { const i = near(p); if (p[1] > 310) { if (p[0] > 8) toggle(); return; } if (i >= 0) { pick = i; draw(); } else { pick = -1; go(back(p)); } },
    drag: p => { const i = near(p), from = i === -1 ? o : i >= 0 ? X[i] : null, d = from && [XY(from)[0] - p[0], XY(from)[1] - p[1]]; return q => { walk.stop(); if (!from) { const c = XY(o); if (far(c, q) > 6) turn = ((Math.atan2(c[1] - q[1], q[0] - c[0])) % Math.PI + Math.PI) % Math.PI; pick = -1; return draw(); } const t = back([q[0] + d[0], q[1] + d[1]]); if (i < 0) { pick = -1; place(t); } else { pick = i; bend(i, t); } }; }
  });
  const toggle = () => { open = !open; draw(); }, other = () => { walk.stop(); shape = (shape + 1) % SHAPES.length; [X, o] = SHAPES[shape]; pick = -1; draw(); };
  const step = (dx, dy) => s => { walk.stop(); const k = s ? 2 : 8; if (pick < 0) place([o[0] + k * dx, o[1] + k * dy]); else { bend(pick, [X[pick][0] + k * dx, X[pick][1] + k * dy]); stop = false; } };
  keys({ ArrowLeft: step(-1, 0), ArrowRight: step(1, 0), ArrowUp: step(0, 1), ArrowDown: step(0, -1), Enter: toggle, 0: () => { pick = -1; draw(); }, ...Object.fromEntries(X.map((_, i) => [i + 1, () => { pick = i; draw(); }])) });
  out.style.flex = '1 0 100%';          // the line below the picture has a row of its own, so the buttons stay where they are whatever it says
  btns[0].addEventListener('click', toggle); btns[1].addEventListener('click', other); draw();
  slow(d => { turn = (turn + d) % Math.PI; sweep(); }, { rate: .3 });
})();
