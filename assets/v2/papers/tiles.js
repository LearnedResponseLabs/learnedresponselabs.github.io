// Live picture for "Cluster Rank and Finite Type from the Endpoints of Standard BCFW Diagrams": drag the ends of four chords, and the process they start runs below.
// Uses tiles-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, btns, BLUE, GOLD, SOFT, RULE, PAPER, line, dot, curve, word, clamp, show, keys, stop, n } = Pic;
  const N = 11, L = 24, STEP = 312 / (N - 1), BASE = 118, x = v => L + (v - 1) * STEP, FOOT = 268, TOP = 156, LEFT = 40, WIDE = 12, HIGH = 124, px = r => LEFT + (336 - LEFT) * r / WIDE, py = v => FOOT - (FOOT - TOP) * v / HIGH;
  let cs = [[1, 8], [3, 8], [5, 8], [6, 8]], at = 0, held = null, memo = new Map(), run = null, frame = 0, look = null;
  // The paper's rule for up to four chords, read off the picture alone.
  const endless = c => c.length === 4 && new Set(c.map(p => p[1])).size === 1 && c.filter(([a]) => c.some(p => p[0] === a + 1)).length >= 2;
  const spot = (i, e) => { const [a, c] = cs[i], v = e ? c : a; if (!e) return x(v + .5) + (cs.some(p => p[1] === a) ? 4 : 0); const same = cs.filter(p => p[1] === c).sort((p, q) => q[0] - p[0]), k = same.indexOf(cs[i]); return x(v + .5) + (k - (same.length - 1) / 2) * 6 - (cs.some(p => p[0] === c) ? 5 : 0); };
  const place = (i, e) => held && held.i === i && held.e === e ? held.x : spot(i, e);
  function draw() {
    const g = memo.get(run), last = g ? g.counts.length - 1 : 0, no = endless(cs), tone = no ? GOLD : BLUE; let body = line([L - 8, BASE], [L + 320, BASE], RULE, 2);
    for (let v = 1; v <= N; v++) body += dot([x(v), BASE], 2.6, SOFT) + word(x(v), BASE + 19, v, { s: 14 });
    cs.forEach((_, i) => { const a = place(i, 0), b = place(i, 1), h = Math.min(98, 22 + Math.abs(b - a) * .34), top = BASE - h * 1.34; body += `<path d="M${n(a)} ${BASE}C${n(a)} ${n(top)} ${n(b)} ${n(top)} ${n(b)} ${BASE}" fill="none" style="stroke:${tone}" stroke-width="3"/>`; });
    cs.forEach((_, i) => [0, 1].forEach(e => body += dot([place(i, e), BASE], e ? 5 : 6.5, tone, { stroke: PAPER, strokeWidth: 1.6 }))); body += Direct.grip([place(at, 0), BASE], 14);
    body += line([LEFT, FOOT], [340, FOOT], RULE, 2) + line([LEFT, TOP - 6], [LEFT, FOOT], RULE, 2) + word(340, FOOT + 19, 'changes made', { at: 'end' }) + [0, 50, 100].map(v => word(LEFT - 6, py(v) + 5, v, { at: 'end', s: 14 })).join('') + word(LEFT + 8, TOP + 4, 'variables so far', { at: 'start' });
    let read = ''; if (g) {
      const pts = g.counts.map((v, r) => [px(r), py(v)]).filter(p => p[1] > TOP - 8); if (g.done && !no) while (pts.length <= WIDE) pts.push([px(pts.length), py(g.counts[last])]); body += curve(pts, tone, 3) + pts.map(p => dot(p, 4, tone, { stroke: PAPER, strokeWidth: 1.4 })).join('');
      if (look !== null) { const r = Math.min(look, pts.length - 1), v = g.counts[Math.min(r, last)]; body += line([px(r), FOOT], pts[r], tone, 1.6, { strokeDasharray: '3 4' }) + dot(pts[r], 7, tone, { stroke: PAPER, strokeWidth: 2 }); read = r ? `Within ${r} change${r === 1 ? '' : 's'}: ${v} variables` : `At the start: ${v} variables`; }
    }
    show(body, read || (!g ? 'Counting' : no ? 'Never stops making new ones' : g.done ? `Stops at ${g.counts[last]} variables` : `${g.counts[last]} variables so far`), no ? 'Make it stop' : 'Make it endless');
  }
  // The process itself runs in short turns, one ring of changes at a time, so the count is seen to grow.
  function count() {
    look = null; const web = Tiles.web(cs), key = run = web.names.join() + '|' + web.arrows.join(';'); cancelAnimationFrame(frame); if (memo.get(key)?.done) return draw();
    const it = Tiles.rings(web), g = { counts: [], done: false }; memo.set(key, g); const step = () => { if (run !== key) { memo.delete(key); return; } const r = it.next(); if (!r.done) g.counts.push(r.value); if (r.done || g.counts.length > 3 && g.counts.at(-1) === g.counts.at(-3) || g.counts.at(-1) > 118) g.done = true; draw(); if (!g.done) frame = requestAnimationFrame(step); }; step();
  }
  const move = (i, e, v) => { const t = cs.map(c => c.slice()); let best = null; for (let k = 1; k < N; k++) { t[i][e] = k; if (Tiles.fits(t, N) && (best === null || Math.abs(k - v) < Math.abs(best - v))) best = k; } if (best === null || best === cs[i][e]) return false; cs = cs.map((c, j) => j === i ? (e ? [c[0], best] : [best, c[1]]) : c); return true; };
  const all = () => cs.flatMap((_, i) => [0, 1].map(e => ({ i, e, at: [spot(i, e), BASE] }))), near = p => all().reduce((a, b) => Math.abs(b.at[0] - p[0]) < Math.abs(a.at[0] - p[0]) ? b : a), where = q => (q - L) / STEP + .5, low = p => p[1] > BASE + 30, read = q => { look = clamp(Math.round((q[0] - LEFT) / (336 - LEFT) * WIDE), 0, WIDE); draw(); };
  // A tap by the chords brings the nearest end that can come closer. In the chart it reads the curve.
  Direct.on(svg, { grab: p => all().some(o => Math.hypot(o.at[0] - p[0], o.at[1] - p[1]) < 24), tap: p => { if (low(p)) return read(p); stop(); const o = all().sort((a, b) => Math.abs(a.at[0] - p[0]) - Math.abs(b.at[0] - p[0])).find(o => move(o.i, o.e, where(p[0]))); if (o) { at = o.i; count(); } },
    drag: p => { if (low(p)) return read; const o = near(p), off = Math.abs(o.at[0] - p[0]) < 26 ? o.at[0] - p[0] : 0; at = o.i; return q => { stop(); held = { ...o, x: clamp(q[0] + off, L, L + 312) }; if (move(o.i, o.e, where(held.x))) count(); else draw(); }; }, end: () => { held = null; draw(); } });
  keys({ ArrowLeft: () => { move(at, 0, cs[at][0] - 1); count(); }, ArrowRight: () => { move(at, 0, cs[at][0] + 1); count(); }, ArrowUp: () => { move(at, 1, cs[at][1] + 1); count(); }, ArrowDown: () => { move(at, 1, cs[at][1] - 1); count(); }, Enter: () => { at = (at + 1) % 4; draw(); } });
  btns[0].addEventListener('click', () => { cs = endless(cs) ? [[1, 8], [3, 8], [5, 8], [6, 8]] : [[1, 8], [2, 8], [5, 8], [6, 8]]; at = 1; count(); }); count();
})();
