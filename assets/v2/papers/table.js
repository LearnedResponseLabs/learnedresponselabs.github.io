// Live picture for "The Shape of a Table": a list of 77 visits as a cloud of linked rows. A key can be dragged to a table whose rows decide it. The list then
// repeats itself less, the energy falls, and the cloud opens. The layouts in table-data.js come from the paper's program. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const { svg, btns, BLUE, GOLD, INK, SOFT, RULE, PAPER, n: round, line, dot, box, word, show, clamp, mix, keys, glide, stop, slow, mm, rx, ry } = Pic, D = TableData, AT = [180, 163], U = 55, ROOM = 125, FULL = D.energy['vi-vi-vi-vi-vi'];
  const KEYS = ['well', 'pad', 'operator', 'van', 'yard'], TABLES = ['visits', 'wells', 'pads', 'vans'], ONE = { visits: 'visit', wells: 'well', pads: 'pad', vans: 'van' }, MAY = { well: ['visits'], pad: ['visits', 'wells'], operator: ['visits', 'pads', 'wells'], van: ['visits'], yard: ['visits', 'vans'] };
  const START = { well: 'visits', pad: 'visits', operator: 'visits', van: 'visits', yard: 'visits' }, color = k => k === 'van' || k === 'yard' ? GOLD : BLUE, name = at => KEYS.map(k => at[k].slice(0, 2)).join('-');
  const [WELLS, PADS, OPS, VANS, YARDS, VISITS] = D.count.reduce((a, c) => [...a, [(a.at(-1) || [0, 0])[1], (a.at(-1) || [0, 0])[1] + c]], []), SPAN = [WELLS, PADS, OPS, VANS, YARDS, VISITS], places = {}, wires = {};
  const at = s => places[s] ||= (() => { const t = D.at[s], n = D.code.length, o = []; for (let i = 0; i < t.length; i += 6) o.push([0, 2, 4].map(j => ((D.code.indexOf(t[i + j]) * n + D.code.indexOf(t[i + j + 1])) / (n * n - 1) * 2 - 1) * D.big)); return o; })();
  // A wide cloud is drawn a little smaller, so that it stays between the bar and the tables however it is turned.
  const sizes = {}, size = s => sizes[s] ||= Math.min(U, ROOM / Math.max(...at(s).map(p => Math.hypot(...p))));
  // The links of a state, for one key: from every row of the table that holds it to the row that it names.
  const links = (k, table) => wires[k + table] ||= [...new Map(D.keys[k].map((v, i) => { const p = table === 'visits' ? VISITS[0] + i : D.keys[ONE[table]][i]; return [p, [p, v]]; })).values()];
  let where = { ...START }, X = at(name(where)), from = null, u = 1, R = mm(rx(-.35), ry(.3)), chosen = -1, picked = null, hand = null, fresh = true, said = null, energy = FULL, scale = size(name(where));
  // ---- the tables below the cloud. Every key is a small plate in the table that holds it
  const WIDE = { well: 45, pad: 43, operator: 72, van: 43, yard: 46 }, LABEL = { visits: 46, wells: 47, pads: 45, vans: 44 }, ROW = [300, 342], TALL = 30;
  function plan(w) { // boxes and plates, the lower three tables spread over the width
    const inside = t => KEYS.filter(k => w[k] === t), size = t => LABEL[t] + Math.max(14, inside(t).reduce((s, k) => s + WIDE[k] + 5, 0)) + 5, B = {}, P = {}, low = TABLES.slice(1), gap = (344 - low.reduce((s, t) => s + size(t), 0)) / 2; let x = 8;
    B.visits = [8, ROW[0], 344, TALL]; for (const t of low) { B[t] = [x, ROW[1], size(t), TALL]; x += size(t) + gap; } for (const t of TABLES) { let x = B[t][0] + LABEL[t]; for (const k of inside(t)) { P[k] = [x, B[t][1] + 3]; x += WIDE[k] + 5; } } return { B, P };
  }
  let now = plan(where), was = now;
  const between = (a, b) => Object.fromEntries(Object.keys(b).map(k => [k, mix(a[k], b[k], u)])), screen = p => { const q = R.map(r => r[0] * p[0] + r[1] * p[1] + r[2] * p[2]); return [AT[0] + scale * q[0], AT[1] - scale * q[1], q[2]]; };
  // The sign of a kind of row: filled or a ring, larger the more rows share it.
  const sign = (kind, p, w = 1) => kind === 0 ? dot(p, 2.7 * w, BLUE) : kind === 1 ? dot(p, 4 * w, PAPER, { stroke: BLUE, strokeWidth: 2 }) : kind === 2 ? dot(p, 7 * w, PAPER, { stroke: BLUE, strokeWidth: 3 }) : kind === 3 ? dot(p, 4.6 * w, GOLD, { stroke: PAPER, strokeWidth: 1 }) : dot(p, 7.4 * w, PAPER, { stroke: GOLD, strokeWidth: 3 });
  const path = (L, S, c, w, o) => L.length ? `<path d="${L.map(([p, q]) => `M${round(S[p][0])} ${round(S[p][1])}L${round(S[q][0])} ${round(S[q][1])}`).join('')}" stroke="${c}" stroke-width="${w}" opacity="${o}" fill="none"/>` : '';
  function draw() {
    const S = X.map(screen); let art = word(14, 26, 'energy', { at: 'start' }) + box(74, 14, 232, 13, RULE, { rx: 6.5 }) + box(74, 14, 232 * energy / FULL, 13, INK, { rx: 6.5 });
    for (const k of KEYS) { const hot = k === (hand ? hand.k : picked); for (const [w, o] of from ? [[from, 1 - u], [where, u]] : [[where, 1]]) if (o > .02) art += path(links(k, w[k]), S, hot ? color(k) : SOFT, hot ? 1.3 : .8, round((hot ? .8 : .3) * o * 100) / 100); }
    art += `<path d="${S.slice(...VISITS).map(p => `M${round(p[0])} ${round(p[1])}h0`).join('')}" stroke="${SOFT}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
    const Z = []; SPAN.slice(0, 5).forEach(([a, b], kind) => { for (let i = a; i < b; i++) Z.push([S[i][2], sign(kind, S[i])]); }); art += Z.sort((a, b) => a[0] - b[0]).map(z => z[1]).join('');
    if (chosen >= 0) { const L = []; for (const k of KEYS) for (const l of links(k, where[k])) if (l.includes(chosen)) L.push(l); art += path(L, S, INK, 1.8, .9) + L.map(l => dot(S[l[0] === chosen ? l[1] : l[0]], 2.4, INK)).join('') + dot(S[chosen], 9.5, 'none', { stroke: INK, strokeWidth: 2 }); }
    const { B, P } = u < 1 ? { B: between(was.B, now.B), P: between(was.P, now.P) } : now, may = hand && MAY[hand.k];
    for (const t of TABLES) { const [x, y, w, h] = B[t], open = may && may.includes(t); art += box(x, y, w, h, PAPER, { rx: 5, stroke: open ? color(hand.k) : RULE, strokeWidth: open ? 2.5 : 1.5 }) + word(x + 7, y + 20, t, { at: 'start' }); }
    for (const k of [...KEYS].sort((a, b) => (hand && hand.k === a) - (hand && hand.k === b))) { const [x, y] = hand && hand.k === k ? hand.at : P[k], c = color(k), i = KEYS.indexOf(k); art += box(x, y, WIDE[k], 24, PAPER, { rx: 4, stroke: c, strokeWidth: picked === k || hand && hand.k === k ? 2.5 : 1.2 }) + sign(i, [x + 9.5, y + 12], [1, .85, .72, .9, .7][i]) + `<text class="t" x="${round(x + 18)}" y="${round(y + 17)}" text-anchor="start" style="font-size:12.5px;fill:${INK}">${k}</text>`; }
    if (fresh) art += Direct.grip([P.yard[0] + WIDE.yard / 2, P.yard[1] + 12], 19);
    show(art, said || (u < 1 ? undefined : `Energy ${energy.toFixed(1)}${energy > 54 ? ': one long list' : energy < 16.5 ? ': all said once' : ''}`));   // while rows move, the bar shows the energy, and the line waits
  }
  // Moves a key to another table: the rows go to their new places, and the energy with them.
  function put(w, ms = 1300) {
    const a = X, b = at(name(w)), e = energy, f = D.energy[name(w)], c = scale, d = size(name(w)), old = u < 1 ? { B: between(was.B, now.B), P: between(was.P, now.P) } : { ...now }; if (hand) old.P = { ...old.P, [hand.k]: hand.at }; if (KEYS.every(k => w[k] === where[k])) { was = old; hand = null; u = 0; return glide([0], [1], v => { u = v[0]; from = null; draw(); }, 300); }
    from = where; where = w; was = old; now = plan(w); hand = null; said = null; chosen = -1; u = 0; glide([0], [1], v => { u = v[0]; X = a.map((p, i) => mix(p, b[i], u)); energy = e + (f - e) * u; scale = c + (d - c) * u; if (u === 1) { from = null; X = b; } draw(); }, ms);
  }
  const say = t => `${ONE[t][0].toUpperCase() + ONE[t].slice(1)}s do not decide it`;
  // A key can be taken a little above and below its plate, too: on a phone the plate is smaller than a fingertip.
  const on = p => u < 1 ? null : KEYS.find(k => p[0] > now.P[k][0] - 3 && p[0] < now.P[k][0] + WIDE[k] + 3 && p[1] > now.P[k][1] - 9 && p[1] < now.P[k][1] + 33), table = p => TABLES.find(t => { const [x, y, w, h] = now.B[t]; return p[0] > x - 6 && p[0] < x + w + 6 && p[1] > y - 8 && p[1] < y + h + 10; });
  function next(k) { fresh = false; picked = k; const m = MAY[k]; if (m.length < 2) { said = `Only visits name the ${k}`; return draw(); } put({ ...where, [k]: m[(m.indexOf(where[k]) + 1) % m.length] }); }
  Direct.on(svg, {
    grab: p => !!on(p),
    tap: p => {
      const k = on(p); if (k) return next(k); fresh = false; said = null; picked = null; let d = 1e9, best = -1; X.forEach((x, i) => { const q = screen(x), e = Math.hypot(q[0] - p[0], q[1] - p[1]) - (i < VISITS[0] ? 5 : 0); if (e < d) { d = e; best = i; } });
      if (p[1] > 288) best = -1; chosen = best === chosen ? -1 : best; if (chosen >= 0) { const i = SPAN.findIndex(([a, b]) => chosen >= a && chosen < b), many = KEYS.reduce((s, k) => s + links(k, where[k]).filter(l => l.includes(chosen)).length, 0); said = `${i < 5 ? D.names[chosen] : `Visit ${chosen - VISITS[0] + 1}`}: ${many} link${many > 1 ? 's' : ''}`; } draw();
    },
    drag: p => { const k = on(p); if (k) { const o = [now.P[k][0] - p[0], now.P[k][1] - p[1]]; return q => { fresh = false; said = null; chosen = -1; picked = k; hand = { k, at: [clamp(q[0] + o[0], 3, 355 - WIDE[k]), clamp(q[1] + o[1], 3, 350)], to: table(q) }; draw(); }; } return q => { fresh = false; R = mm(mm(rx(-(q[1] - p[1]) / 105), ry((q[0] - p[0]) / 105)), R); p = q; if (u === 1) draw(); }; },
    end: () => { if (!hand) return; const { k, to } = hand; if (to && to !== where[k] && !MAY[k].includes(to)) { said = ONE[to] === k ? `A ${k} cannot name itself` : say(to); } put(to && MAY[k].includes(to) ? { ...where, [k]: to } : where); },
  });
  const ORDER = [['yard', 'vans'], ['operator', 'pads'], ['pad', 'wells']];
  btns[0].onclick = () => { fresh = false; const s = ORDER.find(([k, t]) => where[k] !== t); if (s) { picked = s[0]; put({ ...where, [s[0]]: s[1] }); } else { said = 'Every key is in its place'; draw(); } };
  btns[1].onclick = () => { fresh = false; picked = null; put({ ...START }); };
  const turn = (a, b) => { fresh = false; R = mm(mm(rx(b), ry(a)), R); draw(); };
  keys({ ArrowLeft: () => { fresh = false; said = null; picked = KEYS[(KEYS.indexOf(picked) + 4) % 5]; draw(); }, ArrowRight: () => { fresh = false; said = null; picked = KEYS[(KEYS.indexOf(picked) + 1) % 5]; draw(); }, ArrowUp: () => turn(0, .14), ArrowDown: () => turn(.14, 0), Enter: () => next(picked || 'yard') });
  slow(d => { R = mm(ry(2 * d), R); if (u === 1) draw(); }, { when: () => !hand }); draw();
})();
