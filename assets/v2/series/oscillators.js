// The eight oscillators of the first example, worked by hand. Oscillator i has velocity (1/8) Σ sin(θj − θi) over its links,
// the rule of the papers without noise. Turning one hand by an angle a gives each linked neighbor the starting velocity sin(a)/8.
// SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const svg = document.querySelector('.oscillators svg'); if (!svg) return;
  const at = [[208, 143], [70, 67], [219, 34], [351, 73], [344, 218], [198, 251], [62, 217], [95, 144]], n = at.length;
  const tag = [[0, 43], [0, -30], [28, 5], [0, -30], [0, 43], [28, 5], [0, 43], [-28, 5]], own = [[0, 43], [0, -30], [0, 43], [0, 43], [0, 43], [0, -30], [0, 43], [0, 43]];
  const links = [[0, 2], [0, 4], [0, 7], [1, 2], [1, 7], [1, 5], [2, 3], [2, 4], [3, 4], [4, 5], [5, 6], [5, 7], [6, 7], [3, 7]];
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), say = document.createElement('span'), cap = svg.parentElement.querySelector('figcaption');
  let who = 0, turn = Math.PI / 2, now = null, frame = 0;
  const linked = i => links.some(l => l.includes(i) && l.includes(who)) && i !== who;
  const angle = i => now ? now[i] : i === who ? turn : 0;
  const quarter = () => Math.abs(Math.abs(turn) - Math.PI / 2) < 1e-6;
  const speed = () => { const v = Math.sin(turn) / n, s = v < -5e-5 ? '−' : ''; return quarter() ? s + '1/8' : s + Math.abs(v).toFixed(3); };
  function draw() {
    const wide = (a, b) => a === who || b === who;
    svg.innerHTML = [...links].sort((x, y) => wide(...x) - wide(...y)).map(([a, b]) => `<path d="M${at[a]}L${at[b]}" fill="none" stroke="var(--${wide(a, b) ? 'accent' : 'rule'})" stroke-width="${wide(a, b) ? 3 : 2}"/>`).join('') +
      at.map((p, i) => {
        const c = `var(--${i === who ? 'inverse' : linked(i) ? 'accent' : 'muted'})`, a = angle(i), t = (i === who ? own : tag)[i], deg = Math.round(turn * 180 / Math.PI);
        const word = i === who ? (quarter() ? 'Quarter turn' : String(deg).replace('-', '−') + '°') : linked(i) ? speed() : '0';
        return `<g transform="translate(${p})" stroke="${c}" data-i="${i}" tabindex="0" role="button" aria-label="Oscillator ${i + 1}${i === who ? ', turned ' + deg + ' degrees' : ', starting velocity ' + word}. Press to give it a quarter turn."><circle r="22" fill="var(--surface)" stroke-width="2"/><path d="M0,0L${(15 * Math.cos(a)).toFixed(1)},${(-15 * Math.sin(a)).toFixed(1)}" stroke-width="3.5" stroke-linecap="round"/><circle r="3" fill="${c}"/><text x="${t[0]}" y="${t[1]}" text-anchor="${t[0] > 0 ? 'start' : t[0] < 0 ? 'end' : 'middle'}" fill="${c}" stroke="var(--bg)" stroke-width="4" style="paint-order:stroke" font-size="16" font-weight="550">${word}</text></g>`;
      }).join('') + Direct.grip(at[who], 27);
    const links_ = links.filter(l => l.includes(who)).length;
    say.innerHTML = now ? 'Each hand is pulled toward the hands it is linked to, until they all agree.' :
      quarter() ? `Turn any hand, then let go. After a quarter turn, each blue neighbor starts with velocity ${speed()}, before noise is added. The others start at zero.` :
      `Turned by ${String(Math.round(turn * 180 / Math.PI)).replace('-', '−')}°, it gives each of its ${links_} neighbors the starting velocity ${speed()}. The others start at zero.`;
  }
  // Let the oscillators run. One second on the screen is three units of time, so they settle in a few seconds.
  function release() {
    cancelAnimationFrame(frame); if (calm.matches) return;
    let last = 0, spent = 0; now = at.map((_, i) => i === who ? turn : 0);
    const step = t => {
      const dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t; spent += dt;
      for (let k = 0; k < 10; k++) { const v = now.map((x, i) => links.reduce((s, [a, b]) => s + (a === i ? Math.sin(now[b] - x) : b === i ? Math.sin(now[a] - x) : 0), 0) / n); now = now.map((x, i) => x + v[i] * dt * .3); }
      draw(); if (spent < 7) frame = requestAnimationFrame(step); else frame = 0;
    };
    frame = requestAnimationFrame(step);
  }
  const pose = (i, a) => { cancelAnimationFrame(frame); frame = 0; now = null; who = i; turn = a; draw(); };
  const near = p => Direct.nearest(at.map((q, i) => ({ at: q, i })), p).i;
  Direct.on(svg, {
    grab: p => !!Direct.nearest(at.map(q => ({ at: q })), p, 36),
    drag: p => { const i = near(p); return q => { let a = Math.atan2(at[i][1] - q[1], q[0] - at[i][0]); const s = Math.PI / 2 * Math.round(a / (Math.PI / 2)); if (Math.abs(a - s) < .07) a = s; if (Math.hypot(q[0] - at[i][0], q[1] - at[i][1]) > 7) pose(i, a); }; },
    tap: p => { pose(near(p), Math.PI / 2); release(); },
    end: release
  });
  svg.addEventListener('keydown', e => { const t = e.target.closest('[data-i]'); if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const i = Number(t.dataset.i); pose(i, Math.PI / 2); release(); svg.querySelector(`[data-i="${i}"]`).focus({ preventScroll: true }); } });
  svg.setAttribute('role', 'group'); svg.setAttribute('aria-label', 'Eight linked oscillators. Turn one hand and its linked neighbors start to move.');
  if (cap) { const more = cap.querySelector('a'); cap.replaceChildren(Object.assign(document.createElement('b'), { textContent: 'One reset, eight oscillators.' }), ' ', say, ' ', ...(more ? [more] : [])); }
  draw();
})();
