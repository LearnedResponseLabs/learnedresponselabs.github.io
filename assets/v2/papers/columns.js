// Live picture for three papers on reading a hidden plane. Pull columns up and down; a balance compares the readings of two different planes.
// SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  // The mathematics. A plane is given by its weights p, one for every set S of k columns, each a positive ordered determinant.
  function det(m) { m = m.map(r => r.slice()); let d = 1; for (let i = 0; i < m.length; i++) { let p = i; for (let r = i + 1; r < m.length; r++) if (Math.abs(m[r][i]) > Math.abs(m[p][i])) p = r; if (!m[p][i]) return 0; if (p !== i) { [m[p], m[i]] = [m[i], m[p]]; d = -d; } d *= m[i][i]; for (let r = i + 1; r < m.length; r++) { const f = m[r][i] / m[i][i]; for (let c = i; c < m.length; c++) m[r][c] -= f * m[i][c]; } } return d; }
  function subsets(n, k) { const out = []; (function go(s, i) { if (s.length === k) return out.push(s); for (let j = i; j < n; j++) go([...s, j], j + 1); })([], 0); return out; }
  const weights = cols => { const k = cols[0].length; return subsets(cols.length, k).map(S => [S, det(S.map(j => cols[j]))]); };
  // The reading: the squared sum of the weights over the sum of their squares, after column i is multiplied by x[i].
  function reading(p, x) { let a = 0, b = 0; for (const [S, w] of p) { let v = w; for (const i of S) v *= x[i]; a += v; b += v * v; } return a * a / b; }
  // Three rows, seven columns (Appendix of the paper). The second plane has the same columns in the reverse order.
  const seven = [[1024037136453686, 1073791726932444, 420401718438348], [1142200634604083, 743152338912312, 893643413982381], [918397151316908, -323526257262022, 1145571284333948], [708711387408575, -911543965027884, 399519104411576], [724081539652774, -1137842608486061, -386611657494464], [909470560044673, -106634421701107, -786247453340903], [910446069358761, 504814296449552, -634354350873488]].map(c => c.map(v => v / 1e15));
  // Four rows, eight columns (Proposition 4). The second plane is the alternating complement: its weight on S is the first plane's weight off S.
  const [a, b, c, d, e, f] = [10.01465459254052, 26.53969191385307, 29.31848725125277, 16.023, 59.649, 60.95080636721679], X = [[a, b, c, d], [b, e, f, c], [c, f, e, b], [d, c, b, a]].map((r, i) => r.map(v => i % 2 ? v : -v)), unit = i => [0, 1, 2, 3].map(r => r === i ? 1 : 0);
  const eight = [...[0, 1, 2, 3].map(unit), ...[0, 1, 2, 3].map(j => X.map(r => r[j]))], other = [...[0, 1, 2, 3].map(i => X[i].map(v => i % 2 ? v : -v)), ...[0, 1, 2, 3].map(i => unit(i).map(v => i % 2 ? -v : v))];
  // One way to give each of them a ninth column that keeps every ordered determinant positive.
  const NINTH = [[-21.84, 29.93, -21.57, 3.315], [-1.212, -6.53, -9.622, -9.289]];
  const TWINS = { 7: () => [weights(seven), weights(seven.slice().reverse()).map(([S, w]) => [S, -w])], 8: () => [weights(eight), weights(other)], 9: () => [weights([...eight, NINTH[0]]), weights([...other, NINTH[1]])] };
  if (typeof module === 'object') { module.exports = { det, subsets, weights, reading, TWINS }; return; }

  const { svg, btns, name, BLUE, GOLD, INK, SOFT, RULE, line, dot, word, clamp, show, keys, glide, stop, n } = Pic;
  const N = +name.slice(8), nine = N === 9, [A, B] = TWINS[N](), Y1 = 222, SPAN = 58, REST = 1, start = { 7: [1, 1, 2.6, 1, 1, 1, 1], 8: [1, 3, 1, 1, 1, .3, 1, 1], 9: [1, 3, 1, 1, 1, .3, 1, 1, 0] }[N];
  const at = i => nine && i === 8 ? 336 : 44 + i * (nine ? 262 / 7 : 292 / (N - 1)), up = t => t ? Y1 - SPAN * Math.log2(t) / 3 : Y1 + SPAN + 8, value = (y, i) => nine && i === 8 && y > Y1 + SPAN ? 0 : Math.abs(y - Y1) < 5 ? REST : 2 ** (3 * clamp((Y1 - y) / SPAN, -1, 1));
  let x = start.slice(), pick = { 7: 4, 8: 3, 9: 8 }[N];
  function draw() {
    const ra = reading(A, x), rb = reading(B, x), gap = Math.log(ra / rb), same = Math.abs(gap) < 1e-9, tilt = same ? 0 : -Math.sign(gap) * .27 * Math.min(1, Math.cbrt(Math.abs(gap) / .02)), co = Math.cos(tilt), si = Math.sin(tilt), P = [180, 33], many = x.slice(0, 8).filter(t => t !== REST).length, digits = same ? 2 : [2, 3, 4, 5, 6].find(d => ra.toFixed(d) !== rb.toFixed(d)) || 7;
    const pan = (s, r, c, label) => { const q = [P[0] + s * 104 * co, P[1] + s * 104 * si], y = q[1] + 44; return line(q, [q[0] - 34, y], SOFT, 1.2) + line(q, [q[0] + 34, y], SOFT, 1.2) + `<path d="M${n(q[0] - 38)} ${n(y)}h76q-6 15 -38 15t-38 -15z" fill="${c}"/>` + word(q[0], y - 7, r.toFixed(digits), { big: true, halo: true }) + word(q[0], y + 32, label); };
    show(line([180, 33], [180, 121], INK, 3) + line([152, 122], [208, 122], INK, 4, { strokeLinecap: 'round' }) + line([P[0] - 104 * co, P[1] - 104 * si], [P[0] + 104 * co, P[1] + 104 * si], INK, 4, { strokeLinecap: 'round' }) + dot(P, 6, INK) + pan(-1, ra, BLUE, 'one plane') + pan(1, rb, GOLD, 'another')
      + line([26, Y1], [nine ? 314 : 352, Y1], RULE, 1.5, { strokeDasharray: '4 5' }) + word(4, Y1 + 5, '×1', { at: 'start' }) + word(4, Y1 - SPAN + 5, '×8', { at: 'start' }) + word(4, Y1 + SPAN + 5, '÷8', { at: 'start' })
      + x.map((t, i) => { const cx = at(i), changed = t !== REST, off = nine && i === 8, c = off ? (t ? GOLD : SOFT) : changed ? BLUE : SOFT; return line([cx, Y1 - SPAN], [cx, Y1 + SPAN + (off ? 8 : 0)], RULE, 5, { strokeLinecap: 'round' }) + (changed && t || off && t ? line([cx, off ? Y1 + SPAN + 8 : Y1], [cx, up(t)], c, 5, { strokeLinecap: 'round' }) : '') + dot([cx, up(t)], i === pick ? 10 : 8, c) + word(cx, 310, i + 1, { c: changed ? INK : '' }); }).join('') + Direct.grip([at(pick), up(x[pick])], 18),
    (nine ? (x[8] ? 'With column 9' : 'Without column 9') : many === 1 ? '1 column changed' : (many || 'No') + (many === 1 ? '' : ' columns changed')) + (same ? ': equal readings' : ': readings differ'));
  }
  const put = (i, t) => { pick = i; x[i] = t; draw(); }, near = p => x.reduce((b, _, i) => Math.abs(at(i) - p[0]) < Math.abs(at(b) - p[0]) ? i : b, 0);
  const reset = () => { const from = x.map(t => t ? Math.log2(t) : -3.4); stop(); x = x.map(() => REST); if (nine) x[8] = 0; const to = x.map(t => t ? 0 : -3.4), aim = x; glide(from, to, v => { x = v.map((u, i) => v === to ? aim[i] : aim[i] ? 2 ** u : 0); draw(); }, 350); };
  btns[0].addEventListener('click', reset);
  // A finger on a column moves it. On the scale, a drag to the right raises the chosen column, and a tap changes it or sets it back.
  Direct.on(svg, { grab: p => { const i = near(p); return p[1] > 140 && Math.hypot(at(i) - p[0], up(x[i]) - p[1]) < 24; }, drag: p => { stop(); if (p[1] < 140) { const i = pick, from = up(x[i]); return q => put(i, value(clamp(from - .7 * (q[0] - p[0]), Y1 - SPAN, Y1 + SPAN + 8), i)); } const i = near(p), off = Math.abs(up(x[i]) - p[1]) < 24 ? up(x[i]) - p[1] : 0; return q => put(i, value(q[1] + off, i)); }, tap: p => { stop(); if (p[1] > 140) { const i = near(p); put(i, p[1] > 290 ? (nine && i === 8 ? 0 : REST) : value(p[1], i)); } else put(pick, x[pick] === REST ? 3 : REST); } });
  const step = s => { const t = x[pick]; put(pick, !t ? (s > 0 ? .125 : 0) : nine && pick === 8 && s < 0 && t <= .126 ? 0 : clamp(2 ** (Math.round(Math.log2(t) * 2 + s) / 2), .125, 8)); };
  keys({ ArrowLeft: () => { pick = (pick + N - 1) % N; draw(); }, ArrowRight: () => { pick = (pick + 1) % N; draw(); }, ArrowUp: () => step(1), ArrowDown: () => step(-1), Enter: reset });
  draw();
})();
