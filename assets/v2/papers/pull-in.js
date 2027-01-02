// Live picture for "When does the regular polygon stop being the most random?". Every second corner of a regular polygon is pulled in and gets heavier, and a curve says at which indices the new shape is more
// random than the regular polygon. Uses pull-in-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, out, btns, BLUE, GOLD, INK, SOFT, RULE, line, dot, curve, area, word, clamp, show, rail, held, keys, glide, stop } = Pic, { shape, corner, logs, gain, worth, from, chance, pick, dice } = PullIn;
  // STEP: how many percent lie between two lines of the chart. With equal weights the differences are larger, and so are the steps.
  const SIZES = [6, 8, 10, 12, 16, 20, 24], STEP = { 6: 4, 8: 1, 10: .4, 12: .2, 16: .06, 20: .03, 24: .015 }, COARSE = 8, GREEK = { 6: 'hexagon', 8: 'octagon', 10: 'decagon' }, REGULAR = n => 'regular ' + (GREEK[n] || n + '-gon'), HALF = { 6: 'triangle', 8: 'square', 10: 'pentagon', 12: 'hexagon', 16: 'octagon', 20: 'decagon', 24: '12-gon' };
  const C = [92, 96], R = 72, LEFT = 210, RIGHT = 346, ZERO = 84, UNIT = 28, TOP = 30, LOW = 148, RAIL = 222, ROW = 288, CHIP = i => 100 + 39.5 * i, FULL = n => R * (1 - Math.cos(2 * Math.PI / n));
  const across = a => LEFT + (RIGHT - LEFT) * (a - .5) / 1.5, place = p => [C[0] + R * p[0], C[1] + R * p[1]], far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), range = n => [...Array(n).keys()], plain = x => String(+x.toPrecision(3)), roll = dice(5);
  let n = 8, s = .7, equal = false, mark = null, picked = false; const best = {}, still = Object.fromEntries(SIZES.map(m => [m, null]));
  const old = () => still[n] ||= logs(shape(n, 0)), step = () => STEP[n] * (equal ? COARSE : 1);
  let P, L, c, t; const make = () => { P = shape(n, s, equal); L = logs(P); c = s && !equal ? from(L, old()) : null; }; make(); t = pick(P, roll());
  // Rounded up, so that the shape wins at the index that is written there.
  const up = x => (Math.ceil(100 * x - 1e-9) / 100).toFixed(2), keep = () => { if (c !== null) best[n] = Math.min(best[n] ?? 9, +up(c)); };

  // A weight with as many digits as it takes to tell it from 1.
  const heavy = w => { let d = 2; while (d < 4 && +w.toFixed(d) === 1) d++; return w.toFixed(d); };
  function polygon() {
    const now = range(n).map(j => place(corner(P, j))), was = range(n).map(j => place(corner(shape(n, 0), j))), size = n > 12 ? 5 : 6;
    return curve([...was, was[0]], SOFT, 1, { strokeDasharray: '3 4' }) + area(t.map(j => now[j]), BLUE, { fillOpacity: .18, stroke: BLUE, strokeWidth: 1 }) + curve([...now, now[0]], INK, 1.5) + now.map((p, j) => dot(p, size * Math.sqrt(j % 2 ? P.w : 1), j % 2 ? GOLD : BLUE)).join('')
      + Direct.grip(now[1], 15) + word(C[0], 193, P.w === 1 ? 'all weights 1' : 'weights 1 and ' + heavy(P.w), { c: INK });
  }
  // The percent by which the new shape differs, for the indices from ½ to 2. Above the line it is gold, below it blue.
  function chart() {
    const y = g => ZERO - UNIT * g / step(), A = range(61).map(i => .5 + i / 40), ps = A.map(a => [across(a), y(gain(L, old(), a))]), x = c === null ? null : [across(c), ZERO], lose = x ? [...ps.filter((_, i) => A[i] < c), x] : ps, win = x ? [x, ...ps.filter((_, i) => A[i] > c)] : [];
    const under = ps => [[ps[0][0], ZERO], ...ps, [ps.at(-1)[0], ZERO]], grid = k => line([LEFT, ZERO - k * UNIT], [RIGHT, ZERO - k * UNIT], RULE, 1);
    let m = [1, -1, -2].map(grid).join('') + line([LEFT, TOP], [LEFT, LOW], SOFT, 1) + line([LEFT, ZERO], [RIGHT, ZERO], SOFT, 1.2);
    if (s) m += area(under(lose), BLUE, { fillOpacity: .2 }) + curve(lose, BLUE, 2.4) + (win.length ? area(under(win), GOLD, { fillOpacity: .25 }) + curve(win, GOLD, 2.4) : '');
    m += [[.5, '½'], [1, '1'], [1.5, '1½'], [2, '2']].map(([a, w]) => line([across(a), LOW - 3], [across(a), LOW + 3], SOFT, 1) + word(across(a), LOW + 19, w)).join('') + word((LEFT + RIGHT) / 2, 193, 'index', { c: INK }) + word((LEFT + RIGHT) / 2, 18, 'randomness', { c: INK });
    if (mark) { const x = across(mark), h = y(gain(L, old(), mark)); m += line([x, ZERO], [x, h], INK, 1.4) + line([x, LOW - 6], [x, LOW + 3], INK, 2) + dot([x, h], 4.5, INK); }   // what is gained or lost at this index
    m += word(LEFT + 6, ZERO - UNIT - 6, '+' + plain(step()) + '%', { at: 'start', halo: true }) + word(equal ? LEFT + 6 : RIGHT, ZERO + 2 * UNIT - 5, '−' + plain(2 * step()) + '%', { at: equal ? 'start' : 'end', halo: true });   // where the curve does not come
    if (x) m += dot(x, 4, GOLD) + word(x[0] + 7, ZERO + 17, up(c), { at: 'start', c: INK, halo: true });
    return m;
  }
  const rows = () => word(16, ROW, 'corners', { at: 'start', c: INK }) + word(16, ROW + 25, 'wins from', { at: 'start', c: INK }) + SIZES.map((m, i) => (m === n ? dot([CHIP(i), ROW - 4.5], 13, 'none', { stroke: INK, strokeWidth: 1.8 }) : '') + word(CHIP(i), ROW, m, { c: m === n ? INK : SOFT }) + word(CHIP(i), ROW + 25, best[m] ? best[m].toFixed(2) : '–', { c: best[m] ? INK : SOFT })).join('');
  // Two counts with as many digits as it takes to tell them apart, and at most six, so that the line stays short.
  function counts(a, b) { const most = 6 - String(Math.floor(b)).length; let d = 2; while (d < most && a !== b && a.toFixed(d) === b.toFixed(d)) d++; const [x, y] = [a, b].map(x => x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })); return !s ? `${y} triangles` : x === y ? `both about ${y}` : `${x} against ${y}`; }
  function said() {
    if (mark) return `Index ${mark.toFixed(2)}: ` + counts(worth(L, mark), worth(old(), mark));
    if (picked) return `This triangle: 1 pick in ${Math.round(1 / chance(P, t)).toLocaleString('en-US')}`;
    if (!s) return `R${REGULAR(n).slice(1)}. Pull the corners in`; if (c === null) return 'Loses at every index from ½ to 2';
    return c < .8 ? `Wins at 0.8 too: from index ${up(c)} to 2` : `Wins from index ${up(c)} to 2`;
  }
  const draw = () => show(polygon() + chart() + rail(RAIL, s, [[0, REGULAR(n)], [1, HALF[n] + ' with midpoints']]) + rows(), said(), s > .5 ? 'Let go' : 'Pull in', 'More corners', equal ? 'Gain weight' : 'Equal weights');

  let aim = null;   // where the shape is on its way to
  const set = v => { s = clamp(v, 0, 1); if (s < .004) s = 0; mark = null; picked = false; make(); keep(); draw(); }, halt = () => { stop(); aim = null; }, go = (v, ms = 700) => { aim = v; glide([s], [v], x => set(x[0]), ms, () => { aim = null; }); };
  // Another polygon, or other weights: the new shape starts as the regular polygon and is pulled in as far as the one before.
  const fresh = f => { const v = aim ?? s; halt(); f(); set(0); if (v) go(v, 600); };
  const many = m => { if (m === n) return; fresh(() => { n = m; t = pick(shape(n, s, equal), roll()); }); }, next = d => many(SIZES[(SIZES.indexOf(n) + d + SIZES.length) % SIZES.length]);
  const another = () => { t = pick(P, roll()); mark = null; picked = aim === null; draw(); }, read = x => { halt(); let a = clamp(.5 + 1.5 * (x - LEFT) / (RIGHT - LEFT), .5, 2); if (Math.abs(a - 1) < .03) a = 1; mark = Math.round(100 * a) / 100; picked = false; draw(); };
  const chip = p => SIZES[clamp(Math.round((p[0] - CHIP(0)) / 39.5), 0, SIZES.length - 1)], right = p => p[0] > 186 && p[1] < RAIL - 24, low = p => p[1] > ROW - 22, onRail = p => p[1] > RAIL - 24 && !low(p), railAt = x => (x - 36) / 288;
  Direct.on(svg, {
    grab: held,
    tap: p => low(p) ? many(chip(p)) : onRail(p) ? go(clamp(railAt(p[0]), 0, 1)) : right(p) ? read(p[0]) : another(),
    drag: p => {
      if (low(p)) return q => many(chip(q)); if (right(p)) return q => read(q[0]);
      if (onRail(p)) { const off = Math.abs(p[0] - 36 - 288 * s) < 26 ? 36 + 288 * s - p[0] : 0; return q => { halt(); set(railAt(q[0] + off)); }; }
      // A gold corner follows the hand toward the center. Where its way is very short, the hand moves more than the corner. Elsewhere a drag to the right pulls in.
      const v = s, j = range(n).filter(j => j % 2).find(j => far(place(corner(P, j)), p) < 16); if (j === undefined) return q => { halt(); set(v + (q[0] - p[0]) / 150); };
      const [x, y] = corner(shape(n, 0), j), way = FULL(n) < 20 ? 24 : FULL(n); return q => { halt(); set(v + ((p[0] - q[0]) * x + (p[1] - q[1]) * y) / way); };
    },
    end: () => { if (mark === null && s && s < 1 && Math.min(s, 1 - s) < .03) go(Math.round(s), 150); }
  });
  // The left and right arrow keys pull. With Shift they read the curve, first at index 1 and then in steps of 0.05.
  const side = d => shift => { halt(); if (!shift) return set(Math.round(20 * s + d) / 20); mark = mark === null ? 1 : clamp(Math.round(20 * mark + d) / 20, .5, 2); picked = false; draw(); };
  keys({ ArrowRight: side(1), ArrowLeft: side(-1), ArrowUp: () => next(1), ArrowDown: () => next(-1), Enter: another });
  btns[0].addEventListener('click', () => go(s > .5 ? 0 : 1, 900)); btns[1].addEventListener('click', () => next(1)); btns[2].addEventListener('click', () => fresh(() => { equal = !equal; }));
  out.style.flex = '1 0 100%'; [5.4, 8.7, 9].forEach((w, i) => { btns[i].style.minWidth = w + 'em'; btns[i].style.justifyContent = 'center'; });   // the buttons stay where they are, whatever the line and the labels say
  keep(); draw();
})();
