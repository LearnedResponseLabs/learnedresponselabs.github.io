// Live picture for "Testing for Shared Copying with Overlapping Neighborhoods": two crowds of dots, networks that grew by one rule and by the other. The reader lays a line between them. An upright line uses only the numbers of friends, a level
// one only the rare pairs, and a line that leans uses both. All decisions are made in clues-core.js, with whole numbers. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, out, btns, BLUE, GOLD, INK, SOFT, RULE, PAPER, line, dot, area, word, show, keys, glider } = Pic, { dots, frame, mid, row, zero, ENOUGH, side, right, wrong, cut, flat, upright, BEST } = Clues, [LEFT, TOP, RIGHT, FLOOR] = frame, turn = glider();
  // L: the two ends of the line, in tenths. pick: the dot that is shown. next: which of the best lines Enter shows next.
  let L = BEST[0], pick = null, next = 2; const px = p => [p[0] / 10, p[1] / 10], tenths = p => [Math.round(10 * p[0]), Math.round(10 * p[1])];
  // The part of the frame on one side of the line.
  function part(sign) {
    const C = [[LEFT, TOP], [RIGHT, TOP], [RIGHT, FLOOR], [LEFT, FLOOR]], out_ = []; C.forEach((p, i) => { const q = C[(i + 1) % 4], a = sign * side(L, p), b = sign * side(L, q); if (a >= 0) out_.push(p); if (a * b < 0) out_.push([p[0] + (q[0] - p[0]) * a / (a - b), p[1] + (q[1] - p[1]) * a / (a - b)]); }); return out_.length > 2 ? out_.map(px) : null;
  }
  const tint = (P, c) => P ? area(P, c, { fillOpacity: .1 }) : '';
  function tell(n) {
    if (pick) return `${pick.once ? 'One decision' : 'Each time'}, ${pick.pairs} rare pair${pick.pairs === 1 ? '' : 's'}\nThe friends hint at “${pick.at[0] > mid ? 'one decision' : 'each time'}”`;
    return `${n <= ENOUGH ? ['Only', n, 'dots are on the wrong side'].join(' ') : `${n} dots are on the wrong side`}\n${upright(L) ? 'This line uses the friends only' : flat(L) ? 'This line uses the pairs only' : 'This line weighs both clues'}`;
  }
  function draw() {
    const n = wrong(L), [A, B] = L.map(px), rows = Array.from({ length: 14 }, (_, y) => (zero - row * y) / 10);
    show(tint(part(1), BLUE) + tint(part(-1), GOLD) + rows.map((y, i) => line([LEFT / 10, y], [RIGHT / 10, y], RULE, 1) + (i % 5 ? '' : word(20, y + 5, i, { at: 'end' }))).join('')
      + dots.map(d => dot(px(d.at), right(L, d) ? 4.2 : 3.6, right(L, d) ? (d.once ? BLUE : GOLD) : PAPER, { stroke: right(L, d) ? PAPER : d.once ? BLUE : GOLD, strokeWidth: right(L, d) ? 1 : 1.8 })).join('')
      + line(A, B, INK, 2.5) + dot(A, 7, INK) + dot(B, 7, INK) + (pick ? dot(px(pick.at), 9, 'none', { stroke: INK, strokeWidth: 2 }) : '')
      + word(32, 33, 'rare pairs ↑', { at: 'start', halo: true }) + dot([32, 295], 4.2, GOLD) + word(41, 300, 'each time', { at: 'start' }) + word(181, 300, 'friends’ hint →') + dot([257, 295], 4.2, BLUE) + word(266, 300, 'one decision', { at: 'start' }) + Direct.grip(B, 16), tell(n));
  }
  const put = M => { if (M) { L = M; pick = null; } draw(); };
  // A line as its direction and its distance from the middle of the frame, so that it can turn and move gently.
  const O = [(LEFT + RIGHT) / 2, (TOP + FLOOR) / 2], polar = ([a, b]) => { const w = Math.atan2(b[1] - a[1], b[0] - a[0]); return [w, (a[0] - O[0]) * -Math.sin(w) + (a[1] - O[1]) * Math.cos(w)]; }, from = (w, d) => cut([O[0] - d * Math.sin(w), O[1] + d * Math.cos(w)], [Math.cos(w), Math.sin(w)]);
  function go(M, ms = 800) { const [a, d] = polar(L), [b, e] = polar(M), w = b - a - 2 * Math.PI * Math.round((b - a) / 2 / Math.PI); pick = null; turn.glide([0], [1], ([u]) => put(u === 1 ? M : from(a + w * u, d + (e - d) * u)), ms); }
  const end = (p, r) => { const i = [0, 1].reduce((a, b) => Math.hypot(px(L[b])[0] - p[0], px(L[b])[1] - p[1]) < Math.hypot(px(L[a])[0] - p[0], px(L[a])[1] - p[1]) ? b : a), q = px(L[i]); return Math.hypot(q[0] - p[0], q[1] - p[1]) < r ? i : -1; };
  Direct.on(svg, {
    grab: p => end(p, 24) >= 0,
    // A tap on a dot shows what its two clues are. Anywhere else the line moves there and keeps its direction.
    tap: p => { turn.stop(); const d = Direct.nearest(dots.map(d => ({ d, at: px(d.at) })), p, 9); if (d && end(p, 12) < 0) { pick = pick === d.d ? null : d.d; return draw(); } const M = cut(tenths(p), [L[1][0] - L[0][0], L[1][1] - L[0][1]]); if (M) go(M, 400); else { pick = null; draw(); } },
    // An end follows the hand, and the line turns about its other end. A drag anywhere else moves the line and keeps its direction.
    drag: p => {
      const i = end(p, 24), S = L; if (i >= 0) { const o = [L[i][0] - 10 * p[0], L[i][1] - 10 * p[1]], fix = L[1 - i]; return q => { turn.stop(); const M = cut(fix, [10 * q[0] + o[0] - fix[0], 10 * q[1] + o[1] - fix[1]]); put(M && Math.hypot(M[0][0] - fix[0], M[0][1] - fix[1]) < 30 ? (i ? [fix, M[1]] : [M[1], fix]) : null); }; }
      const d = [S[1][0] - S[0][0], S[1][1] - S[0][1]], m = [(S[0][0] + S[1][0]) / 2, (S[0][1] + S[1][1]) / 2]; return q => { turn.stop(); put(cut([m[0] + 10 * (q[0] - p[0]), m[1] + 10 * (q[1] - p[1])], d)); };
    }
  });
  const shift = way => fast => { turn.stop(); put(cut([(L[0][0] + L[1][0]) / 2 + way * (fast ? 160 : 40), (L[0][1] + L[1][1]) / 2], [L[1][0] - L[0][0], L[1][1] - L[0][1]])); }, tilt = way => fast => { turn.stop(); const w = Math.atan2(L[1][1] - L[0][1], L[1][0] - L[0][0]) + way * (fast ? .16 : .04); put(cut([(L[0][0] + L[1][0]) / 2, (L[0][1] + L[1][1]) / 2], [Math.cos(w), Math.sin(w)])); };
  keys({ ArrowLeft: shift(-1), ArrowRight: shift(1), ArrowUp: tilt(-1), ArrowDown: tilt(1), Enter: () => { go(BEST[next]); next = (next + 1) % 3; } });
  Object.assign(out.style, { flex: '1 0 100%', whiteSpace: 'pre-line' }); BEST.forEach((M, i) => btns[i].addEventListener('click', () => { next = (i + 1) % 3; go(M); })); draw();
})();
