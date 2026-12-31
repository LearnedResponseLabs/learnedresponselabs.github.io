// Live picture for "Grouping permanent cuts in Luce permutations and the value of split ranks": a strip of paper tears at marked places, and a longer thread means later. The reader moves the times, folds the strip, and looks
// for times at which both halves name the same letter first, but the fold names the other one. All decisions are made in first-pair-core.js, with whole numbers. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, out, btns, BLUE, GOLD, INK, SOFT, RULE, PAPER, line, dot, area, word, clamp, show, keys, glider } = Pic, { ALL, ONE, letter, places, read, free, START, SHOWN } = FirstPair;
  // END: half the length of the strip. TWO and SINGLE: how far the four places of a half are from the fold, with two pairs of each letter and with one. TOP: the height of time 0. PART: half the distance of two threads that hang side by side.
  const END = 162, TWO = [139, 104, 69, 34], SINGLE = [112, 112, 52, 52], HIGH = 20, LOW = 43, TOP = 66, FAR = 700, PART = 7, REACH = 190, fold = glider(), move = glider(), swap = glider();
  // t: the times, always whole and apart from each other. h: where the dots are drawn, on their way to t. on: the pairs in use. few: where the places are, 0 for two pairs of each letter, 1 for one.
  // turn: 0 when the strip is open and 1 when it is folded. side: the half that turns over, 1 for the right one. pick: the place that the arrow keys move.
  let t = START.slice(), h = t.slice(), on = ALL, few = 0, turn = 0, to = 0, side = 1, pick = 4, folding = false;
  const tone = i => letter(i) === 'A' ? BLUE : GOLD, half = i => i < 4 ? -1 : 1, away = i => TWO[i % 4] + (SINGLE[i % 4] - TWO[i % 4]) * few, lay = () => (1 - Math.cos(Math.PI * turn)) / 2, axis = () => 180 + side * (84 + 32) * lay();
  // Where a point of the strip is drawn: which half, its distance from the fold, its height. The fold moves aside, so that the folded strip hangs in the middle.
  // The half that turns over looks larger while it comes toward the reader, but only the strip itself grows upward. Heights below the strip are times, and they stay exact.
  function at(which, d, y, part = 0) {
    const a = Math.PI * turn, s = lay(), f = 180 + side * 84 * s; if (which !== side) return [f + which * (d + part * s), y];
    const k = 1 / (1 - d * Math.sin(a) / FAR); return [f + which * (d * Math.cos(a) * k + part * s), y < LOW ? LOW + (y - LOW) * k : y];
  }
  const spot = (i, time = h[i]) => at(half(i), away(i), TOP + time, PART);
  function strip(which) {
    const s = lay(), up = which === side ? -3.5 * s : 0, q = (d, y) => at(which, d, y + up), border = (away(1) + away(2)) / 2, piece = (a, b) => [q(a, HIGH), q(b, HIGH), q(b, LOW), q(a, LOW)], flat = which === side ? Math.abs(Math.cos(Math.PI * turn)) : 1;
    return area(piece(END, 0), PAPER) + area(piece(END, border), BLUE, { fillOpacity: .2 }) + area(piece(border, 0), GOLD, { fillOpacity: .24 }) + area(piece(END, 0), 'none', { stroke: INK, strokeWidth: 1.5, strokeLinejoin: 'round' })
      + on.map(i => { const p = q(away(i), 36.5); return flat < .05 ? '' : word(p[0], p[1], letter(i), { c: INK + (flat < .99 ? `;opacity:${flat.toFixed(2)}` : '') }); }).join('');
  }
  function thread(i, v) {
    const p = spot(i), first = i === v.left || i === v.right + 4;
    return `<g>${line(at(half(i), away(i), LOW, PART), p, tone(i), 2)}${first ? dot(p, 12, PAPER, { stroke: tone(i), strokeWidth: 2.4 }) : ''}${dot(p, 7, tone(i), first ? {} : { stroke: PAPER, strokeWidth: 1.5 })}</g>`;
  }
  // A pair is complete when its longer thread has torn: a bar at that height, and a dotted line from the shorter thread down to it. On the folded strip a band joins the two threads. An open strip shows only the first complete pair.
  function pair(i, v) {
    const s = lay(), first = i === v.pair, o = first ? 1 : s; if (o < .02) return ''; const m = Math.max(h[i], h[i + 4]), j = h[i] < h[i + 4] ? i : i + 4, a = spot(i, m), b = spot(i + 4, m), up = k => at(half(k), away(k), LOW, PART), wide = first ? 9 * s : 0;
    return `<g${o < .99 ? ` opacity="${o.toFixed(2)}"` : ''}>${s > .02 ? area([up(i), up(i + 4), b, a], tone(i), { fillOpacity: (s * (first ? .34 : .16)).toFixed(3) }) : ''}${line(spot(j), spot(j, m), tone(i), 2, { strokeDasharray: '2 4' })}${line([a[0] - wide, a[1]], [b[0] + wide, b[1]], tone(i), first ? 5 : 2, { strokeLinecap: 'round' })}</g>`;
  }
  const token = (x, c, name, ring) => (ring ? dot([x, 257], 18, 'none', { stroke: INK, strokeWidth: 2 }) : '') + dot([x, 257], 13.5, c === 'A' ? BLUE : GOLD) + word(x, 263, c, { big: true, c: PAPER }) + word(x, 291, name);
  function tell(v) {
    const [a, , c] = v.says; if (v.kind === 'split') return `The halves disagree, the fold says ${c}\nThen the fold can go either way`;
    return `${v.kind === 'agree' ? `Both halves and the fold say ${a}` : [`Both halves say ${a}, but the fold says`, c].join(' ')}\n${on === ONE ? 'With one pair each, it cannot differ' : v.same ? 'The same pair tears first on both sides' : 'The first tears are from different pairs'}`;
  }
  function draw() {
    const v = read(h, on), x = axis(), rest = on.map(i => side > 0 ? i : i + 4), over = rest.map(i => (i + 4) % 8);
    show(line([x, 78], [x, 208], RULE, 2) + area([[x - 5, 206], [x + 5, 206], [x, 215]], RULE) + word(x, 71, 'early') + word(x, 232, 'late') + on.filter(i => i !== v.pair).concat(v.pair).map(i => pair(i, v)).join('')
      + rest.map(i => thread(i, v)).join('') + strip(-side) + over.map(i => thread(i, v)).join('') + strip(side) + Direct.grip(spot(pick), 19)
      + token(96, v.says[0], 'first left') + token(180, v.says[2], 'first pair', v.kind === 'against') + token(264, v.says[1], 'first right'), tell(v), to ? 'Unfold' : 'Fold', on === ONE ? 'Two each' : 'One each', v.kind === 'against' ? 'Another' : 'Show one');
  }
  const go = (goal, ms) => { t = goal; move.glide(h, t, x => { h = x.slice(); draw(); }, ms); }, put = (i, v) => { move.stop(); t = t.slice(); t[i] = v; h = t.slice(); draw(); };
  const flip = goal => { to = goal; if (to && turn < .001) side = 1; fold.glide([turn], [to], ([x]) => { turn = x; draw(); }, 900); };
  // Places that come back look for free times first. They count from now on, so they are drawn at once, at the place of their neighbor, and move apart from it. Places that go are gone at once.
  const many = next => { on = next; if (on === ALL) { t = t.slice(); for (const i of [1, 3, 5, 7]) t[i] = free(t, i, t[i]); h = h.map((x, i) => i % 2 ? t[i] : x); } else if (pick % 2) pick--; go(t, 300); swap.glide([few], [on === ONE ? 1 : 0], ([x]) => { few = x; draw(); }, 600); };
  const example = () => { const v = read(t, on), next = SHOWN[v.kind === 'against' && v.says[0] === 'A' ? 1 : 0].slice(); if (on === ONE) many(ALL); go(next, 700); };
  const near = (p, reach) => Direct.nearest(places(on).map(i => ({ i, at: spot(i) })), p, reach);
  Direct.on(svg, {
    grab: p => !!near(p, 18),
    // On the strip, below the threads and on the arrow between early and late a tap folds or unfolds. Anywhere else it moves the closest thread to that height.
    tap: p => { const on_ = near(p, 9); if (p[1] < 52 || p[1] > 238 || !on_ && Math.abs(p[0] - axis()) < 14) return flip(1 - to); const i = on_ ? on_.i : places(on).reduce((a, b) => Math.abs(spot(b)[0] - p[0]) < Math.abs(spot(a)[0] - p[0]) ? b : a); pick = i; if (on_) draw(); else { const goal = t.slice(); goal[i] = free(t, i, p[1] - TOP, on); go(goal, 300); } },
    // A drag on a dot moves it, and a drag anywhere else folds the strip: the half that comes over follows the hand.
    drag: p => {
      const n = near(p, 18); if (n) { const i = n.i, o = n.at[1] - p[1]; return q => { pick = i; put(i, free(t, i, q[1] + o - TOP, on)); }; }
      const from = turn; return q => { fold.stop(); folding = true; const x = q[0] - p[0]; if (from < .001) side = x < 0 ? 1 : -1; turn = clamp(from - side * x / REACH, 0, 1); to = turn > (from > .5 ? .75 : .25) ? 1 : 0; draw(); };
    },
    end: () => { if (folding) { folding = false; flip(to); } }
  });
  const choose = way => () => { const L = places(on).map(i => [spot(i)[0], i]).sort((a, b) => a[0] - b[0]).map(e => e[1]); pick = L[clamp(L.indexOf(pick) + way, 0, L.length - 1)]; draw(); };
  const nudge = way => fast => { const v = free(t, pick, t[pick] + way * (fast ? 24 : 6), on, way); if (v !== null) put(pick, v); else draw(); };
  keys({ ArrowLeft: choose(-1), ArrowRight: choose(1), ArrowUp: nudge(-1), ArrowDown: nudge(1), Enter: example });
  // The words have two lines of their own, and the three buttons equal parts of one row, so that no button moves when words change.
  Object.assign(out.style, { flex: '1 0 100%', whiteSpace: 'pre-line' }); const row = btns[0].parentElement; if (row) Object.assign(row.style, { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', width: '100%' }); for (const b of btns) Object.assign(b.style, { paddingLeft: '4px', paddingRight: '4px', justifyContent: 'center', textAlign: 'center' });
  btns[0].addEventListener('click', () => flip(1 - to)); btns[1].addEventListener('click', () => many(on === ONE ? ALL : ONE)); btns[2].addEventListener('click', example); draw();
})();
