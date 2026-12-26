// Live picture for "The amplituhedron form does not depend on the tiling": a hexagon cut into triangles, and the areas that they stand for.
// SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, out, btns, BLUE, GOLD, INK, PAPER, line, dot, curve, area, word, clamp, mix, show, held, keys, glider } = Pic, M = OneTotal, P = M.POLY, N = P.length;
  const O = [92, 134], R = 80, C = [268, 134], K = 29, VIEW = 90, HOME = [-.13, .16], EDGE = .07, NEAR = .006;
  const at = p => [O[0] + R * p[0], O[1] - R * p[1]], from = q => [(q[0] - O[0]) / R, (O[1] - q[1]) / R], out2 = p => [C[0] + K * p[0], C[1] - K * p[1]], flat = ps => ps.map(out2);
  const move = glider(), turn = glider(), tour = M.tour(N);
  let Y = HOME, cuts = tour.find(c => M.key(c) === '13 15 35'), was = null, u = 1, stop = 0, told = '', later = 0; const seen = new Set([M.key(cuts)]);
  // The line below the picture follows 400 ms after the last change, so that a screen reader says it once for each move. Until then it is faded.
  function tell(s) {
    if (s === told) return;
    const first = !told, now = () => { out.textContent = s; out.style.opacity = ''; };
    told = s; clearTimeout(later); if (first) return now(); out.style.opacity = .4; later = setTimeout(now, 400);
  }
  // Keeps the point a little inside the outer sides, and a hair away from the cuts, where two terms have no value.
  const push = (p, a, b, least, both) => { const v = [P[b][0] - P[a][0], P[b][1] - P[a][1]], l = Math.hypot(...v), h = M.D(p, P[a], P[b]) / l, s = both && h < 0 ? -1 : 1, d = s * h < least ? s * least - h : 0; return [p[0] - v[1] / l * d, p[1] + v[0] / l * d]; };
  function settle(p) { for (let k = 0; k < 12; k++) for (let i = 0; i < N; i++) p = push(p, i, (i + 1) % N, EDGE); for (const [a, b] of cuts) p = push(p, a, b, NEAR, true); return p; }
  const two = x => x.toFixed(1), corners = t => t.map(i => at(P[i]));
  function pieces(list, o) {
    const { home, others } = M.split(P, Y, list), big = M.tileArea(P, Y, home);
    return [corners(home), others.map(corners), `<g opacity="${o.toFixed(2)}">` + area(flat(big), GOLD, { fillOpacity: .2 }) + others.map(t => curve([...flat(M.tileArea(P, Y, t)), out2(M.tileArea(P, Y, t)[0])], GOLD, 1.5)).join('') + curve([...flat(big), out2(big[0])], INK, 1.8) + '</g>'];
  }
  function draw() {
    Y = settle(Y);
    const { home, others } = M.split(P, Y, cuts), blue = flat(M.shape(P, Y)), all = [...P.keys()].map(i => at(P[i])), mid = ([a, b]) => { const p = at(P[a]), q = at(P[b]); return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; };
    const minus = others.map(t => two(-M.term(P, Y, t))), total = two(2 * M.area(M.shape(P, Y))), first = two(minus.reduce((s, x) => s + +x, +total));
    const old = u < 1 && was ? was.find(c => !cuts.some(k => k + '' === c + '')) : null, fresh = u < 1 && was ? cuts.find(c => !was.some(k => k + '' === c + '')) : null;
    const chord = c => c === fresh ? line(mix(at(P[old[0]]), at(P[c[0]]), u), mix(at(P[old[1]]), at(P[c[1]]), u), INK, 2.4, { strokeLinecap: 'round' }) : line(at(P[c[0]]), at(P[c[1]]), INK, 2.4, { strokeLinecap: 'round' });
    show(`<defs><radialGradient id="total-reach" gradientUnits="userSpaceOnUse" cx="${C[0]}" cy="${C[1]}" r="${VIEW}"><stop offset=".84" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="total-lens" maskUnits="userSpaceOnUse" x="${C[0] - VIEW}" y="${C[1] - VIEW}" width="${2 * VIEW}" height="${2 * VIEW}"><circle cx="${C[0]}" cy="${C[1]}" r="${VIEW}" fill="url(#total-reach)"/></mask></defs>`
      + others.map(t => area(corners(t), GOLD, { fillOpacity: .2 })).join('') + curve([...all, all[0]], INK, 3) + cuts.map(chord).join('') + cuts.map(c => c === fresh ? '' : dot(mid(c), 4.5, PAPER, { stroke: INK, strokeWidth: 1.6 })).join('')
      + dot(at(Y), 7.5, INK, { stroke: PAPER, strokeWidth: 2 }) + Direct.grip(at(Y))
      + '<g mask="url(#total-lens)">' + (u < 1 && was ? pieces(was, 1 - u)[2] : '') + pieces(cuts, u)[2] + area(blue, BLUE) + '</g>'
      + word(O[0], 20, seen.size === 14 ? 'all 14 ways seen' : `${seen.size} of 14 ways seen`) + word(C[0], 21, `the total: ${total}`, { c: BLUE, big: true }));
    tell(`${first} − ${minus.join(' − ')} = ${total}`);
  }
  function change(next) { turn.stop(); was = cuts; cuts = next; seen.add(M.key(cuts)); u = 0; turn.glide([0], [1], v => { u = v[0]; draw(); }, 420, () => { was = null; }); }
  const go = (p, ms = 500) => move.glide([...Y], p, v => { Y = v; draw(); }, ms), flip = i => change(M.flip(N, cuts, i));
  // The button goes through all 14 ways, one flip at a time. After other flips it goes on from the way it finds.
  const next = () => { const k = tour.findIndex(c => M.key(c) === M.key(cuts)); change(tour[(k + 1) % tour.length]); };
  const foot = (a, b) => { const p = P[a], v = [P[b][0] - p[0], P[b][1] - p[1]], t = clamp(((Y[0] - p[0]) * v[0] + (Y[1] - p[1]) * v[1]) / (v[0] ** 2 + v[1] ** 2), .3, .7); return [p[0] + t * v[0], p[1] + t * v[1]]; }, dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const closest = list => list.map(([a, b]) => foot(a, b)).sort((p, q) => dist(p, Y) - dist(q, Y))[0];
  const TRIP = [['Go close to a cut', () => closest(cuts)], ['Go close to a side', () => closest(P.map((_, i) => [i, (i + 1) % N]))], ['Back to the middle', () => HOME]], label = () => { btns[1].textContent = TRIP[stop][0]; };
  const trip = () => { go(TRIP[stop][1](), 900); stop = (stop + 1) % 3; label(); };
  const cutAt = p => cuts.map((c, i) => [Direct.gap(p, at(P[c[0]]), at(P[c[1]])), i]).sort((a, b) => a[0] - b[0])[0], inside = p => P.every((q, i) => M.D(p, q, P[(i + 1) % N]) > 0);
  Direct.on(svg, {
    grab: held,
    tap: p => { const [d, i] = cutAt(p); if (p[0] > 182) return next(); if (d < 13 && dist(p, at(Y)) > 12) return flip(i); if (inside(from(p))) go(from(p)); else next(); },
    drag: p => { const base = Y; return q => { move.stop(); Y = settle([base[0] + (q[0] - p[0]) / R, base[1] - (q[1] - p[1]) / R]); draw(); }; }
  });
  const step = (x, y) => () => { move.stop(); Y = [Y[0] + x * .06, Y[1] + y * .06]; draw(); };
  keys({ ArrowLeft: step(-1, 0), ArrowRight: step(1, 0), ArrowUp: step(0, 1), ArrowDown: step(0, -1), Enter: next });
  btns[0].addEventListener('click', next); btns[1].addEventListener('click', trip); label(); draw();
})();
