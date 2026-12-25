// Live picture for "Where can two particles hide?": a hidden pair inside a ring, walls that turn, and nine lights that stay on. Where two lights meet, at most one
// wall is in the way. Mathematics in nine-lights-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, btns, BLUE, GOLD, INK, SOFT, RULE, PAPER, n: round, line, dot, word, show, held, keys, glide, stop } = Pic, N = NineLights;
  const C = [180, 176], R = 110, OUT = [15, 27, 39], LEAST = 6, MOST = 11, degrees = x => x * 180 / Math.PI;
  const at = (a, r) => { const t = a * Math.PI / 180; return [C[0] + r * Math.sin(t), C[1] - r * Math.cos(t)]; }, angle = p => degrees(Math.atan2(p[0] - C[0], C[1] - p[1])), far = p => Math.hypot(p[0] - C[0], p[1] - C[1]), turn = x => N.lap(x + 180, 360) - 180;
  const arc = (a, c, r, col, w) => { const p = at(a, r), q = at(c, r); return `<path d="M${round(p[0])} ${round(p[1])}A${round(r)} ${round(r)} 0 ${c - a > 180 ? 1 : 0} 1 ${round(q[0])} ${round(q[1])}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`; };
  const gapWithFewest = b => b.reduce((g, _, h) => N.leastOf(b, h) < N.leastOf(b, g) ? h : g, 0);
  let b = N.start(8, -22.5), spin = N.bestSpin(b, 0, 0), hand = 1, fresh = true;   // hand 0 moves the walls by keys, hand j the particle j - 1
  // The walls, each on its own circle.
  const walls = () => { const many = b.length - 3, t = N.layersOf(many), step = Math.min(.17, .44 / (t - 1)); return N.wallsOf(b, spin).map((a, m) => ({ a, r: R * (.78 - (t - 1 - m % t) * step) })); };
  function said(counts) {
    const n = b.length, meet = 3 - Math.min(...counts); if (meet > 1) return meet > 2 ? 'Three lights meet: no step needed' : 'Two lights meet: one step is enough';
    const never = b.every((_, g) => N.leastOf(b, g) > 1); return !never ? 'Apart now, but not at every turn' : n < 10 ? 'Only just apart: move one particle' : 'Apart at every turn: two steps';
  }
  // While the ring gets more or fewer particles, `on` is what is on its way, without lights.
  function draw(on) {
    const n = b.length, ring = on ? on.b : b, W = on ? on.walls : walls(), counts = N.inWay(b, spin), lights = counts.reduce((s, c) => s + 3 - c, 0);
    let art = dot(C, R, 'none', { stroke: SOFT, strokeWidth: 2 });
    for (const w of W) { const [p, q] = N.endsOf(N.numberOf(ring, w.a + 1e-10)).map(x => N.angleOf(ring, x)), cap = degrees(7 / w.r); art += arc(p + cap, q - cap, w.r, BLUE, 8) + dot(at(w.a, w.r), 2.6, PAPER); }
    art += dot([C[0] - 8, C[1]], 5.5, GOLD) + dot([C[0] + 8, C[1]], 5.5, GOLD);
    if (!on) counts.forEach((c, g) => { const a = N.angleOf(b, g + .5), p = OUT.map(r => at(a, R + r)); if (c < 2) art += line(p[0], p[2 - c], GOLD, 17, { strokeLinecap: 'round', opacity: .28 }); p.forEach((q, i) => { art += i < 3 - c ? dot(q, 4.8, GOLD) : dot(q, 3.8, 'none', { stroke: SOFT, strokeWidth: 1.2, opacity: .55 }); }); });
    art += ring.map(a => dot(at(a, R), 7.5, INK, { stroke: PAPER, strokeWidth: 2 })).join('');
    if (!on) art += (fresh ? [0, 1] : [hand]).map(h => Direct.grip(h ? at(b[h - 1], R) : at(W[Math.min(2, W.length - 1)].a, W[Math.min(2, W.length - 1)].r), 15)).join('');
    show(art + word(14, 24, `k = ${n - 2}`, { at: 'start', big: true }) + word(348, 24, `${n} gaps, ${lights} lights`, { at: 'end' }), said(counts), ...[-1, 1].map(d => `Show k = ${sized(d) - 2}`));
  }
  const sized = d => { const n = b.length + d; return n < LEAST ? MOST : n > MOST ? LEAST : n; };
  // Another number of particles. The new ones and their walls part from the first ones, and on the way back they return to them.
  function resize(d) {
    const pad = (v, n) => ({ b: N.upTo(n).map(i => v.b[i] ?? v.b[0] + 360), walls: N.upTo(n - 3).map(i => v.walls[i] ?? { a: v.walls[0].a + 360, r: v.walls[0].r }) }), flat = v => [...v.b, ...v.walls.flatMap(w => [w.a, w.r])];
    const old = { b, walls: walls() }, n = sized(d), many = Math.max(n, b.length); fresh = false; hand = 1; b = N.start(n, b[0]); spin = N.bestSpin(b, gapWithFewest(b), spin);
    glide(flat(pad(old, many)), flat(pad({ b, walls: walls() }, many)), v => draw({ b: v.slice(0, many), walls: N.upTo(many - 3).map(i => ({ a: v[many + 2 * i], r: v[many + 2 * i + 1] })) }), 800, () => draw());
  }
  // The walls turn to the nearest place with as many lights as gap g can have. If they stand there already, they go one wall further.
  function best(g) { let to = N.bestSpin(b, g, spin); if (Math.abs(to - spin) < .5) to += N.apart(b.length); glide([spin], [to], v => { spin = v[0]; draw(); }, 600); }
  // The particle within a fingertip. On a wall it is the wall.
  const near = p => { const d = b.map(a => { const q = at(a, R); return Math.hypot(q[0] - p[0], q[1] - p[1]); }), i = d.indexOf(Math.min(...d)); return d[i] < 26 && far(p) > .84 * R ? i : -1; };
  const move = (from, h, a) => { stop(); fresh = false; hand = h + 1; b = N.withParticle(from, h, a); draw(); }, swing = a => { stop(); fresh = false; hand = 0; spin = a; draw(); };
  Direct.on(svg, {
    grab: p => near(p) >= 0 || held(p),
    tap: p => { fresh = false; best(Math.floor(N.numberOf(b, angle(p)))); },
    drag: p => {
      const h = near(p); if (h >= 0) { let from = null, off, zero; return q => { if (!from) { from = b; off = turn(from[h] - angle(p)); zero = N.angleOf(from, h - (from.length >> 1)); } move(from, h, zero + N.lap(angle(q) + off - zero, 360)); }; }
      // Along the ring the walls follow the hand. A drag toward the middle, or out of it, turns them too.
      let last = angle(p), sort = '', was = 0; const up = p[1] <= C[1] ? 1 : -1;
      return q => {
        if (!sort) { const u = [p[0] - C[0], p[1] - C[1]], v = [q[0] - p[0], q[1] - p[1]]; sort = far(p) < 34 || Math.abs(u[0] * v[0] + u[1] * v[1]) > Math.abs(u[0] * v[1] - u[1] * v[0]) ? 'slide' : 'turn'; was = spin; }
        if (sort === 'slide') return swing(was + .75 * (up * (q[0] - p[0]) - (q[1] - p[1])));
        const a = angle(q); if (far(q) > 12) swing(spin + turn(a - last)); last = a;
      };
    },
  });
  const nudge = d => hand ? move(b, hand - 1, b[hand - 1] + 3 * d) : swing(spin + 4 * d), choose = d => { stop(); fresh = false; hand = N.lap(hand + d, b.length + 1); draw(); };
  keys({ ArrowLeft: () => nudge(-1), ArrowRight: () => nudge(1), ArrowUp: () => choose(1), ArrowDown: () => choose(-1), Enter: () => { fresh = false; best(gapWithFewest(b)); } });
  btns[0].onclick = () => resize(-1); btns[1].onclick = () => resize(1); draw();
})();
