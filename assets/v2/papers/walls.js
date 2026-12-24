// Live picture for "The Positive Orthogonal Grassmannian II": three magnets, the region of all the ways they can agree, and the density that grows without
// limit at its walls. Uses walls-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { BLUE, GOLD, INK, RULE, PAPER, line, dot, area, word, show, rail, sweep, glide } = Pic, W = Walls;
  const X = 26, Y = 214, S = 184, RAIL = 262, M = { 2: [286, 62], 1: [242, 142], 3: [330, 142] }, pairs = [[1, 2], [2, 3], [1, 3]], RAYS = Array.from({ length: 96 }, (_, i) => i * Math.PI / 48), STEPS = [1000, 220, 60, 20, 8, 3.6, 1.8, 1.25];
  // The dot is kept as a direction and a share of the way to the wall, so that it stays inside when w moves. nook is the corner it sits in, if any:
  // 0 where 1-2 and 2-3 are both gone, 1 where magnets 1 and 2 always agree, 2 where 2 and 3 do. There two walls meet, and it stays there when w moves.
  let s = .42, t = .9, far = .45, nook = null;
  const nooks = w => [[0, 0], [1, w], [w, 1]], toward = (k, w, m) => Math.atan2(nooks(w)[k][1] - m, nooks(w)[k][0] - m);
  const at = (u, v) => [X + S * u, Y - S * v], wide = () => .14 + .78 * s, least = L => L.reduce((a, x, i) => x < L[a] ? i : a, 0);
  function draw() {
    const w = wide(), m = W.centre(w), calm = W.middle(w); if (nook !== null) { t = toward(nook, w, m); far = 1; } const low = W.density(calm, calm, w), rays = [...RAYS, ...nooks(w).map(([x, y]) => (Math.atan2(y - m, x - m) + 2 * Math.PI) % (2 * Math.PI))].sort((a, b) => a - b), ring = f => rays.map(a => { const r = f(a); return at(m + r * Math.cos(a), m + r * Math.sin(a)); }), r = far * W.reach(m, w, t), u = m + r * Math.cos(t), v = m + r * Math.sin(t), wall = far >= 1, L = W.links(u, v, w), gone = !wall ? [] : nook === null ? [least(L)] : nook ? [] : [0, 1], locked = nook ? nook - 1 : -1;
    let body = line([X, Y], [X + S, Y], RULE, 2) + line([X, Y], [X, Y - S], RULE, 2) + area(ring(a => W.reach(m, w, a)), GOLD);
    STEPS.forEach((k, i) => { body += area(ring(a => W.rise(m, w, a, low * k)), `color-mix(in srgb, ${GOLD} ${Math.round(86 - 82 * i / (STEPS.length - 1))}%, ${PAPER})`); });
    body += word(X, 20, '2 and 3 agree', { at: 'start' }) + word(X + S, Y + 20, '1 and 2 agree', { at: 'end' }) + dot(at(u, v), 8, INK, { stroke: PAPER, strokeWidth: 2 }) + Direct.grip(at(u, v), 16);
    // The magnets. A direct link is as thick as it is strong.
    body += pairs.map(([a, b], i) => locked >= 0 && i !== locked ? '' : gone.includes(i) ? line(M[a], M[b], GOLD, 2, { strokeDasharray: '3 6' }) : line(M[a], M[b], BLUE, 1.5 + 13 * (i === locked ? 1 : L[i]))).join('') + (locked >= 0 ? word(286, 186, 'the other links') + word(286, 203, 'can’t be told apart') : '') + [1, 2, 3].map(i => dot(M[i], 16, PAPER, { stroke: INK, strokeWidth: 2.5 }) + word(M[i][0], M[i][1] + 5, i, { big: true })).join('');
    const d = W.density(u, v, w) / low; show(body + rail(RAIL, s, [[0, '1 and 3 agree a bit'], [1, 'nearly always']]), !wall ? `Density ${d < 9.95 ? d.toFixed(1) : d < 1e5 ? Math.round(d).toLocaleString('en') : 'over 100,000'} times the lowest` : locked >= 0 ? `No limit: ${pairs[locked].join(' and ')} always agree` : nook === 0 ? 'No limit: two links are gone' : `No limit: no link from ${pairs[gone[0]].join(' to ')}`);
  }
  // Puts the dot under the pointer, or on the wall if the pointer has left the region, or in a corner if that is close.
  const put = p => { const w = wide(), m = W.centre(w), x = (p[0] - X) / S - m, y = (Y - p[1]) / S - m; t = Math.atan2(y, x); const r = W.reach(m, w, t); far = Math.min(1, Math.hypot(x, y) / r); if (far > .97) far = 1; const q = at(m + far * r * Math.cos(t), m + far * r * Math.sin(t)), by = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), k = nooks(w).findIndex(c => by(at(...c), p) < 10 || by(at(...c), q) < 5); nook = k < 0 ? null : k; draw(); };
  // Cuts the link nearest a point: the dot goes to the nearest place on the wall where that link is gone. A second tap on it brings the dot back inside.
  const lost = a => { const w = wide(), m = W.centre(w), r = W.reach(m, w, a); return least(W.links(m + r * Math.cos(a), m + r * Math.sin(a), w)); }, clear = a => { const w = wide(), m = W.centre(w); return [0, 1, 2].every(k => Math.abs(Math.sin((a - toward(k, w, m)) / 2)) > .02); }, turn = a => { const d = (a - t) % (2 * Math.PI); return d > Math.PI ? d - 2 * Math.PI : d < -Math.PI ? d + 2 * Math.PI : d; };
  const cut = p => { const gap = pairs.map(([a, b]) => Direct.gap(p, M[a], M[b])), i = gap.indexOf(Math.min(...gap)), back = far >= 1 && (nook === null ? lost(t) === i : nook === 0 ? i < 2 : i === nook - 1), ways = RAYS.filter(a => clear(a) && lost(a) === i).map(turn).sort((a, b) => Math.abs(a) - Math.abs(b)); nook = null; if (back || ways.length) glide([t, far], back ? [t, .45] : [t + ways[Math.min(4, ways.length - 1)], 1], v => { [t, far] = v; draw(); }, 600); };
  sweep(RAIL, () => s, v => { s = v; draw(); }, { other: p => p[0] < X + S + 24 && p[1] < Y + 24 ? q => { Pic.stop(); put(q); } : null, tap: p => p[0] < X + S + 24 ? put(p) : cut(p), enter: () => { far = far >= 1 ? .45 : 1; nook = null; draw(); } }); draw();
})();
