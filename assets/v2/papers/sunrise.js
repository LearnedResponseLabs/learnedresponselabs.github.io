// Live picture for "Perturbative Closure and Functional Transcendence in a Deformed Sunrise Integral": the twist adds endless terms, all built from the same
// three functions of momentum. The mathematics is in sunrise-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { BLUE, GOLD, INK, SOFT, RULE, PAPER, line, curve, area, word, show, rail, sweep } = Pic, S = Sunrise;
  const O = [104, 92], RAIL = 338, L = 26, WIDE = 308, BASE = 300, TALL = 186, LO = -16, HI = 8.95, K = 30, MAX = .985, N = 34;
  // Momenta, closer together near 9, where the curves bend up.
  const at = Array.from({ length: N + 1 }, (_, i) => HI - (HI - LO) * (1 - i / N) ** 1.7), x = s => L + WIDE * (s - LO) / (HI - LO), J = at.map(s => S.terms(s, K)), slope = at.map(S.slope), rows = Array.from({ length: 73 }, (_, i) => i * Math.PI / 36), levels = [10, 12.5, 18, 30, 56, 115, 230];
  let v = .95, pick = 0;
  function draw() {
    const t = (2 * v - 1) * MAX, w = t * t, tall = z => BASE - (z / .56) * 112, sum = J.map(j => { let s = 0, p = 1; return [0, ...Array.from({ length: K - 1 }, (_, k) => { p *= w; return s += p * j[k + 1]; })]; });
    const top = at.map((s, i) => [x(s), tall(S.whole(s, t) - J[i][0])]), edge = k => at.map((s, i) => [x(s), tall(sum[i][k])]);
    const sun = levels.map((e, i) => i).reverse().map(i => area(rows.map(a => { const r = 10.6 * S.reach(a, levels[i], t); return [O[0] + r * Math.cos(a), O[1] - r * Math.sin(a)]; }), i < 3 ? `color-mix(in srgb, ${GOLD} ${[92, 66, 40][i]}%, ${PAPER})` : `color-mix(in srgb, ${BLUE} ${[14, 28, 46, 70][i - 3]}%, ${PAPER})`)).join('');
    const bands = Array.from({ length: 9 }, (_, k) => k + 1).map(k => area([...edge(k - 1), ...edge(k).reverse()], `color-mix(in srgb, ${BLUE} ${pick === k ? 100 : k % 2 ? 62 : 34}%, ${PAPER})`)).join('') + area([...edge(9), ...top.slice().reverse()], `color-mix(in srgb, ${BLUE} 48%, ${PAPER})`);
    // The three functions that every band is made of.
    const small = [['1', at.map(() => .3)], ['the integral', J.map(j => j[0] / 8)], ['its slope', slope.map(z => z / 3)]].map(([name, ys], i) => { const y = 56 + 50 * i; return line([222, y], [338, y], RULE, 1.5) + curve(ys.map((z, q) => [222 + 116 * (at[q] - LO) / (HI - LO), y - 34 * Math.min(z, 1)]).filter((p, q) => ys[q] < 1), INK, 2) + word(222, y - 20, name, { at: 'start' }); }).join('');
    show(sun + small + bands + line([L, BASE], [L + WIDE, BASE], SOFT, 1.5) + curve(top, GOLD, 3) + word(222, 13, 'three ingredients', { at: 'start', c: INK }) + word(L, TALL + 12, 'their endless sum', { at: 'start', c: GOLD }) + word(L + WIDE, BASE + 18, 'momentum', { at: 'end' }) + rail(RAIL, v, [[0, 'twist left'], [1, 'twist right']]),
      Math.abs(t) < .02 ? 'No twist, so nothing is added' : pick ? `Term ${pick}: a mix of the same three` : `Twist ${Math.abs(t).toFixed(2)}: endless terms, one sum`);
  }
  const band = p => { const t = (2 * v - 1) * MAX; if (p[1] < TALL || p[1] > BASE + 6) return 0; const i = at.reduce((b, s, k) => Math.abs(x(s) - p[0]) < Math.abs(x(at[b]) - p[0]) ? k : b, 0); let s = 0, q = 1; for (let k = 1; k < 10; k++) { q *= t * t; s += q * J[i][k]; if (p[1] > BASE - s / .56 * 112) return k; } return 0; };
  const put = z => { v = Math.abs(z - .5) < .012 ? .5 : z; draw(); };
  sweep(RAIL, () => v, put, { tap: p => { const k = band(p); if (!k) return false; pick = k === pick ? 0 : k; draw(); }, enter: () => { pick = (pick + 1) % 6; draw(); } }); draw();
})();
