// The Play page: ticks for the pictures that this browser has tried, the choice of a kind, and a random picture. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const all = s => [...document.querySelectorAll(s)], $ = s => document.querySelector(s), page = a => a.getAttribute('href').split('?')[0];
  const read = () => { try { return new Set(JSON.parse(localStorage.getItem('tried')) || []); } catch { return new Set(); } }, write = s => { try { localStorage.setItem('tried', JSON.stringify([...s])); } catch { /* a private window */ } };
  const tiles = all('.tile'), groups = all('.kind'), chips = all('.chips button'), tours = all('.tour'), any = $('#any'), walk = tiles.filter(t => !t.closest('#tools'));
  for (const t of walk) t.href = `${page(t)}?tour=${t.closest('.kind').id}`;   // from here a picture opens as a walk through its kind
  for (const t of tiles) if (!walk.includes(t)) t.addEventListener('click', () => write(read().add(page(t))));
  const ticks = () => {
    const s = read(), left = walk.filter(t => !s.has(page(t))), from = left.length ? left : walk;
    for (const t of tiles) t.classList.toggle('tried', s.has(page(t)));
    for (const t of tours) { const p = t.dataset.pages.split(' '), k = p.filter(x => s.has(x)).length; t.querySelector('.n').textContent = k ? `${k} of ${p.length} tried` : `${p.length} pictures`; t.querySelector('i').textContent = k === p.length ? 'Again →' : 'Start →'; }
    any.href = page(from[Math.floor(Math.random() * from.length)]) + '?tour=any'; $('#clear').hidden = !s.size;
  };
  $('#clear').onclick = e => { const key = e.currentTarget.matches(':focus-visible'); write(new Set()); ticks(); if (key) any.focus(); };   // the button goes away, so the keyboard moves on
  const show = k => { const on = groups.some(g => g.id === k); for (const b of chips) b.setAttribute('aria-pressed', String(b.value === (on ? k : ''))); for (const g of groups) g.hidden = on && g.id !== k; };
  for (const b of chips) b.onclick = () => { history.replaceState(null, '', b.value ? '#' + b.value : location.pathname); show(b.value); };
  addEventListener('hashchange', () => show(location.hash.slice(1))); addEventListener('pageshow', ticks); show(location.hash.slice(1)); ticks();
  // After a tour: a line that names it, and the next one that still has a picture to try.
  const k = tours.findIndex(t => t.dataset.tour === new URLSearchParams(location.search).get('done')); if (k < 0) return;
  const s = read(), name = t => t.querySelector('b').textContent, open = [...tours.slice(k + 1), ...tours.slice(0, k)].find(t => t.dataset.pages.split(' ').some(p => !s.has(p))), done = $('#done');
  done.textContent = `That was “${name(tours[k])}”. `; if (open) { const a = document.createElement('a'); a.href = open.href; a.textContent = `Next: ${name(open)} →`; done.append(a); } else done.append('Choose any tour to go around again.'); done.hidden = false;
})();
