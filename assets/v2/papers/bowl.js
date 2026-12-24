// Live picture for "Galashin's Conjecture 4.3 via a convex gradient", in the smallest case. The three angles of a triangle are a point of the floor. The side
// lengths tilt a bowl above it, and the only lowest point of the tilted bowl stands over the angles. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, btns, calm, BLUE, GOLD, SOFT, PAPER, line, dot, curve, area, word, clamp, show, keys, slow, glide, stop, rx, ry, mm, mul } = Pic, C = Core;
  const N = 12, TOP = 236, RIM = -Math.PI * Math.log(2), TALL = .5, FLOOR = -1, names = ['A', 'B', 'C'], BASE = [0, 1, 2].map(i => { const t = Math.PI * (2 * i / 3 - .5); return [1.22 * Math.cos(t), 1.22 * Math.sin(t)]; });
  let V = [[134, 276], [72, 360], [288, 360]], sides, ball, turn = -.9, frame = 0, wait = 0, O = [180, 100], K = 80;
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), measure = W => { const l = [dist(W[1], W[2]), dist(W[0], W[2]), dist(W[0], W[1])], g = Math.cbrt(l[0] * l[1] * l[2]); return l.map(x => x / g); };
  const angles = l => [0, 1, 2].map(i => { const [a, b, c] = [l[i], l[(i + 1) % 3], l[(i + 2) % 3]]; return Math.acos(clamp((b * b + c * c - a * a) / (2 * b * c), -1, 1)); });
  const high = a => TALL * (C.bowl(a, sides) - RIM), place = (a, h) => { const s = [0, 1].map(k => a.reduce((t, x, i) => t + x / Math.PI * BASE[i][k], 0)); return [s[0], h, s[1]]; };
  // The triangle with the ball's angles, standing on the side from B to C.
  const ghost = a => { const [, q, r] = V, u = [r[0] - q[0], r[1] - q[1]], k = Math.sin(a[2]) / Math.sin(a[0]), c = k * Math.cos(a[1]), s = k * Math.sin(a[1]); return [q[0] + c * u[0] + s * u[1], q[1] + c * u[1] - s * u[0]]; };
  const view = () => mm(rx(.66), ry(turn)), to = v => [O[0] + K * v[0], O[1] - K * v[1]], left = () => Math.max(...C.slope(ball, sides).map(Math.abs)), still = () => left() < 2e-4;
  let mesh = [];
  // The more the bowl is tilted, the smaller it is drawn, so that it always fits.
  const fit = () => { const over = .79 * TALL * Math.PI * Math.max(...sides.map(x => -Math.log(x))) + .75; K = 220 / (over + 1.54); O = [180, 12 + K * over]; };
  function draw() {
    fit(); const R = view(), at = (a, h) => mul(R, place(a, h)), G = [], sheet = []; mesh = [];
    for (let i = 0; i <= N; i++) { G.push([]); for (let j = 0; j <= N - i; j++) { const a = [i, j, N - i - j].map(x => x / N * Math.PI), p = at(a, high(a)); G[i].push(p); if (i && j && i + j < N) mesh.push({ a, at: to(p) }); } }
    const tile = (p, q, r) => { const u = q.map((x, k) => x - p[k]), v = r.map((x, k) => x - p[k]), n = C.cross3(u, v), l = Math.hypot(...n) || 1, up = n[2] < 0 ? -1 : 1; sheet.push({ z: p[2] + q[2] + r[2], ps: [p, q, r].map(to), lit: clamp(.5 + .5 * up * (n[0] * -.4 + n[1] * .6 + n[2] * .45) / l, .12, 1), out: up }); };
    for (let i = 0; i < N; i++) for (let j = 0; j < N - i; j++) { tile(G[i][j], G[i + 1][j], G[i][j + 1]); if (j < N - i - 1) tile(G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]); }
    const inner = sheet.length && Math.sign(sheet.reduce((s, t) => s + t.out, 0)) || 1, floor = [0, 1, 2].map(i => to(at([0, 1, 2].map(k => k === i ? Math.PI : 0), FLOOR))), b = at(ball, high(ball)), under = to(at(ball, FLOOR)), top = to(b);
    const skin = sheet.sort((s, t) => s.z - t.z).map(t => area(t.ps, `color-mix(in srgb, ${BLUE} ${Math.round(26 + 66 * (1 - t.lit))}%, ${PAPER})`, { stroke: PAPER, strokeWidth: .8, strokeOpacity: .55, strokeLinejoin: 'round', ...(t.out === inner ? {} : { opacity: .5 }) })).join('');
    const rim = curve([...G.map(g => g[0]), ...G[N].length ? [] : [], ...G.map((g, i) => G[N - i][i]), ...G[0].slice(0).reverse()].map(to), BLUE, 2.2); const done = still(), deg = ball.map(x => Math.round(x * 180 / Math.PI)), g = ghost(ball), mid = floor.reduce((s, p) => [s[0] + p[0] / 3, s[1] + p[1] / 3], [0, 0]), t = angles(sides), far = V.reduce((s, p) => [s[0] + p[0] / 3, s[1] + p[1] / 3], [0, 0]);
    const tag = (p, c, d) => { const l = Math.hypot(p[0] - c[0], p[1] - c[1]) || 1; return [p[0] + d * (p[0] - c[0]) / l, Math.min(378, p[1] + d * (p[1] - c[1]) / l + 5)]; };
    show(area(floor, `color-mix(in srgb, ${GOLD} 12%, ${PAPER})`, { stroke: SOFT, strokeWidth: 1.4, strokeLinejoin: 'round' }) + floor.map((p, i) => word(...tag(p, mid, 13), names[i])).join('') + skin + rim + line(top, under, GOLD, 1.8, { strokeDasharray: '4 4' }) + dot(under, 4, GOLD) + dot(top, 9, GOLD, { stroke: PAPER, strokeWidth: 2 })
      + area(V, `color-mix(in srgb, ${BLUE} 14%, ${PAPER})`, { stroke: BLUE, strokeWidth: 2.4, strokeLinejoin: 'round' }) + (done ? '' : curve([V[1], g, V[2]], GOLD, 2.4, { strokeDasharray: '6 5' })) + V.map((p, i) => dot(p, 8, BLUE, { stroke: PAPER, strokeWidth: 2 }) + word(...tag(p, far, 23), names[i], { big: true })).join('') + Direct.grip(V[0], 17),
    `${done ? 'Lowest at' : 'Rolling'}: A ${deg[0]}°, B ${deg[1]}°, C ${180 - deg[0] - deg[1]}°`);
  }
  // For readers who ask for less motion there is no rolling: the ball is shown where it was dropped, and a moment later where it ends.
  function roll(dropped) { if (frame) return; clearTimeout(wait); if (calm.matches) { const end = () => { for (let i = 0; i < 9000 && !still(); i++) ball = C.roll(ball, sides, .06); draw(); }; if (dropped) wait = setTimeout(end, 700); else end(); return; } const tick = () => { // Nearly there, it is let run faster.
    const n = left() < .05 ? 24 : 3; for (let i = 0; i < n && !still(); i++) ball = C.roll(ball, sides, .06); draw(); frame = still() ? 0 : requestAnimationFrame(tick); }; frame = requestAnimationFrame(tick); }
  // Two corners in one place have no angles, and fail this test too.
  const moved = (i, p) => { const W = V.map((q, k) => k === i ? [clamp(p[0], 30, 330), clamp(p[1], 258, 360)] : q), u = (W[1][0] - W[0][0]) * (W[2][1] - W[0][1]) - (W[1][1] - W[0][1]) * (W[2][0] - W[0][0]), t = angles(measure(W)); return u < 0 && Math.min(...t) >= .3 && Math.max(...t) <= 2.35 ? W : null; };
  function move(i, p) { const W = moved(i, p); if (W) { V = W; sides = measure(W); roll(); } }
  const drop = p => { const m = p ? Direct.nearest(mesh, p) : mesh[Math.floor(Math.random() * mesh.length)]; if (m) { ball = m.a.slice(); draw(); roll(true); } }, hit = p => { const d = V.map(q => dist(p, q)), i = d.indexOf(Math.min(...d)); return d[i] < 30 ? i : -1; };
  Direct.on(svg, {
    grab: p => hit(p) >= 0, tap: p => { if (p[1] < TOP) drop(p); else if (hit(p) < 0) { const i = [0, 1, 2].sort((a, b) => dist(V[a], p) - dist(V[b], p)).find(k => moved(k, p)); if (i !== undefined) glide(V[i], p, q => move(i, q), 350); } },
    drag: p => { stop(); const i = hit(p); if (i >= 0) { const o = [V[i][0] - p[0], V[i][1] - p[1]]; return q => move(i, [q[0] + o[0], q[1] + o[1]]); } if (p[1] < TOP) return q => { turn += (q[0] - p[0]) / 105; p = q; draw(); }; const from = V[0]; return q => move(0, [from[0] + q[0] - p[0], from[1] + q[1] - p[1]]); }
  });
  keys({ ArrowLeft: () => move(0, [V[0][0] - 6, V[0][1]]), ArrowRight: () => move(0, [V[0][0] + 6, V[0][1]]), ArrowUp: () => move(0, [V[0][0], V[0][1] - 6]), ArrowDown: () => move(0, [V[0][0], V[0][1] + 6]), Enter: () => drop() });
  btns[0].addEventListener('click', () => drop());
  sides = measure(V); ball = angles(sides); draw(); slow(d => { turn += d; draw(); });
})();
