import { readFileSync, writeFileSync } from 'node:fs';
import { waves } from './waves.mjs';

const file = path => new URL('../' + path, import.meta.url);
const papers = JSON.parse(readFileSync(file('publications.json'), 'utf8'));
const homepage = 'https://xiangchanzhu.github.io/';
const amss = 'http://homepage.amss.ac.cn/research/homePage/97bae54f3b944ea2a59439c2698a070a/myHomePage.html';
const anderson = 'https://github.com/Humanize-Math/Humanize-Anderson';
const webinar = 'https://math.bit.edu.cn/en/Research/Seminars/5c36b861c2724cb49e55e3f7db3f7902.htm';
const archive = [
  'xsbg/62f6b2ccae6b42a6ac3128d613bf564b',
  'xsbg/f7af27f6b4e64c799b2047c1636e2324',
  'xsbg/da8f6186fb5f4b5fa71298fecd1797e1',
  'xsbg/9013d82d3df543ae8737b13db97ebf76',
  'kyxs/xsbg/5d6f3f77f0e247d8a2068492ff3b5e5d',
  'kyxs/xsbg/3f5809dd6633420e9645f656b10f2e26'
];
const email = 'zhuxiangchan@amss.ac.cn';
const owner = 'Xiangchan Zhu';
const authorNames = paper => paper.authors.split(',').map(name => name.trim());
papers.sort((a, b) => b.year - a.year);
const ids = new Set();
for (const p of papers) {
  if (!p.title || !authorNames(p).includes(owner) || !Number.isInteger(p.year) ||
      !['preprint', 'published'].includes(p.status) ||
      !(p.doi || p.arxiv || p.url) || (p.url && !p.url.startsWith('https://'))) throw Error('Invalid entry: ' + p.title);
  for (const id of [p.doi, p.arxiv].filter(Boolean)) {
    if (ids.has(id)) throw Error('Duplicate identifier: ' + id);
    ids.add(id);
  }
}
const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const drawings = {
  out: '<path d="M5 19 19 5M6 5h13v13"/>',
  up: '<path d="M5 12l7-7 7 7M12 5v15"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  mail: '<rect x="2" y="4.5" width="20" height="15" rx="2.5"/><path d="m3 6 9 7 9-7"/>',
  globe: '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M2.5 12h19"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7.5 2.5V7m9-4.5V7M3 10h18m-13 4h1m3 0h1m3 0h1m-9 3.5h1m3 0h1"/>',
  search: '<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  reset: '<path d="M3 4v6h6M3.3 10a9 9 0 1 1 1.8 8"/>',
  project: '<path d="m12 2 9.2 5v10L12 22l-9.2-5V7L12 2ZM3 7l9 5 9-5M12 12v10M7.4 4.5l9.1 5v5L12 17l-4.5-2.5v-5l9.1-5"/>',
  school: '<path d="m1 9 11-5 11 5-11 5L1 9Zm4 2v6c5 3.5 9 3.5 14 0v-6m3-1v6"/>',
  job: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M8 7V5q0-2 2-2h4q2 0 2 2v2M2 12q10 3 20 0m-10 1v3"/>',
  book: '<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Zm0 0v14"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>'
};
const icon = name => `<svg aria-hidden="true" class="icon ${name}" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${drawings[name]}</svg>`;
const external = (href,label) => `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${label}${icon('out')}</a>`;

