// Live picture for "Detecting Shared Copying in Sparse Growing Graphs": two towns grow side by side, one on each half of a disk. On the left a newcomer decides once whether one guide makes all introductions, on the right each time anew.
// The reader pulls the edge outward. A gold dot stands for two people with three friends in common, and a tap shows the five people. Everything is read from towns-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, out, btns, BLUE, GOLD, INK, SOFT, PAPER, line, dot, box, word, n: tenth, show, keys, glider } = Pic, { pairs, MOST, BOOK, LEAST, LEAD, MARK, count, lead, book, home, size, edge } = Towns;
  // The middle of the disk, its radius for 200,000 people, and half the gap between the towns. BAR: the width of a bar, FULL: the height of a bar for all people.
  const CX = 180, CY = 142, FAR = 128, SEAM = 4, BAR = 9, FULL = 170, FLOOR = 288, grow = glider(), comma = v => v.toLocaleString('en-US');
  const place = (side, i) => { const [x, y] = home(i); return [CX + (side ? 1 : -1) * (SEAM + FAR * x), CY + FAR * y]; }, tip = p => `M${tenth(p[0])} ${tenth(p[1])}h0`;
  // The small dots, one for every 500 people, and the gold ones, at the home of the person with whom the trace was complete.
  const marks = [0, 1].map(s => Array.from({ length: MOST / MARK }, (_, j) => tip(place(s, MARK * (j + 1))))), gold = pairs.map(P => P.map((t, s) => t.traces.map(({ done }) => { const at = place(s, done); return { at, d: tip(at) }; })));
  let k = 0, people = 20000, pick = null;   // which pair of towns, how many people are in each, and the trace that is shown: [side, number]
  const reach = p => Math.hypot(p[0] - CX, p[1] - CY), rim = () => SEAM + FAR * edge(people), hold = () => [CX + rim() * Math.SQRT1_2, CY + rim() * Math.SQRT1_2];
  const half = side => { const r = FAR * edge(people), x = CX + (side ? SEAM : -SEAM); return `<path d="M${tenth(x)} ${tenth(CY - r)}A${tenth(r)} ${tenth(r)} 0 0 ${side} ${tenth(x)} ${tenth(CY + r)}Z" fill="${BLUE}" fill-opacity=".09" stroke="${BLUE}" stroke-width="2" stroke-linejoin="round"/>`; };
  const dust = (L, c, w, o) => L.length ? `<path d="${L.join('')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>` : '';
  function bars(side) { const b = book(k, side, people), x0 = side ? 350 - 8 * BAR : 10; return b ? b.map((v, i) => box(x0 + i * BAR, FLOOR - v * FULL, BAR - 2, v * FULL, BLUE, { opacity: .75 })).join('') : ''; }
  // The oldest residents live close together in the middle. When a group of five is shown, those who would cover each other step apart, within their own town.
  function apart(L, side) {
    const Q = L.map(v => place(side, v)), way = side ? 1 : -1; for (let t = 0; t < 200; t++) { let moved = false; for (let i = 0; i < 5; i++) for (let j = 0; j < i; j++) { let u = [Q[i][0] - Q[j][0], Q[i][1] - Q[j][1]], d = Math.hypot(...u); if (d >= 13) continue; if (d < .01) { u = [0, 1]; d = 1; } const s = (13.2 - Math.hypot(Q[i][0] - Q[j][0], Q[i][1] - Q[j][1])) / 2 / d; moved = true; for (const c of [0, 1]) { Q[i][c] += s * u[c]; Q[j][c] -= s * u[c]; } } for (const p of Q) if ((p[0] - CX) * way < SEAM + 4) p[0] = CX + way * (SEAM + 4); if (!moved) break; } return Q;
  }
  function five([side, i]) {
    const [p, q, ...Q] = apart(pairs[k][side].traces[i].five, side), P = [p, q];
    return P.map(p => Q.map(q => line(p, q, GOLD, 2.4)).join('')).join('') + P.map(p => dot(p, 7, GOLD, { stroke: PAPER, strokeWidth: 1.5 })).join('') + Q.map(q => dot(q, 4, PAPER, { stroke: GOLD, strokeWidth: 2.2 })).join('');
  }
  function tell() {
    if (pick) { const [a, b] = pairs[k][pick[0]].traces[pick[1]].five; return `Numbers ${comma(Math.min(a, b))} and ${comma(Math.max(a, b))} have\nthree friends in common`; }
    const d = lead(k, people); return `${comma(people)} people in each town\n${d >= LEAD ? ['The left leads by', d, 'gold dots'].join(' ') : d ? `The ${d > 0 ? 'left' : 'right'} is ${Math.abs(d)} gold dot${Math.abs(d) > 1 ? 's' : ''} ahead` : 'Equally many gold dots on both sides'}`;
  }
  function draw() {
    const c = [0, 1].map(s => count(k, s, people)), m = Math.floor(people / MARK), o = pick ? .35 : 1;
    show([0, 1].map(s => half(s) + dust(marks[s].slice(0, m), BLUE, 2, .38 * o)).join('') + [0, 1].map(s => dust(gold[k][s].slice(0, c[s]).map(g => g.d), GOLD, 6, o)).join('') + (pick ? five(pick) : '')
      + word(10, 20, 'one decision', { at: 'start' }) + word(350, 20, 'each time', { at: 'end' }) + word(10, 44, `${c[0]}`, { at: 'start', big: true, c: GOLD }) + word(350, 44, `${c[1]}`, { at: 'end', big: true, c: GOLD })
      + [0, 1].map(bars).join('') + (people < BOOK ? '' : word(10, 304, 'friends', { at: 'start' }) + word(350, 304, 'friends', { at: 'end' })) + dot(hold(), 5, BLUE) + Direct.grip(hold(), 17), tell(), people < MOST ? 'Grow' : 'Start again');
  }
  // A new size. A trace that is not complete yet is not shown any longer.
  const set = v => { people = v; if (pick && pairs[k][pick[0]].traces[pick[1]].done > people) pick = null; draw(); }, resize = r => set(size((r - SEAM) / FAR));
  const film = (goal, ms) => { const a = edge(people); pick = null; grow.glide([a], [edge(goal)], ([e]) => set(size(e)), ms); };
  const near = (p, reach_) => Direct.nearest([0, 1].flatMap(s => gold[k][s].slice(0, count(k, s, people)).map((g, i) => ({ at: g.at, pick: [s, i] }))), p, reach_);
  // All traces in the order in which the button shows them: the newest one on the left, the newest one on the right, the one before it on the left, and so on. When a town has no more, the other one goes on alone.
  const turns = () => { const c = [0, 1].map(s => count(k, s, people)), L = []; for (let j = 0; j < Math.max(...c); j++) for (const s of [0, 1]) if (j < c[s]) L.push([s, c[s] - 1 - j]); return L; };
  function next() { grow.stop(); const L = turns(), i = pick ? L.findIndex(q => q.join() === pick.join()) : -1; pick = L[(i + 1) % L.length] || null; draw(); }
  Direct.on(svg, {
    grab: p => Math.hypot(p[0] - hold()[0], p[1] - hold()[1]) < 26,
    tap: p => { grow.stop(); const g = near(p, 11); if (g) { pick = pick && pick.join() === g.pick.join() ? null : g.pick; return draw(); } if (pick) { pick = null; return draw(); } film(size((reach(p) - SEAM) / FAR), 600); },
    drag: p => { const r = rim() - reach(p); return q => { grow.stop(); resize(reach(q) + r); }; }
  });
  const step = way => fast => { grow.stop(); resize(rim() + way * (fast ? 12 : 4)); };
  keys({ ArrowRight: step(1), ArrowUp: step(1), ArrowLeft: step(-1), ArrowDown: step(-1), Enter: next });
  Object.assign(out.style, { flex: '1 0 100%', whiteSpace: 'pre-line' });
  btns[0].addEventListener('click', () => { if (people === MOST) { grow.stop(); pick = null; set(LEAST); } film(MOST, 5000 * (1 - edge(people)) + 400); }); btns[1].addEventListener('click', next); btns[2].addEventListener('click', () => { grow.stop(); k = (k + 1) % pairs.length; pick = null; draw(); }); draw();
})();
