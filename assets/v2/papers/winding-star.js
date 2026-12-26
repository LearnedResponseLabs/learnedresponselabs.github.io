// Live picture for "Why is the amplituhedron form positive?": five lines, a star whose middle counts twice, and the signs that say how often a point counts.
// SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, out, btns, BLUE, GOLD, INK, SOFT, RULE, PAPER, line, dot, area, word, clamp, mix, show, held, keys, glider } = Pic, M = WindingStar, N = M.N, J = [...Array(N).keys()];
  // O and RIM: the circle on the left and its radius. Q and RING: the ring of signs. All crossings stay within REACH, so that the numbers on the circle never meet.
  const O = [116, 128], U = 22, RIM = 100, REACH = .83 * RIM / U, FAR = 4.1, Q = [293, 85], RING = 40, EVEN = [1, 1, 1, 1, 1], UNIT = 100 / M.area(M.polygon(EVEN, 3));   // the even star has the total 100
  const at = p => [O[0] + U * p[0], O[1] - U * p[1]], from = q => [(q[0] - O[0]) / U, (O[1] - q[1]) / U], gone = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const move = glider(), shift = glider(), turn = glider();
  // What the first button does, step by step, in each of the two orders.
  const ACROSS = [-2.4, 1, 1, 1, 1], TRIP = { 3: [['Push a line across', ACROSS], ['Move all lines', [1.5, .2, -.3, .6, 1.8]], ['Through one point', M.NORMAL.map(z => M.dot(z, [-.8, .5]))], ['Start again', EVEN]], 1: [['Push a line across', ACROSS], ['Start again', EVEN]] };
  let d = EVEN, goal = d, k = 3, w = [0, 1.75], u = 1, stop = 0, told = '', later = 0;
  // The line below the picture follows 400 ms after the last change, so that a screen reader says it once for each move. Until then it is faded.
  function tell(s) {
    if (s === told) return;
    const first = !told, now = () => { out.textContent = s; out.style.opacity = ''; };
    told = s; clearTimeout(later); if (first) return now(); out.style.opacity = .4; later = setTimeout(now, 400);
  }
  const num = x => Math.abs(x) < .05 ? '0' : (x < 0 ? '−' : '') + Math.abs(x).toFixed(Math.abs(x) < 9.95 ? 1 : 0), near = p => { const r = Math.hypot(...p); return r > FAR ? p.map(x => x * FAR / r) : p; };
  const ends = j => { const z = M.NORMAL[j], h = Math.sqrt((RIM / U) ** 2 - d[j] ** 2); return [1, -1].map(s => at([d[j] * z[0] - s * h * z[1], d[j] * z[1] + s * h * z[0]])); }, spot = (a, r) => { const t = Math.PI * (.5 - .4 * a); return [Q[0] + r * Math.cos(t), Q[1] - r * Math.sin(t)]; };
  const SHADE = { 2: [BLUE, .55], 1: [BLUE, .2], '-1': [GOLD, .6] }, shade = (cells, k, o) => cells.map(c => { const s = SHADE[M.counted(c, k)]; return s ? area(c.at.map(at), s[0], { fillOpacity: (s[1] * o).toFixed(3) }) : ''; }).join('');
  // A disc is light on the plus side of its line and dark on the minus side.
  const disc = (p, r, plus, inside) => dot(p, r, plus ? PAPER : INK, { stroke: INK, strokeWidth: 1.6 }) + inside;
  function draw() {
    const order = M.ORDER[k], s = M.signs(d, k, w), c = M.changes(s), times = M.count(k, c), total = num(UNIT * M.area(M.polygon(d, k))), cells = M.cells(d), color = x => x < 0 ? GOLD : x > 0 ? BLUE : '';
    const edge = j => { const e = M.ends(d, k, j), f = u < 1 ? M.ends(d, 4 - k, j) : e; return e.map((p, i) => at(mix(f[i], p, u))); };
    show(dot(O, RIM, 'none', { stroke: RULE, strokeWidth: 1.5 }) + (u < 1 ? shade(cells, 4 - k, 1 - u) : '') + shade(cells, k, u) + J.map(j => line(...ends(j), SOFT, 1.2)).join('') + J.map(j => line(...edge(j), INK, 2.6, { strokeLinecap: 'round' })).join('')
      + J.map(j => { const p = ends(j)[0], a = order.indexOf(j); return disc(p, 11, s[a] > 0, word(p[0], p[1] + 5, a + 1, { c: s[a] > 0 ? INK : PAPER })) + Direct.grip(p, 16); }).join('')
      + dot(at(w), 7, INK, { stroke: PAPER, strokeWidth: 2 }) + Direct.grip(at(w))
      + dot(Q, RING, 'none', { stroke: SOFT, strokeWidth: 1.2 }) + J.map(a => s[a] === s[(a + 1) % N] ? '' : line(spot(a + .5, RING - 9), spot(a + .5, RING + 9), GOLD, 3.5, { strokeLinecap: 'round' })).join('')
      + J.map(a => { const p = spot(a, RING), t = spot(a, RING + 18), ink = s[a] > 0 ? INK : PAPER; return disc(p, 10, s[a] > 0, line([p[0] - 4.5, p[1]], [p[0] + 4.5, p[1]], ink, 2) + (s[a] > 0 ? line([p[0], p[1] - 4.5], [p[0], p[1] + 4.5], ink, 2) : '')) + word(t[0], t[1] + 5, a + 1); }).join('')
      + word(Q[0], Q[1] + 6, `c = ${c}`, { big: true, c: c ? GOLD : '' })
      + word(Q[0], 166, { 2: 'counts twice', 1: 'counts once', 0: 'does not count', '-1': 'counts −1 times' }[times], { big: true, c: color(times) })
      + word(Q[0], 206, 'total area') + word(Q[0], 228, total, { big: true, c: color(parseFloat(total.replace('−', '-'))) }), undefined, TRIP[k][stop][0]);
    tell(`Count: (${k + 1} − ${c})/2 = ${times < 0 ? '−1' : times}. Total area: ${total}.`);
  }
  const go = p => move.glide([...w], near(p), v => { w = v; draw(); }, 450);
  const trip = () => { goal = TRIP[k][stop][1]; stop = (stop + 1) % TRIP[k].length; shift.glide([...d], goal, v => { d = v; draw(); }, 700); };
  const swap = () => { turn.stop(); k = 4 - k; stop = TRIP[k].findIndex(([, to]) => to !== goal); u = 0; turn.glide([0], [1], v => { u = v[0]; draw(); }, 600); };
  // The point jumps over line j, about as far as it was away from it. If that is outside the circle, it also slides along the line, so that it always gets to the other side.
  const hop = j => { const z = M.NORMAL[j], y = [-z[1], z[0]], s = M.side(d, j, w), t = clamp(d[j] + Math.sign(s || 1) * clamp(Math.abs(s), .4, 1.2), -FAR, FAR), h = Math.sqrt(FAR ** 2 - t ** 2), r = clamp(M.dot(w, y), -h, h); go([t * z[0] + r * y[0], t * z[1] + r * y[1]]); };
  // The line whose number or sign lies under a finger.
  const number = p => J.find(j => gone(p, ends(j)[0]) < 18), sign = p => { const a = J.find(a => gone(p, spot(a, RING)) < 17); return a === undefined ? a : M.ORDER[k][a]; };
  Direct.on(svg, {
    grab: held,
    tap: p => { const j = gone(p, at(w)) < 13 ? undefined : number(p) ?? sign(p); if (j !== undefined) hop(j); else if (gone(p, O) <= RIM) go(from(p)); else trip(); },
    drag: p => {
      const base = w, d0 = d, by = q => [(q[0] - p[0]) / U, (p[1] - q[1]) / U]; let j = gone(p, at(w)) < 13 ? undefined : number(p);
      if (j === undefined && gone(p, at(w)) > 22 && gone(p, O) < RIM) j = J.find(i => Math.abs(M.side(d, i, from(p))) * U < 7);
      if (j === undefined) return q => { const v = by(q); move.stop(); w = near([base[0] + v[0], base[1] + v[1]]); draw(); };
      const [lo, hi] = M.room(d, j, REACH); return q => { shift.stop(); goal = d = d0.map((x, i) => i === j ? clamp(x + M.dot(by(q), M.NORMAL[j]), lo, hi) : x); draw(); };
    }
  });
  const step = (x, y) => () => { move.stop(); w = near([w[0] + x * .2, w[1] + y * .2]); draw(); };
  keys({ ArrowLeft: step(-1, 0), ArrowRight: step(1, 0), ArrowUp: step(0, 1), ArrowDown: step(0, -1), Enter: trip, ...Object.fromEntries(J.map(a => [a + 1, () => hop(M.ORDER[k][a])])) });
  btns[0].addEventListener('click', trip); btns[1].addEventListener('click', swap); draw();
})();
