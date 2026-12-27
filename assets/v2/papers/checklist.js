// Live picture for "Predicting splits on a line from a folded tree": 132 predictions, their hits, and the counts from many simulated lines. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { btns, svg, el, BLUE, GOLD, INK, SOFT, line, dot, box, word, show, keys, clamp } = Pic, N = 4757, I = Array.from({ length: 66 }, (_, b) => 10 + 18 * b), X = h => 30 + 300 * (h - 45) / 65; let seed = 0, cut = 77, runs = [[], []], cells = [], kind = 0, busy = false;
  // Group i is made of cuts 2i-1 and 2i, counted from the end. It opens with the first of them. On the fold a cut opens with the later of its two mirror images.
  function check(y, z) {
    const memo = u => { const m = new Map(); return j => { if (!m.has(j)) m.set(j, Race.opening(u, j - 1, 45)); return m.get(j); }; }, B = memo(y), C = y === z ? B : memo(z), first = (f, i) => Math.min(f(2 * i - 1), f(2 * i)), D = j => Math.max(C(j), C(N - j)), E = j => B(N - j), out = [];
    for (const i of I) { const f = first(D, i) < first(D, i + 1); out.push((first(B, i) < first(B, i + 1)) === f, (first(E, i) < first(E, i + 1)) === f); } return out;
  }
  function trial(k) { seed++; const y = Race.clocks(N, seed * 2), c = check(y, k ? Race.clocks(N, seed * 2 + 1) : y); runs[k].push(c.filter(Boolean).length); return c; }
  function draw() {
    const h = cells.filter(Boolean).length, stack = [new Map(), new Map()];
    show(cells.map((c, i) => { const x = 37 + 13 * (i % 22), y = 10 + 13 * Math.floor(i / 22); return c ? box(x, y, 10.5, 10.5, kind ? GOLD : BLUE, { rx: 2 }) : box(x + .8, y + .8, 9, 9, 'none', { rx: 2, stroke: SOFT, strokeWidth: 1.4, opacity: .7 }); }).join('')
      + runs.map((r, k) => r.map((v, i) => { const n = stack[k].get(v) || 0; stack[k].set(v, n + 1); return dot([X(clamp(v, 46, 109)), 186 + (k ? 1 : -1) * (9 + 6 * n)], i === r.length - 1 && k === kind ? 4.6 : 2.7, k ? GOLD : BLUE, i === r.length - 1 && k === kind ? { stroke: INK, strokeWidth: 1.6 } : { opacity: .75 }); }).join('')).join('') + line([30, 186], [330, 186], SOFT, 1.4) + word(30, 122, 'same line', { at: 'start', c: BLUE }) + word(30, 258, 'another line', { at: 'start', c: GOLD }) + word(330, 258, 'hits out of 132', { at: 'end' })
      + line([X(cut - .5), 108], [X(cut - .5), 240], INK, 2.2) + dot([X(cut - .5), 240], 9, INK) + Direct.grip([X(cut - .5), 240], 16) + word(X(cut - .5) + (X(cut) > 236 ? -8 : 8), 118, cut + ' or more', { at: X(cut) > 236 ? 'end' : 'start', c: INK }), `${kind ? 'Another' : 'Same'} line: ${h} hits, ${h >= cut ? 'a' : 'no'} match at ${cut}`);
  }
  const move = v => { cut = clamp(Math.round(v), 50, 105); draw(); }, go = k => { kind = k; cells = trial(k); draw(); };
  Direct.on(svg, { grab: Pic.held, tap: p => p[1] < 96 ? go(kind) : move(45 + (p[0] - 30) / 300 * 65 + .5), drag: () => q => move(45 + (q[0] - 30) / 300 * 65 + .5) });
  keys({ ArrowLeft: () => move(cut - 1), ArrowRight: () => move(cut + 1), Enter: () => go(1 - kind) }); btns.forEach((b, k) => b.addEventListener('click', () => go(k)));
  // Fills in more simulated lines while the picture is in view, one at a time.
  const more = () => { busy = false; if (runs[0].length + runs[1].length >= 90) return; trial(runs[0].length > runs[1].length ? 1 : 0); cells = cells.length ? cells : trial(0); [runs[kind][runs[kind].length - 1]] = [runs[kind].at(-1)]; draw(); next(); }, next = () => { if (!busy && seen) { busy = true; setTimeout(more, 60); } }; let seen = false; go(0);
  new IntersectionObserver(es => { seen = es.at(-1).isIntersecting; next(); }, { threshold: .2 }).observe(el);
})();
