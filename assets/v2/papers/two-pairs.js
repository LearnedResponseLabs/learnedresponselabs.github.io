// Live picture for "Recovering weighted Pluecker participation": two observed pairs among five labels, and a second set of weights with the same chances whenever there is one.
// SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  // The mathematics (Lemma 1 of the paper). r are the weights; the score is F, and T and Q are the two chances of a pair at the best plane.
  const sum = v => v.reduce((a, b) => a + b, 0), all = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]], crosses = ([a, b], [c, d]) => (a < c && c < b) !== (a < d && d < b), apart = (e, f) => !e.includes(f[0]) && !e.includes(f[1]);
  function scene(r) { const Z = sum(all.map(([i, j]) => r[i] * r[j])), H = sum([0, 1, 2, 3, 4].map(k => r.reduce((p, x, i) => i === k ? p : p * x, 1))), D = Math.sqrt(Z * Z - 4 * H), F = (Z + D) / 2; return { Z, F, lost: 1 - F / Z, chances: e => { const B = sum(all.filter(f => apart(e, f)).map(f => (crosses(e, f) ? -1 : 1) * r[f[0]] * r[f[1]])), R = (F - B) / D, T = r[e[0]] * r[e[1]] / F * R; return [T, T * R]; } }; }
  function root(f, lo, hi) { const up = f(hi) > f(lo); for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; f(m) > 0 === up ? hi = m : lo = m; } return (lo + hi) / 2; }
  // The paper's examples, one for each kind of pair choice that fails (Section 6), and one row for the two kinds that work.
  const q = Math.sqrt(55), A = [1 / 3, 1 / 2, 1 / 4, 1 / 13], B = [1 / 2, 1 / 3, (17 + 2 * q) / 69, (17 - 2 * q) / 69], v = 1 / 16;
  const cross = b => { const a = v / b, s = a + b, w = ((1 - v) ** 2 - s * s) / (2 * s * (1 - v)); return [a, b, b, a, w]; }, crossR = b => { const [a, , , , w] = cross(b); return (1 + v + w * (b - a)) / (1 - v * v - 2 * v * (a + b) * w); };
  const spread = c => { const a = v / c, g = (a + 2 * c - v * c) / (1 - 2 * v - c * c), b = Math.sqrt(1 + g * g) - g; return [a, b, c, c, b]; }, spreadR = c => { const b = spread(c)[1]; return (1 + b * b) / (1 - (2 * v + c * c) * b * b - 2 * v * c * b); };
  const long = y => { const m = (1 - v) * (1 - v) * y / (y * y + v), b = (m + Math.sqrt(m * m - 4 * v)) / 2; return [v / b, b, (y - b) / (1 + b * y), b, v / y]; }, longF = y => { const [, b, c] = long(y), x = b * c; return x / (1 - x) * (y * y + v * v) / (y * y + v) - 3 / 8; };
  const KINDS = [[[0, 1], [2, 3], A5()], [[0, 1], [2, 4], A5()], [[0, 2], [1, 3], cross(1 / 4), cross(root(b => crossR(b) - 255 / 229, 1 / 2, 5 / 6))], [[0, 1], [0, 4], [A[0], A[1], A[2], A[3], A[1]], [B[0], B[1], B[2], B[3], B[1]]], [[0, 1], [0, 2], A5(), [B[0], B[1], B[1], B[2], B[3]]], [[0, 1], [0, 3], long(root(longF, 1, 8 / 5)), long(root(longF, 8 / 5, 43 / 25))], [[0, 2], [0, 3], spread(root(c => spreadR(c) - 6 / 5, 1 / 16, 1 / 4)), spread(root(c => spreadR(c) - 6 / 5, 1 / 4, 9 / 10))]];
  function A5() { return [A[0], A[1], A[1], A[2], A[3]]; }
  // Turns or mirrors an example so that it fits the two pairs that are chosen. Every row is scaled to total one.
  function fit(e, f) { const key = p => [...p].sort().join(), goal = [key(e), key(f)].sort().join('|'); for (const [a, b, ...rows] of KINDS) for (let k = 0; k < 10; k++) { const g = i => k < 5 ? (i + k) % 5 : (k - i + 5) % 5; if ([key(a.map(g)), key(b.map(g))].sort().join('|') === goal) return rows.map(r => { const z = Math.sqrt(scene(r).Z), out = []; r.forEach((x, i) => { out[g(i)] = x / z; }); return out; }); } }
  if (typeof module === 'object') { module.exports = { scene, fit, all, crosses, apart }; return; }

  const { svg, BLUE, GOLD, INK, RULE, PAPER, line, dot, curve, word, show, keys, glide, mix } = Pic, O = [[88, 104], [272, 104]], R = 62, pct = x => (100 * x).toFixed(1) + '%';
  let pairs = [[0, 1], [0, 2]], rows = fit(...pairs), now = [...rows[0], ...(rows[1] || rows[0])], one = rows.length < 2 ? 1 : 0, sel = 3, free = null, side = 0;
  const corner = (o, i, r = R) => [O[o][0] + r * Math.sin(2 * Math.PI * i / 5), O[o][1] - r * Math.cos(2 * Math.PI * i / 5)], ends = o => [0, 1, 2, 3].map(k => { const c = pairs[k >> 1]; return { k, at: free && free.k === k ? free.at : mix(corner(o, c[k & 1]), corner(o, c[1 - (k & 1)]), .3) }; });
  function draw() {
    const real = [now.slice(0, 5), now.slice(5)], S = rows.map(scene), C = pairs.map(S[0].chances);
    const gon = o => curve([0, 1, 2, 3, 4, 0].map(i => corner(o, i)), RULE, 1.6, o && one ? { opacity: 1 - one * .4 } : {}) + (o && one > .5 ? word(O[1][0], 100, 'no other') + word(O[1][0], 120, 'shortfall fits') : pairs.map((c, j) => { const p = ends(o); return line(free && o === side && free.k === 2 * j ? free.at : corner(o, c[0]), free && o === side && free.k === 2 * j + 1 ? free.at : corner(o, c[1]), j ? GOLD : BLUE, 5, { strokeLinecap: 'round' }) + [0, 1].map(i => dot(p[2 * j + i].at, sel === 2 * j + i ? 8.5 : 5.5, j ? GOLD : BLUE, { stroke: PAPER, strokeWidth: 2 })).join(''); }).join('') + real[o].map((w, i) => dot(corner(o, i), 21 * Math.sqrt(w), INK)).join('')) + [0, 1, 2, 3, 4].map(i => { const p = corner(o, i, R + 23); return o && one > .5 ? '' : word(p[0], p[1] + 5, i + 1); }).join('');
    show(gon(0) + gon(1) + word(O[0][0], 210, 'shortfall ' + pct(S[0].lost), { big: true }) + (rows[1] ? word(O[1][0], 210, 'shortfall ' + pct(S[1].lost), { big: true }) : '') + word(180, 240, rows[1] ? 'the same two chances for each pair' : 'the two chances for each pair')
      + C.map((c, j) => line([92 + 176 * j - 62, 260], [92 + 176 * j - 42, 260], j ? GOLD : BLUE, 5, { strokeLinecap: 'round' }) + word(92 + 176 * j + 14, 265, pct(c[0]) + ', ' + pct(c[1]))).join('') + (free ? '' : Direct.grip(ends(0)[sel].at, 15)),
    rows[1] ? 'Not settled: two shortfalls fit' : 'Settled: the pairs are apart');
  }
  function change() { rows = fit(...pairs); glide([...now, one], [...rows[0], ...(rows[1] || rows[0]), rows[1] ? 0 : 1], v => { now = v.slice(0, 10); one = v[10]; draw(); }, 420); }
  function set(k, i) { const j = k >> 1, c = pairs[j].slice(); c[k & 1] = i; const other = pairs[1 - j]; if (c[0] === c[1] || c.every(x => other.includes(x)) || pairs[j][k & 1] === i) return false; pairs[j] = c; change(); return true; }
  const which = p => p[0] < 180 || one > .5 ? 0 : 1, label = (o, p) => Direct.nearest([0, 1, 2, 3, 4].map(i => ({ i, at: corner(o, i) })), p).i;
  // A tap on an end takes that end. A tap on a corner sends the chosen end there, or, where it may not go, takes the end that is there already.
  // A tap on the words below goes from pairs that touch to pairs that cross, and on to pairs that are apart.
  const EX = [[[0, 1], [0, 2]], [[0, 2], [1, 3]], [[0, 1], [2, 3]]], kind = () => apart(...pairs) ? crosses(...pairs.map(c => [...c].sort())) ? 1 : 2 : 0, next = () => { pairs = EX[(kind() + 1) % 3].map(c => c.slice()); change(); };
  Direct.on(svg, { grab: p => [0, 1].some(o => Direct.nearest(ends(o), p, 28)), drag: p => { const o = which(p), { k } = Direct.nearest(ends(o), p); return q => { side = o; sel = k; free = { k, at: q }; if (!set(k, label(o, q))) draw(); }; }, end: () => { free = null; draw(); }, tap: p => { if (p[1] > 190) return next(); const o = which(p), i = label(o, p), end = Direct.nearest(ends(o), p, 17); if (end && end.k !== sel) sel = end.k; else if (!set(sel, i)) sel = [1, 2, 3].map(d => (sel + d) % 4).find(k => pairs[k >> 1][k & 1] === i) ?? sel ^ 1; draw(); } });
  const step = d => { let i = pairs[sel >> 1][sel & 1]; for (let t = 0; t < 4; t++) { i = (i + d + 5) % 5; if (set(sel, i)) break; } draw(); };
  keys({ ArrowRight: () => step(1), ArrowLeft: () => step(-1), Enter: () => { sel = (sel + 1) % 4; draw(); } }); draw();
})();
