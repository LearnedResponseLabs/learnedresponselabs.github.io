// The live picture on the page of "Recovering Standard BCFW Diagrams from Frozen Domino Weights".
// Three chords on eleven markers. Below them each weight is a row of dots, one dot for each label in its list.
// SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  // model: these functions do not touch the page
  const N = 11, K = 3, SHORT = 4;
  // Table 1 of the paper. D lists chords [start, end] in the order of their starts. Each function is [place in D, letter, sorted labels].
  function functions(D, n) {
    const E = new Map(D), up = new Map(), kid = new Map(), ends = new Set(E.values()), open = [], P = x => [x, x + 1], out = [];
    for (const [a, d] of D) {
      while (open.length && E.get(open.at(-1)) <= a) open.pop();
      const p = open.at(-1) || 0; up.set(a, p); if (p && E.get(p) === d) kid.set(p, a); open.push(a);
    }
    const tail = (a, skip, tilde) => {
      let p = up.get(a); if (tilde && p && p === a - 1) return [p];
      const w = [n]; for (; p; p = up.get(p)) if (E.get(p) !== skip) { skip = E.get(p); w.push(...P(p), ...P(skip)); }
      return w;
    };
    D.forEach(([a, d], i) => {
      const p = up.get(a), same = p > 0 && kid.get(p) === a, sticky = p > 0 && p === a - 1, put = (c, ...w) => out.push([i, c, w.flat().sort((x, y) => x - y)]);
      if (!E.has(a + 1)) put('α', a + 1, P(d), tail(a, d));
      if (!ends.has(a) && !(same && sticky)) put('β', a, P(d), tail(a, d, true));
      if (!kid.has(a)) { put('δ', P(a), d, tail(a, 0, true)); put('ε', P(a), P(d)); }
      if (E.has(d) && up.get(d) === p) put('γ', tail(a, 0, true), P(a), P(d), P(E.get(d)), tail(d, E.get(d)));
      else if (same && sticky) put('γ', tail(p, 0, true), p, a, a + 1);
      else if (same) put('γ', tail(p, 0, true), P(p), P(a), P(d), tail(a, d));
      else put('γ', P(a), d + 1, tail(a, 0, true));
    });
    return out;
  }
  const allowed = (D, n) => D.every(([a, d], i) => a >= 1 && a + 2 <= d && d <= n - 2 && D.every(([b, e], j) => i === j || a !== b && !(a < b && b < d && d < e)));
  function drawings(k, n) {
    const out = [], grow = D => { if (D.length === k) return out.push(D); for (let a = (D.length ? D.at(-1)[0] : 0) + 1; a <= n - 4; a++) for (let d = a + 2; d <= n - 2; d++) if (allowed([...D, [a, d]], n)) grow([...D, [a, d]]); };
    grow([]); return out;
  }
  const short = (D, n, most) => [...new Set(functions(D, n).map(f => f[2]).filter(w => w.length <= most).map(String))].sort().join(' ');
  // end of the model
  const el = document.querySelector('[data-fig="frozen-weights"]'); if (!el) return;
  const svg = el.querySelector('svg'), out = el.querySelector('output'), btn = el.querySelector('button'), f1 = x => x.toFixed(1), calm = matchMedia('(prefers-reduced-motion:reduce)');
  const X0 = 25, W = 31, Y = 108, TOP = 162, STEP = 12.4, x = i => X0 + (i - 1) * W, mid = s => x(s) + W / 2, alike = new Map();
  for (const D of drawings(K, N)) { const s = short(D, N, SHORT); alike.set(s, [...alike.get(s) || [], D]); }
  const PAIR = [...alike.values()].find(g => g.length > 1);
  let C = PAIR[0].map(c => [...c]), pick = [1, 0], lit = null, hold = null, seen = C.map(() => [0, 0]), rows = new Map(), clock = 0, frame = 0;
  const order = () => C.map((c, i) => i).sort((i, j) => C[i][0] - C[j][0]), sorted = () => order().map(i => C[i]);
  // Ends that share a gap stand side by side: the inner chord's end first, and a start after all ends.
  function places(D) {
    const at = D.map(() => [0, 0]);
    for (let s = 1; s <= N - 2; s++) {
      const here = [...D.map((c, i) => [i, 1]).filter(([i]) => D[i][1] === s).sort((u, v) => D[v[0]][0] - D[u[0]][0]), ...D.map((c, i) => [i, 0]).filter(([i]) => D[i][0] === s)];
      here.forEach(([i, e], j) => { at[i][e] = mid(s) + (j - (here.length - 1) / 2) * 9; });
    }
    return at;
  }
  const arc = ([a, b], look) => `<path d="M${f1(a)} ${Y}A${f1((b - a) / 2)} ${f1(14 + .3 * (b - a))} 0 0 1 ${f1(b)} ${Y}" fill="none" stroke-linecap="round" ${look}/>`;
  // What the picture should show now: a place for every chord end, and for every dot.
  function aim() {
    const at = places(C), ids = order(), list = new Map();
    // A held end follows the hand inside its gap. In a gap it shares, it takes its place in the row, so chords never cross.
    if (hold) for (const e of [0, 1]) if (hold.x[e] !== null && !C.some((c, j) => j !== hold.i && c.includes(C[hold.i][e]))) at[hold.i][e] = Math.max(mid(C[hold.i][e]) - 13, Math.min(mid(C[hold.i][e]) + 13, hold.x[e]));
    for (const [i, letter, w] of functions(sorted(), N)) { const s = String(w), r = list.get(s); if (r) r.from.push(ids[i]); else list.set(s, { key: ids[i] + letter, w, from: [ids[i]] }); }
    const all = [...list.values()].sort((u, v) => u.w.length - v.w.length || u.w.map((a, i) => a - v.w[i]).find(Boolean)); let y = TOP, long = false;
    for (const r of all) {
      if (!long && r.w.length > SHORT) { long = true; y += 24; }
      r.y = y; y += STEP; r.xs = r.w.map((a, j) => { const m = r.w.filter(b => b === a).length; return x(a) + (j - r.w.indexOf(a) - (m - 1) / 2) * Math.min(8.6, 25 / m); });
    }
    return { at, all, twin: alike.get(short(sorted(), N, SHORT)).find(D => String(D) !== String(sorted())) };
  }
  let goal = aim();
  function draw(t) {
    const quick = calm.matches || !clock, u = quick ? 1 : 1 - Math.exp(-(t - clock) / 60); clock = t || 1; let moving = false;
    const go = (from, to) => { if (Math.abs(to - from) < .3) return to; moving = true; return from + (to - from) * u; }, { at, all, twin } = goal;
    seen = seen.map((c, i) => c.map((v, e) => hold || quick ? at[i][e] : go(v, at[i][e])));
    const next = new Map();
    for (const r of all) {
      const was = rows.get(r.key), xs = was ? r.xs.map((v, j) => go(was.xs[Math.min(was.xs.length - 1, Math.round(j * (was.xs.length - 1) / Math.max(1, r.xs.length - 1)))], v)) : r.xs;
      next.set(r.key, { xs: quick ? r.xs : xs, y: quick || !was ? r.y : go(was.y, r.y), o: quick || was && was.o + u > .95 ? 1 : was ? was.o + u : Math.min(u, .9) }); if (next.get(r.key).o < 1) moving = true;
    }
    rows = next;
    const on = r => lit === null || (typeof lit === 'number' ? r.from.includes(lit) : r.key === lit), chordOn = i => lit === null || (typeof lit === 'number' ? lit === i : all.some(r => r.key === lit && r.from.includes(i))), firstLong = all.find(r => r.w.length > SHORT);
    const other = twin ? places(twin).filter((_, i) => !C.some(c => String(c) === String(twin[i]))) : [];
    svg.innerHTML = `<g stroke="var(--rule)" stroke-width="1">${Array.from({ length: N }, (_, i) => `<line x1="${x(i + 1)}" y1="${Y + 26}" x2="${x(i + 1)}" y2="${f1(all.at(-1).y + 6)}"/>`).join('')}</g>`
      + other.map(p => arc(p, 'stroke="var(--muted)" stroke-width="2.4" stroke-dasharray="5 6"')).join('') + seen.map((p, i) => arc(p, `stroke="var(--ink)" stroke-width="3.2" opacity="${chordOn(i) ? 1 : .25}"`)).join('')
      + `<line x1="${x(1) - 10}" y1="${Y}" x2="${x(N) + 10}" y2="${Y}" stroke="var(--ink)" stroke-width="1.6"/>` + Array.from({ length: N }, (_, i) => `<circle cx="${x(i + 1)}" cy="${Y}" r="2.6" fill="var(--ink)"/>`).join('')
      + other.flatMap(p => p).filter(a => !seen.some(c => c.some(v => Math.abs(v - a) < 7))).map(a => `<circle cx="${f1(a)}" cy="${Y}" r="5" fill="var(--surface)" stroke="var(--muted)" stroke-width="2"/>`).join('')
      + seen.map((p, i) => p.map((a, e) => `<circle cx="${f1(a)}" cy="${Y}" r="${pick[0] === i && pick[1] === e ? 7.4 : 5.6}" fill="var(--ink)" stroke="var(--surface)" stroke-width="1.4" opacity="${chordOn(i) ? 1 : .4}"/>`).join('')).join('') + Direct.grip([seen[pick[0]][pick[1]], Y], 18)
      + `<g class="t">${Array.from({ length: N }, (_, i) => `<text x="${x(i + 1)}" y="${Y + 22}" text-anchor="middle">${i + 1}</text>`).join('')}<text x="12" y="${TOP - 10}" style="fill:var(--accent)">length ${SHORT}</text>${firstLong ? `<text x="12" y="${f1(firstLong.y - 10)}" style="fill:var(--inverse)">longer</text>` : ''}</g>`
      + all.map(r => { const s = rows.get(r.key), hue = `var(${r.w.length > SHORT ? '--inverse' : '--accent'})`; return `<g fill="${hue}" stroke="${hue}" opacity="${f1(s.o * (on(r) ? 1 : .2) * 10) / 10}"><line x1="${f1(s.xs[0])}" y1="${f1(s.y)}" x2="${f1(s.xs.at(-1))}" y2="${f1(s.y)}" stroke-width="1.2" opacity=".45"/>${s.xs.map(a => `<circle cx="${f1(a)}" cy="${f1(s.y)}" r="3.7" stroke="none"/>`).join('')}</g>`; }).join('');
    frame = moving ? requestAnimationFrame(draw) : 0; if (!moving) clock = 1;
  }
  function show() {
    goal = aim(); const r = goal.all.find(q => q.key === lit); if (typeof lit === 'string' && !r) lit = null;
    out.textContent = r ? `This weight is ${r.w.join(', ')}` : typeof lit === 'number' ? 'The weights that this chord gives' : goal.twin ? 'One other drawing has the same blue rows' : 'No other drawing has these blue rows';
    btn.textContent = goal.twin ? 'Show the other drawing' : 'Back to the pair';
    if (calm.matches) { cancelAnimationFrame(frame); frame = 0; clock = 0; draw(0); } else if (!frame) { clock = performance.now(); frame = requestAnimationFrame(draw); }
  }
  // Every allowed drawing in which only chord i differs, at its start (0), its end (1), or both (2).
  function moves(i, e) {
    const all = []; for (let a = 1; a <= N - 4; a++) for (let d = a + 2; d <= N - 2; d++) if ((e !== 0 || d === C[i][1]) && (e !== 1 || a === C[i][0]) && allowed(C.map((c, j) => j === i ? [a, d] : c), N)) all.push([a, d]); return all;
  }
  const become = D => { const ids = order(); D.forEach((c, j) => { C[ids[j]] = [...c]; }); lit = null; pick = [ids[1], 0]; show(); };
  const other = () => become(goal.twin || PAIR[0]);
  function nearest(p) { // a chord end, or a whole chord when the hand is on its arch
    const high = p[1] < Y + 34, ends = seen.flatMap((c, i) => c.map((a, e) => ({ i, e, d: Math.hypot(a - p[0], high ? (Y - p[1]) * (p[1] < Y ? 1 : .5) : 0) }))).sort((u, v) => u.d - v.d)[0];
    if (!high || ends.d < 17) return ends;
    const arch = seen.map(([a, b], i) => { const r = (b - a) / 2, h = 14 + .3 * (b - a), t = Math.atan2((Y - p[1]) / h, (p[0] - (a + b) / 2) / r); return { i, e: 2, d: Math.hypot((a + b) / 2 + r * Math.cos(t) - p[0], Y - h * Math.sin(t) - p[1]) }; }).sort((u, v) => u.d - v.d)[0];
    return arch.d < 13 ? arch : ends;
  }
  function drag(p) {
    const { i, e } = nearest(p), from = [...seen[i]];
    return q => {
      const want = from.map((a, s) => e === 2 || e === s ? Math.max(x(1), Math.min(x(N - 1), a + q[0] - p[0])) : null), off = c => c.reduce((s, v, k) => s + (want[k] === null ? 0 : Math.abs(mid(v) - want[k])), 0);
      lit = null; if (e < 2) pick = [i, e]; hold = { i, x: want }; C[i] = moves(i, e).reduce((b, c) => off(c) < off(b) - 1e-6 ? c : b, C[i]); show();
    };
  }
  function tap(p) {
    if (p[1] > Y + 34) { const r = goal.all.reduce((b, q) => Math.abs(q.y - p[1]) < Math.abs(b.y - p[1]) ? q : b); lit = lit === r.key ? null : r.key; return show(); }
    const n = nearest(p); if (n.d < 13) { lit = lit === n.i ? null : n.i; if (n.e < 2) pick = [n.i, n.e]; return show(); }
    const s = Math.max(1, Math.min(N - 2, Math.floor((p[0] - X0) / W) + 1)), can = C.flatMap((c, i) => [0, 1].map(e => ({ i, e, to: moves(i, e).find(m => m[e] === s), d: Math.abs(c[e] - s) }))).filter(m => m.to && m.d).sort((u, v) => u.d - v.d)[0];
    lit = null; if (can) { C[can.i] = can.to; pick = [can.i, can.e]; } show();
  }
  btn.addEventListener('click', other);
  Direct.on(svg, { drag, tap, grab: p => p[1] < Y + 34 && nearest(p).d < 17, end() { hold = null; show(); } });
  svg.addEventListener('keydown', k => {
    const s = { ArrowLeft: -1, ArrowRight: 1 }[k.key], u = { ArrowUp: 1, ArrowDown: -1 }[k.key], [i, e] = pick;
    if (s) { k.preventDefault(); const to = moves(i, e).filter(c => (c[e] - C[i][e]) * s > 0).sort((a, b) => (a[e] - b[e]) * s)[0]; lit = null; if (to) C[i] = to; show(); }
    else if (u) { k.preventDefault(); const all = seen.flatMap((c, a) => c.map((v, b) => [a, b, v])).sort((a, b) => a[2] - b[2]), j = all.findIndex(([a, b]) => a === i && b === e); pick = all[(j + u + all.length) % all.length].slice(0, 2); show(); }
    else if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); other(); }
  });
  seen = goal.at.map(c => [...c]); clock = 0; draw(0); show();
})();
