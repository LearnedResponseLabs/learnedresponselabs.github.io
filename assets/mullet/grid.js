// The eight by eight table of designs. A tap on a square names its two flags and counts the steps between them.
// SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const grid = document.querySelector('.matrix'), cells = [...grid.querySelectorAll('span:not(.axis-label)')], say = document.getElementById('design-say'), steps = ['', 'one step', 'two steps', 'three steps', 'four steps', 'five steps', 'six steps', 'seven steps'];
  function show(e) {
    const n = cells.indexOf(document.elementFromPoint(e.clientX, e.clientY)); if (n < 0) return; const i = Math.floor(n / 8), j = n % 8, ahead = (j - i + 8) % 8;
    cells.forEach((c, k) => { const s = (k % 8 - i + 8) % 8; c.classList.toggle('on', k === n); c.classList.toggle('way', Math.floor(k / 8) === i && s > 0 && s < ahead); });
    say.innerHTML = !ahead ? `Both reports from flag ${i}. The count leaves out equal flags.` : `Critical points at flag ${i}, walls at flag ${j}. That is <b>${steps[ahead]} forward</b>, so ${ahead === 5 ? '<b>four planes</b> fit both reports.' : 'only <b>one plane</b> fits both reports.'}`;
  }
  Direct.on(grid, { drag: () => (p, e) => show(e) });
})();
