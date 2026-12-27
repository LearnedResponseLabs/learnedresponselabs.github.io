// Drawing for "Weights on positroid cells". The mathematics is in weights-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const $ = id => document.getElementById(id), fan = $('fan-main'), plot = $('fan-plot'); if (!fan) return;
  const n = 5, W = Weights, blue = 'var(--accent)', gold = 'var(--inverse)', rule = 'var(--rule)', ink = 'var(--ink)', muted = 'var(--muted)', paper = 'var(--surface)', F = x => x.toFixed(1), pct = x => (100 * x).toFixed(1) + '%';
  const shade = (c, t) => `color-mix(in srgb, ${c} ${Math.round(100 * t)}%, ${paper})`, text = (x, y, s, a = 'middle', k = 13, more = '') => `<text x="${F(x)}" y="${F(y)}" text-anchor="${a}" font-size="${F(k * grow)}" ${more}>${s}</text>`; let grow = 1; const fit = el => { grow = Math.min(1.32, Math.max(1, 300 / (el.clientWidth || 300))); };
  const O = [150, 168], R = 136, names = W.pairs(n).map(([i, j]) => `${i + 1}${j + 1}`);
  let heavy = 2, weight = 1, best, path, V, scale, trail = [], low = null, held = null, moved = false, guided = false, shown = null;
  const polar = v => [Math.hypot(v[0], v[1]), Math.atan2(v[1], v[0])], place = v => [O[0] + scale * v[0], O[1] - scale * v[1]], onArc = (a, r) => [O[0] + r * Math.cos(a), O[1] - r * Math.sin(a)];
  function choose() { best = W.best(Array.from({ length: n }, (_, i) => i === heavy ? weight : 1)); path = W.path(best); scale = 108 / Math.max(...best.V.map(v => polar(v)[0])); home(); }
  function home() { shown = null; V = best.V.map(v => v.slice()); trail = []; low = null; moved = guided = false; $('fan-drift').value = 0; draw(); }
  function drawFan(now) {
    fit(fan); let a = 0, out = ''; best.widths.forEach((w, i) => { const p = onArc(a, R), q = onArc(a + w, R); out += `<path d="M${O.map(F)}L${p.map(F)}A${R} ${R} 0 0 0 ${q.map(F)}Z" fill="${shade(i === heavy ? gold : blue, i % 2 ? .13 : .24)}" stroke="${paper}" stroke-width="1.5"/>`; a += w; });
    best.V.forEach(v => { const p = place(v); if (moved) out += `<path d="M${O.map(F)}L${p.map(F)}" stroke="${muted}" stroke-width="1.6" stroke-dasharray="4 4" fill="none"/>`; });
    if (shown !== null) { const [i, j] = W.pairs(n)[shown], half = v => place(v.map(x => .6 * x)), q = [half(V[i]), half([0, 1].map(k => V[i][k] + V[j][k])), half(V[j])]; out += `<path d="M${O.map(F)}L${q.map(p => p.map(F)).join('L')}Z" fill="${shade(i === heavy || j === heavy ? gold : blue, .5)}" stroke="${paper}" stroke-width="1.5"/>`; }
    V.forEach((v, i) => { const p = place(v), c = i === heavy ? gold : blue; out += `<path d="M${O.map(F)}L${p.map(F)}" stroke="${c}" stroke-width="4" stroke-linecap="round" fill="none"/>`; });
    V.forEach((v, i) => { const p = place(v), c = i === heavy ? gold : blue; out += `<g class="drag" data-i="${i}" tabindex="0" role="button" aria-label="Arrow ${i + 1}, weight ${best.w[i].toFixed(2)}. Arrow keys turn it and change its length."><circle cx="${F(p[0])}" cy="${F(p[1])}" r="20" fill="transparent"/><circle cx="${F(p[0])}" cy="${F(p[1])}" r="10.5" fill="${c}" stroke="${paper}" stroke-width="2"/>${text(p[0], p[1] + 4.5, i + 1, 'middle', 13, `style="fill:${paper};font-weight:600"`)}</g>`; });
    const top = Math.max(...best.want, ...now.p), x0 = 16, w = 27, base = 262, h = 58;
    out += text(14, 194, 'Tile areas. Lines: wanted.', 'start', 12.5);
    now.p.forEach((p, k) => { const x = x0 + k * w, y = base - h * p / top, t = base - h * best.want[k] / top, on = W.pairs(n)[k].includes(heavy); out += `<rect x="${F(x)}" y="${F(y)}" width="19" height="${F(base - y)}" fill="${shade(on ? gold : blue, k === shown ? 1 : .62)}"/><path d="M${F(x - 2.5)} ${F(t)}h24" stroke="${ink}" stroke-width="2"/>` + text(x + 9.5, 277, names[k], 'middle', 12); });
    if (!moved) out += Direct.grip(place(V[heavy]), 17); const focus = document.activeElement?.dataset?.i; fan.innerHTML = out; if (focus !== undefined && held === null) fan.querySelector(`[data-i="${focus}"]`)?.focus();
  }
  function drawPlot(now) {
    fit(plot); const X = q => 46 + q * 238, Y = q => 236 - q * 218, f = best.floor, dots = trail.map(([a, b]) => `<circle cx="${F(X(a))}" cy="${F(Y(b))}" r="2.2" fill="${shade(gold, .55)}"/>`).join('');
    plot.innerHTML = [0, .5, 1].map(q => `<path d="M${X(0)} ${F(Y(q))}H${X(1)}M${F(X(q))} ${Y(0)}V${Y(1)}" stroke="${rule}" fill="none"/>` + text(42, Y(q) + 4, 100 * q + '%', 'end', 11.5) + text(X(q), 252, 100 * q + '%', q === 1 ? 'end' : 'middle', 12)).join('') +
      `<path d="M${X(0)} ${Y(0)}L${X(1)} ${F(Y(f))}V${Y(0)}Z" fill="${shade(blue, .16)}"/><path d="M${X(0)} ${Y(0)}L${X(1)} ${F(Y(f))}" stroke="${blue}" stroke-width="2.4"/>` + text(X(.99), Y(.13), 'no arrangement', 'end', 12.5) + text(X(.99), Y(.13) + 15 * grow, 'lands here', 'end', 12.5) + text(X(0) + 4, 13, 'Score lost', 'start', 12.5) + text(X(1), 271, 'Pattern changed', 'end', 12.5) + dots +
      `<circle cx="${F(X(now.changed))}" cy="${F(Y(now.lost))}" r="7" fill="${gold}" stroke="${paper}" stroke-width="2"/>`;
  }
  function draw() {
    const now = W.compare(V, best); if (now.changed > 1e-4) { const p = trail[trail.length - 1]; if (!p || Math.hypot(p[0] - now.changed, p[1] - now.lost) > .012) trail.push([now.changed, now.lost]); if (trail.length > 160) trail.shift(); if (now.changed > .01 && (low === null || now.ratio < low)) low = now.ratio; }
    drawFan(now); drawPlot(now); const r = now.changed > 1e-4 ? now.ratio : null;
    $('fan-weight-out').textContent = '× ' + weight.toFixed(2); $('fan-weight-name').textContent = `Weight on arrow ${heavy + 1}, the gold one`; $('fan-changed').textContent = pct(now.changed); $('fan-lost').textContent = pct(now.lost); $('fan-ratio').textContent = r === null ? '–' : r.toFixed(3); $('fan-floor').textContent = best.floor.toFixed(3);
    const cheap = r !== null && r < best.floor * 1.01; $('fan-ratio').className = cheap ? '' : 'hot';
    $('fan-say').innerHTML = r === null ? (weight === 1 ? `<b>The best arrangement.</b> Equal weights give five equal slices. Its fit to the wanted areas is ${pct(best.fit)}. Drag an arrow to leave it.` : `<b>The best arrangement</b> for these weights. Arrow ${heavy + 1} has a slice of ${F(best.widths[heavy] * 180 / Math.PI)}°, and the five slices still fill the half turn. The fit is ${pct(best.fit)}.`) :
      guided ? `<b>No arrangement changes this much for less.</b> ${cheap ? 'The first small steps run along the floor. Keep going.' : `The path starts at the floor and climbs. Here it costs ${r.toFixed(2)} per unit.`}` : cheap ? '<b>Close to the floor.</b> You are within 1% of it.' : now.changed < .01 ? 'A small step. Keep going, and watch the price of each bit of change.' : shown !== null ? `<b>Tile ${names[shown]} belongs to arrows ${names[shown][0]} and ${names[shown][1]}.</b> The six other tiles that use one of them change too. The cost is ${r.toFixed(2)} per unit, and the floor is ${best.floor.toFixed(3)}.` : `This change costs ${r.toFixed(2)} per unit. ${low !== null && low < r - .005 ? `Your lowest so far is ${low.toFixed(3)}. ` : ''}The floor is ${best.floor.toFixed(3)}.`;
  }
  // Arrows keep their order and stay in the upper half plane, so that no area turns negative.
  function put(i, r, a) { const A = V.map(v => polar(v)[1]), lo = i ? A[i - 1] : 0, hi = i < n - 1 ? A[i + 1] : Math.PI; a = Math.min(Math.max(a, Math.max(lo, 0)), Math.min(hi, Math.PI)); r = Math.min(Math.max(r, 14 / scale), R / scale); V[i] = [r * Math.cos(a), r * Math.sin(a)]; shown = null; moved = true; guided = false; $('fan-drift').value = 0; draw(); }
  const barAt = p => p[1] > 196 ? Math.min(9, Math.max(0, Math.floor((p[0] - 12) / 27))) : null, topOf = k => { const p = W.areas(V); return 262 - 58 * p[k] / Math.max(...best.want, ...p); };
  function lift(k, y) {
    const goal = Math.min(1, Math.max(.05, (262 - y) / 58)); shown = k;
    for (let t = 0; t < 24; t++) { const p = W.areas(V), s = Math.min(1.25, Math.max(.8, Math.sqrt(goal * Math.max(...best.want, ...p) / p[k]))); for (const i of W.pairs(n)[k]) { const [r, a] = polar(V[i]), l = Math.min(Math.max(r * s, 14 / scale), R / scale); V[i] = [l * Math.cos(a), l * Math.sin(a)]; } }
    moved = true; guided = false; $('fan-drift').value = 0; draw();
  }
  const spot = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(fan.getScreenCTM().inverse()), x = p.x - O[0], y = O[1] - p.y; return [Math.hypot(x, y) / scale, y < 0 ? (x < 0 ? Math.PI : 0) : Math.atan2(y, x)]; };
  // The arrow with the closest tip goes to the hand, wherever on the fan the hand comes down.
  const tips = () => V.map((v, i) => ({ i, at: place(v) }));
  Direct.on(fan, { end: () => { held = null; }, grab: p => { const k = barAt(p); return k !== null ? Math.abs(p[1] - topOf(k)) < 20 : !!Direct.nearest(tips(), p, 26); }, drag: p => { const k = barAt(p); if (k !== null) return q => lift(k, q[1]); if (p[1] > 188) return null; const { i } = Direct.nearest(tips(), p); return (q, e) => { held = i; put(i, ...spot(e)); }; } });
  fan.addEventListener('keydown', e => { const g = e.target.closest('.drag'), d = { ArrowLeft: [1, .04], ArrowRight: [1, -.04], ArrowUp: [1.04, 0], ArrowDown: [1 / 1.04, 0] }[e.key]; if (!g || !d) return; e.preventDefault(); const i = Number(g.dataset.i), [r, a] = polar(V[i]); put(i, r * d[0], a + d[1]); });
  // On the chart, drag sideways to set how much of the pattern changes along the cheapest path.
  const along = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(plot.getScreenCTM().inverse()), c = Math.min(Math.max((p.x - 46) / 238, 0), 1), t = Math.min(1, Math.asin(Math.sqrt(1 - Math.sqrt(1 - c))) / path.end); $('fan-drift').value = t; if (t < .004) return home(); V = path.at(t); moved = guided = true; draw(); };
  Direct.on(plot, { drag: () => (q, e) => along(e) });
  $('fan-weight').oninput = e => { weight = 2 ** Number(e.target.value); choose(); };
  $('fan-drift').oninput = e => { const t = Number(e.target.value); if (!t) return home(); V = path.at(t); moved = guided = true; draw(); };
  $('fan-next').onclick = () => { heavy = (heavy + 1) % n; if (weight === 1) { weight = 4; $('fan-weight').value = 2; } choose(); }; $('fan-home').onclick = home; $('fan-even').onclick = () => { weight = 1; $('fan-weight').value = 0; choose(); };
  choose(); addEventListener('resize', draw);
})();
