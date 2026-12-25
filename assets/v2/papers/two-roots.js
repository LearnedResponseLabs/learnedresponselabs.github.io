// Live picture for "Where Does the Four-Mass Cell Split in Two?": four lines in space, and the two lines that meet all of them.
// SPDX-License-Identifier: Apache-2.0
const TwoRoots = (() => {
  'use strict';
  // model: these functions do not touch the page
  // Three given lines lie on the surface X² + Y² = 1 + t². Every line of its other family meets all three. The fourth given line cuts the
  // surface at the angles x and -x of its waist, so the lines of the other family at x and -x are the only two that meet all four.
  const { sin, cos, tan, atan, PI } = Math, D = PI / 180, S = sin(20 * D), MOST = 22 * D;
  const PHI = [40 * D, 2 * atan(2 * S / (cos(20 * D) - S)), -90 * D];   // the second angle makes the number at the wall equal to 1
  const given = (i, t) => [cos(PHI[i]) + t * sin(PHI[i]), sin(PHI[i]) - t * cos(PHI[i]), t], fourth = (x, t) => [cos(x), t, 0];
  const root = (x, t) => [cos(x) - t * sin(x), sin(x) + t * cos(x), t], meets = x => [...PHI.map(p => tan((p - x) / 2)), 0];   // where the root at x meets the four lines
  // The cross-ratio of the four points on the root at x. For the root at x the paper's z is number(x), and z with a bar is number(-x).
  const number = x => { const [a, b, c, d] = meets(x); return (b - a) * (d - c) / ((c - b) * (d - a)); };
  return { D, MOST, PHI, given, fourth, root, meets, number };
  // end of the model
})();
if (typeof module !== 'undefined') module.exports = TwoRoots;
else (() => {
  'use strict';
  const { svg, out, btns, BLUE, GOLD, INK, SOFT, RULE, PAPER, line, dot, word, clamp, show, held, keys, glide, stop, slow, mul, mm, rx, ry } = Pic, M = TwoRoots;
  const O = [180, 124], K = 55, RAIL = 280, H = 1.85, STEPS = 14;
  let x = .72 * M.MOST, R = mm(rx(.26), ry(-1.34)), told = '', later = 0;
  const at = p => { const q = mul(R, [p[0], .8 * p[2], p[1]]); return [O[0] + K * q[0], O[1] - K * q[1], q[2]]; }, X = v => 180 + 144 * v / M.MOST;
  // The line below the picture follows 400 ms after the last change, so that a screen reader says it once for each move. Until then it is faded.
  function tell(s) {
    if (s === told) return;
    const first = !told, now = () => { out.textContent = s; out.style.opacity = ''; };
    told = s; clearTimeout(later); if (first) return now(); out.style.opacity = .4; later = setTimeout(now, 400);
  }
  function draw() {
    const one = x === 0, mine = x > 0 ? GOLD : BLUE, other = x > 0 ? BLUE : GOLD, parts = [];
    const put = (f, lo, hi, paint, wide) => { for (let i = 0; i < STEPS; i++) { const a = at(f(lo + (hi - lo) * i / STEPS)), b = at(f(lo + (hi - lo) * (i + 1) / STEPS)); parts.push([(a[2] + b[2]) / 2, line(a, b, PAPER, wide + 4) + paint(a, b, i)]); } };
    const plain = (c, w) => (a, b) => line(a, b, c, w, { strokeLinecap: 'round' }), marks = (s, c, r) => M.meets(s).forEach(t => { const p = at(M.root(s, t)); parts.push([p[2] + .3, dot(p, r, c, { stroke: PAPER, strokeWidth: 1.4 })]); });
    [0, 1, 2].forEach(i => put(t => M.given(i, t), -H, H, plain(SOFT, 2.4), 2.4)); put(t => M.fourth(x, t), -1.8, 1.8, plain(INK, 3.4), 3.4);
    if (one) { put(t => M.root(0, t), -H, H, (a, b, i) => line(a, b, i % 2 ? BLUE : GOLD, 4.4, { strokeLinecap: 'butt' }), 4.4); marks(0, INK, 4.6); }
    else { put(t => M.root(-x, t), -H, H, plain(other, 2.8), 2.8); marks(-x, other, 4); put(t => M.root(x, t), -H, H, plain(mine, 4.6), 4.6); marks(x, mine, 5.4); }
    const back = Array.from({ length: 30 }, (_, i) => { const s = i * 12 * M.D; return line(at(M.root(s, -H)), at(M.root(s, H)), RULE, .9); }).join('');
    const say = v => v.toFixed(2), z = say(M.number(x)), w = say(M.number(-x)), tag = (s, t, v, c) => { // a number just past the end of its line, and a little away from the other root
      const p = at(M.root(s, t)), q = at(M.root(s, .8 * t)), o = at(M.root(-s, t)), d = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, u = [(p[0] - q[0]) / d, (p[1] - q[1]) / d];
      const y = clamp(p[1] + u[1] * 23 + 5, 16, RAIL - 32);   // the turn button is in the top right corner
      return word(clamp(p[0] + u[0] * 24 + 14 * clamp((p[0] - o[0]) / 12, -1, 1), 24, y < 56 ? 300 : 336), y, v, { c, halo: true, big: true });
    };
    const scale = line([X(-M.MOST), RAIL], [180, RAIL], BLUE, 6, { strokeLinecap: 'round' }) + line([180, RAIL], [X(M.MOST), RAIL], GOLD, 6, { strokeLinecap: 'round' }) + line([180, RAIL - 13], [180, RAIL + 13], INK, 2.6)
      + word(96, RAIL + 27, 'z below z̄', { c: BLUE }) + word(180, RAIL + 27, 'wall') + word(264, RAIL + 27, 'z above z̄', { c: GOLD });
    show(back + parts.sort((a, b) => a[0] - b[0]).map(p => p[1]).join('') + (one ? tag(0, H, '1.00', INK) : tag(x, H, z, mine) + tag(-x, -H, w, other))
      + scale + (one ? '' : dot([X(-x), RAIL], 6, PAPER, { stroke: other, strokeWidth: 2.6 })) + dot([X(x), RAIL], 9, one ? INK : mine, { stroke: PAPER, strokeWidth: 2 }) + Direct.grip([X(x), RAIL]));
    tell(one ? 'At the wall: one root' : `Your root: z = ${z}, z̄ = ${w}`);
  }
  const put = v => { x = clamp(v, -M.MOST, M.MOST); if (Math.abs(x) < .35 * M.D) x = 0; draw(); }, walk = () => glide([x], [Math.abs(x) < 2 * M.D ? .72 * M.MOST : -x], v => put(v[0]), 1600), low = p => p[1] > RAIL - 26, from = q => (q - 180) * M.MOST / 144;
  Direct.on(svg, {
    grab: held, tap: p => low(p) ? glide([x], [clamp(from(p[0]), -M.MOST, M.MOST)], v => put(v[0]), 500) : walk(),
    drag: p => { stop(); if (low(p)) { const near = Math.abs(p[0] - X(x)) < 26 ? X(x) - p[0] : 0; return q => put(from(q[0] + near)); } return q => { R = mm(mm(rx((p[1] - q[1]) / -105), ry((q[0] - p[0]) / 105)), R); p = q; draw(); }; }
  });
  const nudge = d => { stop(); put(x + d * M.MOST / 22); }, tilt = d => { R = mm(rx(d), R); draw(); };
  keys({ ArrowLeft: () => nudge(-1), ArrowRight: () => nudge(1), ArrowUp: () => tilt(-.12), ArrowDown: () => tilt(.12), Enter: walk });
  btns[0].addEventListener('click', walk); slow(d => { R = mm(R, ry(d)); draw(); }, { when: () => !(svg.matches && svg.matches(':focus-visible')) });   // no turning while the keyboard works the picture
  draw();
})();
