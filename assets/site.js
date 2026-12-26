(() => {
  const root = document.documentElement;
  const zh = root.lang.startsWith('zh');
  const get = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const filters = get('.filters');
  const q = filters.elements.q;
  const results = get('.results');
  const lang = get('.language');
  const archives = get('.webinar-nav details');
  q.value = new URLSearchParams(location.search).get('q') || '';
  const normalize = value => value.toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'')
    .replace(/[φϕ]/g,'phi').replaceAll('σ','sigma').replace(/[^\p{L}\d]+/gu,' ').trim();
  const items = all('.paper').map(row => {
    const linkText = [...row.querySelectorAll('.paper-links a')].map(a => a.href).join(' ');
    return {row, text:normalize(row.textContent + ' ' + linkText).replaceAll(' ','')};
  });
  function updateLanguageLink() {
    const url = new URL(lang.href);
    url.search = q.value ? new URLSearchParams({q:q.value}) : '';
    url.hash = location.hash;
    lang.href = url.href;
  }
  function show() {
    const words = normalize(q.value).split(' ');
    let count = 0;
    for (const {row, text} of items) {
      row.hidden = !words.every(word => text.includes(word));
      if (!row.hidden) count++;
    }
    results.hidden = !q.value.trim();
    results.firstElementChild.textContent = zh ? (count ? `找到 ${count} 篇论文` : '未找到匹配的论文')
      : (count ? `${count} ${count === 1 ? 'paper' : 'papers'} found` : 'No matching papers');
    updateLanguageLink();
  }
  filters.addEventListener('input',show);
  filters.addEventListener('submit',e => { e.preventDefault(); show(); });
  results.querySelector('button').onclick = () => {
    q.value = '';
    show();
    q.focus({preventScroll:true});
  };

  const menu = get('.menu-button');
  const links = all('#sections a');
  function closeMenu() { menu.setAttribute('aria-expanded','false'); }
  menu.hidden = false;
  menu.onclick = () => menu.setAttribute('aria-expanded',menu.getAttribute('aria-expanded') !== 'true');
  document.addEventListener('click',e => {
    if (!menu.contains(e.target)) closeMenu();
    if (!archives.contains(e.target) || e.target.closest('a')) archives.open = false;
  });
  document.addEventListener('focusin',e => {
    if (!e.target.closest('nav')) closeMenu();
    if (!archives.contains(e.target)) archives.open = false;
  });
  document.addEventListener('keydown',e => {
    if (e.key !== 'Escape') return;
    if (archives.open) {
      archives.open = false;
      archives.querySelector('summary').focus();
    }
    if (menu.getAttribute('aria-expanded') === 'true') {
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
