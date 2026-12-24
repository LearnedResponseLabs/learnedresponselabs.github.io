// Live picture for "Haar rigidity": choose three rows of a 31 by 31 Fourier matrix and see how evenly the sizes of their determinants are spread.
// SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const N = 31;
  // The mathematics. Rows 0, a, b. By shifting, one of the three columns can be column 0, so each choice needs only (n-1)(n-2)/2 determinants.
  function share(a, b) { const z = k => { const t = 2 * Math.PI * (k % N) / N; return [Math.cos(t), Math.sin(t)]; }; let s = 0, q = 0, c = 0; for (let j = 1; j < N; j++) { const p = z(a * j), r = z(b * j); for (let k = j + 1; k < N; k++) { const u = z(a * k), v = z(b * k), A = p[0] - 1, B = p[1], C = v[0] - 1, D = v[1], E = u[0] - 1, F = u[1], G = r[0] - 1, H = r[1], re = A * C - B * D - E * G + F * H, im = A * D + B * C - E * H - F * G, m = re * re + im * im; s += Math.sqrt(m); q += m; c++; } } return s * s / q / c; }
  // The shortest whole-number relation r a + s b = 0 modulo n, measured by |r| + |s|.
  function relation(a, b) { for (let m = 1; m < 2 * N; m++) for (let r = 0; r <= m; r++) for (const s of r === m ? [0] : [m - r, r - m]) if (((r * a + s * b) % N + N) % N === 0 && (r || s > 0)) return [r, s]; }
  if (typeof module === 'object') { module.exports = { N, share, relation }; return; }

  const { svg, BLUE, GOLD, INK, SOFT, PAPER, curve, dot, box, word, clamp, keys, out } = Pic, S = 8, X0 = 104, Y0 = 34, cell = (a, b) => [X0 + (a - 1) * S, Y0 + (b - 1) * S];
  // The value does not change when the differences are swapped, both negated, or replaced by (-a, b-a).
  const V = new Map(), val = (a, b) => { const k = a * N + b; if (!V.has(k)) { const v = share(a, b), seen = [[a, b], [N - a, (b - a + N) % N], [(a - b + N) % N, N - b]]; for (const [x, y] of seen) for (const [p, q] of [[x, y], [y, x]]) for (const [u, w] of [[p, q], [(N - p) % N, (N - q) % N]]) V.set(u * N + w, v); } return V.get(k); };
  const lo = .66, hi = .835, steps = 12, shades = Array.from({ length: steps }, () => ''); let least = 1, most = 0;
  for (let a = 1; a < N; a++) for (let b = 1; b < N; b++) if (a !== b) { const v = val(a, b), [x, y] = cell(a, b); least = Math.min(least, v); most = Math.max(most, v); shades[clamp(Math.floor((v - lo) / (hi - lo) * steps), 0, steps - 1)] += `M${x} ${y}h${S}v${S}h-${S}z`; }
  const map = shades.map((d, i) => `<path d="${d}" fill="color-mix(in srgb, ${BLUE} ${Math.round(6 + 88 * i / (steps - 1))}%, ${PAPER})"/>`).join('') + word(X0 + 120, 24, 'second row, 1 to 30') + `<g transform="translate(96 ${Y0 + 120}) rotate(-90)">${word(0, 0, 'third row')}</g>`;
  svg.innerHTML = map + '<g></g>'; const over = svg.lastElementChild; let a = 9, b = 20;
  const wave = (r, y, c) => { const p = Array.from({ length: N }, (_, j) => [X0 + 4 + j * 7.8, y - 8 * Math.cos(2 * Math.PI * r * j / N)]); return curve(p, c, 1.4, { opacity: .6 }) + p.map(q => dot(q, 1.9, c)).join('') + word(92, y + 5, 'row ' + r, { at: 'end' }); };
  // Written out with the multiple of 31 that makes it exact.
  const name = ([r, s]) => { const t = (k, x) => (Math.abs(k) === 1 ? '' : Math.abs(k) + '×') + x, m = (r * a + s * b) / N, many = (Math.abs(m) === 1 ? '' : Math.abs(m) + '×') + N; return !s ? `${t(r, a)} = ${many}` : !r ? `${t(s, b)} = ${many}` : s > 0 ? `${t(r, a)} + ${t(s, b)} = ${many}` : `${t(r, a)} = ${t(s, b)}${m ? (m > 0 ? ' + ' : ' − ') + many : ''}`; };
  function draw() {
    const v = val(a, b), [r, s] = relation(a, b), [x, y] = cell(a, b); let same = '';
    for (let p = 1; p < N; p++) for (let q = 1; q < N; q++) if (p !== q && ((r * p + s * q) % N + N) % N === 0) { const [cx, cy] = cell(p, q); same += dot([cx + S / 2, cy + S / 2], 1.9, GOLD); }
    over.innerHTML = same + box(x - 2, y - 2, S + 4, S + 4, 'none', { stroke: INK, strokeWidth: 3 }) + Direct.grip([x + S / 2, y + S / 2], 16) + wave(0, 296, SOFT) + wave(a, 322, INK) + wave(b, 348, INK) + word(224, 380, 'shortest relation: ' + name([r, s]), { c: GOLD });
    const said = `Rows 0, ${a} and ${b}: evenness ${(100 * v).toFixed(1)}%`; if (out.textContent !== said) out.textContent = said;
  }
  const go = (p, q) => { p = clamp(p, 1, N - 1); q = clamp(q, 1, N - 1); if (p === q) return; a = p; b = q; draw(); }, find = p => go(column(p), 1 + Math.floor((p[1] - Y0) / S));
  // The map sets both rows. Along one of the two waves below it, only that row changes.
  const column = q => 1 + Math.floor((q[0] - X0) / S);
  Direct.on(svg, { grab: Pic.held, drag: p => p[1] < Y0 + 250 ? find : p[1] < 335 ? q => go(column(q), b) : q => go(a, column(q)) });
  const nudge = (da, db) => go(a + da === b && !db ? a + 2 * da : a + da, b + db === a && !da ? b + 2 * db : b + db);
  keys({ ArrowLeft: () => nudge(-1, 0), ArrowRight: () => nudge(1, 0), ArrowUp: () => nudge(0, -1), ArrowDown: () => nudge(0, 1), Enter: () => go(1, 5) }); draw();
})();
