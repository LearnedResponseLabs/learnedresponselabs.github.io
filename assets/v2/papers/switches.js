// Live picture for "Interval observations": make hidden rules for a row of switches and see them read back from averages alone. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  // The mathematics. off is a set of switches that stay off, rules are stretches [a, b] with at least one switch on, w is the odds of each switch.
  function averages(n, off, rules, w) { let Z = 0, worlds = 0; const p = Array(n).fill(0), masks = rules.map(([a, b]) => (1 << b + 1) - (1 << a)), dark = [...off].reduce((m, i) => m | 1 << i, 0); for (let x = 0; x < 1 << n; x++) { if (x & dark || masks.some(m => !(x & m))) continue; let v = 1; for (let i = 0; i < n; i++) if (x >> i & 1) v *= w[i]; Z += v; worlds++; for (let i = 0; i < n; i++) if (x >> i & 1) p[i] += v; } return worlds ? { worlds, p: p.map(v => v / Z) } : null; }
  // The paper's reading of the averages, from left to right with a queue. Nothing else is used. A small tolerance stands in for exact arithmetic.
  function recover(p, w) {
    const kept = p.map((v, i) => i).filter(i => p[i] > 1e-12), m = kept.length, q = [{ i: 0, a: 1, d: 1 }], rules = []; let L = 1, R = 0;
    for (let j = 1; j <= m + 1; j++) { const pj = j > m ? 1 : p[kept[j - 1]], A = (j > m ? 1 : w[kept[j - 1]]) * L; R += pj / L; let last = null; while (q.length && q[0].d < R + 1e-9) { last = q.shift(); L -= last.a; } if (last && j <= m) rules.push([kept[last.i], kept[j - 1]]); if (j <= m) { q.push({ i: j, a: A, d: R + pj / A }); L = q.reduce((s, x) => s + x.a, 0); } }
    return { off: p.map((v, i) => i).filter(i => p[i] <= 1e-12), rules };
  }
  if (typeof module === 'object') { module.exports = { averages, recover }; return; }

  const { btns, BLUE, GOLD, SOFT, PAPER, line, dot, box, word, show, rail, sweep, clamp } = Pic, N = 9, X = i => 36 + 36 * i, SW = 84, LOW = 186, TALL = 70, near = x => clamp(Math.round((x - 36) / 36), 0, N - 1); let off = new Set([6]), rules = [[0, 2], [2, 5], [4, 8]], v = .2, fresh = null, note = '';
  const odds = () => Array(N).fill(4 ** (2 * v - 1)), lane = (list, y, up, c) => { const rows = []; return list.map(([a, b]) => { let r = rows.findIndex(e => e < a); if (r < 0) r = rows.length; rows[r] = b; const h = y + up * 11 * r; return line([X(a) - 9, h], [X(b) + 9, h], c, 8, { strokeLinecap: 'round' }); }).join(''); }, sorted = l => [...l].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  function draw() {
    const all = fresh ? [...rules, fresh] : rules, s = averages(N, off, rules, odds()), back = recover(s.p, odds()), base = LOW - TALL * odds()[0] / (1 + odds()[0]);
    show(lane(sorted(all), 62, -1, BLUE) + (all.length ? word(18, 17, 'the rules you set', { at: 'start', c: BLUE }) : word(180, 44, 'drag across the switches to make a rule')) + Array.from({ length: N }, (_, i) => dot([X(i), SW], 11, off.has(i) ? PAPER : BLUE, { stroke: off.has(i) ? SOFT : BLUE, strokeWidth: 2 }) + (off.has(i) ? line([X(i) - 5, SW - 5], [X(i) + 5, SW + 5], SOFT, 2) + line([X(i) - 5, SW + 5], [X(i) + 5, SW - 5], SOFT, 2) : '')).join('')
      + line([18, base], [342, base], SOFT, 1.3, { strokeDasharray: '4 5' }) + s.p.map((p, i) => box(X(i) - 12, LOW - TALL * p, 24, TALL * p, SOFT, { opacity: .75 })).join('') + line([18, LOW], [342, LOW], SOFT, 1.4) + lane(back.rules, 202, 1, GOLD) + word(18, 250, 'read off from the bars alone', { at: 'start', c: GOLD }) + rail(280, v, [[0, 'rarely on'], [.5, 'even chance'], [1, 'mostly on']]), note || `${s.worlds} patterns allowed, ${back.rules.length} rule${back.rules.length === 1 ? '' : 's'} found`); note = '';
  }
  const attempt = (o, r) => { if (averages(N, o, r, odds())) { off = o; rules = r; } else note = 'That would leave no pattern at all'; draw(); };
  function tap(p) {
    if (p[1] < SW - 16) { const i = near(p[0]), rows = sorted(rules).filter(([a, b]) => a <= i && i <= b); if (rows.length) { const pickd = rows[clamp(Math.round((62 - p[1]) / 11), 0, rows.length - 1)]; return attempt(off, rules.filter(r => r !== pickd)); } }
    if (p[1] > 200) return false; const o = new Set(off), i = near(p[0]); o.has(i) ? o.delete(i) : o.add(i); attempt(o, rules);
  }
  sweep(280, () => v, u => { v = u; draw(); }, { tap, other: p => { if (p[1] > 200) return null; const a = near(p[0]); return q => { const b = near(q[0]); fresh = [Math.min(a, b), Math.max(a, b)]; draw(); }; }, end: () => { if (!fresh) return; const f = fresh; fresh = null; attempt(off, f[0] === f[1] ? rules : [...rules, f].slice(-4)); }, enter: () => btns[0].click() });
  btns[0].addEventListener('click', () => { const r = Math.random; let o, l; do { o = new Set(); for (let i = 0; i < N; i++) if (r() < .14) o.add(i); l = Array.from({ length: 2 + Math.floor(3 * r()) }, () => { const a = Math.floor(r() * 7); return [a, Math.min(N - 1, a + 1 + Math.floor(r() * 4))]; }); } while (!averages(N, o, l, odds())); off = o; rules = l; draw(); }); btns[1].addEventListener('click', () => { off = new Set(); rules = []; draw(); }); draw();
})();
