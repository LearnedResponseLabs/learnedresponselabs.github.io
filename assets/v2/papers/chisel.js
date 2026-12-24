// Live picture for "Nested Regular Subdivisions": the solid whose corners are the histories of cutting a hexagon.
// The mathematics is in chisel-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { btns, BLUE, GOLD, INK, SOFT, PAPER, line, dot, area, word, clamp, show, rail, glide, stop, turntable, rx, ry, mm, mul } = Pic, C = Chisel;
  const O = [180, 122], K = 52, RAIL = 366, tone = c => ['', BLUE, 'var(--dot4)', GOLD][c];
  let u = .8, S = C.solid(.48 * u), pick = null, view = null;
  const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]), key = i => C.around(S, i);
  // The marked corner is kept by its cuts, so that it stays the same corner while the chisel moves.
  const find = h => { if (!h) return -1; let best = -1, most = 0; S.at.forEach((_, i) => { const a = key(i), n = a.filter(s => h.some(t => same(s, t))).length; if (n > most) { most = n; best = i; } }); return best; };
  const to = p => { const k = K * (1 + .2 * u); return [O[0] + k * p[0], O[1] - k * p[1]]; };
  function hexagon(x, y, r, groups, name) {
    const at = i => [x + r * Math.cos(Math.PI * (i / 3 + 1 / 6)), y - r * Math.sin(Math.PI * (i / 3 + 1 / 6))];
    return area([0, 1, 2, 3, 4, 5].map(at), `color-mix(in srgb, ${BLUE} 9%, ${PAPER})`, { stroke: SOFT, strokeWidth: 1.6, strokeLinejoin: 'round' }) + groups.map(([ids, c, dash]) => ids.map(i => line(at(C.lines[i][0]), at(C.lines[i][1]), c, 3.4, { strokeLinecap: 'round', ...(dash ? { strokeDasharray: '5 6' } : {}) })).join('')).join('') + word(x, y + r + 21, name);
  }
  function draw(R) {
    view = R; const at = S.at.map(p => mul(R, p)), q = at.map(to), i = find(pick), front = S.faces.map(f => { const [a, b, c] = f.c.map(j => at[j]), n = C.cross(C.sub(b, a), C.sub(c, b)), m = f.c.reduce((s, j) => s.map((x, k) => x + at[j][k] / f.c.length), [0, 0, 0]), l = Math.hypot(...n) || 1, s = C.dot(n, m) < 0 ? -1 : 1; return { f, n: n.map(x => s * x / l) }; }).filter(z => z.n[2] > 1e-6);
    const solid = front.map(({ f, n }) => { const lit = clamp(.42 + .6 * (n[0] * -.35 + n[1] * .55 + n[2] * .72), .3, 1), mine = i >= 0 && f.c.includes(i); return area(f.c.map(j => q[j]), `color-mix(in srgb, ${tone(C.sets[f.k].length)} ${Math.round(100 * lit * (mine ? 1 : .78))}%, ${PAPER})`, { stroke: PAPER, strokeWidth: 1.3, strokeLinejoin: 'round' }); }).join('');
    const seen = i >= 0 && front.some(z => z.f.c.includes(i)), h = i >= 0 ? key(i) : null, one = u < .02;
    let below = word(180, 292, 'Tap a corner to read its history', { c: SOFT });
    if (h && one) below = hexagon(180, 262, 32, [[h.flat().filter((x, j, a) => a.indexOf(x) === j), INK]], 'finished, order forgotten');
    else if (h) { const [a] = h, last = h.at(-1), mid = h.filter(s => s.length === 2), b = mid[0].filter(x => !a.includes(x)), c = mid[1] ? mid[1].filter(x => !a.includes(x)) : [], rest = last.filter(x => !a.includes(x) && !b.includes(x)); below = [66, 180, 294].map((x, j) => hexagon(x, 262, 32, [[a, tone(1)], j > 0 ? [b, tone(2)] : [[], INK], j === 1 && c.length ? [c, tone(2), true] : [[], INK], j > 1 ? [rest, tone(3)] : [[], INK]], ['one cut', c.length ? 'either half' : 'cut again', 'all triangles'][j])).join('') + [123, 237].map(x => word(x, 268, '→', { c: SOFT, big: true })).join(''); }
    show(solid + (seen ? dot(q[i], 8, 'none', { stroke: INK, strokeWidth: 2.6 }) + dot(q[i], 3, INK) : '') + below + rail(RAIL - 34, u, [[0, 'not chiseled'], [1, 'chiseled']]), one ? '14 corners, one per finished cutting' : `${S.at.length} corners, one per history of cuts`, one ? 'Chisel it' : 'Fill it back in');
  }
  const put = v => { u = clamp(v, 0, 1); if (u < .012) u = 0; S = C.solid(.48 * u); draw(view); };
  const low = p => p[1] > RAIL - 58, table = turntable(mm(rx(-.42), ry(.5)), draw, {
    tap: p => { if (p && low(p)) return glide([u], [clamp((p[0] - 36) / 288, 0, 1)], v => put(v[0]), 350); const on = S.at.map((x, i) => ({ i, p: mul(view, x) })), vis = new Set(S.faces.filter(f => { const [a, b, c] = f.c.map(j => mul(view, S.at[j])), n = C.cross(C.sub(b, a), C.sub(c, b)), m = f.c.map(j => mul(view, S.at[j])).reduce((s, x) => s.map((v, k) => v + x[k]), [0, 0, 0]); return n[2] * (C.dot(n, m) < 0 ? -1 : 1) > 0; }).flatMap(f => f.c)), list = on.filter(o => vis.has(o.i)); const now = find(pick); const next = p ? Direct.nearest(list.map(o => ({ ...o, at: to(o.p) })), p) : list[(list.findIndex(o => o.i === now) + 1) % list.length]; pick = next ? key(next.i) : null; },
    hold: p => low(p) && (() => { const near = Math.abs(p[0] - 36 - 288 * u) < 26 ? 36 + 288 * u - p[0] : 0; return q => { stop(); put((q[0] + near - 36) / 288); }; })()
  });
  btns[0].addEventListener('click', () => glide([u], [u < .02 ? 1 : 0], v => put(v[0]), 900));
  pick = key(S.at.findIndex((_, i) => key(i).length === 3 && mul(view, S.at[i])[2] > 1.2)); table.draw();
})();
