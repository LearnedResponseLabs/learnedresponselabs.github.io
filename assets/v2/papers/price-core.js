'use strict';
/* The model of the paper for one small table, in the plane. Three visits name the same van, the first two of them the same well, the last two the same day. SPDX-License-Identifier: Apache-2.0
     clone          the point of a link. It is drawn to the center of its row with the weight w (1, or less if the pull of its key is weaker), and to distance 1 from the thing that it names
     center         the weighted mean of the clones of a row. The van, the well and the day name nothing, so each is a free point
     strain         the energy of the paper with k = 1, g = 20, R = 1 and its push, minus the least energy of the three shells by themselves
   One key can be changed. Its pull can be weakened down to 0. Or every link of it gets a new row in the middle: the visit names the new row, at distance r, and the new row names the thing, at distance 1. */
const Price = (() => {
  const G = 20, B = .05, SOFT = .01, KEYS = ['van', 'well', 'day'], WHO = { van: [0, 1, 2], well: [0, 1], day: [1, 2] }, AWAY = { van: [0, -1], well: [-Math.sqrt(.75), .5], day: [Math.sqrt(.75), .5] }, HAND = 20, TIDY = 1e-4, SEAT = [[-Math.sqrt(.75), -.5], [0, 1], [Math.sqrt(.75), -.5]];
  // The least energy of a shell with n clones that belong to nobody: a regular polygon with n = 2 or 3 corners and radius s.
  const shell = (n, s) => n * G / 2 * (s - 1) ** 2 + n * (n - 1) / 2 * B / Math.sqrt(2 * n * s * s / (n - 1) + SOFT);
  const least = n => { let a = .9, b = 1.2; for (let i = 0; i < 90; i++) { const u = a + (b - a) / 3, v = b - (b - a) / 3; if (shell(n, u) < shell(n, v)) b = v; else a = u; } return shell(n, (a + b) / 2); }, ALONE = least(3) + 2 * least(2);
  // Points: 0, 1, 2 the things in the order of KEYS, then one clone for each link, then, with new rows, the clones of the new rows. x holds the coordinates one after the other.
  const FIRST = { van: 3, well: 6, day: 8 }, LINKS = KEYS.flatMap((k, q) => WHO[k].map((v, i) => ({ v, k, q, at: FIRST[k] + i })));
  function start() {
    const a = [-150, 90, -30].map(d => [Math.cos(d * Math.PI / 180), Math.sin(d * Math.PI / 180)]), x = [0, 0]; for (const k of ['well', 'day']) x.push(...[0, 1].map(j => (a[WHO[k][0]][j] + a[WHO[k][1]][j]) / 2)); for (const l of LINKS) x.push(...a[l.v]);
    return { x, key: 'well', pull: 1, r: null };
  }
  const weight = (w, k) => k === w.key ? w.pull : 1, extra = w => w.r === null ? [] : LINKS.filter(l => l.k === w.key);
  // Puts new rows into the links of the key, or takes them out. At first a new row is where the clone of its visit is.
  function open(w) { if (w.r !== null) return; for (const l of extra({ ...w, r: 0 })) w.x.push(w.x[2 * l.at], w.x[2 * l.at + 1]); w.r = 0; }
  function close(w) { if (w.r === null) return; const n = extra(w); n.forEach((l, i) => { w.x[2 * l.at] = w.x[20 + 2 * i]; w.x[2 * l.at + 1] = w.x[21 + 2 * i]; }); w.x.length = 20; w.r = null; }
  // Sets the length of the new links. The thing and the clones around it move outside by as much as this gives them room, and the steps downhill do the rest.
  function gap(w, r) { const h = r => Math.sqrt(Math.max(0, r * r - .02)), e = up(w), f = side(w), a = AWAY[w.key], d = h(r) - h(w.r), x = d * f * a[0], y = d * a[1], q = KEYS.indexOf(w.key); w.r = r; for (const p of [q, ...extra(w).map((_, i) => 10 + i)]) { w.x[2 * p] += e[0] * x - e[1] * y; w.x[2 * p + 1] += e[1] * x + e[0] * y; } }
  // The center of a visit as a list of [point, share].
  const row = (w, v) => { const L = LINKS.filter(l => l.v === v), t = L.reduce((s, l) => s + weight(w, l.k), 0); return L.map(l => [l.at, weight(w, l.k) / t]); };
  const spot = (w, L) => [0, 1].map(j => L.reduce((s, [p, a]) => s + a * w.x[2 * p + j], 0)), center = (w, v) => spot(w, row(w, v));
  // Energy, slope, and a second derivative in which everything that bends downward is left out, so that a step always leads down.
  function look(w, hand, slope = true, tidy = TIDY) {
    const { x } = w, n = x.length, g = new Float64Array(n), H = slope ? new Float64Array(n * n) : null; let E = 0;
    const add = (L, d, f, a, b) => { // f: force along d for the points in L, a: stiffness in all directions, b: additional stiffness along d
      if (!slope) return; for (const [p, s] of L) for (let j = 0; j < 2; j++) { g[2 * p + j] += s * f * d[j]; for (const [q, t] of L) { H[(2 * p + j) * n + 2 * q + j] += s * t * a; for (let i = 0; i < 2; i++) H[(2 * p + j) * n + 2 * q + i] += s * t * b * d[i] * d[j]; } } };
    const ring = (p, q, R) => { const d = [x[2 * p] - x[2 * q], x[2 * p + 1] - x[2 * q + 1]], l = Math.hypot(...d) || 1e-9; E += G / 2 * (l - R) ** 2; const a = Math.max(0, G * (1 - R / l)); add([[p, 1], [q, -1]], d, G * (1 - R / l), a, (G - a) / (l * l)); };
    const push = Z => { for (let i = 0; i < Z.length; i++) for (let j = 0; j < i; j++) { const p = Z[i], q = Z[j], d = [x[2 * p] - x[2 * q], x[2 * p + 1] - x[2 * q + 1]], s = d[0] * d[0] + d[1] * d[1] + SOFT; E += B / Math.sqrt(s); add([[p, 1], [q, -1]], d, -B * s ** -1.5, 0, Math.max(0, 3 * B * s ** -2.5 - B * s ** -1.5 / (s - SOFT + 1e-12))); } };
    for (let v = 0; v < 3; v++) { const c = row(w, v), m = spot(w, c); for (const l of LINKS) if (l.v === v) { const a = weight(w, l.k), d = [x[2 * l.at] - m[0], x[2 * l.at + 1] - m[1]]; E += a / 2 * (d[0] * d[0] + d[1] * d[1]); add([[l.at, 1], ...c.map(([p, s]) => [p, -s])], d, a, a, 0); } }
    const N = extra(w); for (const [q, k] of KEYS.entries()) { const Z = N.length && k === w.key ? N.map((l, i) => { ring(l.at, 10 + i, w.r); return 10 + i; }) : LINKS.filter(l => l.k === k).map(l => l.at); for (const p of Z) ring(p, q, 1); push(Z); }
    const strain = E - ALONE; if (slope && hand) { const c = spot(w, hand.on), d = [c[0] - hand.at[0], c[1] - hand.at[1]]; add(hand.on, d, HAND, HAND, 0); }
    // Where many layouts are equally good, a very weak spring picks a tidy one: the visits near the corners of a triangle, wider when the van moves out between them, and the thing with the new rows outside. A thing that nobody pulls any more goes back to where it was.
    if (slope) { const f = side(w), tie = (L, a) => { const c = spot(w, L); add(L, [c[0] - f * a[0], c[1] - a[1]], tidy, tidy, 0); }; const out = w.r !== null && w.key === 'van' ? 1 + .43 * w.r : 1; SEAT.forEach((a, v) => tie(row(w, v), [out * a[0], a[1]])); if (N.length || !w.pull) { const r = w.r || 0; tie([[KEYS.indexOf(w.key), 1]], AWAY[w.key].map(v => v * (w.key === 'van' ? .95 * r : .5 + r))); } }
    return { strain, g, H };
  }
  // 1, or -1 if a hand has turned the layout over, so that the first visit is on the right.
  const side = w => { const [a, b, c] = [0, 1, 2].map(v => center(w, v)); return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0 ? -1 : 1; };
  // How the layout is turned, as a unit vector: [1, 0] if the visits are at their seats.
  const up = w => { const f = side(w), c = [0, 1, 2].map(v => center(w, v)), m = [0, 1].map(j => (c[0][j] + c[1][j] + c[2][j]) / 3); let p = 0, q = 0; c.forEach((z, i) => { const u = z[0] - m[0], v = z[1] - m[1], a = [f * SEAT[i][0], SEAT[i][1]]; p += a[0] * u + a[1] * v; q += a[0] * v - a[1] * u; }); const l = Math.hypot(p, q); return l < 1e-6 ? [1, 0] : [p / l, q / l]; };
  const strain = w => look(w, null, false).strain;
  // One step downhill. calm is large for slow steps, tidy is the strength of the weak spring, and far the longest move. Returns the largest move.
  function step(w, hand, calm = .02, tidy = TIDY, far = .12) {
    const { g, H } = look(w, hand, true, tidy), n = g.length, L = H; for (let i = 0; i < n; i++) L[i * n + i] += calm;
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = L[i * n + j]; for (let k = 0; k < j; k++) s -= L[i * n + k] * L[j * n + k]; L[i * n + j] = i === j ? Math.sqrt(Math.max(s, 1e-12)) : s / L[j * n + j]; }
    for (let i = 0; i < n; i++) { let s = g[i]; for (let k = 0; k < i; k++) s -= L[i * n + k] * g[k]; g[i] = s / L[i * n + i]; }
    for (let i = n - 1; i >= 0; i--) { let s = g[i]; for (let k = i + 1; k < n; k++) s -= L[k * n + i] * g[k]; g[i] = s / L[i * n + i]; }
    let most = 0; for (const v of g) most = Math.max(most, Math.abs(v)); const cut = Math.min(1, far / (most || 1)); for (let i = 0; i < n; i++) w.x[i] -= cut * g[i]; return cut * most;
  }
  // Turns and shifts the whole layout a little toward its usual place: the second visit at the top, and the middle of the visits at 0. This changes no distance.
  function settle(w, part = 1) { const e = up(w), t = -part * Math.atan2(e[1], e[0]), c = Math.cos(t), s = Math.sin(t), m = [0, 1].map(j => [0, 1, 2].reduce((a, v) => a + center(w, v)[j] / 3, 0)); for (let i = 0; i < w.x.length; i += 2) { const a = w.x[i] - m[0], b = w.x[i + 1] - m[1]; w.x[i] = c * a - s * b + (1 - part) * m[0]; w.x[i + 1] = s * a + c * b + (1 - part) * m[1]; } return Math.abs(t) + part * Math.hypot(...m); }
  function rest(w, most = 4000) { let i = 0; settle(w); while (i++ < most && (step(w, null, i < 40 ? .02 : .001, i < 60 ? 30 * TIDY : TIDY) > 1e-8 || i < 60)); w.steps = i; return w; }
  return { KEYS, WHO, LINKS, ALONE, HAND, start, open, close, gap, row, center, spot, TIDY, side, strain, step, settle, rest };
})();
if (typeof module !== 'undefined') module.exports = Price;
