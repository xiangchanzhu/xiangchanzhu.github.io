(() => {
  const root = document.documentElement;
  const zh = root.lang.startsWith('zh');
  const get = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const filters = get('.filters');
  const {q, topic, year} = filters.elements;
  const tabs = all('[data-type]');
  const topics = all('[data-filter]');
  const more = get('.more');
  const results = get('.results');
  const lang = get('.language');
  const params = new URLSearchParams(location.search);
  const limit = 9;
  let type = tabs.find(button => button.dataset.type === params.get('type'))?.dataset.type || 'all';
  let expanded = params.has('show');
  const normalize = value => value.toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'')
    .replace(/[φϕ]/g,'phi').replaceAll('σ','sigma').replace(/[^\p{L}\d]+/gu,' ').trim();
  const items = all('.paper').map(row => {
    const linkText = [...row.querySelectorAll('.paper-links a')].map(a => a.href).join(' ');
    const category = topics.find(a => a.dataset.filter === row.dataset.topic).textContent;
    return {row, text:normalize(row.textContent + ' ' + category + ' ' + linkText).replaceAll(' ','')};
  });
  for (const field of [q, topic, year]) {
    field.value = params.get(field.name) || '';
    if (field.selectedIndex === -1) field.selectedIndex = 0;
  }
  function updateLanguageLink() {
    const url = new URL(lang.getAttribute('href'), location.href);
    const args = new URLSearchParams();
    if (type !== 'all') args.set('type',type);
    for (const field of [q,topic,year]) if (field.value) args.set(field.name,field.value);
    if (expanded) args.set('show','all');
    url.search = args;
    url.hash = location.hash;
    lang.href = url.href;
  }
  function show() {
    const words = normalize(q.value).split(' ');
    const filtering = !!(q.value.trim() || topic.value || year.value || type !== 'all');
    let count = 0;
    for (const {row, text} of items) {
      const match = (!topic.value || row.dataset.topic === topic.value ||
        (topic.value === 'analysis' && text.includes('dirichletform')))
        && (!year.value || row.dataset.year === year.value)
        && (type === 'all' || type === row.dataset.status)
        && words.every(word => text.includes(word));
      if (match) count++;
      row.hidden = !match || (!filtering && !expanded && count > limit);
    }
    for (const btn of tabs) btn.setAttribute('aria-pressed', btn.dataset.type === type);
    for (const a of topics) a.classList.toggle('active',a.dataset.filter === topic.value);
    more.hidden = filtering || expanded || count <= limit;
    results.hidden = !filtering;
    results.firstElementChild.textContent = zh ? (count ? `找到 ${count} 篇论文` : '未找到匹配的论文')
      : (count ? `${count} ${count === 1 ? 'paper' : 'papers'} found` : 'No matching papers');
    updateLanguageLink();
  }
  function clear() {
    filters.reset();
    type = 'all';
    expanded = false;
  }
  filters.addEventListener('input',show);
  filters.addEventListener('submit',e => { e.preventDefault(); show(); });
  results.querySelector('button').onclick = () => { clear(); show(); q.focus({preventScroll:true}); };
  for (const btn of tabs) btn.onclick = () => {
    type = btn.dataset.type;
    if (type === 'all') expanded = true;
    show();
  };
  for (const a of topics) a.onclick = () => { clear(); topic.value = a.dataset.filter; show(); };
  more.onclick = () => {
    expanded = true;
    show();
    items[limit].row.querySelector('a').focus({preventScroll:true});
  };

  const menu = get('.menu-button');
  const links = all('#sections a');
  function closeMenu() { menu.setAttribute('aria-expanded','false'); }
  menu.hidden = false;
  menu.onclick = () => menu.setAttribute('aria-expanded',menu.getAttribute('aria-expanded') !== 'true');
  document.addEventListener('click',e => { if (!e.target.closest('.menu-button')) closeMenu(); });
  document.addEventListener('focusin',e => { if (!e.target.closest('nav')) closeMenu(); });
  document.addEventListener('keydown',e => {
    if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menu.focus();
    }
  });
  function markActive() {
    // Desktop has parallel sections in the two columns. Respect explicit navigation.
    const id = links.some(a => a.hash === location.hash) ? location.hash : '#about';
    for (const a of links) {
      if (a.hash === id) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
    updateLanguageLink();
  }
  window.addEventListener('hashchange',markActive);
  window.addEventListener('pageshow',show);
  root.classList.add('js');
  show();
  markActive();
})();
