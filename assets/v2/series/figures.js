// Drawings for the series pages. The mathematics is in core.js. Each figure starts only on the page that has its element.
(() => {
  'use strict';
  const C = Core, { range, sum } = C, $ = id => document.getElementById(id), put = (id, v) => { $(id).textContent = v; }, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const F = n => n.toFixed(1), at = p => F(p[0]) + ',' + F(p[1]), mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t), deg = x => (x * 180 / Math.PI).toFixed(1) + '°';
  const poly = (ps, fill, extra = '') => `<polygon points="${ps.map(at).join(' ')}" fill="${fill}" ${extra}/>`, line = (a, b, c, w = 2, extra = '') => `<path d="M${at(a)}L${at(b)}" stroke="${c}" stroke-width="${w}" fill="none" ${extra}/>`;
  const dot = (p, r, c, extra = '') => `<circle cx="${F(p[0])}" cy="${F(p[1])}" r="${r}" fill="${c}" ${extra}/>`, text = (x, y, s, anchor = 'middle', extra = '') => `<text x="${F(x)}" y="${F(y)}" text-anchor="${anchor}" font-size="15" ${extra}>${s}</text>`;
  const press = (b, on) => b.setAttribute('aria-pressed', String(on)), blue = 'var(--accent)', gold = 'var(--inverse)', rule = 'var(--rule)', ink = 'var(--ink)', muted = 'var(--muted)', paper = 'var(--surface)';
  const shade = (c, t) => `color-mix(in srgb, ${c} ${Math.round(100 * t)}%, ${paper})`;
  // Elements that act like buttons inside a drawing answer to Enter and Space. Taps and drags go through direct.js.
  const keys = (svg, sel, act) => { svg.addEventListener('keydown', e => { const t = e.target.closest(sel); if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); act(t); } }); };
  const span = (p, a, b) => { const v = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * v[0] + (p[1] - a[1]) * v[1]) / (v[0] ** 2 + v[1] ** 2))); return Math.hypot(p[0] - a[0] - t * v[0], p[1] - a[1] - t * v[1]); }; // from a point to a segment
  const figures = {
    // 1. A triangle's angles found by rolling to the bottom of a bowl.
    bowl() {
      const tri = $('bowl-triangle'), map = $('bowl-map'), T = [[150, 14], [16, 246], [284, 246]]; let V = [[112, 62], [30, 214], [270, 214]], ball, sides, frame = 0, held = false;
      const spot = a => [0, 1].map(k => sum(a.map((x, i) => x / Math.PI * T[i][k]))), dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
      // The triangle with the ball's angles, standing on the side between the left and right corners.
      const ghost = a => { const [, q, r] = V, u = [r[0] - q[0], r[1] - q[1]], k = Math.sin(a[2]) / Math.sin(a[0]), c = k * Math.cos(a[1]), s = k * Math.sin(a[1]); return [q[0] + c * u[0] + s * u[1], q[1] + c * u[1] - s * u[0]]; };
      function contours() { // angles = [apex, left, right]
        const n = 44, node = (i, j) => { const a = [i / n, j / n, 1 - (i + j) / n].map(x => x * Math.PI); return [spot(a), C.bowl(a, sides)]; }, G = range(n + 1).map(i => range(n + 1 - i).map(j => node(i, j))); let low = Infinity, high = -Infinity;
        for (const r of G) for (const [, v] of r) { low = Math.min(low, v); high = Math.max(high, v); }
        let out = poly(T, shade(blue, .10)); const cell = (tri, lv) => { const p = []; for (let k = 0; k < 3; k++) { const [x, u] = tri[k], [y, v] = tri[(k + 1) % 3]; if ((u < lv) !== (v < lv)) p.push(mix(x, y, (lv - u) / (v - u))); } return p.length === 2 ? 'M' + at(p[0]) + 'L' + at(p[1]) : ''; };
        for (let l = 1; l <= 11; l++) { const lv = low + (high - low) * (l / 12) ** 2; let d = ''; for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) { d += cell([G[i][j], G[i + 1][j], G[i][j + 1]], lv); if (j < n - i - 1) d += cell([G[i + 1][j], G[i][j + 1], G[i + 1][j + 1]], lv); } out += `<path d="${d}" fill="none" stroke="${shade(blue, 1 - l * .065)}" stroke-width="1.6"/>`; } return out;
      }
      let field = '';
      function draw() {
        const g = ghost(ball), off = Math.max(...C.slope(ball, sides).map(Math.abs)), done = off < 2e-3;
        tri.innerHTML = poly(V, shade(gold, .16), `stroke="${gold}" stroke-width="2.5" stroke-linejoin="round"`) + poly([g, V[1], V[2]], 'none', `stroke="${blue}" stroke-width="2.5" stroke-dasharray="6 5" stroke-linejoin="round"`) +
          Direct.grip(V[0], 19) + V.map((p, k) => `<g class="drag" id="bowl-${['apex', 'west', 'east'][k]}" data-corner="${k}" tabindex="0" role="button" aria-label="${['Top', 'Left', 'Right'][k]} corner. Use the arrow keys to move it.">${dot(p, 22, 'transparent')}${dot(p, 9, gold, `stroke="${paper}" stroke-width="2.5"`)}</g>`).join('');
        const s = spot(ball); map.innerHTML = field + Direct.grip(s, 19) + dot(s, 10, blue, `stroke="${paper}" stroke-width="2.5"`) + text(T[0][0] + 14, 20, 'top angle 180°', 'start', 'font-size="13"') + text(16, 264, 'left 180°', 'start', 'font-size="13"') + text(284, 264, 'right 180°', 'end', 'font-size="13"');
        ['top', 'left', 'right'].forEach((k, i) => put('bowl-' + k, deg(ball[i])));
        $('bowl-say').innerHTML = done ? '<b>At the bottom.</b> The dashed triangle built from the ball’s angles has landed on yours.' : frame ? 'Rolling downhill. The dashed triangle uses the angles at the ball.' : held ? 'Let go, and the ball will roll downhill. The dashed triangle uses the angles at the ball.' : '<b>Drag a corner, or drag the ball and let go.</b> The ball starts with three equal angles. Its triangle, dashed, does not match yours yet.';
      }
      function reset() { cancelAnimationFrame(frame); frame = 0; const l = [dist(V[1], V[2]), dist(V[0], V[2]), dist(V[0], V[1])]; sides = l.map(x => x / l[0]); field = contours(); ball = [1, 1, 1].map(x => Math.PI / 3); draw(); $('bowl-roll').disabled = false; }
      function go() { if (frame) return; $('bowl-roll').disabled = true; let n = 0; const tick = () => { for (let i = 0; i < (calm ? 4000 : 3); i++) ball = C.roll(ball, sides, .06); n++; if (Math.max(...C.slope(ball, sides).map(Math.abs)) < 1e-3 || n > 600) { frame = 0; draw(); return; } frame = requestAnimationFrame(tick); draw(); }; frame = requestAnimationFrame(tick); }
      // Top stays on top, left on the left, and no corner comes too close to the line through the other two.
      const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
      function move(k, p) {
        const Q = V.slice(); Q[k] = [clamp(p[0], k === 2 ? V[1][0] + 40 : 14, k === 1 ? V[2][0] - 40 : 286), k ? clamp(p[1], V[0][1] + 24, 234) : clamp(p[1], 16, Math.min(V[1][1], V[2][1]) - 24)];
        const [t, l, r] = Q, twice = (r[0] - l[0]) * (l[1] - t[1]) + (r[1] - l[1]) * (t[0] - l[0]); if (twice < 26 * Math.max(dist(t, l), dist(l, r), dist(t, r))) return; V = Q; reset();
      }
      const corner = (p, reach) => Direct.nearest(V.map((at, k) => ({ at, k })), p, reach);
      Direct.on(tri, { grab: p => corner(p, 34), drag: p => { const { k } = corner(p); return q => move(k, q); } });
      tri.addEventListener('keydown', e => { const d = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] }[e.key], t = e.target.closest('[data-corner]'); if (d && t) { const k = Number(t.dataset.corner); e.preventDefault(); move(k, [V[k][0] + d[0], V[k][1] + d[1]]); tri.querySelector(`[data-corner="${k}"]`).focus(); } });
      // The map's corners are the three flat triangles, so a place on it is a choice of three shares of 180 degrees.
      const angles = p => { const [a, b, c] = T, D = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]), u = ((b[1] - c[1]) * (p[0] - c[0]) + (c[0] - b[0]) * (p[1] - c[1])) / D, v = ((c[1] - a[1]) * (p[0] - c[0]) + (a[0] - c[0]) * (p[1] - c[1])) / D, w = [u, v, 1 - u - v].map(x => Math.max(.03, x)); return w.map(x => x * Math.PI / sum(w)); };
      Direct.on(map, { grab: p => dist(p, spot(ball)) < 34, drag: () => { cancelAnimationFrame(frame); frame = 0; held = true; return q => { ball = angles(q); draw(); }; }, end: () => { held = false; if (calm) draw(); else go(); } });
      $('bowl-roll').onclick = go; $('bowl-new').onclick = () => { V = [[112, 62], [30, 214], [270, 214]]; move(0, [40 + 220 * Math.random(), 30 + 120 * Math.random()]); }; reset();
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
          line([X(s), 22], [X(s), 304], muted, 1.2, 'stroke-dasharray="3 4"') + Direct.grip([X(s), Y(now[0])]) + dot([X(s), Y(now[0])], 7, blue, `stroke="${paper}" stroke-width="2"`) + dot([X(s), Z(Math.abs(gap) < 1e-9 ? 0 : gap)], 6, ink, `stroke="${paper}" stroke-width="2"`) + text(44, 324, '× 1/55', 'start', 'font-size="13"') + text(264, 324, '× 1', 'middle', 'font-size="13"') + text(484, 324, '× 55', 'end', 'font-size="13"');
        const k = Math.exp(s); put('twins-value', '× ' + (k < 1 ? k.toFixed(3) : k.toFixed(2))); put('twins-a', now[0].toFixed(3)); put('twins-b', now[1].toFixed(3)); put('twins-gap', Math.abs(gap) < 1e-9 ? '0' : gap.toFixed(3) + '%'); $('twins-gap').className = Math.abs(gap) < 1e-9 ? '' : 'hot';
        const flat = gaps.every(g => Math.abs(g) < 1e-9);
        $('twins-say').innerHTML = !on.size ? 'Nothing is rescaled, so both planes give the same number. Pick some columns.' : on.size === 8 ? 'Rescaling every column by the same factor changes nothing at all.' : same ? `<b>Identical.</b> With ${on.size === 1 ? 'one column' : 'two columns'} rescaled, no factor separates the planes. Add a third column.` : on.size > 5 ? `<b>Identical again.</b> Rescaling these ${on.size === 6 ? 'six' : 'seven'} columns is the same as rescaling the other ${on.size === 6 ? 'two' : 'one'} the opposite way.` : flat ? 'These columns happen to show no difference. Try others.' : `<b>Now they differ.</b> With ${['three', 'four', 'five', 'six', 'seven'][on.size - 3]} columns rescaled, the readings come apart${Math.abs(gap) < 1e-9 ? ' once the factor moves away from 1' : ''}.`;
      }
      slider.oninput = draw; Direct.slide(svg, slider, { spot: s => [44 + (s + 4) / 8 * 440, null] }); $('twins-clear').onclick = () => { on = new Set(); draw(); }; $('twins-three').onclick = () => { on = new Set([0, 1, 2]); slider.value = 3; draw(); }; draw();
    },
    // 3. All answers to a three-player league.
    league() {
      const names = ['Ada', 'Ben', 'Cy'], who = [[0, 1], [1, 2], [2, 0]], plans = { even: [[10, 10, 10], [7, 6, 4]], odd: [[20, 3, 3], [0, 2, 2]] }; let games, won; const svg = $('league-plot'), inputs = [0, 1, 2].map(i => $('league-' + i)), X = p => 96 + (Math.max(-1.2, Math.min(2.45, p)) + 1) * 84;
      // The real answers for some record of wins, sensible one first. None when no finite strengths fit.
      const solve = v => { const w = [v[0] + games[2] - v[2], v[1] + games[0] - v[0]]; return C.possible(games, w) ? C.league(games, w).answers.sort((a, b) => b.positive - a.positive) : null; };
      function set(k) { [games, won] = plans[k].map(v => v.slice()); press($('league-even'), k === 'even'); press($('league-odd'), k === 'odd'); inputs.forEach((x, i) => { x.max = games[i]; x.value = won[i]; }); draw(); }
      function draw() {
        won = inputs.map(x => Number(x.value)); who.forEach(([i, j], k) => { put('league-v' + k, won[k] + ' of ' + games[k]); put('league-n' + k, names[i] + ' beats ' + names[j]); });
        const real = solve(won) || [], ok = real.length > 0; let out = `<rect x="${X(0)}" y="26" width="${X(1) - X(0)}" height="270" fill="${shade(blue, .12)}"/>` + [-1, 0, .5, 1, 2].map(p => line([X(p), 26], [X(p), 296], rule, p === .5 ? 1 : 1.5, p === .5 ? 'stroke-dasharray="3 4"' : '') + text(X(p), 314, Math.round(p * 100) + '%', 'middle', 'font-size="13"')).join('') + text(X(.5), 16, 'possible chances', 'middle', 'font-size="13"');
        real.forEach((a, k) => { const y = 62 + k * 86, c = a.positive ? blue : gold; out += text(4, y - 14, 'Answer ' + (k + 1), 'start', 'font-weight="600" font-size="13"'); a.chance.forEach((p, i) => { const yy = y + i * 22, far = p < -1.2 || p > 2.45; out += line([X(.5), yy], [X(p), yy], c, 9, 'stroke-opacity=".75"') + text(X(p) + (p < .5 ? -7 : 7), yy + 5, (far ? (p < .5 ? '← ' : '→ ') : '') + names[who[i][0]][0] + names[who[i][1]][0] + ' ' + Math.round(100 * p) + '%', p < .5 ? 'end' : 'start', 'font-size="12"'); }); });
        if (ok) out += Direct.grip([X(real[0].chance[0]), 62], 13); if (ok) for (let k = real.length; k < 3; k++) out += text(4, 48 + k * 86, 'Answer ' + (k + 1), 'start', 'font-weight="600" font-size="13"') + text(4, 74 + k * 86, 'complex, so it has no', 'start', 'font-size="12" style="fill:var(--muted)"') + text(4, 90 + k * 86, 'place on this scale', 'start', 'font-size="12" style="fill:var(--muted)"');
        svg.innerHTML = out; put('league-count', ok ? 3 : '–'); put('league-real', ok ? real.length : '–'); put('league-good', ok ? 1 : '–');
        $('league-say').innerHTML = !ok ? 'Someone won everything, or a group swept everyone outside it. No finite strengths fit that. Touch the picture to go back.' : real.length === 3 ? '<b>Three real answers.</b> All three balance the books exactly. Only the first gives every chance between 0% and 100%.' : '<b>One real answer.</b> The other two involve complex numbers, so they cannot be drawn on this scale.';
      }
      // Bar i of answer k sits at height 62 + 86k + 22i. A bar of the first answer follows the hand, to the number of wins that
      // puts its end closest. The other answers jump about, so there a drag across half the picture runs through all the wins.
      const row = p => Direct.nearest([0, 1, 2].flatMap(k => [0, 1, 2].map(i => ({ at: [p[0], 62 + 86 * k + 22 * i], k, i }))), p), back = () => set(games[0] === 20 ? 'odd' : 'even');
      const follow = (i, start, q) => { let best = null, near = Infinity; for (let w = 0; w <= games[i]; w++) { const v = start.slice(); v[i] = w; const a = solve(v), d = a ? Math.abs(X(a[0].chance[i]) - q[0]) : Infinity; if (d < near) { near = d; best = w; } } if (best !== null) Direct.set(inputs[i], best); };
      Direct.on(svg, {
        drag: p => { if (!solve(won)) return () => { if (!solve(won)) back(); }; const { k, i } = row(p), start = won.slice(); return q => k ? Direct.set(inputs[i], start[i] + Math.round((q[0] - p[0]) / 240 * games[i])) : follow(i, start, q); },
        tap: p => { if (!solve(won)) return back(); const { k, i } = row(p); if (k) Direct.set(inputs[i], won[i] + (p[0] < X(.5) ? -1 : 1)); else follow(i, won.slice(), p); }
      });
      inputs.forEach(x => { x.oninput = draw; }); $('league-even').onclick = () => set('even'); $('league-odd').onclick = () => set('odd'); set('odd');
    },
    // 4. Uncrossing chords.
    chords() {
      let held = null; const n = 8, big = $('chords-main'), O = [160, 158], spot = [-90, -26, 1, 48, 109, 137, 201, 246], pt = (i, R = 122) => { const a = (held && held.i === i && R === 122 ? held.a : spot[i]) * Math.PI / 180; return [O[0] + R * Math.cos(a), O[1] + R * Math.sin(a)]; }, start = [[0, 4], [1, 5], [2, 6], [3, 7]], census = [14, 28, 28, 20, 10, 4, 1]; let m = start, pick = null, past = [];
      const meet = ([a, b], [c, d]) => { const [p, q, r, s] = [a, b, c, d].map(i => pt(i)), D = (q[0] - p[0]) * (s[1] - r[1]) - (q[1] - p[1]) * (s[0] - r[0]), t = ((r[0] - p[0]) * (s[1] - r[1]) - (r[1] - p[1]) * (s[0] - r[0])) / D; return mix(p, q, t); };
      const picture = (v, hot = []) => dot(O, 122, shade(blue, .08), `stroke="${rule}" stroke-width="2"`) + v.map((c, i) => line(pt(c[0]), pt(c[1]), hot.includes(i) ? gold : blue, hot.includes(i) ? 5 : 3.5, 'stroke-linecap="round"')).join('') + range(n).map(i => dot(pt(i), 6, ink)).join('');
      function draw() {
        const x = C.crossings(m); big.innerHTML = picture(m, pick || []) + range(n).map(i => { const p = pt(i, 143), q = pt(i); return text(p[0], p[1] + 5, i + 1) + (held && held.i === i ? dot(q, 9, gold) : ''); }).join('') + x.map(([i, j]) => { const p = meet(m[i], m[j]), on = pick && pick[0] === i && pick[1] === j; return `<g class="hit" data-x="${i},${j}" tabindex="0" role="button" aria-label="Crossing of ${m[i].map(k => k + 1).join('–')} and ${m[j].map(k => k + 1).join('–')}">${dot(p, 13, 'transparent')}${dot(p, 7.5, on ? gold : paper, `stroke="${gold}" stroke-width="2.6"`)}</g>`; }).join('');
        put('chords-dim', x.length); put('chords-count', census[x.length]); const ways = pick ? C.uncross(m, ...pick) : [];
        [0, 1].forEach(k => { const b = $('chords-way' + k); b.disabled = !pick; b.innerHTML = `<svg viewBox="30 28 260 260" aria-hidden="true">${pick ? picture(ways[k]) : dot(O, 122, 'none', `stroke="${rule}" stroke-width="2" stroke-dasharray="6 6"`)}</svg><span>${pick ? C.crossings(ways[k]).length + ' left' : 'Pick a crossing'}</span>`; b.onclick = () => { past.push(m); const was = C.crossings(m).length; m = ways[k]; pick = null; draw(); const now = C.crossings(m).length; $('chords-say').innerHTML = !now ? '<b>Untangled.</b> No crossings, so this piece is a single point, a corner of the space. There are 14 corners.' : was - now === 1 ? '<b>One dimension down.</b> You moved to a wall of the piece you were on.' : `<b>${was - now} dimensions down at once.</b> This reconnection removed other crossings too, so you jumped past the walls to a smaller piece.`; }; });
        $('chords-bars').innerHTML = census.map((c, i) => { const w = 44, X0 = 14 + i * w, h = c * 2.1; return `<g data-bar="${i}" tabindex="0" role="button" aria-label="${c} pairings with ${i} ${i === 1 ? 'crossing' : 'crossings'}. Show one."><rect x="${X0 - 6}" y="0" width="44" height="102" fill="transparent"/><rect x="${X0}" y="${78 - h}" width="32" height="${h}" fill="${i === x.length ? gold : shade(blue, .5)}"/>` + text(X0 + 16, 72 - h, c, 'middle', 'font-size="12"') + text(X0 + 16, 95, i, 'middle', 'font-size="12"') + '</g>'; }).join(''); $('chords-undo').disabled = !past.length;
      }
      const choose = key => { pick = key.split(',').map(Number); draw(); $('chords-say').innerHTML = 'Now choose how to reconnect the four ends.'; }, bars = $('chords-bars'), every = range(7).map(() => []), turn = range(7).fill(0);
      for (const v of C.pairings(range(n))) every[C.crossings(v).length].push(v);
      const show = i => { past.push(m); m = every[i][turn[i]++ % every[i].length]; pick = null; draw(); $('chords-say').innerHTML = `<b>${i === 6 ? 'The only pairing with six crossings.' : `One of the ${census[i]} pairings with ${['no crossings', 'one crossing', 'two crossings', 'three crossings', 'four crossings', 'five crossings'][i]}.`}</b> ${i ? 'Pick a crossing to undo.' : 'It is a corner of the space.'}`; };
      keys(big, '[data-x]', t => { const key = t.dataset.x; choose(key); big.querySelector(`[data-x="${key}"]`).focus({ preventScroll: true }); }); keys(bars, '[data-bar]', t => { const i = t.dataset.bar; show(Number(i)); bars.querySelector(`[data-bar="${i}"]`).focus({ preventScroll: true }); });
      const end = p => Direct.nearest(range(n).map(i => ({ i, at: pt(i) })), p, 24), off = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180), pass = (v, i, j) => v.map(c => c.map(x => x === i ? j : x === j ? i : x).sort((a, b) => a - b)).sort((a, b) => a[0] - b[0]);
      const same = (v, w) => String(pass(v, -1, -1)) === String(pass(w, -1, -1)), each = 'Each neighbor you pass changes one crossing, unless it is the other end of the same chord.';
      const slide = p => {
        held.a = Math.atan2(p[1] - O[1], p[0] - O[0]) * 180 / Math.PI; let moved = false;
        for (let k = 0; k < n; k++) { const i = held.i, j = [(i + 1) % n, (i + n - 1) % n].find(x => off(held.a, spot[x]) < off(held.a, spot[i])); if (j === undefined) break; if (!held.from) { held.from = m; held.steps = 0; past.push(m); } const to = pass(m, i, j); held.steps += !same(m, to); m = to; held.i = j; moved = true; }
        pick = null; draw(); if (!moved) return;
        const now = C.crossings(m).length, d = C.crossings(held.from).length - now, size = Math.abs(d), many = ['', 'One dimension', 'Two dimensions', 'Three dimensions', 'Four dimensions', 'Five dimensions', 'Six dimensions'][size];
        $('chords-say').innerHTML = same(m, held.from) ? (held.steps ? '<b>Back where you began.</b> ' + each : 'These are the two ends of one chord, so nothing changes.') : !now ? '<b>Untangled.</b> No crossings, so this piece is a single point, a corner of the space. There are 14 corners.' : now === 6 ? '<b>All tangled again.</b> Every pair of chords crosses. This is the six-dimensional interior.' : held.steps === 1 ? (d > 0 ? '<b>One dimension down.</b> Two chords no longer cross. You moved to a wall of the piece you were on.' : '<b>One dimension up.</b> Two more chords cross. The piece you were on is a wall of this one.') : `<b>${d ? many + (d > 0 ? ' down.' : ' up.') : 'Another piece of the same dimension.'}</b> ${each}`;
      };
      Direct.on(big, { grab: p => !!end(p), end: () => { if (held) { if (held.from && same(m, held.from)) past.pop(); held = null; draw(); } }, tap: p => { const c = Direct.nearest(C.crossings(m).map(([i, j]) => ({ at: meet(m[i], m[j]), key: i + ',' + j })), p); if (c) choose(c.key); else $('chords-say').innerHTML = '<b>Nothing left to undo.</b> Tap a bar below for another pairing, or start again.'; },
        // Pulling at a crossing picks it too.
        drag: p => { const e = end(p); if (e) { const d = [e.at[0] - p[0], e.at[1] - p[1]]; return q => { held = held || { i: e.i }; slide([q[0] + d[0], q[1] + d[1]]); }; } const c = Direct.nearest(C.crossings(m).map(([i, j]) => ({ at: meet(m[i], m[j]), key: i + ',' + j })), p, 60); if (!c) return null; let done = false; return q => { if (!done && Math.hypot(q[0] - p[0], q[1] - p[1]) > 12) { done = true; choose(c.key); } }; } });
      const bar = p => Math.max(0, Math.min(6, Math.floor((p[0] - 8) / 44)));
      Direct.on(bars, { tap: p => show(bar(p)), drag: () => { let was = -1; return q => { const i = bar(q); if (i !== was) { was = i; show(i); } }; } });
      $('chords-undo').onclick = () => { m = past.pop(); pick = null; draw(); $('chords-say').textContent = 'Back one step.'; }; $('chords-reset').onclick = () => { m = start; past = []; pick = null; draw(); $('chords-say').textContent = 'Every pair of chords crosses. Pick a crossing to undo, or slide an end past its neighbor.'; }; draw();
    },
    // 5. A solid cut along planes through its own corners, and the pockets that the cuts leave.
    cuts() {
      const svg = $('cuts-main'), W = 520, H0 = 400, pal = [blue, 'var(--dot2)', 'var(--dot3)', 'var(--dot5)', 'var(--dot4)'], pull = $('cuts-pull'), all = range(7), turn = { can: 0, cannot: 0, inside: 0 };
      // Seven points each, in thousandths, chosen to be well apart. Pressing a shape's button again brings the next one.
      const shapes = { can: [[353,181,-918,229,973,-10,421,-900,113,566,253,784,-920,-379,-103,-35,-844,-535,-658,674,335],[881,-463,-94,-659,593,464,160,-935,317,-937,25,348,476,877,59,-811,-163,-562,91,-261,-961],[-462,-574,-676,-946,-240,-218,588,231,775,284,-221,-933,1000,-1,26,-231,732,641,-281,-920,273],[-779,-524,344,415,168,894,183,-219,-958,117,-991,72,-806,592,-22,224,937,-267,-67,746,-663],[-992,89,-84,434,-901,4,-432,881,-195,-718,-602,349,963,-137,231,584,408,-702,41,407,912]], cannot: [[333,621,710,-553,382,-740,-473,-610,-636,448,113,-887,855,-489,175,-325,-644,692,-888,402,222],[526,849,-45,-538,122,834,-772,-607,-191,134,-769,-625,890,-136,-436,477,-776,412,-604,509,-613],[755,-86,651,-63,-125,-990,-109,-446,888,-868,-420,265,648,742,-171,-472,862,185,420,-906,56],[377,-587,-717,-364,12,-931,-942,-320,-100,-246,-674,696,-332,732,595,936,252,244,399,902,-164],[378,-403,-834,991,17,131,-716,-88,-693,447,727,522,-974,-77,212,175,757,-630,208,-794,572]], inside: [[-676,726,127,593,-748,-300,488,282,826,81,-416,-906,858,457,-234,-722,-682,113,-172,21,181],[-537,-8,-844,567,738,-366,-37,-873,486,941,-168,293,148,-597,-788,-623,-66,780,-246,22,41],[-875,483,33,77,793,604,-486,77,871,881,-461,-108,-629,-559,-540,456,483,-748,-125,-211,48],[-203,-555,807,-934,-34,356,-478,811,-337,634,-304,-711,615,648,449,-481,-454,-750,98,-116,198],[42,-523,-852,-806,496,-322,218,925,-312,815,-492,-307,-820,-69,568,805,424,415,236,-59,61]] };
      let P, cuts, picks = [], mode, only = false, flow = false, S, threads = [], told = null, dots = [], middle = [], leaves = [], whole, spin = !calm, seen = true, R = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], seed = 11;
      const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; }, times = (A, B) => A.map(r => range(3).map(j => sum(r.map((x, k) => x * B[k][j])))), rot = (a, b) => { const [c, s, C1, S1] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)]; return times([[1, 0, 0], [0, C1, -S1], [0, S1, C1]], [[c, 0, s], [0, 1, 0], [-s, 0, c]]); };
      const open = () => S.cells.map((c, k) => k).filter(k => C.cuts3(S.cells[k].ids, P).length), tets = () => S.cells.every(c => c.ids.length === 4), lost = () => sum(S.cells.map(c => c.loss)) / whole;
      function make(k) { turn[k] = mode === k ? (turn[k] + 1) % shapes[k].length : turn[k]; mode = k; for (const q in shapes) press($('cuts-' + q), q === k); const v = shapes[k][turn[k]]; P = range(7).map(i => v.slice(3 * i, 3 * i + 3).map(x => x / 1000)); const m = C.mid3(P); P = P.map(p => C.minus(p, m)); whole = C.volume3(all, P); restart(); }
      function restart() { cuts = []; picks = []; pull.value = 0; update(); say(mode === 'can' ? '<b>This one can be filled.</b> Tap three corners to cut along their plane. Which cuts lose nothing?' : 'Tap three points to cut along the plane through them.'); }
      const say = t => { $('cuts-say').innerHTML = t; };
      function update() { told = null; S = C.scene(cuts, P); threads = flow && tets() ? trace() : []; const left = open().length, L = lost(); put('cuts-fill', (100 * (1 - L)).toFixed(1) + '%'); put('cuts-pocket', (100 * L).toFixed(1) + '%'); $('cuts-pocket').className = L > 1e-9 ? 'hot' : ''; put('cuts-done', S.cells.length); $('cuts-undo').disabled = !cuts.length; $('cuts-one').disabled = $('cuts-finish').disabled = !left; $('cuts-flow').disabled = !tets(); draw(); }
      function report() { const L = lost(), k = open().length; say(k ? (L > 1e-9 ? 'A pocket has opened. No later cut can win it back.' : 'Nothing lost so far. Keep cutting until every piece is a tetrahedron.') + (mode === 'can' && L < 1e-9 ? ' Hint: look for a corner with only three edges.' : '') : L < 1e-9 ? '<b>Filled.</b> These four pieces are the only filling that cuts can make.' : tets() ? `<b>Finished, with ${(100 * L).toFixed(1)}% in pockets.</b> ${mode === 'can' ? 'This shape can be filled, so try other cuts.' : mode === 'inside' ? 'With a point inside, cutting down to tetrahedra always leaves some.' : 'Whatever the cuts, this shape always keeps some.'}` : '<b>Stuck.</b> One piece has no cut left, although it is not a tetrahedron.'); }
      function apply(k, t) { cuts.push([k, t]); picks = []; }
      function finish() { const start = cuts.slice(); for (let n = 0; n < 60; n++) { cuts = start.slice(); S = C.scene(cuts, P); for (let o; (o = open()).length;) { const c = C.cuts3(S.cells[o[0]].ids, P); apply(o[0], c[Math.floor(rnd() * c.length)]); S = C.scene(cuts, P); } if (tets()) break; } }
      // Threads start on the largest outer face and follow the flow from tile to tile.
      function trace() {
        const own = {}; S.cells.forEach((c, k) => c.faces.forEach(({ f }) => { const id = f.slice().sort().join(); (own[id] = own[id] || []).push(k); })); const size = f => { const [p, q, r] = f.map(i => P[i]); return Math.hypot(...C.cross3(C.minus(q, p), C.minus(r, p))); };
        const start = C.hull3(all, P).map(x => x.f).filter(f => own[f.slice().sort().join()]).sort((x, y) => size(y) - size(x))[0]; if (!start) return []; const outs = [], lines = [], n = 11;
        for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) { let w = [(i + .31) / (n + .1), (j + .36) / (n + .1)]; w.push(1 - w[0] - w[1]); if (w[2] < .01) continue; let face = start, k = own[face.slice().sort().join()][0], parts = []; for (;;) { const top = S.cells[k].ids.find(v => !face.includes(v)), ids = [top, ...face], where = b => ids.reduce((s, v, q) => C.plus(s, P[v], b[q]), [0, 0, 0]), from = [0, ...w], { to, out } = C.thread(from); parts.push([k, where(from), where(to)]); const keep = [0, 1, 2, 3].filter(q => q !== out); face = keep.map(q => ids[q]); w = keep.map(q => to[q]); const id = face.slice().sort().join(), next = own[id].find(q => q !== k); if (next === undefined) { if (!outs.includes(id)) outs.push(id); lines.push({ parts, end: outs.indexOf(id) }); break; } k = next; } }
        return lines;
      }
      function draw() {
        const e = Number(pull.value) / 100 * .62, eye = R[2].map(x => x * 6); leaves = []; put('cuts-out', pull.value + '%');
        // Far side first. Moving the two sides of a plane apart keeps them separated, so this order is exact.
        (function walk(n, o) { if (!n.kids) { leaves.push([n, o]); return; } const a = C.plus(o, n.h.slice(0, 3), e * .5), b = C.plus(o, n.h.slice(0, 3), -e * .5), near = C.over(n.h, C.minus(eye, o)) > 0; if (near) { walk(n.kids[1], b); walk(n.kids[0], a); } else { walk(n.kids[0], a); walk(n.kids[1], b); } })(S.root, [0, 0, 0]);
        const spots = c => [...c.ids.map(i => P[i]), ...c.gold.flatMap(z => z.at)], far = Math.max(1, ...leaves.flatMap(([c, o]) => spots(c).map(p => Math.hypot(...C.plus(p, o))))), Z = 186 / far, to = p => { const [x, y, z] = R.map(r => C.dot3(r, p)), q = 6 / (6 - z); return [W / 2 + Z * x * q, H0 / 2 - Z * y * q]; };
        let out = ''; const light = [.35, .75, .56];
        for (const [c, o] of leaves) { const id = S.cells.indexOf(c);
          const see = z => ({ inner: z.inner, q: z.at.map(p => to(C.plus(p, o))), front: C.over(z.h, C.minus(eye, o)) < 0, lit: Math.max(0, sum(R.map((r, i) => -C.dot3(r, z.h) * light[i]))) }), tile = c.sides.map(see), gold3 = c.gold.map(see);
          const paint = (z, base, fill, edge, width = 1.5) => poly(z.q, `color-mix(in srgb, ${base} ${Math.round(60 + 40 * z.lit)}%, ${z.front ? paper : ink})`, `data-cell="${id}" ${base === gold ? 'data-gold="1"' : ''} fill-opacity="${fill}" stroke="${base === gold ? gold : ink}" stroke-opacity="${told && told[0] === id && told[1] === (base === gold) ? 1 : edge}" stroke-width="${told && told[0] === id && told[1] === (base === gold) ? 3.5 : width}" stroke-linejoin="round"`);
          const body = z => only && cuts.length ? paint(z, z.inner ? gold : pal[c.tile % 5], z.inner ? .55 : .03, z.inner ? .8 : .22, 1) : paint(z, pal[c.tile % 5], z.front ? (cuts.length ? threads.length ? .14 : .62 : .32) : .18, z.front ? .8 : .3), pocket = z => paint(z, gold, z.front ? (only ? .5 : threads.length ? .2 : .42) : .34, z.front ? .85 : .4);
          out += gold3.filter(z => !z.front).map(pocket).join('') + tile.filter(z => !z.front).map(body).join('');
          for (const t of threads) t.parts.forEach(([k, p, q], i) => { if (k === c.tile) { const hue = pal[t.end % 5], b = to(C.plus(q, o)); out += line(to(C.plus(p, o)), b, hue, 1.7, t.end > 4 ? 'stroke-dasharray="4 3"' : ''); if (i === t.parts.length - 1) out += dot(b, 3, hue); } });
          out += tile.filter(z => z.front).map(body).join(''); if (e > .01) out += c.ids.map(i => dot(to(C.plus(P[i], o)), 3.5, ink)).join(''); out += gold3.filter(z => z.front).map(pocket).join('');
        }
        if (picks.length > 1) out += poly(picks.map(i => to(P[i])), 'none', `stroke="${gold}" stroke-width="3"`);
        dots = e <= .01 ? all.map(i => ({ at: to(P[i]), i })) : []; middle = leaves.map(([c, o]) => ({ at: to(C.plus(C.mid3(c.ids.map(i => P[i])), o)), id: S.cells.indexOf(c) }));
        if (e <= .01) out += all.map(i => [i, C.dot3(R[2], P[i])]).sort((x, y) => x[1] - y[1]).map(([i]) => `<g class="hit" data-p="${i}" tabindex="0" role="button" aria-label="Point ${i + 1}">${dot(to(P[i]), 17, 'transparent')}${dot(to(P[i]), picks.includes(i) ? 10 : 6.5, picks.includes(i) ? gold : ink, `stroke="${paper}" stroke-width="2"`)}</g>`).join('');
        svg.innerHTML = out;
      }
      const stop = () => { spin = false; }, share = v => (100 * v / whole).toFixed(1) + '%';
      const choose = i => { stop(); picks = picks.includes(i) ? picks.filter(x => x !== i) : [...picks, i]; if (picks.length < 3) { draw(); say(['Tap three points to cut along the plane through them.', 'Now tap a second point.', 'And a third.'][picks.length]); } else { const k = open().find(q => C.cut3(S.cells[q].ids, picks, P)); if (k === undefined) { picks = []; draw(); say('That plane does not split any one piece. Try three others.'); } else { apply(k, picks); update(); report(); } } };
      keys(svg, '[data-p]', t => { const i = t.dataset.p; choose(Number(i)); const again = svg.querySelector(`[data-p="${i}"]`); if (again) again.focus({ preventScroll: true }); });
      // A tap on a piece that still has a cut makes one. On a finished piece, or a pocket, it tells the share.
      function touch(k, pocket) {
        const c = S.cells[k];
        if (!pocket && C.cuts3(c.ids, P).length) { once(k); return; }
        told = [k, pocket]; draw(); say(pocket ? `<b>A pocket.</b> No tetrahedron can use it. The pockets beside this piece hold ${share(c.loss)} of the solid.` : `<b>${c.ids.length === 4 ? 'One tetrahedron.' : 'A piece with no cut left.'}</b> It fills ${share(C.volume3(c.ids, P))} of the solid.`);
      }
      Direct.on(svg, { drag: (p, ev) => { stop(); let was = [ev.clientX, ev.clientY]; return (q, e) => { R = times(rot((e.clientX - was[0]) * .011, (e.clientY - was[1]) * .011), R); was = [e.clientX, e.clientY]; draw(); }; },
        tap: (p, ev) => { stop(); if (dots.length) { choose(Direct.nearest(dots, p).i); return; } const z = document.elementFromPoint(ev.clientX, ev.clientY).closest('[data-cell]'); touch(z ? Number(z.dataset.cell) : Direct.nearest(middle, p).id, !!z && 'gold' in z.dataset); } }); svg.onpointerenter = stop;
      svg.addEventListener('focusin', stop); svg.addEventListener('keydown', ev => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key]; if (d) { ev.preventDefault(); stop(); const f = document.activeElement.dataset ? document.activeElement.dataset.p : null; R = times(rot(d[0] * .15, d[1] * .15), R); draw(); if (f) svg.querySelector(`[data-p="${f}"]`).focus({ preventScroll: true }); } });
      pull.oninput = () => { picks = []; told = null; draw(); };
      function once(k) { const c = C.cuts3(S.cells[k].ids, P); apply(k, C.cap(S.cells[k].ids, P) || c[Math.floor(rnd() * c.length)]); update(); report(); }
      $('cuts-one').onclick = () => { const o = open(), k = o.find(q => C.cap(S.cells[q].ids, P)); once(k === undefined ? o[0] : k); };
      $('cuts-finish').onclick = () => { finish(); if (lost() > 1e-9 && Number(pull.value) < 5) pull.value = 40; update(); report(); };
      $('cuts-undo').onclick = () => { cuts.pop(); picks = []; update(); if (cuts.length) report(); else restart(); }; $('cuts-again').onclick = restart;
      $('cuts-only').onclick = () => { only = !only; press($('cuts-only'), only); draw(); };
      $('cuts-flow').onclick = () => { flow = !flow; press($('cuts-flow'), flow); update(); if (threads.length) say('<b>Threads</b> enter through one face and run straight through each tetrahedron. Their color shows the face where they end, on the outside or at a pocket.'); else report(); };
      for (const k in shapes) $('cuts-' + k).onclick = () => make(k);
      make('cannot'); R = rot(.5, .35); for (let n = 0; n < 40; n++) { cuts = []; finish(); S = C.scene(cuts, P); if (tets() && lost() > .2 && lost() < .4) break; } pull.value = 45; update(); report();
      if (spin) { new IntersectionObserver(x => { seen = x[0].isIntersecting; }).observe(svg); let last = 0; requestAnimationFrame(function go(t) { if (!spin) return; if (seen && t - last > 32) { R = times(rot(Math.min(60, t - last) * .00022, 0), R); last = t; draw(); } requestAnimationFrame(go); }); }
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
        out += Direct.grip(mix(near(0, -1, s), near(0, 1, s), .5), 16);
        if (corner >= 0) { const p = near(corner, corner === a ? 1 : -1, s); out += dot(p, 11, gold, `stroke="${paper}" stroke-width="3"`); }
        big.innerHTML = out; put('chisel-corners', s > .02 ? 10 : 5); put('chisel-sides', s > .02 ? 10 : 5); put('chisel-out', slider.value + '%'); $('chisel-undo').disabled = !seq.length;
        $('chisel-say').innerHTML = a === undefined ? '<b>Swipe from corner to corner to cut, or tap a dashed line.</b> The cut is a side of the shape on the right. You can also tap a side or a corner there, or drag an edge.' : b === undefined ? '<b>One cut, one side.</b> Now cut the four-sided piece that is left.' : s > .02 ? '<b>First cut, then second: one corner.</b> Make the same two cuts in the other order and you land on its neighbor.' : 'With no chiseling, both orders give the same corner. Slide to separate them.';
      }
      // A cut that cannot follow the first one starts a new history.
      const cut = d => { if (fits(d)) seq.push(d); else seq = [d]; draw(); };
      keys(small, '[data-d]', t => cut(Number(t.dataset.d))); slider.oninput = draw;
      // Tap a dashed line, or swipe across the pentagon along it, to make that cut.
      let swipe = null; const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), reach = (d, [p, q]) => { const [a, b] = D[d].map(i => V[i]); return Math.min(dist(p, a) + dist(q, b), dist(p, b) + dist(q, a)); };
      Direct.on(small, { tap: p => cut(range(5).reduce((a, b) => span(p, ...D[b].map(i => V[i])) < span(p, ...D[a].map(i => V[i])) ? b : a)),
        drag: p => q => { swipe = [p, q]; let l = small.querySelector('.swipe'); if (!l) { small.insertAdjacentHTML('beforeend', `<line class="swipe" stroke="${ink}" stroke-width="3" stroke-linecap="round" pointer-events="none"/>`); l = small.querySelector('.swipe'); } [['x1', p[0]], ['y1', p[1]], ['x2', q[0]], ['y2', q[1]]].forEach(([k, v]) => l.setAttribute(k, v)); },
        end: () => { const w = swipe; swipe = null; if (w && dist(...w) > 40) cut(range(5).reduce((a, b) => reach(b, w) < reach(a, w) ? b : a)); else draw(); } });
      // On the shape, a tap on a corner or a side shows its cuts. A drag moves the nearest chiseled edge in or out.
      const parts = s => range(5).flatMap(k => { const j = (k + 4) % 5, one = near(k, 1, s), two = near(k, -1, s); return [{ at: one, seq: [k, j] }, { at: two, seq: [j, k] }, { at: mix(one, near((k + 1) % 5, -1, s), .5), seq: [k] }]; });
      Direct.on(big, { tap: p => { seq = Direct.nearest(parts(Math.max(.02, Number(slider.value) / 100)), p).seq; draw(); }, drag: p => { const { k } = Direct.nearest(W.map((at, k) => ({ at, k })), p), v = mix(W[(k + 1) % 5], W[(k + 4) % 5], .5).map((x, i) => x - W[k][i]), from = Number(slider.value); return q => Direct.set(slider, from + 100 * ((q[0] - p[0]) * v[0] + (q[1] - p[1]) * v[1]) / (.42 * (v[0] ** 2 + v[1] ** 2))); } }); $('chisel-undo').onclick = () => { seq = []; draw(); }; $('chisel-swap').onclick = () => { if (seq.length === 2) seq.reverse(); else { const k = tour++ % 5; seq = [k, (k + 1) % 5]; } draw(); }; draw();
    },
    // 7. The sunrise sum and its terms.
    sunrise() {
      const cv = $('sunrise-map'), g = cv.getContext('2d'), svg = $('sunrise-plot'), T = $('sunrise-t'), K = $('sunrise-k'), J = C.sunrise(41), n = cv.width, base = [], q2 = Math.SQRT2, q6 = Math.sqrt(6);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i / n - .5) * 8.4, y = (.5 - j / n) * 8.4, w3 = -2 * y / q6, w1 = x / q2 + y / q6, w2 = w1 - q2 * x, v = w2, u = -w3; base.push([C.H(u, v) - 1, C.C3(u, v)]); }
      const stops = [[13, 34, 60], [29, 105, 176], [118, 186, 226], [250, 236, 205], [240, 178, 74]], tint = z => { const p = Math.max(0, Math.min(.9999, z)) * 4, k = Math.floor(p); return mix(stops[k], stops[k + 1], p - k); }; let known = {}, wait = 0;
      function draw() {
        const t = Number(T.value), k = Number(K.value), im = g.createImageData(n, n); base.forEach(([A, B], i) => { const c = tint(1 + Math.log(8 / (A + t * B)) / 5.2); im.data.set([c[0], c[1], c[2], 255], 4 * i); }); g.putImageData(im, 0, 0);
        const total = known[t] ??= C.deformed(t), part = []; let s = 0; for (let i = 0; i <= 40; i++) { s += J[i] * t ** (2 * i); part.push(s); } const lo = 2.4, hi = 2.85, X = i => 44 + i * 6.4, Y = v => 196 - (v - lo) / (hi - lo) * 168;
        svg.innerHTML = [2.4, 2.6, 2.8].map(v => line([40, Y(v)], [304, Y(v)], rule, 1) + text(33, Y(v) + 5, v.toFixed(1), 'end', 'font-size="12"')).join('') + line([40, Y(total)], [304, Y(total)], gold, 2.5) + part.map((v, i) => dot([X(i), Y(v)], i === k - 1 ? 6.5 : 2.6, i < k ? blue : rule)).join('') + Direct.grip([X(k - 1), Y(part[k - 1])], 15) + text(172, 218, 'terms added', 'middle', 'font-size="12"') + text(304, Y(total) - 9, 'the whole sum', 'end', `font-size="12" style="fill:${gold}"`);
        const gap = total - part[k - 1]; put('sunrise-tv', t.toFixed(2)); put('sunrise-kv', k); put('sunrise-part', part[k - 1].toFixed(5)); put('sunrise-total', total.toFixed(5)); put('sunrise-gap', gap < 5e-6 ? '< 0.00001' : gap.toFixed(5));
        $('sunrise-say').innerHTML = t === 0 ? 'No twist. The picture has six matching arms and only the first term counts.' : k === 1 ? 'One term is the untwisted value. Add more terms to follow the twist.' : 'The dots close in on the line. Each dot uses the same three ingredients. The line, as a function, cannot be built from them.';
      }
      const later = () => { if (!wait) wait = requestAnimationFrame(() => { wait = 0; draw(); }); }; T.oninput = K.oninput = later; draw(); Direct.slide(cv, T, { spot: t => [12 + t / .95 * (n - 24), null] }); Direct.slide(svg, K, { spot: k => [44 + (k - 1) * 6.4, null] });
    }
  };
  for (const [k, go] of Object.entries(figures)) if ($('fig-' + k)) go();
})();
