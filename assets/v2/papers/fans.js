// Live picture for "Sharp stability across a rank-three Plücker 2-sum": two fans of arrows on the pages of an open book, in the best arrangement.
// Move arrows away from it and see how steeply the score falls. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, btns, BLUE, GOLD, INK, SOFT, RULE, line, dot, area, box, arrow, word, clamp, show, keys, mul, mm, rx, ry, slow, glide, stop } = Pic, { BEST, PAGE, GENTLE, LEAST, from } = Fans;
  const S = 100, C = [180, 108], WIDE = 1.45, TALL = .95, OPEN = .62, FOOT = 266, out = [[-Math.cos(OPEN), 0, Math.sin(OPEN)], [Math.cos(OPEN), 0, Math.sin(OPEN)]], page = i => i < 3 ? 0 : 1, HUE = [BLUE, GOLD];
  let X = BEST.map(v => v.slice()), pick = 2, held = false, R = rx(.3), sway = 0;
  // From a place on a page to the drawing. The pages are drawn wider than the arrows are measured, which changes no comparison.
  const solid = (s, [a, b]) => [a * WIDE * out[s][0], b * TALL, a * WIDE * out[s][2]], flat = v => { const w = mul(R, v); return [C[0] + S * w[0], C[1] - S * w[1]]; }, on = (s, v) => flat(solid(s, v)), tip = i => on(page(i), X[i]), tips = () => X.map((_, i) => ({ i, at: tip(i) }));
  // And from the drawing back to a page. broad: how much of the page can be seen, 0 for a page seen from its edge.
  function back(s, p) { const O = on(s, [0, 0]), [u, v, q] = [on(s, [1, 0]), on(s, [0, 1]), p].map(z => [z[0] - O[0], z[1] - O[1]]), d = u[0] * v[1] - u[1] * v[0]; return { broad: Math.abs(d) / S / S, at: [(q[0] * v[1] - q[1] * v[0]) / d, (u[0] * q[1] - u[1] * q[0]) / d] }; }
  // The arrows of a page keep their order, so that no box turns over, and they end on the page.
  function move(i, v) {
    const g = PAGE[page(i)], up = page(i) ? -1 : 1, k = g.indexOf(i), angle = j => Math.atan2(X[j][1], X[j][0]), under = g[k - up], over = g[k + up], lo = under === undefined ? -1.45 : angle(under) + .03, hi = over === undefined ? 1.45 : angle(over) - .03, t = clamp(Math.atan2(v[1], Math.max(v[0], 1e-3)), lo, hi), c = [Math.cos(t), Math.sin(t)], r = clamp(Math.hypot(...v), .16, 1 / Math.max(c[0], Math.abs(c[1])));
    X[i] = c.map(x => r * x); draw();
  }
  // One of the boxes: the held arrow, the one farthest from it on its page, and the middle arrow of the other page.
  function example() {
    const s = page(pick), three = [pick, PAGE[s][pick === PAGE[s][0] ? 2 : 0], PAGE[1 - s][1]].map(i => solid(page(i), X[i])), at = e => flat([0, 1, 2].map(k => e.reduce((t, on, n) => t + on * three[n][k], 0)));
    return [[0, 1, 2], [1, 2, 0], [2, 0, 1]].flatMap(([a, b, c]) => [0, 1].map(z => area([[0, 0], [1, 0], [1, 1], [0, 1]].map(([x, y]) => { const e = [0, 0, 0]; e[a] = x; e[b] = y; e[c] = z; return at(e); }), INK, { fillOpacity: .05, stroke: SOFT, strokeWidth: 1, strokeLinejoin: 'round' }))).join('');
  }
  const G = v => 30 + 300 * (clamp(v, .6, 1.3) - .6) / .7, share = x => (100 * x).toFixed(x < .0995 ? 1 : 0);
  function draw() {
    const f = from(X), top = f.steep === null, x = top ? 0 : G(f.steep);
    const leaf = s => area([[0, -1.04], [1.04, -1.04], [1.04, 1.04], [0, 1.04]].map(v => on(s, v)), HUE[s], { opacity: .13 }) + PAGE[s].map(i => arrow(on(s, [0, 0]), tip(i), HUE[s], 3.4) + dot(tip(i), 6, HUE[s])).join('');
    show([0, 1].sort((a, b) => mul(R, out[a])[2] - mul(R, out[b])[2]).map(leaf).join('') + line(on(0, [0, -1.12]), on(0, [0, 1.12]), INK, 2, { strokeDasharray: '7 6' }) + dot(on(0, [0, 0]), 4.5) + (held ? example() + word(354, 12, 'one of the 18 boxes', { at: 'end' }) : Direct.grip(tip(pick), 15))
      + box(30, FOOT - 5, 300, 10, RULE, { rx: 5 }) + box(30, FOOT - 5, G(LEAST) - 30, 10, GOLD, { rx: 5, opacity: .8 }) + line([G(1), FOOT - 9], [G(1), FOOT + 9], INK, 2) + (top ? '' : area([[x, FOOT - 6], [x - 7, FOOT - 19], [x + 7, FOOT - 19]], INK) + word(x, FOOT - 25, f.steep.toFixed(2), { big: true }))
      + word(30, FOOT + 28, 'out of reach', { at: 'start' }) + word(G(1) + 6, FOOT + 28, 'one arrow alone') + word(330, FOOT + 28, 'steep', { at: 'end' }),
    top ? 'The best arrangement. Move an arrow.' : `${share(f.away)}% away, ${share(f.lost)}% lost: steepness ${f.steep.toFixed(2)}`);
  }
  const put = v => { X = X.map((_, i) => [v[2 * i], v[2 * i + 1]]); draw(); }, go = (to, ms) => glide(X.flat(), to.flat(), put, ms);
  Direct.on(svg, {
    grab: p => !!Direct.nearest(tips(), p, 26), end: () => { held = false; draw(); },
    // A drag that starts at a tip moves this arrow on its page. Anywhere else it turns the book.
    drag: p => {
      const c = Direct.nearest(tips(), p, 26); if (!c || back(page(c.i), p).broad < .25) { let was = p; return q => { stop(); R = mm(mm(rx(-(q[1] - was[1]) / 105), ry((q[0] - was[0]) / 105)), R); was = q; draw(); }; }
      return q => { stop(); held = true; pick = c.i; move(pick, back(page(pick), [q[0] + c.at[0] - p[0], q[1] + c.at[1] - p[1]]).at); };
    },
    // A tap on a page sends the nearest of its arrows there.
    tap: p => { const s = [0, 1].map(s => ({ s, ...back(s, p), z: mul(R, out[s])[2] })).filter(b => b.broad > .25 && b.at[0] > .04 && b.at[0] < 1.05 && Math.abs(b.at[1]) < 1.05).sort((a, b) => b.z - a.z)[0]; if (!s) return; pick = Direct.nearest(PAGE[s.s].map(i => ({ i, at: tip(i) })), p).i; const was = X.slice(); move(pick, s.at); const to = X; X = was; go(to, 380); }
  });
  // Keys: left and right turn the marked arrow, up and down change its length, and Enter goes to the next one.
  const nudge = (turn, grow) => { const [a, b] = X[pick], t = Math.atan2(b, a) + (page(pick) ? -turn : turn), r = Math.hypot(a, b) * grow; stop(); move(pick, [r * Math.cos(t), r * Math.sin(t)]); };
  keys({ ArrowLeft: () => nudge(.06, 1), ArrowRight: () => nudge(-.06, 1), ArrowUp: () => nudge(0, 1.06), ArrowDown: () => nudge(0, 1 / 1.06), Enter: () => { pick = (pick + 1) % 6; draw(); } });
  btns[0].addEventListener('click', () => go(BEST, 600)); btns[1].addEventListener('click', () => go(BEST.map((v, i) => v.map((x, k) => x + .2 * GENTLE[i][k])), 1100));
  // The book sways a little on its spine, so that the eye reads the depth.
  slow(d => { const was = Math.sin(sway); sway += 6 * d; R = mm(R, ry(.42 * (Math.sin(sway) - was))); draw(); }, { when: () => !held }); draw();
})();
