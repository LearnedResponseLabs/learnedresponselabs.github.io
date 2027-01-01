// Live picture for "Estimating Shared Copying from Three Network Surveys": simulated graphs at their true places, each with a box that was computed from three surveys. The reader sets one size for all boxes and sees which dots they miss.
// All decisions are made in margins-core.js, with whole numbers. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, btns, BLUE, GOLD, INK, SOFT, PAPER, line, box, curve, word, clamp, show, rail, sweep, keys, glide } = Pic, { frame, sizes, D, MOST, ALL, dots, FLOOR, ARCH, scales, holds, held, ninth, unfair, START, FIRST } = Margins, RAIL = 260;
  const X = x => frame.left + frame.wide * x / D, Y = y => frame.floor - frame.high * y / D, arch = curve(Array.from({ length: 81 }, (_, i) => [X(D * i / 80), Y(D * i * (80 - i) / 6400)]), SOFT, 1.2), ground = line([X(0), Y(0)], [X(D), Y(0)], SOFT, 1.2);
  // Pic rounds places to a tenth of a unit. Here the middle of a dot has to lie in the drawn box exactly when the box holds it, so dots and box keep five places after the point.
  const fine = x => Math.round(x * 1e5) / 1e5, spot = ([x, y], r, fill, more = '') => `<circle cx="${fine(x)}" cy="${fine(y)}" r="${r}" fill="${fill}"${more}/>`, frameOf = ([l, r, b, t], more) => `<path d="M${fine(X(l))} ${fine(Y(b))}H${fine(X(r))}V${fine(Y(t))}H${fine(X(l))}Z" ${more}/>`;
  let k = START, pick = FIRST, next = 0; const WHERE = ['on the floor', 'on the arch', 'in between'], sides = () => Margins.box(pick, k), corners = () => { const [l, r, b, t] = sides(); return [[l, b, -1, 1], [r, b, 1, 1], [l, t, -1, -1], [r, t, 1, -1]].map(([x, y, s, u]) => ({ at: [X(x), Y(y)], s, u })); };
  function tell() {
    const n = held(dots, k), one = n === ALL ? `All ${ALL} boxes are right` : !ninth(dots, k) ? `${ALL - n} boxes miss their dot` : unfair(k) ? 'Nine of ten right, but not on the arch' : !ninth(ARCH, k) ? 'Nine of ten right, fewer on the arch' : !ninth(FLOOR, k) ? 'Nine of ten right, fewer on the floor' : 'Nine of ten right, on the arch as well';
    return `${one}\nRinged dot: ${WHERE[pick.kind]}, ${holds(pick, k) ? 'in' : 'not in'} its box`;
  }
  function draw() {
    const S = sides(), C = [X(pick.x), Y(pick.y)], look = d => holds(d, k) ? spot(d.at, 2.6, BLUE) : spot(d.at, 2.8, PAPER, ` stroke="${GOLD}" stroke-width="1.7"`), count = (L, s) => `${s}${held(L, k)} of ${L.length}`, tone = L => ninth(L, k) ? {} : { c: GOLD }, miss = dots.filter(d => !holds(d, k));
    // The ringed dot comes last, so that neither a corner nor the cross covers it.
    show(arch + ground + frameOf(S, `fill="${INK}" fill-opacity=".07"`) + [...dots.filter(d => holds(d, k)), ...miss].filter(d => d !== pick).map(look).join('')
      + frameOf(S, `fill="none" stroke="${INK}" stroke-width="1.6"`) + line([C[0] - 5, C[1]], [C[0] + 5, C[1]], INK, 2) + line([C[0], C[1] - 5], [C[0], C[1] + 5], INK, 2) + corners().map(c => box(c.at[0] - 3.5, c.at[1] - 3.5, 7, 7, PAPER, { stroke: INK, strokeWidth: 1.6 })).join('') + look(pick) + spot(pick.at, 7, 'none', ` stroke="${INK}" stroke-width="2"`)
      + word(10, 17, `${count(dots, '')} right`, { at: 'start', ...tone(dots) }) + word(350, 17, count(ARCH, 'arch: '), { at: 'end', ...tone(ARCH) }) + word(180, frame.floor + 18, count(FLOOR, 'floor: '), tone(FLOOR)) + word(10, frame.floor + 18, 'never', { at: 'start' }) + word(350, frame.floor + 18, 'always', { at: 'end' })
      + rail(RAIL, k / MOST, [[sizes[0] / MOST, 'on average'], [sizes[1] / MOST, 'every group']]), tell(), miss.length ? 'Next miss' : 'Next dot');
  }
  // Close to one of the two marks the size goes there by itself.
  const put = v => { k = clamp(Math.round(v), 0, MOST); draw(); }, near = v => sizes.find(s => Math.abs(s - v) <= 20) ?? v, go = v => glide([k], [v], ([x]) => put(x), 900), ring = d => { pick = d; draw(); };
  const turn = (way, L = dots) => { const i = dots.indexOf(pick), after = way > 0 ? L.find(d => dots.indexOf(d) > i) : L.findLast(d => dots.indexOf(d) < i); ring(after || L.at(way > 0 ? 0 : -1)); };
  const at = p => corners().map(c => ({ c, d: Math.hypot(c.at[0] - p[0], c.at[1] - p[1]) })).reduce((a, b) => b.d < a.d ? b : a), take = p => at(p).d < 18 && p[1] < RAIL - 24;
  // A corner that is pulled outward enlarges all boxes. Each direction in which it can still move counts for its share, so that the corner stays with the hand as well as the fixed shape of the box allows.
  function pull(p) {
    if (!take(p)) return null; const { s, u } = at(p).c, [a, b, c, e] = scales(pick), from = k, [l, r, low, top] = sides(), wide = (s < 0 ? a : b) * frame.wide / D, high = (u > 0 ? c : e) * frame.high / D;
    const free = [s < 0 ? l === pick.x - k * a : r === pick.x + k * b, u > 0 ? low === pick.y - k * c : top === pick.y + k * e], use = free.some(Boolean) ? free : [true, true], n = use.filter(Boolean).length;
    return q => put(near(from + ((use[0] ? s * (q[0] - p[0]) / wide : 0) + (use[1] ? u * (q[1] - p[1]) / high : 0)) / n));
  }
  // A tap rings the nearest dot, and a second tap on the same place the one next to it.
  function tap(p) { const L = [...dots].sort((a, b) => Math.hypot(a.at[0] - p[0], a.at[1] - p[1]) - Math.hypot(b.at[0] - p[0], b.at[1] - p[1])); ring(L[0] === pick ? L[1] : L[0]); }
  sweep(RAIL, () => k / MOST, v => put(near(v * MOST)), { other: pull, hold: take, tap, step: .02, enter: () => { go([...sizes, START][next]); next = (next + 1) % 3; } });
  keys({ ArrowUp: () => turn(1), ArrowDown: () => turn(-1) });
  btns[1].addEventListener('click', () => { next = 1; go(sizes[0]); }); btns[2].addEventListener('click', () => { next = 2; go(sizes[1]); }); btns[0].addEventListener('click', () => { const miss = dots.filter(d => !holds(d, k)); turn(1, miss.length ? miss : dots); });
  Object.assign(Pic.out.style, { flex: '1 0 100%', whiteSpace: 'pre-line' }); draw();
})();
