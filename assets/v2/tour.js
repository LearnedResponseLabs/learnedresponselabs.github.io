// Leads a reader from picture to picture. A page opened with ?tour=ID stays as it is and gets two things: below the site's header the way through the tour,
// and at the foot of the window a bar with the next stop. ID is a tour or a kind from pictures.json, or "any" for one picture after another in random order.
// On every visit the script remembers in the reader's own browser which pictures they have tried and which goals they have reached, for the ticks.
// SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const root = new URL('../../', document.currentScript.src), html = document.documentElement, pic = document.querySelector('[data-do]'), id = new URLSearchParams(location.search).get('tour');
  const here = location.pathname.slice(root.pathname.length).replace(/(^|\/)$/, '$1index.html').replace(/(\.html)?$/, '.html'), plain = () => html.classList.remove('touring', 'tour', 'walk', 'tour-ready');
  if (!pic) return plain();
  const art = pic.querySelector(':scope > svg'); if (art) art.style.setProperty('--tall', art.viewBox.baseVal.height);   // on a low window the drawing may shrink to nine tenths of this
  const read = (box, key) => { try { return new Set(JSON.parse(box().getItem(key)) || []); } catch { return new Set(); } }, write = (box, key, set) => { try { box().setItem(key, JSON.stringify([...set])); } catch { /* a private window */ } };
  const kept = () => localStorage, visit = () => sessionStorage, tried = () => read(kept, 'tried'), reached = () => read(kept, 'reached');
  let noted = false, count = () => {};
  for (const e of ['pointerdown', 'keydown']) pic.addEventListener(e, v => { if (noted || v.key === 'Tab' || v.key === 'Shift') return; noted = true; write(kept, 'tried', tried().add(here)); count(); }, true);
  document.addEventListener('reached', () => { write(kept, 'reached', reached().add(here)); count(true); });
  // A drawing whose program did not arrive: a still of it, if the page has one, and a way to try again. Every drawing is there before its page has loaded.
  const make = (tag, cls, inner) => { const e = document.createElement(tag); e.className = cls; e.innerHTML = inner; return e; }, lost = () => {
    if (pic.querySelector('svg *, canvas')) return;
    const note = make('p', 'pic-lost', `This picture did not load. <a href="">Try again</a>${pic.querySelector('noscript')?.textContent.match(/<img[^>]*>/)?.[0] ?? ''}`); pic.hidden ? pic.before(note) : pic.prepend(note);
  };
  document.addEventListener('DOMContentLoaded', () => setTimeout(() => requestAnimationFrame(() => setTimeout(lost, 500)), 1000));   // a tab in the background waits until it is seen
  if (!html.classList.contains('touring')) return;

  const menu = [...document.querySelectorAll('header.site .tabs a')], mark = (to, from) => { from?.removeAttribute('aria-current'); to?.setAttribute('aria-current', 'page'); };
  const text = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const late = new AbortController(); setTimeout(() => late.abort(), 8000);   // no list by then: the page is just a page
  fetch(new URL('pictures.json', root), { signal: late.signal }).then(r => r.json()).then(d => {
    const P = d.pictures, walk = P.filter(p => p.kind !== 'tools'), me = P.find(p => p.page === here), tour = d.tours.find(t => t.id === id), kind = d.kinds.find(k => k.id === id), any = id === 'any';
    const stops = tour ? tour.stops.map(s => P.find(p => p.id === s)) : kind ? walk.filter(p => p.kind === id) : any ? walk : [], n = stops.length, i = stops.indexOf(me), head = document.querySelector('header.site'); if (i < 0 || !head) return plain();
    const to = p => new URL(p.page + '?tour=' + id, root).href, at = f => new URL(f, root).href, last = tour && i === n - 1, list = at(tour ? tour.page : kind ? 'play.html#' + id : 'play.html'), name = tour ? tour.name : kind ? kind.name : 'Surprise me';
    let next = last ? null : stops[(i + 1) % n];
    if (any) {   // a picture that was neither tried before nor shown on this visit, as long as there is one
      const shown = read(visit, 'shown').add(here), seen = tried(), rest = walk.filter(p => p !== me), fresh = rest.filter(p => !shown.has(p.page) && !seen.has(p.page)), from = fresh.length ? fresh : rest;
      write(visit, 'shown', fresh.length ? shown : new Set([here])); next = from[Math.floor(Math.random() * from.length)];
    }
    const place = tour ? `Stop ${i + 1} of ${n}` : kind ? `Picture ${i + 1} of ${n}` : '', on = last ? list + '?done' : to(next), more = last ? 'Finish the tour' : tour ? 'Next stop' : any ? 'Another picture' : 'Next picture', what = last ? 'Look back, or choose another one' : next.ask;

    const strip = make('nav', 'tour-strip', `<p class="tour-name"><span>${tour ? 'Tour' : any ? 'Random walk' : 'Walk'}</span> <a href="${list}">${text(name)}</a></p>`
      + (tour ? `<ol>${stops.map((p, k) => `<li><a href="${to(p)}"${k === i ? ' aria-current="step"' : ''} data-page="${p.page}" title="${text(p.ask)}"></a></li>`).join('')}</ol>` : `<p class="tour-count">${place}</p>`)
      + `<button type="button">Leave<span> the ${tour ? 'tour' : 'walk'}</span></button>` + (tour ? `<p class="tour-why"><b>${place}</b> <span>${text(tour.why[me.id])}</span></p>` : ''));
    const bar = make('nav', 'tour-bar', (any ? '' : `<a class="back" href="${tour && !i ? list : to(stops[(i + n - 1) % n])}"><b aria-hidden="true">←</b><span>${tour && !i ? 'All stops' : 'Back'}</span></a>`)
      + `<p><b>${place || text(name)}</b><span>${text(me.ask)}</span></p><a class="next" href="${on}"><span><small>${more}</small><span>${text(what)}</span></span><b aria-hidden="true">→</b></a>`);
    strip.setAttribute('aria-label', `${tour ? 'Tour' : 'Walk'}: ${name}`); bar.setAttribute('aria-label', 'Back and next');
    const old = document.querySelector('a.next-pic'), link = old?.cloneNode(true);   // the link under the picture leads the same way
    if (link) { link.href = on; link.querySelector('small').textContent = more; const w = link.querySelector('span').lastChild, im = link.querySelector('img'); w.textContent = what; if (next && im) { im.removeAttribute('width'); im.removeAttribute('height'); im.src = at(next.thumb); } else im?.remove(); }

    count = won => {
      const t = tried(), r = reached();
      strip.querySelectorAll('ol a').forEach((a, k) => { const done = r.has(a.dataset.page), seen = t.has(a.dataset.page); a.className = done ? 'done' : seen ? 'seen' : ''; a.textContent = done && k !== i ? '✓' : k + 1; a.setAttribute('aria-label', `Stop ${k + 1}: ${stops[k].ask}${done ? ' Done.' : ''}`); });
      if (any) strip.querySelector('.tour-count').textContent = `${walk.filter(p => t.has(p.page)).length} of ${n} pictures tried`;
      if (won) bar.classList.add('done');
    };
    if (!parseFloat(getComputedStyle(document.body).paddingLeft)) strip.style.paddingInline = 'max(16px, calc(50vw - 540px))', strip.style.maxWidth = 'none';   // pages without a margin of their own
    count(); head.after(strip); document.body.append(bar); old?.replaceWith(link); html.classList.add('tour-ready');
    const was = menu.find(a => a.hasAttribute('aria-current')), play = menu.find(a => a.pathname.endsWith('/play.html')); mark(play, was);   // the menu says where the reader is: on the way that started at Play
    strip.querySelector('button').onclick = () => {   // the page stays, with everything the reader has done on it
      count = () => {}; strip.remove(); bar.remove(); link?.replaceWith(old); mark(was, play); plain(); history.replaceState(null, '', location.pathname + location.hash);
      const m = document.querySelector('main, h1'); if (m) { m.tabIndex = -1; m.focus({ preventScroll: true }); }
    };
    if (next) { const l = document.createElement('link'); l.rel = 'prefetch'; l.href = to(next); document.head.append(l); }
  }).catch(plain);
})();
