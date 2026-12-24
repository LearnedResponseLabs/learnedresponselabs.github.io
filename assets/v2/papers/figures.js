// Small live pictures at the top of eight papers. Drag to turn or move them, and tap where a ring shows.
// SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const f1 = x => x.toFixed(1), el = document.querySelector('[data-fig]'); if (!el) return;
  const svg = el.querySelector('svg'), out = el.querySelector('output');
  const mul = (A, v) => A.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]), mm = (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
  const rx = a => [[1, 0, 0], [0, Math.cos(a), -Math.sin(a)], [0, Math.sin(a), Math.cos(a)]], ry = a => [[Math.cos(a), 0, Math.sin(a)], [0, 1, 0], [-Math.sin(a), 0, Math.cos(a)]];
  const poly = (ps, a) => `<polygon points="${ps.map(p => f1(p[0]) + ',' + f1(p[1])).join(' ')}" ${a}/>`, line = (p, q, a) => `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" ${a}/>`;
  // Turning: a drag of the picture's width is about half a turn. Arrow keys do the same in steps. Left alone, a solid turns slowly by itself, with a button to stop it (papers/pic.js).
  // tap(point, turn) may change the picture, or hand a new position for the solid to roll into.
  function turning(R, draw, { tap } = {}) {
    let rolling = 0, busy = false; const go = (dx, dy) => { cancelAnimationFrame(rolling); busy = false; R = mm(mm(rx(dy), ry(dx)), R); draw(R); };
    const roll = to => {
      const from = R, Q = mm(to, from[0].map((_, j) => from.map(r => r[j]))), turn = Math.acos(Math.max(-1, Math.min(1, (Q[0][0] + Q[1][1] + Q[2][2] - 1) / 2))), s = 2 * Math.sin(turn); cancelAnimationFrame(rolling);
      if (Math.abs(s) < 1e-3 || matchMedia('(prefers-reduced-motion:reduce)').matches) { R = to; return draw(R); }
      const a = [(Q[2][1] - Q[1][2]) / s, (Q[0][2] - Q[2][0]) / s, (Q[1][0] - Q[0][1]) / s]; let t0 = null;
      busy = true; const step = t => { t0 ??= t; const u = Math.min(1, (t - t0) / 420), w = turn * (1 - (1 - u) ** 3), c = Math.cos(w), d = Math.sin(w); R = u === 1 ? to : mm([0, 1, 2].map(i => [0, 1, 2].map(j => (i === j ? c : 0) + (1 - c) * a[i] * a[j] + d * [[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]][i][j])), from); draw(R); if (u < 1) rolling = requestAnimationFrame(step); else busy = false; };
      rolling = requestAnimationFrame(step);
    };
    const press = p => { const to = tap(p, R); if (to) roll(to); else draw(R); };
    Direct.on(svg, { tap: tap && press, grab: Pic.held, drag: p => q => { go((q[0] - p[0]) / 105, -(q[1] - p[1]) / 105); p = q; } });
    svg.addEventListener('keydown', e => { const s = { ArrowLeft: [-.14, 0], ArrowRight: [.14, 0], ArrowUp: [0, .14], ArrowDown: [0, -.14] }[e.key]; if (s) { e.preventDefault(); go(...s); } else if (tap && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); press(null); } });
    draw(R); Pic.slow(d => { R = mm(ry(d), R); draw(R); }, { when: () => !busy });
  }
  const start = mm(rx(.5), ry(-.62)), flat = (v, s, c = [180, 140]) => [c[0] + s * v[0], c[1] - s * v[1]];
  // A convex solid from its corners and faces: hidden edges dashed, faces toward the viewer filled.
  function solid(R, V, F, s, look) {
    const W = V.map(v => mul(R, v)), P = W.map(w => flat(w, s)); let back = '', front = '';
    F.forEach((f, i) => {
      const [a, b, c] = f, u = [0, 1, 2].map(j => W[b][j] - W[a][j]), w = [0, 1, 2].map(j => W[c][j] - W[b][j]), toward = u[0] * w[1] - u[1] * w[0] > 0;
      if (toward) front += poly(f.map(k => P[k]), look(i, true)); else back += poly(f.map(k => P[k]), look(i, false));
    });
    return [back, front, P];
  }
  const corner = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1]), faces = [[1, 3, 7, 5], [0, 4, 6, 2], [2, 6, 7, 3], [0, 1, 5, 4], [4, 5, 7, 6], [0, 2, 3, 1]];
  const FIG = {
    // The shadow straight behind the cube. Its area is |u1| + |u2| + |u3| for a unit cube seen along u, and 3/2 on average.
    shadow() {
      const marks = [-1, 0, 1].flatMap(x => [-1, 0, 1].flatMap(y => [-1, 0, 1].map(z => [x, y, z]))).filter(v => v.some(Boolean)).sort((u, v) => u.filter(Boolean).length - v.filter(Boolean).length || v[2] - u[2]); let turnNo = 0;
      turning(start, R => {
        const [, front, P] = solid(R, corner, faces, 62, () => 'fill="var(--accent)" fill-opacity=".16" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round"');
        const A = R[2].reduce((s, x) => s + Math.abs(x), 0), at = a => 60 + (a - 1) / (Math.sqrt(3) - 1) * 240, x = at(A);
        svg.innerHTML = `<g opacity=".9" transform="translate(17 15)">${front.replace(/fill="var\(--accent\)" fill-opacity="\.16" stroke="var\(--accent\)"/g, 'fill="var(--muted)" fill-opacity=".34" stroke="none"')}</g>${front.replace(/fill-opacity="\.16"/g, 'fill-opacity=".9"').replace(/fill="var\(--accent\)"/g, 'fill="var(--surface)"')}${front}`
          + line([60, 292], [300, 292], 'stroke="var(--rule)" stroke-width="6" stroke-linecap="round"') + line([at(1.5), 283], [at(1.5), 301], 'stroke="var(--muted)" stroke-width="2"') + `<circle cx="${f1(x)}" cy="292" r="8" fill="var(--inverse)"/><g class="t"><text x="60" y="320" text-anchor="middle">1</text><text x="${f1(at(1.5))}" y="320" text-anchor="middle">average 1.5</text><text x="300" y="320" text-anchor="middle">√3</text></g>`;
        out.textContent = 'Shadow area ' + A.toFixed(2);
      }, { tap(p, R) { // the closest face, edge or corner in sight comes to the front. With the keyboard they take turns.
        const seen = marks.map(d => ({ d, w: mul(R, d) })).filter(({ d }) => p === null || d.some((x, i) => x && x * R[2][i] > 1e-6)), { d } = p === null ? { d: marks[turnNo++ % marks.length] } : Direct.nearest(seen.map(m => ({ ...m, at: flat(m.w, 62) })), p);
        const n = Math.hypot(...d), z = d.map(x => x / n), [a, b, c] = mul(R, z), k = 1 / (1 + c); if (c < -.999) return mm(ry(Math.PI), R);
        return mm([[1 - a * a * k, -a * b * k, -a], [-a * b * k, 1 - b * b * k, -b], [a, b, c]], R);
      } });
    },
    // One corner of the cube, at a quarter of each edge, as in the paper's example x1 + x2 + x3 <= 5/2 on [-1, 1]^3.
    corner() {
      let cut = false, spot = [0, 0]; const V = [...corner, [1, 1, .5], [1, .5, 1], [.5, 1, 1]], G = [[1, 3, 8, 9, 5], [0, 4, 6, 2], [2, 6, 10, 8, 3], [0, 1, 5, 4], [4, 5, 9, 10, 6], [0, 2, 3, 1], [8, 10, 9]];
      turning(mm(rx(.52), ry(-.7)), R => {
        const [back, front, P] = solid(R, V, cut ? G : faces, 62, (i, near) => near ? `fill="var(${i === 6 ? '--inverse' : '--accent'})" fill-opacity="${i === 6 ? .75 : .2}" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"` : 'fill="none" stroke="var(--muted)" stroke-width="1" stroke-dasharray="4 4" opacity=".6"');
        spot = cut ? [0, 1].map(j => (P[8][j] + P[9][j] + P[10][j]) / 3) : P[7]; svg.innerHTML = back + front + (cut ? '' : `<circle cx="${f1(spot[0])}" cy="${f1(spot[1])}" r="6" fill="var(--inverse)"/>`) + Direct.grip(spot, 18)
          + `<g class="t"><text x="180" y="306" text-anchor="middle" class="big">${cut ? 'True only at the two ends' : 'True all the way along the path'}</text></g>`;
        out.textContent = cut ? 'A cube with one corner cut off' : 'A cube';
      }, { tap: () => { cut = !cut; } });
    },
    // Two flat fans whose planes meet in the dashed line. They turn about the middle of the drawing, so every tip stays in the frame.
    fans() {
      const ray = (t, side) => side ? [0, Math.sin(t), Math.cos(t)] : [Math.sin(t), 0, Math.cos(t)], A = [.42, .86, 1.3], B = [.42, .86, 1.3], C = [.32, .32, .43], place = (R, v) => flat(mul(R, v.map((x, i) => x - C[i])), 162, [180, 150]); let last = 1;
      turning(mm(rx(-1.02), [[Math.cos(.78), -Math.sin(.78), 0], [Math.sin(.78), Math.cos(.78), 0], [0, 0, 1]]), R => {
        const pt = v => place(R, v), O = pt([0, 0, 0]), parts = [[A, 0, '--accent'], [B, 1, '--inverse']].map(([T, side, c]) => {
          const arc = Array.from({ length: 21 }, (_, i) => pt(ray(1.5 * i / 20, side))), mid = mul(R, ray(.8, side))[2];
          return [mid, poly([O, ...arc], `fill="var(${c})" fill-opacity=".17"`) + T.map(t => { const p = pt(ray(t, side)); return line(O, p, `stroke="var(${c})" stroke-width="3.4" stroke-linecap="round"`) + `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="6.5" fill="var(${c})"/>`; }).join('')];
        }).sort((a, b) => a[0] - b[0]);
        const top = pt([0, 0, 1.13]), low = pt([0, 0, -.2]); svg.innerHTML = line(low, top, 'stroke="var(--ink)" stroke-width="2" stroke-dasharray="7 6"') + parts.map(p => p[1]).join('') + `<circle cx="${f1(O[0])}" cy="${f1(O[1])}" r="5" fill="var(--ink)"/>`;
      }, { tap(p, R) { // the fan under the hand is laid flat, with the dashed line upright, or, if it lies flat already, the other one
        const O = place(R, [0, 0, 0]), far = [A, B].map((T, side) => Math.min(...T.map(t => Direct.gap(p || O, O, place(R, ray(t, side)))))); const seen = side => Math.abs(mul(R, side ? [1, 0, 0] : [0, 1, 0])[2]) > .999, near = far[1] < far[0] ? 1 : 0, side = last = p === null ? 1 - last : seen(near) ? 1 - near : near;
        const n = side ? [1, 0, 0] : [0, 1, 0], toward = mul(R, n)[2] >= 0 ? n : n.map(x => -x), up = [0, 0, 1]; return [[up[1] * toward[2] - up[2] * toward[1], up[2] * toward[0] - up[0] * toward[2], up[0] * toward[1] - up[1] * toward[0]], up, toward];
      } });
    },
    // Sand from repeated splits of [0, 1] at the fraction a, each with a fresh uniform share. Moving the split keeps the shares.
    sand() {
      const X0 = 22, W = 316, N = 79, DEPTH = 11; let a = .38, seed = 7, share;
      const fresh = () => { let s = seed * 7919 + 13; share = Array.from({ length: 2 ** DEPTH }, () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 1640531527 | 0, (.2 + .6 * ((s ^ s >>> 13) >>> 0) / 4294967296))); };
      const draw = () => {
        const bin = new Float64Array(N), put = (l, w, m) => { for (let i = Math.floor(l * N); i <= Math.min(N - 1, Math.floor((l + w) * N)); i++) bin[i] += m * Math.max(0, Math.min(l + w, (i + 1) / N) - Math.max(l, i / N)) / w; };
        const go = (k, d, l, w, m) => { if (d === DEPTH || w < 1 / (4 * N)) return put(l, w, m); const y = share[k]; go(2 * k, d + 1, l, w * a, m * y); go(2 * k + 1, d + 1, l + w * a, w * (1 - a), m * (1 - y)); };
        go(1, 0, 0, 1, 1); const top = Math.max(...bin), x = X0 + a * W, mark = (t, o) => line([X0 + t * W, 262], [X0 + t * W, 276], `stroke="var(--ink)" stroke-width="1.5" opacity="${o}"`);
        svg.innerHTML = Array.from(bin, (b, i) => `<rect x="${f1(X0 + i * W / N + .4)}" y="${f1(262 - 214 * b / top)}" width="${f1(W / N - .8)}" height="${f1(214 * b / top)}" fill="var(--inverse)" opacity=".82"/>`).join('') + line([X0, 262], [X0 + W, 262], 'stroke="var(--ink)" stroke-width="1.6"')
          + mark(a * a, .55) + mark(a + (1 - a) * a, .55) + line([x, 26], [x, 282], 'stroke="var(--accent)" stroke-width="2.4" stroke-dasharray="7 5"') + `<circle cx="${f1(x)}" cy="26" r="9" fill="var(--accent)"/>` + Direct.grip([x, 26], 19) + `<g class="t"><text x="${f1(x)}" y="302" text-anchor="middle">${a.toFixed(2)}</text><text x="${X0}" y="302" text-anchor="middle">0</text><text x="${X0 + W}" y="302" text-anchor="middle">1</text></g>`;
        out.textContent = 'Every split at ' + a.toFixed(2) + ' of its length';
      };
      const move = v => { a = Math.max(.08, Math.min(.92, v)); draw(); }, pour = () => { seed++; fresh(); draw(); };
      fresh(); draw(); el.querySelector('button').addEventListener('click', pour);
      Direct.on(svg, { grab: p => Math.abs(p[0] - X0 - a * W) < 26, tap: pour, drag: () => q => move((q[0] - X0) / W) });
      svg.addEventListener('keydown', e => { const s = { ArrowLeft: -.01, ArrowRight: .01 }[e.key]; if (s) { e.preventDefault(); move(a + s); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pour(); } });
    },
    // Three quadratics, each with the ends of one arch as roots. Rows 1, X, X^2 and columns in the order of the left ends.
    // Numbers are held in tenths, so the value shown is exact. With neighbors paired it is a sum of products of the gaps.
    arches() {
      const X0 = 24, W = 312, Y = 128, GAP = 8, px = v => X0 + v / 100 * W, PAIRS = [[[0, 1], [2, 3], [4, 5]], [[0, 5], [1, 4], [2, 3]]], btn = el.querySelector('button'); let x = [6, 20, 38, 54, 72, 92], nested = 0, held = 5;
      const draw = () => {
        const [a, b, c] = PAIRS[nested].map(([i, j]) => [x[i] * x[j], x[i] + x[j]]), d = a[0] * (c[1] - b[1]) + b[0] * (a[1] - c[1]) + c[0] * (b[1] - a[1]), hue = `var(${d > 0 ? '--accent' : d < 0 ? '--inverse' : '--muted'})`, g = 180 + Math.cbrt(d / 6e5) * 136;
        svg.innerHTML = PAIRS[nested].map(([i, j]) => { const r = (px(x[j]) - px(x[i])) / 2; return `<path d="M${f1(px(x[i]))} ${Y}A${f1(r)} ${f1(24 + r / 2)} 0 0 1 ${f1(px(x[j]))} ${Y}Z" fill="${hue}" fill-opacity=".12" stroke="${hue}" stroke-width="3"/>`; }).join('') + line([12, Y], [348, Y], 'stroke="var(--ink)" stroke-width="1.6"')
          + x.map((v, i) => `<circle cx="${f1(px(v))}" cy="${Y}" r="${i === held ? 9 : 7}" fill="var(--ink)"/>`).join('') + Direct.grip([px(x[held]), Y], 18) + `<g class="t">${x.map(v => `<text x="${f1(px(v))}" y="${Y + 28}" text-anchor="middle">${v % 100 ? (v / 10).toFixed(1) : v / 10}</text>`).join('')}<text x="44" y="226">negative</text><text x="180" y="226" text-anchor="middle">0</text><text x="316" y="226" text-anchor="end">positive</text></g>`
          + line([44, 196], [316, 196], 'stroke="var(--rule)" stroke-width="6" stroke-linecap="round"') + line([180, 186], [180, 206], 'stroke="var(--muted)" stroke-width="2"') + `<circle cx="${f1(g)}" cy="196" r="9" fill="${hue}"/>`;
        out.textContent = 'Determinant ' + String(d / 1000).replace('-', '−'); btn.textContent = nested ? 'Pair neighbors' : 'Nest the pairs';
      };
      const move = (i, v) => { held = i; x[i] = Math.max(i ? x[i - 1] + GAP : 0, Math.min(i < 5 ? x[i + 1] - GAP : 100, Math.round(v))); draw(); }, pair = () => { nested = 1 - nested; draw(); }, near = p => x.reduce((b, v, i) => Math.abs(px(v) - p[0]) < Math.abs(px(x[b]) - p[0]) ? i : b, 0);
      draw(); btn.addEventListener('click', pair); Direct.on(svg, { tap: pair, grab: p => Math.abs(p[1] - Y) < 26 && Math.abs(px(x[near(p)]) - p[0]) < 22, drag: p => { const i = near(p); return q => move(i, (q[0] - X0) / W * 100); } });
      svg.addEventListener('keydown', e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key], u = { ArrowUp: 1, ArrowDown: 5 }[e.key]; if (s) { e.preventDefault(); move(held, x[held] + s); } else if (u) { e.preventDefault(); held = (held + u) % 6; draw(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pair(); } });
    },
    // The two halves of the paper's fifteen-loop example. Each edge below stands for three, one for each i = 0, 1, 2, and each join makes two dots into one.
    joins() {
      const Y = [40, 130, 196], L = 122, R = 238, G = [['T', 'A', 0], ['T', 'A', 1], ['T', 'B', 0], ['A', 'B', 0], ['A', 'B', 1]], H = [['T', 'A', 0], ['T', 'B', 0], ['A', 'B', 0], ['A', 'B', 1], ['A', 'h', 0]], btn = el.querySelector('button'); let to = [0, 1, 2], pull = null;
      const at = (right, k, i) => { const [x, y] = k === 'T' ? [0, Y[i]] : k === 'A' ? [50, Y[i] - 18] : k === 'B' ? [right ? 78 : 100, Y[i] + 12] : [106, 110]; return [right ? R + x : L - x, y]; };
      const net = (E, right, hue) => E.flatMap(([a, b, s]) => [0, 1, 2].map(i => line(at(right, a, i), at(right, b, (i + s) % 3), `stroke="var(${hue})" stroke-width="1.7" opacity=".62"`))).join('') + ['A', 'B', ...right ? ['h'] : []].flatMap(k => (k === 'h' ? [0] : [0, 1, 2]).map(i => { const p = at(right, k, i); return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="4.5" fill="var(${hue})"/>`; })).join('');
      const draw = () => {
        const cross = [[0, 1], [0, 2], [1, 2]].filter(([i, j]) => to[i] > to[j]), odd = cross.length % 2, wire = i => { const p = [L, Y[i]], q = [R, Y[to[i]]]; return pull && pull.i === i ? pull.right ? [p, pull.at] : [pull.at, q] : [p, q]; };
        svg.innerHTML = net(G, 0, '--accent') + net(H, 1, '--muted') + [0, 1, 2].map(i => { const [p, q] = wire(i); return line(p, q, `stroke="var(--ink)" stroke-width="${pull && pull.i === i ? 5 : 3.4}" stroke-linecap="round"`) + [p, q].map(o => `<circle cx="${f1(o[0])}" cy="${f1(o[1])}" r="7.5" fill="var(--ink)"/>`).join(''); }).join('')
          + (pull ? `<circle cx="${pull.right ? R : L}" cy="${pull.right ? Y[to[pull.i]] : Y[pull.i]}" r="6.5" fill="var(--surface)" stroke="var(--ink)" stroke-width="2"/>` : cross.map(([i, j]) => { const t = (Y[j] - Y[i]) / (Y[to[i]] - Y[i] - Y[to[j]] + Y[j]); return `<circle cx="${f1(L + t * (R - L))}" cy="${f1(Y[i] + t * (Y[to[i]] - Y[i]))}" r="8" fill="var(--surface)" stroke="var(--inverse)" stroke-width="2.4"/>`; }).join('')) + Direct.grip([R, Y[1]], 19)
          + [0, 1, 2, 3, 4, 5, 6].map(k => `<rect x="${17 + 48 * k}" y="244" width="38" height="30" rx="4" fill="var(${k < 6 ? '--rule' : odd ? '--inverse' : '--accent'})"/><text x="${36 + 48 * k}" y="264" text-anchor="middle" style="font:600 15px var(--font-body);fill:var(${k < 6 ? '--ink' : '--surface'})">${k}</text>`).join('') + `<g class="t"><text x="17" y="294">orders that never change</text><text x="343" y="294" text-anchor="end">${odd ? 'the larger value' : 'the smaller value'}</text></g>`;
        out.textContent = (cross.length || 'No') + (cross.length === 1 ? ' crossing' : ' crossings') + (odd ? ': +864ζ(3)²' : cross.length ? ': no change' : '');
      };
      const swap = p => { const k = p && p[1] > (Y[0] + Y[2]) / 2 ? 1 : 0, a = to.indexOf(k), b = to.indexOf(k + 1); to[a] = k + 1; to[b] = k; draw(); }, row = y => Y.reduce((b, v, i) => Math.abs(v - y) < Math.abs(Y[b] - y) ? i : b, 0);
      draw(); btn.addEventListener('click', () => swap(null)); Direct.on(svg, { tap: swap, grab: p => [L, R].some(x => Y.some(y => Math.hypot(p[0] - x, p[1] - y) < 24)),
        drag: p => { const right = p[0] > 180, i = right ? to.indexOf(row(p[1])) : row(p[1]); return q => { pull = { i, right, at: [Math.max(12, Math.min(348, q[0])), Math.max(12, Math.min(222, q[1]))] }; draw(); }; },
        end() { const { i, right, at: q } = pull, j = row(q[1]), k = right ? to.indexOf(j) : j; pull = null; [to[i], to[k]] = [to[k], to[i]]; draw(); } });
      svg.addEventListener('keydown', e => { const p = { Enter: null, ' ': null, ArrowUp: [0, 0], ArrowDown: [0, 300], ArrowLeft: [0, 0], ArrowRight: [0, 300] }[e.key]; if (p !== undefined) { e.preventDefault(); swap(p); } });
    },
    // The derivatives in y (across) and in x (up) of t^2 s + txy + c x^3 / 3 at t = 1. They carry (x, y) to (x, y + c x^2).
    bend() {
      const S = 50, C = [180, 158], N = 6, E = 1.5; let c = .45, tile = [5, 1]; const to = (x, y, k = c) => [C[0] + S * x, C[1] - S * (y + k * x * x)], edge = (a, b, y, k) => Array.from({ length: 9 }, (_, i) => to(a + (b - a) * i / 8, y, k));
      const cell = (k, [i, j] = tile) => { const x = i / 2 - E, y = j / 2 - E; return [...edge(x, x + .5, y, k), ...edge(x + .5, x, y + .5, k)]; }, mid = k => to(tile[0] / 2 - E + .25, tile[1] / 2 - E + .25, k);
      const draw = () => {
        const seven = [0, 1, 2, 3, 4, 5, 6].map(i => i / 2 - E), path = (ps, a) => `<polyline points="${ps.map(p => f1(p[0]) + ',' + f1(p[1])).join(' ')}" fill="none" ${a}/>`, k = to(E, E), m = cell(), area = Math.abs(m.reduce((s, p, i) => { const q = m[(i + 1) % m.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2 / S / S;
        svg.innerHTML = seven.map(v => line(to(v, -E, 0), to(v, E, 0), 'stroke="var(--muted)" stroke-width="1" opacity=".4"') + line(to(-E, v, 0), to(E, v, 0), 'stroke="var(--muted)" stroke-width="1" opacity=".4"')).join('') + poly(cell(0), 'fill="var(--muted)" fill-opacity=".3" stroke="var(--muted)" stroke-width="1.6" stroke-dasharray="4 3"')
          + poly(m, 'fill="var(--inverse)" fill-opacity=".6" stroke="var(--inverse)" stroke-width="2"') + seven.map(v => line(to(v, -E), to(v, E), 'stroke="var(--accent)" stroke-width="2"') + path(edge(-E, 0, v).concat(edge(0, E, v)), 'stroke="var(--accent)" stroke-width="2"')).join('') + line(mid(0), mid(), 'stroke="var(--ink)" stroke-width="2"') + [mid(0), mid()].map((p, i) => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${i ? 4.5 : 3.5}" fill="var(--ink)"/>`).join('')
          + `<circle cx="${f1(k[0])}" cy="${f1(k[1])}" r="9" fill="var(--inverse)"/>` + Direct.grip(k, 19) + `<g class="t"><text x="10" y="${f1(C[1] + 5)}">c = ${c.toFixed(2).replace('-', '−')}</text></g>`;
        out.textContent = 'Area of the marked tile: ' + area.toFixed(2);
      };
      const bendTo = v => { c = Math.max(-.6, Math.min(.6, v)); if (Math.abs(c) < .005) c = 0; draw(); }, mark = p => { const x = Math.max(-E, Math.min(E, (p[0] - C[0]) / S)), y = (C[1] - p[1]) / S - c * x * x; tile = [x, y].map(v => Math.max(0, Math.min(N - 1, Math.floor((v + E) * 2)))); draw(); }, held = p => { const k = to(E, E); return Math.hypot(p[0] - k[0], p[1] - k[1]) < 30; };
      draw(); Direct.on(svg, { tap: mark, grab: held, drag: p => { if (!held(p)) return mark; const c0 = c; return q => bendTo(c0 + (p[1] - q[1]) / (S * E * E)); } });
      svg.addEventListener('keydown', e => { const b = { ArrowUp: .05, ArrowDown: -.05 }[e.key], s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (b) { e.preventDefault(); bendTo(c + b); } else if (s) { e.preventDefault(); const n = (tile[0] + tile[1] * N + s + N * N) % (N * N); tile = [n % N, Math.floor(n / N)]; draw(); } });
    },
    // Two rows and five columns. The seven free weights are the paper's first cluster for this case, and the three rules its fixed list.
    rules() {
      const C = [180, 108], Q = 82, pt = (k, r = Q) => { const a = (k - 1) * Math.PI * .4; return [C[0] + r * Math.sin(a), C[1] - r * Math.cos(a)]; }, FREE = ['12', '23', '34', '45', '15', '13', '14'], RULES = [['24', '13', ['12', '34'], ['14', '23']], ['35', '14', ['13', '45'], ['15', '34']], ['25', '14', ['12', '45'], ['15', '24']]];
      const w = { 12: 2, 23: 1, 34: 1, 45: 3, 15: 1, 13: 0, 14: 1 }, sum = t => w[t[0]] + w[t[1]], mid = k => { const [a, b] = [pt(+k[0]), pt(+k[1])]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }, num = v => String(v).replace('-', '−'), dot = t => `${t[0]} · ${t[1]}`; let held = 5, lit = null;
      const draw = () => {
        for (const [k, u, a, b] of RULES) w[k] = Math.min(sum(a), sum(b)) - w[u];
        const ties = RULES.filter(([, , a, b]) => sum(a) === sum(b)).length, all = [...FREE, ...RULES.map(r => r[0])], chord = (k, red) => line(pt(+k[0]), pt(+k[1]), `stroke="var(${red ? '--inverse' : '--accent'})" stroke-width="${red ? 2.2 : 3}"${red ? ' stroke-dasharray="6 4"' : ''}`);
        svg.innerHTML = (lit === null ? '' : poly([...new Set(RULES[lit].flat(2).join(''))].sort().map(k => pt(+k)), 'fill="var(--inverse)" fill-opacity=".14"')) + all.map((k, i) => chord(k, i > 6)).join('') + [1, 2, 3, 4, 5].map(k => { const p = pt(k), q = pt(k, Q + 15); return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="4.5" fill="var(--ink)"/><text x="${f1(q[0])}" y="${f1(q[1] + 5)}" text-anchor="middle" style="font:600 14px var(--font-body);fill:var(--ink)">${k}</text>`; }).join('')
          + all.map((k, i) => { const p = mid(k), red = i > 6; return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${i === held ? 13.5 : 12}" fill="var(${red ? '--inverse' : '--surface'})" stroke="var(${red ? '--inverse' : '--accent'})" stroke-width="${i === held ? 3.4 : 2}"/><text x="${f1(p[0])}" y="${f1(p[1] + 5)}" text-anchor="middle" style="font:600 14px var(--font-body);fill:var(${red ? '--surface' : '--ink'})">${num(w[k])}</text>`; }).join('') + Direct.grip(mid(FREE[held]), 19)
          + RULES.map(([k, u, a, b], i) => { const y = 222 + 35 * i, low = Math.min(sum(a), sum(b)), tie = sum(a) === sum(b), term = (x, t, on) => `<g${on ? '' : ' opacity=".34"'}><text x="${x}" y="${y}" text-anchor="middle" style="font:600 16px var(--font-body);fill:var(${tie ? '--inverse' : '--ink'})">${dot(t)}</text><text x="${x}" y="${y + 15}" text-anchor="middle" style="font:500 13px var(--font-body);fill:var(--muted)">${num(sum(t))}</text></g>`; return term(62, [u, k], true) + term(180, a, sum(a) === low) + term(298, b, sum(b) === low) + `<g class="t"><text x="121" y="${y}" text-anchor="middle">=</text><text x="239" y="${y}" text-anchor="middle"${tie ? '' : ' opacity=".34"'}>+</text></g>`; }).join('');
        out.textContent = ties ? `${ties} ${ties > 1 ? 'ties' : 'tie'}: smooth limit, no torus` : 'No tie: the limit is a torus';
      };
      const all = [...FREE, ...RULES.map(r => r[0])], find = p => { const d = all.map(k => Math.min(Math.hypot(mid(k)[0] - p[0], mid(k)[1] - p[1]) - 8, Direct.gap(p, pt(+k[0]), pt(+k[1])) + 6)); return d.indexOf(Math.min(...d)); }, set = (i, v) => { held = i; lit = null; w[FREE[i]] = v; draw(); }, near = p => p[1] > 202 ? Math.max(0, Math.min(2, Math.floor((p[1] - 202) / 35))) + 7 : find(p);
      const tap = p => { const i = near(p); if (i > 6) { lit = lit === i - 7 ? null : i - 7; draw(); } else set(i, (w[FREE[i]] + 1) % 4); };
      draw(); Direct.on(svg, { tap, grab: p => { const q = mid(FREE[held]); return Math.hypot(p[0] - q[0], p[1] - q[1]) < 24; }, drag: p => { const i = near(p); if (i > 6) return q => { const j = near(q); lit = (j > 6 ? j : i) - 7; draw(); }; const v = w[FREE[i]]; return q => set(i, Math.max(0, Math.min(3, v + Math.round((q[0] - p[0]) / 24)))); } });
      svg.addEventListener('keydown', e => { const s = { ArrowLeft: 6, ArrowRight: 1 }[e.key], u = { ArrowUp: 1, ArrowDown: 3, Enter: 1, ' ': 1 }[e.key]; if (s) { e.preventDefault(); held = (held + s) % 7; draw(); } else if (u) { e.preventDefault(); set(held, (w[FREE[held]] + u) % 4); } });
    },
  };
  FIG[el.dataset.fig]();
})();
