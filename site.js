const $ = s => document.querySelector(s);
let zh=false;
let p=profile;
const t=(en,cn)=>zh?(cn??en):en;
const icons = {
  mail:'M2 5h20v14H2z M2 6l10 8 10-8',
  scholar:'M1 9l11-6 11 6-11 6z M5 12v5q7 6 14 0v-5 M22 10v7',
  pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  github:'M9 22v-4c0-1 .4-1.6 1-2-4-.4-7-2-7-7 0-1.5.5-2.6 1.4-3.5C4 4 4 3 4.5 2q2 0 4 1.5a13 13 0 0 1 7 0Q18 2 19.5 2q.6 2 0 3.5A5 5 0 0 1 21 9c0 5-3 6.6-7 7 .7.5 1 1.5 1 2v4 M9 20c-6 1-4-3-7-3',
  download:'M12 2v13m-5-5 5 5 5-5 M3 15v6h18v-6',
  moon:'M21 14A9.5 9.5 0 0 1 10 3a9.6 9.6 0 1 0 11 11Z',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  pdf:'M5 2h9l5 5v15H5z M14 2v6h5 M9 13h6m-6 4h4',
  quote:'M3 6h7v7l-4 5H4l3-5H3z M14 6h7v7l-4 5h-2l3-5h-4z',
  down:'M6 9l6 6 6-6'
};
function icon(key){
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key]}"/></svg>`;
}
function news(open){
  $('#news').innerHTML=p.news.slice(0,open?p.news.length:4).map(([date,t])=>`<div class="item"><time>${date}</time><div>${t}</div></div>`).join('');
  $('#more').hidden=p.news.length<=4;
  $('#more').innerHTML=(open?t('Show less','收起'):t('View all','查看全部'))+icon('down');
  $('#more').setAttribute('aria-expanded',open);
}

$('#more').onclick=()=>news($('#more').getAttribute('aria-expanded')==='false');

