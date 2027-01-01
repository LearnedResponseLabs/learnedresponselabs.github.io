// Live picture for "Five Views of a Copied Triple": a net of friendships hangs on a nail by one of its knots, and everybody within two steps of this person is in view. The reader hangs it by other knots and looks for all five people
// who have the whole pattern in view, two people with three friends in common. All decisions are made in net-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, out, btns, BLUE, GOLD, INK, SOFT, RULE, PAPER, line, dot, box, word, clamp, show, keys, glider } = Pic, { nets, SIGHT, PATTERN, PEOPLE, steps, hang, view, whole } = Net;
  // NAIL: the height of the nail. UNIT: the length of a string, as far as it hangs down. EDGE: how deep the view reaches in the drawing. START: the knots on the nail at the start of each net. None of them sees any string of the pattern.
  const NAIL = 34, UNIT = 44, EDGE = NAIL + (SIGHT + .5) * UNIT, START = [6, 9, 7], move = glider(), swing = glider();
  // k: which net. top: the knot that hangs on the nail, or is on its way to it. holds: where the net is held now, as pairs of a knot and its depth. x: the places from left to right, drawn with a sway that grows with the depth.
  // found: the knots that have shown the whole pattern. pick: the knot for the keyboard. hand: whether the reader pulls a knot. last: where the last tap was.
  let k = 0, top = START[0], holds = [[top, 0]], x = nets[0].x[top].slice(), sway = 0, found = new Set(), pick = 0, hand = false, rest = true, last = null;
  const depth = () => hang(k, holds), at = (v, d) => [clamp(x[v] + sway * Math.max(0, d[v]), 12, 348), NAIL + UNIT * d[v]];
  // A string that is not taut sags. Its lowest point is as deep as its spare length allows.
  const string = (p, q, c, w, o) => { const slack = 1 - Math.abs(p[1] - q[1]) / UNIT, low = slack < .002 ? 0 : slack * UNIT, m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + low]; return low ? `<path d="M${p.map(Pic.n).join(' ')}Q${m.map(Pic.n).join(' ')} ${q.map(Pic.n).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${o}/>` : line(p, q, c, w).replace('/>', ` stroke-linecap="round"${o}/>`); };
  function tell() {
    const n = found.size, count = n === PEOPLE ? 'All five are found' : n ? `Found so far: ${n} of 5` : 'Hang the net by another knot';
    if (!rest) return `${hand ? 'Pull the knot up to the nail' : 'The net moves into place'}\n${count}`;
    const g = view(k, top).gold; return `${g === PATTERN ? 'The whole pattern is in view' : g ? 'A part of the pattern is in view' : 'No string of the pattern is in view'}\n${count}`;
  }
  function draw() {
    const d = depth(), P = x.map((_, v) => at(v, d)), known = found.size > 0, pale = v => d[v] > SIGHT + .5 ? ' opacity=".32"' : '', member = v => known && v < PEOPLE;
    show(box(0, 0, 360, EDGE, BLUE, { fillOpacity: .07 }) + line([0, EDGE], [360, EDGE], SOFT, 1.5, { strokeDasharray: '3 5' }) + word(10, 24, 'in view:', { at: 'start' }) + word(10, 42, 'two steps', { at: 'start' }) + word(10, 280, 'out of view', { at: 'start' })
      + box(166, 6, 28, 5, INK, { rx: 2 }) + line([180, 10], [180, NAIL], INK, 2.5)
      + nets[k].strings.map(([a, b], i) => string(P[a], P[b], known && i < PATTERN ? GOLD : SOFT, known && i < PATTERN ? 4.5 : 2, pale(d[a] > d[b] ? a : b))).join('')
      + P.map((p, v) => `<g${pale(v)}>${v === top && rest ? dot(p, 14.5, PAPER, { stroke: BLUE, strokeWidth: 3 }) : ''}${dot(p, 9, found.has(v) ? GOLD : member(v) ? PAPER : INK, { stroke: member(v) ? GOLD : PAPER, strokeWidth: member(v) ? 3 : 1.5 })}</g>`).join('') + Direct.grip(P[pick], 19), tell(), 'Another net', found.size === PEOPLE ? 'Start again' : 'Show one');
  }
  const settle = () => { holds = [[top, 0]]; x = nets[k].x[top].slice(); rest = true; if (whole(k, top)) found.add(top); draw(); };
  // Hangs the net by knot w, from wherever it is now. First w goes up to the nail, and then all other holds let go.
  function to(w) {
    const d = depth(), from = holds.filter(([v]) => v !== w).map(h => h.slice()), up = d[w], x0 = x.slice(), goal = nets[k].x[w], lift = up > .01 ? .5 : 0; hand = false; rest = false; top = w; pick = w; if (!from.length) from.push([w, up]);
    move.glide([0], [1], ([u]) => { const a = lift ? Math.min(1, u / lift) : 1, b = u <= lift ? 0 : (u - lift) / (1 - lift); holds = [[w, up * (1 - a)], ...from.filter(([v]) => v !== w).map(([v, h]) => [v, h + (steps[k][w][v] - h) * b])]; x = x0.map((p, v) => p + (goal[v] - p) * u); draw(); }, 1100, settle);
  }
  const shake = s0 => swing.glide([0], [1], ([u]) => { sway = s0 * Math.cos(5 * Math.PI * u) * (1 - u); draw(); }, 1800), near = (p, reach, but) => { const d = depth(); return Direct.nearest(x.map((_, v) => ({ v, at: at(v, d) })).filter(q => q.v !== but), p, reach); };
  Direct.on(svg, {
    grab: p => { const n = near(p, 20); return !!n && n.v !== top; },
    // A tap on a knot hangs the net by it, and a tap beside all knots by the nearest one. The knot on the nail only gives a swing. A second tap at the same place, while the net still moves, is a double click and changes nothing.
    tap: p => { const twice = !rest && last && Math.hypot(p[0] - last[0], p[1] - last[1]) < 12; last = p; if (twice) return; const n = near(p, 24) || rest && near(p, Infinity, top); if (!n) return; if (n.v === top && rest) shake(p[0] < 180 ? 14 : -14); else to(n.v); },
    // A knot goes up with the hand, and the net with it. It cannot go down farther than the strings allow. Anywhere else a drag swings the net.
    drag: p => {
      const n = near(p, 20); if (!n || n.v === top && rest) { const s0 = sway; return q => { swing.stop(); sway = clamp(s0 + (q[0] - p[0]) / 5, -24, 24); draw(); }; }
      let first = true, x0, y0, others; const v = n.v;
      return q => {
        if (first) { first = false; move.stop(); swing.stop(); hand = true; rest = false; pick = v; const d = depth(); others = holds.filter(([h]) => h !== v); if (!others.length) others = [[top, 0]]; x0 = x.map((_, i) => at(i, d)[0]); sway = 0; y0 = d[v]; }
        const h = clamp(y0 + (q[1] - p[1]) / UNIT, -.35, 9), goal = nets[k].x[v], u = .55 * clamp((y0 - h) / Math.max(.6, y0), 0, 1); holds = [...others, [v, h]]; x = x0.map((a, i) => i === v ? clamp(a + q[0] - p[0], 14, 346) : a + (goal[i] - a) * u); draw();
      };
    },
    end: () => { if (hand) { const v = pick, h = holds.at(-1)[1]; to(h < .8 ? v : top); } else shake(sway); }
  });
  // The arrow keys go to the next knot in this direction, and Enter hangs the net by it.
  const go = (dx, dy) => () => { const d = depth(), P = x.map((_, v) => at(v, d)), [a, b] = P[pick]; let best = null, far = Infinity; P.forEach(([p, q], v) => { const u = (p - a) * dx + (q - b) * dy, w = Math.abs((p - a) * dy) + Math.abs((q - b) * dx); if (v !== pick && u > 4 && u + 2 * w < far) { far = u + 2 * w; best = v; } }); if (best !== null) pick = best; draw(); };
  keys({ ArrowLeft: go(-1, 0), ArrowRight: go(1, 0), ArrowUp: go(0, -1), ArrowDown: go(0, 1), Enter: () => { if (!(pick === top && rest)) to(pick); } });
  const fresh = next => { move.stop(); swing.stop(); sway = 0; hand = false; k = next; found = new Set(); top = START[k]; pick = nets[k].strings.flatMap(s => s.includes(top) ? s : []).find(v => v !== top); settle(); };
  Object.assign(out.style, { flex: '1 0 100%', whiteSpace: 'pre-line' });
  btns[0].addEventListener('click', () => fresh((k + 1) % nets.length)); btns[1].addEventListener('click', () => { if (found.size === PEOPLE) return fresh(k); to([2, 0, 3, 1, 4].find(v => !found.has(v))); }); fresh(0);
})();
