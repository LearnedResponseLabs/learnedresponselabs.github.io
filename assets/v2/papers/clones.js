// Live picture for "In Several Places at Once": n things, every two of them linked, each with a copy for every link. A slider sets how much room there is,
// from a plane to five dimensions. Where the links cannot all have their length, the copies stay apart, and tension remains. The model in clones-core.js runs
// while one looks. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, btns, calm, BLUE, GOLD, INK, SOFT, RULE, PAPER, line, dot, box, word, show, rail, sweep, clamp, mm, rx, ry, slow } = Pic, M = Clones, AT = [180, 178], U = 114, RAIL = 334, STOPS = [2, 3, 4, 5], NAMES = ['the plane', 'space', '4D', '5D'];
  let w = M.rest(M.make(5), 5), room = 5, R = mm(rx(-.42), ry(.5)), sway = 0, hand = null, frame = 0, left = 0, fresh = true;
  for (let r = 5; r > 3; r -= .05) M.rest(w, r, 60); room = 3; M.rest(w, 3); left = 0;                                   // the layout that pressing from above leads to
  // Two more dimensions are turned into the first three by a swaying angle, as far as they are open.
  const see = p => { const a = M.open(room, 3) * .75 * Math.sin(sway), b = M.open(room, 4) * .75 * Math.cos(.8 * sway), ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), q = [ca * p[0] + sa * p[3], cb * p[1] + sb * p[4], p[2]], f = 1 - M.open(room, 2), T = f ? flat(f) : R; return [AT[0] + U * (T[0][0] * q[0] + T[0][1] * q[1] + T[0][2] * q[2]), AT[1] - U * (T[1][0] * q[0] + T[1][1] * q[1] + T[1][2] * q[2]), T[2][0] * q[0] + T[2][1] * q[1] + T[2][2] * q[2]]; };
  // Pressed into a plane, the layout is seen from above, whatever the turn was before.
  const flat = f => { const a = Math.atan2(R[0][1], R[0][0]), Z = [[Math.cos(a), Math.sin(a), 0], [-Math.sin(a), Math.cos(a), 0], [0, 0, 1]], m = f * f * (3 - 2 * f), Q = R.map((r, i) => r.map((v, j) => v + (Z[i][j] - v) * m)); const u = Q[0], n = Math.hypot(...u), x = u.map(v => v / n), d = x.reduce((s, v, i) => s + v * Q[1][i], 0), y = Q[1].map((v, i) => v - d * x[i]), l = Math.hypot(...y) || 1, e = y.map(v => v / l); return [x, e, [x[1] * e[2] - x[2] * e[1], x[2] * e[0] - x[0] * e[2], x[0] * e[1] - x[1] * e[0]]]; };
  const mid = () => { const c = M.centers(w); return c[0].map((_, j) => c.reduce((s, q) => s + q[j], 0) / w.n); }, stop = () => STOPS.findIndex(s => Math.abs(room - s) < 1e-9);
  function draw() {
    const o = mid(), c = M.centers(w).map(p => see(p.map((v, j) => v - o[j]))), x = w.x.map(p => see(p.map((v, j) => v - o[j]))), T = M.tension(w), Z = [...c.map((p, i) => ({ z: p[2], s: dot(p, 9.5 + 1.8 * p[2], INK, { stroke: PAPER, strokeWidth: 2 }) })), ...x.map((p, i) => { const [a, b] = w.links[i]; return { z: p[2] - .02, s: line(p, c[a], GOLD, 3, { strokeLinecap: 'round' }) + dot(p, 4.6 + p[2], GOLD, { stroke: PAPER, strokeWidth: 1.2 }) }; })];
    let art = w.links.map(([, b], i) => line(x[i], c[b], SOFT, 1.5, { opacity: .3 + .25 * clamp(x[i][2] + .5, 0, 1) })).join('') + Z.sort((a, b) => a.z - b.z).map(q => q.s).join('');
    const none = T < 5e-3, k = stop(), said = hand ? 'Let go, and it settles' : left > 0 ? 'Settling' : none ? `No tension${k < 0 ? '' : `: ${w.n} fit in ${NAMES[k]}`}` : `Tension ${T.toFixed(2)}${k < 0 ? '' : `: ${w.n} do not fit`}`;
    art = word(14, 26, 'tension', { at: 'start' }) + box(74, 14, 232, 13, RULE, { rx: 6.5 }) + (none ? '' : box(74, 14, Math.max(13, 232 * Math.min(1, T / 1.05)), 13, GOLD, { rx: 6.5 })) + art + rail(RAIL, (room - 2) / 3, [[0, 'plane'], [1 / 3, 'space'], [2 / 3, '4D'], [1, '5D']]);
    show(art, said, `${Math.max(3, w.n - 1)} things`, `${Math.min(6, w.n + 1)} things`);
    btns[0].disabled = w.n <= 3; btns[1].disabled = w.n >= 6;
  }
  // The model runs until nothing moves any more, and only then the line under the picture gives the tension and says whether the things fit. On the way there, the bar shows it. For readers who ask for less motion it runs to the end at once.
  function run() { left = 900; if (calm.matches) { if (hand) for (let i = 0; i < 60; i++) M.step(w, room, held()); else { M.rest(w, room); left = 0; } return draw(); } if (!frame) frame = requestAnimationFrame(tick); }
  function tick() { frame = 0; let most = 0; for (let i = 0; i < 12; i++) most = Math.max(most, M.step(w, room, held())); left = hand || most > 2e-6 ? left - (hand ? 0 : 1) : 0; draw(); if (left > 0) frame = requestAnimationFrame(tick); }
  const things = n => { if (n < 3 || n > 6) return; fresh = false; w = M.resize(w, n); M.shake(w, room, .05); run(); };
  function near(p, reach = 24) { const o = mid(); let best = -1, d = reach; M.centers(w).forEach((c, i) => { const q = see(c.map((v, j) => v - o[j])), e = Math.hypot(q[0] - p[0], q[1] - p[1]); if (e < d) { d = e; best = i; } }); return best; }
  // A hand on a thing pulls it within the plane of the picture, against the middle of the layout, which stays where it is in the drawing. Anywhere else the hand turns the layout.
  const held = () => { if (!hand) return null; const o = mid(); return { p: hand.p, at: hand.from.map((v, j) => v + o[j]) }; };
  function hold(p) { const i = near(p); if (i < 0) return null; const o = mid(), c0 = M.centers(w)[i].map((v, j) => v - o[j]), T = room < 3 ? flat(1 - M.open(room, 2)) : R; return q => { fresh = false; const d = [(q[0] - p[0]) / U, -(q[1] - p[1]) / U]; hand = { p: i, from: c0.map((v, j) => j < 3 ? v + T[0][j] * d[0] + T[1][j] * d[1] : v) }; run(); }; }
  sweep(RAIL, () => (room - 2) / 3, v => { fresh = false; const r = 2 + 3 * v, s = STOPS.find(s => Math.abs(s - r) < .09); const was = room; room = s ?? r; for (const j of [2, 3, 4]) if (M.open(room, j) > 0 && M.open(was, j) === 0) { for (const x of w.x) x[j] += .16 * (w.r() - .5) * M.open(room, j); } M.shake(w, room); run(); }, {
    hold: p => near(p, 15) >= 0, other: p => hold(p) || (q => { fresh = false; R = mm(mm(rx(-(q[1] - p[1]) / 105), ry((q[0] - p[0]) / 105)), R); p = q; draw(); }),
    tap: () => { fresh = false; M.shake(w, room, 1.1); run(); }, end: () => { if (hand) { hand = null; run(); } }, enter: () => { M.shake(w, room, 1.1); run(); }, step: 1 / 12,
  });
  slow(d => { sway += 6 * d; if (room > 2) R = mm(ry(2 * d), R); if (!frame) draw(); }, { when: () => !hand && room > 2 });
  btns[0].onclick = () => things(w.n - 1); btns[1].onclick = () => things(w.n + 1); draw();
})();
