// Live picture for "Can a whirl have two best planes?": a map of the score for the whirl with six labels. Each place is a plane, and lines join places that miss the weights by the
// same angle. Climbers walk the steepest way up. The slider makes the spokes heavier or lighter. Uses uphill-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, out, btns, BLUE, GOLD, INK, SOFT, RULE, PAPER, line, dot, box, area, curve, word, clamp, show, rail, sweep, keys, glider } = Pic, { SPAN, SURE, sure, share, miss, climb, rings, spoke } = Hill;
  // The map: its left and top edge and its side. NEAR: how far from the middle a corner begins. RING: the middle and the radius of the ring of six labels. ROAD: the height of the slider.
  const X0 = 12, Y0 = 10, SIDE = 252, NEAR = 1.7, RING = [313, 58], R = 31, ROAD = 306, LEVELS = [10, 20, 30, 40, 50, 60, 70, 80], MOST = 8, walk = glider();
  const CORNERS = [[-2.6, -2.6], [2.6, -2.6], [2.6, 2.6], [-2.6, 2.6]], SPOTS = [[1.2, -2.2], [-2.3, .9], [.4, 2.3], [2.4, .3], [-1.2, -2.5], [-.3, -1.4], [1.4, 1.1], [-1.5, 2.2]];
  let z = .5, men = [{ p: [1.9, -.7], t: 1 }], hand = null, spot = 0, told = '', later = 0;
  const X = u => X0 + (u + SPAN) / (2 * SPAN) * SIDE, Y = v => Y0 + (SPAN - v) / (2 * SPAN) * SIDE, at = ([u, v]) => [X(u), Y(v)], place = p => [clamp((p[0] - X0) / SIDE * 2 * SPAN - SPAN, -SPAN, SPAN), clamp(SPAN - (p[1] - Y0) / SIDE * 2 * SPAN, -SPAN, SPAN)];
  const inside = p => p[0] < X0 + SIDE + 6 && p[1] < Y0 + SIDE + 6, corner = ([u, v]) => Math.min(Math.abs(u), Math.abs(v)) < NEAR ? -1 : v < 0 ? (u < 0 ? 0 : 1) : u > 0 ? 2 : 3, far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), deg = a => `${a < 9.95 ? a.toFixed(1) : Math.round(a)}°`;
  // The line below the picture follows 400 ms after the last change, so that a screen reader says it once for each move. Until then it is faded.
  function tell(s) {
    if (s === told) return;
    const first = !told, now = () => { out.textContent = s; out.style.opacity = ''; };
    told = s; clearTimeout(later); if (first) return now(); out.style.opacity = .4; later = setTimeout(now, 400);
  }
  // A part of a way, from its start to the share t of its length.
  function part(way, t) {
    const L = way.slice(1).map((p, i) => far(p, way[i])); let left = t * L.reduce((a, b) => a + b, 0); const done = [way[0]];
    for (let i = 0; i < L.length; i++) { if (left <= L[i]) { const c = L[i] ? left / L[i] : 0; done.push(way[i].map((a, k) => a + c * (way[i + 1][k] - a))); return done; } left -= L[i]; done.push(way[i + 1]); }
    return done;
  }
  function draw() {
    const s = spoke(z), ways = men.map(m => climb(m.p, s)), tops = []; for (const w of ways) if (!tops.some(t => far(t, w.at(-1)) < 1e-6)) tops.push(w.at(-1));
    const peak = tops[0] || climb([0, 0], s).at(-1), levels = rings(peak, s, LEVELS), full = [...new Set(men.map(m => corner(m.p)).filter(c => c >= 0))].sort(), rest = men.every(m => m.t === 1);
    const now = men.map((m, i) => part(ways[i], m.t)), last = men.length ? now.at(-1).at(-1) : peak, angle = miss(...last, s), solid = share(s), C = (SPAN - NEAR) / (2 * SPAN) * SIDE;
    const labels = levels.map((L, i) => { const p = L[Math.round(.875 * L.length)], q = at(p); return i % 2 && Math.max(...p.map(Math.abs)) < SPAN - .25 && far(q, at(peak)) > 24 ? word(q[0], q[1] + 4, `${LEVELS[i]}°`, { halo: true }) : ''; }).join('');
    const bead = i => { const t = (i * 60 - 60) * Math.PI / 180; return [RING[0] + R * Math.sin(t), RING[1] - R * Math.cos(t)]; }, thick = l => +(.7 + 7 / (1 + Math.exp(-l))).toFixed(2), big = 4.6 * s ** .28, small = 4.6 / s ** .28;
    show(`<defs><clipPath id="hill"><rect x="${X0}" y="${Y0}" width="${SIDE}" height="${SIDE}" rx="6"/></clipPath></defs>` + box(X0, Y0, SIDE, SIDE, 'none', { stroke: RULE, strokeWidth: 1.5, rx: 6 })
      + `<g clip-path="url(#hill)">` + [...levels].reverse().map(L => area(L.map(at), BLUE, { fillOpacity: .085, stroke: BLUE, strokeOpacity: .5, strokeWidth: 1 })).join('')
      + CORNERS.map((c, i) => box(c[0] < 0 ? X0 : X0 + SIDE - C, c[1] < 0 ? Y0 + SIDE - C : Y0, C, C, full.includes(i) ? GOLD : 'none', { fillOpacity: .2, stroke: GOLD, strokeOpacity: .8, strokeDasharray: '3 4', rx: 6 })).join('')
      + line(at([-SPAN, -SPAN]), at([SPAN, SPAN]), SOFT, 1.5, { strokeDasharray: '6 5' }) + labels
      + ways.map((w, i) => curve(w.map(at), GOLD, 2, { strokeOpacity: .45 }) + (now[i].length > 1 ? curve(now[i].map(at), GOLD, 3) : '')).join('') + '</g>'
      + men.map(m => dot(at(m.p), 5, PAPER, { stroke: GOLD, strokeWidth: 2.5 })).join('') + tops.filter((t, i) => men.some((m, k) => m.t === 1 && far(ways[k].at(-1), t) < 1e-6)).map(t => { const [x, y] = at(t); return line([x, y], [x, y - 25], INK, 2) + area([[x, y - 26], [x + 15, y - 20.5], [x, y - 15]], GOLD); }).join('')
      + now.map(w => dot(at(w.at(-1)), 6.5, INK, { stroke: PAPER, strokeWidth: 2 })).join('') + (men.length ? Direct.grip(at(men.at(-1).p), 14) : '')
      + [0, 1, 2, 3, 4, 5].map(i => line(bead(i), bead(i + 1), i % 2 ? GOLD : BLUE, thick(last[i % 2]), { strokeLinecap: 'round' })).join('') + [0, 1, 2, 3, 4, 5].map(i => dot(bead(i), i % 2 ? small : big, i % 2 ? PAPER : INK, { stroke: INK, strokeWidth: 1.6 })).join('')
      + word(RING[0], 126, 'misses by') + word(RING[0], 148, deg(angle), { big: true }) + word(RING[0], 186, 'spokes hold') + word(RING[0], 208, `${Math.round(100 * solid)}%`, { big: true })
      + rail(ROAD, z, [[0, 'light spokes'], [1, 'heavy spokes']]) + line([36 + 288 * sure, ROAD - 19], [324, ROAD - 19], GOLD, 3) + word(336, ROAD - 25, 'one top', { at: 'end', c: solid >= SURE ? INK : '' }));
    if (!rest) { told = ' '; clearTimeout(later); out.style.opacity = .4; return; }
    const n = men.length, one = tops.length === 1;
    // Each of these fits into one line at the width of a phone.
    tell(!n ? 'Tap the map to drop a climber' : full.length === 4 && one ? 'All four corners reached the same top' : `${n} ${n > 1 ? 'climbers' : 'climber'}, ${one ? 'one top' : `${tops.length} tops`}`);
  }
  const start = () => { const from = men.map(m => m.t); if (from.every(t => t === 1)) return draw(); walk.glide(from, from.map(() => 1), T => { men.forEach((m, i) => { if (i < T.length) m.t = T[i]; }); draw(); }, 1300); };
  function drop(p, held) { walk.stop(); men.forEach(m => { m.t = 1; }); if (men.length >= MOST) men.shift(); men.push({ p, t: 0 }); if (held) draw(); else start(); return men.at(-1); }
  const slide = v => { z = v; draw(); }, more = () => drop([...SPOTS[spot++ % SPOTS.length]]), swap = to => { const from = [z]; turn.glide(from, [to], v => slide(v[0]), 600); }, turn = glider();
  // A tap on the map drops a climber. A drag there carries one: the one whose start is under the finger, or a new one. A tap on the ring makes the light labels heavy and the heavy ones light.
  function carry(p) { const i = men.findLastIndex(m => far(at(m.p), p) < 22); hand = null; return q => { turn.stop(); if (!hand) { if (i < 0) hand = drop(place(q), true); else { walk.stop(); men.forEach(m => { m.t = 1; }); hand = men[i]; men.splice(i, 1); men.push(hand); } } hand.p = place(q); hand.t = 0; draw(); }; }
  sweep(ROAD, () => z, v => { turn.stop(); slide(v); }, {
    other: p => inside(p) && carry(p), hold: p => men.some(m => far(at(m.p), p) < 22), end: () => { hand = null; start(); }, enter: more,
    tap: p => { if (inside(p)) drop(place(p)); else if (p[1] < 230) swap(Math.abs(z - .5) < .02 ? .8 : 1 - z); else return false; }
  });
  keys(Object.fromEntries(CORNERS.map((c, i) => [i + 1, () => drop([...c])])));
  out.style.flex = '1 0 100%';          // the line below the picture has a row of its own, so the buttons stay where they are whatever it says
  btns[0].addEventListener('click', more); btns[1].addEventListener('click', () => { walk.stop(); men = []; draw(); }); draw();
})();
