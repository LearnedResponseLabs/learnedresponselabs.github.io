// Live picture for "Boundary compatibility of the critical Gr-OG shift", for the largest cells: points on a ring run together. Both images of the points keep only
// the side lengths of their polygon, as shares of its girth, so what one image loses the other loses too. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { btns, GOLD, INK, SOFT, RULE, PAPER, line, dot, box, curve, area, word, clamp, show, rail, sweep } = Pic;
  const O = [98, 98], R = 74, M = [270, 98], Q = 68, HALF = 52, RAIL = 314, X = 24, W = 312, tone = i => `var(--dot${i + 1})`, D = Math.PI / 180;
  // The gold points are 2, 3, 4, or 2 to 5, or all of them. Each has a place from 0 to 1 along the group, and the group shrinks to a point as s goes to 1.
  let size = 3, s = .5, u = [0, .36, .62, .84, 1], mid = 150 * D, lone = { 0: 12 * D, 4: 285 * D };
  const first = () => size === 5 ? 0 : 1, inside = i => i >= first() && i < first() + size, wide = () => [0, 0, 0, 150, 216, 288][size] * D * Math.max(1 - s, 1e-7);
  const spots = () => { const a = first(), lo = u[a], hi = u[a + size - 1]; return [0, 1, 2, 3, 4].map(i => inside(i) ? (u[i] - lo) / (hi - lo) : null); };
  const turnOf = () => { const p = spots(), c = size === 3 ? mid : size === 4 ? 180 * D : 192 * D; return [0, 1, 2, 3, 4].map(i => inside(i) ? c + (p[i] - .5) * wide() : size === 4 ? 12 * D : lone[i]); };
  const sides = a => { const l = [0, 1, 2, 3, 4].map(i => Math.abs(2 * Math.sin((a[(i + 1) % 5] - a[i]) / 2))), t = l.reduce((x, y) => x + y, 0); return l.map(x => x / t); };
  const on = a => [O[0] + R * Math.sin(a), O[1] - R * Math.cos(a)];
  // The magnifying glass always shows the group at the same size. The ring in it flattens to a straight line.
  const glass = v => { const f = wide(), r = 2 * HALF / f, a = (v - .5) * f; return f < 1e-4 ? [M[0] - HALF + 2 * HALF * v, M[1]] : [M[0] + r * Math.sin(a), M[1] - Math.min(r * (1 - Math.cos(f / 2)), 90) * .5 + r * (1 - Math.cos(a))]; };
  const up = v => { const a = (v - .5) * wide(); return [Math.sin(a), -Math.cos(a)]; };
  function draw() {
    const a = turnOf(), P = a.map(on), l = sides(a), p = spots(), end = s > .999, c = [0, 1].map(k => P.filter((_, i) => inside(i)).reduce((t, q) => t + q[k], 0) / size), reach = Math.max(9, ...P.filter((_, i) => inside(i)).map(q => Math.hypot(q[0] - c[0], q[1] - c[1]))) + 9;
    const far = Math.hypot(M[0] - c[0], M[1] - c[1]), g = Math.asin(clamp((Q - reach) / far, -1, 1)), h = Math.atan2(M[1] - c[1], M[0] - c[0]), loupe = reach > 40 ? '' : [1, -1].map(q => { const t = h + q * (Math.PI / 2 + g), v = [Math.cos(t), Math.sin(t)]; return line([c[0] + reach * v[0], c[1] + reach * v[1]], [M[0] + Q * v[0], M[1] + Q * v[1]], RULE, 1.5); }).join('') + dot(c, reach, 'none', { stroke: SOFT, strokeWidth: 1.5 });
    const ring = dot(O, R, 'none', { stroke: RULE, strokeWidth: 2 }) + P.map((q, i) => line(q, P[(i + 1) % 5], tone(i), 5, { strokeLinecap: 'round' })).join('') + P.map((q, i) => dot(q, inside(i) ? 7 : 6, inside(i) ? GOLD : INK, { stroke: PAPER, strokeWidth: 2 })).join('');
    const bend = Array.from({ length: 41 }, (_, i) => glass(-.35 + 1.7 * i / 40)).filter(q => Math.hypot(q[0] - M[0], q[1] - M[1]) < Q - 1), G = p.map(v => v === null ? null : glass(v));
    const lens = dot(M, Q, `color-mix(in srgb, ${GOLD} 7%, ${PAPER})`, { stroke: SOFT, strokeWidth: 2 }) + (bend.length > 1 ? curve(bend, RULE, 2) : '') + G.map((q, i) => q && G[i + 1] ? line(q, G[i + 1], tone(i), 5, { strokeLinecap: 'round' }) : '').join('') + G.map((q, i) => q ? dot(q, 8, GOLD, { stroke: PAPER, strokeWidth: 2 }) + (([x, y]) => word(q[0] + 19 * x, q[1] + 19 * y + 5, i + 1))(up(p[i])) : '').join('') + Direct.grip(G[2], 15);
    // The two images. The second has the same five lengths in the same order round the ring, but starts at another name.
    const strip = (y, from) => { let x = X; const at = []; for (let k = 0; k < 5; k++) { const i = (from + k) % 5; at[i] = [x, x + W * l[i]]; x += W * l[i]; } return { at, body: at.map(([p, q], i) => box(p, y, q - p, 18, tone(i))).join('') }; };
    const one = strip(208, 0), two = strip(250, 1), links = one.at.map(([p, q], i) => { const [b, d] = two.at[i]; return q - p < .4 ? '' : area([[p, 226], [q, 226], [d, 250], [b, 250]], tone(i), { opacity: .22 }); }).join('');
    show(loupe + ring + lens + links + one.body + two.body + word(X, 201, 'first image', { at: 'start' }) + word(X, 286, 'second image', { at: 'start' }) + (size === 5 ? line([X + W / 2, 202], [X + W / 2, 230], INK, 2) : '') + rail(RAIL, s, [[0, 'spread out'], [1, 'run together']]),
      !end ? 'Both images show the same five sides' : size === 5 ? 'In the limit, the longest side is half' : 'Neither image shows their spacing');
    btns.forEach((b, i) => b.setAttribute('aria-pressed', String(i + 3 === size)));
  }
  const put = v => { s = v > .985 ? 1 : v; draw(); };
  // Moves gold point i in the glass, or any point on the ring, always between its neighbors.
  function shift(i, v) { const a = first(), lo = u[a], hi = u[a + size - 1], x = lo + v * (hi - lo); if (i === a || i === a + size - 1) return; u[i] = clamp(x, u[i - 1] + .06, u[i + 1] - .06); draw(); }
  const other = p => {
    const G = spots().map(v => v === null ? null : glass(v)), a = turnOf(), P = a.map(on), near = (L, r) => { let b = -1, d = r; L.forEach((q, i) => { if (q && Math.hypot(q[0] - p[0], q[1] - p[1]) < d) { d = Math.hypot(q[0] - p[0], q[1] - p[1]); b = i; } }); return b; };
    if (Math.hypot(p[0] - M[0], p[1] - M[1]) < Q + 6) { const a = first(); let i = near(G, 200); if (i === a) i++; if (i === a + size - 1) i--; return q => shift(i, (q[0] - M[0] + HALF) / (2 * HALF)); }
    if (Math.hypot(p[0] - O[0], p[1] - O[1]) < R + 22) { const i = near(P, 40); if (i < 0) return null; const turn = q => { const t = Math.atan2(q[0] - O[0], O[1] - q[1]); return (t + 2 * Math.PI) % (2 * Math.PI); };
      if (!inside(i) && size === 3) return q => { const t = turn(q), h = 75 * D; lone[i] = i ? clamp(t < 60 * D ? 350 * D : t, mid + h + 12 * D, 345 * D) : clamp(t > 200 * D ? t - 2 * Math.PI : t, -8 * D, mid - h - 12 * D); draw(); };
      if (inside(i) && wide() > .5) return q => { const c = a[first()], e = a[first() + size - 1]; shift(i, (turn(q) - c) / (e - c)); }; }
    return null;
  };
  sweep(RAIL, () => s, put, { other, tap: p => { const f = other(p); if (!f) return false; f(p); }, enter: () => { size = size === 5 ? 3 : size + 1; draw(); } });
  btns.forEach((b, i) => b.addEventListener('click', () => { size = i + 3; draw(); })); draw();
})();
