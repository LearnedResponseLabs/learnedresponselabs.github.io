// Live picture for "What surrounds a folded ring?": a ring of rigid bars on a square of paper. Its joints can be pulled, the creases follow, and the square folds flat with the ring.
// Between flat and folded the drawing shows (1 - u) x + u F(x). This is a view of the sheet moving through four dimensions, x -> (cos t x, sin t F(x)), where every panel keeps its size and shape,
// seen from a direction that turns along with t. Uses wrap-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, out, btns, BLUE, GOLD, INK, RULE, PAPER, dot, area, curve, clamp, show, rail, keys, glider } = Pic, { at, fold, bend, pull } = Sheet;
  const RINGS = [
    { n: 6, k: 3, x: [[-19.2, 43.1], [26.7, 27.6], [34.8, -7.9], [19, -40.8], [-41.4, -31.4], [-38.6, 5]], y: [[22.6, 18.7], [-20.3, -3.7], [6.6, 21], [26, -9.9], [-35.2, -8.6], [.3, -17.6]] },
    { n: 5, k: 3, x: [[-2.7, 23.4], [23.6, 18.4], [33, -9.4], [-3, -26.5], [-22.8, -3.3]], y: [[6.3, 13.6], [-16.5, -.3], [4.3, 20.3], [-12.2, -15.9], [18.2, -17.6]] },
    { n: 7, k: 3, x: [[50.3, 9.5], [19.7, -31.3], [3.8, -12], [-19.7, -20.4], [-43.3, -12.3], [-46.3, 19.9], [-.8, 34.1]], y: [[10.5, 28.3], [-.7, -21.5], [11, .6], [-11.3, -10.6], [-13.6, 14.3], [18.6, 11.5], [-14.5, -22.6]] },
    { n: 8, k: 4, x: [[19.8, 19.5], [26.8, -6.2], [16.8, -34.8], [-4.4, -37.9], [-13.5, -17.7], [-28.4, -2.5], [-16.2, 15.4], [.5, 28.6]], y: [[11.7, 3.3], [-12.7, -7.4], [17.7, -8.4], [-3.7, -9], [9.2, 9.1], [-8.4, -3.1], [-5.1, 18.2], [-8.7, -2.8]] }
  ].map(r => bend(r, 0, r.x[0]));          // the numbers are rounded, and this closes the folded ring again
  // Z: the size of one unit; the middle of the sheet is (180, 160). ROAD: the height of the slider. PARTS: what is shown of the sheet.
  const Z = 1.5, CX = 180, CY = 160, ROAD = 340, REACH = 24, PARTS = ['all', 'around', 'middle'], walk = glider(), WHY = { apart: 'No farther: two joints would move apart', rim: 'No farther: this square is too small', turn: 'No farther: a joint would turn too far' };
  let which = 0, ring = RINGS[0], paper = fold(ring), u = 0, part = 0, stop = '', pick = -1, told = '', later = 0;
  const XY = p => [CX + Z * p[0], CY - Z * p[1]], back = p => [(p[0] - CX) / Z, (CY - p[1]) / Z], far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), blend = (p, q) => XY([p[0] + u * (q[0] - p[0]), p[1] + u * (q[1] - p[1])]);
  function tell(s) { if (s === told) return; const first = !told; told = s; clearTimeout(later); if (first) { out.textContent = s; return; } out.style.opacity = .4; later = setTimeout(() => { out.textContent = s; out.style.opacity = ''; }, 350); }
  // Is it still the ring that was there at the start, or does a joint stand somewhere else? The smallest step of a key is .5.
  const changed = () => ring.x.some((p, i) => far(p, RINGS[which].x[i]) > .4);
  function draw() {
    const mine = changed(), flat = !u, done = u === 1, on = PARTS[part], joints = ring.x.map((p, i) => blend(p, ring.y[i])), thin = 1 - .55 * u;
    show(paper.filter(f => on === 'all' || f.hole === (on === 'middle')).map(f => area(f.P.map(p => blend(p, at(f.g, p))), BLUE, { fillOpacity: +((f.g.c > 0 ? .13 : .5) * thin).toFixed(3), stroke: BLUE, strokeOpacity: .75, strokeWidth: .9, strokeLinejoin: 'round' })).join('')
      + curve([...joints, joints[0]], GOLD, 4) + joints.map((p, i) => dot(p, i === pick ? 9 : flat ? 7 : 5, PAPER, { stroke: GOLD, strokeWidth: 2.5 })).join('') + (flat ? Direct.grip(joints[pick < 0 ? 1 : pick], 16) : '') + rail(ROAD, u, [[0, 'open'], [1, 'folded flat']]),
      undefined, u > .5 ? 'Open' : 'Fold', ['Hide middle', 'Only middle', 'Show all'][part]);
    // Each of these fits into one line at the width of a phone.
    tell(stop ? WHY[stop] : done ? (mine ? 'Your ring is folded flat' : 'Square and ring are folded flat') : !flat ? 'The shadow shrinks, not the panels' : mine ? 'The creases follow your ring' : 'Pull a joint of the ring');
  }
  const slide = v => { u = v < .004 ? 0 : v > .996 ? 1 : v; stop = ''; if (u > 0) pick = -1; draw(); }, turnTo = v => walk.glide([u], [v], w => slide(w[0]), 1500), flip = () => turnTo(u > .5 ? 0 : 1);
  function move(i, p) { const r = pull(ring, i, p), f = r.ring === ring ? paper : fold(r.ring); stop = r.stop; if (f) { ring = r.ring; paper = f; } draw(); }
  const near = p => { if (u) return -1; let b = -1, d = REACH; ring.x.forEach((q, i) => { const e = far(XY(q), p); if (e < d) { d = e; b = i; } }); return b; }, low = p => p[1] > ROAD - 24, knob = p => far([36 + 288 * u, ROAD], p) < 26;
  Direct.on(svg, {
    grab: p => near(p) >= 0 || knob(p), end: () => { stop = ''; draw(); },
    tap: p => { const i = near(p); if (low(p)) turnTo(clamp((p[0] - 36) / 288, 0, 1)); else if (i >= 0) { pick = i; draw(); } else flip(); },
    drag: p => { const i = low(p) ? -1 : near(p), from = u, d = i >= 0 ? [XY(ring.x[i])[0] - p[0], XY(ring.x[i])[1] - p[1]] : 0, off = low(p) && Math.abs(p[0] - 36 - 288 * u) < 26 ? 36 + 288 * u - p[0] : 0; return q => { walk.stop(); if (i >= 0) { pick = i; move(i, back([q[0] + d[0], q[1] + d[1]])); } else slide(low(p) ? (q[0] + off - 36) / 288 : from + (q[0] - p[0]) / 288); }; }
  });
  const cut = () => { part = (part + 1) % 3; draw(); }, other = () => { walk.stop(); which = (which + 1) % RINGS.length; ring = RINGS[which]; paper = fold(ring); u = 0; stop = ''; pick = -1; draw(); };
  const step = (dx, dy) => s => { walk.stop(); if (pick >= 0) { const k = s ? .5 : 2, was = ring.x[pick]; move(pick, [was[0] + k * dx, was[1] + k * dy]); stop = ''; } else if (dx) slide(u + dx * .04); else flip(); };
  keys({ ArrowLeft: step(-1, 0), ArrowRight: step(1, 0), ArrowUp: step(0, 1), ArrowDown: step(0, -1), Enter: flip, 0: () => { pick = -1; draw(); }, ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map(i => [i, () => { if (i <= ring.n) { walk.stop(); u = 0; pick = i - 1; draw(); } }])) });
  out.style.flex = '1 0 100%';          // the line below the picture has a row of its own, so the buttons stay where they are whatever it says
  btns[0].addEventListener('click', flip); btns[1].addEventListener('click', cut); btns[2].addEventListener('click', other); draw();
})();
