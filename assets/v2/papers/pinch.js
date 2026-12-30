// Live picture for "Which disks carry a physical pole?": all 66 solutions of the scattering equations that contribute for eight points and k = 2, each drawn as a disk with its eight marks. The reader chooses a cut
// and slides to it. The marks come from the equations, solved on the page at the place of the slider, and the drawing keeps the angles, so a disk gets a neck only if one group of its marks runs together. Uses pinch-core.js and pinch-data.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, out, btns, BLUE, GOLD, INK, SOFT, RULE, PAPER, line, dot, box, area, curve, word, clamp, show, rail, keys, glider } = Pic, { edge, neck, numbers, walk } = Pinch;
  // The ring on the left, the large disk on the right, the 11 by 6 small disks below, and the slider.
  const RING = [78, 70], RR = 42, BIG = [258, 67], BR = 46, COL = 31, ROW = 26, X0 = 25, Y0 = 172, SR = 11.2, ROAD = 338, THIN = .02, REACH = 26, slide = glider();
  const walks = { 2: walk(PINCH[0]), 3: walk(PINCH[1]), 4: walk(PINCH[2]) }, way = g => [Math.cos(Math.PI * (g - 1) / 4), Math.sin(Math.PI * (g - 1) / 4)], place = (g, r) => { const [c, s] = way(g); return [RING[0] + r * c, RING[1] + r * s]; };          // gap g lies between marks g and g + 1, and gap 7 at the top
  let ends = [7, 3], v = 0, pick = -1, grab = -1;
  const size = () => (ends[1] - ends[0] + 8) % 8, small = () => { const k = size(); return k > 4 ? [(ends[1] + 1) % 8, 8 - k] : [(ends[0] + 1) % 8, k]; };          // the first mark of the gold group, and how many marks it has
  // The line below changes together with the picture, so that it never tells what was true a moment ago.
  const tell = s => { if (out.textContent !== s) out.textContent = s; };
  const dash = { strokeDasharray: '6 5' }, big = n => { const p = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1); return (n < 10 ? Math.round(n * 10) / 10 : Math.round(n / p) * p).toLocaleString('en-US'); };
  // All marks of one color in a drawing are one path of round dots.
  const spots = (ps, c, r) => `<path d="${ps.map(p => `M${p[0].toFixed(1)} ${p[1].toFixed(1)}h0`).join('')}" fill="none" stroke="${c}" stroke-width="${2 * r}" stroke-linecap="round"/>`;
  function draw() {
    const [from, k] = small(), w = walks[k]; if (!w.reach) w.go(() => w.reach > 0);
    // The disks are drawn only as far as the walk is known, and a number is told only if they are drawn at the place of the slider. `work` brings the rest a moment later.
    const here = Math.min(v, w.reach), found = w.all(here), seen = found || w.all(0), known = !!found && here === v, shift = (from + 7) % 8, broken = seen.filter(q => neck(q.s) < THIN), { r1, r2, S } = w;
    if (pick < 0) pick = w.show;
    const mark = (q, i, c, r) => [c[0] + r * (r1 * Math.cos(q.a[i]) + r2 * Math.cos(q.b[i])), c[1] - r * (r1 * Math.sin(q.a[i]) + r2 * Math.sin(q.b[i]))], rim = (q, c, r, n) => edge(q.s, r1, r2, n).map(p => [c[0] + r * p[0], c[1] - r * p[1]]), tint = g => +(.08 + .62 * clamp(g / 6, 0, 1)).toFixed(3);
    const cell = m => [X0 + COL * (m % 11), Y0 + ROW * Math.floor(m / 11)], tiny = seen.map((q, m) => rim(q, cell(m), SR, 7)), gold = [], blue = []; seen.forEach((q, m) => S.forEach((s, i) => (s ? gold : blue).push(mark(q, i, cell(m), SR))));
    // The large disk and the places of its numbers.
    const q = seen[pick], at = S.map((_, i) => mark(q, i, BIG, BR)), tags = numbers(q, r1, r2, BR).map(p => [BIG[0] + p[0], BIG[1] - p[1]]);
    const name = i => (i + shift) % 8 + 1, inside = m => (m - from + 8) % 8 < k, ringed = [...Array(8).keys()], half = Math.PI / 8;
    show(line(place(ends[0], RR), place(ends[1], RR), INK, 2, dash) + dot(RING, RR, 'none', { stroke: SOFT, strokeWidth: 1.5 }) + ringed.map(m => { const a = Math.PI * (m - 1) / 4 - half, u = [Math.cos(a), Math.sin(a)], c = inside(m) ? GOLD : BLUE; return dot([RING[0] + RR * u[0], RING[1] + RR * u[1]], 4.5, c, { stroke: PAPER, strokeWidth: 1.5 }) + word(RING[0] + (RR + 14) * u[0], RING[1] + (RR + 14) * u[1] + 4.5, m + 1); }).join('')
      + ends.map((g, i) => dot(place(g, RR), 7, i === grab ? INK : PAPER, { stroke: INK, strokeWidth: 2.5 }) + Direct.grip(place(g, RR), 14)).join('') + word(RING[0], 146, 'choose a cut')
      + area(rim(q, BIG, BR, 26), BLUE, { fillOpacity: tint(q.grown), stroke: INK, strokeWidth: 1.5, strokeLinejoin: 'round' }) + spots(at.filter((_, i) => !S[i]), BLUE, 4) + spots(at.filter((_, i) => S[i]), GOLD, 4) + tags.map((p, i) => word(p[0], p[1] + 4.5, name(i), { halo: true })).join('') + word(BIG[0], 146, known && q.grown > 1 ? `its part grew ${big(10 ** q.grown)}-fold` : 'one of the 66 disks')
      + box(cell(pick)[0] - COL / 2 + .5, cell(pick)[1] - ROW / 2 + .5, COL - 1, ROW - 1, 'none', { rx: 5, stroke: INK, strokeWidth: 1.5 })
      + tiny.map((p, m) => area(p, BLUE, { fillOpacity: tint(seen[m].grown), stroke: SOFT, strokeWidth: .8 })).join('') + spots(blue, BLUE, 1.6) + spots(gold, GOLD, 1.9) + rail(ROAD, v, [[0, 'far from the cut'], [1, 'at the cut']]), undefined, v > .5 ? 'Go back' : 'Go to the cut');
    const n = broken.length; if (known) tell(v === 1 ? n === 11 ? '11 of 66 disks break here' : `${n} of 66 disks break here` : n ? `${n} of 66 disks have broken` : v ? 'Some disks are getting a neck' : 'All 66 disks are whole'); else tell(w.lost || !found ? 'The page lost a disk on the way here' : 'Working out the disks here…');
  }
  const set = x => { v = x < .004 ? 0 : x > .996 ? 1 : x; draw(); }, go = x => slide.glide([v], [x], u => set(u[0]), 2600 * Math.abs(x - v) + 200);
  // Moves one end of the cut to gap g, as long as two marks or more stay on each side.
  function end(i, g) { const was = small()[1], o = ends[1 - i], k = (g - o + 8) % 8; if (k < 2 || k > 6 || g === ends[i]) return; ends[i] = g; if (small()[1] !== was) pick = -1; draw(); }
  const gap = p => ((Math.round(Math.atan2(p[1] - RING[1], p[0] - RING[0]) * 4 / Math.PI) + 1) % 8 + 8) % 8, far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), hold = p => { const d = ends.map(g => far(place(g, RR), p)), i = d[0] < d[1] ? 0 : 1; return d[i] < REACH ? i : -1; };
  const ringy = p => p[1] < 132 && p[0] < 150, knob = p => far([36 + 288 * v, ROAD], p) < 26, low = p => p[1] > ROAD - 22;
  Direct.on(svg, {
    grab: p => hold(p) >= 0 || knob(p), end: () => { grab = -1; draw(); },
    tap: p => {
      const c = Math.round((p[0] - X0) / COL), r = Math.round((p[1] - Y0) / ROW);
      if (low(p)) go(clamp((p[0] - 36) / 288, 0, 1)); else if (ringy(p)) { const g = gap(p), i = [0, 1].sort((a, b) => far(place(ends[a], RR), p) - far(place(ends[b], RR), p))[0]; end(i, g); } else if (p[1] > Y0 - ROW / 2 && c >= 0 && c < 11 && r >= 0 && r < 6) { pick = 11 * r + c; draw(); } else go(v > .5 ? 0 : 1);
    },
    drag: p => { const i = hold(p), from = v, off = low(p) && Math.abs(p[0] - 36 - 288 * v) < 26 ? 36 + 288 * v - p[0] : 0; return q => { slide.stop(); if (i >= 0) { grab = i; end(i, gap(q)); draw(); } else set(clamp(low(p) ? (q[0] + off - 36) / 288 : from + (q[0] - p[0]) / 288, 0, 1)); }; }
  });
  const flip = () => go(v > .5 ? 0 : 1), next = () => { pick = (pick + 1) % 66; draw(); }, move = d => () => { let g = ends[1]; for (let n = 0; n < 8; n++) { g = (g + d + 8) % 8; const k = (g - ends[0] + 8) % 8; if (k > 1 && k < 7) return end(1, g); } };
  keys({ ArrowLeft: () => { slide.stop(); set(clamp(v - .04, 0, 1)); }, ArrowRight: () => { slide.stop(); set(clamp(v + .04, 0, 1)); }, ArrowUp: move(1), ArrowDown: move(-1), Enter: flip, ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map(n => [n, () => { const k = size(); ends = [(n + 6) % 8, (n + 6 + k) % 8]; draw(); }])) });
  out.style.flex = '1 0 100%';          // the line below the picture has a row of its own, so the buttons stay where they are whatever it says
  btns[0].addEventListener('click', flip); btns[1].addEventListener('click', next); draw();
  // The walks are worked out in short pieces, first the one that is on show, so that the page never stops answering. Until it is done, the drawing follows five times a second at most.
  let last = 0;
  function work() { const k = small()[1], w = [walks[k], ...[4, 2, 3].map(j => walks[j])].find(x => !x.done); if (!w) return; const t = performance.now(), was = w.reach; w.go(() => performance.now() - t > 14); if (w === walks[k] && was < v && (w.reach > was || w.lost) && (w.done || w.reach >= v || performance.now() - last > 200)) { draw(); last = performance.now(); } setTimeout(work, 8); }
  setTimeout(work, 200);
})();
