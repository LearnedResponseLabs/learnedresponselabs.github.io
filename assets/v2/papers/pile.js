// Live picture for "When Do Triangulations Attain the Minimum Flip Distance?": two ways to cut a hexagon into triangles are the underside and the top of a solid.
// Every flip on the way from one to the other adds one tetrahedron between them. Uses pile-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { btns, BLUE, INK, SOFT, RULE, PAPER, line, dot, area, word, clamp, mix, show, rail, glide, stop, turntable, rx, ry, mm, mul } = Pic, { HEX, ids } = Pile;
  const O = [98, 112], K = 60, F = [268, 96], FR = 58, RAIL = 216, tones = [BLUE, 'var(--dot4)', 'var(--dot1)', 'var(--dot3)'], THREE = [.7, .2, -.15, -.55, .7, -.6], FOUR = [.7, -.6, .45, -.65, .55, -.25];
  let h = THREE.slice(), v = .56, S, way, marks = [], view;
  // Heights give the solid, and the solid gives the pile. A height that would put four corners in one plane keeps the pile it had.
  function build() { const s = Pile.sides(h), w = s && Pile.path(s.low, s.high, h); if (w) { S = s; way = w; } else S = { ...S, P: HEX.map((p, i) => [p[0], h[i], -p[1]]) }; }
  const flat = (i, c, r) => [c[0] + r * HEX[i][0], c[1] - r * HEX[i][1]], hexagon = (T, c, r, w, tint = () => INK) => area(ids.map(i => flat(i, c, r)), PAPER, { stroke: SOFT, strokeWidth: w, strokeLinejoin: 'round' }) + T.map(d => line(flat(d[0], c, r), flat(d[1], c, r), tint(d), w, { strokeLinecap: 'round' })).join('');
  const made = new Map(), hue = d => made.has(d.join('')) ? tones[made.get(d.join(''))] : SOFT;
  function draw(R) {
    view = R; const m = way.length, t = v * m, done = Math.min(m - 1, Math.floor(t + 1e-9)), u = clamp(t - done, 0, 1), to = p => { const q = mul(R, p); return [O[0] + K * q[0], O[1] - K * q[1]]; }, deep = p => mul(R, p)[2]; let body = '', T = S.low;
    made.clear(); for (let j = 0; j < done; j++) { made.set(way[j].to.join(''), j); T = way[j].T; }
    // The whole solid as a faint shell, then the pieces from far to near. The newest one comes down from above.
    const edge = S.F.flatMap(({ f }) => [[f[0], f[1]], [f[1], f[2]], [f[0], f[2]]]).filter(([a, b]) => a < b || true); body += edge.map(([a, b]) => line(to(S.P[a]), to(S.P[b]), RULE, 1.6)).join('');
    const parts = way.slice(0, done + (u > .001 ? 1 : 0)).map((w, j) => { const up = j === done ? (1 - u) * .7 : 0, P = w.q.map(i => { const p = S.P[i]; return [p[0], p[1] + up, p[2]]; }); return { j, q: w.q, P, mid: [0, 1, 2].map(k => (P[0][k] + P[1][k] + P[2][k] + P[3][k]) / 4), fade: j === done ? clamp(u * 2.5, 0, 1) : 1 }; });
    // Two pieces that share a face are ordered by the plane of that face.
    const before = (a, b) => { const c = a.q.filter(i => b.q.includes(i)); if (c.length < 3) return null; const [x, y, z] = c.map(i => S.P[i]), n = Core.cross3(Core.minus(y, x), Core.minus(z, x)), o = S.P[b.q.find(i => !c.includes(i))], s = Core.dot3(n, Core.minus(o, x)) > 0 ? 1 : -1; return deep(n) * s > 0; }, left = parts.slice(), line2 = [];
    while (left.length) { const k = left.findIndex(b => left.every(a => a === b || before(a, b) !== true)); line2.push(...left.splice(Math.max(k, 0), 1)); }
    for (const a of line2) { const c = tones[a.j]; body += `<g opacity="${a.fade.toFixed(2)}">` + [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]].map(f => { const [x, y, z] = f.map(i => a.P[i]), n = Core.cross3(Core.minus(y, x), Core.minus(z, x)), l = Math.hypot(...n) || 1, s = Core.dot3(n, Core.minus(x, a.mid)) > 0 ? 1 / l : -1 / l, w = mul(R, n.map(q => q * s)); return w[2] <= 0 ? '' : area([x, y, z].map(to), `color-mix(in srgb, ${c} ${Math.round(100 * clamp(.44 + .5 * (w[0] * -.35 + w[1] * .55 + w[2] * .6), .3, 1))}%, ${PAPER})`, { stroke: PAPER, strokeWidth: 1.4, strokeLinejoin: 'round' }); }).join('') + '</g>'; }
    marks = ids.map(i => ({ i, at: to(S.P[i]), z: deep(S.P[i]) })).sort((a, b) => a.z - b.z); body += marks.map(p => dot(p.at, 6, INK, { stroke: PAPER, strokeWidth: 1.8 })).join('') + marks.map(p => { const c = [p.at[0] - O[0], p.at[1] - O[1]], l = Math.hypot(...c) || 1; return word(p.at[0] + 15 * c[0] / l, p.at[1] + 15 * c[1] / l + 5, p.i + 1, { halo: true }); }).join('');
    // The flat hexagon at this moment. The changing diagonal swings from its old place to its new one.
    const w = way[done], swing = u > .001; body += hexagon(T.filter(d => !(swing && d === w.from)), F, FR, 3, hue);
    if (swing) { const q = w.q.map(i => flat(i, F, FR)); body += area(q, tones[done], { opacity: (.24 * (1 - Math.abs(2 * u - 1)) + .06).toFixed(2) }) + line(mix(q[0], q[1], u), mix(q[2], q[3], u), u > .5 ? tones[done] : SOFT, 3, { strokeLinecap: 'round' }); }
    body += ids.map(i => dot(flat(i, F, FR), 5, INK) + word(flat(i, F, FR + 16)[0], flat(i, F, FR + 16)[1] + 5, i + 1)).join('');
    // From the start to the goal.
    const last = new Map(way.map((x, j) => [x.to.join(''), j])); body += rail(RAIL, v, []) + way.slice(1).map((_, j) => line([36 + 288 * (j + 1) / m, RAIL - 9], [36 + 288 * (j + 1) / m, RAIL + 9], INK, 2)).join('') + hexagon(S.low, [48, RAIL + 40], 21, 2, () => SOFT) + hexagon(S.high, [312, RAIL + 40], 21, 2, d => tones[last.get(d.join(''))]) + word(78, RAIL + 45, 'start', { at: 'start' }) + word(282, RAIL + 45, 'goal', { at: 'end' });
    show(body, m === 3 ? '3 flips: a stacked pile' : '4 flips: not a stacked pile', m === 3 ? 'Show one that needs four' : 'Show one that needs three');
  }
  const low = p => p[1] > RAIL - 22, put = x => { v = clamp(x, 0, 1); table.draw(); }, next = () => { const m = way.length, t = Math.floor(v * m + 1e-6); glide([v], [v > .999 ? 0 : (t + 1) / m], x => put(x[0]), v > .999 ? 700 : 600); };
  const table = (build(), turntable(mm(rx(.44), ry(.3)), draw, {
    grab: p => !!Direct.nearest(marks, p, 18), turn: (d, R) => mm(R, ry(d)), tap: p => p && low(p) ? glide([v], [clamp((p[0] - 36) / 288, 0, 1)], x => put(x[0]), 350) : next(),
    hold: p => {
      if (low(p)) { const off = Math.abs(p[0] - 36 - 288 * v) < 26 ? 36 + 288 * v - p[0] : 0; return q => { stop(); put((q[0] + off - 36) / 288); }; }
      if (p[0] > 190) { const from = v; return q => { stop(); put(from + (q[0] - p[0]) / 288); }; }
      const c = Direct.nearest(marks, p, 22); if (!c) return null; let last = p; return q => { const a = [K * view[0][1], -K * view[1][1]], l = a[0] * a[0] + a[1] * a[1]; if (l > 200) { h[c.i] = clamp(h[c.i] + ((q[0] - last[0]) * a[0] + (q[1] - last[1]) * a[1]) / l, -.75, .75); build(); table.draw(); } last = q; };
    }
  }));
  btns[0].addEventListener('click', () => { const to = way.length === 3 ? FOUR : THREE; glide(h.slice(), to, x => { h = x.slice(); build(); table.draw(); }, 700); });
})();
