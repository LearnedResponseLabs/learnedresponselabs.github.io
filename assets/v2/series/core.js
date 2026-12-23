// The mathematics behind the figures on the series pages. No drawing here, so it can be tested on its own.
(function (root) {
  'use strict';
  const range = n => Array.from({ length: n }, (_, i) => i), sum = v => v.reduce((a, b) => a + b, 0);
  function subsets(n, k) { const out = []; (function go(s, i) { if (s.length === k) { out.push(s); return; } for (let j = i; j < n; j++) go([...s, j], j + 1); })([], 0); return out; }
  function det(m) { m = m.map(r => r.slice()); let d = 1; for (let i = 0; i < m.length; i++) { let p = i; for (let r = i + 1; r < m.length; r++) if (Math.abs(m[r][i]) > Math.abs(m[p][i])) p = r; if (!m[p][i]) return 0; if (p !== i) { [m[p], m[i]] = [m[i], m[p]]; d = -d; } d *= m[i][i]; for (let r = i + 1; r < m.length; r++) { const f = m[r][i] / m[i][i]; for (let c = i; c < m.length; c++) m[r][c] -= f * m[i][c]; } } return d; }

  // Bowl. Psi(angles) = sum of L(angle), L' = log sin, on angles adding to pi. Its slopes are log sines, so the bottom of
  // Psi - sum angle_i log(side_i) is the triangle with those sides (law of sines).
  const N = 2000, table = range(N + 1).map(i => { const u = Math.PI * i / N; let s = 0; for (let k = 1; k <= 300; k++) s += Math.sin(2 * k * u) / (k * k); return -s / 2 - u * Math.LN2; });
  const L = u => { const x = Math.min(Math.max(u / Math.PI, 0), 1) * N, i = Math.min(Math.floor(x), N - 1); return table[i] + (x - i) * (table[i + 1] - table[i]); };
  const bowl = (angles, sides) => sum(angles.map((a, i) => L(a) - a * Math.log(sides[i])));
  function slope(angles, sides) { const g = angles.map((a, i) => Math.log(Math.sin(a)) - Math.log(sides[i])), m = sum(g) / 3; return g.map(x => x - m); }
  function roll(angles, sides, dt) { const g = slope(angles, sides), stiff = 1 + Math.max(...angles.map(a => Math.abs(1 / Math.tan(a)))), h = dt / stiff; let b = angles.map((a, i) => a - h * g[i]); if (Math.min(...b) < 1e-4) { b = b.map(x => Math.max(x, 1e-4)); const s = sum(b); b = b.map(x => x * Math.PI / s); } return b; }

  // Two four-planes on eight labels that no rescaling of two columns can tell apart (three-column paper, Section 5).
  const quad = subsets(8, 4), [a, b, c, d, e, f] = [10.014654592540517, 26.539691913853067, 29.318487251252773, 16.023, 59.649, 60.950806367216787];
  const A = [[a, b, c, d], [b, e, f, c], [c, f, e, b], [d, c, b, a]], sg = [-1, 1, -1, 1];
  const M = range(4).map(i => [...range(4).map(j => +(i === j)), ...A[i].map(x => sg[i] * x)]);
  const first = quad.map(I => det(M.map(r => I.map(j => r[j])))), at = new Map(quad.map((I, i) => [I.join(), i]));
  const second = quad.map(I => first[at.get(range(8).filter(j => !I.includes(j)).join())]);
  function reading(p, x) { let s = 0, q = 0; for (let i = 0; i < 70; i++) { let w = p[i]; for (const j of quad[i]) w *= x[j]; s += w; q += w * w; } return s * s / q; }

  // Three players. games = [1v2, 2v3, 3v1], wins = [w1, w2]. Expected wins e = games * chance satisfy two linear equations,
  // so every solution lies on a line, at a root of a cubic.
  function league(games, wins) {
    const [n12, n23, n31] = games, s2 = wins[1] - n12, s3 = n31 - wins[0], E = t => [t, t + s2, t + s3];
    const g = t => { const v = E(t); return v[0] * v[1] * v[2] - (n12 - v[0]) * (n23 - v[1]) * (n31 - v[2]); };
    const g0 = g(0), g1 = g(1), gm = g(-1), A2 = (g1 + gm) / 2 - g0, A1 = (g1 - gm) / 2 - 2, B = A2 / 2, C = A1 / 2, D = g0 / 2;
    const p = C - B * B / 3, q = 2 * B ** 3 / 27 - B * C / 3 + D, disc = q * q / 4 + p ** 3 / 27; let roots;
    if (disc > 0) { const r = Math.sqrt(disc); roots = [Math.cbrt(-q / 2 + r) + Math.cbrt(-q / 2 - r)]; }
    else { const r = 2 * Math.sqrt(-p / 3), k = Math.acos(Math.max(-1, Math.min(1, 3 * q / (p * r)))) / 3; roots = [0, 1, 2].map(i => r * Math.cos(k - 2 * Math.PI * i / 3)); }
    const answers = roots.map(y => y - B / 3).sort((x, y) => x - y).map(t => { const chance = E(t).map((v, i) => v / games[i]), s = [1, (1 - chance[0]) / chance[0]]; s.push(s[1] * (1 - chance[1]) / chance[1]); return { t, chance, strength: s, positive: chance.every(v => v > 0 && v < 1) }; });
    const inside = [Math.max(0, -s2, -s3), Math.min(n12, n23 - s2, n31 - s3)];
    return { answers, g, inside };
  }
  const possible = (games, [w1, w2]) => { const [n12, n23, n31] = games, w3 = n12 + n23 + n31 - w1 - w2; return Math.min(w1, w2, w3) > 0 && w1 < n12 + n31 && w2 < n12 + n23 && w3 < n23 + n31; };

  // Pairings of points on a circle, as lists of pairs [i, j] with i < j.
  const crosses = ([p, q], [r, s]) => (p < r && r < q && q < s) || (r < p && p < s && s < q);
  const crossings = m => { const out = []; for (let i = 0; i < m.length; i++) for (let j = i + 1; j < m.length; j++) if (crosses(m[i], m[j])) out.push([i, j]); return out; };
  function uncross(m, i, j) { const v = [...m[i], ...m[j]].sort((x, y) => x - y), rest = m.filter((_, k) => k !== i && k !== j), tidy = z => z.map(([x, y]) => x < y ? [x, y] : [y, x]).sort((x, y) => x[0] - y[0]); return [tidy([...rest, [v[0], v[1]], [v[2], v[3]]]), tidy([...rest, [v[1], v[2]], [v[0], v[3]]])]; }
  function pairings(pts) { if (!pts.length) return [[]]; const [x, ...r] = pts; return r.flatMap((y, i) => pairings(r.filter((_, j) => j !== i)).map(m => [[x, y], ...m])); }

  // Cuts in the plane.
  const side = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  function hull(ids, P) { const s = ids.slice().sort((i, j) => P[i][0] - P[j][0] || P[i][1] - P[j][1]), half = v => { const h = []; for (const i of v) { while (h.length > 1 && side(P[h[h.length - 2]], P[h[h.length - 1]], P[i]) <= 0) h.pop(); h.push(i); } h.pop(); return h; }; return [...half(s), ...half(s.slice().reverse())]; }
  const area = (ids, P) => { const h = hull(ids, P); return Math.abs(sum(h.map((i, k) => { const [x, y] = P[i], [u, v] = P[h[(k + 1) % h.length]]; return x * v - u * y; }))) / 2; };
  function cut(cell, i, j, P) { if (!cell.includes(i) || !cell.includes(j) || i === j) return null; const l = [i, j], r = [i, j]; for (const k of cell) if (k !== i && k !== j) (side(P[i], P[j], P[k]) > 0 ? l : r).push(k); return l.length > 2 && r.length > 2 ? [l, r] : null; }

  // The sunrise integrand at momentum 1, and its integral over the plane, term by term.
  const H = (u, v) => (1 + Math.exp(u) + Math.exp(v)) * (1 + Math.exp(-u) + Math.exp(-v)), C3 = (u, v) => (Math.exp(u) - Math.exp(v)) * (Math.exp(v) - 1) * (1 - Math.exp(u)) * Math.exp(-u - v);
  function sunrise(terms, h = .2, R = 30) { const J = Array(terms).fill(0); for (let u = -R; u <= R; u += h) for (let v = -R; v <= R; v += h) { const r = Math.max(0, u, v) - Math.min(0, u, v); if (r > R) continue; const A = H(u, v) - 1, z = (C3(u, v) / A) ** 2; let w = h * h / A; for (let k = 0; k < terms; k++) { J[k] += w; w *= z; } } return J; }
  function deformed(t, h = .2, R = 30) { let s = 0; for (let u = -R; u <= R; u += h) for (let v = -R; v <= R; v += h) { const r = Math.max(0, u, v) - Math.min(0, u, v); if (r <= R) s += h * h / (H(u, v) - 1 + t * C3(u, v)); } return s; }

  const api = { range, sum, subsets, det, L, bowl, slope, roll, quad, first, second, reading, league, possible, crosses, crossings, uncross, pairings, side, hull, area, cut, H, C3, sunrise, deformed };
  if (typeof module !== 'undefined') module.exports = api; else root.Core = api;
})(typeof self !== 'undefined' ? self : this);
