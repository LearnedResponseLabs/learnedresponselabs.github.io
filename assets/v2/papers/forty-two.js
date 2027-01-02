// Live picture for "When every diagram counts one". Seven marks step around a circle. Only three walks close, and the numbers they add fill the 42 diagrams. The second view marks corners of a polygon and shows
// what that solution adds. Uses forty-two-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, out, btns, BLUE, GOLD, INK, SOFT, PAPER, line, dot, curve, area, word, arrow, clamp, show, keys, glider } = Pic, { TAU, part } = FortyTwo, slide = glider(), fill = glider(), range = n => [...Array(n).keys()];
  const at = (c, r, a) => [c[0] + r * Math.sin(a), c[1] - r * Math.cos(a)], shape = (c, r, n) => range(n).map(j => at(c, r, TAU * j / n)), far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), angle = (c, p) => Math.atan2(p[0] - c[0], c[1] - p[1]);
  // Numbers: eight digits at most and six places at most, and three digits for very small ones.
  const nice = x => { const a = Math.abs(x); return (x < 0 ? '−' : '') + a.toLocaleString('en-US', a < .001 ? { maximumSignificantDigits: 3 } : { maximumFractionDigits: clamp(7 - Math.floor(Math.log10(a)), 0, 6) }); };

  // The first view. Left one of the 42 diagrams, right the walk of the seven marks, below them all diagrams as small tiles, and the three walks that close. closed is the number of turns if the walk closes, and otherwise 0.
  const N = 7, CUT = [90, 84], RING = [268, 84], R = 60, CUTS = FortyTwo.cuts(N), TREE = CUTS.map(c => FortyTwo.triangles(N, c)), PARTS = [1, 2, 3].map(d => part(N, [0, d]).value[0]), TURNS = ['', 'One turn', 'Two turns', 'Three turns'], LOW = .5, HIGH = 3.4;
  const tile = i => [19 + 24.75 * (i % 14), 204 + 24.5 * Math.floor(i / 14)], STAR = d => [52 + 86 * (d - 1), 291], walk = (c, r, t) => range(N).map(j => at(c, r, TAU * t * j / N));
  let turns = 1, closed = 1, one = 16, chose = false, full = PARTS[0]; const found = new Set([1]), sum = () => [...found].reduce((s, d) => s + PARTS[d - 1], 0);
  // The part of a polygon to the left of an upright line, and that part when it has a given share of the area.
  const leftOf = (ps, x) => ps.flatMap((p, i) => { const q = ps[(i + 1) % ps.length], a = p[0] <= x; return [...(a ? [p] : []), ...(a !== q[0] <= x ? [[x, p[1] + (x - p[0]) / (q[0] - p[0]) * (q[1] - p[1])]] : [])]; }), size = ps => Math.abs(ps.reduce((s, p, i) => { const q = ps[(i + 1) % ps.length]; return s + p[0] * q[1] - p[1] * q[0]; }, 0)) / 2;
  const upTo = (ps, u) => { if (u >= 1) return ps; let a = Math.min(...ps.map(p => p[0])), b = Math.max(...ps.map(p => p[0])); for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (size(leftOf(ps, m)) < u * size(ps)) a = m; else b = m; } return leftOf(ps, (a + b) / 2); };
  // The diagram that belongs to a way to cut the heptagon: a joint in each triangle, a line through each cut and a leg through each side.
  function diagram() {
    const h = shape(CUT, R, N), t = TREE[one], m = t.map(v => [0, 1].map(x => v.reduce((a, j) => a + h[j][x] / 3, 0))), o = { strokeLinecap: 'round' }; let s = area(h, BLUE, { fillOpacity: .1, stroke: SOFT, strokeWidth: 1.2, strokeLinejoin: 'round' }) + CUTS[one].map(([a, b]) => line(h[a], h[b], SOFT, 1.2, { strokeDasharray: '4 3' })).join('');
    t.forEach((v, i) => { for (let e = 0; e < 3; e++) { const a = Math.min(v[e], v[(e + 1) % 3]), b = Math.max(v[e], v[(e + 1) % 3]), j = t.findIndex((w, j) => j !== i && w.includes(a) && w.includes(b)); if (j < 0) s += line(m[i], at(CUT, R + 9, TAU * (b - a === 1 ? a + .5 : N - .5) / N), INK, 2.5, o); else if (j > i) s += line(m[i], m[j], INK, 2.5, o); } });
    return s + m.map(p => dot(p, 3.5, INK)).join('') + word(CUT[0], 179, 'one of 42 diagrams');
  }
  // The numbers of the marks. Marks that are close together share one label, in the middle between them, and at the sides a little further out, since it is wider.
  function names(w) {
    const g = range(N); w.forEach((p, j) => range(j).forEach(i => { if (far(w[i], p) < 7) { const a = Math.min(g[i], g[j]), b = Math.max(g[i], g[j]); g.forEach((x, k) => { if (x === b) g[k] = a; }); } }));
    return range(N).filter(j => g[j] === j).map(j => { const m = range(N).filter(i => g[i] === j), v = [0, 1].map(x => m.reduce((s, i) => s + w[i][x] - RING[x], 0)), l = Math.hypot(...v); return word(RING[0] + (R + 12.5 + 3 * m.length) * v[0] / l, RING[1] + (R + 15.5) * v[1] / l + 4.5, m.map(i => i + 1).join(', '), { halo: true }); }).join('');
  }
  function seven() {
    const w = walk(RING, R, turns), end = at(RING, R, TAU * turns); let s = diagram() + dot(RING, R, 'none', { stroke: SOFT, strokeWidth: 1.2 });
    s += closed ? area(w, BLUE, { fillOpacity: .14, fillRule: 'evenodd', stroke: BLUE, strokeWidth: 2.2, strokeLinejoin: 'round' }) : curve(w, BLUE, 2.2) + line(w[N - 1], end, BLUE, 2.2, { strokeDasharray: '5 4' });
    if (!closed) (FortyTwo.push(N, turns) || []).forEach((v, j) => { if (Math.abs(v) < 1e-9) return; const L = Math.sign(v) * (9 + 13 * Math.atan(Math.abs(v))), a = TAU * turns * j / N, p = w[j]; s += arrow(p, [p[0] + L * Math.cos(a), p[1] + L * Math.sin(a)], GOLD, 2.2); });   // even the smallest push is seen beside its mark
    s += w.map(p => dot(p, 5, BLUE)).join('') + names(w) + dot(end, closed ? 8.5 : 6, closed ? 'none' : PAPER, { stroke: BLUE, strokeWidth: 2 }) + Direct.grip(end, 15) + word(RING[0], 179, closed ? 'in balance' : turns.toFixed(2) + ' turns');
    const b = PARTS[0], g = full; CUTS.forEach((c, i) => { const p = tile(i), h = shape(p, 10.6, N), u = clamp(b - i, 0, 1), v = clamp(g - i, 0, 1); s += area(h, 'none', { stroke: SOFT, strokeWidth: 1 }) + (v > u ? area(upTo(h, v), GOLD) : '') + (u > 0 ? area(upTo(h, u), BLUE) : '') + c.map(([x, y]) => line(h[x], h[y], v > .5 ? PAPER : SOFT, 1)).join('') + (i === one ? area(shape(p, 12.6, N), 'none', { stroke: INK, strokeWidth: 2 }) : ''); });
    for (let d = 1; d <= 3; d++) { const p = STAR(d), on = found.has(d), c = on ? (d === 1 ? BLUE : GOLD) : SOFT; s += area(walk(p, 13, d), on ? c : 'none', { fillOpacity: .2, fillRule: 'evenodd', stroke: c, strokeWidth: on ? 1.6 : 1, strokeDasharray: on ? 'none' : '2 3', strokeLinejoin: 'round' }) + word(p[0], 322, on ? PARTS[d - 1].toFixed(6) : '?', { c: on ? INK : SOFT }) + word(p[0] + 43, 322, d < 3 ? '+' : '='); }
    return s + word(318, 322, found.size === 3 ? '42' : sum().toFixed(6), { c: INK }) + word(318, 296, 'together');
  }

  // The second view. Left a polygon with some corners marked, right what that solution adds, and below it all choices of as many corners, one from each group of turned copies.
  const BIG = [104, 106], Q = 82, FEW = 4, MANY = 10, CHIP = n => [60 + 40 * (n - FEW), 320], lists = {}, all = k => lists[k + ' ' + n] ||= FortyTwo.choices(k, n);
  let any = false, n = N, on = [0, 1], glow = [], spot = 0;
  const good = () => on.length > 1 && on.length < n - 1, me = () => { const L = all(on.length); for (let t = 0; t < n; t++) { const i = L.findIndex(m => m.every(j => on.includes((j + t) % n))); if (i >= 0) return i; } }, lit = m => range(MANY).map(j => m.includes(j) ? 1 : 0), 
    terms = ([x, y]) => [...(x || !y ? [nice(x)] : []), ...(y ? [(x ? (y < 0 ? '− ' : '+ ') : y < 0 ? '−' : '') + nice(Math.abs(y)) + ' i'] : [])];   // a real part, an imaginary part, or both
  const place = (i, m) => { const per = m > 13 ? Math.ceil(m / 2) : m, r = Math.floor(i / per), many = r ? m - per : per; return [180 + 25 * (i % per - (many - 1) / 2), (m > 13 ? 232 : 244) + 25 * r]; };
  function free() {
    const h = shape(BIG, Q, n), q = good() && part(n, on), X = 210, k = Math.max(1, glow.reduce((a, b) => a + b, 0)), tip = [0, 1].map(x => BIG[x] + h.reduce((a, p, j) => a + glow[j] * (p[x] - BIG[x]), 0) / k); let s = area(h, 'none', { stroke: SOFT, strokeWidth: 1.2 });
    if (q && q.value) on.forEach(a => range(n).forEach(b => { if (!on.includes(b)) s += line(h[a], h[b], GOLD, 1, { strokeOpacity: .4 }); }));
    s += (far(tip, BIG) > 2 ? arrow(BIG, tip, INK, 2.5) : dot(BIG, 3, INK)) + h.map((p, j) => dot(p, 5, PAPER, { stroke: SOFT, strokeWidth: 1.5 }) + (glow[j] > .02 ? dot(p, 9 * glow[j], GOLD, { stroke: PAPER, strokeWidth: 1.5 }) : '')).join('') + Direct.grip(h[spot], 16) + word(X, 38, 'Tap the corners', { at: 'start', c: INK }) + word(X, 62, `${on.length} of ${n} corners`, { at: 'start' });
    if (!q) s += word(X, 92, on.length < 2 ? 'Mark two or more.' : 'Leave two free.', { at: 'start', c: INK });
    else if (!q.value) s += word(X, 84, 'sum 0', { at: 'start' }) + word(X, 116, 'no solution', { at: 'start', big: true });
    else s += word(X, 84, 'sum of length ' + q.sum.toFixed(3), { at: 'start' }) + word(X, 110, 'this solution adds', { at: 'start' }) + terms(q.value).map((t, i) => word(X, 134 + 22 * i, t, { at: 'start', big: true })).join('');
    if (q) { const L = all(on.length), i0 = me(), yes = L.filter(m => part(n, m).value).length, total = FortyTwo.tableaux(on.length, n).toLocaleString('en-US'); s += word(180, 214, yes === 1 ? `The only solution adds ${total}` : `All ${yes} solutions together: ${total}`, { c: INK }) + L.map((m, i) => { const a = shape(place(i, L.length), 9, n), v = part(n, m).value, c = i === i0 ? GOLD : SOFT; return area(a, i === i0 ? GOLD : 'none', { fillOpacity: .25, stroke: c, strokeWidth: i === i0 ? 1.8 : 1, strokeDasharray: v ? 'none' : '2 2' }) + m.map(j => dot(a[j], 2.3, v ? GOLD : SOFT)).join(''); }).join(''); }
    for (let m = FEW; m <= MANY; m++) { const p = CHIP(m); s += (m === n ? dot([p[0], p[1] - 4.5], 13, 'none', { stroke: INK, strokeWidth: 1.8 }) : '') + word(p[0], p[1], m, { c: m === n ? INK : SOFT }); } return s + word(180, 296, 'number of corners');
  }

  function draw() {
    const q = any && good() && part(n, on); show(any ? free() : seven(), any ? (!q ? (on.length < 2 ? 'Too few corners' : 'Too many corners') : q.value ? 'Adds ' + terms(q.value).join(' ') : 'The sum is zero: no solution') : chose ? `Diagram ${one + 1} of 42 counts one` : !closed ? (FortyTwo.push(N, turns) ? 'The walk does not close' : 'Marks meet here. Move the dot on.') : found.size === 3 ? TURNS[closed] + '. All three closed' : TURNS[closed] + ': the walk closes', any ? 'Next choice' : 'Next walk', any ? 'Back to the walk' : 'Mark corners');
  }
  const set = t => { chose = false; turns = clamp(t, LOW, HIGH); const k = Math.round(turns); closed = Math.abs(turns - k) < .012 ? k : 0; if (closed) turns = k; if (closed && !found.has(k)) { found.add(k); fill.glide([full], [sum()], v => { full = v[0]; draw(); }, 900); } draw(); }, pass = t => { chose = false; closed = 0; turns = t; draw(); };
  const go = (t, ms) => slide.glide([turns], [t], v => pass(v[0]), ms || 500 + 900 * Math.abs(t - turns), () => set(t)), pick = i => { one = (i % 42 + 42) % 42; chose = true; draw(); }, under = p => clamp(Math.round((p[0] - 19) / 24.75), 0, 13) + 14 * clamp(Math.round((p[1] - 204) / 24.5), 0, 2);
  const mark = m => { on = m.slice().sort((a, b) => a - b); const from = glow; slide.glide(from, lit(on), v => { glow = v; draw(); }, 260); }, toggle = j => { spot = j; mark(on.includes(j) ? on.filter(i => i !== j) : [...on, j]); }, many = m => { m = clamp(m, FEW, MANY); if (m === n) return; n = m; spot = 0; glow = lit([]); mark(range(clamp(on.length, 2, n - 2))); }, corner = p => (Math.round(angle(BIG, p) * n / TAU) + n) % n;
  const next = () => { if (!any) return go(Math.floor(turns + 1e-9) % 3 + 1); spot = 0; if (!good()) return mark(range(clamp(on.length, 2, n - 2))); const L = all(on.length); mark(L[(me() + 1) % L.length]); }, other = () => { slide.stop(); any = !any; if (any) { n = N; spot = 0; on = [0, clamp(Math.round(turns), 1, 3)]; glow = lit(on); } draw(); };
  let by = 1; const small = p => { const m = all(on.length).length, to = range(m).map(i => far(place(i, m), p)), d = Math.min(...to); return [to.indexOf(d), d]; };   // the small polygon that is nearest to p, and how near
  Direct.on(svg, {
    grab: p => any ? Math.abs(far(p, BIG) - Q) < 20 : Math.abs(far(p, RING) - R) < 20,
    tap: p => {
      if (!any) return p[1] > 268 ? go(clamp(Math.round((p[0] - 52) / 86) + 1, 1, 3)) : p[1] > 190 ? pick(under(p)) : p[0] < 180 ? pick(one + 1) : next();
      if (p[1] < 200) return p[0] < 205 ? toggle(corner(p)) : next(); if (p[1] > 284) return many(Math.round((p[0] - 60) / 40) + FEW); if (!good()) return next();
      spot = 0; mark(all(on.length)[small(p)[0]]);
    },
    drag: p => {
      if (any && p[1] > 284) return q => many(Math.round((q[0] - 60) / 40) + FEW);
      // Beside the large polygon a drag goes through the choices: the small polygon under the finger, or elsewhere one more for every 14 units to the right.
      if (any && (p[0] >= 205 || p[1] >= 200)) { const L = all(clamp(on.length, 2, n - 2)), from = good() ? me() : -1, hold = good() && small(p)[1] < 14; let i = from; return q => { const j = hold ? small(q)[0] : ((from + Math.round((q[0] - p[0]) / 14)) % L.length + L.length) % L.length; if (j !== i) { i = j; spot = 0; mark(L[i]); } }; }
      if (any) { let j = corner(p); const move = on.includes(j); return q => { const i = corner(q); if (i === j || on.includes(i)) return; spot = i; mark([...on.filter(m => !move || m !== j), i]); j = i; }; }
      if (p[1] > 190 && p[1] < 268) return q => { const i = under(q); if (i !== one || !chose) pick(i); }; if (p[0] < 180) { const from = one; return q => { const i = (from + Math.round((q[0] - p[0]) / 9) + 84) % 42; if (i !== one || !chose) pick(i); }; }
      // The mark under the finger follows it. Mark number j + 1 stands at j steps, and the hollow dot at seven.
      const d = walk(RING, R, turns).map(m => far(m, p)), j = far(at(RING, R, TAU * turns), p) < 18 ? 0 : d.indexOf(Math.min(...d)); by = j && d[j] < 18 ? N / j : 1; let a = angle(RING, p), t = turns;
      return q => { slide.stop(); const b = angle(RING, q), e = b - a; a = b; t = clamp(t + by * (e / TAU - Math.round(e / TAU)), LOW - .3, HIGH + .3); set(t); };
    },
    end: () => { const k = Math.round(turns); if (!any && !chose && !closed && k > 0 && k < 4 && Math.abs(turns - k) < Math.max(.05, .02 * by)) go(k, 200); }
  });
  const side = d => () => { if (any) { spot = (spot + d + n) % n; draw(); } else { slide.stop(); set(Math.round(20 * turns + d) / 20); } }, up = d => () => any ? many(n + d) : pick(one - d);
  keys({ ArrowRight: side(1), ArrowLeft: side(-1), ArrowUp: up(1), ArrowDown: up(-1), Enter: () => any ? toggle(spot) : next() });
  btns[0].addEventListener('click', next); btns[1].addEventListener('click', other); out.style.flex = '1 0 100%'; [8.4, 10.8].forEach((w, i) => { btns[i].style.minWidth = w + 'em'; btns[i].style.justifyContent = 'center'; });   // the buttons stay where they are, whatever the line and the labels say
  draw();
})();
