// Live picture for "The Price of a Key": three visits that share a van, a well and a day. A slider lets go of one of the three keys, or puts new rows of growing length into its links.
// Both ways the strain falls by the same amount, the price of the key. The model in price-core.js runs while one looks. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, btns, calm, BLUE, GOLD, INK, SOFT, RULE, PAPER, n, line, dot, box, word, show, rail, sweep, clamp, glide, stop } = Pic, P = Price, WIDE = 88, AT = [180, 164], RAIL = 334, PLATE = { y: 279, h: 28, w: 94, x: [58, 158, 258] }, COLOR = { van: GOLD, well: BLUE, day: INK }, SIZE = { van: 7.4, well: 5.4, day: 3.2 };
  // The slider: how far a key is let go. Its pull falls from 1 to 0, tenfold for every third of the way. With new rows it is their length in steps.
  const END = .001, pull = s => (END ** s - END) / (1 - END), place = p => Math.log(p * (1 - END) + END) / Math.log(END), MARKS = { pull: [[0, 'full pull'], [place(.1), '1/10'], [place(.01), '1/100'], [1, 'let go']], rows: [[0, 'no gap'], [.5, 'half a step'], [1, 'one step']] };
  const w = P.rest(P.start()), FULL = P.strain(w), found = {}, pan = [0, 0]; let U = WIDE, s = 0, heat = 0, hand = null, said = null, lit = -1, frame = 0, still = true, last = 1, idle = 0;
  const rows = () => w.r !== null, cap = t => t[0].toUpperCase() + t.slice(1), part = E => Math.round(100 * Math.max(0, E) / FULL), at = i => [AT[0] + pan[0] + U * w.x[2 * i], AT[1] + pan[1] - U * w.x[2 * i + 1]], see = c => [AT[0] + pan[0] + U * c[0], AT[1] + pan[1] - U * c[1]], hub = k => P.KEYS.indexOf(k);
  // The sign of a thing: a disc for the van, a ring for the well, a square for the day.
  const sign = (k, p, r) => k === 'van' ? dot(p, r, GOLD, { stroke: PAPER, strokeWidth: 1.5 }) : k === 'well' ? dot(p, r - 1.5, PAPER, { stroke: BLUE, strokeWidth: 4 }) : box(p[0] - r + 1, p[1] - r + 1, 2 * r - 2, 2 * r - 2, INK, { rx: 2, stroke: PAPER, strokeWidth: 1.5 });
  const band = (ps, wide, o) => `<path d="M${ps.map(p => n(p[0]) + ' ' + n(p[1])).join('L')}Z" fill="${SOFT}" stroke="${SOFT}" stroke-width="${n(wide)}" stroke-linejoin="round" stroke-linecap="round" opacity="${o}"/>`;
  const thick = k => k === w.key && !rows() ? 4 * w.pull ** .25 : 4;
  function draw() {
    const E = P.strain(w), k = w.key, L = P.LINKS, loose = l => l.k === k && w.pull === 0, own = L.filter(l => l.k === k), H = P.KEYS.map((_, i) => at(i));
    let art = dot(H[hub(k)], U, 'none', { stroke: COLOR[k], strokeWidth: 1.2, strokeDasharray: '2 5', opacity: .7 });
    // a visit is the hull of its copies. The copy of a weaker key hangs on by a thinner band
    for (let v = 0; v < 3; v++) { const mine = L.filter(l => l.v === v), firm = mine.filter(l => l.k !== k || rows() || w.pull === 1), weak = mine.find(l => !firm.includes(l)); art += band(firm.map(l => at(l.at)), 21, v === lit ? .5 : .24) + (weak && w.pull > 0 ? band([at(firm[0].at), at(weak.at)], 21 * w.pull ** .25, .24) : ''); }
    for (const l of L) { const c = COLOR[l.k], a = at(l.at), b = H[l.q]; if (l.k === k && rows()) { const y = at(10 + own.indexOf(l)); art += line(a, y, c, 2.5, { strokeDasharray: '1 5', strokeLinecap: 'round' }) + line(y, b, c, 4); } else art += line(a, b, c, Math.max(1.2, thick(l.k)), loose(l) ? { strokeDasharray: '5 4' } : {}); }
    for (const l of L) art += loose(l) ? dot(at(l.at), 4.2, PAPER, { stroke: COLOR[k], strokeWidth: 2 }) : dot(at(l.at), SIZE[l.k], COLOR[l.k], { stroke: PAPER, strokeWidth: 1.2 });
    if (rows() && w.r > .06) own.forEach((l, i) => { const [x, y] = at(10 + i), g = 6 * clamp(w.r / .3, 0, 1); art += box(x - g, y - g, 2 * g, 2 * g, PAPER, { stroke: COLOR[k], strokeWidth: 2.5, rx: 2 }); });
    P.KEYS.forEach((q, i) => { art += sign(q, H[i], 9.5); }); for (const [x, y, t, a] of names()) art += word(x, y, t, { at: a, halo: true });
    // the bar of the strain, with a mark for what is left without the pull of the chosen key
    const wide = 232 * Math.min(1, Math.max(0, E) / FULL); art += word(14, 26, 'strain', { at: 'start' }) + box(74, 14, 232, 13, RULE, { rx: 6.5 }) + (wide > .5 ? '<clipPath id="strain-bar"><rect width="232" height="13" x="74" y="14" rx="6.5"/></clipPath>' + box(74, 14, wide, 13, INK, { clipPath: 'url(#strain-bar)' }) : '');
    if (k in found) { const x = 74 + 232 * (1 - found[k] / 100); art += line([x, 9], [x, 32], COLOR[k], 3); }
    art += word(14, PLATE.y + 19, 'price', { at: 'start' }); P.KEYS.forEach((q, i) => { const x = PLATE.x[i], on = q === k; art += box(x, PLATE.y, PLATE.w, PLATE.h, PAPER, { rx: 6, stroke: on ? COLOR[q] : RULE, strokeWidth: on ? 2.5 : 1.5 }) + sign(q, [x + 14, PLATE.y + 14], 7) + word(x + 26, PLATE.y + 19, `${q} ${q in found ? Math.round(found[q]) + '%' : '?'}`, { at: 'start' }); });
    art += rail(RAIL, s, MARKS[rows() ? 'rows' : 'pull']);
    show(art, line_(E), !rows() && s > .97 ? 'Pull again' : 'Let go', rows() ? 'Take the rows out' : 'Put new rows in');
  }
  // The words change only when the layout is at rest. On the way there, the bar shows the strain.
  function line_(E) {
    if (hand) return 'Let go, and it settles'; if (said) return said; if (!still) return undefined; const left = part(E), K = cap(w.key);
    if (rows()) return s === 1 ? `New rows, one step long: ${100 - left}% gone` : s ? `New rows, ${w.r.toFixed(2)} steps: ${left}% left` : 'New rows, no gap yet';
    if (s === 1) return Object.keys(found).length === 3 ? 'All three prices: the van costs most' : `${K} let go: its price is ${100 - left}%`; return s ? `${K} at ${w.pull >= .1 ? Math.round(100 * w.pull) : +(100 * w.pull).toPrecision(w.pull < .01 ? 1 : 2)}% pull: ${left}% strain left` : 'All three keys pull: full strain';
  }
  // While a hand pulls, the other visits hold on to their places. Afterwards the weak spring is stronger at first, and fades when things have nearly stopped.
  function advance(far) { heat = heat > .05 ? (last > 3e-4 ? .997 : .96) * heat : 0; last = P.step(w, hand, last > 2e-3 ? .03 : .001, hand ? .3 : P.TIDY * (1 + 100 * heat), far); return last; }
  // The names, as [x, y, text, anchor]. They stand outside, away from the middle of the visits.
  function names() {
    const C = [0, 1, 2].map(v => see(P.center(w, v))), m = [0, 1].map(j => (C[0][j] + C[1][j] + C[2][j]) / 3), out = P.KEYS.map((q, i) => { const p = at(i), left = p[0] < m[0]; return q === 'van' ? [p[0], p[1] + 26, q, 'middle'] : [p[0] + (left ? -16 : 16), p[1] + 5, q, left ? 'end' : 'start']; });
    C.forEach((c, v) => { const o = [c[0] - m[0], c[1] - m[1]], d = Math.hypot(...o) || 1; out.push([c[0] + 27 * o[0] / d, c[1] + 27 * o[1] / d + 5, `visit ${v + 1}`, o[0] / d > .4 ? 'start' : o[0] / d < -.4 ? 'end' : 'middle']); });
    for (const t of out) { const b = 7.2 * t[2].length, l = { start: 0, middle: b / 2, end: b }[t[3]]; t.push(t[0] - l, t[0] - l + b); if (hand) t[0] += Math.max(0, 1 - t[4]) - Math.max(0, t[5] - 359); } return out;
  }
  // Where the picture is looked at, and from how far: as near as everything has room between the bar and the prices.
  function goal() {
    if (hand) return [...pan, U]; const was = [...pan, U]; let g = null; pan[0] = pan[1] = 0;
    for (U = WIDE; !g; U--) { const X = [], Y = []; for (let i = 0; i < w.x.length / 2; i++) { const p = at(i); X.push(p[0] - 9, p[0] + 9); Y.push(p[1] - 9, p[1] + 9); } const ring = at(hub(w.key)); X.push(ring[0] - U - 1, ring[0] + U + 1); for (const t of names()) { X.push(t[4], t[5]); Y.push(t[1] - 11, t[1] + 4); } const a = Math.min(...X), b = Math.max(...X), c = Math.min(...Y), d = Math.max(...Y); if (b - a <= 356 && d - c <= 240 || U < 40) g = [clamp(0, 2 - a, 358 - b), clamp(0, 34 - c, 274 - d), U]; }
    [pan[0], pan[1], U] = was; return g;
  }
  function after() { still = true; if (!hand && s === 1) found[w.key] = 100 * (FULL - P.strain(w)) / FULL; }
  function run() { heat = 1; idle = 0; still = false; if (calm.matches) { for (let i = 0; i < (hand ? 60 : 1500); i++) if (advance() < 2e-6 && !heat) break; const g = goal(); pan[0] = g[0]; pan[1] = g[1]; U = g[2]; if (!hand) after(); return draw(); } if (!frame) frame = requestAnimationFrame(tick); }
  function tick() { frame = 0; let t = 0; for (let i = 0; i < 4; i++) t = Math.max(t, advance(hand ? .12 : .03)); const g = goal(), d = Math.hypot(g[0] - pan[0], g[1] - pan[1]); pan[0] += .15 * (g[0] - pan[0]); pan[1] += .15 * (g[1] - pan[1]); U += .15 * (g[2] - U); idle = !hand && t < 1e-5 && d < .3 ? idle + 1 : 0; if (idle > 2) after(); draw(); if (!still) frame = requestAnimationFrame(tick); }
  function put(v) { s = v; said = null; lit = -1; if (rows()) P.gap(w, v); else w.pull = v === 0 ? 1 : v === 1 ? 0 : pull(v); run(); }
  function choose(k) { stop(); if (k === w.key) return put(s); P.close(w); w.key = k; w.pull = 1; last = 1; put(0); }
  const to = (v, ms, then) => glide([s], [v], q => put(q[0]), ms, then), letGo = () => { if (rows()) { P.close(w); w.pull = 1; last = 1; s = 0; } to(s > .97 ? 0 : 1, 1100); }, NAMES = ['Visit 1: same well as visit 2', 'Visit 2: the well of 1, the day of 3', 'Visit 3: same day as visit 2'];
  function rowsIn() { if (rows()) return to(0, 900, () => { P.close(w); w.pull = 1; put(0); }); w.pull = 1; s = 0; P.open(w); to(1, 1700); }
  // What a hand can take: a thing, a visit, or a copy that has been let go.
  function near(p, reach = 22) { let best = null, d = reach; P.KEYS.forEach((k, i) => { const q = at(i), e = Math.hypot(q[0] - p[0], q[1] - p[1]); if (e < d) { d = e; best = { k, on: [[i, 1]] }; } }); for (let v = 0; v < 3; v++) { const q = see(P.center(w, v)), e = Math.hypot(q[0] - p[0], q[1] - p[1]); if (e < d) { d = e; best = { v, on: P.row(w, v) }; } }
    if (!w.pull) for (const l of P.LINKS) if (l.k === w.key) { const q = at(l.at), e = Math.hypot(q[0] - p[0], q[1] - p[1]); if (e < d) { d = e; best = { k: l.k, on: [[l.at, 1]] }; } } return best; }
  const plate = p => p[1] > PLATE.y - 8 && p[1] < PLATE.y + PLATE.h + 4 ? P.KEYS.find((_, i) => p[0] > PLATE.x[i] - 3 && p[0] < PLATE.x[i] + PLATE.w + 3) : null;
  function take(p) { const f = near(p, 26); if (!f) return null; const from = P.spot(w, f.on); return q => { said = null; lit = f.v ?? -1; hand = { on: f.on, at: [from[0] + clamp(q[0], 14, 346) / U - p[0] / U, from[1] - clamp(q[1], 44, 266) / U + p[1] / U] }; run(); }; }
  sweep(RAIL, () => s, v => put(v < .012 ? 0 : v > .985 ? 1 : v), {
    hold: p => !!near(p, 13), other: take, end: () => { if (hand) { hand = null; lit = -1; last = 1; run(); } }, enter: letGo, step: 1 / 24,
    tap: p => { const k = plate(p); if (k) return choose(k); const f = near(p, 24); if (!f) return false; if (f.k) return choose(f.k); stop(); lit = lit === f.v ? -1 : f.v; said = lit < 0 ? null : NAMES[f.v]; draw(); },
  });
  const next = d => choose(P.KEYS[(hub(w.key) + d + 3) % 3]); Pic.keys({ ArrowUp: () => next(-1), ArrowDown: () => next(1) }); btns[0].onclick = letGo; btns[1].onclick = rowsIn;
  if (Pic.out.style) Pic.out.style.flexBasis = '100%';   // the buttons stay below the line, however short it is
  draw();
})();
