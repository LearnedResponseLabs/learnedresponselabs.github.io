// Live picture for "Adaptive Precision and Stopping for Network Growth Decisions": five vertices, ten links and what a first look says about each. A link is worth
// another reading in so far as the six patterns that hold it agree. SPDX-License-Identifier: Apache-2.0
const Role = (() => {
  'use strict';
  const LINKS = []; for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) LINKS.push([i, j]); const id = (i, j) => LINKS.findIndex(l => l[0] === Math.min(i, j) && l[1] === Math.max(i, j));
  // A pattern joins two vertices to each of the other three. There are ten, of six links each, and every link lies in six.
  const PATTERNS = LINKS.map(([a, b]) => [0, 1, 2, 3, 4].filter(x => x !== a && x !== b).flatMap(x => [id(a, x), id(b, x)]));
  // The change of the summed products when one link's estimate changes: the products of the five other links, over the six patterns that hold it.
  const worth = (m, e) => PATTERNS.filter(p => p.includes(e)).reduce((s, p) => s + p.reduce((r, f) => f === e ? r : r * m[f], 1), 0), total = m => PATTERNS.reduce((s, p) => s + p.reduce((r, f) => r * m[f], 1), 0);
  return { LINKS, PATTERNS, worth, total, id };
})();
if (typeof module !== 'undefined') module.exports = Role; else (() => {
  'use strict';
  const { btns, BLUE, GOLD, INK, PAPER, line, dot, word, clamp, show, rail, sweep, glide } = Pic, { LINKS, worth } = Role, RAIL = 262, O = [180, 122], AT = [0, 1, 2, 3, 4].map(i => { const a = -Math.PI / 2 + 2 * Math.PI * i / 5; return [O[0] + 122 * Math.cos(a), O[1] + 100 * Math.sin(a) + 6]; }); let m = [1, 1, 1, 1, 1, 1, 1, -1, 1, 1], e = 1;
  const part = (i, u) => { const [a, b] = LINKS[i].map(k => AT[k]); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; };
  function draw() {
    const w = LINKS.map((_, i) => Math.abs(worth(m, i))), many = w.filter(x => x > .05).length; let body = '';
    LINKS.forEach(([a, b], i) => { if (w[i] > .05) body += line(AT[a], AT[b], GOLD, 4 + 3 * w[i], { strokeLinecap: 'round', opacity: .3 }); });
    LINKS.forEach(([a, b], i) => { body += line(AT[a], AT[b], i === e ? BLUE : INK, i === e ? 3.4 : 2, { opacity: .25 + .75 * Math.abs(m[i]), ...(m[i] < 0 ? { strokeDasharray: '2 6', strokeLinecap: 'round' } : {}) }); });
    body += AT.map((p, i) => dot(p, 13, PAPER, { stroke: INK, strokeWidth: 2 }) + word(p[0], p[1] + 5, i + 1)).join('') + dot(part(e, .5), 7, BLUE, { stroke: PAPER, strokeWidth: 2 }) + Direct.grip(part(e, .5), 15);
    show(body + rail(RAIL, (m[e] + 1) / 2, [[0, 'surely no link'], [.5, 'not sure'], [1, 'surely a link']]), many ? `${many} of 10 links glow` : 'No link glows');
  }
  // The link nearest a point, among the ten straight lines.
  const near = p => LINKS.map((l, i) => ({ i, d: Direct.gap(p, AT[l[0]], AT[l[1]]) })).sort((a, b) => a.d - b.d)[0], set = v => { m[e] = clamp(2 * v - 1, -1, 1); if (Math.abs(m[e]) < .06) m[e] = 0; draw(); };
  const vertex = p => AT.findIndex(z => Math.hypot(z[0] - p[0], z[1] - p[1]) < 19), carry = (i, p) => { const d = [AT[i][0] - p[0], AT[i][1] - p[1]]; return z => { AT[i] = [clamp(z[0] + d[0], 20, 340), clamp(z[1] + d[1], 20, 226)]; draw(); }; };
  const flip = () => { const from = m[e]; glide([from], [from > 0 ? -1 : 1], v => { m[e] = v[0]; draw(); }, 450); };
  sweep(RAIL, () => (m[e] + 1) / 2, set, { hold: p => vertex(p) >= 0 || Pic.held(p), tap: p => { const q = near(p); if (q.d >= 24) return false; e = q.i; flip(); }, other: p => { const v = vertex(p); if (v >= 0) return carry(v, p); const q = near(p), i = q.d < 24 ? q.i : e, from = (m[i] + 1) / 2; return z => { Pic.stop(); e = i; set(clamp(from + (z[0] - p[0]) / 200, 0, 1)); }; }, enter: () => { e = (e + 1) % 10; draw(); } });
  btns[0].addEventListener('click', () => { const to = LINKS.map(() => Math.random() < .5 ? -1 : 1); glide(m, to, v => { m = v; draw(); }, 600); }); draw();
})();
