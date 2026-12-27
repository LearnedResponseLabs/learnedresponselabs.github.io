// Live picture for "Complete Monotonicity of Weighted Santaló Functions": a cube, a path between two functions that belong to it, and the answer along the path.
// The paper's example cuts one corner at a quarter of each edge: x1 + x2 + x3 <= 5/2 on [-1, 1]^3. By symmetry it may be any corner. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, BLUE, GOLD, INK, SOFT, RULE, line, dot, area, word, clamp, show, keys, mul, mm, rx, ry, slow, glide, stop } = Pic, S = 60, C = [180, 118], Y = 288, RX = v => 50 + 260 * v;
  const V = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [1, 2, 4].map(b => i & b ? 1 : -1)), FACES = [0, 1, 2].flatMap(k => [-1, 1].map(s => ({ k, s })));
  let R = mm(rx(.52), ry(-.7)), gone = 7, depth = 0, spot = .5, seen = [.5, .5], pulled = false;   // gone: the corner that is cut or marked. depth: how far along each edge the cut starts, .25 when done
  const flat = v => { const w = mul(R, v); return [C[0] + S * w[0], C[1] - S * w[1]]; };
  // The corners around one face, and where the cut leaves its two new corners.
  function side({ k, s }) {
    const [a, b] = [(k + 1) % 3, (k + 2) % 3], ring = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => { const v = [0, 0, 0]; v[k] = s; v[a] = x; v[b] = y; return v; }), c = V[gone], i = ring.findIndex(v => v.every((x, j) => x === c[j]));
    const ps = depth && i >= 0 ? ring.flatMap((v, j) => j === i ? [ring[(i + 3) % 4], ring[(i + 1) % 4]].map(w => v.map((x, m) => x + (w[m] - x) * depth)) : [v]) : ring, n = [0, 0, 0]; n[k] = s; return { ps, n };
  }
  const cap = () => [0, 1, 2].map(k => V[gone].map((x, j) => j === k ? x * (1 - 2 * depth) : x)), yes = () => !depth || spot < .004 || spot > .996;
  function draw() {
    const parts = FACES.map(side); if (depth) parts.push({ ps: cap(), n: V[gone], cut: true }); const near = p => mul(R, p.n)[2] > 0, whole = !depth, tip = whole ? flat(V[gone]) : flat(cap().reduce((s, p) => s.map((x, i) => x + p[i] / 3), [0, 0, 0]));
    const solid = parts.filter(p => !near(p)).map(p => area(p.ps.map(flat), 'none', { stroke: SOFT, strokeWidth: 1, strokeDasharray: '4 4', opacity: .6 })).join('') + parts.filter(near).map(p => area(p.ps.map(flat), p.cut ? GOLD : BLUE, { fillOpacity: p.cut ? .75 : .2, stroke: INK, strokeWidth: 1.8, strokeLinejoin: 'round' })).join('');
    // The path. What the hand has passed stays marked: blue for yes, gold for no.
    if (!pulled) seen = [Math.min(seen[0], spot), Math.max(seen[1], spot)]; const [a, b] = seen.map(RX), ok = [BLUE, .9], not = [GOLD, .6], bit = (x, y, [c, o]) => y - x < 1 ? '' : line([x, Y], [y, Y], c, 8, { opacity: o });
    const path = line([RX(0), Y], [RX(1), Y], RULE, 8, { strokeLinecap: 'round' }) + bit(a, b, depth ? not : ok) + (depth && !pulled ? seen.map((s, i) => s === i ? dot([RX(i), Y], 6, BLUE) : '').join('') : '');
    show(solid + (whole ? dot(tip, 6, GOLD) : '') + Direct.grip(tip, 18) + path + dot([RX(spot), Y], 11, yes() ? BLUE : GOLD) + Direct.grip([RX(spot), Y], 18) + word(180, 238, 'Still a blend of fading exponentials?') + word(clamp(RX(spot), 50, 310), Y - 22, pulled ? '' : yes() ? 'yes' : 'no', { big: true }) + word(RX(0) - 20, Y + 32, 'from optimization', { at: 'start' }) + word(RX(1) + 20, Y + 32, 'from geometry', { at: 'end' }),
    pulled ? 'Pull the corner off, then let go' : `${whole ? 'Whole cube' : 'One corner cut off'}: ${yes() ? 'yes' : 'no'} ${spot < .004 || spot > .996 ? 'at this end' : 'here'}`);
  }
  const cutTo = (d, ms = 380) => glide([depth], [d], v => { depth = v[0]; pulled = depth > 0 && depth !== d; if (!pulled) seen = [spot, spot]; draw(); }, ms), corners = () => V.map((v, i) => ({ i, at: flat(v), z: mul(R, v)[2] })).filter(c => c.z > -.35), place = p => { stop(); spot = clamp((p[0] - 50) / 260, 0, 1); if (spot < .012) spot = 0; if (spot > .988) spot = 1; draw(); };
  // A corner that is touched is cut off, or put back. Only one is missing at a time, as in the paper's example.
  function touch(i) { if (i === gone) return cutTo(depth ? 0 : .25); if (!depth) { gone = i; return cutTo(.25); } glide([depth], [0], v => { depth = v[0]; pulled = true; draw(); }, 200, () => { gone = i; cutTo(.25, 300); }); }
  const low = p => p[1] > Y - 34, edge = p => Direct.nearest(corners(), p, 28);
  Direct.on(svg, {
    grab: p => Pic.held(p) || (!low(p) && !!edge(p)), end: () => { if (pulled) cutTo(depth > .12 ? .25 : 0, 260); },
    drag: p => {
      if (low(p)) return place; const c = edge(p);
      if (c && (!depth || c.i === gone)) { const start = depth && c.i === gone ? depth : 0, o = flat([0, 0, 0]), d = [o[0] - c.at[0], o[1] - c.at[1]], n = Math.hypot(...d) || 1; return q => { stop(); gone = c.i; pulled = true; depth = clamp(start + ((q[0] - p[0]) * d[0] + (q[1] - p[1]) * d[1]) / n / 90, .001, .5); draw(); }; }
      let was = p; return q => { stop(); R = mm(mm(rx(-(q[1] - was[1]) / 105), ry((q[0] - was[0]) / 105)), R); was = q; draw(); };
    },
    tap: p => { if (low(p)) return glide([spot], [clamp((p[0] - 50) / 260, 0, 1)], v => { spot = v[0] < .012 ? 0 : v[0] > .988 ? 1 : v[0]; draw(); }, 350); const c = Direct.nearest(corners(), p); if (c) touch(c.i); }
  });
  keys({ ArrowLeft: () => place([RX(spot - .05), 0]), ArrowRight: () => place([RX(spot + .05), 0]), Enter: () => touch(gone) });
  slow(d => { R = mm(ry(d), R); draw(); }, { when: () => !pulled }); draw();
})();
