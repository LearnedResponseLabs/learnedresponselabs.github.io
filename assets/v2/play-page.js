// The Play page and the pages of the tours: marks for the pictures that this browser has tried and the goals it has reached, the choice of a kind, a random picture,
// and on a tour's page the stop to go on with. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const root = new URL('../../', document.currentScript.src), all = s => [...document.querySelectorAll(s)], $ = s => document.querySelector(s), page = a => new URL(a.href).pathname.slice(root.pathname.length);
  const read = key => { try { return new Set(JSON.parse(localStorage.getItem(key)) || []); } catch { return new Set(); } }, write = (key, s) => { try { localStorage.setItem(key, JSON.stringify([...s])); } catch { /* a private window */ } };
  const tiles = all('.tile'), stops = all('.stops a'), groups = all('.kind'), chips = all('.chips button'), tours = all('.tour'), any = $('#any'), walk = tiles.filter(t => !t.closest('#tools')), go = $('#go'), clear = $('#clear'), missed = $('#left'), legend = $('#marks');
  for (const t of tiles) if (!walk.includes(t)) t.addEventListener('click', () => write('tried', read('tried').add(page(t))));
  const marks = () => {
    const s = read('tried'), r = read('reached'), left = walk.filter(t => !s.has(page(t))), from = left.length ? left : walk;
    for (const t of [...tiles, ...stops]) { const p = page(t); t.classList.toggle('reached', r.has(p)); t.classList.toggle('tried', s.has(p) && !r.has(p)); }
    for (const t of tours) { const p = t.dataset.pages.split(' '), k = p.filter(x => s.has(x) || r.has(x)).length; t.querySelector('.n').textContent = k ? `${k} of ${p.length} stops tried` : `${p.length} stops`; }
    if (any) any.href = new URL(page(from[Math.floor(Math.random() * from.length)]) + '?tour=any', root).href;
    if (clear) clear.hidden = !s.size && !r.size;
    if (go) { const k = stops.findIndex(a => !s.has(page(a)) && !r.has(page(a))); go.textContent = k > 0 ? `Next: stop ${k + 1} →` : k ? 'Go through it again →' : 'Start at the first stop →'; go.href = stops[Math.max(k, 0)].href; }
    if (legend) legend.hidden = !stops.some(a => s.has(page(a)) || r.has(page(a)));
    if (missed) {   // at the end of a tour: the stops whose picture was not touched, unless it was none or all
      const L = stops.filter(a => !s.has(page(a)) && !r.has(page(a))); missed.hidden = !L.length || L.length === stops.length;
      missed.replaceChildren('Not tried yet:', ...L.map(a => { const e = document.createElement('a'), k = stops.indexOf(a) + 1; e.href = a.href; e.textContent = k; e.title = a.querySelector('b').textContent; e.setAttribute('aria-label', `Stop ${k}: ${e.title}`); return e; }));
    }
  };
  if (clear) clear.onclick = e => { const key = e.currentTarget.matches(':focus-visible'); write('tried', new Set()); write('reached', new Set()); marks(); if (key) any.focus(); };   // the button goes away, so the keyboard moves on
  // On a phone a kind shows its first six pictures and a button for the rest.
  for (const g of groups) { const n = g.querySelectorAll('.tile').length; if (n < 9) continue; g.classList.add('short'); const b = document.createElement('button'); b.type = 'button'; b.className = 'btn rest'; b.textContent = `All ${n} pictures`; b.onclick = () => { g.classList.remove('short'); g.querySelectorAll('.tile')[6].focus({ preventScroll: true }); }; g.append(b); }
  const show = k => { const on = groups.some(g => g.id === k); for (const b of chips) b.setAttribute('aria-pressed', String(b.value === (on ? k : ''))); for (const g of groups) { g.hidden = on && g.id !== k; if (on && g.id === k) g.classList.remove('short'); } };
  for (const b of chips) b.onclick = () => { history.replaceState(null, '', b.value ? '#' + b.value : location.pathname); show(b.value); };
  addEventListener('hashchange', () => show(location.hash.slice(1))); addEventListener('pageshow', marks); show(location.hash.slice(1)); marks();
  const done = $('#done'); if (done && new URLSearchParams(location.search).has('done')) { done.hidden = false; go.parentElement.remove(); }
})();
