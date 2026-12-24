// Leads a reader from picture to picture. On a page opened with ?tour=ID only the picture shows, with what to do above it and a bar below that leads on.
// ID is a tour or a kind from pictures.json, or "any" for one picture after another in random order. On other visits this script only remembers which
// pictures the reader has tried, in their own browser, for the ticks on the Play page. SPDX-License-Identifier: Apache-2.0
(() => {
  'use strict';
  const root = new URL('../../', document.currentScript.src), html = document.documentElement, pic = document.querySelector('[data-do]'), id = new URLSearchParams(location.search).get('tour');
  const here = location.pathname.slice(root.pathname.length).replace(/(^|\/)$/, '$1index.html').replace(/(\.html)?$/, '.html'), plain = () => html.classList.remove('touring');
  if (!pic) return plain();
  const read = (box, key) => { try { return new Set(JSON.parse(box().getItem(key)) || []); } catch { return new Set(); } }, write = (box, key, set) => { try { box().setItem(key, JSON.stringify([...set])); } catch { /* a private window */ } };
  const kept = () => localStorage, visit = () => sessionStorage, tried = () => read(kept, 'tried');
  let noted = false, count = () => {};
  for (const e of ['pointerdown', 'keydown']) pic.addEventListener(e, v => { if (noted || v.key === 'Tab' || v.key === 'Shift') return; noted = true; write(kept, 'tried', tried().add(here)); count(); }, true);
  if (!html.classList.contains('touring')) return;

  // Everything goes but the picture, and what belongs to it.
  const stay = [pic, ...document.querySelectorAll('[data-keep]')];
  (function only(box) { for (const e of box.children) if (!stay.includes(e)) { const on = stay.some(s => e.contains(s)); e.classList.add(on ? 'tour-path' : 'tour-off'); if (on) only(e); } })(document.body);
  const make = (tag, cls, inner) => { const e = document.createElement(tag); e.className = cls; e.innerHTML = inner; return e; }, text = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  document.body.prepend(make('h1', 'tour-do', text(pic.dataset.do))); html.classList.add('tour-ready'); dispatchEvent(new Event('resize'));   // drawings that measure themselves look again

  // A drawing that did not arrive: the whole page comes back, with a still of it if the page has one, and a way to try again. Every drawing is there before its page has loaded.
  const lost = () => {
    if (pic.querySelector('svg *, canvas')) return; plain();
    const note = make('p', 'tour-lost', `This picture did not load. <a href="">Try again</a>${pic.querySelector('noscript')?.textContent.match(/<img[^>]*>/)?.[0] ?? ''}`); pic.prepend(note); note.scrollIntoView({ block: 'nearest' });
  };
  document.addEventListener('DOMContentLoaded', () => setTimeout(() => requestAnimationFrame(() => setTimeout(lost, 500)), 1000));   // a tab in the background waits until it is seen

  const late = new AbortController(); setTimeout(() => late.abort(), 8000);   // no list by then: the whole page comes back
  fetch(new URL('pictures.json', root), { signal: late.signal }).then(r => r.json()).then(d => {
    const P = d.pictures, walk = P.filter(p => p.kind !== 'tools'), me = P.find(p => p.page === here), tour = d.tours.find(t => t.id === id), kind = d.kinds.find(k => k.id === id), any = id === 'any';
    const stops = tour ? tour.stops.map(s => P.find(p => p.id === s)) : kind ? walk.filter(p => p.kind === id) : any ? walk : [], n = stops.length, i = stops.indexOf(me); if (i < 0) return plain();
    const to = (p, t = '?tour=' + id) => new URL(p.page + t, root).href, last = tour && i === n - 1, name = tour ? tour.name : kind ? kind.name : 'Surprise me';
    let next = last ? null : stops[(i + 1) % n]; const back = any || tour && !i ? null : stops[(i + n - 1) % n];
    if (any) {   // a picture that was neither tried before nor shown on this visit, as long as there is one
      const shown = read(visit, 'shown').add(here), seen = tried(), rest = walk.filter(p => p !== me), fresh = rest.filter(p => !shown.has(p.page) && !seen.has(p.page)), from = fresh.length ? fresh : rest;
      write(visit, 'shown', fresh.length ? shown : new Set([here])); next = from[Math.floor(Math.random() * from.length)];
    }
    const where = () => any ? `${walk.filter(p => tried().has(p.page)).length} of ${n} tried` : `${i + 1} of ${n}`, out = new URL('play.html', root).href;
    const bar = make('nav', 'tour-bar', `${back ? `<a class="back" href="${to(back)}" aria-label="Back">←</a>` : ''}<div class="where"><b>${text(name)}</b><span>${tour ? stops.map((_, k) => `<i${k === i ? ' class="now"' : k < i ? ' class="past"' : ''}></i>`).join('') : ''}<span>${where()}</span></span></div>`
      + `<a class="next" href="${last ? out + '?done=' + id : to(next)}"><span><small>${last ? 'Finish' : any ? 'Another' : 'Next'}</small><span>${last ? 'Choose another tour' : any ? 'Surprise me again' : text(next.do)}</span></span><b aria-hidden="true">→</b></a><a class="leave" href="${kind ? out + '#' + id : out}" aria-label="Leave the tour" title="Leave the tour">×</a>`);
    count = () => { bar.querySelector('.where span span').textContent = where(); };
    bar.setAttribute('aria-label', 'Tour: ' + name); document.title = `${me.do} · ${name}`;
    const about = me.page.startsWith('papers/') ? `The paper asks: ${text(me.question)}` : me.page.startsWith('series/') ? `${text(me.title)}. ${me.question === me.title ? '' : text(me.question)}` : `From “${text(me.title)}”.`;
    document.body.append(make('p', 'tour-more', `${about} <a href="${to(me, '')}">Read about it</a>`), bar);
    if (next) { const l = document.createElement('link'); l.rel = 'prefetch'; l.href = to(next); document.head.append(l); }
  }).catch(plain);
})();
