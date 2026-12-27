// The goal of a picture: a line beside the drawing says what to try, and the page notices when it is reached. SPDX-License-Identifier: Apache-2.0
// <p class="goal" data-hit="RULE" data-on="SELECTOR" data-need="SELECTOR" data-won="WORDS"> holds it. The rule reads the picture's own status line, or the element
// data-on names: a plain pattern; "a && b", both were seen; "a >> b", first a, then b; "~a", the words inside the drawing.
// data-on may name several elements: their words are read in the order of the page, with " | " between them.
// data-need is a setting that the goal's words ask for and the line does not name: an element like this has to be there at that moment.
// What the goal asks for has to stand on the line for half a second: a picture on its way to another state often passes the right one.
const Goal = (() => {
  'use strict';
  // met(line) counts what a line says and tells whether the goal is reached. met.near(line) only asks whether it says something that is still missing.
  const rule = text => {
    const any = text.includes(' && '), left = text.split(any ? ' && ' : ' >> ').map(x => new RegExp(x.replace(/^~/, '')));
    const here = s => left.filter((r, i) => (any || !i) && r.test(s)), met = s => { for (const r of here(s)) left.splice(left.indexOf(r), 1); return !left.length; };
    met.near = s => here(s).length > 0; return met;
  };
  // The same at rest. first is the line before the first touch: it may count as one of several steps. After that ask at every change, with the time in milliseconds. The answer is how long
  // the line still has to stand: 0 when the goal is reached, and Infinity while it says nothing that counts. No line counts twice.
  const rest = (text, first, ms = 500) => {
    const met = rule(text); let since = -1, old = null; if (/ && | >> /.test(text)) met(old = first);
    return (s, now) => {
      if (s === old || !met.near(s)) { since = -1; return Infinity; }
      if (since < 0) since = now;
      if (now < since + ms) return since + ms - now;
      since = -1; old = s; return met(s) ? 0 : Infinity;
    };
  };
  // The words of an element, with a space for a line break.
  const words = e => { const c = e.cloneNode(true); for (const b of c.querySelectorAll('br')) b.replaceWith(' '); return c.textContent.replace(/\s+/g, ' ').trim(); };
  return { rule, rest, words };
})();
if (typeof module !== 'undefined') module.exports = Goal;
else (() => {
  'use strict';
  // A drag that starts in a drawing selects no words. Safari would select those that it passes outside. This works on every page that loads this script, with or without a goal.
  let held = false; const hold = e => { held = e.type === 'pointerdown' && !!(e.target.closest && e.target.closest('svg,canvas,.js-plotly-plot')); };
  for (const e of ['pointerdown', 'pointerup', 'pointercancel']) addEventListener(e, hold, true);
  addEventListener('selectstart', e => { if (held) e.preventDefault(); }, true);
  const goal = document.querySelector('.goal[data-hit]'), pic = document.querySelector('[data-do]'); if (!goal || !pic) return;
  const { hit, on, need, won } = goal.dataset, inside = hit[0] === '~', out = on ? [...document.querySelectorAll(on)] : [pic.querySelector(inside ? 'svg' : '.say output')].filter(Boolean); if (!out.length) return console.warn('no status line for the goal');
  // A page with tabs: the goal belongs to one of them.
  const tab = goal.dataset.tab, here = () => { const e = tab && document.querySelector(tab); goal.classList.toggle('away', !!e && e.getAttribute('aria-selected') !== 'true' && !e.hasAttribute('aria-current')); };
  if (tab) { here(); for (const e of ['click', 'keyup', 'hashchange', 'load']) addEventListener(e, () => setTimeout(here, 60)); }
  // The line, as far as it counts: with the goal on show, with the setting it needs, and within a few seconds of the reader's own touch. A slow turn that comes by the goal does not reach it.
  let seen = null, last = 0, later = 0;
  const words = () => inside ? [...out[0].querySelectorAll('text')].map(t => t.textContent).join(' | ') : out.map(Goal.words).join(' | ');
  const line = () => performance.now() - last < 12500 && !goal.classList.contains('away') && (!need || document.querySelector(need)) ? words() : '';
  const look = () => { clearTimeout(later); const left = seen(line(), performance.now()); if (!left) done(); else if (left < Infinity) later = setTimeout(look, left + 5); }, watch = new MutationObserver(look);
  const touch = e => {
    if (e.key === 'Tab' || e.key === 'Shift' || e.type === 'pointermove' && !e.buttons) return; last = performance.now();
    if (!seen) { seen = Goal.rest(hit, line()); for (const e of out) watch.observe(e, { childList: true, characterData: true, subtree: true }); }
  };
  for (const box of [pic, ...document.querySelectorAll('[data-keep]')]) for (const e of ['pointerdown', 'pointermove', 'pointerup', 'keydown', 'input', 'click']) box.addEventListener(e, touch, { capture: true, passive: true });
  function done() {
    watch.disconnect(); clearTimeout(later); goal.classList.add('done'); goal.querySelector('b').textContent = '✓ Done';
    const say = document.querySelector('.won'); if (say) say.textContent = won; pic.dispatchEvent(new CustomEvent('reached', { bubbles: true }));
  }
})();
