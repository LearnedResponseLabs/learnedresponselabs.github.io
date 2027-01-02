// The picture on the page of the series "Marked disks": lift marks over one another until all six disks are found. Six has the mathematics, Pic the pens, Direct the hands.
// SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, calm, BLUE, GOLD, INK, SOFT, RULE, PAPER, line, dot, box, word, clamp, show, rail, held, keys } = Pic, { ORDERS, PAIRS, LOW, HIGH, angle, back } = Six, PI = Math.PI, rad = d => d * PI / 180;
  const O = [180, 119], R = 88, UP = 16, LEFT = rad(200), RIGHT = rad(-20), FOOT = rad(270), BELOW = 226, SY = 255, SR = 22, SX = i => 30 + 60 * i, BX = 24, BW = 312, BY = 328, RAIL = 430;
  const NAMES = ['No', 'One', 'Two', 'Three', 'Four', 'Five'], pct = v => (100 * v).toFixed(1) + '%', spaced = w => [...w].join(' '), strength = t => .15 * 16 ** t, START = Math.log(8 / 3) / Math.log(16);   // the push starts at 0.4 and runs from 0.15 to 2.4
  const spot = (r, a, C = O) => [C[0] + r * Math.cos(a), C[1] - r * Math.sin(a)], far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), tint = (c, n) => `color-mix(in srgb,${c} ${n}%,${PAPER})`, hue = w => w === '234' ? BLUE : GOLD;
  let t = START, A = Six.all(strength(t)), x = A.at['234'], found = new Set(['234']), hold = -1, aim = '', lift = 0, busy = false, pick = 0, keyed = false, run = 0, later = 0, ring = null;
  // ---- the drawing
  const mark = (p, k, c, r) => dot(p, r, c) + `<text class="n" x="${p[0].toFixed(1)}" y="${(p[1] + r * .4).toFixed(1)}" font-size="${(r * 1.2).toFixed(1)}">${k}</text>`;
  const circle = (C, r, c, o = '') => `<circle cx="${C[0]}" cy="${C[1]}" r="${r}" fill="${tint(c, 11)}" stroke="${c}"${o}/>`;
  const width = s => 1.7 * Math.sqrt(s);   // of the line for a push of strength s
  function disk() {
    const w = Six.order(x), up = k => hold === k || hold === 3, rest = hold < 0 && !busy, a = x.map(angle), P = a.map(v => spot(R, v)), c = hue(w), one = spot(R, LEFT), five = spot(R, RIGHT), six = spot(R, FOOT), y = [...a].sort((p, q) => p - q), r = clamp(Math.min(y[1] - y[0], y[2] - y[1]) * R / 2 - .6, 6, 12);
    const web = P.map((p, k) => up(k) ? '' : line(one, p, INK, width(LOW[k]), { opacity: .24 }) + line(five, p, INK, width(HIGH[k]), { opacity: .24 }) + line(p, six, SOFT, 2.6, { strokeDasharray: '1 8', strokeLinecap: 'round' })).join('') + PAIRS.map(([i, j]) => up(i) || up(j) ? '' : line(P[i], P[j], INK, width(A.c), { opacity: .24 })).join('');
    const rim = rest ? circle(O, R, c, ' stroke-width="2.5"') : `<circle cx="${O[0]}" cy="${O[1]}" r="${R}" fill="none" stroke="${SOFT}" stroke-width="2"/>`, top = k => spot(R + (up(k) || busy ? lift : 0), a[k]);
    const last = hold >= 0 && hold < 3 ? [0, 1, 2].sort((i, j) => (i === hold) - (j === hold)) : [0, 1, 2];
    return rim + web + [[one, 1], [five, 5], [six, 6]].map(([p, k]) => mark(p, k, INK, 10)).join('') + last.map(k => (up(k) && lift ? line(P[k], top(k), c, 2, { strokeDasharray: '2 4' }) : '') + mark(top(k), k + 2, c, up(k) ? 12 : r) + (keyed && pick === k ? `<circle cx="${top(k)[0].toFixed(1)}" cy="${top(k)[1].toFixed(1)}" r="17" fill="none" stroke="${c}" stroke-width="2"/>` : '') + Direct.grip(top(k), 19)).join('') + (rest ? word(O[0], O[1] + 7, pct(A.share[w]), { big: true, halo: true }) : '');
  }
  function slot(w, i) {
    const C = [SX(i), SY], on = found.has(w), here = on && hold < 0 && !busy && Six.order(x) === w, c = hue(w), free = k => dot(spot(SR, angle(A.at[w][k]), C), 3.4, c);
    const body = on ? circle(C, SR, c, ` stroke-width="${here ? 3 : 1.8}"`) + [LEFT, RIGHT, FOOT].map(a => dot(spot(SR, a, C), 2.6, INK)).join('') + [0, 1, 2].map(free).join('') : `<circle cx="${C[0]}" cy="${C[1]}" r="${SR}" fill="none" stroke="${SOFT}" stroke-width="1.5" stroke-dasharray="3.5 4.5"/>`;
    return body + (ring && ring.w === w ? `<circle cx="${C[0]}" cy="${C[1]}" r="${(SR + 11 * ring.u).toFixed(1)}" fill="none" stroke="${c}" stroke-width="2.5" opacity="${(1 - ring.u).toFixed(2)}"/>` : '') + word(C[0], C[1] + 5, w, { c: on ? INK : '' }) + word(C[0], C[1] + SR + 18, on ? pct(A.share[w]) : '?', { c: here ? INK : '' });
  }
  // All 14 drawings can be counted: a piece narrower than 2 units is drawn 2 wide, and the others make room, by 2% at most.
  function bars() {
    const wide = A.drawn.map(v => BW * v), few = wide.filter(v => v < 2), rest = (BW - 2 * few.length) / (BW - few.reduce((a, b) => a + b, 0));
    let at = BX, s = ''; wide.forEach((v, i) => { const w = v < 2 ? 2 : v * rest; s += box(at + .5, BY, w - 1, 8, i % 2 ? SOFT : INK, { opacity: i % 2 ? .55 : .62 }); at += w; });
    at = BX; s += box(BX, BY + 12, BW, 18, tint(SOFT, 16)); const now = hold < 0 && !busy ? Six.order(x) : '';
    for (const w of ORDERS) { const v = BW * A.share[w]; if (found.has(w)) s += box(at + .5, BY + 12, Math.max(v - 1, .8), 18, w === now ? hue(w) : tint(hue(w), 52)); at += v; }
    const sum = ORDERS.reduce((a, w) => a + (found.has(w) ? A.share[w] : 0), 0);
    return s + word(BX, BY - 7, '14 drawings', { at: 'start' }) + word(BX + BW, BY - 7, '100%', { at: 'end' }) + word(BX, BY + 47, found.size === 6 ? 'all six disks' : found.size === 1 ? 'one disk so far' : `${found.size} disks so far`, { at: 'start' }) + word(BX + BW, BY + 47, found.size === 6 ? '100%' : pct(sum), { at: 'end', c: INK });
  }
  const push = () => word(BX, RAIL - 28, 'weak', { at: 'start' }) + word(180, RAIL - 28, 'push between 2, 3 and 4') + word(BX + BW, RAIL - 28, 'strong', { at: 'end' }) + rail(RAIL, t);
  function said() {
    const w = Six.order(x), left = 6 - found.size;
    if (hold === 3) return `All three marks go to order ${spaced(aim)}.`;
    if (hold >= 0) return `Mark ${hold + 2} is lifted. Let go, and all three roll to rest.`;
    if (busy) return 'The marks roll to rest.';
    const mine = `Order ${spaced(w)} carries ${pct(A.share[w])}.`; if (left) return `${mine} ${left === 1 ? 'One disk is' : NAMES[left] + ' disks are'} still missing.`;
    const most = ORDERS.reduce((a, b) => A.share[b] > A.share[a] ? b : a); return `All six found. ${most === w ? `Order ${spaced(w)} carries the most, ${pct(A.share[w])}.` : mine}`;
  }
  const draw = () => show(disk() + ORDERS.map(slot).join('') + bars() + push(), said(), found.size === 6 ? 'Start over' : 'Find one for me');
  // ---- the motion: one loop for the marks that roll, the lift that goes back and the ring around a new disk
  const halt = () => { cancelAnimationFrame(run); clearTimeout(later); run = 0; }, loop = step => { halt(); let old = null; const f = now => { const dt = Math.min(.05, (now - (old ?? now)) / 1000); old = now; const more = step(dt); draw(); run = more ? requestAnimationFrame(f) : 0; }; run = requestAnimationFrame(f); };
  function arrive() {
    const w = Six.order(x); x = A.at[w]; hold = -1; busy = false; lift = 0; if (found.has(w)) return false; found.add(w); if (calm.matches) return false; ring = { w, u: 0 }; return true;
  }
  const fade = dt => { if (!ring) return false; ring.u += dt / .7; if (ring.u >= 1) ring = null; return !!ring; };
  function release() {
    hold = -1; busy = true; if (calm.matches || document.hidden) { halt(); draw(); later = setTimeout(() => { arrive(); ring = null; draw(); }, 600); return; }
    loop(dt => { if (!busy) return fade(dt); x = Six.roll(A.c, x, 1 - Math.exp(-4.5 * dt)); lift = Math.max(0, lift - 110 * dt); const goal = A.at[Six.order(x)]; return lift || x.some((v, i) => Math.abs(angle(v) - angle(goal[i])) > .003) ? true : arrive(); });
  }
  // Lifts all three marks into an order.
  function go(w) {
    halt(); ring = null; const from = x.map(angle), to = A.at[w].map(angle); hold = 3; aim = w; busy = false; let u = 0;
    if (calm.matches || document.hidden) { x = A.at[w]; arrive(); ring = null; return draw(); }
    loop(dt => { u = Math.min(1, u + dt / .6); const e = u * u * (3 - 2 * u); x = from.map((a, i) => back(a + (to[i] - a) * e)); lift = UP * Math.min(1, 5 * u); if (u < 1) { if (new Set(x.map(v => v.toFixed(5))).size < 3) x = x.map((v, i) => v + i * 2e-5); return true; } x = A.at[w]; later = setTimeout(release, 0); return false; });
  }
  // ---- the hands
  const turn = p => { const a = Math.atan2(O[1] - p[1], p[0] - O[0]); return a < -PI / 2 ? a + 2 * PI : a; }, place = k => spot(R, angle(x[k])), near = p => [0, 1, 2].reduce((a, k) => far(p, place(k)) < far(p, place(a)) ? k : a);
  // Puts a lifted mark at an angle, a little away from the marks beside it.
  const carry = (k, a) => { const s = [RIGHT, ...[0, 1, 2].filter(i => i !== k).map(i => angle(x[i])).sort((p, q) => p - q), LEFT], i = Math.max(0, s.findLastIndex(v => v <= a)), lo = s[Math.min(i, 2)], hi = s[Math.min(i, 2) + 1], gap = Math.min(.1, (hi - lo) / 3); x = x.map((v, j) => j === k ? back(clamp(a, lo + gap, hi - gap)) : v); };
  // Lifts one mark over to an angle and lets go.
  function lead(k, to) { const from = angle(x[k]); halt(); ring = null; hold = k; busy = false; let u = 0; if (calm.matches || document.hidden) { carry(k, to); return release(); } loop(dt => { u = Math.min(1, u + dt / .35); lift = UP * Math.min(1, 4 * u); carry(k, from + (to - from) * (1 - (1 - u) ** 3)); if (u < 1) return true; later = setTimeout(release, 0); return false; }); }
  const slide = v => { t = clamp(v, 0, 1); A = Six.all(strength(t)); if (hold < 0 && !busy) { x = A.at[Six.order(x)]; } draw(); }, settle = () => { if (hold >= 0) { halt(); release(); } };
  const which = p => { if (p[1] < 308) return ORDERS[clamp(Math.round((p[0] - 30) / 60), 0, 5)]; let s = BX; for (const w of ORDERS) { s += BW * A.share[w]; if (p[0] < s) return w; } return ORDERS[5]; };
  Direct.on(svg, {
    grab: p => held(p), end: () => { if (hold >= 0) release(); },
    tap(p) {
      if (p[1] > RAIL - 40) { const from = t, to = clamp((p[0] - 36) / 288, 0, 1); settle(); if (calm.matches) return slide(to); let u = 0; if (run || busy) return slide(to); return loop(dt => { u = Math.min(1, u + dt / .35); t = from + (to - from) * (1 - (1 - u) ** 3); A = Six.all(strength(t)); if (hold < 0 && !busy) x = A.at[Six.order(x)]; return u < 1; }); }
      if (p[1] > BELOW) return go(which(p));
      lead(near(p), turn(p));
    },
    drag(p) {
      keyed = false; if (p[1] > BELOW) { const from = t, low = p[1] > RAIL - 40, off = low && Math.abs(p[0] - 36 - 288 * t) < 26 ? 36 + 288 * t - p[0] : 0; return q => { if (run && !busy) { halt(); ring = null; if (hold >= 0) return release(); } slide(low ? (q[0] + off - 36) / 288 : from + (q[0] - p[0]) / 288); }; }
      const k = near(p); return q => { halt(); ring = null; busy = false; hold = k; lift = UP; carry(k, turn(q)); draw(); };
    }
  });
  // A key lifts the chosen mark over its neighbor. At the end of the row it hops in its place.
  function hop(d) { const at = [LEFT, ...[0, 1, 2].map(i => angle(x[i])).sort((p, q) => q - p), RIGHT], i = at.indexOf(angle(x[pick])), j = i + d; keyed = true; lead(pick, j < 1 || j > 3 ? at[i] : (at[j] + at[j + d]) / 2); }
  keys({ ArrowLeft: () => hop(-1), ArrowRight: () => hop(1), ArrowUp: () => { keyed = true; slide(t + .04); }, ArrowDown: () => { keyed = true; slide(t - .04); }, Enter: () => { keyed = true; pick = (pick + 1) % 3; draw(); } });
  Pic.btns[0].onclick = () => { if (found.size < 6) return go(ORDERS.find(w => !found.has(w))); halt(); ring = null; t = START; A = Six.all(strength(t)); found = new Set(['234']); hold = -1; busy = false; lift = 0; x = A.at['234']; draw(); };
  draw();
})();
