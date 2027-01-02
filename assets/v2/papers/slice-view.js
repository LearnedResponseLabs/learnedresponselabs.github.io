// What the pictures "minus-signs" and "only-plus" share: a slice of the amplituhedron with the lines where terms are infinite, a dot in it, and one bar for each term. SPDX-License-Identifier: Apache-2.0
const SliceView = (() => {
  'use strict';
  const { BLUE, GOLD, INK, SOFT, line, box, curve, area, clamp } = Pic, { range } = Terms, TAU = 2 * Math.PI;
  // A slice with its place in the drawing: the middle of the shape comes to O. Points of the slice are counted in units of the drawing, with y upwards.
  function open(c, O) {
    const [x, y] = [0, 1].map(i => c.shape.map(p => p[i])), mid = [x, y].map(v => (Math.min(...v) + Math.max(...v)) / 2), put = p => [O[0] + p[0] - mid[0], O[1] - p[1] + mid[1]], back = p => [p[0] - O[0] + mid[0], O[1] - p[1] + mid[1]], m = c.shape.length;
    const walls = c.walls.map(([t, s]) => { const v = s.split(' ').map(Number); return [t, range(v.length / 2).map(i => put([v[2 * i], v[2 * i + 1]]))]; });
    // How far the edge is from a point, in a direction; and ten places for a round trip through the shape, counterclockwise.
    const far = (o, u) => Math.min(...c.shape.map((p, j) => { const q = c.shape[(j + 1) % m], e = [q[0] - p[0], q[1] - p[1]], t = ((p[0] - o[0]) * e[1] - (p[1] - o[1]) * e[0]) / (u[0] * e[1] - u[1] * e[0]); return t > 0 ? t : Infinity; }));
    const trip = range(10).map(j => { const a = TAU * (j + .3) / 10, u = [Math.cos(a), Math.sin(a)], r = .56 * far(mid, u); return [mid[0] + r * u[0], mid[1] + r * u[1]]; });
    // The next place of a round trip, for a point that may be anywhere.
    const turn = (p, o) => { const a = Math.atan2(p[1] - o[1], p[0] - o[0]); return a < 0 ? a + TAU : a; }, next = (p, places = trip, o = mid) => places.map(q => [(turn(q, o) - turn(p, o) + TAU) % TAU, q]).filter(([d]) => d > .12 && d < TAU - 1e-6).sort((a, b) => a[0] - b[0])[0][1];
    const draw = pick => walls.map(([t, p]) => t.includes(pick) ? curve(p, INK, 2.4) : curve(p, SOFT, 1)).join('') + area(c.shape.map(put), 'none', { stroke: INK, strokeWidth: 2, strokeLinejoin: 'round' });
    return { ...c, mid, put, back, next, trip, ground: area(c.shape.map(put), BLUE, { fillOpacity: .09 }), draw };
  }
  // The bars. A bar that ends at a dotted line is as long as the sum of all terms, and one that is twice as long stands for a thousand times the sum or more.
  const L = 240, W = 112, ZERO = 108, H = 78, tall = s => H * clamp(.5 + Math.log10(s) / 6, .03, 1);
  function bars({ signs, values, sum }, order, pick) {
    const n = order.length, d = W / n, w = Math.min(22, .72 * d);
    return [-1, 1].map(v => line([L - 3, ZERO + v * H / 2], [L + W + 3, ZERO + v * H / 2], SOFT, 1.2, { strokeDasharray: '2 4' })).join('') + order.map((t, j) => { const x = L + (j + .5) * d - w / 2, h = tall(Math.abs(values[t] / sum)), v = signs[t], o = t === pick ? { stroke: INK, strokeWidth: 2 } : {}; return v ? box(x, v > 0 ? ZERO - h : ZERO, w, h, v > 0 ? BLUE : GOLD, o) : box(x, ZERO - H, w, 2 * H, 'none', { stroke: SOFT, strokeWidth: 1.2, strokeDasharray: '3 3' }); }).join('') + line([L - 3, ZERO], [L + W + 3, ZERO], INK, 1.2);
  }
  const bar = (x, n) => clamp(Math.floor((x - L) * n / W), 0, n - 1), middle = (j, n) => L + (j + .5) * W / n;
  return { open, bars, bar, middle, L, W, ZERO, H };
})();
