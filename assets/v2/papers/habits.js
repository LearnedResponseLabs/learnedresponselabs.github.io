// Live picture for "How Much Does Sharing Vary in a Growing Graph?": two crowds of 27 newcomers, drawn by how much they rely on one guide. The reader changes the second crowd until two averages agree with those of the first one. Then no
// network of four people tells the crowds apart, although their averages differ. All decisions are made in habits-core.js, with whole numbers. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, out, btns, BLUE, GOLD, INK, SOFT, RULE, PAPER, line, dot, box, area, word, clamp, show, keys, glider } = Pic, { PEOPLE, FINE, GIVEN, crowd, sum, power, agree, shown, START, ANSWER } = Habits;
  // The two charts: a person is WIDE units wide, and a habit of 1 is TALL units high. The rows below: ROWS their heights, from X0 on, with SCALE units for a share of 1. They end at one half.
  const WIDE = 5.4, TALL = 100, BASE = 134, AT = [14, 200], X0 = 138, SCALE = 416, ROWS = [186, 216, 246], move = glider(), NAMES = ['two', 'three', 'four'];
  let k = START[0], h = START[1], n = 4; const mine = () => crowd(k, h), percent = v => `${Math.round(1000 * v) / 10}%`, corner = () => [AT[1] + k * WIDE, BASE - h * TALL / FINE], mark = v => X0 + SCALE * Math.min(v, .5);
  const chart = (C, x, c) => C.map((v, i) => box(x + i * WIDE + .5, BASE - v * TALL / FINE, WIDE - 1, v * TALL / FINE, c, { fillOpacity: .55 }) + box(x + i * WIDE + .5, BASE - 1.5, WIDE - 1, 3, c)).join('');
  function tell(ok) {
    const m = ok.length, a = [GIVEN, mine()].map(C => percent(power(C, 1))), set = !k || !h ? 'All 27 people at 0' : k === PEOPLE ? `All 27 people at ${percent(h / FINE)}` : `${k === 1 ? '1 person' : `${k} people`} at ${percent(h / FINE)}, the others at 0`;
    if (n === 4) return m === 2 ? ['Both marks agree', `The averages are ${a.join(' and ')}`].join('\n') : `${m ? 'One of the two marks agrees' : 'The two marks do not agree yet'}\n${set}`;
    return `${m === 2 ? 'Two of the three marks agree' : m ? 'One of the three marks agrees' : 'The three marks do not agree yet'}\n${m === 2 ? 'Networks of five people differ a bit' : set}`;
  }
  function draw() {
    const C = mine(), ok = agree(C, n), P = corner();
    show(word(AT[0], 22, 'given crowd', { at: 'start' }) + word(AT[1], 22, 'your crowd', { at: 'start' }) + chart(GIVEN, AT[0], BLUE) + chart(C, AT[1], GOLD) + word(AT[0], BASE + 20, `average ${percent(power(GIVEN, 1))}`, { at: 'start' }) + word(AT[1], BASE + 20, `average ${percent(power(C, 1))}`, { at: 'start' })
      + shown(n).map((s, i) => { const y = ROWS[i], a = mark(power(GIVEN, s)), v = power(C, s), b = mark(v), hit = ok.includes(s); return word(AT[0], y + 5, `${NAMES[i]} from one`, { at: 'start', c: hit ? INK : '' }) + line([X0, y], [X0 + SCALE / 2, y], RULE, 5, { strokeLinecap: 'round' }) + (hit ? dot([a, y], 13, PAPER, { stroke: INK, strokeWidth: 2 }) : '') + box(a - 2.5, y - 10, 5, 20, BLUE, { rx: 1.5 }) + (v > .5 ? area([[b, y - 7], [b + 8, y], [b, y + 7]], GOLD) : dot([b, y], 6, GOLD, { stroke: PAPER, strokeWidth: 1.5 })); }).join('')
      + dot(P, 8, GOLD, { stroke: PAPER, strokeWidth: 2 }) + Direct.grip(P, 18), tell(ok), n === 4 ? 'Five people' : 'Four people');
  }
  // Close to the crowd that agrees, the corner goes there by itself, because a finger cannot aim so well.
  const pull = (a, b) => Math.hypot((a - ANSWER[0]) * WIDE, (b - ANSWER[1]) * TALL / FINE) < 6 ? ANSWER : [a, b];
  const put = (a, b) => { k = clamp(Math.round(a), 0, PEOPLE); h = clamp(Math.round(b), 0, FINE); draw(); }, go = (a, b, ms = 700) => move.glide([k, h], [a, b], ([p, q]) => put(p, q), ms), people = x => (x - AT[1]) / WIDE, habit = y => (BASE - y) * FINE / TALL;
  // In a row below a mark can be moved as well: the habit changes, and the number of people stays. Without anybody there is nothing to move.
  const which = p => { const i = ROWS.slice(0, n - 2).reduce((a, y, j) => Math.abs(p[1] - y) < Math.abs(p[1] - ROWS[a]) ? j : a, 0); return p[1] > BASE + 30 ? i : -1; }, solve = (i, x) => FINE * Math.min(1, clamp((x - X0) / SCALE, 0, 1) * PEOPLE / Math.max(1, k)) ** (1 / (i + 2)), spot = i => mark(power(mine(), i + 2));
  Direct.on(svg, {
    grab: p => Math.hypot(p[0] - corner()[0], p[1] - corner()[1]) < 24 || which(p) >= 0 && Math.abs(p[0] - spot(which(p))) < 16 && Math.abs(p[1] - ROWS[which(p)]) < 14,
    tap: p => { const i = which(p); if (i >= 0) go(k, clamp(solve(i, p[0]), 0, FINE), 350); else go(...pull(clamp(people(p[0]), 0, PEOPLE), clamp(habit(p[1]), 0, FINE)), 350); },
    drag: p => { const i = which(p); if (i >= 0) { const o = Math.abs(p[0] - spot(i)) < 20 ? spot(i) - p[0] : 0; return q => { move.stop(); put(k, solve(i, q[0] + o)); }; } const [x, y] = corner(); return q => { move.stop(); put(...pull(people(x + q[0] - p[0]), habit(y + q[1] - p[1]))); }; }
  });
  const step = (a, b) => fast => { move.stop(); put(k + a * (fast ? 3 : 1), h + b * (fast ? 4 : 1)); };
  keys({ ArrowLeft: step(-1, 0), ArrowRight: step(1, 0), ArrowUp: step(0, 1), ArrowDown: step(0, -1), Enter: () => go(...ANSWER) });
  Object.assign(out.style, { flex: '1 0 100%', whiteSpace: 'pre-line' }); btns[0].addEventListener('click', () => { n = 9 - n; draw(); }); btns[1].addEventListener('click', () => go(...ANSWER)); draw();
})();
