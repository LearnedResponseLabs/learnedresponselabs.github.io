// Lets people work a figure by touching the picture itself. Sliders and buttons stay, for the keyboard and for exact values.
// SPDX-License-Identifier: Apache-2.0
const Direct = (() => {
  'use strict';
  const SLOP = 5, style = document.createElement('style');
  style.textContent = `.direct{touch-action:pan-y;cursor:pointer;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
.direct-in svg,.workable{touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
.direct.drags,.direct-in.drags svg,.workable{cursor:grab}.direct.held,.direct-in.held svg,.held .workable{cursor:grabbing}
.grip{fill:none;stroke:var(--grip,var(--inverse,#ad3b17));stroke-width:2;opacity:.5;pointer-events:none;transform-box:fill-box;transform-origin:center}
.seen .grip{animation:grip 1.7s ease-out 5}.touched .grip{display:none}
@keyframes grip{0%{transform:scale(.55);opacity:1}100%{transform:scale(1.45);opacity:0}}
@media(prefers-reduced-motion:reduce){.seen .grip{animation:none}}`;
  document.head.append(style);
  const watch = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('seen'); watch.unobserve(e.target); } }, { threshold: .35 });
  // Where a pointer is, in the drawing's own units.
  function at(el, e) {
    const m = el.getScreenCTM && el.getScreenCTM();
    if (m) { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); return [p.x, p.y]; }
    const r = el.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * (el.width || r.width), (e.clientY - r.top) / r.height * (el.height || r.height)];
  }
  // drag(point, event) is asked when a pointer goes down, and answers a function that then follows it, or nothing.
  // tap(point, event) is for a pointer that comes up where it went down. Without it, a tap is a drag of no length.
  // grab(point) says whether a finger there takes hold at once. Elsewhere a finger works the drawing only if it sets off sideways, and an upward swipe
  // scrolls the page and leaves the drawing as it is. So a drawing that is worked up and down needs a grab at the place where that starts.
  // end() is called after every drag.
  // With `inside`, el is a panel that redraws itself, and only the drawings in it that match that selector answer. Each
  // function then also gets the number of the drawing among those. A drawing that is no SVG needs the class workable.
  function on(el, { drag, tap, grab, end, inside }) {
    let live = null, k = 0; el.classList.add(inside ? 'direct-in' : 'direct'); if (drag) el.classList.add('drags'); watch.observe(el);
    const find = t => { if (!inside) return true; const f = t.closest && t.closest(inside), i = f ? [...el.querySelectorAll(inside)].indexOf(f) : -1; if (i >= 0) k = i; return i >= 0; };
    const spot = e => at(inside ? el.querySelectorAll(inside)[k] || el : el, e);
    const begin = e => { live.moved = true; el.classList.add('held', 'touched'); el.setPointerCapture(live.id); live.follow(spot(e), e, k); };
    // A tap that leaves the drawing as it was brings the ring back, so that the reader sees where to take hold.
    const ring = was => setTimeout(() => { if (!live && el.innerHTML === was) { el.classList.remove('touched', 'seen'); el.getBoundingClientRect(); el.classList.add('seen'); } }, 150);
    const done = () => { const was = live; live = null; el.classList.remove('held'); if (was.moved && end) end(); };
    el.addEventListener('pointerdown', e => {
      if (e.button > 0 || !e.isPrimary || !find(e.target)) return;
      if (live) done();   // the last pointer went away without a word, as a finger can when the page takes it over
      const was = el.innerHTML, p = spot(e), held = e.pointerType !== 'touch' || !!(grab && grab(p, e, k)), follow = drag && drag(p, e, k); if (!follow && !tap) return;
      live = { id: e.pointerId, x: e.clientX, y: e.clientY, follow, held, moved: false, down: e, was };
      if (follow && !tap && held && e.pointerType !== 'touch') begin(e);
    });
    el.addEventListener('pointermove', e => {
      if (!live || e.pointerId !== live.id) return;
      const x = Math.abs(e.clientX - live.x), y = Math.abs(e.clientY - live.y);
      if (live.moved) live.follow(spot(e), e, k); else if (live.follow && Math.hypot(x, y) >= SLOP && (live.held || x > y)) begin(e);
    });
    el.addEventListener('pointerup', e => {
      if (!live || e.pointerId !== live.id) return;
      const near = Math.hypot(e.clientX - live.x, e.clientY - live.y) < 2 * SLOP, was = live.was;
      if (!live.moved && near) { el.classList.add('touched'); if (tap) tap(spot(e), e, k); else begin(e); }
      done(); if (near) ring(was);
    });
    el.addEventListener('pointercancel', e => { if (live && e.pointerId === live.id) done(); });
    // A finger that takes hold must first be kept from scrolling. A drawing that redraws itself before that loses the finger to the page.
    if (grab) el.addEventListener('touchstart', e => {
      if (e.touches.length !== 1 || !e.cancelable || !find(e.target) || !grab(spot(e.touches[0]), e, k)) return;
      e.preventDefault(); if (live && live.held && live.follow && !tap && !live.moved) begin(live.down);
    }, { passive: false });
  }
  // Gives a slider a new value, as if it had been moved by hand.
  function set(input, v) { if (!Number.isFinite(v)) return; const was = input.value; input.value = v; if (input.value !== was) input.dispatchEvent(new Event('input', { bubbles: true })); }
  // Moves a slider from its picture. Either pick(point) gives the value, or spot(value) gives the place of the mark that the
  // slider moves, with null for a direction that does not count, and the value with the closest mark is taken.
  function slide(el, input, { spot, pick, grab, tap, when, end }) {
    function find(p) {
      const lo = +input.min, hi = +input.max, step = +input.step || (hi - lo) / 1000, n = Math.round((hi - lo) / step), many = Math.min(n, 400); let best = null, near = Infinity;
      const see = i => { const v = lo + step * i, q = spot(v), d = q ? Math.hypot(q[0] === null ? 0 : q[0] - p[0], q[1] === null ? 0 : q[1] - p[1]) : Infinity; if (d < near) { near = d; best = i; } };
      for (let k = 0; k <= many; k++) see(Math.round(n * k / many)); if (best === null) return NaN;
      const wide = Math.ceil(n / many), mid = best; if (wide > 1) for (let i = Math.max(0, mid - wide); i <= Math.min(n, mid + wide); i++) see(i); return lo + step * best;
    }
    on(el, { grab, tap, end, drag: (p, e) => when && !when(p, e) ? null : q => set(input, pick ? pick(q) : find(q)) });
  }
  // Turns a slider like a dial, from where it stands. A drag across `wide` units runs through all its values.
  function turn(el, input, { wide, tap, end }) { on(el, { tap, end, drag: ([x]) => { const from = +input.value; return q => set(input, from + (q[0] - x) / wide * (input.max - input.min)); } }); }
  // The closest of some items, each with a place `at`.
  const nearest = (items, p, reach = Infinity) => items.reduce((b, it) => { const d = Math.hypot(it.at[0] - p[0], it.at[1] - p[1]); return d < b.d ? { d, it } : b; }, { d: reach, it: null }).it;
  // A ring that shows where to take hold. It goes away at the first touch.
  const grip = (p, r = 17) => `<circle class="grip" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}"/>`;
  // How far a point is from the segment between two others.
  const gap = (p, a, b) => { const u = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1]) / (u[0] ** 2 + u[1] ** 2 || 1))); return Math.hypot(p[0] - a[0] - t * u[0], p[1] - a[1] - t * u[1]); };
  return { at, on, set, slide, turn, nearest, grip, gap };
})();
