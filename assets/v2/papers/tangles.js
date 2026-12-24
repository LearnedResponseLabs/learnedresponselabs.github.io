// Live picture for "The Positive Orthogonal Grassmannian I": the ends of four chords slide round a circle. Chords that hang together form a tangle, every
// crossing is one dimension, and every tangle comes in two versions. Uses tangle-core.js. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, btns, BLUE, INK, RULE, PAPER, line, dot, area, word, clamp, show, keys, glide, stop } = Pic, { wrap, tangles, pieces } = Tangle;
  const O = [108, 112], R = 86, hue = [BLUE, 'var(--dot4)', 'var(--dot1)', 'var(--dot3)'];
  // Places 0 to 7 round the circle, for each chord in turn.
  const SETS = [[0, 2, 1, 3, 4, 6, 5, 7], [0, 1, 2, 3, 4, 5, 6, 7], [0, 4, 1, 5, 2, 6, 3, 7], [0, 1, 2, 7, 3, 5, 4, 6], [0, 3, 1, 4, 2, 5, 6, 7]], place = k => -112 + 45 * k + [3, -7, 6, -4, 7, -5, 2, -6][k];
  let a = SETS[0].map(place), set = 0, held = 1;
  const at = (t, r = R) => [O[0] + r * Math.cos(t * Math.PI / 180), O[1] + r * Math.sin(t * Math.PI / 180)], chords = () => [0, 1, 2, 3].map(k => [a[2 * k], a[2 * k + 1]]), many = (n, s) => `${n} ${s}${n === 1 ? '' : 's'}`;
  function draw() {
    const C = chords(), { X, own, groups } = tangles(C), c = groups.length; let body = dot(O, R, 'none', { stroke: RULE, strokeWidth: 2.5 });
    for (const g of groups) { const ends = C.flatMap((x, i) => own[i] === g ? x : []).map(wrap).sort((x, y) => x - y); if (ends.length > 2) body += area(ends.map(t => at(t)), hue[g], { opacity: .13 }); }
    body += C.map(([s, t], i) => line(at(s), at(t), hue[own[i]], 4, { strokeLinecap: 'round' })).join('');
    // Crossings that come close together get smaller marks, so that each can be counted.
    const cross = X.map(([i, j]) => { const [p, q] = C[i].map(t => at(t)), [r, s] = C[j].map(t => at(t)), D = (q[0] - p[0]) * (s[1] - r[1]) - (q[1] - p[1]) * (s[0] - r[0]), u = ((r[0] - p[0]) * (s[1] - r[1]) - (r[1] - p[1]) * (s[0] - r[0])) / D; return [p[0] + u * (q[0] - p[0]), p[1] + u * (q[1] - p[1])]; });
    cross.forEach((p, k) => { const d = Math.min(...cross.map((q, l) => l === k ? 99 : Math.hypot(q[0] - p[0], q[1] - p[1]))), r = clamp((d - 2) / 2, 1.5, 5); body += dot(p, r, PAPER, { stroke: INK, strokeWidth: r < 3 ? 1.3 : 2 }); });
    body += a.map((t, i) => dot(at(t), 7.5, hue[own[i >> 1]], { stroke: PAPER, strokeWidth: 2 })).join('') + Direct.grip(at(a[held]), 15) + word(O[0], 226, X.length ? `${many(X.length, 'crossing')}: dimension ${X.length}` : 'no crossings: single points');
    // The pieces. Each row is one piece, with a full or an open mark for the version of each tangle.
    const step = c === 4 ? 21 : 26, top = 112 - step * (2 ** (c - 1) - 1) / 2; body += pieces(c).map((rows, h) => { const x = 248 + 72 * h; return word(x, 20, h ? 'other half' : 'one half') + rows.map((v, k) => v.map((o, i) => { const p = [x + 16 * (i - (c - 1) / 2), top + step * k], q = hue[groups[i]]; return dot(p, 5.5, o ? PAPER : q, { stroke: q, strokeWidth: 2.4 }); }).join('')).join(''); }).join('') + line([284, 34], [284, 206], RULE, 1.5);
    show(body, `${many(c, 'tangle')}: ${many(2 ** (c - 1), 'piece')} in each half`);
  }
  const angle = p => Math.atan2(p[1] - O[1], p[0] - O[0]) * 180 / Math.PI, near = (t, s) => s + ((t - s + 540) % 360 + 360) % 360 - 180, go = to => glide(a.slice(), to.map((t, i) => near(t, a[i])), v => { a = v; draw(); }, 600), left = p => p[0] < 214;
  // Ends that were left on top of each other move a little apart.
  function settle() { const o = a.map((t, i) => [wrap(t), i]).sort((x, y) => x[0] - y[0]), b = a.slice(); let moved = false; for (let n = 0; n < 60; n++) { let any = false; o.forEach(([, i], k) => { const j = o[(k + 1) % 8][1], g = wrap(b[j] - b[i]), short = g > 300 ? g - 360 : g; if (short < 10.9) { const d = (11 - short) / 2; b[i] -= d; b[j] += d; any = moved = true; } }); if (!any) break; } if (moved) go(b); }
  const pick = p => { held = a.reduce((m, t, i) => Math.hypot(at(t)[0] - p[0], at(t)[1] - p[1]) < Math.hypot(at(a[m])[0] - p[0], at(a[m])[1] - p[1]) ? i : m, 0); }, next = () => { set = (set + 1) % SETS.length; go(SETS[set].map(place)); };
  // Beside the circle, a drag moves the marked end and a tap shows the next set of chords.
  Direct.on(svg, { grab: p => a.some(t => Math.hypot(at(t)[0] - p[0], at(t)[1] - p[1]) < 24), end: settle, tap: p => { if (!left(p)) return next(); pick(p); const b = a.slice(); b[held] = angle(p); glide(a.slice(), b.map((t, i) => near(t, a[i])), v => { a = v; draw(); }, 350, settle); }, drag: p => { stop(); if (!left(p)) { const from = a[held]; return q => { a[held] = from + q[0] - p[0]; draw(); }; } pick(p); const off = near(a[held], angle(p)) - angle(p); return q => { a[held] = angle(q) + (Math.abs(off) < 30 ? off : 0); draw(); }; } });
  const by = d => { stop(); a[held] += d; draw(); }; keys({ ArrowLeft: () => by(-4), ArrowRight: () => by(4), ArrowUp: () => { held = (held + 7) % 8; draw(); }, ArrowDown: () => { held = (held + 1) % 8; draw(); }, Enter: next });
  btns[0].addEventListener('click', next); draw();
})();
