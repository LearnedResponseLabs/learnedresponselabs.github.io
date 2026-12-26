// Live picture for "Which amplituhedron residues survive?": three cuts of an octagon, and what becomes of them in each of their six orders.
// SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, out, btns, BLUE, GOLD, INK, SOFT, RULE, PAPER, line, dot, box, curve, area, word, clamp, mix, show, held, keys, glider } = Pic, M = CutOrders, N = 8, ABC = 'ABC';
  const O = [87, 136], R = 76, COL = i => 233 + 40 * i, ROW = i => 43 + 36 * i, SMALL = 14.5, at = (i, c = O, r = R) => { const a = (i + .5) * 2 * Math.PI / N; return [c[0] + r * Math.sin(a), c[1] - r * Math.cos(a)]; };
  // The button shows sets of cuts that differ in how many of their orders survive.
  const SETS = [[[0, 2], [0, 3], [5, 7]], [[0, 3], [0, 4], [4, 7]], [[0, 2], [2, 4], [0, 4]], [[0, 2], [0, 3], [3, 7]], [[0, 2], [3, 7], [4, 6]]];
  const move = glider(); let set = 0, cuts = SETS[0], ends = cuts.map(c => c.map(i => at(i))), k = 1, e = 1, row = 2, col = 1, told = '', later = 0;
  const order = r => M.ORDERS[r], walk = r => M.steps(order(r).map(i => cuts[i]), N);
  // The line below the picture follows 400 ms after the last change, so that a screen reader says it once for each move. Until then it is faded.
  function tell(s) {
    if (s === told) return;
    const first = !told, now = () => { out.textContent = s; out.style.opacity = ''; };
    told = s; clearTimeout(later); if (first) return now(); out.style.opacity = .4; later = setTimeout(now, 400);
  }
  // One step: the piece that is cut, the cuts before, and the cut itself.
  function step(s, before, c, r, thick) {
    const corner = i => at(i, c, r), color = s.ok ? BLUE : GOLD;
    return area(s.piece.map(corner), color, { fillOpacity: s.ok ? .2 : .32 }) + curve([...Array(N + 1).keys()].map(corner), INK, thick) + before.map(d => line(corner(d[0]), corner(d[1]), INK, thick)).join('') + line(corner(s.cut[0]), corner(s.cut[1]), color, thick * 2, { strokeLinecap: 'round' });
  }
  const tick = (x, y) => curve([[x - 5, y], [x - 1, y + 5], [x + 7, y - 6]], BLUE, 2.8);
  function draw() {
    const all = M.ORDERS.map((_, r) => walk(r)), lives = all.map(s => s.length === 3 && s[2].ok), many = lives.filter(Boolean).length; col = Math.min(col, all[row].length - 1);
    const rows = all.map((w, r) => (r === row ? box(181, ROW(r) - 18, 175, 36, RULE, { rx: 5, opacity: .55 }) + box(COL(col) - 18, ROW(r) - 18, 36, 36, PAPER, { rx: 5, stroke: all[r][col].ok ? BLUE : GOLD, strokeWidth: 1.6 }) : '') + word(185, ROW(r) + 5, order(r).map(i => ABC[i]).join(''), { at: 'start', c: r === row ? INK : '' })
      + w.map((s, j) => step(s, w.slice(0, j).map(q => q.cut), [COL(j), ROW(r)], SMALL, 1.2)).join('') + (lives[r] ? tick(345, ROW(r)) : word(345, ROW(r) + 6, '0', { c: GOLD, big: true }))).join('');
    const s = all[row][col], o = order(row), now = o[col], color = s.ok ? BLUE : GOLD, mid = i => mix(ends[i][0], ends[i][1], .5), P = [...Array(N).keys()].map(i => at(i));
    const letter = i => { const p = mid(i), c = i === now ? color : o.indexOf(i) < col ? INK : SOFT; return dot(p, 10, i === now ? color : PAPER, { stroke: c, strokeWidth: 1.6 }) + word(p[0], p[1] + 5, ABC[i], { c: i === now ? PAPER : c }); };
    show(rows + area(s.piece.map(i => at(i)), color, { fillOpacity: s.ok ? .2 : .32 }) + curve([...P, P[0]], INK, 3)
      + cuts.map((_, i) => line(ends[i][0], ends[i][1], i === now ? color : o.indexOf(i) < col ? INK : SOFT, i === now ? 5 : o.indexOf(i) < col ? 2.4 : 1.8, { strokeLinecap: 'round', ...(o.indexOf(i) > col ? { strokeDasharray: '1 6' } : {}) })).join('')
      + s.piece.map(i => dot(at(i), 5, color)).join('') + cuts.map((_, i) => letter(i)).join('') + Direct.grip(mix(ends[k][e], ends[k][1 - e], 13 / Math.hypot(ends[k][0][0] - ends[k][1][0], ends[k][0][1] - ends[k][1][1])))
      + word(O[0], 22, many === 6 ? 'all 6 orders survive' : `${many} of 6 orders survive`, many === 6 ? { c: BLUE } : {}));
    tell(s.ok ? `${ABC[now]} cuts a piece with ${s.piece.length} corners.` : `${ABC[now]} cuts a piece with only 4 corners: 0.`);
  }
  // The cuts go to their new places along straight lines.
  function put(next, ms = 170) { const flat = z => z.flat(2), from = flat(ends); cuts = next; move.glide(from, flat(cuts.map(c => c.map(i => at(i)))), v => { ends = cuts.map((_, i) => [[v[4 * i], v[4 * i + 1]], [v[4 * i + 2], v[4 * i + 3]]]); draw(); }, ms); }
  const near = p => [...Array(N).keys()].sort((a, b) => Math.hypot(at(a)[0] - p[0], at(a)[1] - p[1]) - Math.hypot(at(b)[0] - p[0], at(b)[1] - p[1]));
  const take = p => { const g = cuts.map((c, i) => Direct.gap(p, at(c[0]), at(c[1]))); k = g.indexOf(Math.min(...g)); const d = cuts[k].map(i => Math.hypot(at(i)[0] - p[0], at(i)[1] - p[1])); e = d[0] < d[1] ? 0 : 1; };
  const next = () => { col++; if (col >= walk(row).length) { col = 0; row = (row + 1) % 6; } draw(); }, other = () => { set = (set + 1) % SETS.length; row = 0; col = 0; put(SETS[set], 450); };
  const pick = p => { row = clamp(Math.round((p[1] - ROW(0)) / 36), 0, 5); col = clamp(Math.round((p[0] - COL(0)) / 40), 0, walk(row).length - 1); draw(); }, right = p => p[0] > 178;
  Direct.on(svg, {
    grab: p => held(p) || !right(p) && cuts.some(c => c.some(i => Math.hypot(at(i)[0] - p[0], at(i)[1] - p[1]) < 20)),
    tap: p => right(p) ? pick(p) : next(),
    drag: p => {
      if (right(p)) return pick;
      let first = true, off = [0, 0]; return q => { if (first) { take(p); const c = at(cuts[k][e]); off = Math.hypot(c[0] - p[0], c[1] - p[1]) < 40 ? [c[0] - p[0], c[1] - p[1]] : [0, 0]; first = false; } for (const y of near([q[0] + off[0], q[1] + off[1]])) { const to = M.move(cuts, k, e, y, N); if (to) { if (to + '' !== cuts + '') put(to); break; } } };
    }
  });
  const round = d => () => { for (let j = 1, y = cuts[k][e]; j < N; j++) { y = (y + d + N) % N; const to = M.move(cuts, k, e, y, N); if (to && to + '' !== cuts + '') return put(to); } }, end = d => () => { const j = (2 * k + e + d + 6) % 6; k = j >> 1; e = j & 1; draw(); };
  keys({ ArrowLeft: round(-1), ArrowRight: round(1), ArrowUp: end(-1), ArrowDown: end(1), Enter: next });
  btns[0].addEventListener('click', next); btns[1].addEventListener('click', other); draw();
})();
