// Live picture for "Do All BCFW Tilings Have Equally Many Faces?". Twenty tiles are dots, and each of the 80 inner faces, counted tile by tile, is a line
// from its tile to the place of the face. Two tiles with the same face have lines that meet there. The slider swaps three tiles at a time.
// Uses loose-ends-data.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, btns, BLUE, GOLD, INK, PAPER, RULE, line, dot, box, word, clamp, mix, show, rail, held, keys, slow, glider, rx, ry, mm, mul } = Pic, { tiles, faces, of, stops, steps } = Walk;
  const LAST = steps.length, O = [176, 140], S = 134, BAR = 296, Y = 339, move = glider();
  // For each tiling: how many of its tiles have a given face. It is 2 where a face is shared and 1 at a loose end.
  const owners = stops.map(s => { const c = []; s.forEach(t => of[t].forEach(f => { c[f] = (c[f] || 0) + 1; })); return c; }), met = (i, f) => owners[i][f] === 2;
  const total = stops.map(s => s.reduce((n, t) => n + of[t].length, 0)), matched = stops.map((s, i) => s.reduce((n, t) => n + of[t].filter(f => met(i, f)).length, 0));
  const fresh = stops[LAST].filter(t => !stops[0].includes(t)).length, goal = `${fresh} of ${stops[LAST].length} tiles new`;
  let R = mm(rx(.42), ry(.5)), v = 0, pick = null, way = 1, keyed = false;
  const near = () => Math.round(v), low = p => p[1] > BAR - 22, whole = () => Math.abs(v - near()) < 1e-6;
  // The drawing between two tilings: the tiles that stay, the three that give way to three others, and all lines. blue is 1 where faces meet and 0 at a loose end.
  function scene() {
    const i = Math.min(LAST - 1, Math.floor(v)), w = clamp((v - i - .12) / .76, 0, 1), e = w * w * (3 - 2 * w), step = steps[i], gone = step.tiles.map(x => x[0]), stay = stops[i].filter(t => !gone.includes(t)), part = (a, b) => a + (b - a) * e;
    const dots = [...stay.map(t => ({ t, at: tiles[t] })), ...step.tiles.map(([a, b]) => ({ t: e < .5 ? a : b, at: mix(tiles[a], tiles[b], e), moving: e > 0 && e < 1 }))];
    const lines = [...stay.flatMap(t => of[t].map(f => ({ t, f, a: tiles[t], b: faces[f], blue: part(+met(i, f), +met(i + 1, f)) }))),
      ...step.ends.map(([t, f, s, g]) => ({ t: e < .5 ? t : s, f: e < .5 ? f : g, a: mix(tiles[t], tiles[s], e), b: mix(faces[f], faces[g], e), blue: part(+met(i, f), +met(i + 1, g)) }))];
    return { dots, lines };
  }
  const to = p => { const q = mul(R, p), k = S / (1 - .18 * q[2]); return [O[0] + k * q[0], O[1] - k * q[1], q[2]]; };
  let seen = [];
  function draw() {
    const { dots, lines } = scene(), j = near(), here = pick !== null && whole(), own = here ? of[pick] : [], friend = t => here && t !== pick && of[t].some(f => own.includes(f) && met(j, f)), parts = [];
    for (const l of lines) {
      const a = to(l.a), b = to(l.b), z = (a[2] + b[2]) / 2, mine = here && l.t === pick, other = here && !mine && own.includes(l.f), c = l.blue > .999 ? BLUE : l.blue < .001 ? GOLD : `color-mix(in srgb, ${BLUE} ${Math.round(100 * l.blue)}%, ${GOLD})`, o = here && !mine && !other ? .2 : .5 + .25 * (z + 1);
      parts.push([z, line(a, b, c, (mine ? 4 : 2.1) + .5 * z, { strokeLinecap: 'round', opacity: Math.round(o * 100) / 100 }) + dot(b, 1.7 + 2 * (1 - l.blue), c, { opacity: Math.round(o * 100) / 100 })]);
    }
    seen = dots.map(d => ({ t: d.t, at: to(d.at) }));
    dots.forEach((d, i) => { const p = seen[i].at, r = 6 + 1.6 * p[2], on = here && d.t === pick, dim = here && !on && !friend(d.t); parts.push([p[2] + .02, dot(p, on ? r + 3 : r, on ? BLUE : d.moving ? PAPER : INK, { stroke: d.moving ? INK : PAPER, strokeWidth: d.moving ? 2.4 : 1.6, opacity: dim ? .3 : 1 })]); });
    const sum = lines.length, blue = lines.reduce((n, l) => n + l.blue, 0), m = matched[j], x = 36 + 288 * blue / sum;
    show(parts.sort((a, b) => a[0] - b[0]).map(x => x[1]).join('') + box(36, BAR, 288, 11, GOLD, { rx: 2 }) + box(36, BAR, x - 36, 11, BLUE, { rx: 2 }) + word(36, BAR - 7, `${m} matched`, { at: 'start' }) + word(324, BAR - 7, `${total[j] - m} loose`, { at: 'end' })
      + rail(Y, v / LAST, [[0, 'standard tiling'], [1, goal]]),
    here ? `This tile: ${own.length} inner faces, ${own.filter(f => met(j, f)).length} matched` : whole() ? `${m} matched + ${total[j] - m} loose = ${total[j]} faces` : `Three tiles swap. Still ${sum} faces`);
  }
  const put = w => { v = clamp(w, 0, LAST); if (Math.abs(v - near()) < 1e-6) v = near(); if (pick !== null && !stops[near()].includes(pick)) pick = null; draw(); };
  const go = j => { j = clamp(j, 0, LAST); move.glide([v], [j], w => put(w[0]), Math.min(2000, 300 + 1100 * Math.abs(j - v))); }, turn = (dx, dy) => { R = mm(mm(rx(dy), ry(dx)), R); draw(); };
  const next = () => { const j = near(); if (j + way < 0 || j + way > LAST) way = -way; go(j + way); };
  const choose = p => { const t = Direct.nearest(seen, p).t; pick = pick === t ? null : t; if (!whole()) go(near()); draw(); };
  Direct.on(svg, {
    grab: held, tap: p => low(p) ? go(Math.round((p[0] - 36) / 288 * LAST)) : choose(p),
    drag: p => { if (!low(p)) return q => { turn((q[0] - p[0]) / 105, -(q[1] - p[1]) / 105); p = q; }; const from = v, off = held(p) ? 0 : (p[0] - 36) / 288 * LAST - from; return q => { move.stop(); put(from + off + (q[0] - p[0]) / 288 * LAST); }; },
    end: () => { if (!whole()) go(near()); }
  });
  keys({ ArrowLeft: () => go(near() - 1), ArrowRight: () => go(near() + 1), ArrowUp: () => turn(0, .14), ArrowDown: () => turn(0, -.14), Enter: next });
  // The slow turn waits while the picture is worked from the keyboard.
  const typed = on => () => { keyed = on; }; svg.addEventListener('keydown', typed(true)); svg.addEventListener('pointerdown', typed(false)); svg.addEventListener('blur', typed(false)); svg.addEventListener('focus', () => { keyed = svg.matches(':focus-visible'); });
  btns[0].addEventListener('click', next); draw(); slow(d => { R = mm(ry(d), R); draw(); }, { when: () => !keyed });
})();
