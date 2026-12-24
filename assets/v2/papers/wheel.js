// Live pictures for two papers on finishing orders drawn as arrows on a circle. "pieces" joins loops that cross. "arc" cuts off a stretch of neighbors.
// SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { btns, name, BLUE, GOLD, INK, SOFT, dot, word, show, rail, sweep, clamp } = Pic, PIECES = name === 'wheel-pieces', N = PIECES ? 240 : 200, O = [180, 146], R = 126, LIMIT = 1.1524;
  let seed = PIECES ? 4 : 2, v = PIECES ? .47 : .3, y, place, arc = [24, 88], best = null;
  const spot = (i, r) => { const a = 2 * Math.PI * (i + .5) / N; return [O[0] + r * Math.sin(a), O[1] - r * Math.cos(a)]; }, f = p => p[0].toFixed(1) + ' ' + p[1].toFixed(1);
  const thread = i => { const j = place[i]; if (i === j) return `M${f(spot(i, R))}L${f(spot(i, R - 6))}`; const r = R * (.96 - .5 * Math.abs(Math.sin(Math.PI * (j - i) / N))); return `M${f(spot(i, R))}C${f(spot(i, r))} ${f(spot(j, r))} ${f(spot(j, R))}`; };
  const rim = (a, b, c, w) => `<path d="M${Array.from({ length: Math.max(2, Math.ceil(b - a) + 1) }, (_, k, n = Math.max(2, Math.ceil(b - a) + 1)) => f(spot(a - .5 + (b - a) * k / (n - 1), R + 8))).join('L')}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
  // For "pieces" the rail is the bias in units of n / log n. For "arc" it is the bias itself.
  const slope = () => PIECES ? 2.4 * v / Math.log(N) : 12 * v / N;
  const inside = i => ((i - arc[0]) % N + N) % N < arc[1], crossing = () => { let c = 0; for (let i = 0; i < N; i++) if (inside(i) && !inside(place[i])) c++; return c; };
  // The cut with fewest crossings per label on its smaller side, over all arcs with at least a tenth of the labels on each side.
  function cheapest() { const back = []; place.forEach((p, i) => { back[p] = i; }); let top = { rate: 9 }; for (let a = 0; a < N; a++) { let c = 0; const has = i => ((i - a) % N + N) % N; for (let m = 1; m <= N * .9; m++) { const b = (a + m - 1) % N; if (has(place[b]) >= m) c++; if (place[b] !== b && has(back[b]) < m - 1) c--; const s = Math.min(m, N - m); if (s >= N / 10 && c / s < top.rate) top = { rate: c / s, arc: [a, m] }; } } return top; }
  function draw() {
    place = Race.places(y, slope()); const groups = new Map(), add = (c, i) => groups.set(c, (groups.get(c) || '') + thread(i)); let extra = '', said;
    if (PIECES) {
      const { piece, sizes } = Race.pieces(place), big = sizes.indexOf(Math.max(...sizes)), rank = sizes.map((s, i) => i).sort((a, b) => sizes[b] - sizes[a]), tint = k => k === big ? GOLD : sizes[k] < 3 ? SOFT : rank.indexOf(k) % 2 ? BLUE : INK;
      piece.forEach((k, i) => add(tint(k), i)); for (let a = 0; a < N;) { let b = a; while (b < N && piece[b] === piece[a]) b++; extra += rim(a, b, tint(piece[a]), 5); a = b; } said = `Largest piece: ${Math.round(100 * sizes[big] / N)}% of the labels`;
    } else {
      const c = crossing(), s = Math.min(arc[1], N - arc[1]); best = cheapest(); for (let i = 0; i < N; i++) add(inside(i) !== inside(place[i]) ? GOLD : SOFT, i);
      extra = rim(arc[0], arc[0] + arc[1], BLUE, 7) + [arc[0] - .5, arc[0] + arc[1] - .5].map(i => dot(spot(i, R + 8), 10, BLUE)).join('') + Direct.grip(spot(arc[0] + arc[1] - .5, R + 8), 17) + word(8, 20, `best cut ${best.rate.toFixed(2)}`, { at: 'start' }); said = `${c} of ${s} cross the cut: ${(c / s).toFixed(2)} each`;
    }
    show([...groups].map(([c, d]) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${c === GOLD ? 1.7 : 1.1}" opacity="${c === SOFT ? .5 : .8}"/>`).join('') + extra + rail(306, v, PIECES ? [[0, 'no bias'], [LIMIT / 2.4, 'threshold for large n'], [1, 'more']] : [[0, 'no bias'], [1, 'bias 12']]), said);
  }
  const turn = q => { const a = Math.atan2(q[0] - O[0], O[1] - q[1]); return ((a / 2 / Math.PI * N) % N + N) % N; };
  function follow(p) { const k = turn(p), far = i => { const g = Math.abs(((k - i) % N + N) % N); return Math.min(g, N - g); }, ends = [arc[0], arc[0] + arc[1]], first = far(ends[0]) < far(ends[1]), stay = first ? ends[1] : ends[0]; return q => { const i = Math.round(turn(q)); let m = first ? ((stay - i) % N + N) % N : ((i - stay) % N + N) % N; m = clamp(m, N / 10, N * .9); arc = [((first ? stay - m : stay) % N + N) % N, m]; draw(); }; }
  sweep(306, () => v, u => { v = u; draw(); }, { hold: p => !PIECES && [arc[0] - .5, arc[0] + arc[1] - .5].some(k => Math.hypot(spot(k, R + 8)[0] - p[0], spot(k, R + 8)[1] - p[1]) < 26), other: p => !PIECES && p[1] < 286 ? follow(p) : null, tap: p => PIECES ? btns[0].click() : follow(p)(p), enter: () => btns[0].click() });
  const deal = () => { y = Race.clocks(N, seed * 77); draw(); }; btns[0].addEventListener('click', () => { if (PIECES) { seed++; return deal(); } const from = [arc[0], arc[1]], to = best.arc.slice(); while (to[0] - from[0] > N / 2) to[0] -= N; while (from[0] - to[0] > N / 2) to[0] += N; Pic.glide(from, to, u => { arc = [Math.round(u[0]), Math.round(u[1])]; draw(); }, 700, () => { arc = [((arc[0] % N) + N) % N, arc[1]]; draw(); }); }); if (btns[1]) btns[1].addEventListener('click', () => { seed++; deal(); }); deal();
})();
