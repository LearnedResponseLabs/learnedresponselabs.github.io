// Shared pieces of the live pictures on the paper pages: drawing words, the line below the picture, easing, and a slow turn for solids.
// SPDX-License-Identifier: Apache-2.0
const Pic = (() => {
  'use strict';
  const el = document.querySelector('[data-fig]'), svg = el.querySelector('svg'), out = el.querySelector('output'), btns = [...el.querySelectorAll('.say button')], calm = matchMedia('(prefers-reduced-motion:reduce)');
  const BLUE = 'var(--accent)', GOLD = 'var(--inverse)', INK = 'var(--ink)', SOFT = 'var(--muted)', RULE = 'var(--rule)', PAPER = 'var(--surface)';
  const n = x => Math.round(x * 10) / 10 || 0, more = o => Object.keys(o).map(k => ` ${k.replace(/[A-Z]/g, c => '-' + c.toLowerCase())}="${o[k]}"`).join(''), pts = ps => ps.map(p => n(p[0]) + ' ' + n(p[1])).join('L');
  const line = (p, q, c = INK, w = 2, o = {}) => `<line x1="${n(p[0])}" y1="${n(p[1])}" x2="${n(q[0])}" y2="${n(q[1])}" stroke="${c}" stroke-width="${w}"${more(o)}/>`;
  const dot = (p, r, c = INK, o = {}) => `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(r)}" fill="${c}"${more(o)}/>`;
  const box = (x, y, w, h, c = SOFT, o = {}) => `<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(0, w))}" height="${n(Math.max(0, h))}" fill="${c}"${more(o)}/>`;
  const curve = (ps, c = INK, w = 2, o = {}) => `<path d="M${pts(ps)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${more(o)}/>`;
  const area = (ps, c = BLUE, o = {}) => `<path d="M${pts(ps)}Z" fill="${c}"${more(o)}/>`;
  // Words in the picture. at: where the point sits (start, middle, end). halo keeps them readable over lines.
  const word = (x, y, s, { at = 'middle', big = false, c = '', halo = false } = {}) => `<text class="t${big ? ' big' : ''}" x="${n(x)}" y="${n(y)}" text-anchor="${at}"${c || halo ? ` style="${c ? `fill:${c};` : ''}${halo ? `paint-order:stroke;stroke:${PAPER};stroke-width:4px;stroke-linejoin:round` : ''}"` : ''}>${s}</text>`;
  const arrow = (p, q, c = INK, w = 3, o = {}) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[0] - p[0]) / d, (q[1] - p[1]) / d], h = Math.min(4 + 2.4 * w, d * .8), b = [q[0] - u[0] * h, q[1] - u[1] * h], s = h * .42; return `<g${more(o)}>${line(p, [q[0] - u[0] * h * .7, q[1] - u[1] * h * .7], c, w, { strokeLinecap: 'round' })}${area([q, [b[0] - u[1] * s, b[1] + u[0] * s], [b[0] + u[1] * s, b[1] - u[0] * s]], c)}</g>`; };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), mix = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
  // Puts a drawing on the page, with the words below it and, if given, the words on the buttons.
  function show(markup, said, ...labels) { svg.innerHTML = markup; if (said !== undefined && out.textContent !== said) out.textContent = said; labels.forEach((s, i) => { if (btns[i] && btns[i].textContent !== s) btns[i].textContent = s; }); }
  // A rail along the bottom sets one number from 0 to 1. marks: [place, words] pairs below it.
  const RX = v => 36 + 288 * v, rail = (y, v, marks = []) => line([RX(0), y], [RX(1), y], RULE, 6, { strokeLinecap: 'round' }) + line([RX(0), y], [RX(v), y], BLUE, 6, { strokeLinecap: 'round' }) + marks.map(([u, s]) => (u > 0 && u < 1 ? line([RX(u), y - 10], [RX(u), y + 10], INK, 2) : '') + word(u < .02 ? 24 : u > .98 ? 336 : RX(u), y + 29, s, { at: u < .02 ? 'start' : u > .98 ? 'end' : 'middle' })).join('') + dot([RX(v), y], 10, BLUE) + Direct.grip([RX(v), y], 18);
  // Whether a point is within a fingertip of a ring that marks a handle. Only there does a finger take hold at once, so that a swipe up scrolls the page.
  const held = p => [...svg.querySelectorAll('.grip')].some(c => Math.hypot(c.getAttribute('cx') - p[0], c.getAttribute('cy') - p[1]) < 26);
  // Works a rail. A drag anywhere sideways moves it too, and so does a tap. other(point) may take a drag, and tap(point) a tap, that starts above the rail.
  // A tap for which tap(point) returns false still moves the rail, so that no place in the picture is dead.
  function sweep(y, get, set, { other, tap, end, enter, step = .025, hold } = {}) {
    const low = p => p[1] > y - 24, put = v => { stop(); set(clamp(v, 0, 1)); };
    Direct.on(svg, { end, grab: p => held(p) || !!(hold && hold(p)), tap: p => { if (low(p) || !tap || tap(p) === false) glide([get()], [clamp((p[0] - 36) / 288, 0, 1)], v => set(v[0]), 350); }, drag: p => { const f = !low(p) && other && other(p); if (f) { let first = true; return q => { if (first) stop(); first = false; f(q); }; } const from = get(), near = low(p) && Math.abs(p[0] - RX(from)) < 26 ? RX(from) - p[0] : 0; return q => put(low(p) ? (q[0] + near - 36) / 288 : from + (q[0] - p[0]) / 288); } });
    keys({ ArrowLeft: () => put(get() - step), ArrowRight: () => put(get() + step), ...(enter ? { Enter: enter } : {}) });
  }
  const keys = map => svg.addEventListener('keydown', e => { const f = map[e.key === ' ' ? 'Enter' : e.key]; if (f && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); svg.classList.remove('touched'); f(e.shiftKey); } });   // the ring comes back, since a key may choose another handle
  // Moves a list of numbers to new values, gently. A new call, or stop(), ends the one before. A picture in which two things move on their own takes a second glider.
  function glider() {
    let id = 0; const stop = () => cancelAnimationFrame(id);
    function glide(from, to, put, ms = 450, then) {
      stop(); if (calm.matches || document.hidden) { put(to); return then && then(); }
      let t0 = null; const step = t => { t0 ??= t; const u = Math.min(1, (t - t0) / ms), v = 1 - (1 - u) ** 3; put(u === 1 ? to : mix(from, to, v)); if (u < 1) id = requestAnimationFrame(step); else if (then) then(); };
      id = requestAnimationFrame(step);
    }
    return { glide, stop };
  }
  const { glide, stop } = glider();
  // A slow turn, about one round in two minutes, so that the eye can read the depth of a solid. It waits while a pointer is on the drawing and two
  // seconds after, and does not start by itself for readers who ask for less motion. The small button stops and starts it.
  function slow(step, { rate = .055, when = () => true } = {}) {
    let on = !calm.matches, over = false, until = 0, last = 0, pace = 0, seen = false, frame = 0; const b = document.createElement('button');
    const label = () => { b.innerHTML = `<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">${on ? '<path d="M4.5 2.5v9M9.5 2.5v9"/>' : '<path d="M11.8 5.2A5.2 5.2 0 1 0 12 8.6M12.2 1.8v3.6H8.6"/>'}</svg>`; b.title = on ? 'Stop turning' : 'Turn slowly'; b.setAttribute('aria-label', b.title); };
    const tick = now => { const dt = Math.min(.05, (now - last) / 1000 || 0), go = on && !over && now >= until && when(); last = now; pace += ((go ? 1 : 0) - pace) * Math.min(1, dt * 2.5); if (!go && pace < .01) pace = 0; hush(pace); if (pace) step(rate * dt * pace); frame = seen && (on || pace) ? requestAnimationFrame(tick) : 0; }, wake = () => { if (!frame && seen) { last = performance.now(); frame = requestAnimationFrame(tick); } };
    const hush = moving => { const live = moving ? 'off' : 'polite'; if (out.getAttribute('aria-live') !== live) out.setAttribute('aria-live', live); };   // a line that changes with the slow turn is not read aloud
    const hold = () => { over = true; hush(0); }, free = () => { over = false; until = performance.now() + 2000; wake(); };
    svg.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hold(); }); svg.addEventListener('pointerdown', hold); svg.addEventListener('keydown', free); svg.addEventListener('pointerleave', free); svg.addEventListener('pointercancel', free); svg.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') free(); });
    b.type = 'button'; b.className = 'spin'; b.onclick = () => { on = !on; over = false; until = 0; label(); wake(); }; label(); svg.after(b);
    new IntersectionObserver(es => { seen = es.at(-1).isIntersecting; wake(); }, { threshold: .2 }).observe(svg);
  }
  // Rotations as 3 by 3 tables. A drag of the picture's width is about half a turn; the arrow keys do the same in steps.
  const mul = (A, v) => A.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]), mm = (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
  const rx = a => [[1, 0, 0], [0, Math.cos(a), -Math.sin(a)], [0, Math.sin(a), Math.cos(a)]], ry = a => [[Math.cos(a), 0, Math.sin(a)], [0, 1, 0], [-Math.sin(a), 0, Math.cos(a)]];
  // draw(R) shows the solid. tap(point) and the Enter key are the picture's own. hold(point) may take a drag for something other than turning. grab(point) names more handles. turn(d, R) may replace the slow turn by another slow motion.
  function turntable(R, draw, { tap, enter = tap && (() => tap(null)), hold, grab, when, turn = (d, R) => mm(ry(d), R) } = {}) {
    const go = (dx, dy) => { R = mm(mm(rx(dy), ry(dx)), R); draw(R); };
    Direct.on(svg, { tap: tap && (p => { tap(p); draw(R); }), grab: p => held(p) || !!(grab && grab(p)), drag: p => (hold && hold(p)) || (q => { go((q[0] - p[0]) / 105, -(q[1] - p[1]) / 105); p = q; }) });
    keys({ ArrowLeft: () => go(-.14, 0), ArrowRight: () => go(.14, 0), ArrowUp: () => go(0, .14), ArrowDown: () => go(0, -.14), ...(enter ? { Enter: () => { enter(); draw(R); } } : {}) });
    slow(d => { R = turn(d, R); draw(R); }, { when }); draw(R); return { now: () => R, set: Q => { R = Q; }, draw: () => draw(R) };
  }
  return { el, svg, out, btns, calm, name: el.dataset.fig, BLUE, GOLD, INK, SOFT, RULE, PAPER, n, line, dot, box, curve, area, word, arrow, clamp, mix, show, rail, held, sweep, keys, glider, glide, stop, slow, mul, mm, rx, ry, turntable };
})();
