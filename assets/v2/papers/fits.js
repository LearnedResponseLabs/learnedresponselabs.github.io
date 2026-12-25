// Live picture for "Which Sheet Fits the Circle?": all sheets with one outline, open on the left and folded on the right. Pulling an inner corner moves
// through them, and exactly one folds so that every corner lies on the circle. Mathematics in fits-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, out, btns, BLUE, GOLD, INK, SOFT, PAPER, line, dot, area, word, show, clamp, keys, glide, stop } = Pic, F = Fits, NEAR = .015, FAR = .004;
  // Where the two drawings stand. The open sheet has its own scale. The folded one stays inside the picture for every sheet and all creases.
  const middle = (() => { const x = F.rim.map(i => F.corners([0, 0]).open[i]); return [0, 1].map(j => (Math.max(...x.map(p => p[j])) + Math.min(...x.map(p => p[j]))) / 2); })();
  const V = { open: { at: [84, 136], u: 36, o: middle, r: 1 }, folded: { at: [262, 136], u: 61, o: F.circle.at, r: F.circle.r } };
  const place = (v, p) => { const { at, u, o, r } = V[v]; return [at[0] + u * (p[0] - o[0]) / r, at[1] - u * (p[1] - o[1]) / r]; }, back = (v, q) => { const { at, u, o, r } = V[v]; return [o[0] + r * (q[0] - at[0]) / u, o[1] - r * (q[1] - at[1]) / u]; };
  // Sheets on the way from the one that fits to the end of the region, in the direction of an angle.
  const sheet = (degrees, share = .55) => { const a = degrees * Math.PI / 180; return F.toward([0, 0], [9 * Math.cos(a), 9 * Math.sin(a)]).map(x => share * x); };
  let T = [...F.rim, ...['013', '015', '145', '156', '134', '135'].map(s => F.at.get(s))], X = sheet(126), pick = F.at.get('135'), fresh = true, turn = 0;
  const inner = S => S.filter(i => !F.rim.includes(i)), off = X => { const y = F.corners(X).folded; return Math.max(...inner(T).map(i => Math.abs(F.radius(y[i]) - 1))); }, fits = () => off(X) < FAR;
  // The line below the picture changes many times while a hand is at work. It is read aloud once, when the drawing has come to rest.
  let rest = 0; const hush = () => { out.setAttribute('aria-live', 'off'); clearTimeout(rest); rest = setTimeout(() => { const said = out.textContent; out.setAttribute('aria-live', 'polite'); out.textContent = ''; out.textContent = said; }, 500); };
  // `was` is the pattern before a change of the creases, and u how much of the new one can be seen.
  function draw(was = null, u = 1) {
    const at = F.corners(X), layers = was ? [[was, 1 - u], [T, u]] : [[T, 1]], good = fits(); if (!fresh) hush(); let art = word(V.open.at[0], 24, 'open') + word(V.folded.at[0], 24, 'folded flat');
    const paper = v => layers.map(([S, o]) => F.facets(S).sort((a, b) => a.white - b.white).map(q => area(q.corners.map(i => place(v, at[v][i])), BLUE, { fillOpacity: (q.white ? .1 : .4) * o, stroke: INK, strokeWidth: 1, strokeOpacity: .6 * o, strokeLinejoin: 'round' })).join('')).join('');
    art += paper('open') + paper('folded') + dot(V.folded.at, V.folded.u, 'none', { stroke: good ? BLUE : SOFT, strokeWidth: good ? 4 : 1.5 });
    for (const [S, o] of layers) for (const i of inner(S)) { const r = F.radius(at.folded[i]), p = place('folded', at.folded[i]), c = V.folded.at; if (Math.abs(r - 1) > FAR) art += line(p, [c[0] + (p[0] - c[0]) / r, c[1] + (p[1] - c[1]) / r], GOLD, 3, { opacity: o }); }
    for (const v of ['open', 'folded']) { art += F.rim.map(i => dot(place(v, at[v][i]), 3.4, INK)).join(''); for (const [S, o] of layers) art += inner(S).map(i => dot(place(v, at[v][i]), i === pick ? 7.5 : 6, Math.abs(F.radius(at.folded[i]) - 1) > FAR ? GOLD : BLUE, { stroke: PAPER, strokeWidth: 1.5, opacity: o })).join(''); }
    show(art + (was ? '' : ['folded', ...(fresh ? ['open'] : [])].map(v => Direct.grip(place(v, at[v][pick]), 15)).join('')), good ? 'Every corner is on the circle' : `Farthest corner: ${Math.max(1, Math.round(100 * off(X)))}% off the circle`, good ? 'Another sheet' : 'Fit the circle');
  }
  // While a hand is at work, the sheet that fits catches it from nearby.
  const put = Y => { X = off(Y) < NEAR ? [0, 0] : Y; draw(); }, go = (Y, ms = 700) => { stop(); fresh = false; glide(X, Y, v => { X = v; draw(); }, ms); };
  function near(p, reach) { const at = F.corners(X); let best = null, d = reach; for (const v of ['folded', 'open']) for (const i of inner(T)) { const q = place(v, at[v][i]), e = Math.hypot(p[0] - q[0], p[1] - q[1]) - (i === pick ? 3 : 0); if (e < d) { d = e; best = { v, i, o: [q[0] - p[0], q[1] - p[1]] }; } } return best; }
  function crease(i) { // a square move at the corner i, or at the next corner that has one
    const all = F.moves(T), m = i === undefined ? all[turn++ % all.length] : all.find(m => m[0] === i); if (!m) return false;
    stop(); fresh = false; const was = T; T = T.map(j => j === m[0] ? m[1] : j); if (pick === m[0]) pick = m[1]; glide([0], [1], u => draw(u[0] < 1 ? was : null, u[0]), 450); return true;
  }
  const others = [300, 30, 200, 80, 345, 126]; let next = 0;
  Direct.on(svg, {
    grab: p => !!near(p, 17),
    tap: p => {
      const h = near(p, 17); if (h) { if (h.i !== pick || !crease(h.i)) { pick = h.i; fresh = false; draw(); } return; } const v = p[0] < 172 ? 'open' : 'folded', to = back(v, p); let Y = F.follow(X, pick, v, to);
      // A corner that is already as near to the finger as it can come leaves the tap to the nearest other one.
      if (Math.hypot(Y[0] - X[0], Y[1] - X[1]) < 1e-3) { const at = F.corners(X)[v], miss = i => Math.hypot(at[i][0] - to[0], at[i][1] - to[1]); pick = inner(T).filter(i => i !== pick).reduce((a, b) => miss(b) < miss(a) ? b : a); Y = F.follow(X, pick, v, to); }
      go(off(Y) < NEAR ? [0, 0] : Y);
    },
    drag: p => { const h = near(p, 26); let from = null; return q => { if (!from) { stop(); fresh = false; if (h) pick = h.i; from = F.corners(X); } const v = h ? h.v : p[0] < 172 ? 'open' : 'folded', a = place(v, from[v][pick]), t = h ? [q[0] + h.o[0], q[1] + h.o[1]] : [a[0] + q[0] - p[0], a[1] + q[1] - p[1]]; put(F.follow(X, pick, v, back(v, t))); }; },
  });
  const nudge = (x, y) => { stop(); fresh = false; const p = place('folded', F.corners(X).folded[pick]); put(F.follow(X, pick, 'folded', back('folded', [p[0] + x, p[1] + y]))); };
  keys({ ArrowLeft: () => nudge(-5, 0), ArrowRight: () => nudge(5, 0), ArrowUp: () => nudge(0, -5), ArrowDown: () => nudge(0, 5), Enter: () => { const I = inner(T); stop(); fresh = false; pick = I[(I.indexOf(pick) + 1) % I.length]; draw(); } });
  btns[0].onclick = () => go(fits() ? sheet(others[next++ % others.length], .7) : [0, 0], 900); btns[1].onclick = () => crease(); draw();
})();
