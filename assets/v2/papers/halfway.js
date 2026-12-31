// Live picture for "What is the boundary of the amplituhedron made of?": the piece S stands on the piece T like a block on a floor, and it stops in the middle of it. The reader moves a dot on the floor, looks for the
// two lines where S stops, turns the block and looks at it from above. All decisions are made in halfway-core.js, with whole numbers. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, out, btns, BLUE, GOLD, INK, SOFT, PAPER, line, dot, area, word, mix, show, keys, slow, glider, held } = Pic, { N, state, whole, snap, line: toLine, shares } = Halfway;
  // R: from the center of the floor to a corner. TALL and DEEP: how high S and how deep the piece below the floor are drawn. Both go on, so they fade.
  const R = 132, TALL = 100, DEEP = 46, SIDE = .62, ABOVE = Math.PI / 2, SWING = .5, H3 = Math.sqrt(3), CORNERS = [[0, 1], [-H3 / 2, -.5], [H3 / 2, -.5]], walk = glider(), look = glider();
  // w: the place of the dot. mid and phase: the direction from which one looks swings slowly about mid. tilt: how steeply one looks down.
  let w = [1440, 960, 600], mid = .3, phase = 0, tilt = SIDE;
  const floor = v => [0, 1].map(k => (v[0] * CORNERS[0][k] + v[1] * CORNERS[1][k] + v[2] * CORNERS[2][k]) / N), mean = N / 3;
  function view() {
    const t = mid + SWING * Math.sin(phase), [c, s, down, up] = [Math.cos(t), Math.sin(t), Math.sin(tilt), Math.cos(tilt)], O = [180, 158 + 12 * (1 - down) / (1 - Math.sin(SIDE))];
    const turn = ([x, y]) => [x * c - y * s, x * s + y * c];
    return { up, turn, at: (v, z = 0) => { const [x, y] = turn(floor(v)); return [O[0] + R * x, O[1] + R * y * down - z * up]; },
      // Where on the floor a point of the drawing is, as three shares.
      under: p => { const x = (p[0] - O[0]) / R, y = (p[1] - O[1]) / (R * down), X = x * c + y * s, Y = y * c - x * s; return [(1 + 2 * Y) / 3, (1 - Y - H3 * X) / 3, (1 - Y + H3 * X) / 3]; } };
  }
  const E = [[N, 0, 0], [0, N, 0], [0, 0, N]], Q = [mean, mean, mean], BASE = [Q, E[1], E[2]], names = ['2', '4', '6'];
  // The walls over the sides of a triangle on the floor, each with its outer side: whether one sees it from the front, and how far a place is outside of it.
  function walls(T, V) {
    const m = [0, 1, 2].map(k => (T[0][k] + T[1][k] + T[2][k]) / 3);
    return [0, 1, 2].map(i => { const p = T[i], q = T[(i + 1) % 3], a = floor(p), b = floor(q), c = floor(m); let n = [b[1] - a[1], a[0] - b[0]]; if (n[0] * (c[0] - a[0]) + n[1] * (c[1] - a[1]) > 0) n = [-n[0], -n[1]]; return { p, q, front: V.turn(n)[1] > 0, out: v => { const f = floor(v); return n[0] * (f[0] - a[0]) + n[1] * (f[1] - a[1]); } }; });
  }
  // The letters T and S have three places each. They stay where they are until two of the three, T, S and the dot, come close to each other. Then as few letters as possible go to another place. In every view there is a pair of places that keeps all three apart.
  const PLACES = [[[2190, 405, 405], [990, 1680, 330], [990, 330, 1680]], [[mean / 3, 4 * mean / 3, 4 * mean / 3], [180, 2070, 750], [180, 750, 2070]]], PAIRS = [0, 1, 2].flatMap(i => [0, 1, 2].map(j => [i, j])); let sits = PAIRS[0];
  let made = 0;
  // A color that fades from the floor away. The fading follows the foot of a wall, or for a post the post itself.
  function fade(p, q, h, c, strong) {
    const e = [q[0] - p[0], q[1] - p[1]], l = e[0] * e[0] + e[1] * e[1], g = l < 1e-6 ? [0, -h] : [h * e[1] * e[0] / l, -h + h * e[1] * e[1] / l], id = 'halfway' + made++;
    return [id, `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${p[0].toFixed(2)}" y1="${p[1].toFixed(2)}" x2="${(p[0] + g[0]).toFixed(2)}" y2="${(p[1] + g[1]).toFixed(2)}"><stop offset="0" stop-color="${c}" stop-opacity="${strong}"/><stop offset=".55" stop-color="${c}" stop-opacity="${(strong * .72).toFixed(3)}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`];
  }
  function draw() {
    made = 0; const V = view(), at = V.at, defs = [], tall = TALL * V.up, deep = DEEP * V.up, s = state(w), p = at(w);
    const wall = ({ p: a, q: b }, h, c, strong) => { if (Math.abs(h) < .5) return ''; const [x, y] = [at(a), at(b)]; if (Math.abs(x[0] - y[0]) < .3) return ''; const [id, d] = fade(x, y, h, c, strong); defs.push(d); return area([x, y, [y[0], y[1] - h], [x[0], x[1] - h]], `url(#${id})`); };
    const post = (v, h, c, width, strong = 1) => { if (h < .5) return ''; const x = at(v), [id, d] = fade(x, x, h, c, strong); defs.push(d); return `<rect x="${(x[0] - width / 2).toFixed(1)}" y="${(x[1] - h).toFixed(1)}" width="${width}" height="${h.toFixed(1)}" fill="url(#${id})"/>`; };
    const S = walls(BASE, V), below = walls(E, V), spot = post(w, s < 0 ? 0 : tall, BLUE, 4) + dot(p, 10, PAPER, { stroke: INK, strokeWidth: 1.6 }) + dot(p, 6.5, s < 0 ? GOLD : BLUE) + (s ? '' : dot(p, 14, 'none', { stroke: BLUE, strokeWidth: 2.5 })) + Direct.grip(p, 18);
    // The dot is in front of S if it is outside of a wall that one sees from the front. If not, S stands before it or around it.
    const front = S.some(f => f.front && f.out(w) > -1e-9), around = !front && S.every(f => f.out(w) < 1e-9), stops = [E[1], E[2]].map(v => line(at(Q), at(v), BLUE, s ? 2.6 : 4, { strokeLinecap: 'round' })).join('');
    const half = f => S.filter(x => x.front === f).map(x => wall(x, tall, BLUE, f ? .42 : .3)).join(''), posts = BASE.map(v => post(v, tall, BLUE, 1.6, .9)).join('');
    const tag = E.map((v, i) => { const [x, y] = V.turn(CORNERS[i]), c = at(v); return word(c[0] + 15 * x, Math.min(309, c[1] + 5 + 13 * y + (y > 0 ? deep * .85 : 0)), names[i]); }).join('');
    const [PT, PS] = PLACES.map((L, i) => L.map(v => at(v, i * TALL * .6))), apart = (x, y) => Math.hypot(x[0] - y[0], x[1] - y[1]) > 26, moves = ([i, j]) => (i !== sits[0]) + (j !== sits[1]);
    const free = ([i, j]) => apart(PT[i], p) && apart(PS[j], p) && apart(PT[i], PS[j]); if (!free(sits)) sits = PAIRS.filter(free).sort((x, y) => moves(x) - moves(y))[0] || sits; const T = PT[sits[0]], M = PS[sits[1]];
    const hang = (v, i) => { if (deep < .5 || !below.some(f => f.front && (f.p === v || f.q === v))) return ''; const x = at(v), [id, d] = fade(x, x, -deep, SOFT, .9); defs.push(d); return `<rect x="${(x[0] - .7).toFixed(1)}" y="${x[1].toFixed(1)}" width="1.4" height="${deep.toFixed(1)}" fill="url(#${id})"/>`; };
    const body = below.filter(f => f.front).map(f => wall(f, -deep, SOFT, .42)).join('') + E.map(hang).join('') + area(E.map(v => at(v)), PAPER) + area(E.map(v => at(v)), GOLD, { fillOpacity: .13, stroke: INK, strokeWidth: 1.8, strokeLinejoin: 'round' }) + area(BASE.map(v => at(v)), BLUE, { fillOpacity: .26 }) + stops
      + word(T[0], T[1] + 6, 'T', { big: true }) + (!front && !around ? spot : '') + half(false) + (around ? spot : '') + half(true) + posts + word(M[0], M[1] + 5, 'S', { big: true, c: BLUE, halo: true }) + (front ? spot : '') + tag;
    const q = shares(w);
    show(`<defs>${defs.join('')}</defs>${body}`, `${s > 0 ? 'S reaches this place' : s ? 'S does not reach this place' : 'S stops exactly here'}\nShares of 2, 4, 6: ${q ? q.map(x => x + '%').join(', ') : 'one third each'}`, tilt > 1 ? 'From the side' : 'From above', s ? 'Find a line' : 'Other line');
  }
  const rest = () => { w = snap(w); draw(); }, go = v => { const from = w.map(x => x / N); walk.glide(from, v.map(x => x / N), x => { w = whole(x); draw(); }, 380, () => { w = v; draw(); }); };
  const find = () => go(toLine(w)), tip = () => { const to = tilt > 1 ? SIDE : ABOVE; look.glide([tilt], [to], ([t]) => { tilt = t; draw(); }, 700); };
  Direct.on(svg, {
    grab: held, tap: p => go(snap(whole(view().under(p)))),
    // Near the dot a drag moves it, and elsewhere it turns the block.
    drag: p => {
      const V = view(), c = V.at(w); if (Math.hypot(p[0] - c[0], p[1] - c[1]) < 30) { const o = [c[0] - p[0], c[1] - p[1]]; return q => { walk.stop(); w = snap(whole(view().under([q[0] + o[0], q[1] + o[1]]))); draw(); }; }
      return q => { mid += (p[0] - q[0]) / 105; p = q; draw(); };
    }
  });
  // An arrow key moves the dot in the direction of the arrow. If the dot would only fall back onto its line, it takes a longer step.
  const step = (x, y) => fast => { walk.stop(); const c = view().at(w), was = w.join(); for (let k = fast ? 24 : 9; k < 90; k *= 1.5) { const v = snap(whole(view().under([c[0] + k * x, c[1] + k * y * Math.sin(tilt)]))); if (v.join() !== was) { w = v; break; } } draw(); };
  keys({ ArrowLeft: step(-1, 0), ArrowRight: step(1, 0), ArrowUp: step(0, -1), ArrowDown: step(0, 1), Enter: find });
  Object.assign(out.style, { flex: '1 0 100%', whiteSpace: 'pre-line' });   // two lines of their own, so that the buttons stay where they are
  btns[0].addEventListener('click', tip); btns[1].addEventListener('click', find);
  rest(); slow(d => { phase += d / SWING; draw(); }, { when: () => tilt < 1 });
})();
