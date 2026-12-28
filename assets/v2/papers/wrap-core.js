// The mathematics of the picture for "What surrounds a folded ring?": a ring of rigid bars, open and folded, and a square of paper that folds flat with it.
// The square is folded by Brehm's construction, as in the paper's own program, here with rounded numbers. SPDX-License-Identifier: Apache-2.0
const Sheet = (() => {
  'use strict';
  const R = 100, TINY = 1e-7, add = (u, v) => [u[0] + v[0], u[1] + v[1]], sub = (u, v) => [u[0] - v[0], u[1] - v[1]], det = (u, v) => u[0] * v[1] - u[1] * v[0], dot = (u, v) => u[0] * v[0] + u[1] * v[1], len = u => Math.hypot(u[0], u[1]), far = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1]);
  const mul = (u, v) => [u[0] * v[0] - u[1] * v[1], u[0] * v[1] + u[1] * v[0]], con = u => [u[0], -u[1]], div = (u, v) => { const w = mul(u, con(v)), s = dot(v, v); return [w[0] / s, w[1] / s]; }, arg = u => Math.atan2(u[1], u[0]), mid = P => [0, 1].map(e => P.reduce((a, p) => a + p[e], 0) / P.length);
  // A rigid map g = { c, w, t }: white (c = 1) is x -> w x + t, black (c = -1) is x -> w conj(x) + t.
  const at = (g, x) => add(mul(g.w, g.c > 0 ? x : con(x)), g.t), back = (g, y) => { const x = div(sub(y, g.t), g.w); return g.c > 0 ? x : con(x); };
  function rigid(c, x1, y1, x2, y2) { const d = sub(x2, x1), q = div(sub(y2, y1), c > 0 ? d : con(d)), s = len(q), w = [q[0] / s, q[1] / s]; return { c, w, t: sub(y1, mul(w, c > 0 ? x1 : con(x1))) }; }
  const area = P => P.reduce((a, p, i) => a + det(P[(i + P.length - 1) % P.length], p), 0) / 2;
  const tidy = P => { P = P.filter((v, i) => far(v, P[(i + P.length - 1) % P.length]) > TINY); return P.length > 2 && Math.abs(area(P)) > TINY ? P : null; };
  // The parts of a convex polygon with D <= 0 and D >= 0, for a function D that is linear, and the points of its edge with D = 0.
  function split(P, D) {
    const low = [], high = [], zero = [], d = P.map(p => { const v = D(p); return Math.abs(v) < TINY ? 0 : v; });
    P.forEach((v, i) => { const j = (i + P.length - 1) % P.length, u = P[j]; if (d[i] * d[j] < 0) { const s = d[j] / (d[j] - d[i]), m = u.map((c, e) => c + s * (v[e] - c)); low.push(m); high.push(m); zero.push(m); } if (d[i] <= 0) low.push(v); if (d[i] >= 0) high.push(v); if (d[i] === 0) zero.push(v); });
    return [tidy(low), tidy(high), zero];
  }
  // The corners of the square and the places where they go.
  const A = [-R, -.3 * R], B = [R, -.3 * R], CORNERS = [[-R, -R], [R, -R], [R, R], [-R, R]], PLACES = [A, B, mul(div(B, A), B), B];
  // A first fold of the square, with four triangles around one point.
  const FIRST = (() => {
    for (const first of [1, -1]) {
      const g = [0, 1, 2, 3].map(i => rigid(first * (i % 2 ? -1 : 1), CORNERS[i], PLACES[i], CORNERS[(i + 1) % 4], PLACES[(i + 1) % 4])), rows = [];
      for (const [u, v] of [[g[0], g[1]], [g[1], g[2]]]) for (const e of [0, 1]) { const f = x => sub(at(u, x), at(v, x))[e], c = f([0, 0]); rows.push([f([1, 0]) - c, f([0, 1]) - c, -c]); }
      let best = null; for (const r of rows) for (const s of rows) { const k = r[0] * s[1] - r[1] * s[0]; if (!best || Math.abs(k) > Math.abs(best[0])) best = [k, r, s]; }
      const [k, r, s] = best, o = [(r[2] * s[1] - s[2] * r[1]) / k, (r[0] * s[2] - s[0] * r[2]) / k];
      if (Math.max(Math.abs(o[0]), Math.abs(o[1])) < R && g.every(h => far(at(h, o), at(g[0], o)) < 1e-9)) return g.map((h, i) => ({ P: [o, CORNERS[i], CORNERS[(i + 1) % 4]], g: h }));
    }
  })();
  // Brehm's step: the point c goes to y. The points x with |F(x) - y| > |x - c| form a star around c, and there F becomes the cone over the edge of the star.
  function move(paper, c, y) {
    const out = [], fan = [];
    for (const f of paper) {
      const t = back(f.g, y), d = far(t, c); if (d < TINY) { out.push(f); continue; }
      const k = (dot(t, t) - dot(c, c)) / (2 * d), [low, high, zero] = split(f.P, x => (dot(x, c) - dot(x, t)) / d + k); if (!high) { out.push(f); continue; }
      if (low) out.push({ P: low, g: f.g });
      if (zero.length > 1) { let u = zero[0], v = zero[1], s = far(u, v); for (const a of zero) for (const b of zero) if (far(a, b) > s) [u, v, s] = [a, b, far(a, b)]; const turn = det(sub(u, c), sub(v, c)); if (turn < 0) [u, v] = [v, u]; if (Math.abs(turn) > TINY) fan.push({ P: [c, u, v], g: rigid(-f.g.c, c, y, u, at(f.g, u)) }); }
    }
    return out.concat(fan);
  }
  // A ring is { n, k, x, y }: its corners open and folded, each list around the origin. Side i ends at corner i. a and b are the directions of its sides, open and folded.
  const directions = P => P.map((p, i) => arg(sub(p, P[(i + P.length - 1) % P.length]))), lengths = P => P.map((p, i) => far(p, P[(i + P.length - 1) % P.length]));
  const half = v => (v % Math.PI + Math.PI) % Math.PI;
  // The black and the white angle inside the ring at each corner. For a positive ring all of them lie between 0 and pi, and they add up to (k - 1) pi and (n - k - 1) pi.
  function angles({ x, y }) { const a = directions(x), b = directions(y), n = x.length, al = a.map((v, i) => (v - b[i]) / 2), be = a.map((v, i) => -(v + b[i]) / 2); return { black: al.map((v, i) => half(al[(i + 1) % n] - v)), white: be.map((v, i) => half(v - be[(i + 1) % n])) }; }
  // Why this is not a positive ring that fits into the square, or nothing: a distance that would grow, or an angle that is gone.
  function wrong(ring, gap = .004) {
    const { x, y, n, k } = ring, X = x.concat(CORNERS), Y = y.concat(PLACES), sum = L => Math.round(L.reduce((a, b) => a + b, 0) / Math.PI), an = angles(ring);
    if (sum(an.black) !== k - 1 || sum(an.white) !== n - k - 1 || Math.min(...an.black, ...an.white) < .05 || Math.max(...an.black, ...an.white) > Math.PI - .05) return 'turn';
    for (let i = 0; i < X.length; i++) for (let j = 0; j < i; j++) { if (i < n && ((i - j) % n === 1 || (j - i + n) % n === 1)) continue; if (j >= n) continue; if (far(X[i], X[j]) ** 2 - far(Y[i], Y[j]) ** 2 < gap * R * R) return i < n ? 'apart' : 'rim'; }
    return '';
  }
  // Folds the square around a ring. Gives its panels, cut along the ring: { P, g, hole }. Gives nothing if rounding has spoiled it.
  function fold({ x, y, n }) {
    let paper = FIRST; x.forEach((c, i) => { paper = move(paper, c, y[i]); });
    let sum = 0; for (const f of paper) { const a = area(f.P); if (!(a > 0)) return null; sum += a; } if (Math.abs(sum - 4 * R * R) > 1e-4) return null;
    const groups = new Map();
    for (const f of paper) {
      let parts = [f.P];
      for (let i = 0; i < n; i++) { const u = x[(i + n - 1) % n], d = sub(x[i], u), l = len(d), next = []; for (const P of parts) { const [low, high, zero] = split(P, z => det(d, sub(z, u)) / l), s = zero.map(z => dot(sub(z, u), d) / l); if (low && high && zero.length > 1 && Math.min(...s) < l - 1e-5 && Math.max(...s) > 1e-5) { if (Math.min(...s) < -1e-3 || Math.max(...s) > l + 1e-3) return null; next.push(low, high); } else next.push(P); } parts = next; }
      for (const P of parts) { const hole = inside(x, mid(P)), key = [f.g.c, hole, ...f.g.w.map(v => Math.round(v * 1e4)), ...f.g.t.map(v => Math.round(v * 1e3))].join(); let near = null; for (const G of groups.values()) if (G.hole === hole && G.g.c === f.g.c && far(G.g.w, f.g.w) < 1e-6 && far(G.g.t, f.g.t) < 1e-4 && G.parts.some(Q => touch(Q, P))) { if (near) { near.parts.push(...G.parts); groups.delete(G.key); } else near = G; } if (near) near.parts.push(P); else { const id = key + groups.size + '/' + P[0]; groups.set(id, { key: id, g: f.g, hole, parts: [P] }); } }
    }
    return [...groups.values()].map(G => ({ P: hull(G.parts.flat()), g: G.g, hole: G.hole, parts: G.parts }));
  }
  // Do two convex polygons share more than a point of their edges?
  function touch(P, Q) { for (let i = 0; i < P.length; i++) { const a = P[i], d = sub(P[(i + 1) % P.length], a), l = len(d); for (let j = 0; j < Q.length; j++) { const b = Q[j], c = Q[(j + 1) % Q.length]; if (Math.abs(det(d, sub(b, a))) / l < 1e-5 && Math.abs(det(d, sub(c, a))) / l < 1e-5) { const s = dot(sub(b, a), d) / l, t = dot(sub(c, a), d) / l; if (Math.min(l, Math.max(s, t)) - Math.max(0, Math.min(s, t)) > 1e-5) return true; } } } return false; }
  function inside(X, p) { let w = false; for (let i = 0, j = X.length - 1; i < X.length; j = i++) if ((X[i][1] > p[1]) !== (X[j][1] > p[1]) && p[0] < (X[j][0] - X[i][0]) * (p[1] - X[i][1]) / (X[j][1] - X[i][1]) + X[i][0]) w = !w; return w; }
  function hull(L) { L = [...L].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const run = L => { const H = []; for (const p of L) { while (H.length > 1 && det(sub(H.at(-1), H.at(-2)), sub(p, H.at(-2))) <= 1e-6) H.pop(); H.push(p); } return H.slice(0, -1); }; return run(L).concat(run([...L].reverse())); }
  // The ring with corner i of its open position at p. The bars keep the new lengths when the ring folds, and the folded sides turn as little as possible.
  function bend(ring, i, p) {
    const x = ring.x.map((q, j) => j === i ? p : q), l = lengths(x), b = directions(ring.y);
    for (let r = 0; r < 12; r++) { let e = [0, 0], a = 0, c = 0, d = 0; const J = b.map((t, j) => { e = add(e, [l[j] * Math.cos(t), l[j] * Math.sin(t)]); const u = [-l[j] * Math.sin(t), l[j] * Math.cos(t)]; a += u[0] * u[0]; c += u[0] * u[1]; d += u[1] * u[1]; return u; }), D = a * d - c * c; if (len(e) < 1e-11) break; if (!(D > 1e-9)) return null; const m = [(d * e[0] - c * e[1]) / D, (a * e[1] - c * e[0]) / D]; J.forEach((u, j) => { b[j] -= dot(u, m); }); }
    let q = [0, 0]; const y = b.map((t, j) => (q = add(q, [l[j] * Math.cos(t), l[j] * Math.sin(t)]))); if (len(y.at(-1)) > 1e-8) return null; const m = mid(y); return { ...ring, x, y: y.map(v => sub(v, m)) };
  }
  // Pulls corner i toward p in small steps, as far as the ring stays a positive one that fits. Says what stopped it.
  function pull(ring, i, p) {
    const from = ring.x[i], d = far(from, p), steps = Math.max(1, Math.ceil(d / 1.5)); let now = ring, stop = '';
    for (let s = 1; s <= steps; s++) { const next = bend(now, i, from.map((c, e) => c + (p[e] - c) * s / steps)), bad = next ? wrong(next) : 'turn'; if (bad) { stop = bad; break; } now = next; }
    return { ring: now, stop };
  }
  return { R, CORNERS, PLACES, at, back, area, angles, wrong, fold, bend, pull, directions, lengths, far, mid };
})();
if (typeof module !== 'undefined') module.exports = Sheet;
