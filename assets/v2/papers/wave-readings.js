// Live picture for "How many tiles does an amplituhedron tiling need?": a wave on a ring, read at six points, one for each tile. The readings of tiles 1, 3, 5 and
// of tiles 2, 4, 6 always add up to the same total. The wave touches the ring at two feet, so it can hide from two tiles, and not from three.
// Uses wave-readings-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, out, btns, BLUE, GOLD, INK, SOFT, PAPER, line, dot, box, word, area, curve, show, keys, glider } = Pic, { SUM, SETS, at, height, way, on, whole } = Wave;
  // O and R: the middle and the radius of the ring. A reading of SUM is TALL units high there and WIDE units long in the bars. BARS: the tops of the two bars.
  const O = [180, 134], R = 72, TALL = 56, WIDE = 288, X = 36, BARS = [288, 334], THICK = 18, CLOSE = 9, STEP = 10, COLOR = [BLUE, GOLD], DOTS = [1, 2, 3, 4, 5, 6], move = glider();
  let feet = [100, 250], goal = [...feet], active = 0, keyed = false, told = '', later = 0;
  const spot = (p, r) => { const t = p * Math.PI / 180; return [O[0] + r * Math.sin(t), O[1] - r * Math.cos(t)]; }, angle = p => Math.atan2(p[0] - O[0], O[1] - p[1]) * 180 / Math.PI, far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  // The line below the picture follows 400 ms after the last change, so that a screen reader says it once for each move. Until then it is faded.
  function tell(s) {
    if (s === told) return;
    const first = !told, now = () => { out.textContent = s; out.style.opacity = ''; };
    told = s; clearTimeout(later); if (first) return now(); out.style.opacity = .4; later = setTimeout(now, 400);
  }
  const reads = set => whole(set.map(i => height(feet, at(i))));
  function words() {
    for (const set of SETS) { const none = set.filter(i => on(feet, i)); if (none.length === 2) return `Tiles ${none.join(' and ')} read 0, tile ${set.find(i => !none.includes(i))} reads all ${SUM}`; }
    return SETS.map(set => `${reads(set).join(' + ')} = ${SUM}`).join(' and ');
  }
  function draw() {
    const round = Array.from({ length: 181 }, (_, i) => 2 * i), crest = round.map(p => spot(p, R + TALL * height(feet, p) / SUM));
    const post = i => { const c = COLOR[(i + 1) % 2], p = spot(at(i), R + TALL * height(feet, at(i)) / SUM), t = spot(at(i), R - 20); return line(spot(at(i), R), p, c, 6) + dot(p, 5, c, { stroke: PAPER, strokeWidth: 1.5 }) + word(t[0], t[1] + 5, i, { big: true, c }); };
    const bar = (set, b) => { let x = X; const n = reads(set); return word(X, BARS[b] - 7, `Tiles ${set.join(', ')}`, { at: 'start' }) + word(X + WIDE, BARS[b] - 7, SUM, { at: 'end' }) + set.map((i, j) => { const w = WIDE * height(feet, at(i)) / SUM, s = box(x, BARS[b], w - (w > 4 ? 2 : 0), THICK, COLOR[b]) + (w > 27 ? word(x + w / 2 - 1, BARS[b] + 14, n[j], { c: PAPER }) : ''); x += w; return s; }).join(''); };
    show(area([...crest, ...round.map(p => spot(-p, R))], SOFT, { fillOpacity: .16, fillRule: 'evenodd' }) + dot(O, R, 'none', { stroke: SOFT, strokeWidth: 2 }) + DOTS.map(post).join('') + curve(crest, INK, 2.2)
      + word(O[0], O[1] - 6, 'total') + word(O[0], O[1] + 14, SUM, { big: true })
      + feet.map((f, i) => dot(spot(f, R), 9, INK, { stroke: PAPER, strokeWidth: 2 }) + (keyed && i !== active ? '' : Direct.grip(spot(f, R)))).join('') + SETS.map(bar).join(''));
    tell(words());
  }
  const put = f => { feet = f; draw(); }, go = (to, ms = 500) => { goal = to; move.glide([...feet], to, put, ms); };
  const dotAt = p => Math.round(p / 60) * 60, click = p => Math.abs(p - dotAt(p)) < CLOSE ? dotAt(p) : p, turn = () => go(goal.map(f => click(f + 60)), 900);
  // Sends a foot to a place: the closer one, but not one that already hides the wave from a tile of the same color.
  function send(p) {
    const q = dotAt(p), same = f => Math.abs(p - q) < 1e-6 && Math.abs(f - dotAt(f)) < 1e-6 && Math.abs(way(f, q)) % 120 < 1e-6, cost = goal.map(f => Math.abs(way(f, p)) + (same(f) ? 360 : 0));
    active = cost[0] <= cost[1] ? 0 : 1; go(goal.map((f, i) => i === active ? f + way(f, p) : f));
  }
  const near = p => far(p, spot(feet[0], R)) <= far(p, spot(feet[1], R)) ? 0 : 1, held = p => far(p, spot(feet[near(p)], R)) < 26, low = p => p[1] > BARS[0] - 24;
  // The tile whose part of a bar lies under a finger.
  function tile(p) { const b = p[1] < BARS[1] - 14 ? 0 : 1; let x = X; for (const i of SETS[b]) { x += WIDE * height(feet, at(i)) / SUM; if (p[0] <= x) return i; } return SETS[b].findLast(i => height(feet, at(i)) > 1e-9); }
  Direct.on(svg, {
    grab: held,
    tap: p => { keyed = false; if (low(p)) send(at(tile(p))); else if (far(p, O) < 32) turn(); else { const q = angle(p); send(Math.abs(q - dotAt(q)) < 14 ? dotAt(q) : q); } },
    drag: p => {
      const from = [...feet], i = held(p) ? near(p) : -1, round = !low(p) && far(p, O) > 30; let last = angle(p), sum = 0;
      return q => { keyed = false; if (round || i >= 0) { if (far(q, O) > 8) { sum += way(last, angle(q)); last = angle(q); } } else sum = (q[0] - p[0]) * .9; if (i >= 0) active = i; move.stop(); goal = from.map((f, j) => i < 0 || i === j ? f + sum : f); put([...goal]); };
    },
    end: () => { const to = goal.map(click); if (to.some((f, i) => f !== goal[i])) go(to, 180); }
  });
  const step = s => () => { const f = goal[active] / STEP; keyed = true; go(goal.map((g, i) => i === active ? STEP * (s > 0 ? Math.floor(f + 1e-6) + 1 : Math.ceil(f - 1e-6) - 1) : g), 120); }, swap = () => { keyed = true; active = 1 - active; draw(); };
  keys({ ArrowLeft: step(-1), ArrowRight: step(1), ArrowUp: swap, ArrowDown: swap, Enter: turn, ...Object.fromEntries(DOTS.map(i => [i, () => { keyed = true; send(at(i)); }])) });
  btns[0].addEventListener('click', turn); draw();
})();
