// Live picture for "How much does one disk carry?": six particles and k = 1, where the amplitude is a sum of four parts, one for each disk with six balanced marks. The blue disk has its marks in order. The three gold
// disks form one road with two bends, and the reader takes one of them along it. All marks and parts are worked out on the page at the place of the dot. Uses trade-core.js and trade-data.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, out, btns, BLUE, GOLD, INK, SOFT, RULE, PAPER, line, dot, box, area, curve, word, clamp, show, keys, glider } = Pic, slide = glider();
  // Four columns, each with a disk, its share, and its part as a step from one level to the next. Below them the line of the blue disk and the road of the gold ones.
  const COL = [43, 128, 213, 298], DISK = 45, R = 26, SHARE = 102, TOP = 113, BOT = 238, ZERO = 228, WHOLE = 83, HALF = 19, LANE = 262, ROAD = [288, 313, 338], X = t => 18 + 324 * t, level = v => ZERO - WHOLE * v;
  const built = [], road = i => built[i] ||= Trade.course(Trade.path(TRADE[i])), soft = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, BEND = .24, high = z => ROAD[0] + 25 * (soft((z - 1 + BEND) / (2 * BEND)) + soft((z - 2 + BEND) / (2 * BEND)));
  // The road as a list of points, with the way along it in units of the drawing.
  const lists = [], way = i => lists[i] ||= (k => { const p = Array.from({ length: 901 }, (_, i) => [X(k.time(i / 300)), high(i / 300)]), at = [0]; p.forEach((q, i) => { if (i) at.push(at[i - 1] + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1])); }); return { p, at }; })(road(i));
  let now = 0, z = .55, note = false;
  const START = .55, tell = s => { if (out.textContent !== s) out.textContent = s; }, signed = n => (n < 0 ? '−' : n > 0 ? '+' : '') + Math.abs(n).toLocaleString('en-US') + '%';
  // Whole percentages that add up to 100: each is its true value rounded up or down.
  function hundred(blue, parts) { const b = Math.round(100 * blue), v = parts.map(p => 100 * p), n = v.map(Math.floor); let left = 100 - b - n.reduce((a, x) => a + x, 0); v.map((x, i) => [x - n[i], i]).sort((p, q) => q[0] - p[0]).forEach(([, i]) => { if (left > 0) { n[i]++; left--; } }); return [b, ...n]; }
  // The numbers around a disk sit beside their marks, but far enough from each other to be read: one above the other they need more room than side by side.
  function beside(m) { const o = [0, 1, 2, 3, 4, 5].sort((i, j) => m[i] - m[j] || i - j), a = o.map(i => m[i]), room = (x, y) => Math.min(12 / Math.abs(Math.cos((x + y) / 2)), 12.5 / Math.abs(Math.sin((x + y) / 2))) / (R + 9.5); for (let n = 0; n < 60; n++) for (let i = 0; i < 6; i++) { const j = (i + 1) % 6, gap = a[j] - a[i] + (j ? 0 : 2 * Math.PI), D = room(a[i], a[i] + gap); if (gap < D) { a[i] -= (D - gap) / 2; a[j] += (D - gap) / 2; } } const r = []; o.forEach((i, k) => { r[i] = a[k]; }); return r; }
  const spot = (x, a, r) => [x + r * Math.sin(a), DISK - r * Math.cos(a)];
  const disk = (x, m, c, held) => dot([x, DISK], R, 'none', { stroke: SOFT, strokeWidth: 1.2 }) + area(m.map(a => spot(x, a, R)), c === BLUE ? BLUE : 'none', { fillOpacity: .16, stroke: c, strokeWidth: held ? 2.4 : 1.6, strokeLinejoin: 'round' }) + m.map(a => dot(spot(x, a, R), 3, c)).join('') + beside(m).map((a, i) => { const p = spot(x, a, R + 9.5); return word(p[0], p[1] + 4.5, i + 1); }).join('');
  // A step of the chart. What does not fit ends in an arrow.
  function bar(l, r, from, to, o) {
    const hi = Math.max(from, to), lo = Math.min(from, to), a = Math.max(TOP, level(hi)), b = Math.min(BOT, level(lo)), mid = (l + r) / 2, paint = o.stroke ? { stroke: o.stroke, strokeWidth: 1.5, strokeDasharray: '4 3' } : { fillOpacity: o.pale ? .45 : 1 }, tip = (y, d) => area([[mid - 9, y], [mid + 9, y], [mid, y + 8 * d]], o.stroke || o.c, o.pale ? { fillOpacity: .45 } : {}), up = level(hi) < TOP, down = level(lo) > BOT;
    const y0 = up ? TOP + 8 : a, y1 = down ? BOT - 8 : b; return (y1 > y0 ? box(l, y0, r - l, Math.max(1, y1 - y0), o.c || 'none', paint) : '') + (up ? tip(TOP + 8, -1) : '') + (down ? tip(BOT - 8, 1) : '');
  }
  function draw() {
    const k = road(now), s = k.state(z), x = X(s.t), alone = s.pair !== null, pairAt = s.held === 0 ? 1 : 0, parts = alone ? (pairAt ? [s.gold[0].part, s.pair] : [s.pair, s.gold[2].part]) : s.gold.map(g => g.part), n = hundred(s.blue, parts), all = 100 - n[0];
    // The disks and their shares.
    let top = box(COL[s.held + 1] - 41.5, 2, 83, 107, 'none', { rx: 7, stroke: INK, strokeWidth: 1.5 }) + disk(COL[0], k.order(s.s), BLUE) + word(COL[0], SHARE, n[0].toLocaleString('en-US') + '%', { c: INK });
    const at = s.gold.map((g, j) => g && (j === s.held ? s.z : k.find(j, s.t)));
    s.gold.forEach((g, j) => { const c = COL[j + 1]; top += g ? disk(c, k.look(s.s, g.y, at[j]), GOLD, j === s.held) : dot([c, DISK], R, 'none', { stroke: SOFT, strokeWidth: 1.2, strokeDasharray: '3 4' }) + word(c, DISK + 4.5, 'complex', { halo: true }); if (g) top += word(c, SHARE, signed(n[alone ? (pairAt ? 1 : 2) : j + 1]), { c: INK }); });
    if (alone) top += word((COL[pairAt + 1] + COL[pairAt + 2]) / 2, SHARE, 'together ' + signed(n[pairAt ? 2 : 1]), { c: INK });
    // The parts, one after the other. They end at the whole.
    let sum = s.blue, chart = line([21, level(0)], [319, level(0)], SOFT, 1) + word(322, level(0) + 4.5, '0', { at: 'start' }) + line([21, level(1)], [319, level(1)], INK, 1) + word(359, level(1) + 4.5, '100%', { at: 'end' }) + bar(COL[0] - HALF, COL[0] + HALF, 0, sum, { c: BLUE });
    const join = (a, b, v) => level(v) > TOP && level(v) < BOT ? line([a, level(v)], [b, level(v)], SOFT, 1) : '';
    for (let j = 0; j < 3; j++) { const two = alone && j === pairAt, l = COL[j + 1] - HALF, r = COL[j + (two ? 2 : 1)] + HALF, g = two ? s.pair : s.gold[j].part; chart += join(COL[j] + HALF, l, sum) + bar(l, r, sum, sum + g, two ? { stroke: GOLD } : { c: GOLD, pale: j !== s.held }); sum += g; if (two) j++; }
    chart += line([21, level(8 / 9)], [COL[0] + HALF + 7, level(8 / 9)], INK, 1.5, { strokeDasharray: '4 3' }) + word(COL[0] + HALF + 5, level(8 / 9) + 14, '8/9', { at: 'start' });
    // The road.
    const band = { strokeLinecap: 'round' }, w = way(now).p, here = [x, high(s.z)];
    const lanes = line([X(0), LANE], [X(1), LANE], RULE, 11, band) + line([X(0), LANE], [X(1), LANE], BLUE, 2) + curve(w.filter((_, i) => i % 5 === 0), RULE, 11) + curve(w.filter((_, i) => i % 5 === 0), GOLD, 2) + line([x, LANE - 9], [x, ROAD[2] + 9], SOFT, 1, { strokeDasharray: '2 3' })
      + dot([x, LANE], 6, BLUE, { stroke: PAPER, strokeWidth: 1.5 }) + at.map((q, j) => q !== null && j !== s.held ? dot([x, high(q)], 5, GOLD, { stroke: PAPER, strokeWidth: 1.5 }) : '').join('') + dot(here, 9, GOLD, { stroke: PAPER, strokeWidth: 2 }) + Direct.grip(here, 17) + word(180, 365, 'left and right: the momenta of the six particles');
    show(top + chart + lanes, undefined, s.held === 2 ? 'Back to the start' : 'Next bend', now ? 'The first road' : 'Larger parts');
    const [done, never, gold] = s.held === 2 ? ['Round both bends' + '. ', 'Blue stays apart', 'All gold: '] : ['', 'The blue disk never meets another', 'The gold disks together: ']; tell(done + (note ? never : gold + signed(all)));
  }
  const set = q => { note = false; z = clamp(q, 0, 3); draw(); };
  // Goes along the road, gently at both ends, and in between so that the eye can follow the marks. The bends pass in the middle of the way.
  const go = to => { const k = road(now), a = k.seenAt(z), b = k.seenAt(to); if (Math.abs(to - z) < 1e-6) return; slide.glide([0], [1], u => { const v = 1 - Math.cbrt(1 - u[0]); set(u[0] === 1 ? to : k.placeAt(a + (b - a) * v * v * (3 - 2 * v))); }, 350 + 1900 * Math.abs(b - a)); };
  const next = () => go(z < 1 ? 1.5 : z < 2 ? 2.45 : START), other = () => { slide.stop(); now = 1 - now; set(START); };
  // To the disk of another track, at the same data if it is there, and else to the closest place on that track.
  const visit = j => { const k = road(now), t = clamp(k.time(z), j ? k.L : 0, j < 2 ? k.R : 1); go(clamp(k.find(j, t) ?? j + .5, j ? j + .08 : 0, j < 2 ? j + .92 : 3)); }, apart = () => { slide.stop(); note = true; draw(); };
  // The place on the road that is closest to a point. near: only along the road from where the dot is, a little at a time, so that it cannot leave the road.
  function closest(p, near) {
    const { p: w, at } = way(now), far = i => Math.hypot(w[i][0] - p[0], w[i][1] - p[1]); let i = near ? Math.round(300 * z) : 0;
    if (!near) w.forEach((_, j) => { if (far(j) < far(i)) i = j; });
    else for (let n = 0; n < 99; n++) { let b = i; for (let j = i; j >= 0 && at[i] - at[j] < 45; j--) if (far(j) < far(b)) b = j; for (let j = i; j < w.length && at[j] - at[i] < 45; j++) if (far(j) < far(b)) b = j; if (b === i) break; i = b; }
    // Between two points of the list, so that the dot does not move in steps.
    return [i - 1, i].filter(j => j >= 0 && j < w.length - 1).map(j => { const [a, b] = [w[j], w[j + 1]], d = [b[0] - a[0], b[1] - a[1]], u = clamp(((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1] || 1), 0, 1); return [Math.hypot(a[0] + u * d[0] - p[0], a[1] + u * d[1] - p[1]), (j + u) / 300]; }).sort((a, b) => a[0] - b[0])[0][1];
  }
  const place = () => [X(road(now).time(z)), high(z)], onDot = p => { const d = place(); return Math.hypot(d[0] - p[0], d[1] - p[1]) < 24; };
  Direct.on(svg, {
    grab: onDot,
    tap: p => { if (p[1] < 249) { const j = clamp(Math.round((p[0] - COL[0]) / 85), 0, 3); if (j) visit(j - 1); else apart(); } else if (p[1] < LANE + 12) apart(); else go(closest(p)); },
    // A drag moves the dot as if the finger were on it, wherever it starts.
    drag: p => { const d = place(); return q => { slide.stop(); set(closest([d[0] + q[0] - p[0], d[1] + q[1] - p[1]], true)); }; }
  });
  const step = d => () => { slide.stop(); set(z + d); }, track = d => () => { const j = road(now).track(z) + d; if (j >= 0 && j < 3) visit(j); };
  keys({ ArrowRight: step(.04), ArrowLeft: step(-.04), ArrowDown: track(1), ArrowUp: track(-1), Enter: next });
  // The line below the picture has a row of its own, and each button is as wide as its longest label. So the buttons stay where they are, whatever they say.
  out.style.flex = '1 0 100%'; [10.2, 8.8].forEach((w, i) => { btns[i].style.minWidth = w + 'em'; btns[i].style.justifyContent = 'center'; });
  btns[0].addEventListener('click', next); btns[1].addEventListener('click', other); draw();
})();
