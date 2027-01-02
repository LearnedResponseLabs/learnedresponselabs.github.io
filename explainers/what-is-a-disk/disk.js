// The mathematics behind the guide "What is a disk?". No drawing here, so that it can be tested alone. SPDX-License-Identifier: Apache-2.0
// A disk is a set of marks on a rim whose forces cancel: sum over j of s_ij / (x_i - x_j) = 0 for every mark i that is free to move.
const Model = (() => {
  'use strict';
  const PI = Math.PI, rad = d => d * PI / 180, cot = t => 1 / Math.tan(t);
  // Complex numbers are pairs.
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], div = (a, b) => { const d = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }, on = t => [Math.cos(t), Math.sin(t)];

  // Four particles in a plane, each with energy 1. 1 flies to the right, 3 to the left, 2 at the angle f and 4 opposite to 2. The signs are dropped.
  // a belongs to the corner that 1 and 2 share, b to the one that 2 and 3 share. a + b = 4 is the strength of the pull between 2 and 4.
  const four = f => { const a = 4 * Math.sin(f / 2) ** 2, b = 4 * Math.cos(f / 2) ** 2; return { a, b, A: 1 / a, B: 1 / b, sum: 1 / a + 1 / b, often: (1 / a + 1 / b) ** 2 }; };
  // The force along the rim on mark 2 at the angle t, with the other marks where their particles fly. Positive: away from mark 1.
  const force = (f, t) => { const { a, b } = four(f); return a / 2 * cot(t / 2) - b / 2 * cot((PI - t) / 2) + (a + b) / 2 * Math.tan((t - f) / 2); };
  // The number of the disk, with mark 1 at 0, mark 3 at 1 and mark 4 far away: 1 / (gap * gap)^2, over how fast the force changes.
  const single = f => { const { a, b } = four(f), x = a / (a + b); return 1 / (x * (1 - x)) ** 2 / (a / x ** 2 + b / (1 - x) ** 2); };

  // A rim with three pinned marks, at the angles A, B and D. They stand for the places 0, 1 and infinity on a line.
  // place(x) is the point of the plane for x, which may be complex: real x land on the unit circle. back(z) undoes it.
  const rim = (A, B, D) => {
    const p = on(A), q = on(B), r = on(D), u = sub(q, p), v = sub(q, r);
    return { place: x => { const X = Array.isArray(x) ? x : [x, 0]; return div(sub(mul(mul(X, r), u), mul(p, v)), sub(mul(X, u), v)); }, back: z => div(mul(sub(z, p), v), mul(sub(z, r), u)) };
  };

  // Five particles. Marks 1, 4 and 5 are pinned at 0, 1 and infinity; 2 and 3 are free. The strengths are our own choice, with the slider c between 2 and 3.
  const strengths = c => ({ 12: 1, 13: 3, 23: c, 24: 3, 34: 1, 14: -(8 + c), 15: 4 + c, 25: -(4 + c), 35: -(4 + c), 45: 4 + c });
  // The disks: mark 3 is the mirror image of mark 2, so x stands for x2 and 1 - x for x3. They become one at the fold.
  const FOLD = 2 * Math.sqrt(3) - 4, pair = c => { const r = Math.sqrt((c - FOLD) * (c - FOLD + 4 * Math.sqrt(3))); return [(6 + c - r) / (2 * (8 + c)), (6 + c + r) / (2 * (8 + c))]; };
  // The same for c = FOLD + size * e^(i turn). The turn is followed without a jump, so after one round the two have changed places.
  const around = (size, turn) => {
    const w = [size * Math.cos(turn), size * Math.sin(turn)], c = [FOLD + w[0], w[1]], far = [w[0] + 4 * Math.sqrt(3), w[1]], h = Math.atan2(far[1], far[0]) / 2, g = Math.sqrt(Math.hypot(...far) * size);
    const r = [g * Math.cos(turn / 2 + h), g * Math.sin(turn / 2 + h)], top = [6 + c[0], c[1]], low = [2 * (8 + c[0]), 2 * c[1]];
    return { c, x: [div(sub(top, r), low), div([top[0] + r[0], top[1] + r[1]], low)] };
  };
  // The number of a disk of five: 1 / (gap * gap * gap)^2, over the determinant of the table that says how the forces change. c and x may be complex.
  const five = (c, x) => {
    const K = Array.isArray(c) ? c : [c, 0], X = Array.isArray(x) ? x : [x, 0], sq = z => mul(z, z), one = [1, 0], y = sub(one, X), m = sub(y, X), p = div(one, sq(X)), q = div([3, 0], sq(y)), P = [p[0] + q[0], p[1] + q[1]], Q = div(K, sq(m)), D = mul(P, [P[0] + 2 * Q[0], P[1] + 2 * Q[1]]);
    return div(one, mul(mul(sq(sq(X)), sq(m)), D));
  };
  // The five drawings: which neighbors share a corner, and the number of each.
  const DRAWINGS = [[23, 45], [51, 23], [12, 34], [34, 51], [45, 12]], drawn = c => { const s = { 12: 1, 23: c, 34: 1, 45: 4 + c, 51: 4 + c }; return DRAWINGS.map(([i, j]) => 1 / (s[i] * s[j])); };
  const total = c => drawn(c).reduce((a, b) => a + b, 0);
  // The energy of a mirrored pair: what a ball feels that rolls as mark 2 does.
  const height = (c, x) => -2 * Math.log(x) - 6 * Math.log(1 - x) - (c ? c * Math.log(Math.abs(1 - 2 * x)) : 0);
  // The forces on marks 2 and 3, for any places of the two, and one small step of their way to rest. u is the part of the way still to go that the step may take, and no gap shrinks by more than half.
  const pull = (c, x, y) => [1 / x - 3 / (1 - x) + c / (x - y), 3 / y - 1 / (1 - y) + c / (y - x)];
  const roll = (c, x, y, u) => {
    const [e, f] = pull(c, x, y), q = c / (x - y) ** 2, a = 1 / x ** 2 + 3 / (1 - x) ** 2 + q, b = 3 / y ** 2 + 1 / (1 - y) ** 2 + q, D = a * b - q * q; let dx = (b * e + q * f) / D * u, dy = (q * e + a * f) / D * u, k = 1;
    for (const [g, d] of [[x, dx], [1 - x, -dx], [y, dy], [1 - y, -dy], [Math.abs(x - y), (dx - dy) * Math.sign(x - y)]]) if (d < 0) k = Math.min(k, g / -d / 2);
    return [x + k * dx, y + k * dy];
  };

  // A disk that is about to break, drawn with a neck. The shape is the image of a round disk under a map that keeps angles, so the marks stand where they belong.
  // x2 = 1/2 + d and x3 = 1/2 - d. The marks 2 and 3 get the right half, and 1, 4 and 5 the left one. At d = 0 the two halves are round disks that touch.
  const neck = d => {
    const e = Math.sqrt(2 * d), gap = 1 - Math.exp(-2.3 * e), m2 = 1 - gap, size = 1 / Math.sqrt(1 + m2 ** 2), shape = t => { const z = on(t), w = div([z[0] * (1 - m2 ** 2), z[1] * (1 - m2 ** 2)], sub([1, 0], [m2 * Math.cos(2 * t), m2 * Math.sin(2 * t)])); return [w[0] * size, w[1] * size]; };
    const lobe = (s, t) => [s * size * (1 + Math.cos(t)), size * Math.sin(t)], T = 2 * Math.atan(4 / 2.3);   // what the formulas become when d goes to 0
    if (d < 1e-9) return { broken: true, size, shape: (s, t) => lobe(s, t), marks: { 2: lobe(1, T), 3: lobe(1, -T), 4: lobe(-1, T), 1: lobe(-1, -T), 5: [-2 * size, 0] } };
    const a = 2 * Math.atan(e), b = 2 * Math.atan(1 / e); const thin = (1 - m2) / (1 + m2), walk = u => shape(Math.atan2(thin * Math.sin(u), Math.cos(u)));   // once around, with as many steps in the small piece as in the large one
    return { broken: false, size, shape, walk, angle: { 2: a, 3: -a, 4: b, 1: -b, 5: PI }, marks: { 2: shape(a), 3: shape(-a), 4: shape(b), 1: shape(-b), 5: shape(PI) } };
  };

  // The orders of m free marks with k steps down, and how many there are (Euler's triangle).
  const orders = (m, k) => { const out = [], go = (w, left, d) => { if (d > k) return; if (!left.length) { if (d === k) out.push(w); return; } left.forEach((v, i) => go([...w, v], left.filter((_, j) => j !== i), d + (w.length && v < w[w.length - 1] ? 1 : 0))); }; go([], Array.from({ length: m }, (_, i) => i + 1), 0); return out; };
  const euler = (m, k) => m === 1 ? +(k === 0) : k < 0 || k >= m ? 0 : (k + 1) * euler(m - 1, k) + (m - k) * euler(m - 1, k - 1);
  // Gluon drawings with the particles in a fixed order: three or four lines in every corner.
  const plane = m => { const T = [0, 1]; for (let n = 2; n <= m; n++) { let t = 0; for (let i = 1; i < n; i++) { t += T[i] * T[n - i]; for (let j = 1; i + j < n; j++) t += T[i] * T[j] * T[n - i - j]; } T[n] = t; } return T[m]; }, gluon = n => plane(n - 1);
  return { PI, rad, on, sub, mul, div, four, force, single, rim, strengths, FOLD, pair, around, five, DRAWINGS, drawn, total, height, pull, roll, neck, orders, euler, gluon };
})();
if (typeof module !== 'undefined') module.exports = Model;
// The seven pictures of the guide "What is a disk?". Model has the mathematics, Pic the pens, Direct the hands. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, out, btns, calm, BLUE, GOLD, INK, SOFT, RULE, PAPER, line, dot, box, curve, area, word, arrow, clamp, show, glide, stop, held } = Pic, { PI, rad, on } = Model, $ = s => [...document.querySelectorAll(s)];
  const fix = (v, d = 2) => (Math.abs(v) < .5 * 10 ** -d ? 0 : v).toFixed(d).replace('-', '−'), loud = v => Math.abs(v) >= 1000 ? (v < 0 ? '−' : '') + 'over 1000' : fix(v, Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 9.995 ? 1 : 2);
  const spot = (O, R, t) => [O[0] + R * Math.cos(t), O[1] - R * Math.sin(t)], angle = (O, p) => Math.atan2(O[1] - p[1], p[0] - O[0]), far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const mark = (p, k, c = INK, r = 11) => dot(p, r, c) + `<text class="n" x="${p[0].toFixed(1)}" y="${(p[1] + r * .42).toFixed(1)}" font-size="${(r * 1.25).toFixed(1)}">${k}</text>`, tint = (c, n) => `color-mix(in srgb,${c} ${n}%,${PAPER})`;
  const disk = (O, R, c, o = {}) => `<circle cx="${O[0]}" cy="${O[1]}" r="${R}" fill="${c === INK ? 'none' : tint(c, 11)}" stroke="${c}" stroke-width="2.5"${Object.keys(o).map(k => ` ${k}="${o[k]}"`).join('')}/>`;
  let now = 0; const enter = $('.shot-live .enter')[0], draw = () => { const s = S[now], [markup, said, label] = s.draw(); btns[0].hidden = enter.hidden = !label; show(markup, said, label || ''); };
  // A motion that goes on until step(seconds) says that it is over.
  let run = 0; const halt = () => { stop(); cancelAnimationFrame(run); run = 0; }, go = step => { halt(); let last = null; const f = t => { const dt = Math.min(.05, (t - (last ?? t)) / 1000); last = t; const more = step(dt); draw(); if (more) run = requestAnimationFrame(f); else run = 0; }; run = requestAnimationFrame(f); };
  const move = (from, to, put, ms, then) => { halt(); glide(from, to, v => { put(v); draw(); }, ms, then); };
  // A rail along the bottom: a hand near the knob takes it, a hand anywhere else pulls it from where it stands, a tap sends it there.
  const RY = 298, RX = v => 36 + 288 * v, slider = (get, set) => { const put = v => { halt(); set(clamp(v, 0, 1)); draw(); }; return {
    tap: p => move([get()], [clamp((p[0] - 36) / 288, 0, 1)], v => set(v[0]), 350),
    drag: p => { const from = get(), low = p[1] > RY - 24, near = low && Math.abs(p[0] - RX(from)) < 26 ? RX(from) - p[0] : 0; return q => put(low ? (q[0] + near - 36) / 288 : from + (q[0] - p[0]) / 288); },
    keys: { ArrowLeft: s => put(get() - (s ? .1 : .02)), ArrowRight: s => put(get() + (s ? .1 : .02)), Home: () => put(0), End: () => put(1) } }; };

  // 1. A collision: two particles come in, two go out. Two drawings, two numbers, and how often this angle comes up.
  const collision = (() => {
    let f = 60; const O = [98, 98], R = 78, X = d => 34 + 310 * d / 180, Y = v => 322 - 108 * v / 24, LO = 27, HI = 153, lim = d => clamp(Math.round(d), LO, HI), set = d => { f = lim(d); };
    const tree = (o, r, first, w) => { const e = { 1: [o[0] - r, o[1]], 2: [o[0], o[1] - r], 3: [o[0] + r, o[1]], 4: [o[0], o[1] + r] }, s = first ? .34 : -.34, P = [o[0] - s * r, o[1] - .34 * r], Q = [o[0] + s * r, o[1] + .34 * r];
      return line(P, Q, BLUE, w, { strokeLinecap: 'round' }) + [[1, first ? P : Q], [2, P], [3, first ? Q : P], [4, Q]].map(([k, c]) => line(e[k], c, INK, 2)).join('') + [1, 2, 3, 4].map(k => mark(e[k], k, k % 2 ? INK : BLUE, 8)).join(''); };
    // The angle that a hand at q stands for, if it holds particle 2 (or 4, its opposite).
    const turn = (q, two) => { const a = angle(O, q) * 180 / PI; return two ? (a < 0 ? (a < -90 ? HI : LO) : a) : (a > 0 ? (a > 90 ? LO : HI) : a + 180); }, zone = p => p[1] > 196 ? 'curve' : p[0] < 196 ? 'hit' : 'side';
    return {
      draw() {
        const t = rad(f), N = Model.four(t), p2 = spot(O, R, t), p4 = spot(O, R, t + PI), u = (a, b) => [spot(O, a, t), spot(O, b, t)], v = (a, b) => [spot(O, a, t + PI), spot(O, b, t + PI)], C = []; for (let d = LO; d <= HI; d++) C.push([X(d), Y(Model.four(rad(d)).often)]);
        const often = N.often >= 9.5 ? fix(N.often, 0) : fix(N.often, 1);
        return [
          curve(Array.from({ length: 24 }, (_, i) => spot(O, 30, t * i / 23)), SOFT, 1.5) + word(...spot(O, 46, t / 2).map((c, i) => c + (i ? 4 : 2)), f + '°', { halo: true })
          + arrow([O[0] - R + 14, O[1]], [O[0] - 8, O[1]], INK, 3) + arrow([O[0] + R - 14, O[1]], [O[0] + 8, O[1]], INK, 3) + arrow(...u(9, R - 14), BLUE, 3) + arrow(...v(9, R - 14), BLUE, 3) + dot(O, 5, GOLD)
          + mark([O[0] - R, O[1]], 1, INK, 12) + mark([O[0] + R, O[1]], 3, INK, 12) + mark(p2, 2, BLUE, 12) + mark(p4, 4, BLUE, 12) + Direct.grip(p2, 19) + Direct.grip(p4, 19).replace('class="grip"', 'class="grip" style="visibility:hidden"')
          + tree([240, 50], 34, true, 2 + 2 * N.A) + tree([240, 146], 34, false, 2 + 2 * N.B) + word(354, 56, fix(N.A), { big: true, at: 'end' }) + word(354, 152, fix(N.B), { big: true, at: 'end' })
          + line([X(0), 322], [X(180), 322], RULE, 1.5) + line([X(0), Y(16)], [X(180), Y(16)], SOFT, 1, { strokeDasharray: '2 5' }) + word(X(90), Y(16) - 7, '16 times') + curve(C, BLUE, 2.5) + word(X(90), 207, 'how often, compared with 90°')
          + [0, 90, 180].map(d => line([X(d), 322], [X(d), 328], SOFT, 1.5) + word(X(d), 344, d + '°', { at: d ? d > 90 ? 'end' : 'middle' : 'start' })).join('') + line([X(f), 322], [X(f), Y(N.often)], BLUE, 1, { strokeDasharray: '3 3' }) + dot([X(f), Y(N.often)], 6, BLUE),
          f === 90 ? 'At 90° the numbers are 0.50 + 0.50 = 1.00. This is the angle we compare with.' : `At ${f}° the numbers are ${fix(N.A)} + ${fix(N.B)} = ${fix(N.sum)}. This comes up ${often} times as often as 90°.`];
      },
      drag(p) { const z = zone(p), two = p[1] <= O[1], from = f; return q => { halt(); set(z === 'curve' ? (q[0] - 34) / 310 * 180 : z === 'hit' ? turn(q, two) : from + (q[0] - p[0]) * .6); draw(); }; },
      tap(p) { const z = zone(p); if (z !== 'side') move([f], [lim(z === 'curve' ? (p[0] - 34) / 310 * 180 : turn(p, p[1] <= O[1]))], v => set(v[0]), 350); },
      keys: { ArrowLeft: s => { halt(); set(f - (s ? 10 : 1)); draw(); }, ArrowRight: s => { halt(); set(f + (s ? 10 : 1)); draw(); } }, still: () => { f = 30; }
    };
  })();

  // 2. One disk: four marks where the particles fly, one of them free.
  const single = (() => {
    let f = rad(60), t = f, hand = false, later = 0; const O = [124, 152], R = 108, lo = .16, hi = PI - .16, U = 40, base = 282, near = a => Math.abs(a - f) < .0088;   // half a degree: the line under the picture never says 0°
    const rim = () => Model.rim(0, PI, f + PI), roll = () => { clearTimeout(later); hand = false; if (calm.matches) { later = setTimeout(() => { t = f; draw(); }, 700); return draw(); } go(dt => { const { a, b } = Model.four(f), K = rim(); let x = K.back(on(t))[0]; const d = (a / x - b / (1 - x)) / (a / x ** 2 + b / (1 - x) ** 2) * (1 - Math.exp(-3.4 * dt)); x += Math.max(-x / 2, Math.min((1 - x) / 2, d)); const z = K.place(x); t = Math.atan2(z[1], z[0]); if (near(t)) { t = f; return false; } return true; }); };
    const turn = a => { f = rad(clamp(Math.round(a * 180 / PI), 30, 150)); t = f; }, nudge = s => { clearTimeout(later); halt(); hand = true; t = clamp(t + s, lo, hi); draw(); later = setTimeout(roll, 650); };
    return {
      draw() {
        const { a, b, A, B, sum } = Model.four(f), P = { 1: spot(O, R, 0), 2: spot(O, R, t), 3: spot(O, R, PI), 4: spot(O, R, f + PI) }, F = Model.force(f, t), rest = near(t), dir = [-Math.sin(t) * Math.sign(F), -Math.cos(t) * Math.sign(F)], L = 20 + Math.min(40, 24 * Math.abs(F)), from = [P[2][0] + 13 * dir[0], P[2][1] + 13 * dir[1]];
        const off = Math.round(Math.abs(t - f) * 180 / PI), bar = (x, y, h, c, o) => box(x, y - h, 34, h, c, o);
        return [
          (rest ? disk(O, R, BLUE) : `<circle cx="${O[0]}" cy="${O[1]}" r="${R}" fill="none" stroke="${SOFT}" stroke-width="2"/>`)
          + line(P[1], P[2], INK, 1.5 + 2 * a, { opacity: .38, strokeLinecap: 'round' }) + line(P[3], P[2], INK, 1.5 + 2 * b, { opacity: .38, strokeLinecap: 'round' }) + line(P[4], P[2], SOFT, 3.5, { strokeDasharray: '1 9', strokeLinecap: 'round' })
          + arrow(spot(O, R + 15, f), spot(O, R + 36, f), BLUE, 3) + (rest ? '' : arrow(from, [from[0] + L * dir[0], from[1] + L * dir[1]], GOLD, 4))
          + mark(P[1], 1) + mark(P[3], 3) + mark(P[4], 4) + mark(P[2], 2, rest ? BLUE : GOLD, 13) + Direct.grip(P[2], 21) + Direct.grip(P[4], 18).replace('class="grip"', 'class="grip" style="visibility:hidden"')
          + (rest ? word(O[0], O[1] + 6, fix(Model.single(f)), { big: true, halo: true }) : '')
          + bar(260, base, U * B, tint(INK, 45)) + bar(260, base - U * B, U * A, tint(INK, 75)) + (rest ? bar(316, base, U * sum, BLUE) : box(317, base - U * sum, 32, U * sum, 'none', { stroke: SOFT, strokeWidth: 1.5, strokeDasharray: '3 4' }))
          + word(277, base - U * sum - 8, fix(sum), { big: true }) + (rest ? word(333, base - U * sum - 8, fix(Model.single(f)), { big: true }) : word(333, base - U * sum - 8, '?', { big: true })) + word(277, base + 19, 'drawings') + word(333, base + 19, 'disk')
          + line([14, 335], [38, 335], INK, 4, { opacity: .38, strokeLinecap: 'round' }) + word(46, 340, 'push', { at: 'start' }) + line([104, 335], [130, 335], SOFT, 3.5, { strokeDasharray: '1 9', strokeLinecap: 'round' }) + word(138, 340, 'pull', { at: 'start' }) + arrow([190, 335], [212, 335], BLUE, 3) + word(220, 340, 'where 2 flies', { at: 'start' }),
          rest ? `At rest at ${Math.round(f * 180 / PI)}°, just where particle 2 flies. The disk’s number is ${fix(Model.single(f))}.` : `Mark 2 is ${off}° away from its place. The forces push it back.`, 'Nudge mark 2'];
      },
      grab: p => far(p, spot(O, R, t)) < 30 || far(p, spot(O, R, f + PI)) < 26,
      drag(p) { clearTimeout(later); const free = far(p, spot(O, R, t)) < 34 || p[1] < O[1] && far(p, O) < R + 46 && p[0] < 246, from = f; if (free) { hand = true; return q => { halt(); const a = angle(O, q); t = clamp(a < -PI / 2 ? hi : a < 0 ? lo : a, lo, hi); draw(); }; } const low = far(p, O) < R + 40; return q => { halt(); const a = angle(O, q); turn(low ? (a > 0 ? (a > PI / 2 ? 0 : PI) : a + PI) : from + (q[0] - p[0]) / 90); draw(); }; },
      end() { if (hand) roll(); }, tap(p) { clearTimeout(later); if (p[1] < O[1] && far(p, O) > R - 40 && far(p, O) < R + 46) { const a = clamp(angle(O, p), lo, hi); hand = true; move([t], [a], v => { t = v[0]; }, 300, roll); } },
      press() { clearTimeout(later); hand = true; move([t], [f > PI / 2 ? Math.max(lo, f - 1) : Math.min(hi, f + 1)], v => { t = v[0]; }, 420, roll); }, leave() { clearTimeout(later); t = f; hand = false; },
      keys: { ArrowLeft: () => nudge(.14), ArrowRight: () => nudge(-.14), ArrowUp: () => { halt(); turn(f + rad(5)); draw(); }, ArrowDown: () => { halt(); turn(f - rad(5)); draw(); } }
    };
  })();

  // Five marks. 1, 4 and 5 are pinned, and 2 and 3 roll along the top between 1 and 4.
  const LEFT = rad(200), RIGHT = rad(-20), FOOT = rad(270), rim5 = Model.rim(LEFT, RIGHT, FOOT), toRim = x => { const z = rim5.place(x), a = Math.atan2(z[1], z[0]); return a < -PI / 2 ? a + 2 * PI : a; }, at = (O, R, x) => { const z = rim5.place(x); return [O[0] + R * z[0], O[1] - R * z[1]]; };
  const pins = (O, R, r, c = INK) => mark(spot(O, R, LEFT), 1, c, r) + mark(spot(O, R, RIGHT), 4, c, r) + mark(spot(O, R, FOOT), 5, c, r);
  const round = (O, R, x, y, c, r = 9, said = '') => disk(O, R, c) + pins(O, R, r) + mark(at(O, R, y), 3, c, r) + mark(at(O, R, x), 2, c, r) + (said ? word(O[0], O[1] + 6, said, { big: true, halo: true }) : '');
  // The gold disk, with its neck. The shape lies on its side in the model: here the half with 2 and 3 is on top.
  const necked = (O, R, d, r = 9) => { const N = Model.neck(d), put = p => [O[0] + R * p[1], O[1] - R * p[0]], ring = s => Array.from({ length: 121 }, (_, i) => put(N.broken ? N.shape(s, 2 * PI * i / 120) : N.walk(2 * PI * i / 120))), skin = (ps) => `<path d="M${ps.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}Z" fill="${tint(GOLD, 13)}" stroke="${GOLD}" stroke-width="2.5" stroke-linejoin="round"/>`; return (N.broken ? skin(ring(1)) + skin(ring(-1)) + dot(put([0, 0]), 4, GOLD) : skin(ring())) + [1, 4, 5].map(k => mark(put(N.marks[k]), k, INK, r)).join('') + [3, 2].map(k => mark(put(N.marks[k]), k, GOLD, r)).join(''); };

  // 3. Two free marks, two places of rest.
  const two = (() => {
    const c = 1, [B, G] = Model.pair(c), O = [180, 118], R = 88, TOP = rad(194), LOW = rad(-14); let x = B, y = 1 - B, hold = 0, lift = 0, moving = false, later = 0; const seen = { blue: true, gold: false };
    const order = () => x < y ? 'blue' : 'gold', rest = () => { const w = x < y ? B : G; return !hold && !moving && Math.abs(x - w) < 1e-6; }, settle = () => { const w = x < y ? B : G; x = w; y = 1 - w; moving = false; seen[order()] = true; };
    const roll = () => { clearTimeout(later); hold = 0; moving = true; if (calm.matches) { later = setTimeout(() => { settle(); draw(); }, 700); return draw(); } go(dt => { [x, y] = Model.roll(c, x, y, 1 - Math.exp(-4 * dt)); lift = Math.max(0, lift - 90 * dt); const w = x < y ? B : G; if (!lift && Math.abs(toRim(x) - toRim(w)) + Math.abs(toRim(y) - toRim(1 - w)) < .008) { settle(); return false; } return true; }); };
    const put = (k, v) => { const o = k === 2 ? y : x; v = clamp(v, .01, .99); if (Math.abs(v - o) < .03) v = clamp(o + (v < o ? -.03 : .03), .004, .996); if (k === 2) x = v; else y = v; };
    return {
      draw() {
        const q = { 2: spot(O, R + (hold === 2 ? lift : 0), toRim(x)), 3: spot(O, R + (hold === 3 ? lift : 0), toRim(y)) }, P = { 1: spot(O, R, LEFT), 2: at(O, R, x), 3: at(O, R, y), 4: spot(O, R, RIGHT), 5: spot(O, R, FOOT) }, r = rest(), o = order(), col = o === 'blue' ? BLUE : GOLD, name = o === 'blue' ? '1 2 3 4 5' : '1 3 2 4 5';
        const S = Model.strengths(c), push = [[1, 2], [1, 3], [2, 3], [2, 4], [3, 4]].map(([i, j]) => line(P[i], P[j], INK, 1 + 1.7 * S[i * 10 + j], { opacity: .3, strokeLinecap: 'round' })).join('') + [2, 3].map(i => line(P[i], P[5], SOFT, 3, { strokeDasharray: '1 9', strokeLinecap: 'round' })).join('');
        const small = (X, k, w) => { const C = [X, 292], col = k === 'blue' ? BLUE : GOLD; return seen[k] ? round(C, 38, w, 1 - w, col, 8) + word(X, 298, fix(Model.five(c, w)[0]), { big: true }) : `<circle cx="${X}" cy="292" r="38" fill="none" stroke="${SOFT}" stroke-width="1.5" stroke-dasharray="4 5"/>` + word(X, 298, '?', { big: true }); };
        return [(r ? disk(O, R, col) : `<circle cx="${O[0]}" cy="${O[1]}" r="${R}" fill="none" stroke="${SOFT}" stroke-width="2"/>`) + push + pins(O, R, 11) + [hold === 3 ? 2 : 3, hold === 3 ? 3 : 2].map(k => (hold === k && lift ? line(P[k], q[k], col, 2, { strokeDasharray: '2 4' }) : '') + mark(q[k], k, col, 13)).join('') + Direct.grip(q[2], 21) + Direct.grip(q[3], 21)
          + small(84, 'blue', B) + small(276, 'gold', G) + word(180, 288, seen.gold ? 'both places' : 'one place') + word(180, 306, seen.gold ? 'of rest found' : 'of rest found'),
          `Order ${name}: ` + (r ? `at rest. This disk’s number is ${fix(Model.five(c, o === 'blue' ? B : G)[0])}.` : hold ? 'let go, and both marks roll.' : 'rolling to rest.'), 'Swap 2 and 3'];
      },
      grab: p => Math.min(far(p, at(O, R, x)), far(p, at(O, R, y))) < 30,
      drag(p) { if (p[1] > 240) return null; clearTimeout(later); const k = far(p, at(O, R, x)) <= far(p, at(O, R, y)) ? 2 : 3; return q => { halt(); moving = false; hold = k; lift = 17; let a = angle(O, q); if (a < -PI / 2) a += 2 * PI; put(k, rim5.back(on(clamp(a, LOW, TOP)))[0]); draw(); }; },
      end() { if (hold) roll(); }, tap(p) { if (p[1] < 240 && far(p, O) > R - 45) { const k = far(p, at(O, R, x)) <= far(p, at(O, R, y)) ? 2 : 3; let a = angle(O, p); if (a < -PI / 2) a += 2 * PI; const to = clamp(a, LOW, TOP); clearTimeout(later); hold = k; lift = 17; move([toRim(k === 2 ? x : y)], [to], v => put(k, rim5.back(on(v[0]))[0]), 350, roll); } },
      press() { clearTimeout(later); const a = toRim(x), b = toRim(y); hold = 2; lift = 17; moving = false; move([a, b], [b, a], v => { x = rim5.back(on(v[0]))[0]; y = rim5.back(on(v[1]))[0]; if (Math.abs(x - y) < .002) x += .003; }, 650, roll); }, leave() { clearTimeout(later); settle(); hold = 0; lift = 0; },
      keys: { ArrowLeft: () => slip(-1), ArrowRight: () => slip(1) }, still: () => { seen.gold = true; }
    };
    function slip(s) { clearTimeout(later); halt(); moving = false; hold = 2; lift = 17; put(2, rim5.back(on(clamp(toRim(x) - s * .16, LOW, TOP)))[0]); draw(); later = setTimeout(roll, 800); }
  })();

  // The five drawings: which neighbors share a corner.
  const SPOKE = { 1: LEFT, 2: rad(126), 3: rad(54), 4: RIGHT, 5: FOOT }, five = (O, r, [p, q]) => { const ends = s => [Math.floor(s / 10), s % 10], mid = s => { const [i, j] = ends(s), a = on(SPOKE[i]), b = on(SPOKE[j]), m = Math.hypot(a[0] + b[0], a[1] + b[1]); return [O[0] + .56 * r * (a[0] + b[0]) / m, O[1] - .56 * r * (a[1] + b[1]) / m]; }, lone = 15 - p % 10 - Math.floor(p / 10) - q % 10 - Math.floor(q / 10), hub = spot(O, .18 * r, SPOKE[lone]), P = mid(p), Q = mid(q), w = 1.8; return line(hub, P, INK, w) + line(hub, Q, INK, w) + line(hub, spot(O, r, SPOKE[lone]), INK, w) + [[p, P], [q, Q]].map(([s, c]) => ends(s).map(k => line(c, spot(O, r, SPOKE[k]), INK, w)).join('')).join('') + [1, 2, 3, 4, 5].map(k => `<text class="t s" x="${spot(O, r + 8, SPOKE[k])[0].toFixed(1)}" y="${(spot(O, r + 8, SPOKE[k])[1] + 4).toFixed(1)}">${k}</text>`).join(''); };
  // 4. Two sums, one total.
  const sums = (() => {
    let v = Math.sqrt(.95 / 1.95); const C = () => .05 + 1.95 * v * v, slide = slider(() => v, u => { v = u; });
    return { ...slide, draw() {
      const c = C(), [b, g] = Model.pair(c), B = Model.five(c, b)[0], G = Model.five(c, g)[0], D = Model.drawn(c), T = B + G, W = 300 / T, x0 = 30, X = [48, 114, 180, 246, 312]; let x = x0, bars = '', five5 = '';
      D.forEach((d, i) => { const w = W * d; bars += box(x + .75, 184, w - 1.5, 15, tint(INK, i % 2 ? 48 : 66)); five5 += line([x + w / 2, 200], [X[i], 209], RULE, 1.5) + five([X[i], 233], 18, Model.DRAWINGS[i]) + word(X[i], 282, loud(d)); x += w; });
      return [round([92, 70], 46, b, 1 - b, BLUE, 9, loud(B)) + necked([258, 70], 46, g - .5) + word(312, 76, loud(G), { big: true, at: 'start' }) + word(175, 77, '+', { big: true })
        + box(x0 + .75, 163, W * B - 1.5, 15, BLUE) + box(x0 + W * B + .75, 163, W * G - 1.5, 15, GOLD) + bars + five5 + Pic.rail(RY + 13, v, [[0, 'weak push'], [1, 'strong push']]) + word(180, RY + 42, 'between 2 and 3'),
        `Push ${fix(c)}. Two disks: ${loud(B)} + ${loud(G)} = ${loud(T)}. Five drawings: ${loud(Model.total(c))}.` + (G > B ? ' Gold counts for more.' : '')];
    }, still: () => { v = .33; } };
  })();

  // The landscape that mark 2 rolls in, with mark 3 as its mirror image. X0 to X1 is the stretch of the line, V0 to V1 the heights shown.
  const land = (c, [l, t, w, h], [X0, X1], [V0, V1]) => {
    const px = x => l + w * (x - X0) / (X1 - X0), py = V => t + h * (1 - (V - V0) / (V1 - V0)), P = []; for (let i = 0; i <= 900; i++) { const x = X0 + (X1 - X0) * i / 900; P.push([px(x), Math.abs(x - .5) < 1e-6 && c ? (c > 0 ? -1e4 : 1e4) : py(Model.height(c, x))]); }
    const inside = y => clamp(y, t, t + h), runs = [[]]; P.forEach((p, i) => { const q = P[i - 1], out = p[1] < t || p[1] > t + h; if (q && (q[1] < t) !== (p[1] < t)) { const u = (t - q[1]) / (p[1] - q[1]); runs[runs.length - 1].push([q[0] + u * (p[0] - q[0]), t]); } if (out) { if (runs[runs.length - 1].length) runs.push([]); if (q && p[1] < t) return; } if (!out) { if (q && q[1] < t && !runs[runs.length - 1].length) { const u = (t - q[1]) / (p[1] - q[1]); runs[runs.length - 1].push([q[0] + u * (p[0] - q[0]), t]); } runs[runs.length - 1].push(p); } });
    return { px, py, ground: area([[l, t + h], ...P.map(p => [p[0], inside(p[1])]), [l + w, t + h]], tint(INK, 9)) + runs.filter(r => r.length > 1).map(r => curve(r, INK, 2)).join(''), ball: (x, col) => dot([px(x), clamp(py(Model.height(c, x)), t, t + h) - 8], 8, col) };
  };
  // 5. The push between 2 and 3 goes to zero, and the gold disk breaks.
  const breaking = (() => {
    let v = Math.sqrt(.5); const C = () => 2 * v * v, set = u => { v = 2 * u * u < 5e-4 ? 0 : u; }, slide = slider(() => v, set), BOX = [30, 176, 300, 96];   // a push that would read 0.000 is none
    return { ...slide, draw() {
      const c = C(), none = !v, [b, g] = none ? [.25, .5] : Model.pair(c), B = none ? 2.25 : Model.five(c, b)[0], G = none ? Infinity : Model.five(c, g)[0], L = land(c, BOX, [.03, .97], [4.1, 10.6]);
      return [round([88, 80], 47, b, 1 - b, BLUE, 9, loud(B)) + necked([244, 80], 47, none ? 0 : g - .5) + word(298, 86, none ? '∞' : loud(G), { big: true, at: 'start' })
        + L.ground + L.ball(b, BLUE) + (none ? dot([L.px(.5), L.py(Model.height(0, .5)) - 9], 7, 'none', { stroke: GOLD, strokeWidth: 2, strokeDasharray: '3 3' }) : L.ball(g, GOLD)) + word(L.px(.5), 172, none ? '' : 'the push between 2 and 3') + word(34, 287, 'near 1', { at: 'start' }) + word(326, 287, 'near 4', { at: 'end' })
        + Pic.rail(RY + 9, v, [[0, 'no push'], [1, 'strong push']]),
        none ? 'No push: the gold disk is broken, and its number has grown beyond all bounds. Blue: 2.25.' : `Push ${fix(c, c < .1 ? 3 : 2)}. Blue: ${loud(B)}. Gold: ${loud(G)}.`, none ? 'Mend it' : 'Break it'];
    }, press() { move([v], [v > 0 ? 0 : Math.sqrt(.5)], u => set(u[0]), 1100); }, still: () => { v = .12; } };
  })();
  // 6. Below zero the two disks meet. A detour around that place makes them trade places.
  const fold = (() => {
    const LOW = -.9, WIDE = .86, D = .12; let v = .78, trip = null, swap = false, back = false; const C = () => LOW + WIDE * v, V = c => (c - LOW) / WIDE, AT = V(Model.FOLD), set = u => { v = Math.abs(u - AT) * WIDE < 3e-3 ? AT : u; }, slide = slider(() => v, u => { set(u); trip = null; back = false; }), O = [180, 99], R = 73, Y = RY + 2, px = c => RX(V(c)), BOX = [30, 196, 300, 78];
    const say = z => loud(z[0]) + (Math.abs(z[1]) > 5e-3 ? (z[1] < 0 ? ' − ' : ' + ') + loud(Math.abs(z[1])) + 'i' : '');
    return { ...slide, draw() {
      const off = trip !== null, met = !off && v === AT, c = met ? Model.FOLD : C(), size = off ? D : Math.abs(c - Model.FOLD), turn = (off ? trip : c < Model.FOLD ? PI : 0) + (swap ? 2 * PI : 0), A = Model.around(size, turn), N = A.x.map(x => Model.five(A.c, x)), T = [N[0][0] + N[1][0], N[0][1] + N[1][1]], gone = !off && c < Model.FOLD;
      const m = (x, k, col) => mark(at(O, R, x), k, col, 10), one = [1, 0], L = land(c, BOX, [.06, .62], [3.5, 5.6]), marks = [1, 0].map(i => m(Model.sub(one, A.x[i]), 3, i ? GOLD : BLUE) + m(A.x[i], 2, i ? GOLD : BLUE)).join(''), knob = off ? [px(Model.FOLD) + 288 / WIDE * D * Math.cos(trip), Y - 288 / WIDE * D * Math.sin(trip)] : [px(c), Y];
      const rail = line([RX(0), Y], [RX(1), Y], RULE, 6, { strokeLinecap: 'round' }) + line([px(Model.FOLD), Y - 11], [px(Model.FOLD), Y + 11], INK, 2.5) + word(24, Y + 29, 'strong pull', { at: 'start' }) + word(px(Model.FOLD), Y + 29, 'fold') + word(336, Y + 29, 'weak pull', { at: 'end' }) + (off ? `<circle cx="${px(Model.FOLD)}" cy="${Y}" r="${288 / WIDE * D}" fill="none" stroke="${SOFT}" stroke-width="1.5" stroke-dasharray="3 5"/>` : '') + dot(knob, 10, BLUE) + Direct.grip(knob, 18);
      const ball = gone || off ? '' : (met ? L.ball(A.x[0][0], GOLD) : [1, 0].map(i => L.ball(A.x[i][0], i ? GOLD : BLUE)).join(''));
      return [`<circle cx="${O[0]}" cy="${O[1]}" r="${R}" fill="${tint(INK, 4)}" stroke="${SOFT}" stroke-width="2.5"/>` + pins(O, R, 10) + marks + word(O[0], O[1] + 2, met ? '0.50' : say(T), { big: true, halo: true }) + word(O[0], O[1] + 20, 'together', { halo: true })
        + [[16, 'start', BLUE, 'blue', N[0]], [344, 'end', GOLD, 'gold', N[1]]].map(([x, a, col, w, n]) => word(x, 22, w, { at: a, c: col }) + (met ? word(x, 42, '±∞', { at: a, big: true }) : say(n).split(/ (?=[+−] )/).map((s, i) => word(x, 42 + 18 * i, s, { at: a, big: true })).join(''))).join('')
        + (off ? '' : L.ground + ball) + rail,
        off ? 'On the detour around the fold.' : back ? `Back again. Blue and gold have traded places. Together: ${fix(T[0])}.` : met ? 'The two disks are one. Each number alone has run off. Together: 0.50.' : gone ? `Pull ${fix(-c)}. Marks 2 and 3 of both disks have left the rim. Together: ${fix(T[0])}.` : `Pull ${fix(-c)}. Blue: ${say(N[0])}. Gold: ${say(N[1])}. Together: ${fix(T[0])}.`, 'Go around the fold'];
    },
    press() { const loop = () => { if (calm.matches) { swap = !swap; back = true; trip = null; return draw(); } trip = 0; let t = 0; go(dt => { t += dt / 3.2; const u = Math.min(1, t); trip = 2 * PI * (u * u * (3 - 2 * u)); if (u < 1) return true; trip = null; swap = !swap; back = true; return false; }); }; if (trip !== null) return; back = false; move([v], [V(Model.FOLD + D)], u => set(u[0]), Math.abs(v - V(Model.FOLD + D)) < .01 ? 1 : 500, loop); },
    leave() { trip = null; back = false; }, still: () => { v = .62; } };
  })();

  // 7. Which disks count, once the spins of the gluons are fixed: Euler's triangle and the orders behind it.
  const counting = (() => {
    let n = 6, k = 1; const X = i => 74 + 45 * i, Y = r => 31 + 29 * r, fact = m => m < 2 ? 1 : m * fact(m - 1), pick = (a, b) => { n = clamp(a, 4, 8); k = clamp(b, 0, n - 4); draw(); };
    return {
      draw() {
        const m = n - 3, L = Model.orders(m, k), E = L.length, cols = E > 30 ? 11 : E > 12 ? 9 : E > 4 ? 6 : E, rows = Math.ceil(E / cols), w = Math.min(64, 322 / cols), h = Math.min(60, 148 / rows), gw = w * .62, gh = h * .52;
        const cells = [0, 1, 2, 3, 4].map(r => word(52, Y(r) + 18, r + 4, { at: 'end', big: true }) + Array.from({ length: r + 1 }, (_, i) => { const me = r + 4 === n && i === k; return `<rect x="${X(i)}" y="${Y(r)}" width="39" height="25" rx="5" fill="${me ? BLUE : tint(BLUE, 9)}"/><text class="t big" x="${X(i) + 19.5}" y="${Y(r) + 18}" text-anchor="middle"${me ? ` style="fill:${PAPER}"` : ''}>${Model.euler(r + 1, i)}</text>`; }).join('') + word(348, Y(r) + 18, Model.gluon(r + 4), { at: 'end' })).join('');
        const zig = L.map((o, i) => { const r = Math.floor(i / cols), inRow = r === rows - 1 ? E - cols * (rows - 1) : cols, x = 180 + (i % cols - (inRow - 1) / 2) * w - gw / 2, y = 272 + (r - (rows - 1) / 2) * h - gh / 2, P = o.map((a, j) => [x + (m > 1 ? gw * j / (m - 1) : gw / 2), y + (m > 1 ? gh * (m - a) / (m - 1) : gh / 2)]); return P.slice(1).map((p, j) => line(P[j], p, o[j + 1] < o[j] ? GOLD : SOFT, o[j + 1] < o[j] ? 2.4 : 1.6, { strokeLinecap: 'round' })).join('') + P.map(p => dot(p, E > 30 ? 1.7 : 2.6, INK)).join(''); }).join('');
        const a = k + 2, b = n - a;
        return [word(8, 18, 'gluons', { at: 'start' }) + word(X(0), 18, 'disks that count', { at: 'start' }) + word(352, 18, 'drawings', { at: 'end' }) + cells + word(180, 190, k ? `their orders, each with ${k} step${k > 1 ? 's' : ''} down` : 'the order without a step down') + zig,
          `${n} gluons, ${a === b ? a + ' of each spin' : a + ' of one spin and ' + b + ' of the other'}: ${E} of the ${fact(m)} disks count${E === 1 ? 's' : ''}.`.replace('1 of the 1 disks counts', 'the only disk counts')];
      },
      tap(p) { for (let r = 0; r < 5; r++) for (let i = 0; i <= r; i++) if (p[0] > X(i) - 3 && p[0] < X(i) + 42 && p[1] > Y(r) - 2 && p[1] < Y(r) + 27) return pick(r + 4, i); },
      keys: { ArrowLeft: () => pick(n, k - 1), ArrowRight: () => pick(n, k + 1), ArrowUp: () => pick(n - 1, k), ArrowDown: () => pick(n + 1, k) }, still: () => { n = 7; k = 1; }
    };
  })();

  const S = [collision, single, two, sums, breaking, fold, counting];
  // ---- the steps of the page
  const top = $('nav.scenes')[0], parts = $('.step'), tries = $('.tries .goal'), nav = $('nav.scenes button'), prev = $('#prev')[0], next = $('#next')[0], frame = $('.scene')[0], checks = tries.map(g => ({ g, seen: null, later: 0 }));
  // The goals of the steps after the first. goal.js looks after the first one, which also stands for the whole page.
  const look = () => { const t = checks[now]; if (!now || !t.seen) return; clearTimeout(t.later); const left = t.seen(Goal.words(out), performance.now()); if (!left) { t.seen = null; t.g.classList.add('done'); t.g.querySelector('b').textContent = '✓ Done'; t.g.querySelector('.won').textContent = t.g.dataset.won; nav[now].classList.add('did'); } else if (left < Infinity) t.later = setTimeout(look, left + 5); };
  new MutationObserver(look).observe(out, { childList: true, characterData: true, subtree: true });
  const touch = e => { const t = checks[now]; if (now && !t.seen && !t.g.classList.contains('done') && e.key !== 'Tab') t.seen = Goal.rest(t.g.dataset.rule, Goal.words(out)); }; for (const e of ['pointerdown', 'keydown']) frame.addEventListener(e, touch, { capture: true, passive: true });
  frame.addEventListener('reached', () => nav[0].classList.add('did'));
  parts.forEach(p => p.removeAttribute('id')); // a link to #step6 opens this step and goes to the picture, not to the words below it
  function open(i, focus = true) {
    halt(); clearTimeout(checks[now].later); if (S[now].leave) S[now].leave(); now = i;
    parts.forEach((p, j) => { p.hidden = j !== i; }); nav.forEach((b, j) => j === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')); tries.forEach((g, j) => { g.classList.toggle('off', j !== i); });
    prev.disabled = !i; next.textContent = i === S.length - 1 ? 'Start again ↺' : 'Next: ' + nav[i + 1].dataset.name + ' →'; svg.setAttribute('aria-label', parts[i].dataset.picture);
    svg.classList.remove('touched', 'seen'); draw(); svg.getBoundingClientRect(); svg.classList.add('seen');
    if (focus) { parts[i].querySelector('h2').focus({ preventScroll: true }); if (top.getBoundingClientRect().top < 0) top.scrollIntoView(); history.replaceState(null, '', '#step' + (i + 1)); }
  }
  Direct.on(svg, { grab: p => held(p) || !!(S[now].grab && S[now].grab(p)), drag: p => S[now].drag ? S[now].drag(p) : null, tap: p => { if (S[now].tap) S[now].tap(p); }, end: () => { if (S[now].end) S[now].end(); } });
  svg.addEventListener('keydown', e => { const f = S[now].keys && S[now].keys[e.key], g = (e.key === 'Enter' || e.key === ' ') && S[now].press; if ((f || g) && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); svg.classList.remove('touched'); (f || S[now].press)(e.shiftKey); } });
  btns[0].onclick = () => S[now].press(); nav.forEach((b, i) => { b.onclick = () => open(i); }); prev.onclick = () => open(now - 1); next.onclick = () => open((now + 1) % S.length);
  const wanted = () => { const m = /^#step([1-7])$/.exec(location.hash); return m ? m[1] - 1 : 0; }; addEventListener('hashchange', () => { if (wanted() !== now) { open(wanted(), false); top.scrollIntoView(); } }); if (wanted()) addEventListener('load', () => top.scrollIntoView());
  const still = new URLSearchParams(location.search).get('still'); document.documentElement.classList.add('stepped'); open(still ? still - 1 : wanted(), false); if (still) { svg.classList.add('touched'); if (S[now].still) S[now].still(); draw(); }
})();
