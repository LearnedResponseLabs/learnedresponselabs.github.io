// Live picture for "Two excluded minors": six points stand for six arrows. Raise the weight on three of them and point 0 lands on a line that nobody asked for.
// Any point can be pulled out of place. The score falls while it is held, and it returns when it is let go.
// Uses the tested mathematics of the longer explainer (explainers/two-minors/core.js). SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, BLUE, GOLD, INK, SOFT, RULE, line, dot, area, word, clamp, show, keys } = Pic, corner = { 1: [66, 196], 3: [180, 30], 5: [294, 196] }, LO = 1, HI = 5, X = a => 36 + 288 * (a - LO) / (HI - LO), K = Six.T.findIndex(t => t.join() === '0,1,5');
  let a = 1.4, q = null, frame = 0, held = null;   // held: { i, at } while a hand keeps point i at a place
  // Twice the area of a triangle of points, positive when they run in the usual order.
  const turn = (P, [i, j, k]) => (P[j][0] - P[i][0]) * (P[k][1] - P[i][1]) - (P[k][0] - P[i][0]) * (P[j][1] - P[i][1]);
  // The best score that six points in these places allow. An arrow may still change its length c, and for each one in turn the best length is (B C) / (A D).
  function score(P) {
    const w = [1, 1, a, a, a, 1], m = Six.T.map(t => turn(P, t) / 1e4), W = Six.T.map(t => w[t[0]] * w[t[1]] * w[t[2]]), c = Array(6).fill(1); let was = 0;
    for (let r = 0; r < 400; r++) {
      for (let i = 0; i < 6; i++) { let A = 0, B = 0, C = 0, D = 0; Six.T.forEach((t, k) => { const has = t.includes(i), l = t.reduce((s, j) => s * (j === i ? 1 : c[j]), 1) * m[k]; if (has) { B += W[k] * l; D += W[k] * l * l; } else { A += W[k] * l; C += W[k] * l * l; } }); if (A > 1e-12 && D > 1e-12) c[i] = B * C / (A * D); }
      let S = 0, N = 0; Six.T.forEach((t, k) => { const l = c[t[0]] * c[t[1]] * c[t[2]] * m[k]; S += W[k] * l; N += W[k] * l * l; }); const s = S / Math.sqrt(N); if (s - was < 1e-9) return s; was = s;
    }
    return was;
  }
  // The six points with point i as close to the hand as the pattern allows: no triangle may turn over, and 1, 2 and 3 stay on their line.
  function moved(P, i, to) {
    const share = Math.hypot(P[2][0] - P[1][0], P[2][1] - P[1][1]) / Math.hypot(P[3][0] - P[1][0], P[3][1] - P[1][1]);
    const at = u => { const R = P.map(p => p.slice()), z = [P[i][0] + u * (to[0] - P[i][0]), P[i][1] + u * (to[1] - P[i][1])]; if (i === 2) { const d = [P[3][0] - P[1][0], P[3][1] - P[1][1]], s = clamp(((z[0] - P[1][0]) * d[0] + (z[1] - P[1][1]) * d[1]) / (d[0] ** 2 + d[1] ** 2), .06, .94); R[2] = [P[1][0] + s * d[0], P[1][1] + s * d[1]]; } else { R[i] = z; R[2] = [R[1][0] + share * (R[3][0] - R[1][0]), R[1][1] + share * (R[3][1] - R[1][1])]; } return R; };
    const fine = R => Six.T.every(t => t.join() === '1,2,3' || turn(R, t) >= -1e-6); if (fine(at(1))) return at(1); let lo = 0, hi = 1; for (let k = 0; k < 24; k++) { const u = (lo + hi) / 2; fine(at(u)) ? lo = u : hi = u; } return at(lo);
  }
  function draw() {
    const r = Six.best('P', a, q); q = r.q; const best = Six.place(q, corner), P = held ? moved(best, held.i, held.at) : best, vol = Six.coordinates(q, a)[K], on = !held && q.z < 1e-7, B = held && best[held.i];
    const label = (p, i) => { const s = { 0: [0, 27], 1: [-19, 5], 2: [-20, -2], 3: [24, 5], 4: [20, -2], 5: [19, 5] }[i]; const x = p[0] + s[0], y = p[1] + s[1]; return word(x < 9 || x > 351 ? p[0] - s[0] : x, y > 280 ? p[1] - 14 : y, i); };   // near the edge a number changes sides
    show(area([P[0], P[1], P[5]], GOLD, { opacity: .24 }) + line(P[1], P[5], on ? GOLD : SOFT, on ? 5 : 1.6, on ? {} : { strokeDasharray: '4 6' }) + line(P[3], P[5], RULE, 1.4) + line(P[1], P[3], BLUE, 4) + (held ? line(B, P[held.i], GOLD, 2, { strokeDasharray: '2 5', strokeLinecap: 'round' }) + dot(B, 6, 'none', { stroke: GOLD, strokeWidth: 2 }) : '')
      + P.map((p, i) => dot(p, i > 1 && i < 5 ? 4 + 2.6 * Math.sqrt(a) : 7, i ? INK : GOLD) + label(p, i)).join('') + (held ? '' : Direct.grip(P[0], 15))
      + line([X(LO), 312], [X(HI), 312], RULE, 6, { strokeLinecap: 'round' }) + line([X(LO), 312], [X(a), 312], BLUE, 6, { strokeLinecap: 'round' }) + dot([X(a), 312], 10, BLUE) + Direct.grip([X(a), 312], 18) + word(clamp(X(a), 36, 324), 292, '×' + a.toFixed(1), { big: true }) + word(X(LO), 340, '×1') + word(X(HI), 340, '×5') + word(180, 340, 'weight on 2, 3 and 4'),
    held ? `Out of place: ${(Math.floor(1000 * score(P) / score(best) + 1e-6) / 10).toFixed(1)}% of the best score` : on ? 'Box 0, 1, 5 has gone flat' : vol < 5e-4 ? 'Box 0, 1, 5 is nearly flat' : `Box 0, 1, 5 has size ${vol.toFixed(3)}`);
  }
  const spots = () => Six.place(q, corner).map((at, i) => ({ i, at })), near = p => p[1] < 270 && Direct.nearest(spots(), p, 30), put = v => { Pic.stop(); held = null; a = clamp(v, LO, HI); cancelAnimationFrame(frame); frame = requestAnimationFrame(draw); };
  // Let go, and the point goes home.
  const home = () => { const { i, at } = held; Pic.glide(moved(spots().map(s => s.at), i, at)[i], spots()[i].at, v => { held = { i, at: v }; draw(); }, 420, () => { held = null; draw(); }); };
  Direct.on(svg, {
    grab: p => Pic.held(p) || !!near(p), end: () => { if (held) home(); },
    drag: p => { const s = near(p); if (s) return u => { Pic.stop(); held = { i: s.i, at: [clamp(u[0] + s.at[0] - p[0], 14, 346), clamp(u[1] + s.at[1] - p[1], 14, 262)] }; draw(); }; const from = a, low = p[1] > 270; return u => put(low ? LO + (u[0] - 36) / 288 * (HI - LO) : from + (u[0] - p[0]) / 288 * (HI - LO)); },
    tap: p => { held = null; const to = p[1] > 270 ? LO + (p[0] - 36) / 288 * (HI - LO) : a > 4.5 ? 1 : 5; Pic.glide([a], [clamp(to, LO, HI)], v => { a = v[0]; draw(); }, 900); }
  });
  keys({ ArrowLeft: () => put(a - .1), ArrowRight: () => put(a + .1), Enter: () => { held = null; Pic.glide([a], [a > 4.5 ? 1 : 5], v => { a = v[0]; draw(); }, 1400); } }); draw();
})();
