// Drawings for the series pages. The mathematics is in core.js. Each figure starts only on the page that has its element.
(() => {
  'use strict';
  const C = Core, { range, sum } = C, $ = id => document.getElementById(id), put = (id, v) => { $(id).textContent = v; }, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const F = n => n.toFixed(1), at = p => F(p[0]) + ',' + F(p[1]), mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t), deg = x => (x * 180 / Math.PI).toFixed(1) + '°';
  const poly = (ps, fill, extra = '') => `<polygon points="${ps.map(at).join(' ')}" fill="${fill}" ${extra}/>`, line = (a, b, c, w = 2, extra = '') => `<path d="M${at(a)}L${at(b)}" stroke="${c}" stroke-width="${w}" fill="none" ${extra}/>`;
  const dot = (p, r, c, extra = '') => `<circle cx="${F(p[0])}" cy="${F(p[1])}" r="${r}" fill="${c}" ${extra}/>`, text = (x, y, s, anchor = 'middle', extra = '') => `<text x="${F(x)}" y="${F(y)}" text-anchor="${anchor}" font-size="15" ${extra}>${s}</text>`;
  const place = (svg, e) => { const m = svg.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return [p.x, p.y]; };
  const press = (b, on) => b.setAttribute('aria-pressed', String(on)), blue = 'var(--accent)', gold = 'var(--inverse)', rule = 'var(--rule)', ink = 'var(--ink)', muted = 'var(--muted)', paper = 'var(--surface)';
  const shade = (c, t) => `color-mix(in srgb, ${c} ${Math.round(100 * t)}%, ${paper})`;
  // Elements that act like buttons inside a drawing answer to Enter and Space as well as a tap.
  const taps = (svg, sel, act) => { svg.addEventListener('click', e => { const t = e.target.closest(sel); if (t) act(t); }); svg.addEventListener('keydown', e => { const t = e.target.closest(sel); if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); act(t); } }); };
  const figures = {
    // 1. A triangle's angles found by rolling to the bottom of a bowl.
    bowl() {
      const tri = $('bowl-triangle'), map = $('bowl-map'), P0 = [30, 214], P1 = [270, 214], T = [[150, 14], [16, 246], [284, 246]]; let apex = [112, 62], ball, sides, frame = 0;
      const spot = a => [0, 1].map(k => sum(a.map((x, i) => x / Math.PI * T[i][k]))), dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
      const ghost = a => { const w = P1[0] - P0[0], s = w * Math.sin(a[2]) / Math.sin(a[0]); return [P0[0] + s * Math.cos(a[1]), P0[1] - s * Math.sin(a[1])]; };
      function contours() { // angles = [apex, left, right]
        const n = 44, node = (i, j) => { const a = [i / n, j / n, 1 - (i + j) / n].map(x => x * Math.PI); return [spot(a), C.bowl(a, sides)]; }, G = range(n + 1).map(i => range(n + 1 - i).map(j => node(i, j))); let low = Infinity, high = -Infinity;
        for (const r of G) for (const [, v] of r) { low = Math.min(low, v); high = Math.max(high, v); }
        let out = poly(T, shade(blue, .10)); const cell = (tri, lv) => { const p = []; for (let k = 0; k < 3; k++) { const [x, u] = tri[k], [y, v] = tri[(k + 1) % 3]; if ((u < lv) !== (v < lv)) p.push(mix(x, y, (lv - u) / (v - u))); } return p.length === 2 ? 'M' + at(p[0]) + 'L' + at(p[1]) : ''; };
        for (let l = 1; l <= 11; l++) { const lv = low + (high - low) * (l / 12) ** 2; let d = ''; for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) { d += cell([G[i][j], G[i + 1][j], G[i][j + 1]], lv); if (j < n - i - 1) d += cell([G[i + 1][j], G[i][j + 1], G[i + 1][j + 1]], lv); } out += `<path d="${d}" fill="none" stroke="${shade(blue, 1 - l * .065)}" stroke-width="1.6"/>`; } return out;
      }
      let field = '';
      function draw() {
        const g = ghost(ball), off = Math.max(...C.slope(ball, sides).map(Math.abs)), done = off < 2e-3;
        tri.innerHTML = poly([apex, P0, P1], shade(gold, .16), `stroke="${gold}" stroke-width="2.5" stroke-linejoin="round"`) + poly([g, P0, P1], 'none', `stroke="${blue}" stroke-width="2.5" stroke-dasharray="6 5" stroke-linejoin="round"`) +
          `<g class="drag" id="bowl-apex" tabindex="0" role="button" aria-label="Top corner. Use the arrow keys to move it.">${dot(apex, 22, 'transparent')}${dot(apex, 9, gold, `stroke="${paper}" stroke-width="2.5"`)}</g>`;
        const s = spot(ball); map.innerHTML = field + dot([s[0], s[1]], 9, blue, `stroke="${paper}" stroke-width="2.5"`) + text(T[0][0] + 14, 20, 'top angle 180°', 'start', 'font-size="13"') + text(16, 264, 'left 180°', 'start', 'font-size="13"') + text(284, 264, 'right 180°', 'end', 'font-size="13"');
        ['top', 'left', 'right'].forEach((k, i) => put('bowl-' + k, deg(ball[i])));
        $('bowl-say').innerHTML = done ? '<b>At the bottom.</b> The dashed triangle built from the ball’s angles has landed on yours.' : frame ? 'Rolling downhill. The dashed triangle uses the angles at the ball.' : 'The ball starts with three equal angles. Its triangle, dashed, does not match yours yet.';
      }
      function reset() { cancelAnimationFrame(frame); frame = 0; const l = [240, dist(apex, P1), dist(apex, P0)]; sides = l.map(x => x / 240); field = contours(); ball = [1, 1, 1].map(x => Math.PI / 3); draw(); $('bowl-roll').disabled = false; }
      function go() { if (frame) return; $('bowl-roll').disabled = true; let n = 0; const tick = () => { for (let i = 0; i < (calm ? 4000 : 3); i++) ball = C.roll(ball, sides, .06); n++; if (Math.max(...C.slope(ball, sides).map(Math.abs)) < 1e-3 || n > 600) { frame = 0; draw(); return; } frame = requestAnimationFrame(tick); draw(); }; frame = requestAnimationFrame(tick); }
      const move = p => { apex = [Math.min(286, Math.max(14, p[0])), Math.min(176, Math.max(16, p[1]))]; reset(); }; let held = false;
      tri.addEventListener('pointerdown', e => { if (!e.target.closest('#bowl-apex')) return; e.preventDefault(); held = true; tri.setPointerCapture(e.pointerId); }); tri.addEventListener('pointermove', e => { if (held) move(place(tri, e)); }); for (const k of ['pointerup', 'pointercancel']) tri.addEventListener(k, () => { held = false; });
      tri.addEventListener('keydown', e => { const d = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] }[e.key]; if (d && e.target.closest('#bowl-apex')) { e.preventDefault(); move([apex[0] + d[0], apex[1] + d[1]]); $('bowl-apex').focus(); } });
      $('bowl-roll').onclick = go; $('bowl-new').onclick = () => move([40 + 220 * Math.random(), 30 + 120 * Math.random()]); reset();
    },
    // 2. Two planes that agree on every pair of columns.
    twins() {
      let on = new Set([0, 1]); const box = $('twins-columns'), svg = $('twins-plot'), slider = $('twins-factor'), S = range(97).map(i => -4 + i / 12);
      const buttons = range(8).map(i => { const b = document.createElement('button'); b.textContent = i + 1; b.setAttribute('aria-label', 'Column ' + (i + 1)); b.onclick = () => { on.has(i) ? on.delete(i) : on.add(i); draw(); }; box.append(b); return b; });
      const both = s => { const x = range(8).map(i => on.has(i) ? Math.exp(s) : 1); return [C.reading(C.first, x), C.reading(C.second, x)]; };
      function draw() {
        buttons.forEach((b, i) => press(b, on.has(i))); const s = Number(slider.value), V = S.map(both), now = both(s), gaps = V.map(([u, v]) => 100 * (u / v - 1)), gap = 100 * (now[0] / now[1] - 1), X = q => 44 + (q + 4) / 8 * 440, Y = r => 172 - r / 50 * 150, top = Math.max(.02, ...gaps.map(Math.abs)), Z = g => 262 - g / top * 38, curve = f => 'M' + S.map((q, i) => at([X(q), f(V[i], i)])).join('L'), same = on.size < 3 || on.size === 8;
        svg.innerHTML = [0, 25, 50].map(r => line([44, Y(r)], [484, Y(r)], rule, 1) + text(36, Y(r) + 5, r, 'end', 'font-size="13"')).join('') + text(44, 14, 'Reading', 'start', 'font-size="13"') +
          `<path d="${curve(v => Y(v[0]))}" fill="none" stroke="${blue}" stroke-width="6" stroke-opacity=".45"/><path d="${curve(v => Y(v[1]))}" fill="none" stroke="${gold}" stroke-width="2.4" stroke-dasharray="7 5"/>` +
          text(44, 208, 'Difference between them, magnified', 'start', 'font-size="13"') + line([44, Z(0)], [484, Z(0)], rule, 1) + `<path d="${curve((v, i) => Z(Math.abs(gaps[i]) < 1e-9 ? 0 : gaps[i]))}" fill="none" stroke="${ink}" stroke-width="2.4"/>` +
          line([X(s), 22], [X(s), 304], muted, 1.2, 'stroke-dasharray="3 4"') + dot([X(s), Y(now[0])], 7, blue, `stroke="${paper}" stroke-width="2"`) + dot([X(s), Z(Math.abs(gap) < 1e-9 ? 0 : gap)], 6, ink, `stroke="${paper}" stroke-width="2"`) + text(44, 324, '× 1/55', 'start', 'font-size="13"') + text(264, 324, '× 1', 'middle', 'font-size="13"') + text(484, 324, '× 55', 'end', 'font-size="13"');
        const k = Math.exp(s); put('twins-value', '× ' + (k < 1 ? k.toFixed(3) : k.toFixed(2))); put('twins-a', now[0].toFixed(3)); put('twins-b', now[1].toFixed(3)); put('twins-gap', Math.abs(gap) < 1e-9 ? '0' : gap.toFixed(3) + '%'); $('twins-gap').className = Math.abs(gap) < 1e-9 ? '' : 'hot';
        const flat = gaps.every(g => Math.abs(g) < 1e-9);
        $('twins-say').innerHTML = !on.size ? 'Nothing is rescaled, so both planes give the same number. Pick some columns.' : on.size === 8 ? 'Rescaling every column by the same factor changes nothing at all.' : same ? `<b>Identical.</b> With ${on.size === 1 ? 'one column' : 'two columns'} rescaled, no factor separates the planes. Add a third column.` : on.size > 5 ? `<b>Identical again.</b> Rescaling these ${on.size === 6 ? 'six' : 'seven'} columns is the same as rescaling the other ${on.size === 6 ? 'two' : 'one'} the opposite way.` : flat ? 'These columns happen to show no difference. Try others.' : `<b>Now they differ.</b> With ${['three', 'four', 'five', 'six', 'seven'][on.size - 3]} columns rescaled, the readings come apart${Math.abs(gap) < 1e-9 ? ' once the factor moves away from 1' : ''}.`;
      }
      slider.oninput = draw; $('twins-clear').onclick = () => { on = new Set(); draw(); }; $('twins-three').onclick = () => { on = new Set([0, 1, 2]); slider.value = 3; draw(); }; draw();
    },
    // 3. All answers to a three-player league.
    league() {
      const names = ['Ada', 'Ben', 'Cy'], who = [[0, 1], [1, 2], [2, 0]], plans = { even: [[10, 10, 10], [7, 6, 4]], odd: [[20, 3, 3], [0, 2, 2]] }; let games, won; const svg = $('league-plot'), inputs = [0, 1, 2].map(i => $('league-' + i));
      function set(k) { [games, won] = plans[k].map(v => v.slice()); press($('league-even'), k === 'even'); press($('league-odd'), k === 'odd'); inputs.forEach((x, i) => { x.max = games[i]; x.value = won[i]; }); draw(); }
      function draw() {
        won = inputs.map(x => Number(x.value)); who.forEach(([i, j], k) => { put('league-v' + k, won[k] + ' of ' + games[k]); put('league-n' + k, names[i] + ' beats ' + names[j]); });
        const wins = [won[0] + games[2] - won[2], won[1] + games[0] - won[0]], ok = C.possible(games, wins), r = ok ? C.league(games, wins) : null, X = p => 74 + (Math.max(-1.2, Math.min(2.45, p)) + 1) * 90; let out = `<rect x="${X(0)}" y="26" width="${X(1) - X(0)}" height="270" fill="${shade(blue, .12)}"/>` + [-1, 0, .5, 1, 2].map(p => line([X(p), 26], [X(p), 296], rule, p === .5 ? 1 : 1.5, p === .5 ? 'stroke-dasharray="3 4"' : '') + text(X(p), 314, Math.round(p * 100) + '%', 'middle', 'font-size="13"')).join('') + text(X(.5), 16, 'possible chances', 'middle', 'font-size="13"');
        const real = r ? r.answers : [], order = real.slice().sort((a, b) => b.positive - a.positive);
        order.forEach((a, k) => { const y = 62 + k * 86, c = a.positive ? blue : gold; out += text(4, y - 14, 'Answer ' + (k + 1), 'start', 'font-weight="600" font-size="13"'); a.chance.forEach((p, i) => { const yy = y + i * 22, far = p < -1.2 || p > 2.45; out += line([X(.5), yy], [X(p), yy], c, 9, 'stroke-opacity=".75"') + text(X(p) + (p < .5 ? -7 : 7), yy + 5, (far ? (p < .5 ? '← ' : '→ ') : '') + names[who[i][0]][0] + names[who[i][1]][0] + ' ' + Math.round(100 * p) + '%', p < .5 ? 'end' : 'start', 'font-size="12"'); }); });
        if (r) for (let k = real.length; k < 3; k++) out += text(4, 48 + k * 86, 'Answer ' + (k + 1), 'start', 'font-weight="600" font-size="13"') + text(4, 74 + k * 86, 'complex, so it has no', 'start', 'font-size="12" style="fill:var(--muted)"') + text(4, 90 + k * 86, 'place on this scale', 'start', 'font-size="12" style="fill:var(--muted)"');
        svg.innerHTML = out; put('league-count', ok ? 3 : '–'); put('league-real', ok ? real.length : '–'); put('league-good', ok ? 1 : '–');
        $('league-say').innerHTML = !ok ? 'Someone won everything, or a group swept everyone outside it. No finite strengths fit that, so move a slider.' : real.length === 3 ? '<b>Three real answers.</b> All three balance the books exactly. Only the first gives every chance between 0% and 100%.' : '<b>One real answer.</b> The other two involve complex numbers, so they cannot be drawn on this scale.';
      }
      inputs.forEach(x => { x.oninput = draw; }); $('league-even').onclick = () => set('even'); $('league-odd').onclick = () => set('odd'); set('odd');
    },
    // 4. Uncrossing chords.
    chords() {
      const n = 8, big = $('chords-main'), O = [160, 158], spot = [-90, -26, 1, 48, 109, 137, 201, 246], pt = (i, R = 122) => { const a = spot[i] * Math.PI / 180; return [O[0] + R * Math.cos(a), O[1] + R * Math.sin(a)]; }, start = [[0, 4], [1, 5], [2, 6], [3, 7]], census = [14, 28, 28, 20, 10, 4, 1]; let m = start, pick = null, past = [];
      const meet = ([a, b], [c, d]) => { const [p, q, r, s] = [a, b, c, d].map(i => pt(i)), D = (q[0] - p[0]) * (s[1] - r[1]) - (q[1] - p[1]) * (s[0] - r[0]), t = ((r[0] - p[0]) * (s[1] - r[1]) - (r[1] - p[1]) * (s[0] - r[0])) / D; return mix(p, q, t); };
      const picture = (v, hot = []) => dot(O, 122, shade(blue, .08), `stroke="${rule}" stroke-width="2"`) + v.map((c, i) => line(pt(c[0]), pt(c[1]), hot.includes(i) ? gold : blue, hot.includes(i) ? 5 : 3.5, 'stroke-linecap="round"')).join('') + range(n).map(i => dot(pt(i), 6, ink)).join('');
      function draw() {
        const x = C.crossings(m); big.innerHTML = picture(m, pick || []) + range(n).map(i => { const p = pt(i, 143); return text(p[0], p[1] + 5, i + 1); }).join('') + x.map(([i, j]) => { const p = meet(m[i], m[j]), on = pick && pick[0] === i && pick[1] === j; return `<g class="hit" data-x="${i},${j}" tabindex="0" role="button" aria-label="Crossing of ${m[i].map(k => k + 1).join('–')} and ${m[j].map(k => k + 1).join('–')}">${dot(p, 13, 'transparent')}${dot(p, 7.5, on ? gold : paper, `stroke="${gold}" stroke-width="2.6"`)}</g>`; }).join('');
        put('chords-dim', x.length); put('chords-count', census[x.length]); const ways = pick ? C.uncross(m, ...pick) : [];
        [0, 1].forEach(k => { const b = $('chords-way' + k); b.disabled = !pick; b.innerHTML = `<svg viewBox="30 28 260 260" aria-hidden="true">${pick ? picture(ways[k]) : dot(O, 122, 'none', `stroke="${rule}" stroke-width="2" stroke-dasharray="6 6"`)}</svg><span>${pick ? C.crossings(ways[k]).length + ' left' : 'Pick a crossing'}</span>`; b.onclick = () => { past.push(m); const was = C.crossings(m).length; m = ways[k]; pick = null; draw(); const now = C.crossings(m).length; $('chords-say').innerHTML = !now ? '<b>Untangled.</b> No crossings, so this piece is a single point, a corner of the space. There are 14 corners.' : was - now === 1 ? '<b>One dimension down.</b> You moved to a wall of the piece you were on.' : `<b>${was - now} dimensions down at once.</b> This reconnection removed other crossings too, so you jumped past the walls to a smaller piece.`; }; });
        $('chords-bars').innerHTML = census.map((c, i) => { const w = 44, X0 = 14 + i * w, h = c * 2.1; return `<rect x="${X0}" y="${78 - h}" width="32" height="${h}" fill="${i === x.length ? gold : shade(blue, .5)}"/>` + text(X0 + 16, 72 - h, c, 'middle', 'font-size="12"') + text(X0 + 16, 95, i, 'middle', 'font-size="12"'); }).join(''); $('chords-undo').disabled = !past.length;
      }
      taps(big, '[data-x]', t => { const key = t.dataset.x; pick = key.split(',').map(Number); draw(); $('chords-say').innerHTML = 'Now choose how to reconnect the four ends.'; big.querySelector(`[data-x="${key}"]`).focus({ preventScroll: true }); });
      $('chords-undo').onclick = () => { m = past.pop(); pick = null; draw(); $('chords-say').textContent = 'Back one step.'; }; $('chords-reset').onclick = () => { m = start; past = []; pick = null; draw(); $('chords-say').textContent = 'Every pair of chords crosses. Pick a crossing to undo.'; }; draw();
    },
    // 5. Recursive cuts of a cloud.
    cuts() {
      const svg = $('cuts-main'); let P, cells, past, from = null, mode = 'one'; const all = () => range(P.length), pal = ['--dot1', '--dot2', '--dot3', '--dot4', '--dot5'].map(v => `var(${v})`);
      function make(k) { mode = k; for (const q of ['circle', 'one', 'cloud']) press($('cuts-' + q), q === k); const n = 9, r = Math.random; do { P = range(n).map(i => { if (k === 'cloud') { const a = 6.283 * r(), R = Math.sqrt(r()); return [200 + 170 * R * Math.cos(a), 150 + 128 * R * Math.sin(a)]; } const N = k === 'one' ? n - 1 : n; if (i === N) return [200 + 60 * (r() - .5), 150 + 50 * (r() - .5)]; const a = 6.283 * (i + .5 * r()) / N; return [200 + 172 * Math.cos(a), 150 + 130 * Math.sin(a)]; }); } while (!spread() || (k === 'cloud' && C.hull(all(), P).length > 7)); restart(); }
      function spread() { for (const [i, j, k] of C.subsets(P.length, 3)) if (Math.abs(C.side(P[i], P[j], P[k])) < 650) return false; return C.subsets(P.length, 2).every(([i, j]) => Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]) > 30); }
      const splits = (i, j) => cells.map((c, k) => [k, C.cut(c, i, j, P)]).filter(z => z[1]).sort((x, y) => cells[y[0]].length - cells[x[0]].length)[0], live = () => cells.some(c => c.length > 3), filled = () => sum(cells.map(c => C.area(c, P))) / C.area(all(), P);
      function restart() { cells = [all()]; past = []; from = null; draw(); $('cuts-say').textContent = 'Tap two points to cut along the line through them.'; }
      function apply(i, j) { const z = splits(i, j); if (!z) return false; past.push(cells); cells = cells.flatMap((c, k) => k === z[0] ? z[1] : [c]); return true; }
      function report() { const f = filled(); $('cuts-say').innerHTML = live() ? (f < 1 - 1e-9 ? 'The dark gap has already been lost. No later cut can win it back.' : 'Nothing lost so far. Keep cutting until every piece is a triangle.') : f > 1 - 1e-9 ? '<b>Filled.</b> Every point is a corner of the shape, so any sequence of cuts fills it.' : `<b>Finished, with ${(100 * (1 - f)).toFixed(1)}% missing.</b> ${P.length - 2} triangles are too few to surround a point in the middle.`; }
      function draw() {
        svg.innerHTML = poly(C.hull(all(), P).map(i => P[i]), shade(ink, .78)) + cells.map((c, k) => poly(C.hull(c, P).map(i => P[i]), shade(pal[k % 5], c.length > 3 ? .42 : .8), `stroke="${paper}" stroke-width="2.5" stroke-linejoin="round"`)).join('') + P.map((p, i) => `<g class="hit" data-p="${i}" tabindex="0" role="button" aria-label="Point ${i + 1}">${dot(p, 19, 'transparent')}${dot(p, i === from ? 10 : 7, i === from ? gold : ink, `stroke="${paper}" stroke-width="2.5"`)}</g>`).join('');
        put('cuts-fill', (100 * filled()).toFixed(1) + '%'); put('cuts-done', cells.filter(c => c.length === 3).length + ' of ' + (P.length - 2)); $('cuts-undo').disabled = !past.length; $('cuts-finish').disabled = !live();
      }
      taps(svg, '[data-p]', t => { const i = Number(t.dataset.p); if (from === null) { from = i; draw(); $('cuts-say').textContent = 'Now tap a second point.'; } else { const j = from; from = null; if (i === j) { draw(); $('cuts-say').textContent = 'Tap two different points.'; } else if (apply(i, j)) { draw(); report(); } else { draw(); $('cuts-say').textContent = 'That line does not split any one piece. Try another pair.'; } } svg.querySelector(`[data-p="${i}"]`).focus({ preventScroll: true }); });
      $('cuts-undo').onclick = () => { cells = past.pop(); from = null; draw(); report(); }; $('cuts-finish').onclick = () => { from = null; while (live()) { const c = cells.filter(z => z.length > 3)[0], r = () => c[Math.floor(Math.random() * c.length)]; const i = r(), j = r(); if (i !== j && C.cut(c, i, j, P)) apply(i, j); } draw(); report(); };
      for (const k of ['circle', 'one', 'cloud']) $('cuts-' + k).onclick = () => make(k); make('one');
    },
    // 6. A pentagon of cuts, chiseled into a decagon of nested cuts.
    chisel() {
      const small = $('chisel-cut'), big = $('chisel-shape'), slider = $('chisel-depth'), D = [[0, 2], [2, 4], [1, 4], [1, 3], [0, 3]], ring = (c, R, k, off = 0) => { const a = (k * 72 - 90 + off) * Math.PI / 180; return [c[0] + R * Math.cos(a), c[1] + R * Math.sin(a)]; }; let seq = [], tour = 0;
      const V = range(5).map(k => ring([150, 150], 122, k)), W = range(5).map(k => ring([160, 154], 126, k)); // side k of W runs from corner k to corner k+1 and stands for cut D[k]
      const near = (k, side, s) => mix(W[k], W[(k + side + 5) % 5], .42 * s); // point near corner k on the side towards corner k+side
      const fits = d => seq.length < 2 && !seq.includes(d) && (!seq.length || [1, 4].includes((d - seq[0] + 5) % 5));
      function draw() {
        const s = Number(slider.value) / 100, ps = range(5).flatMap(k => [near(k, -1, s), near(k, 1, s)]), [a, b] = seq, corner = b === undefined ? -1 : (b === (a + 1) % 5 ? b : a);
        small.innerHTML = poly(V, shade(blue, .1), `stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"`) + D.map(([i, j], d) => { const o = seq.indexOf(d), can = fits(d); return line(V[i], V[j], o === 0 ? blue : o === 1 ? gold : muted, o === 0 ? 7 : o === 1 ? 4 : 1.6, o < 0 ? `stroke-dasharray="4 6" stroke-opacity="${can ? .9 : .25}"` : '') + (can ? `<path class="hit" data-d="${d}" tabindex="0" role="button" aria-label="Cut from corner ${i + 1} to corner ${j + 1}" d="M${at(V[i])}L${at(V[j])}" stroke="transparent" stroke-width="20"/>` : ''); }).join('') + V.map(p => dot(p, 6, ink)).join('');
        let out = poly(ps, shade(blue, .16), `stroke="${blue}" stroke-width="2.5" stroke-linejoin="round"`); if (s > .02) range(5).forEach(k => { out += line(near(k, -1, s), near(k, 1, s), 'var(--dot2)', 5); });
        if (a !== undefined) out += line(near(a, 1, s), near((a + 1) % 5, -1, s), blue, 9, 'stroke-linecap="round"');
        if (corner >= 0) { const p = near(corner, corner === a ? 1 : -1, s); out += dot(p, 11, gold, `stroke="${paper}" stroke-width="3"`); }
        big.innerHTML = out; put('chisel-corners', s > .02 ? 10 : 5); put('chisel-sides', s > .02 ? 10 : 5); put('chisel-out', slider.value + '%'); $('chisel-undo').disabled = !seq.length;
        $('chisel-say').innerHTML = a === undefined ? 'Pick a first cut. It will be a side of the shape on the right.' : b === undefined ? '<b>One cut, one side.</b> Now cut the four-sided piece that is left.' : s > .02 ? '<b>First cut, then second: one corner.</b> Make the same two cuts in the other order and you land on its neighbor.' : 'With no chiseling, both orders give the same corner. Slide to separate them.';
      }
      taps(small, '[data-d]', t => { seq.push(Number(t.dataset.d)); draw(); }); slider.oninput = draw; $('chisel-undo').onclick = () => { seq = []; draw(); }; $('chisel-swap').onclick = () => { if (seq.length === 2) seq.reverse(); else { const k = tour++ % 5; seq = [k, (k + 1) % 5]; } draw(); }; draw();
    },
    // 7. The sunrise sum and its terms.
    sunrise() {
      const cv = $('sunrise-map'), g = cv.getContext('2d'), svg = $('sunrise-plot'), T = $('sunrise-t'), K = $('sunrise-k'), J = C.sunrise(41), n = cv.width, base = [], q2 = Math.SQRT2, q6 = Math.sqrt(6);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i / n - .5) * 8.4, y = (.5 - j / n) * 8.4, w3 = -2 * y / q6, w1 = x / q2 + y / q6, w2 = w1 - q2 * x, v = w2, u = -w3; base.push([C.H(u, v) - 1, C.C3(u, v)]); }
      const stops = [[13, 34, 60], [29, 105, 176], [118, 186, 226], [250, 236, 205], [240, 178, 74]], tint = z => { const p = Math.max(0, Math.min(.9999, z)) * 4, k = Math.floor(p); return mix(stops[k], stops[k + 1], p - k); }; let known = {}, wait = 0;
      function draw() {
        const t = Number(T.value), k = Number(K.value), im = g.createImageData(n, n); base.forEach(([A, B], i) => { const c = tint(1 + Math.log(8 / (A + t * B)) / 5.2); im.data.set([c[0], c[1], c[2], 255], 4 * i); }); g.putImageData(im, 0, 0);
        const total = known[t] ??= C.deformed(t), part = []; let s = 0; for (let i = 0; i <= 40; i++) { s += J[i] * t ** (2 * i); part.push(s); } const lo = 2.4, hi = 2.85, X = i => 44 + i * 6.4, Y = v => 196 - (v - lo) / (hi - lo) * 168;
        svg.innerHTML = [2.4, 2.6, 2.8].map(v => line([40, Y(v)], [304, Y(v)], rule, 1) + text(33, Y(v) + 5, v.toFixed(1), 'end', 'font-size="12"')).join('') + line([40, Y(total)], [304, Y(total)], gold, 2.5) + part.map((v, i) => dot([X(i), Y(v)], i === k - 1 ? 6.5 : 2.6, i < k ? blue : rule)).join('') + text(172, 218, 'terms added', 'middle', 'font-size="12"') + text(304, Y(total) - 9, 'the whole sum', 'end', `font-size="12" style="fill:${gold}"`);
        const gap = total - part[k - 1]; put('sunrise-tv', t.toFixed(2)); put('sunrise-kv', k); put('sunrise-part', part[k - 1].toFixed(5)); put('sunrise-total', total.toFixed(5)); put('sunrise-gap', gap < 5e-6 ? '< 0.00001' : gap.toFixed(5));
        $('sunrise-say').innerHTML = t === 0 ? 'No twist. The picture has six matching arms and only the first term counts.' : k === 1 ? 'One term is the untwisted value. Add more terms to follow the twist.' : 'The dots close in on the line. Each dot uses the same three ingredients. The line, as a function, cannot be built from them.';
      }
      const later = () => { if (!wait) wait = requestAnimationFrame(() => { wait = 0; draw(); }); }; T.oninput = K.oninput = later; draw();
    }
  };
  for (const [k, go] of Object.entries(figures)) if ($('fig-' + k)) go();
})();
