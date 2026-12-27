// Live picture for "Four Laws of a Folded Sheet": a critical sheet that turns into a spiral, and its four laws as four flowers. Pulling an inner corner keeps the
// outline, the sheet still folds flat, but no law is left. Mathematics in laws-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { btns, BLUE, GOLD, INK, SOFT, PAPER, line, dot, area, curve, word, show, rail, sweep, clamp, mix, glide, stop, keys } = Pic, L = Laws, AT = [180, 150], R = 134, FLAT = 100, RAIL = 334, QMAX = .5, NEAR = 5;
  const steps = [1, 1.2, .85, 1.1, .9, 1.15, .95, 1.1, .8, 1.05], sum = steps.reduce((a, b) => a + b); let c = 0; const T0 = steps.map(x => (c += x / sum * L.TAU));
  const C = [...L.rim, ...'12349 16789 23469 01689 13469 46789 01469 01349 01679 12346 14679 01389 34679 01369 45679 34569'.split(' ').map(L.mask)], P = L.panels(C), inner = C.filter(S => !L.rim.includes(S));
  // t and q give the spiral. pull: a hand pulls the inner corner S by d, in units of the drawing, on the open or on the folded sheet. X is the sheet that comes out. The sheets with the same outline are only computed when they are needed.
  let t = T0, q = .3, open = 1, pull = null, law = -1, path = null, fresh = true, family = null, laws, view, X = null, was = null, pick = L.mask('01469');
  // Where the drawing stands: the smallest circle around the outline, for the open and for the folded sheet, and the turn of the folded one that brings it closest to the open one.
  function around(z) { let c = [0, 1].map(i => z.reduce((s, p) => s + p[i], 0) / z.length); for (let i = 1; i < 400; i++) { const far = z.reduce((a, p) => Math.hypot(...L.sub(p, c)) > Math.hypot(...L.sub(a, c)) ? p : a); c = c.map((x, j) => x + (far[j] - x) / (i + 1)); } return [c, Math.max(...z.map(p => Math.hypot(...L.sub(p, c))))]; }
  function frame() { const p = C.map(S => [L.open(S, t, q), L.folded(S, t, q)]), [a, r] = around(p.slice(0, 10).map(z => z[0])), [b, s] = around(p.map(z => z[1])); let w = [0, 0]; for (const [x, y] of p) { const u = L.sub(x, a), v = L.sub(y, b); w = L.add(w, L.mul(u, [v[0], -v[1]])); } const m = Math.hypot(...w); return { a, r, b, s, w: [w[0] / m, w[1] / m] }; }
  const glideTo = (v, u, z) => { const o = {}; for (const k in v) o[k] = Array.isArray(v[k]) ? mix(v[k], u[k], z) : v[k] + (u[k] - v[k]) * z; return o; };
  // A place on the drawing. On the way between folded and open, one sees a shadow of the sheet, which moves through four dimensions.
  const see = (v = view, o = open) => { const h = o * Math.PI / 2, s = Math.sin(h), c = Math.cos(h), z = c * c * FLAT / v.s + s * s * R / v.r, lean = .7 * Math.sin(Math.PI * o); return ([x, y]) => { const u = L.sub(x, v.a), w = L.mul(v.w, L.sub(y, v.b)), a = c * c * w[0] + s * s * u[0], b = c * c * w[1] + s * s * u[1], d = s * c * (.8 * (w[0] - u[0]) - .6 * (w[1] - u[1])); return [AT[0] + z * a, AT[1] - z * (Math.cos(lean) * b + Math.sin(lean) * d)]; }; };
  const sheet = () => family || (family = L.sheet(t, q, C)), places = (S = C) => X ? sheet().corners(X, S) : S.map(s => [L.open(s, t, q), L.folded(s, t, q)]), broken = () => !!X;
  function build(newView = true) { family = X = was = null; laws = L.waves(t, q); if (newView) view = frame(); settle(); }
  // The hand's way from its last place is cut into short pieces, so that the sheet follows without a jump.
  function settle() {
    if (!pull || Math.hypot(...pull.d) < NEAR) { X = was = null; return; }
    const { S, d, side } = pull, eye = see(view, side), p = eye([L.open(S, t, q), L.folded(S, t, q)]); if (!was || was.S !== S || was.side !== side) { X = sheet().X0; was = { S, side, d: [0, 0] }; } else if (!X) X = sheet().X0;
    const from = was.d, n = Math.max(1, Math.ceil(Math.hypot(...L.sub(d, from)) / 9)); for (let i = 1; i <= n; i++) X = sheet().follow(S, L.add(p, mix(from, d, i / n)), eye, X, i < n ? 5 : 12); was.d = d;
    if (Math.hypot(...L.sub(eye(sheet().corners(X, [S])[0]), p)) < 2) X = null;   // seven of the inner corners can only slide along one crease, and a pull across it moves nothing
  }
  // How much the labels of a corner stretch the sheet there, compared with the middle of all corners.
  const size = S => { let w = 1, all = 0; for (const T of C) all += Math.log(L.stretch(T, t, q)) / C.length; w = L.stretch(S, t, q) / Math.exp(all); return clamp(5.2 * w ** .6, 1.9, 7); };
  // Each label turns and stretches the sheet around the center. For the critical sheet it shifts the sheet instead. Five labels, one after the other, lead from the start to a corner.
  function way(eye) {
    let art = '', at = [[0, 0], [1, 0]], b = at; const spots = [eye(at)], center = q > .02 && eye([[-1 / q, 0], [0, 0]]);
    // A label stands beside the middle of its step, on the side with more room: away from the joints, from the steps and from the other labels.
    const joints = [eye(b)], middles = path.order.map(i => { const u = L.at(t[i]), m = eye(L.act(b, u, q, .5)); b = L.act(b, u, q, 1); joints.push(eye(b)); return m; }), names = [], gap = (p, z) => Math.hypot(p[0] - z[0], p[1] - z[1]);
    const room = p => Math.min(3, p[0] - 9, 351 - p[0], p[1] - 9, 312 - p[1], ...joints.map((z, i) => gap(p, z) - (i < 5 ? 11 : 15)), ...middles.map(z => gap(p, z) - 10), ...names.map(z => gap(p, z) - 15));
    for (const [m, z] of middles.entries()) { const d = L.sub(joints[m + 1], joints[m]), r = Math.hypot(...d) || 1; names.push([12, -12, 16, -16, 21, -21].map(s => [z[0] - s * d[1] / r, z[1] + s * d[0] / r]).reduce((a, p) => room(p) > room(a) + .01 ? p : a)); }
    for (const [m, i] of path.order.entries()) { const part = clamp(path.far - m, 0, 1); if (!part) break; const u = L.at(t[i]), arc = Array.from({ length: 13 }, (_, j) => eye(L.act(at, u, q, part * j / 12))); at = L.act(at, u, q, part); spots.push(eye(at)); art += curve(arc, PAPER, 7, { strokeOpacity: .85 }) + curve(arc, INK, 2.8); }
    if (center && open > .5 && center[0] > 4) art = spots.map(z => line(center, z, INK, 1, { strokeOpacity: .3 })).join('') + art;
    art += spots.slice(1, -1).map(z => dot(z, 3, INK)).join('') + dot(spots[0], 5, PAPER, { stroke: INK, strokeWidth: 2.4 }) + dot(spots[spots.length - 1], 7.5, INK, { stroke: PAPER, strokeWidth: 1.5 }) + names.map((z, m) => path.far - m > .5 ? word(z[0], z[1] + 5, path.order[m] + 1, { halo: true, c: INK }) : '').join('');
    if (center && center[0] > 14 && center[1] > 8) art += line([center[0] - 6, center[1]], [center[0] + 6, center[1]], INK, 2) + line([center[0], center[1] - 6], [center[0], center[1] + 6], INK, 2) + word(center[0] + 1, center[1] + 20, 'center', { halo: true });
    return art;
  }
  // A flower: one petal for each label, in its direction on the circle. The length is the number that the law gives to the label.
  const HOME = [[34, 34], [326, 34], [34, 250], [326, 250]];
  function flower(i, off) { const [x, y] = HOME[i], v = laws[i], big = Math.max(...v.map(Math.abs)), ok = !X, o = ok ? 1 : .22 + .5 * Math.exp(-off); let art = `<circle cx="${x}" cy="${y}" r="27" fill="${i === law ? GOLD : PAPER}" fill-opacity="${i === law ? .22 : 1}" stroke="${ok ? GOLD : SOFT}" stroke-width="${i === law ? 2.5 : 1.3}"${ok ? '' : ' stroke-dasharray="3 4"'}/>`;
    v.forEach((a, j) => { const r = 5 + 17 * Math.abs(a) / big, u = [Math.cos(t[j]), -Math.sin(t[j])], w = .5 + 3 * Math.abs(a) / big, tip = [x + r * u[0], y + r * u[1]]; art += area([[x, y], [tip[0] - w * u[1], tip[1] + w * u[0]], [tip[0] + 1.4 * w * u[0], tip[1] + 1.4 * w * u[1]], [tip[0] + w * u[1], tip[1] - w * u[0]]], !ok ? SOFT : a > 0 ? GOLD : BLUE, { fillOpacity: o, stroke: !ok ? SOFT : a > 0 ? GOLD : BLUE, strokeOpacity: o, strokeWidth: 1, strokeLinejoin: 'round' }); }); return art + word(x, y + 43, `law ${i + 1}`); }
  function draw() {
    const eye = see(), at = new Map(C.map((S, i) => [S, null])), pos = places().map(eye), off = X ? sheet().broken(X) : [0, 0, 0, 0]; C.forEach((S, i) => at.set(S, pos[i])); let art = '';
    for (const p of [...P].sort((a, b) => b.light - a.light)) art += area(p.corners.map(S => at.get(S)), BLUE, { fillOpacity: (p.light ? .1 : .4) * (.35 + .65 * open), stroke: INK, strokeWidth: 1, strokeOpacity: .6, strokeLinejoin: 'round' });
    if (law >= 0) { const v = laws[law], big = Math.max(...v) - Math.min(...v), done = new Set(); for (const p of P) p.labels.forEach((a, i) => { const j = (i + 1) % p.labels.length, b = p.labels[j], A = p.corners[i], B = p.corners[j], id = Math.min(A, B) + ' ' + Math.max(A, B); if (done.has(id)) return; done.add(id); art += line(at.get(A), at.get(B), X ? SOFT : GOLD, .4 + 6.5 * Math.abs(v[b] - v[a]) / big, { strokeLinecap: 'round' }); }); }
    art += curve([...L.rim, L.rim[0]].map(S => at.get(S)), INK, 1.8); for (const S of C) { const r = size(S); art += L.rim.includes(S) ? dot(at.get(S), Math.max(2.4, .75 * r), INK) : dot(at.get(S), r, GOLD, { stroke: PAPER, strokeWidth: Math.min(1.4, .3 * r) }); }
    if (path) art += way(eye);
    HOME.forEach((_, i) => { art += flower(i, off[i]); });
    const no = broken(), n = no ? sheet().left(X) : 4, flat = open < .5, said = path ? path.far < 5 ? (q === 0 ? 'One step for each of five labels' : 'One turn for each of five labels') : path.again ? 'Another order, the same end' : q === 0 ? 'Five steps lead to this corner' : 'Five turns lead to this corner' : no ? (n ? `${n === 1 ? '1 law is' : n + ' laws are'} left` : flat ? 'Folded flat, but no law is left' : 'Same outline, but no law is left') : law >= 0 ? flat ? `Folded flat, and law ${law + 1} still holds` : `Law ${law + 1}: thicker creases, more charge` : flat ? 'Folded flat, with four laws' : q === 0 ? 'A critical sheet with four laws' : 'A spiral sheet with four laws';
    show(art + rail(RAIL, q / QMAX, [[0, 'critical'], [1, 'spiral']]) + (fresh ? Direct.grip(at.get(pick), 14) : ''), said, open > .5 ? 'Fold it' : 'Open it', no ? 'Restore the laws' : 'Break the laws');
  }
  const act = () => { stop(); fresh = false; if (path) path.far = 5; };
  const near = (p, list, reach) => { const eye = see(), pos = places(list).map(eye); let best = null, d = reach; list.forEach((S, i) => { const e = Math.hypot(...L.sub(pos[i], p)); if (e < d) { d = e; best = { S, o: L.sub(pos[i], p) }; } }); return best; };
  const base = S => see()([L.open(S, t, q), L.folded(S, t, q)]), side = () => open > .5 ? 1 : 0;
  const FAR = 36, move = (S, to) => { const d = L.sub(to, base(S)), r = Math.hypot(...d), s = Math.min(1, FAR / (r || 1)); path = null; pull = { S, side: side(), d: d.map(x => s * x) }; settle(); };
  const go = (S, to, ms = 600) => { act(); path = null; const from = pull && pull.S === S && pull.side === side() ? pull.d : [0, 0]; const r = Math.hypot(...to), s = Math.min(1, FAR / (r || 1)); glide(from, to.map(x => s * x), d => { pull = { S, side: side(), d }; settle(); draw(); }, ms); };
  const restore = then => { act(); if (!pull) return then && then(); const { S, d, side } = pull; glide(d, [0, 0], e => { pull = { S, side, d: e }; settle(); draw(); }, 600, () => { pull = null; if (then) then(); }); };
  // Five labels in their order around the circle, beginning after the widest gap.
  const around10 = b => { const gap = i => (b[i] - b[(i + b.length - 1) % b.length] + L.n) % L.n, i = b.map((_, i) => i).reduce((a, i) => gap(i) > gap(a) ? i : a, 0); return [...b.slice(i), ...b.slice(0, i)]; };
  // The path to a corner, and with a second tap the same labels in another order.
  function lead(S) { act(); const again = !!path && path.S === S, order = around10(L.bits(S)); if (again) { const was = path.order.join(); do for (let i = 4; i; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; } while (order.join() === was); } restore(() => { law = -1; path = { S, order, again, far: 0 }; glide([0], [5], v => { path.far = v[0]; draw(); }, 1500); }); }
  const inside = p => Math.hypot(...L.sub(p, AT)) < (open > .5 ? R : FLAT) + 4;
  sweep(RAIL, () => q / QMAX, v => { fresh = false; q = v < .02 ? 0 : QMAX * v; build(); draw(); }, {
    hold: p => !!near(p, C, 14), enter: () => btns[0].onclick(),
    other: p => { const h = near(p, C, 24); if (!h) return null; const { S, o } = h; if (!L.rim.includes(S)) return z => { fresh = false; move(S, L.add(z, o)); draw(); };
      const fixed = view, eye = see(fixed), put = (t, S) => eye([L.open(S, t, q), L.folded(S, t, q)]), fits = t => C.map(S => put(t, S)).every(([x, y]) => x > 8 && x < 352 && y > 8 && y < 304);
      return z => { fresh = false; pull = null; const from = put(t, S); for (const part of [1, .5, .2]) { const T = L.turn(t, q, S, mix(from, L.add(z, o), part), eye); if (fits(T)) { t = T; break; } } view = fixed; build(false); draw(); }; },
    end: () => { const u = view, v = frame(); if (Math.hypot(...L.sub(u.a, v.a)) + Math.abs(u.r - v.r) > 1e-6) glide([0], [1], z => { view = glideTo(u, v, z[0]); settle(); draw(); }, 400); },
    tap: p => { const f = HOME.findIndex(h => Math.hypot(...L.sub(h, p)) < 34); if (f >= 0) { act(); path = null; law = law === f ? -1 : f; draw(); return; } const s = near(p, C, 13); if (s) return lead(s.S); if (!inside(p)) return false; const h = near(p, inner, 999); go(h.S, L.sub(p, base(h.S))); },
  });
  const pulls = [['01469', 34, -20], ['14679', -28, 24], ['01349', 26, 26], ['13469', -30, -18]]; let turn = 0;
  if (Pic.out.style) Pic.out.style.flexBasis = '100%';   // the buttons stay below the line, however short it is
  btns[0].onclick = () => { act(); path = null; glide([open], [open > .5 ? 0 : 1], v => { open = v[0]; draw(); }, 1600); };
  btns[1].onclick = () => { if (broken()) return restore(); const [s, x, y] = pulls[turn++ % pulls.length]; go(L.mask(s), [x, y], 700); };
  keys({ ArrowUp: () => { act(); path = null; law = (law + 2) % 5 - 1; draw(); }, ArrowDown: () => { act(); path = null; law = (law + 5) % 5 - 1; draw(); } });
  build(); draw();
})();
