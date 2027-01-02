// Live picture for "How many terms of the amplitude are negative?". A dot moves in a slice of the amplituhedron, and one bar for each term shows its sign and its size. Uses slices.js, terms-core.js and slice-view.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, out, btns, BLUE, GOLD, INK, SOFT, PAPER, dot, box, area, word, clamp, show, keys, glide, stop } = Pic, { range } = Terms, { L, W, ZERO, H } = SliceView;
  const CASES = Object.values(Slices).map(c => ({ ...SliceView.open(c, [110, c === Slices.six ? 113 : 108]), sets: new Set() })), COUNT = ['3 terms', '6 terms', '10 terms', '20 terms'], CHIP = j => 48 + 88 * j;
  // In the first case each term leaves out one corner of the triangle. The dot is counted in half units, so that its place is a pair of whole numbers.
  const NAME = [6, 4, 2], ORDER = [2, 1, 0]; let i = 0, pos = [74, 24], pick = -1, now; const mine = CASES.map(() => null), parts = new Map(), C = () => CASES[i], at = () => [pos[0] / 2, pos[1] / 2], order = () => i ? range(now.signs.length) : ORDER;
  // The six parts of the triangle, each between a corner and the middle of a side.
  const T = CASES[0].shape, mix = (a, b, s, t) => [s * a[0] + t * b[0], s * a[1] + t * b[1]], SIX = range(3).flatMap(j => [1, 2].map(d => [T[j], mix(T[j], T[(j + d) % 3], .5, .5)])), side = (a, p) => a[0] * p[1] - a[1] * p[0], within = p => SIX.findIndex(([a, b]) => side(a, p) * side(a, b) > 0 && side(b, p) * side(b, a) > 0), STOPS = SIX.map(([a, b]) => mix(a, b, .1, .55));
  function look() {
    const c = C(), r = Terms.at(c, ...pos); now = { ...r, place: Terms.place(r.z, c.k), open: r.signs.filter(s => !s).length, neg: r.signs.filter(s => s < 0).length };
    if (now.place > 0 && !now.open) { c.sets.add(now.signs.join()); if (!i) parts.set(within(at()), now.signs.indexOf(-1)); }
  }
  function draw() {
    look(); const c = C(), P = c.put(at()), n = now.signs.length, ks = order(); let s = c.ground;
    if (!i) for (const [j, t] of parts) { const [a, b] = SIX[j], m = c.put(mix(a, b, .42, .3)); s += area([[0, 0], a, b].map(c.put), GOLD, { fillOpacity: .17 }) + word(m[0], m[1] + 5, NAME[t], { c: INK }); }
    s += c.draw(pick) + SliceView.bars(now, ks, pick); if (!i) s += [[2, 1, -8], [4, 0, 17], [6, 2, 17]].map(([t, j, y]) => { const p = c.put(T[j]); return word(p[0], p[1] + y, t); }).join('') + ks.map((t, j) => word(SliceView.middle(j, 3), now.signs[t] > 0 ? ZERO + 15 : ZERO - 6, NAME[t])).join('');
    s += word(L + W / 2, ZERO - H - 10, now.open ? '' : `${n - now.neg} positive`, { c: INK }) + word(L + W / 2, ZERO + H + 20, now.open ? `${now.open} infinite` : `${now.neg} negative`, { c: INK }) + dot(P, 7.5, BLUE, { stroke: PAPER, strokeWidth: 2 }) + Direct.grip(P, 17);
    s += CASES.map((d, j) => { const x = CHIP(j), on = j === i, known = d.sets.size > 0; return box(x - 40, 246, 80, 50, on ? BLUE : 'none', { fillOpacity: .12, rx: 7, stroke: on ? BLUE : SOFT, strokeWidth: on ? 1.8 : 1 }) + word(x, 266, COUNT[j], { c: on ? INK : SOFT }) + word(x, 286, known ? `${[...d.sets][0].split(',').filter(v => v < 0).length} negative` : '?', { c: known ? INK : SOFT }); }).join('');
    const k = c.sets.size; show(s, !now.place ? 'Here the sum is infinite' : now.open ? `${now.place < 0 ? 'Outside:' : 'On a line'} ${now.open} terms are infinite` : now.place < 0 ? `Outside: ${now.neg} of ${n} negative` : !i ? `Only term ${NAME[now.signs.indexOf(-1)]} is negative` + (new Set(parts.values()).size > 2 ? '. All had a turn' : '') : `${now.neg} of ${n} negative` + (k > 1 ? `, in ${k} ways so far` : ''), 'Next part', i < 3 ? 'More terms' : 'Three terms');
  }
  const move = p => { const a = C().back([6, 214]), b = C().back([214, 4]); pos = [0, 1].map(x => clamp(Math.round(p[x]), Math.ceil(2 * a[x]), Math.floor(2 * b[x]))); draw(); }, go = (p, ms) => glide(pos, p.map(v => 2 * v), move, ms);
  const next = () => go(i ? C().next(at()) : C().next(at(), STOPS, [0, 0]), 700), open = j => { if (j === i) return; stop(); mine[i] = pos; i = j; pick = -1; move(mine[i] || C().trip[1].map(v => 2 * v)); }, chip = x => clamp(Math.round((x - 48) / 88), 0, 3);
  const low = p => p[1] > 236, left = p => p[0] < L - 12, bar = p => order()[SliceView.bar(p[0], now.signs.length)];
  Direct.on(svg, {
    grab: p => { const q = C().put(at()); return Math.hypot(q[0] - p[0], q[1] - p[1]) < 26; },
    tap: p => { if (low(p)) return chip(p[0]) === i ? next() : open(chip(p[0])); if (left(p)) return go(C().back(p), 500); const t = bar(p); pick = pick === t ? -1 : t; draw(); },
    drag: p => { if (low(p)) return q => open(chip(q[0])); if (!left(p)) return q => { const t = bar(q); if (t !== pick) { pick = t; draw(); } }; const from = pos; return q => { stop(); move([from[0] + 2 * (q[0] - p[0]), from[1] - 2 * (q[1] - p[1])]); }; }
  });
  const by = (x, y) => () => { stop(); move([pos[0] + x, pos[1] + y]); };
  keys({ ArrowRight: by(8, 0), ArrowLeft: by(-8, 0), ArrowUp: by(0, 8), ArrowDown: by(0, -8), Enter: next });
  btns[0].addEventListener('click', next); btns[1].addEventListener('click', () => open((i + 1) % 4)); out.style.flex = '1 0 100%'; btns[1].style.minWidth = '8.2em'; btns[1].style.justifyContent = 'center';
  draw();
})();
