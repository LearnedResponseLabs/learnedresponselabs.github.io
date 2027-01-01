// Live picture for "How many folds connect the disks?": the reader lays a straight road between two places of a map. Below it the road is unrolled, and one line follows each disk. Where two gold lines meet, two disks have become
// the same: a fold. Around a fold the two trade places. All disks are followed on the page. Uses butterfly-core.js, butterfly-data.js and butterfly-maps.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, out, btns, BLUE, GOLD, INK, SOFT, PAPER, line, dot, box, area, curve, word, clamp, keys, glider } = Pic, slide = glider(), turn = glider();
  const X0 = 30, X1 = 306, X = x => X0 + (X1 - X0) * x, ROUND = { strokeLinecap: 'round' }, far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), f1 = v => v.toFixed(1);
  // The two levels. at and back go between the map and the drawing. stack: the order of the gold disks where each has a row of its own. others: roads to start from.
  const LEVELS = [
    { key: 'six', scale: 113, mid: [180, 90], foot: 176, top: 198, low: 334, road: 360, step: .03, off: .012, best: [[-1, -.25], [1, -.25]], others: [[[-1.12, .12], [.3, -.4]], [[-.95, -.35], [.02, .55]], [[-.6, -.5], [1.1, .12]], [[-1.1, 0], [0, .5]]] },
    { key: 'seven', scale: 40, mid: [180, 56], foot: 202, top: 225, low: 346, road: 366, step: .08, off: .025, best: [[0, -2.8], [0, 2.8]], others: [[[-.5, -2.4], [-1.3, 1.9]], [[0, -2.8], [-2.9, .5]], [[-1.2, -2], [.85, .1]]], stack: [1, 2, 9, 8, 7, 6, 3, 5, 10, 0] }
  ].map((v, k) => {
    const d = FoldsData[v.key], m = FoldsMaps[v.key], z = v.scale, [x, y] = v.mid, at = k ? ([s, t]) => [x + z * t, y - z * s] : ([s, t]) => [x + z * s, y - z * t], back = k ? ([p, q]) => [(y - q) / z, (p - x) / z] : ([p, q]) => [(p - x) / z, (y - q) / z];
    const places = c => Array.from({ length: c.length / 2 }, (_, i) => [c[2 * i] / m.unit, c[2 * i + 1] / m.unit]), path = cs => cs.map(c => 'M' + c.map(p => at(p).map(f1).join(' ')).join('L') + 'Z').join(''), gray = m.dim.map(r => r.map(places)), hull = m.hull.map(p => p.map(a => a / m.unit));
    return { ...v, d, at, back, gray: gray[0], hull, facets: m.facets, solve: Folds.level(d), ids: v.stack || d.disks.map((_, i) => i).filter(i => i !== d.ordered), next: 0,
      map: `<defs><clipPath id="hull"><path d="${path([hull])}"/></clipPath></defs><g clip-path="url(#hull)">` + gray.map(r => `<path d="${path(r)}" fill="${SOFT}" fill-opacity=".2" fill-rule="evenodd" stroke="${SOFT}" stroke-width=".6"/>`).join('') + '</g>' + area(hull.map(at), 'none', { stroke: SOFT, strokeWidth: 1.2 }) };
  });
  // The state: the two ends of the road, the disks at the first end, their course, the end that the keys move, a disk that the reader has chosen, and two disks that are trading places.
  let level, ends, disks, course, tip = 1, chosen = null, trade = null;
  const tell = s => { if (out.textContent !== s) out.textContent = s; }, label = (i, s) => { if (btns[i].textContent !== s) btns[i].textContent = s; };
  // The closest place where a road may end: inside the map, and at least a hair away from the gray, so that all disks are real there. feet: the closest point on every piece of the outline of the gray, with its distance.
  const same = (p, q) => !!q && p[0] === q[0] && p[1] === q[1], odd = (p, c) => { let r = false; c.forEach(([a, b], i) => { const [x, y] = c[(i || c.length) - 1]; if (b > p[1] !== y > p[1] && p[0] < (x - a) * (p[1] - b) / (y - b) + a) r = !r; }); return r; };
  const edge = (p, f) => f[0] + f[1] * p[0] + f[2] * p[1] - level.off, free = p => level.facets.every(f => edge(p, f) > -1e-9) && !level.gray.reduce((r, c) => r !== odd(p, c), false);
  const feet = p => level.gray.flatMap(c => c.map((a, i) => { const b = c[(i + 1) % c.length], u = [b[0] - a[0], b[1] - a[1]], t = clamp(((p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1]) / (u[0] ** 2 + u[1] ** 2), 0, 1), q = [a[0] + t * u[0], a[1] + t * u[1]]; return [far(p, q), q]; })), good = p => free(p) && feet(p).every(([d]) => d > .9 * level.off);
  // Places along the whole shore of the gray and of the map, close together. One of them is the closest where two outlines meet and no foot will do.
  const shore = () => level.shore ||= [...level.gray, level.hull].flatMap(c => c.flatMap((a, i) => { const b = c[(i + 1) % c.length], l = far(a, b), n = Math.ceil(l / level.off / 2), u = level.off * (b[0] - a[0]) / l, w = level.off * (b[1] - a[1]) / l; return Array.from({ length: n }, (_, k) => [1.01, -1.01].map(s => Pic.mix(a, b, (k + .5) / n).map((x, i) => x + s * [-w, u][i]))).flat(); })).filter(good);
  function near(w) {
    let p = w; for (let n = 0; n < 40; n++) { const f = level.facets.reduce((f, g) => edge(p, g) < edge(p, f) ? g : f), e = edge(p, f); if (e >= 0) break; p = [p[0] - e * f[1], p[1] - e * f[2]]; } if (good(p)) return p;
    const side = free(p) ? [-1, 1] : [1, -1], other = closest(shore(), q => far(q, w))[1]; for (const [d, q] of feet(p).sort((a, b) => a[0] - b[0])) for (const s of side) { const r = d > 1e-9 ? [0, 1].map(i => q[i] + s * level.off * (q[i] - p[i]) / d) : [q[0], q[1] + s * level.off]; if (good(r)) return far(r, w) < far(other, w) ? r : other; } return other;
  }
  // Lays the road from a to b. If a disk cannot be followed, as on a road that runs exactly through the middle of the map, the end b moves by a hair.
  function lay(a, b, quick) {
    const S = level.solve, real = U => U && S.partners(U).every((j, i) => j === i), N = quick ? 60 : 160, U = disks && same(a, ends[0]) ? disks : S.go(level.d.home, a, S.home); if (!real(U)) return false;
    for (const e of [0, 1, -1, 3, -3, 9]) { const q = e ? [b[0] + e * 7e-5, b[1] + e * 5e-5] : b, c = S.course(a, q, U, N, quick); if (c && real(c.spots[c.spots.length - 1].W)) { ends = [a, q]; disks = U; course = c; return true; } } return false;
  }
  // Six particles: the height of a line comes from the true place of its disk, seen from the ordered one, which is infinitely far away.
  function height(W, i) { const [a, b, c, d] = W[i], [e, f, g, h] = W[level.d.ordered], n = [a * e - b * f, a * f + b * e], q = [c * e - d * f - g * a + h * b, c * f + d * e - g * b - h * a]; return level.low - (level.low - level.top) * (.5 + Math.atan(3 * (n[0] * q[0] + n[1] * q[1]) / (q[0] ** 2 + q[1] ** 2)) / Math.PI); }
  // Numbers that are at least `gap` apart, each as close to its line as that allows.
  function spread(list, gap, lo, hi) { const o = list.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y); for (let n = 0; n < 50; n++) { o.slice(1).forEach((q, i) => { const p = o[i], e = (gap - q.y + p.y) / 2; if (e > 0) { p.y -= e; q.y += e; } }); o.forEach(q => { q.y = clamp(q.y, lo, hi); }); } const r = []; o.forEach(q => { r[q.i] = q.y; }); return r; }
  // What belongs to a road and does not change while two disks trade places: the heights of the lines at both ends, the names, the links and their groups.
  let facts;
  function learn() {
    const { ids, top, low, stack, solve } = level, E = course.events, P = course.spots, pairs = [...new Map(E.map(({ i, j }) => [Math.min(i, j) + ' ' + Math.max(i, j), [i, j]])).values()], place = stack && neat(pairs);
    const H = stack ? null : P.map(p => ids.map(i => height(p.W, i))), row = ids.map(i => stack && top + (low - top) * place.indexOf(i) / (ids.length - 1)), left = H ? H[0] : row, right = H ? H[P.length - 1] : row, order = ids.map((_, k) => k).sort((a, b) => left[a] - left[b]), g = Folds.groups(solve.D, pairs), size = ids.map(i => ids.filter(j => g[j] === g[i]).length);
    facts = { H, row, left: spread(left, 12, top, low + 4), right: spread(right, 12, top, low + 4), name: ids.map((_, k) => order.indexOf(k) + 1), pairs, g, most: Math.max(...size), strokes: stack ? brackets(row) : lines(H) };
  }
  // The order of the rows for seven particles: from the usual one, a row moves to another place as long as that makes the arcs shorter. So linked disks lie close together.
  function neat(pairs) {
    const long = o => pairs.reduce((s, [i, j]) => s + Math.abs(o.indexOf(i) - o.indexOf(j)), 0); let o = level.stack, now = long(o);
    for (;;) { let best = null; for (let p = 0; p < o.length; p++) for (let q = 0; q < o.length; q++) if (p !== q) { const r = o.slice(); r.splice(q, 0, ...r.splice(p, 1)); const l = long(r); if (l < now) { now = l; best = r; } } if (!best) return o; o = best; }
  }
  // The lines of the disks for six particles, where they are real, and in between the real part of the complex pair.
  function lines(H) {
    const { ids } = level, P = course.spots, E = course.events, all = [];
    ids.forEach((i, k) => { let run = [], real = true; const end = () => { if (run.length > 1) all.push({ i, run, real }); };
      P.forEach((p, q) => { const now = p.m[i] === i; if (now !== real) { const e = E.find(e => (e.i === i || e.j === i) && e.x >= P[q - 1].x && e.x <= p.x), o = ids.indexOf(e.i === i ? e.j : e.i), h = H[now ? q : q - 1], z = [X(e.x), (h[k] + h[o]) / 2]; run.push(z); end(); run = [z]; real = now; } run.push([X(p.x), H[q][k]]); }); end(); });
    return all;
  }
  // The rows for seven particles. Two rows end or begin together in a bracket.
  function brackets(row) {
    const { ids } = level, E = course.events, all = [], own = i => E.filter(e => e.i === i || e.j === i), room = (i, e) => { const o = own(i), k = o.indexOf(e); return Math.min(e.x - (k ? o[k - 1].x : 0), (k + 1 < o.length ? o[k + 1].x : 1) - e.x) * (X1 - X0) / 2; };
    E.forEach(e => { e.round = Math.min(4.5, room(e.i, e), room(e.j, e)); });
    ids.forEach((i, k) => { let from = X0, real = true; for (const e of own(i)) { const x = X(e.x) + (e.out ? -1 : 1) * e.round; if (e.out) all.push({ i, run: [[from, row[k]], [x, row[k]]], real: true }); from = x; real = !e.out; } if (real) all.push({ i, run: [[from, row[k]], [X1, row[k]]], real: true }); });
    E.forEach(e => { const [p, q] = [e.i, e.j].map(i => row[ids.indexOf(i)]).sort((a, b) => a - b), x = X(e.x), z = x + (e.out ? -1 : 1) * e.round; all.push({ i: e.i, run: [[z, p], [z + .7 * (x - z), p + .9], [x, p + 4], [x, q - 4], [z + .7 * (x - z), q - .9], [z, q]], real: true, fold: e }); }); return all;
  }
  const middle = e => { const { ids } = level, { H } = facts, k = course.spots.findIndex(p => p.x >= e.x), h = H[e.out ? k - 1 : k]; return [X(e.x), (h[ids.indexOf(e.i)] + h[ids.indexOf(e.j)]) / 2]; };
  function draw() {
    const { at, ids, top, low, road, map, stack } = level, A = at(ends[0]), B = at(ends[1]), E = course.events, n = ids.length, { left, right, name, pairs, g, most, strokes } = facts, along = x => [A[0] + x * (B[0] - A[0]), A[1] + x * (B[1] - A[1])];
    const lit = i => trade ? trade.e.i === i || trade.e.j === i : chosen === null || g[i] === g[chosen], pale = i => lit(i) ? {} : { opacity: .25 }, mark = (p, e) => dot(p, trade && trade.e === e ? 5.5 : 3.6, GOLD, { stroke: PAPER, strokeWidth: 1.2 }), end = (p, i) => dot(p, 9, INK, { stroke: PAPER, strokeWidth: 2 }) + word(p[0], p[1] + 4.5, 'AB'[i], { c: PAPER });
    let s = line(A, B, PAPER, 6, ROUND) + line(A, B, INK, 2.4, ROUND) + E.map(e => mark(along(e.x), e)).join('') + end(A, 0) + end(B, 1) + Direct.grip([A, B][tip], 15);
    // The road unrolled. Where disks are complex the ground is gray, as on the map.
    let open = 0, from = 0; [...E, { x: 1 }].forEach(e => { for (let k = 0; k < open; k++) s += box(X(from), top - 6, X(e.x) - X(from), low - top + 12, SOFT, { fillOpacity: .2 }); from = e.x; open += e.out ? 1 : -1; });
    s += line([X0, top - 16], [X1, top - 16], BLUE, 2.4, ROUND) + strokes.map(({ i, run, real, fold }) => real ? curve(run, GOLD, stack ? 2.1 : 2.6, trade && fold && fold !== trade.e ? { opacity: .25 } : pale(i)) : curve(run, SOFT, 1.3, { strokeDasharray: '1 4', ...pale(i) })).join('');
    // The names of the disks, and an arc for every two that have met.
    ids.forEach((i, k) => { s += word(X0 - 6, left[k] + 4, name[k], { at: 'end', c: lit(i) ? INK : '' }); if (!stack) s += word(X1 + 5, right[k] + 4, name[k], { at: 'start', c: lit(i) ? INK : '' }); });
    const bx = X1 + (stack ? 4 : 16); pairs.forEach(([i, j]) => { const p = right[ids.indexOf(i)], q = right[ids.indexOf(j)], w = bx + Math.min(42, 7 + .34 * Math.abs(p - q)); s += `<path d="M${bx} ${f1(p)}C${f1(w)} ${f1(p)} ${f1(w)} ${f1(q)} ${bx} ${f1(q)}" fill="none" stroke="${INK}" stroke-width="2"${lit(i) && lit(j) ? '' : ' opacity=".25"'}/>`; });
    // The road below the lines, with its letters beside it, so that no fold hides under them.
    s += E.map(e => line([X(e.x), low + 6], [X(e.x), road], SOFT, 1, { strokeDasharray: '2 3' })).join('') + line([X0, road], [X1, road], INK, 2.4) + E.map(e => mark([X(e.x), road], e)).join('') + end([X0 - 13, road], 0) + end([X1 + 13, road], 1);
    if (trade) s += trade.ways.map((w, i) => { const u = trade.u * (w.length - 1), k = Math.min(w.length - 2, Math.floor(u)), p = Pic.mix(w[k], w[k + 1], u - k); return dot(p, 7.5, i ? PAPER : INK, { stroke: INK, strokeWidth: 2 }); }).join('');
    const all = most === n, called = i => name[ids.indexOf(i)]; if (svg.dataset.map !== level.key) { svg.dataset.map = level.key; svg.innerHTML = map + '<g></g>'; } svg.lastElementChild.innerHTML = s; label(0, all && E.length === 2 * (n - 1) ? 'Another road' : 'A best road'); label(1, stack ? 'Six particles' : 'Seven particles');
    if (trade) tell(`Disks ${[trade.e.i, trade.e.j].map(called).sort((p, q) => p - q).join(' and ')} trade places`);
    else if (chosen === level.d.ordered) tell('The blue disk never meets another');
    else if (chosen !== null) { const o = ids.filter(i => i !== chosen && g[i] === g[chosen]).map(called).sort((p, q) => p - q); tell(`Disk ${called(chosen)} is linked with ` + (!o.length ? 'no other' : o.length === n - 1 && n > 3 ? 'all others' : o.length > 4 ? `${o.length} others` : o.join(', ').replace(/, (\d+)$/, ' and $1'))); }
    else tell(`Folds: ${E.length}. ` + (all ? stack ? 'All ten linked' : 'All three linked' : most === 1 ? 'No two linked' : stack ? `The largest group has ${most} of 10` : 'Two linked, one alone'));
  }
  function move(a, b, quick) { const p = same(a, ends[0]) ? a : near(a), q = same(b, ends[1]) ? b : near(b); if (!p || !q || far(p, q) * level.scale < 24 || !lay(p, q, quick)) return false; chosen = trade = null; turn.stop(); learn(); draw(); return true; }
  const go = (to, ms = 800) => { const t = to.flat(); slide.glide(ends.flat(), t, u => move([u[0], u[1]], [u[2], u[3]], u !== t), ms); };
  const open = v => { slide.stop(); turn.stop(); level = v; disks = null; chosen = trade = null; tip = 1; ends = null; if (lay(...(v.stack ? v.best : v.others[0]))) { learn(); draw(); } };
  // Two disks go once around the fold where they meet and come back exchanged. For six particles the dots show the true places, for seven they run along the rows.
  function swap(e) {
    slide.stop(); const { ids, stack, solve } = level, E = course.events, k = E.indexOf(e), room = Math.min(e.x - (k ? E[k - 1].x : 0), (E[k + 1]?.x ?? 1) - e.x), two = [e.i, e.j]; let ways;
    if (stack) { const [a, b] = two.map(i => facts.row[ids.indexOf(i)]), w = e.out ? -1 : 1, [z, x] = [22, 2].map(d => clamp(X(e.x) + w * d, X0 + 9, X1 - 9)), one = (p, q) => [[z, p], [x, p], [x, q], [z, q]]; ways = [one(a, b), one(b, a)].map(smooth); }
    else { const list = solve.round(...ends, course, e, Math.min(.07, .6 * room)); if (!list) return; ways = two.map(i => list.map(({ at, W }) => [X(at[0]), height(W, i)])); }
    chosen = null; trade = { e, ways, u: 0 }; draw(); turn.glide([0], [1], u => { trade.u = (1 - Math.cos(Math.PI * (1 - Math.cbrt(1 - u[0])))) / 2; draw(); }, 1700);
  }
  // A way in equal steps.
  function smooth(w) { const L = [0]; w.forEach((p, i) => { if (i) L.push(L[i - 1] + far(p, w[i - 1])); }); const n = 30; return Array.from({ length: n + 1 }, (_, k) => { const d = L[L.length - 1] * k / n, i = Math.max(1, L.findIndex(l => l >= d - 1e-9)); return Pic.mix(w[i - 1], w[i], (d - L[i - 1]) / (L[i] - L[i - 1] || 1)); }); }
  const spot = e => { const [a, b] = ends.map(level.at); return [a[0] + e.x * (b[0] - a[0]), a[1] + e.x * (b[1] - a[1])]; }, closest = (list, d) => list.reduce((r, v, i) => d(v) < r[0] ? [d(v), v] : r, [1e9, null]), nearer = p => { const [a, b] = ends.map(e => far(level.at(e), p)); return a < b ? 0 : 1; };
  const off = (p, run) => Math.min(...run.slice(1).map((b, i) => Direct.gap(p, run[i], b))), pick = p => p[1] < level.top - 10 ? level.d.ordered : closest(facts.strokes.filter(s => s.real), s => off(p, s.run))[1].i;
  const fold = (p, reach) => { const at = e => level.stack ? off(p, facts.strokes.find(s => s.fold === e).run) : far(p, middle(e)), [d, e] = closest(course.events, e => Math.min(far(p, spot(e)), far(p, [X(e.x), level.road]), at(e))); return d < reach ? e : null; };
  Direct.on(svg, {
    grab: p => ends.some(e => far(level.at(e), p) < 24),
    tap: p => { const d = Math.min(...ends.map(e => far(level.at(e), p))), e = d > 13 && fold(p, p[1] < level.foot ? 9 : 14); if (e) return swap(e); if (p[1] < level.foot) { tip = nearer(p); const q = near(level.back(p)); if (q) go(ends.map((e, i) => i === tip ? q : e), 500); return; } const i = pick(p); slide.stop(); turn.stop(); trade = null; chosen = chosen === i ? null : i; draw(); },
    // A drag on the map moves the nearer end, as if the finger were on it. Below the map it chooses the line under the finger.
    drag: p => { if (p[1] >= level.foot) return q => { const i = pick(q); if (i !== chosen || trade) { turn.stop(); trade = null; chosen = i; draw(); } }; const i = nearer(p), e = level.at(ends[i]); return q => { slide.stop(); tip = i; const z = [e[0] + q[0] - p[0], e[1] + q[1] - p[1]], m = level.back(z); move(...ends.map((w, k) => k === i ? m : w), true); }; },
    end: () => { if (chosen === null && !trade) move(...ends); }
  });
  // The arrow keys move one end, and over the gray in one step if they have to.
  const step = (x, y) => () => { slide.stop(); const o = level.at(ends[tip]); for (let n = 1; n < 60; n++) { const d = n * level.step * level.scale, q = near(level.back([o[0] + x * d, o[1] + y * d])), z = q && level.at(q); if (z && (z[0] - o[0]) * x + (z[1] - o[1]) * y > .5 * level.step * level.scale) { move(...ends.map((w, i) => i === tip ? q : w)); return; } } };
  // The next fold, for hands that cannot tap one.
  const next = () => { const k = trade ? course.events.indexOf(trade.e) + 1 : 0; if (!trade) { slide.stop(); move(...ends); } const E = course.events; if (E.length) swap(E[k % E.length]); };
  keys({ ArrowRight: step(1, 0), ArrowLeft: step(-1, 0), ArrowUp: step(0, -1), ArrowDown: step(0, 1), Enter: () => { tip = 1 - tip; draw(); }, f: next, F: next });
  out.style.flex = '1 0 100%'; [8.6, 9.8].forEach((w, i) => { btns[i].style.minWidth = w + 'em'; btns[i].style.justifyContent = 'center'; });
  btns[0].addEventListener('click', () => { const v = level; if (btns[0].textContent === 'A best road') go(v.best); else go(v.others[v.next = (v.next + 1) % v.others.length]); }); btns[1].addEventListener('click', () => open(level === LEVELS[0] ? LEVELS[1] : LEVELS[0])); open(LEVELS[0]);
})();
