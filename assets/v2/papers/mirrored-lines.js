// Live picture for "Fibers and branches of critical measurement maps": lines through the center of a circle that may be mirrored two at a time, and all versions of the same plane beside
// it. Turn a line until two of them fall together. Mathematics in mirrored-lines-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, btns, BLUE, GOLD, INK, SOFT, RULE, PAPER, line, dot, word, show, held, keys, glide, stop } = Pic, M = MirroredLines;
  const C = [112, 156], R = 94, r = 25, X = [262, 326], up = (c, a, t) => [c[0] + a * Math.sin(t * Math.PI / 180), c[1] - a * Math.cos(t * Math.PI / 180)], ends = (c, a, t) => [up(c, a, t), up(c, a, t + 180)];
  let t = M.START[3].slice(), hand = 2;
  const spots = n => Array.from({ length: n }, (_, i) => [X[i % 2], 156 + 60 * (Math.floor(i / 2) - (n / 2 - 1) / 2)]);
  // While lines are on their way to a mirror image, `way` has their tilts. The small circles then stay as they will be.
  function draw(way) {
    const now = way || t, T = M.test(t), c = way ? null : M.clash(t), P = spots(T.all.length); let art = dot(C, R, 'none', { stroke: SOFT, strokeWidth: 1.6 }) + line([C[0] - R, C[1]], [C[0] + R, C[1]], SOFT, 2.4) + line([C[0], C[1] - R], [C[0], C[1] + R], SOFT, 2.4);
    now.forEach(x => { const [p, q] = ends(C, R, -x); art += line(p, q, BLUE, 1.4, { strokeDasharray: '2 5', opacity: .55 }); });
    now.forEach((x, i) => { const [p, q] = ends(C, R, x), hot = c && c.includes(i); art += line(p, q, hot ? GOLD : BLUE, hot ? 6 : 4) + dot(p, 6, hot ? GOLD : BLUE, { stroke: PAPER, strokeWidth: 1.5 }) + dot(q, 6, hot ? GOLD : BLUE, { stroke: PAPER, strokeWidth: 1.5 }); });
    T.all.forEach((v, i) => {
      const p = P[i], bad = M.clash(v), on = v.every((x, j) => x === t[j]); art += dot(p, r + 4, on ? `color-mix(in srgb, ${BLUE} 12%, ${PAPER})` : 'none', { stroke: on ? INK : 'none', strokeWidth: 1.8 }) + dot(p, r, 'none', { stroke: bad ? GOLD : SOFT, strokeWidth: bad ? 2 : 1.2, ...(bad ? { strokeDasharray: '4 3' } : {}) });
      art += line([p[0] - r, p[1]], [p[0] + r, p[1]], RULE, 1.4) + line([p[0], p[1] - r], [p[0], p[1] + r], RULE, 1.4) + v.map((x, j) => bad && bad.includes(j) ? '' : line(...ends(p, r, x), BLUE, 2)).join('') + v.map((x, j) => bad && bad.includes(j) ? line(...ends(p, r, x), GOLD, 4) : '').join('');
    });
    const n = T.all.length, no = n - T.good; art += word(18, 26, `Gr(${t.length + 1},${2 * t.length + 2})`, { at: 'start', big: true }) + word(294, 26, no ? `${no} of ${n} clash` : `all ${n} work`) + Direct.grip(up(C, R, now[hand]), 15);
    show(art, !T.good ? 'No way to reach this plane' : T.inside ? `${T.ways} ways to reach it, no gaps nearby` : `${T.ways} ways to reach it, yet gaps nearby`, T.inside ? 'Make two meet' : 'Spread the lines', t.length < 4 ? 'Four lines' : 'Three lines');
  }
  const tilt = p => Math.atan2(p[0] - C[0], C[1] - p[1]) * 180 / Math.PI, off = (a, b) => { const x = Math.abs(((a - b) % 180 + 180) % 180); return Math.min(x, 180 - x); }, near = p => { const a = tilt(p), d = t.map(x => off(a, x)); return d.indexOf(Math.min(...d)); };
  // Turns lines to new tilts the short way round. The goal is in place at once, and only the drawing follows.
  const go = (goal, ms = 550) => { const from = t, short = goal.map((x, i) => { const d = ((x - from[i] + 90) % 180 + 180) % 180 - 90; return from[i] + d; }); t = goal; glide(from, short, v => draw(v), ms, () => draw()); };
  const meet = () => { stop(); if (!M.test(t).inside) return go(M.START[t.length].slice()); const o = t.map((x, i) => i).filter(i => i !== hand).sort((a, b) => Math.abs(Math.abs(t[a]) - Math.abs(t[hand])) - Math.abs(Math.abs(t[b]) - Math.abs(t[hand])))[0]; go(t.map((x, i) => i === hand ? M.sign(x) * Math.abs(t[o]) : x)); };
  const more = () => { stop(); t = M.START[t.length < 4 ? 4 : 3].slice(); hand = Math.min(hand, t.length - 1); draw(); };
  const right = p => p[0] > 222, pick = p => { const T = M.test(t).all, P = spots(T.length), d = P.map(q => Math.hypot(q[0] - p[0], q[1] - p[1])); return T[d.indexOf(Math.min(...d))]; };
  Direct.on(svg, {
    grab: p => held(p) || t.some(x => ends(C, R, x).some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 22)),
    tap: p => { stop(); if (right(p)) return go(pick(p)); hand = near(p); go(M.turn(t, hand, tilt(p))); },
    // On the circle the line follows the hand around the center. Beside it, or from the center, a drag to the right turns it to the right.
    drag: p => { const far = Math.hypot(p[0] - C[0], p[1] - C[1]), h = right(p) || far < 30 ? hand : near(p), side = right(p) || far < 30; let from = null, at = tilt(p), sum = 0; return q => { stop(); hand = h; from ??= t[h]; if (side) sum = (q[0] - p[0]) * .6; else { const a = tilt(q), d = ((a - at + 180) % 360 + 360) % 360 - 180; if (Math.hypot(q[0] - C[0], q[1] - C[1]) > 12) sum += d; at = a; } t = M.turn(t, h, from + sum); draw(); }; }
  });
  const by = d => { stop(); const x = t[hand] + d, over = Math.abs(x) < M.EDGE || Math.abs(x) > 90 - M.EDGE; t = M.turn(t, hand, over ? x + 2 * M.EDGE * Math.sign(d) : x, .5); draw(); };
  keys({ ArrowLeft: () => by(-3), ArrowRight: () => by(3), ArrowUp: () => { stop(); hand = (hand + 1) % t.length; draw(); }, ArrowDown: () => { stop(); hand = (hand + t.length - 1) % t.length; draw(); }, Enter: () => { stop(); const T = M.test(t).all, i = T.findIndex(v => v.every((x, j) => x === t[j])); go(T[(i + 1) % T.length]); } });
  btns[0].onclick = meet; btns[1].onclick = more; draw();
})();
