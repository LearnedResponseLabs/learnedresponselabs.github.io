// Live picture for "Fleming-Viot limits": the shares of types in a drifting population, averaged over a window that you stretch. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  // The mathematics. Every pair of members copies one onto the other at rate 1 and every member turns into a new type at rate 1/2. Time runs from 0 to T.
  const T = 9, SLICES = 240;
  function population(rng, m = 140) {
    let kind = Array(m).fill(0), next = 1, t = -7; const rate = m * (m - 1) / 2 + m / 2, rows = []; let k = 0;
    while (k <= SLICES) { t += -Math.log(rng()) / rate; while (k <= SLICES && t >= k * T / SLICES) { const c = new Map(); for (const x of kind) c.set(x, (c.get(x) || 0) + 1 / m); rows.push(c); k++; } const i = Math.floor(rng() * m); if (rng() * rate < m / 2) kind[i] = next++; else { let j = Math.floor(rng() * (m - 1)); if (j >= i) j++; kind[i] = kind[j]; } }
    return rows;
  }
  // Shares averaged over the slices from a to b, largest first.
  function average(rows, a, b) { const s = new Map(); for (let k = a; k <= b; k++) for (const [x, v] of rows[k]) s.set(x, (s.get(x) || 0) + v / (b - a + 1)); return [...s].sort((p, q) => q[1] - p[1]); }
  if (typeof module === 'object') { module.exports = { population, average, SLICES, T }; return; }

  const { btns, BLUE, GOLD, INK, SOFT, PAPER, line, dot, box, area, word, show, keys, clamp, svg } = Pic, X = k => 20 + 320 * k / SLICES, Y0 = 16, H = 176; let seed = 5, rows, bands, tint, w = [70, 118];
  const tints = [[BLUE, 88], [GOLD, 70], [SOFT, 62], [BLUE, 48], [GOLD, 38], [INK, 62], [BLUE, 26], [SOFT, 34]].map(([c, t]) => `color-mix(in srgb, ${c} ${t}%, ${PAPER})`);
  function make() {
    rows = population(Race.rng(seed)); const kinds = [...new Set(rows.flatMap(r => [...r.keys()]))].sort((a, b) => a - b), top = new Map(); for (const r of rows) for (const [x, v] of r) top.set(x, Math.max(v, top.get(x) || 0)); tint = new Map(); let n = 0; for (const x of kinds) tint.set(x, top.get(x) > .05 ? tints[n++ % tints.length] : `color-mix(in srgb, ${SOFT} 22%, ${PAPER})`);
    const base = rows.map(() => 0); bands = kinds.filter(x => top.get(x) > .012).map(x => { let lo = [], hi = []; rows.forEach((r, k) => { const v = r.get(x) || 0, y = Y0 + H * base[k]; if (v || rows[k + 1]?.get(x) || rows[k - 1]?.get(x)) { lo.push([X(k), y]); hi.push([X(k), y + H * v]); } base[k] += v; }); return area([...lo, ...hi.reverse()], tint.get(x), { stroke: PAPER, strokeWidth: .7 }); }).join('');
  }
  function draw() {
    const s = average(rows, ...w), a = X(w[0]), b = X(w[1]); let x = 20;
    show(box(20, Y0, 320, H, `color-mix(in srgb, ${SOFT} 22%, ${PAPER})`) + bands + box(20, Y0, a - 20, H, PAPER, { opacity: .62 }) + box(b, Y0, 340 - b, H, PAPER, { opacity: .62 }) + [a, b].map(u => line([u, Y0 - 6], [u, Y0 + H + 6], INK, 2.4) + dot([u, Y0 + H + 6], 8, INK)).join('') + Direct.grip([b, Y0 + H + 6], 16) + word(20, 224, 'averaged over the window, then sorted', { at: 'start' })
      + s.map(([k, v]) => { const m = box(x, 234, Math.max(.6, 320 * v - 1), 34, tint.get(k)) + (v > .13 ? word(x + 160 * v, 256, Math.round(100 * v) + '%', { c: INK, halo: false }) : ''); x += 320 * v; return m; }).join(''), `Largest cycle: ${Math.round(100 * s[0][1])}% of the ranking`);
  }
  const put = (a, b) => { a = clamp(Math.round(a), 0, SLICES); b = clamp(Math.round(b), 0, SLICES); w = a <= b ? [a, b] : [b, a]; draw(); }, K = x => (x - 20) / 320 * SLICES;
  Direct.on(svg, { grab: p => w.some(k => Math.hypot(X(k) - p[0], Y0 + H + 6 - p[1]) < 26), tap: p => { const h = (w[1] - w[0]) / 2, c = clamp(K(p[0]), h, SLICES - h); Pic.glide(w, [c - h, c + h], v => put(...v), 350); }, drag: p => { const k = K(p[0]), near = Math.min(Math.abs(k - w[0]), Math.abs(k - w[1])), from = w.slice(); if (near < 14 || k < w[0] - 14 || k > w[1] + 14) { const other = Math.abs(k - w[0]) < Math.abs(k - w[1]) ? w[1] : w[0]; return q => { Pic.stop(); put(other, K(q[0])); }; } return q => { Pic.stop(); const m = clamp(K(q[0]) - k, -from[0], SLICES - from[1]); put(from[0] + m, from[1] + m); }; } });
  keys({ ArrowRight: s => s ? put(w[0] + 6, w[1] + 6) : put(w[0], w[1] + 6), ArrowLeft: s => s ? put(w[0] - 6, w[1] - 6) : put(w[0], Math.max(w[0], w[1] - 6)), Enter: () => btns[0].click() }); btns[0].addEventListener('click', () => { seed++; make(); draw(); }); make(); draw();
})();