function bibtex(a){
  const fields={
    title:'{'+a.title+'}', author:a.authors.join(' and '),
    ...(a.booktitle?{booktitle:a.booktitle}:{journal:a.venue}),
    series:a.series, volume:a.volume, url:a.paper,
    year:a.year, pages:a.pages?.replace('–','--'), doi:a.doi
  };
  const lines=Object.entries(fields).filter(([,v])=>v).map(([k,v])=>`  ${k} = {${v}}`);
  return `@${a.booktitle?'inproceedings':'article'}{${a.id}${a.year},\n${lines.join(',\n')}\n}`;
}
$('.switch').hidden=papers.every(a=>a.selected);
$('#papers').innerHTML=papers.map(a=>`
<article id="${a.id}" class="${a.image?'':'compact'}">
${a.image?`<img src="${a.image}" alt="">`:`<time>${a.year}</time>`}
<div><h3>${a.url||a.pdf||a.doi||a.project||a.paper?`<a href="${a.url||a.pdf||(a.doi?'https://doi.org/'+a.doi:a.project||a.paper)}" target="_blank" rel="noopener"></a>`:''}</h3>
<div class="authors">${a.authors.map(n=>n===p.name?'<strong>'+n+'</strong>':'<span>'+n+'</span>').join(', ')}</div>
<b>${a.venue}${a.image?' '+a.year:''}</b>${a.series?', PMLR':''}${a.volume?' '+a.volume:''}${a.pages?', '+a.pages:''} <span class="note"></span>
<span class="ranks"></span>
<div class="actions">
${a.project?`<a class="project" href="${a.project}" target="_blank" rel="noopener"></a>`:''}
${a.paper||a.doi?`<a class="paper" href="${a.paper||'https://doi.org/'+a.doi}" target="_blank" rel="noopener"></a>`:''}
${a.pdf?`<a href="${a.pdf}" target="_blank">${icon('pdf')}PDF</a>`:''}
${a.code?`<a class="code" href="${a.code}">${icon('github')}Code</a>`:''}
<button ${a.abstract?'':'hidden'} aria-expanded="false" data-target="abstract">Abstract ${icon('down')}</button>
<button aria-expanded="false" data-target="citation">${icon('quote')}BibTeX</button></div></div>
<div class="abstract" hidden></div>
<div class="citation" hidden><pre>${bibtex(a)}</pre><button>Copy BibTeX</button></div></article>`).join('');
function filter(all){
  document.querySelectorAll('.switch button').forEach((b,i)=>b.setAttribute('aria-pressed',Boolean(i)===all));
  papers.forEach(a=>$('#'+a.id).hidden=!all&&!a.selected);
}
filter(false);
function revealPaper(){
  const paper=papers.find(a=>'#'+a.id===location.hash);
  if(paper && $('#'+paper.id).hidden){
    filter(true);
    $('#'+paper.id).scrollIntoView();
  }
}
addEventListener('hashchange',revealPaper);
document.querySelectorAll('.switch button').forEach((b,i)=>b.onclick=()=>filter(Boolean(i)));
$('#papers').onclick=async e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.dataset.target){
    const box=b.closest('article').querySelector('.'+b.dataset.target);
    box.hidden=!box.hidden;
    b.setAttribute('aria-expanded',!box.hidden);
  }else{
    const pre=b.previousElementSibling;
    try{await navigator.clipboard.writeText(pre.textContent); b.textContent=t('Copied!','已复制！')}
    catch{window.getSelection().selectAllChildren(pre); b.textContent=t('Selected — copy manually','已选中，请手动复制')}
    setTimeout(()=>b.textContent=t('Copy BibTeX','复制 BibTeX'),2200);
  }
};
function render(){
  const name=zh && p.chinese?p.chinese:p.name;
  document.documentElement.lang=zh?'zh-CN':'en';
  const language=$('#language');
  language.lang=zh?'en':'zh-CN';
  language.textContent=t('中文','EN');
  language.setAttribute('aria-label',t('切换到中文','Switch to English'));
  $('#theme').setAttribute('aria-label',t('Dark mode','深色模式'));
  $('#menu').setAttribute('aria-label',t('Navigation','导航'));
  function labels(selector,en,cn){
    document.querySelectorAll(selector).forEach((el,i)=>el.textContent=t(en,cn)[i]);
  }
  labels('nav a',['Home','Publications','Projects','Education','CV ↗'],['首页','论文','项目','教育经历','简历 ↗']);
  labels('main h2',['About Me','Recent News','Publications','Projects','Education','Awards & Honors'],
    ['个人简介','近期动态','发表论文','科研项目','教育经历','荣誉与奖励']);
  $('#news').closest('section').hidden=!p.news.length;
  for(const [id,items] of Object.entries({publications:papers,projects:p.projects,experience:p.experience,awards:p.awards})){
    $('#'+id).hidden=!items.length;
    const link=$('nav a[href="#'+id+'"]');
    if(link)link.hidden=!items.length;
  }
  $('.cv').hidden=!p.cv;
  $('nav').hidden=!$('nav a:not([hidden]):not([href="#home"])');
  $('#menu').hidden=$('nav').hidden;
  labels('.switch button',['Selected','All'],['精选','全部']);
  news($('#more').getAttribute('aria-expanded')==='true');
  for(const paper of papers){
    const article=document.getElementById(paper.id);
    const heading=article.querySelector('h3');
    (heading.querySelector('a')||heading).textContent=t(paper.title,paper.titleZh);
    article.querySelector('.abstract').textContent=t(paper.abstract,paper.abstractZh);
    article.querySelector('.note').textContent=t(paper.note,paper.noteZh)||'';
    article.querySelector('.ranks').innerHTML=[
      paper.ccf && `<span class="ccf">CCF ${paper.ccf}</span>`,
      paper.jcr && `<span class="jcr">JCR ${paper.jcr}</span>`
    ].filter(Boolean).join('');
    article.querySelector('[data-target="abstract"]').innerHTML=t('Abstract','摘要')+' '+icon('down');
    article.querySelector('.citation button').textContent=t('Copy BibTeX','复制 BibTeX');
    if(paper.project)article.querySelector('.project').textContent=t('Project page ↗','项目主页 ↗');
    if(paper.paper||paper.doi)article.querySelector('.paper').textContent=t('Paper ↗','论文 ↗');
    if(paper.code)article.querySelector('.code').innerHTML=icon('github')+t('Code','代码');
  }
  document.title = name+' | '+p.university;
  $('.brand span').textContent=name;
  if(p.cv)$('.cv').href=p.cv;
  $('aside').innerHTML=`
  <img class="avatar" src="${p.photo}" alt="${name}">
  <h1>${name}</h1><div class="cn" lang="${t('zh','en')}">${t(p.chinese,p.name)}</div>
  <div>${p.role}</div><div>${p.university}</div>
  ${p.location?`<div class="location">${icon('pin')}${p.location}</div>`:''}
  <div class="contacts">
  <a href="mailto:${p.email}">${icon('mail')}${p.email}</a>
  <a href="${p.scholar}">${icon('scholar')}${t('Google Scholar','谷歌学术')}</a>
  <a href="${p.github}">${icon('github')}GitHub</a>
  </div>${p.cv?`<a class="download" download href="${p.cv}">${icon('download')}${t('Download CV','下载简历')}</a>`:''}`;
  $('#bio').innerHTML=p.bio.map(t=>`<p>${t}</p>`).join('');
  $('#topics').replaceChildren(...p.interests.map(topic=>{
    const tag=document.createElement('span');
    tag.textContent=topic;
    return tag;
  }));
  $('#projects').innerHTML=$('#projects h2').outerHTML+p.projects.map(([name,description,id])=>`<h3>${name}</h3><p>${description} <a href="#${id}">${t("Related paper","相关论文")} ↗</a></p>`).join('');
  for(const key of ['experience','awards']){
    $('#'+key).innerHTML=$('#'+key+' h2').outerHTML+p[key].map(([date,t,org])=>`<div class="row"><time>${date}</time><div><strong>${t}</strong>${org?'<br>'+org:''}</div></div>`).join('');
  }
  $('footer').innerHTML=`© ${new Date().getFullYear()} ${name}<a href="#home">${t("Back to top","返回顶部")} ↑</a>`;
}
render();
revealPaper();
$('#language').onclick=()=>{
  const anchor=[...document.querySelectorAll('article, main section')]
    .filter(el=>el.getBoundingClientRect().bottom>100)
    .sort((a,b)=>Math.abs(a.getBoundingClientRect().top-100)-Math.abs(b.getBoundingClientRect().top-100))[0];
  const top=anchor?.getBoundingClientRect().top;
  const atStart=scrollY===0;
  document.documentElement.style.overflowAnchor='none';
  zh=!zh;
  p=zh?{...profile,...profileZh}:profile;
  render();
  if(anchor && !atStart)scrollBy(0,anchor.getBoundingClientRect().top-top);
  document.documentElement.style.overflowAnchor='';
  highlight();
};
function theme(dark){
  document.body.classList.toggle('dark',dark);
  $('#theme').innerHTML=icon(dark?'sun':'moon');
  $('#theme').setAttribute('aria-pressed',dark);
}
theme(localStorage.getItem('theme')==='dark');
$('#theme').onclick=()=>{
  theme(!document.body.classList.contains('dark'));
  localStorage.setItem('theme',document.body.classList.contains('dark')?'dark':'light');
};
function menu(open){
  $('nav').classList.toggle('open',open);
  $('#menu').setAttribute('aria-expanded',open);
}
$('#menu').onclick=()=>menu(!$('nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
function highlight(){
  const links=[...document.querySelectorAll('nav a[href^="#"]:not([hidden])')];
  let active=links.filter(a=>$(a.hash).getBoundingClientRect().top<=125).pop();
  if(innerHeight+scrollY>=document.body.scrollHeight-2)active=links.at(-1);
  links.forEach(a=>a.classList.toggle('active',a===active));
}
addEventListener('scroll',highlight);
highlight();

