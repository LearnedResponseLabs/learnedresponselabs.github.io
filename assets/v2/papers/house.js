// Live picture for "What does one tree amplitude remember?": two straight walks through a dark house, six bumps on each, and six walls that are joined wrongly at first. The reader moves the ends of the walls until they meet
// in threes at four corners. Whether three walls meet in one point is decided with whole numbers. Uses house-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, out, btns, BLUE, GOLD, INK, SOFT, PAPER, line, dot, word, clamp, show, keys, glider } = Pic, { plan, corners, misses } = House;
  // Five houses and the way in which the bumps are joined at the start: crossing i of the first walk with crossing join[i] of the second. The first two start with one corner in place.
  const HOUSES = [
    [{ P: [[301, 213], [87, 228], [279, 91], [54, 131]], O: [174, 200], u: [79, 61], v: [-59, 81] }, [5, 1, 3, 0, 2, 4]],
    [{ P: [[138, 57], [216, 253], [248, 53], [104, 224]], O: [143, 140], u: [69, 73], v: [-87, 50] }, [0, 4, 1, 3, 5, 2]],
    [{ P: [[145, 255], [140, 94], [60, 95], [46, 259]], O: [169, 172], u: [-74, 68], v: [-74, -67] }, [4, 0, 2, 5, 1, 3]],
    [{ P: [[159, 187], [142, 276], [316, 256], [290, 43]], O: [228, 190], u: [64, 77], v: [-84, 54] }, [2, 1, 4, 0, 3, 5]],
    [{ P: [[83, 44], [87, 161], [233, 97], [190, 286]], O: [248, 126], u: [-72, 69], v: [-100, 5] }, [4, 5, 1, 2, 3, 0]]
  ].map(([p, join]) => ({ ...plan(p), start: join })), EDGE = [5, 355, 5, 325], REACH = 24, walk = glider();
  // ends[k] = [crossing on the first walk, crossing on the second] of wall k, and at[k] the same two places as numbers along the walks, which glide.
  // cursor: the bump that the arrow keys have reached.
  let house = 0, h, ends, at, pick = null, held = null, cursor = null, told = '', later = 0;
  const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), spot = (e, r) => [h.O[0] + r * (e ? h.v : h.u)[0], h.O[1] + r * (e ? h.v : h.u)[1]], stops = e => e ? h.t : h.s;
  const join = () => { const j = []; ends.forEach(([a, b]) => { j[a] = b; }); return j; }, settled = () => at.every((p, k) => p.every((r, e) => r === stops(e)[ends[k][e]]));
  // The line below the picture. It is faint while the walls move or new words wait.
  function tell(s) { if (s === told) { if (out.textContent === s) out.style.opacity = ''; return; } const first = !told; told = s; clearTimeout(later); if (first) { out.textContent = s; return; } out.style.opacity = .4; later = setTimeout(() => { out.textContent = s; out.style.opacity = ''; }, 200); }
  // The part of the line through p and q that is inside the drawing.
  function across(p, q) { const d = [q[0] - p[0], q[1] - p[1]]; let a = -1e9, b = 1e9; for (const e of [0, 1]) { if (Math.abs(d[e]) < 1e-9) continue; const x = (EDGE[2 * e] - p[e]) / d[e], y = (EDGE[2 * e + 1] - p[e]) / d[e]; a = Math.max(a, Math.min(x, y)); b = Math.min(b, Math.max(x, y)); } return [a, b].map(r => [p[0] + r * d[0], p[1] + r * d[1]]); }
  function draw() {
    const J = join(), still = settled(), found = still ? corners(h, J) : [], almost = still && found.length < 4 ? misses(h, J, EDGE) : [], fit = new Set(found.flatMap(c => c.walls)), all = found.length === 4, wall = ends.map(([a]) => a), mine = k => fit.has(wall[k]), dash = { strokeDasharray: '2 6', strokeLinecap: 'round' };
    const lines = at.map(([s, t], k) => { const [p, q] = across(spot(0, s), spot(1, t)); return line(p, q, held && held.k === k ? GOLD : mine(k) ? BLUE : INK, held && held.k === k ? 3 : mine(k) ? 2.4 : 1.6, { ...(!mine(k) && !(held && held.k === k) && { strokeOpacity: .6 }) }); }).join('');
    // The finished plan: each wall thick between its two corners.
    const thick = all ? wall.map(i => { const c = found.filter(f => f.walls.includes(i)); return line(c[0].at, c[1].at, BLUE, 7, { strokeLinecap: 'round' }); }).join('') : '';
    const bumps = [0, 1].flatMap(e => stops(e).map((r, i) => { const on = pick && pick[0] === e && pick[1] === i, moving = held && held.e === e && ends[held.k][e] === i; return moving ? dot(spot(e, r), 4, SOFT) : dot(spot(e, r), on ? 8.5 : 6, on ? GOLD : INK, { stroke: PAPER, strokeWidth: 2 }); })).join(''), wrong = ends.findIndex((_, k) => !mine(k));
    show([0, 1].map(e => line(...across(spot(e, 0), spot(e, 1)), SOFT, 2, dash)).join('') + dot(h.O, 3.5, PAPER, { stroke: SOFT, strokeWidth: 2 }) + lines + thick + bumps + (held ? dot(spot(held.e, at[held.k][held.e]), 8.5, GOLD, { stroke: PAPER, strokeWidth: 2 }) : '') + almost.map(p => dot(p, 13, 'none', { stroke: GOLD, strokeWidth: 2, strokeDasharray: '6 4.2' })).join('') + found.map(c => dot(c.at, 10, PAPER, { stroke: GOLD, strokeWidth: 3 }) + dot(c.at, 4.5, GOLD)).join('')
      + (cursor ? dot(spot(cursor[0], stops(cursor[0])[cursor[1]]), 13, 'none', { stroke: GOLD, strokeWidth: 2 }) : '') + (!pick && !held && !cursor && wrong >= 0 ? Direct.grip(spot(1, h.t[ends[wrong][1]]), 13) : '') + [0, 1, 2, 3].map(i => dot([22 + 24 * i, 348], 8, i < found.length ? GOLD : PAPER, { stroke: i < found.length ? GOLD : SOFT, strokeWidth: 2 })).join('') + word(118, 353, found.length === 1 ? 'corner found' : 'corners found', { at: 'start' }), undefined, 'Another house', all ? 'Mix them up' : 'Give a hint');
    if (held) return tell('Let go at another bump');
    if (!still) { out.style.opacity = .4; return; }
    tell(all ? 'All six walls fit: four corners' : pick ? 'Now tap another bump on this walk' : almost.length ? 'Three walls nearly meet, but not quite' : found.length ? 'Three walls meet in one corner' : 'No three walls meet in one point');
  }
  // Puts all ends where they belong, with a glide that takes longer for a longer way.
  function settle(done) { const from = at.flat(), to = ends.flatMap(p => p.map((c, e) => stops(e)[c])), way = Math.max(...to.map((r, i) => far(spot(i % 2, r), spot(i % 2, from[i])))); walk.glide(from, to, x => { at = at.map((_, k) => [x[2 * k], x[2 * k + 1]]); if (x.every((r, i) => r === to[i])) held = null; draw(); }, 300 + 2 * way, done); }
  // The wall that ends at bump i of walk e, and the exchange of two ends.
  const owner = (e, i) => ends.findIndex(p => p[e] === i), swap = (e, i, j) => { const a = owner(e, i), b = owner(e, j); ends[a][e] = j; ends[b][e] = i; pick = null; settle(); };
  function enter(n) { walk.stop(); house = n; h = HOUSES[n]; ends = h.start.map((b, a) => [a, b]); at = ends.map(([a, b]) => [h.s[a], h.t[b]]); pick = held = cursor = null; draw(); }
  // The bump closest to p, if it is less than d away. A tap or a drag anywhere takes the closest bump, because readers try the picture before they read what to hold.
  const near = (p, d = 1e9) => { let best = null; for (const e of [0, 1]) stops(e).forEach((r, i) => { const g = far(spot(e, r), p); if (g < d) { d = g; best = [e, i]; } }); return best; };
  // How far along walk e the finger is, and the bump closest to that place.
  const along = (e, p) => { const w = e ? h.v : h.u; return ((p[0] - h.O[0]) * w[0] + (p[1] - h.O[1]) * w[1]) / (w[0] * w[0] + w[1] * w[1]); }, closest = (e, r) => stops(e).reduce((b, x, i, l) => Math.abs(x - r) < Math.abs(l[b] - r) ? i : b, 0);
  function choose(b) { if (pick && pick[0] === b[0] && pick[1] !== b[1]) return swap(b[0], pick[1], b[1]); pick = pick && pick[0] === b[0] && pick[1] === b[1] ? null : b; draw(); }
  Direct.on(svg, {
    grab: p => !!near(p, REACH), tap: p => { cursor = null; choose(near(p)); },
    end: () => { if (!held) return; const { k, e } = held, to = closest(e, at[k][e]); if (to === ends[k][e]) { settle(); return; } const from = ends[k][e], b = owner(e, to); ends[k][e] = to; ends[b][e] = from; settle(); },
    // Nothing changes before the pointer moves, because a tap starts in the same way.
    drag: p => { const [e, i] = near(p), k = owner(e, i), off = stops(e)[i] - along(e, p), l = stops(e); return q => { if (!held || held.k !== k || held.e !== e) { walk.stop(); at = ends.map(r => r.map((c, f) => stops(f)[c])); pick = cursor = null; held = { k, e }; } at[k][e] = clamp(along(e, q) + off, l[0], l[5]); draw(); }; }
  });
  function hint() { if (held) return; const k = ends.findIndex(([a, b]) => h.right[a] !== b); if (k < 0) return enter(house); swap(1, ends[k][1], h.right[ends[k][0]]); }
  const next = () => enter((house + 1) % HOUSES.length), step = (d, other) => () => { const [e, i] = cursor || [1, 0]; cursor = other ? [1 - e, i] : [e, (i + d + 6) % 6]; if (pick && pick[0] !== cursor[0]) pick = null; draw(); };
  keys({ ArrowRight: step(1), ArrowLeft: step(-1), ArrowUp: step(0, true), ArrowDown: step(0, true), Enter: () => { if (cursor) choose(cursor); } });
  out.style.flex = '1 0 100%';          // the line below the picture has a row of its own, so the buttons stay where they are whatever it says
  btns[0].addEventListener('click', next); btns[1].addEventListener('click', hint); enter(0);
})();