function render(zh) {
  const t = (en, cn) => zh ? cn : en;
  const lang = t('en','zh-Hans');
  const label = {
    about: t('About', '个人简介'), projects: t('Projects','研究项目'), publications: t('Publications','学术论文'),
    education: t('Education','教育经历'), appointments: t('Appointments','工作经历'),
    editorial: t('Editorial Service','期刊编委')
  };
  const nav = Object.entries(label).map(([id,name]) =>
    `<a href="#${id}"${id === 'about' ? ' aria-current="location"' : ''}>${name}</a>`).join('\n      ');
  const pastWebinars = archive.map((path,i) =>
    `<a href="https://math.bit.edu.cn/${path}.htm" target="_blank" rel="noopener noreferrer" aria-label="${t('Stochastic Webinar','随机分析研讨会')} ${2020 + i}">${2020 + i}</a>`
  ).reverse().join(' ');
  const education = [
    [t('Oct 2010 – Mar 2012','2010.10 – 2012.03'), t('Ph.D. in Mathematics','数学博士'), t('Bielefeld University, Germany','德国比勒菲尔德大学'), t('Advisor · Michael Röckner','导师 · Michael Röckner')],
    [t('Sep 2007 – Jul 2012','2007.09 – 2012.07'), t('Ph.D. in Probability and Mathematical Statistics','概率论与数理统计博士'), t('Peking University','北京大学'), t('Advisor · Zhi-Ming Ma','导师 · 马志明')],
    [t('Sep 2003 – Jul 2007','2003.09 – 2007.07'), t('B.S. in Mathematics and Applied Mathematics','数学与应用数学学士'),t('Sichuan University','四川大学')]
  ];
  const institute = t('Institute of Applied Mathematics, AMSS, Chinese Academy of Sciences','中国科学院数学与系统科学研究院应用数学研究所');
  const bjtu = t('Beijing Jiaotong University','北京交通大学理学院');
  const jobs = [
    [t('Jan 2021 – Present','2021.01 – 至今'), t('Professor','研究员'), institute],
    [t('Oct 2019 – Dec 2020','2019.10 – 2020.12'), t('Associate Professor','副研究员'), institute],
    [t('Mar 2016 – Apr 2020','2016.03 – 2020.04'), t('Junior Professor (W1)','W1 教授'), t('Bielefeld University, Germany','德国比勒菲尔德大学')],
    [t('Jan 2016 – Sep 2019','2016.01 – 2019.09'), t('Associate Professor','副教授'), bjtu],
    [t('May 2014 – Dec 2015','2014.05 – 2015.12'), t('Lecturer','讲师'), bjtu],
    [t('Jun 2012 – May 2014','2012.06 – 2014.05'), t('Postdoctoral Researcher','博士后'), bjtu]
  ];
  const editorial = [
    [t('Since 2024','2024 年起'), t('Potential Analysis','《Potential Analysis》'), t('Editorial Board Member','编委')],
    [t('From 2027','2027 年起'), t('Acta Mathematicae Applicatae Sinica','《应用数学学报》（中英文版）'), t('Editorial Board Member, Chinese and English editions','编委')]
  ];
  function timeline(items) {
    return `<ol class="timeline">${items.map(([date,role,school,extra]) => `
        <li><span class="date">${date}</span><strong>${role}</strong>${school}${extra ? `<small>${extra}</small>` : ''}</li>`).join('')}
      </ol>`;
  }
  function paper(p) {
    const collaborators = authorNames(p).filter(name => name !== owner);
    const names = esc(collaborators.join(t(', ', '、')));
    const byline = collaborators.length ? `<p class="authors">${t('with ' + names, '与 ' + names + ' 合作')}</p>` : '';
    const preprint = p.status === 'preprint';
    const arxiv = 'https://arxiv.org/abs/' + p.arxiv;
    const doi = 'https://doi.org/' + p.doi;
    const href = p.doi ? doi : (p.arxiv ? arxiv : p.url);
    const links = [];
    if (p.doi) links.push(external(doi, t('Journal','期刊')));
    if (p.arxiv) links.push(external(arxiv,'arXiv:' + p.arxiv));
    if (p.url && !p.doi) links.push(external(p.url,t('Article','原文')));
    return `
        <li class="paper">
          <span class="year">${p.year}</span>
          <div>
            <h3 lang="en"><a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(p.title)}</a></h3>
            ${byline}${preprint ? '' : `
            <p class="journal" lang="en">${esc(p.venue)} (${p.year})</p>`}
            <div class="paper-links">${preprint ? `<span>${t('Preprint','预印本')}</span>` : ''}${links.join(' ')}</div>
          </div>
        </li>`;
  }
  const title = t('Xiangchan Zhu (朱湘禅) | Institute of Applied Mathematics, AMSS, CAS','朱湘禅 Xiangchan Zhu | 中国科学院数学与系统科学研究院应用数学研究所');
  const description = t('Xiangchan Zhu, Professor at the Institute of Applied Mathematics, Chinese Academy of Sciences. Research in SPDEs, stochastic analysis and mathematical physics.','朱湘禅，中国科学院数学与系统科学研究院应用数学研究所研究员。主要研究方向为随机偏微分方程、随机分析与数学物理。');
  const url = homepage + t('', 'zh.html');
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <meta name="author" content="Xiangchan Zhu">
  <meta name="theme-color" content="#103556">
  <link rel="canonical" href="${url}">
  <link rel="alternate" hreflang="en" href="${homepage}">
  <link rel="alternate" hreflang="zh-Hans" href="${homepage}zh.html">
  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="assets/site.css?v=4">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${url}">
  <meta property="og:type" content="profile">
  <meta property="og:image" content="${homepage}assets/xiangchan-zhu.webp">
  <script defer src="assets/site.js?v=2"></script>
</head>
<body id="top">
<a class="skip" href="#about">${t('Skip to content','跳到正文')}</a>
<header class="profile">
  <div class="portrait"><img src="assets/xiangchan-zhu.webp" width="178" height="178" alt="${t('Xiangchan Zhu','朱湘禅')}" fetchpriority="high"></div>
  <div class="identity">
    <h1><span lang="en">Xiangchan Zhu</span> <span lang="zh-Hans">朱湘禅</span></h1>
    <p class="position">${t('Professor <span>·</span> Institute of Applied Mathematics','研究员 <span>·</span> 应用数学研究所')}</p>
    <p class="affiliation">${t('Academy of Mathematics and Systems Science, Chinese Academy of Sciences','中国科学院数学与系统科学研究院')}</p>
    <div class="links">
      <a class="email" href="mailto:${email}">${icon('mail')}${email}</a>
      <div class="profiles">
        ${external('https://scholar.google.com/scholar?q=author%3A%22Xiangchan+Zhu%22', t('Google Scholar','谷歌学术'))}
        ${external('https://arxiv.org/search/?query=Zhu%2C+Xiangchan&searchtype=author&order=-announced_date_first', 'arXiv')}
        ${external(amss,t('AMSS','数学院主页'))}
      </div>
    </div>
  </div>
</header>
<nav aria-label="${t('Main navigation','主导航')}">
  <button type="button" class="menu-button" aria-expanded="false" aria-controls="sections" hidden>${icon('menu')}${t('Menu','导航')}</button>
  <div id="sections">
      ${nav}
  </div>
  <div class="extras">
    <div class="webinar-nav">
      ${external(webinar,icon('calendar') + t('<span><span class="webinar-prefix">Stochastic </span>Webinar 2026</span>','<span>2026 <span class="webinar-prefix">随机分析</span>研讨会</span>'))}
      <details>
        <summary>${t('Archive','往期')}${icon('down')}</summary>
        <div class="archive">${pastWebinars}</div>
      </details>
    </div>
    <a class="language" href="${t('zh.html','index.html')}" lang="${t('zh-Hans','en')}" hreflang="${t('zh-Hans','en')}">${icon('globe')}${t('中文','English')}</a>
  </div>
</nav>
<main>
  <section id="about" class="panel">
    <h2>${label.about}</h2>
    <p>${t('My research focuses on stochastic partial differential equations (SPDEs), stochastic analysis and mathematical physics. I currently work on SPDEs with singular noise, stochastic quantization, quantum many-body systems and stochastic fluid equations.','我的主要研究方向是随机偏微分方程（SPDEs）、随机分析和数学物理。目前，我研究带奇异噪声的随机偏微分方程、随机量子化、量子多体系统和随机流体方程。')}</p>
  </section>
  <section id="projects" class="panel side">
    <h2>${icon('project')}${label.projects}</h2>
    <h3 lang="en">${external(anderson,'Humanize Anderson (4D)')}</h3>
    <p>${t('Two preliminary manuscripts and their Lean 4 formalizations for the four-dimensional elliptic Anderson model.','项目提供两篇关于四维椭圆型 Anderson 模型的论文初稿及相应的 Lean 4 形式化证明。')}</p>
  </section>
  <section id="publications" class="panel">
    <div class="publication-header">
      <h2>${label.publications}</h2>
      <form class="filters enhanced" role="search">
        <label>${icon('search')}<input type="search" name="q" placeholder="${t('Title, author, journal or year','搜索标题、作者、期刊或年份')}" aria-label="${t('Search publications','搜索论文')}"></label>
      </form>
    </div>
    <div class="results" hidden><span role="status" aria-live="polite"></span><button type="button">${icon('reset')}${t('Clear search','清空搜索')}</button></div>
    <ol class="papers" role="list">${papers.map(paper).join('')}
    </ol>
  </section>
  <aside class="panel side">
    <section id="education">
      <h2>${icon('school')}${label.education}</h2>
      ${timeline(education)}
    </section>
    <section id="appointments">
      <h2>${icon('job')}${t('Academic Appointments','工作经历')}</h2>
      ${timeline(jobs)}
    </section>
    <section id="editorial">
      <h2>${icon('book')}${label.editorial}</h2>
      ${timeline(editorial)}
    </section>
    <section id="webinar">
      <h2>${icon('calendar')}${t('Stochastic Webinar','随机分析研讨会')}</h2>
      <p>${t('I co-organize the Webinar on Stochastic Analysis.','我与合作者共同组织随机分析线上研讨会。')}</p>
      <p>${external(webinar,t('2026 seminar schedule','2026 年研讨会日程'))}</p>
      <div class="archive">${pastWebinars}</div>
    </section>
  </aside>
</main>
<footer><span>© 2026 ${t('Xiangchan Zhu','朱湘禅')} <span>·</span> GitHub Pages</span><a href="#top">${t('Back to top','返回顶部')} ${icon('up')}</a></footer>
</body>
</html>
`;
}
writeFileSync(file('index.html'), render(false));
writeFileSync(file('zh.html'), render(true));
writeFileSync(file('assets/waves.svg'), waves());
console.log(`Generated both pages with ${papers.length} papers.`);
