/* Keep the grouped catalogue usable without scripting or a network request. */
(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const full = get('static-papers'), finder = get('finder');
  const search = get('query'), series = get('series-filter'), sort = get('sort');
  const form = finder.querySelector('form');
  const pageSize = 10;
  const fold = s => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/[’']/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const alphabetic = s => fold(s).replace(/^(a|an|the) /, '');
  const element = (tag, name, text) => {
    const node = document.createElement(tag);
    if (name) node.className = name;
    if (text) node.textContent = text;
    return node;
  };
  const format = new Intl.DateTimeFormat('en-US', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'
  });
  const index = JSON.parse(get('catalogue-index').textContent);
  const rows = [], groups = [];
  for (const block of full.querySelectorAll('.block')) {
    const heading = block.querySelector('h2');
    const name = heading.textContent.trim(), link = heading.querySelector('a');
    const key = link ? new URL(link.href).pathname.split('/').pop().replace(/\.html$/, '') : 'single';
    const items = block.querySelectorAll('[data-paper]');
    groups.push({name, key, size: items.length});
    for (const row of items) {
      const id = row.dataset.paper;
      if (!index[id]) return;
      const [date, keywords] = index[id];
      const title = row.querySelector('.what'), question = row.querySelector('.asks');
      const info = row.querySelector('.desc'), links = [...info.querySelectorAll('a')];
      const pdf = links.find(a => a.textContent.trim() === 'PDF');
      const zenodo = links.find(a => a.hostname === 'doi.org');
      const pages = info.textContent.match(/\b\d+ pages?\b/);
      if (!pdf || !zenodo || !pages || !title || !question) return;
      const doi = zenodo.pathname.slice(1);
      const terms = fold([title.textContent, question.textContent, name, ...keywords, doi].join(' '));
      rows.push({id, name, key, link, title, question, date, pages: pages[0], pdf, zenodo,
        doi, extras: links.filter(a => a !== pdf), terms, alpha: alphabetic(title.textContent)});
    }
  }
  if (!rows.length || rows.length !== Object.keys(index).length) return;
  groups.sort((a, b) => (a.key === 'single') - (b.key === 'single') ||
    alphabetic(a.name).localeCompare(alphabetic(b.name), 'en'));
  for (const g of groups) series.add(new Option(g.name + ' (' + g.size + ')', g.key));

  function article(row) {
    const item = element('article', 'result');
    item.dataset.id = row.id;
    const body = element('div', 'result-body'), meta = element('div', 'result-meta');
    const date = element('time', '', format.format(new Date(row.date + 'T00:00:00Z')));
    date.dateTime = row.date;
    meta.append(row.link ? row.link.cloneNode(true) : element('span', '', 'Single paper'),
      date, element('span', '', row.pages));
    const heading = element('h3');
    heading.append(row.title.cloneNode(true));
    const question = element('p');
    question.append(row.question.cloneNode(true));
    body.append(meta, heading, question);
    const controls = element('div', 'result-actions'), pdf = row.pdf.cloneNode(true);
    pdf.className = 'btn primary';
    pdf.setAttribute('aria-label', 'PDF for ' + row.title.textContent + ' (opens in a new tab)');
    controls.append(pdf);
    item.append(body, controls);
    const files = element('div', 'extra-files');
    files.id = 'files-' + row.id;
    files.hidden = true;
    const toggle = element('button', 'more-files', 'More +');
    toggle.type = 'button';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', files.id);
    toggle.setAttribute('aria-label', 'More files and links for ' + row.title.textContent);
    toggle.addEventListener('click', () => {
      files.hidden = !files.hidden;
      toggle.setAttribute('aria-expanded', String(!files.hidden));
      toggle.textContent = files.hidden ? 'More +' : 'Less −';
      toggle.setAttribute('aria-label', (files.hidden ? 'More files and links for ' : 'Less detail for ') + row.title.textContent);
    });
    for (const source of row.extras) {
      const link = source.cloneNode(true);
      if (source === row.zenodo) link.textContent = 'Zenodo · ' + row.doi;
      files.append(link);
    }
    controls.append(toggle);
    item.append(files);
    return item;
  }

  let page = 1;
  function remember(push) {
    const u = new URL(location.href);
    const fields = {q: search.value.trim(), series: series.value,
      sort: sort.value === 'new' ? '' : sort.value, page: page === 1 ? '' : page};
    for (const [key, value] of Object.entries(fields)) {
      if (value) u.searchParams.set(key, value);
      else u.searchParams.delete(key);
    }
    // A downloaded file or a sandboxed viewer may forbid history updates.
    if (u.href !== location.href && /^https?:$/.test(u.protocol)) {
      try { history[push ? 'pushState' : 'replaceState'](null, '', u); } catch {}
    }
  }
  function render() {
    const words = fold(search.value.trim().replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/i, '')).split(' ').filter(Boolean);
    const hits = rows.filter(r => (!series.value || r.key === series.value) &&
      words.every(word => r.terms.includes(word)));
    if (sort.value !== 'catalogue') hits.sort((a, b) =>
      (sort.value === 'new' && b.date.localeCompare(a.date)) || a.alpha.localeCompare(b.alpha, 'en'));
    const total = hits.length;
    page = Math.max(1, Math.min(page, Math.ceil(total / pageSize)));
    const start = (page - 1) * pageSize, end = Math.min(total, start + pageSize);
    const shown = hits.slice(start, end).map(article);
    if (!total) shown.push(element('p', 'empty', 'No matching papers. Try fewer words or reset the filters.'));
    get('matches').replaceChildren(...shown);
    get('count').textContent = (total === rows.length ? total : total + ' of ' + rows.length) + ' papers';
    get('prev').disabled = page === 1;
    get('next').disabled = end === total;
    get('range').textContent = total ? (start + 1) + '–' + end + ' of ' + total : '';
    get('paging').hidden = total <= pageSize;
  }
  function restore() {
    const params = new URLSearchParams(location.search);
    search.value = (params.get('q') || '').slice(0, search.maxLength);
    for (const control of [series, sort]) {
      control.value = params.get(control.name);
      if (control.selectedIndex < 0) control.selectedIndex = 0;
    }
    const n = Number(params.get('page'));
    page = Number.isSafeInteger(n) && n > 0 ? n : 1;
    render();
  }
  function filter() {
    page = 1;
    render();
    remember(false);
  }
  function toList() {
    get('count').focus({preventScroll: true});
    get('found').scrollIntoView({block: 'start'});
  }
  function step(delta) {
    page += delta;
    render();
    remember(true);
    toList();
  }
  search.addEventListener('input', filter);
  series.addEventListener('change', filter);
  sort.addEventListener('change', filter);
  form.addEventListener('submit', e => { e.preventDefault(); filter(); toList(); });
  form.addEventListener('reset', e => {
    e.preventDefault();
    search.value = series.value = '';
    sort.value = 'new';
    filter();
    search.focus();
  });
  for (const button of finder.querySelectorAll('.suggestions button')) {
    button.addEventListener('click', () => {
      search.value = button.textContent;
      series.value = '';
      filter();
      toList();
    });
  }
  get('prev').addEventListener('click', () => step(-1));
  get('next').addEventListener('click', () => step(1));
  window.addEventListener('popstate', restore);
  restore();
  full.hidden = true;
  finder.hidden = false;
})();
