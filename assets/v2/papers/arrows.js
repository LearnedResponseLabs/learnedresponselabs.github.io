// Live pictures for three papers on the most even arrangement. Arrows from one point are the lower edges of a polygon with one tile for each pair.
// "even" lets you move the arrows, "ties" lines up neighbours and goes to the best arrangement, "near" follows evenness against distance from the best.
// SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  // The mathematics. Arrows run counterclockwise from the right. The area of tile ij is the determinant of arrows i and j.
  const cross = (a, b) => a[0] * b[1] - a[1] * b[0], sum = v => v.reduce((a, b) => a + b, 0), pairs = n => { const p = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) p.push([i, j]); return p; };
  const areas = V => pairs(V.length).map(([i, j]) => cross(V[i], V[j])), evenness = V => { const a = areas(V); return sum(a) ** 2 / sum(a.map(x => x * x)); };
  // The best arrangement when neighbours are lined up in groups of sizes d: x solves sum atan(d/x) = pi/2, group d fills an angle 2 atan(d/x), and the value is x squared.
  function best(d) { let lo = 1e-6, hi = 1e4; for (let i = 0; i < 100; i++) { const x = Math.sqrt(lo * hi); sum(d.map(v => Math.atan(v / x))) > Math.PI / 2 ? lo = x : hi = x; } const x = Math.sqrt(lo * hi), A = []; let turn = 0; for (const v of d) { const h = Math.atan(v / x); for (let i = 0; i < v; i++) A.push([Math.cos(h), turn + h]); turn += 2 * h; } return { value: x * x, polar: A }; }
  const flat = A => A.map(([r, a]) => [r * Math.cos(a), r * Math.sin(a)]);
  // One minus the squared cosine between the area lists of two arrangements.
  const apart = (V, W) => { const a = areas(V), b = areas(W), s = sum(a.map((x, i) => x * b[i])); return Math.max(0, 1 - s * s / sum(a.map(x => x * x)) / sum(b.map(x => x * x))); };
  if (typeof module === 'object') { module.exports = { areas, evenness, best, flat, apart }; return; }

  const { svg, btns, name, BLUE, GOLD, INK, SOFT, RULE, PAPER, line, dot, box, area, arrow, word, clamp, show, keys, glide, stop } = Pic;
  const KIND = name.split('-')[1], N = { even: 5, ties: 6, near: 4 }[KIND], TOP = best(Array(N).fill(1)), F = { even: [180, 262, 76], ties: [180, 246, 58], near: [92, 200, 62] }[KIND], many = N * (N - 1) / 2;
  let P = TOP.polar.map(a => a.slice()), tied = Array(N - 1).fill(false), pick = { even: 1, ties: 0, near: 2 }[KIND], held = false, size = 1;
  const at = v => [F[0] + F[2] * size * v[0], F[1] - F[2] * size * v[1]], tall = V => sum(V.map(v => v[1])), shade = (c, t) => `color-mix(in srgb, ${c} ${Math.round(clamp(t, 0, 1) * 100)}%, ${PAPER})`;
  const groups = () => { const g = [1]; tied.forEach(t => t ? g[g.length - 1]++ : g.push(1)); return g; };
  // Every tile stands on the arrows between its own two, so that neighbours meet at the bottom.
  function tiles(V) { const a = areas(V), mean = sum(a) / many; return pairs(N).map(([i, j], k) => { let c = [0, 0]; for (let l = i + 1; l < j; l++) c = [c[0] + V[l][0], c[1] + V[l][1]]; const q = [c, [c[0] + V[i][0], c[1] + V[i][1]], [c[0] + V[i][0] + V[j][0], c[1] + V[i][1] + V[j][1]], [c[0] + V[j][0], c[1] + V[j][1]]]; return area(q.map(at), shade(BLUE, .06 + .36 * a[k] / mean), { stroke: PAPER, strokeWidth: 2, strokeLinejoin: 'round' }); }).join(''); }
  const fan = V => V.map((v, i) => arrow(at([0, 0]), at(v), tied[i] || tied[i - 1] ? GOLD : INK, 3)).join('') + dot(at([0, 0]), 4) + V.map((v, i) => dot(at(v), 5.5, tied[i] || tied[i - 1] ? GOLD : INK)).join('');
  function gauge(y, now, top) { const x = v => 30 + 300 * v / many; return box(30, y, 300, 8, RULE, { rx: 4 }) + box(30, y, 300 * now / many, 8, BLUE, { rx: 4 }) + line([x(top), y - 7], [x(top), y + 15], INK, 2.4) + word(clamp(x(top), 60, 326), y - 13, 'best ' + top.toFixed(2)) + word(30, y + 28, '0', { at: 'start' }) + word(330, y + 28, many + ' equal tiles', { at: 'end' }); }

  // The chart of "near": how much evenness is lost, against the distance from the best arrangement.
  const K = .5 * (1 + Math.sin(2 * Math.PI / N) / Math.sin(Math.PI / N)), X = u => 198 + 148 * u, Y = u => 182 - 148 * u, seen = [], planes = [{ at: [X(0), Y(0)], A: TOP.polar }]; let cloud = '';
  // How much an arrangement has to grow to reach the usual height, or less where it would leave its place at a side.
  const room = A => { const V = flat(A), side = k => F[2] * sum(V.map(v => Math.max(0, k * v[0]))), free = KIND === 'near' ? 84 : 168; return Math.min(tall(flat(TOP.polar)) / tall(V), free / side(1), free / side(-1)); };
  if (KIND === 'near') { let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, E = flat(TOP.polar); for (let i = 0; i < 260; i++) { const A = [0, 1, 2, 3].map(() => [.25 + rnd(), Math.PI * rnd()]).sort((a, b) => a[1] - b[1]), V = flat(A), at = [X(1 - evenness(V) / TOP.value), Y(apart(V, E))], k = room(A); cloud += dot(at, 1.7, SOFT, { opacity: .55 }); planes.push({ at, A: A.map(([r, a]) => [r * k, a]) }); } }
  function chart(u, v) { return area([[X(0), Y(0)], [X(0), Y(1)], [X(1 / K), Y(1)]], shade(GOLD, .22)) + word(X(.04), Y(.87), 'out of', { at: 'start' }) + word(X(.04), Y(.76), 'reach', { at: 'start' }) + line([X(0), Y(0)], [X(0), Y(1)], SOFT, 1.4) + line([X(0), Y(0)], [X(1), Y(0)], SOFT, 1.4) + cloud + line([X(0), Y(0)], [X(1 / K), Y(1)], GOLD, 2.4) + seen.map(p => dot(p, 2, BLUE, { opacity: .5 })).join('') + dot([X(u), Y(v)], 8, INK) + word(X(0) - 4, Y(1) - 14, 'distance from the best', { at: 'start' }) + word(X(1), Y(0) + 22, 'evenness lost', { at: 'end' }); }

  function draw() {
    const V = flat(P), e = evenness(V); let more = '', said;
    if (KIND === 'near') { const u = 1 - e / TOP.value, v = apart(V, flat(TOP.polar)), q = [X(u), Y(v)], z = seen.at(-1); if (held && (!z || Math.hypot(z[0] - q[0], z[1] - q[1]) > 4)) { seen.push(q); if (seen.length > 200) seen.shift(); } more = chart(u, v); said = u < 1e-9 ? 'The best arrangement' : u < 5e-4 ? 'Within 0.05% of the best' : `${share(u)}% less even, ${share(v)}% away`; }
    else if (KIND === 'even') { more = gauge(302, e, TOP.value); said = `As even as ${e.toFixed(2)} equal tiles`; }
    else { const g = groups(), b = best(g).value; more = gauge(286, e, b); said = held ? `Now as even as ${e.toFixed(2)} equal tiles` : g.every(x => x === 1) ? 'No arrows lined up' : `Groups ${g.slice().reverse().join(', ')}: best ${b.toFixed(2)}`; }
    show(tiles(V) + fan(V) + more + (held ? '' : Direct.grip(at(V[pick]), 15)), said);
  }
  const put = v => { for (let i = 0; i < N; i++) P[i] = [v[2 * i], v[2 * i + 1]]; size = v[2 * N]; draw(); }, home = (d = groups()) => glide([...P.flat(), size], [...best(d).polar.flat(), 1], put, 520);
  // After a drag the arrows keep their shape, and the picture settles to its usual height.
  const settle = () => { const want = room(P); if (Math.abs(want - size) > .02) glide([...P.flat(), size], [...P.flat(), want], v => { put(v); }, 300, () => { P = P.map(([r, a]) => [r * size, a]); size = 1; draw(); }); else draw(); };
  function move(i, p) { const x = (p[0] - F[0]) / F[2] / size, y = (F[1] - p[1]) / F[2] / size, lo = i ? P[i - 1][1] : 0, hi = i < N - 1 ? P[i + 1][1] : Math.PI, gap = KIND === 'ties' ? 0 : .02; let a = y < 0 ? (x < 0 ? Math.PI : 0) : Math.atan2(y, x); P[i] = [clamp(Math.hypot(x, y), .18, 1.65), clamp(a, lo + (i ? gap : 0), hi - (i < N - 1 ? gap : 0))]; draw(); }
  // In the chart of "near" every faint dot is a plane. A finger there shows the arrows of the nearest one.
  let visiting = false, shown = null; const visit = q => { const c = Direct.nearest(planes, q); if (c !== shown) { shown = c; glide([...P.flat(), size], [...c.A.flat(), 1], put, 420); } };
  const share = x => (100 * x).toFixed(x < .0995 ? 1 : 0), tips = () => flat(P).map((v, i) => ({ i, at: at(v) }));
  const work = {
    grab: p => !!Direct.nearest(tips(), p, 30),
    drag: p => { shown = null; if (visiting = KIND === 'near' && p[0] > 186) return visit; let { i } = Direct.nearest(tips(), p), first = true; return q => {
      if (first) { stop(); held = true; first = false; if (KIND !== 'ties') pick = i; else { let a = i, b = i; while (tied[a - 1]) a--; while (tied[b]) b++; if (b > a) { const w = Math.atan2(F[1] - q[1], q[0] - F[0]); i = w > P[i][1] ? b : a; if (i === b) tied[b - 1] = false; else tied[a] = false; } } }
      move(i, q); }; },
    end: () => { held = false; if (visiting) return; if (KIND !== 'ties') return settle(); tied = tied.map((t, i) => t || P[i + 1][1] - P[i][1] < .13); if (groups().length < 2) tied[tied.length - 1] = false; home(); },
    ...(KIND === 'ties' ? { tap: p => { const V = flat(P), g = tied.map((t, i) => ({ i, at: at([(V[i][0] + V[i + 1][0]) / 2, (V[i][1] + V[i + 1][1]) / 2]) })), k = Direct.nearest(g, p).i; toggle(k); } } : {}),
    ...(KIND === 'near' ? { tap: p => { work.drag(p)(p); work.end(); } } : {})
  };
  Direct.on(svg, work);
  function toggle(k) { tied[k] = !tied[k]; if (groups().length < 2) tied[k] = false; pick = k; home(); }
  const nudge = (dr, da) => { const [r, a] = P[pick]; stop(); held = true; move(pick, at([r * dr * Math.cos(a + da), r * dr * Math.sin(a + da)])); held = false; draw(); };
  if (KIND === 'ties') keys({ ArrowLeft: () => { pick = Math.min(N - 2, pick + 1); draw(); }, ArrowRight: () => { pick = Math.max(0, pick - 1); draw(); }, Enter: () => toggle(pick) });
  else keys({ ArrowLeft: () => nudge(1, .06), ArrowRight: () => nudge(1, -.06), ArrowUp: () => nudge(1.06, 0), ArrowDown: () => nudge(1 / 1.06, 0), Enter: () => { pick = (pick + 1) % N; draw(); } });
  if (btns[0]) btns[0].addEventListener('click', () => { tied.fill(false); seen.length = 0; home(); });
  if (KIND === 'even') { P[1] = [1.25, .74]; P[3] = [.62, 2.42]; } else if (KIND === 'near') { P[2] = [.6, 1.75]; } else { tied[1] = true; P = best(groups()).polar; }
  draw();
})();
