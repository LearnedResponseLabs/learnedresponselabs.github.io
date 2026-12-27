// Live picture for "The critical variety of a positroid cell": two rings of rods that share a corner. Pull a rod until its ring no longer closes. Mathematics in
// two-rings-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, BLUE, GOLD, INK, RULE, PAPER, line, dot, word, clamp, show, held, keys, glide, stop } = Pic, C = TwoRings;
  const O = [172, 150], WIDE = 148, TALL = 132, CAP = 405, ROOM = [168, 184], SIDE = [-1, 1], COUNT = C.LABELS.map(l => l.length);
  let rings = C.START.map(l => l.slice()), hand = [1, 1];
  // Everything about a ring in the units of the drawing. Its size plays no role, so it is drawn as large as fits.
  // Two flat rings would lie on one line, so they are turned apart as they become flat.
  // A rod that is too long lies beside the others, and closer to them if both rings are flat.
  const flatness = l => clamp((Math.max(...l) - .43) / .07, 0, 1), lean = () => .3 * flatness(rings[0]) * flatness(rings[1]);
  function ring(r) {
    const w = lean(), turned = ([x, y]) => [x * Math.cos(w) + y * Math.sin(w), y * Math.cos(w) - x * Math.sin(w)], p = C.places(rings[r]), all = [...p.at, ...(p.rod || [])].map(turned), k = Math.min(CAP, WIDE / Math.max(...all.map(q => Math.abs(q[0]))), TALL / Math.max(...all.map(q => Math.abs(q[1])))), put = q => { const [x, y] = turned(q); return [O[0] + SIDE[r] * k * x, O[1] - k * y]; }, n = p.at.length;
    const at = p.at.map(put), apart = p.open ? Math.min(24 - 50 * w, 3 * k * p.gap) : 0, far = q => [q[0] + SIDE[r] * apart * Math.cos(w), q[1] + apart * Math.sin(w)], rods = at.map((q, i) => p.open && i === p.long ? p.rod.map(put).map(far) : [q, at[(i + 1) % n]]);
    return { ...p, k, at, rods, R: p.open ? 0 : k * p.D / 2, mid: rods.map(([a, b]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]) };
  }
  let now = [0, 1].map(ring);
  const LINES = ['Both rings close: angles exist', 'Left ring open: no angles', 'Right ring open: no angles', 'Both rings open: no angles'];
  function draw() {
    now = [0, 1].map(ring); const [hr, hi] = hand; let art = '';
    now.forEach((g, r) => { if (!g.open && 2 * g.R < ROOM[r]) art += dot([O[0] + SIDE[r] * g.R * Math.cos(lean()), O[1] + g.R * Math.sin(lean())], g.R, 'none', { stroke: RULE, strokeWidth: 1.6, opacity: clamp((ROOM[r] - 2 * g.R) / 6, 0, 1) }); });   // a circle that would be cut off fades away
    // Of a rod that is too long, the part that the others cannot match is gold.
    now.forEach((g, r) => g.rods.forEach(([p, q], i) => {
      const w = r === hr && i === hi ? 7.5 : 5, long = g.open && i === g.long, up = g.loose === i, end = up ? p : q, u = long ? g.gap / rings[r][i] : 0, cut = [end[0] + u * ((up ? q : p)[0] - end[0]), end[1] + u * ((up ? q : p)[1] - end[1])];
      art += line(p, q, BLUE, w, { strokeLinecap: 'round' }) + (long ? line(end, cut, GOLD, w + 1.5, { strokeLinecap: 'round' }) : '');
    }));
    // The angle of each rod stands outside its ring, or inside if the other ring is in the way. The sum stands in the middle.
    const told = [], others = (r, i) => now.flatMap((g, s) => g.rods.filter((_, j) => s !== r || j !== i)), clear = (q, r, i) => Math.min(...others(r, i).flatMap(([a, b]) => [-9, 0, 9].map(x => Direct.gap([q[0] + x, q[1]], a, b))));
    now.forEach((g, r) => {
      if (g.open) return; const m = g.at.reduce((s, q) => [s[0] + q[0] / g.at.length, s[1] + q[1] / g.at.length], [0, 0]), room = Math.min(...g.rods.map(([a, b]) => Direct.gap(m, a, b))), deg = g.a.map(x => Math.round(x * 180 / Math.PI)); deg[C.top(g.a)] += 180 - C.sum(deg);
      g.rods.forEach(([p, q], i) => {
        const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, c = g.mid[i], s = (q[1] - p[1]) * (c[0] - m[0]) - (q[0] - p[0]) * (c[1] - m[1]) < 0 ? -1 : 1, u = [s * (q[1] - p[1]) / d, -s * (q[0] - p[0]) / d], more = r === hr && i === hi ? 7 : 0;
        const spot = [.5, .3, .7].flatMap(v => [1, -1].map(k => [p[0] + v * (q[0] - p[0]) + k * (22 + more) * u[0], p[1] + v * (q[1] - p[1]) + k * (17 + more) * u[1]])).find(z => z[0] > 16 && z[0] < 344 && z[1] > 10 && z[1] < 290 && clear(z, r, i) > 9 && told.every(y => Math.abs(y[0] - z[0]) > 34 || Math.abs(y[1] - z[1]) > 16)); if (spot) told.push(spot); if (spot) art += word(spot[0], spot[1] + 5, `${deg[i]}°`);
      });
      if (room > 27) art += word(m[0], m[1] + 6, '180°', { big: true });
    });
    now.forEach((g, r) => g.at.forEach((q, i) => { if (r && !i) return; art += dot(q, 10.5, PAPER, { stroke: INK, strokeWidth: 2 }) + word(q[0], q[1] + 5, C.LABELS[r][i], { c: INK }); }));
    // The handle sits in the middle of the rod, or as near to it as the numbers of the corners allow. On a very short rod there is no room, and it sits beside the rod.
    const [a, b] = now[hr].rods[hi], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, on = (u, s = 0) => [a[0] + u * (b[0] - a[0]) - s * (b[1] - a[1]) / L, a[1] + u * (b[1] - a[1]) + s * (b[0] - a[0]) / L], free = q => Math.min(...now.flatMap(g => g.at).map(c => Math.hypot(c[0] - q[0], c[1] - q[1])));
    const along = [.5, .45, .55, .4, .6, .35, .65, .3, .7, .25, .75, .2, .8, .15, .85].map(u => on(u)), most = l => l.reduce((x, q) => free(q) > free(x) + .1 ? q : x), knob = along.find(q => free(q) > 19) || [most(along), most([on(.5, 17), on(.5, -17)])].find((q, i) => i || free(q) > 15);
    art += dot(knob, 6, PAPER, { stroke: BLUE, strokeWidth: 3 }) + Direct.grip(knob, 16);
    const o = now.map(g => g.open); show(art, LINES[o[0] + 2 * o[1]], o[0] || o[1] ? 'Close both rings' : 'Break a ring');
  }
  const corner = p => { let best = null, d = 16; now.forEach((g, r) => g.at.forEach((q, i) => { const e = Math.hypot(q[0] - p[0], q[1] - p[1]); if (i && e < d) { d = e; best = [r, i]; } })); return best; };
  function bring(r, i, to) {
    const off = l => { rings[r] = l; const q = ring(r).at[i]; return Math.hypot(q[0] - to[0], q[1] - to[1]); }, twist = (l, a, b) => { const v = l.map((x, j) => j === i - 1 ? x * Math.exp(a) : j === i ? x * Math.exp(b) : x), s = C.sum(v); return v.map(x => x / s); }, fits = l => Math.min(...l) >= C.LEAST && Math.max(...l) <= C.MOST;
    let l = rings[r], d = off(l); for (const h of [.16, .04, .01]) for (let more = true, n = 0; more && n < 12; n++) { more = false; for (const [a, b] of [[h, 0], [-h, 0], [0, h], [0, -h], [h, h], [-h, -h], [h, -h], [-h, h]]) { const v = twist(l, a, b), e = fits(v) ? off(v) : Infinity; if (e < d - 1e-6) { l = v; d = e; more = true; } } }
    rings[r] = l; hand = [r, i]; draw();
  }
  const near = p => { let best = null, d = Infinity; now.forEach((g, r) => g.rods.forEach(([a, b], i) => { const x = Direct.gap(p, a, b); if (x < d) { d = x; best = [r, i]; } })); return best; };
  const size = (r, i, x) => { rings[r] = C.stretch(rings[r], i, x); draw(); }, flat = v => [v.slice(0, COUNT[0]), v.slice(COUNT[0])];
  const to = goal => glide(rings.flat(), goal.flat(), v => { rings = flat(v); draw(); }, 700);
  const longer = ([r, i], by) => { const goal = rings.map(l => l.slice()), x = goal[r][i]; goal[r] = C.stretch(goal[r], i, by > 0 && x > C.MOST - .01 ? .2 : x + by); to(goal); };
  // Closes with the rods that were there, evened out just enough. Breaks the ring of the rod in hand.
  const even = l => { if (C.closes(l) && Math.max(...l) < .45) return l; const u = 1 / l.length, m = Math.max(...l), t = (m - .42) / (m - u); return l.map(x => x + t * (u - x)); };
  const press = () => { stop(); if (now.some(g => g.open)) to(rings.map(even)); else { const goal = rings.map(l => l.slice()); goal[hand[0]] = C.stretch(goal[hand[0]], hand[1], .58); to(goal); } };
  Direct.on(svg, {
    grab: p => held(p) || !!corner(p), tap: p => { stop(); hand = near(p); longer(hand, .05); },
    // Away from the shared corner is longer.
    drag: p => { const c = corner(p); if (c) { const z = now[c[0]].at[c[1]], d = [z[0] - p[0], z[1] - p[1]]; return q => { stop(); bring(...c, [q[0] + d[0], q[1] + d[1]]); }; } const h = held(p) ? hand : near(p), was = rings[h[0]], x = was[h[1]], m = now[h[0]].mid[h[1]], v = [SIDE[h[0]] * Math.max(40, Math.abs(m[0] - O[0])), m[1] - O[1]], n = Math.hypot(...v); return q => { stop(); hand = h; rings[h[0]] = was; size(h[0], h[1], x + ((q[0] - p[0]) * v[0] + (q[1] - p[1]) * v[1]) / n / 330); }; }
  });
  const all = C.LABELS.flatMap((l, r) => l.map((_, i) => [r, i])), step = d => { stop(); const i = all.findIndex(h => h[0] === hand[0] && h[1] === hand[1]); hand = all[(i + d + all.length) % all.length]; draw(); }, by = d => { stop(); size(...hand, rings[hand[0]][hand[1]] + d); };
  keys({ ArrowLeft: () => by(-.012), ArrowRight: () => by(.012), ArrowUp: () => step(1), ArrowDown: () => step(-1), Enter: press });
  Pic.btns[0].onclick = press; draw();
})();
