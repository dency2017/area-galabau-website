/* Projects: before/after slider, photo cards (rail on the landing page, grid on galerie.html) and the lightbox.
   Shared by index.html and galerie.html; every part only runs if its element is on the page. */
(()=>{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* Each photo exists twice: a pencil sketch (img/*-s.webp) and the photo (card size img/*-c.webp,
   full size img/*.webp in the lightbox); the
   finished photo, which gently fades in over the sketch. */
function photoScene(name,alt=''){
  return `<div class="scene"><img class="sk" src="img/${name}-s.webp" alt="" loading="lazy" decoding="async"><img class="real" src="img/${name}-c.webp" alt="${alt}" loading="lazy" decoding="async"></div>`;
}
const SIZE={p10:[1600,1548],hero:[4,3],p1:[4,3],p2:[3,4],p3:[4,3],p4:[3,4],p5:[4,3],p6:[3,4],p7:[4,3],p8:[3,4],p9:[3,4]};

/* ---------- before / after ---------- */
const ba=$('#ba');
if(ba){
ba.querySelector('.bot').innerHTML='<img draggable="false" src="img/ba-after.webp" srcset="img/ba-after-m.webp 900w, img/ba-after.webp 1698w" sizes="(max-width:820px) 100vw, 50vw" alt="Hoffläche nach dem Pflastern">';
ba.querySelector('.top').innerHTML='<img draggable="false" src="img/ba-before.webp" srcset="img/ba-before-m.webp 900w, img/ba-before.webp 1698w" sizes="(max-width:820px) 100vw, 50vw" alt="Hoffläche vor dem Pflastern, mit verdichtetem Schotterunterbau">';
const baIn=ba.querySelector('input');
const setX=v=>ba.style.setProperty('--x',v+'%');
baIn.addEventListener('input',()=>setX(baIn.value));
let baDrag=false,baTouched=false;const baMove=e=>{const r=ba.getBoundingClientRect();const v=clamp((e.clientX-r.left)/r.width,0,1)*100;setX(v.toFixed(2));baIn.value=v};
ba.addEventListener('pointerdown',e=>{if(e.button>0)return;if(e.pointerType==='mouse')e.preventDefault();baDrag=baTouched=true;ba.setPointerCapture(e.pointerId);baMove(e)});
ba.addEventListener('dragstart',e=>e.preventDefault());
ba.addEventListener('pointermove',e=>{if(baDrag)baMove(e)});
['pointerup','pointercancel'].forEach(t=>ba.addEventListener(t,()=>baDrag=false));
// gentle auto-demo the first time it comes into view
new IntersectionObserver((en,ob)=>{if(en[0].isIntersecting&&!reduce){ob.disconnect();let t0=null;
  const run=t=>{if(baTouched)return;t0??=t;const k=(t-t0)/2200;if(k>1){setX(50);baIn.value=50;return}setX((50+Math.sin(k*Math.PI*2)*28).toFixed(1));requestAnimationFrame(run)};requestAnimationFrame(run)}},{threshold:.5}).observe(ba);
}

/* ---------- projects gallery ---------- */
const CATS={terrasse:'Terrasse',pflaster:'Pflaster & Wege',garten:'Garten & Rasen',zaun:'Zaun',erde:'Erdarbeiten'};
const PROJ=[
  {t:'Terrasse mit Blockstufen-Sockel',c:'terrasse',img:'p7'},
  {t:'Hofpflaster am Bauernhaus',c:'pflaster',img:'p10'},
  {t:'Sichtschutzzaun, Hochbeete & Terrasse',c:'zaun',img:'hero'},
  {t:'Großformat-Terrasse mit Stufen',c:'terrasse',img:'p1'},
  {t:'Trittplatten im Kiesweg',c:'pflaster',img:'p5'},
  {t:'Naturstein-Blockstufen',c:'terrasse',img:'p2'},
  {t:'Rasen, Terrasse & Kiesstreifen',c:'garten',img:'p3'},
  {t:'Betonpflaster mit Sichtbetonstelen',c:'pflaster',img:'p8'},
  {t:'Rollrasen & Terrassenzugang',c:'garten',img:'p6'},
  {t:'Rasenkante mit Kiesbeet',c:'garten',img:'p4'},
  {t:'Unterbau & Natursteinmauer',c:'erde',img:'p9'},
];
const grid=$('#grid'),tabs=$('#tabs');
if(grid){
// landing page: data-limit = only the first n photos (the rest is on galerie.html)
const LIMIT=+grid.dataset.limit||PROJ.length;
const counts=PROJ.reduce((a,p)=>(a[p.c]=(a[p.c]||0)+1,a),{});
if(tabs)tabs.innerHTML=`<button class="tab act" data-c="all" role="tab">Alle<sup>${PROJ.length}</sup></button>`+Object.entries(CATS).map(([k,v])=>`<button class="tab" data-c="${k}" role="tab">${v}<sup>${counts[k]||0}</sup></button>`).join('');
grid.innerHTML=PROJ.slice(0,LIMIT).map((p,i)=>`<button class="card" data-i="${i}" data-c="${p.c}" aria-label="${p.t} ansehen"><div class="ph">${photoScene(p.img,p.t)}</div><div class="cap"><div><b>${p.t}</b><small>${CATS[p.c]}</small></div><i>→</i></div></button>`).join('');
// each card "builds" itself when it scrolls into view
const cardIO=new IntersectionObserver(en=>en.forEach(e=>{if(e.isIntersecting){const s=e.target.querySelector('.scene');s.classList.add('anim');setTimeout(()=>s.classList.add('on'),150);cardIO.unobserve(e.target)}}),{threshold:.55});
$$('.card').forEach(c=>cardIO.observe(c));
let filt='all';
const bar=$('#railBar'),rP=$('#rP'),rN=$('#rN');
function railUI(){if(!bar)return;const max=grid.scrollWidth-grid.clientWidth,k=max>0?grid.scrollLeft/max:0,vis=max>0?grid.clientWidth/grid.scrollWidth:1;
  bar.style.width=(vis*100)+'%';bar.style.transform=`translateX(${(k*(1/vis-1)*100).toFixed(2)}%)`;rP.disabled=grid.scrollLeft<4;rN.disabled=grid.scrollLeft>max-4}
grid.addEventListener('scroll',()=>requestAnimationFrame(railUI),{passive:true});addEventListener('resize',railUI);
const cardW=()=>{const c=grid.querySelector('.card:not(.gone)');return c?c.getBoundingClientRect().width+parseFloat(getComputedStyle(grid).columnGap||16):300};
if(rP){rP.onclick=()=>grid.scrollBy({left:-cardW(),behavior:'smooth'});rN.onclick=()=>grid.scrollBy({left:cardW(),behavior:'smooth'})}
// mouse drag-to-scroll on desktop (touch uses native swiping)
let dx=null,sl=0,moved=0;
grid.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||!grid.classList.contains('rail'))return;dx=e.clientX;sl=grid.scrollLeft;moved=0});
addEventListener('pointermove',e=>{if(dx===null)return;const d=e.clientX-dx;moved=Math.max(moved,Math.abs(d));if(moved>5)grid.classList.add('dragging');grid.scrollLeft=sl-d});
addEventListener('pointerup',()=>{if(dx===null)return;dx=null;if(grid.classList.contains('dragging')){const w=cardW(),t=Math.round(grid.scrollLeft/w)*w;grid.classList.remove('dragging');grid.scrollTo({left:t,behavior:'smooth'})}});
if(tabs)tabs.addEventListener('click',e=>{const b=e.target.closest('.tab');if(!b)return;filt=b.dataset.c;
  $$('.tab').forEach(t=>t.classList.toggle('act',t===b));b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});
  $$('.card').forEach(c=>{const show=filt==='all'||c.dataset.c===filt;c.classList.toggle('gone',!show);if(show){c.classList.add('in')}});
  grid.scrollTo({left:0});railUI()});
// ?k=terrasse opens a category directly (links from the landing page)
const k0=new URLSearchParams(location.search).get('k');if(tabs&&k0)tabs.querySelector(`[data-c="${k0}"]`)?.click();
railUI();

/* lightbox – native swipe between full photos */
const lb=$('#lb'),lbTrack=$('#lbTrack');let lbList=[];
const visible=()=>$$('.card:not(.gone)').map(c=>+c.dataset.i);
function lbInfo(){const k=Math.round(lbTrack.scrollLeft/lbTrack.clientWidth),p=PROJ[lbList[k]];if(!p)return;
  $('#lbT').textContent=p.t;$('#lbC').textContent=CATS[p.c];$('#lbN').textContent=`${k+1} / ${lbList.length}`}
function openLb(i){lbList=visible();
  lbTrack.innerHTML=lbList.map(j=>`<div class="lb-slide"><img src="img/${PROJ[j].img}.webp" alt="${PROJ[j].t}" loading="lazy" decoding="async" draggable="false"></div>`).join('');
  lb.classList.add('is-open');document.body.style.overflow='hidden';
  lbTrack.scrollTo({left:lbList.indexOf(i)*lbTrack.clientWidth,behavior:'instant'});lbInfo();$('#lbX').focus({preventScroll:true})}
const closeLb=()=>{lb.classList.remove('is-open');document.body.style.overflow=''};
const step=d=>lbTrack.scrollBy({left:d*lbTrack.clientWidth,behavior:'smooth'});
lbTrack.addEventListener('scroll',()=>requestAnimationFrame(lbInfo),{passive:true});
grid.addEventListener('click',e=>{if(moved>5)return;const c=e.target.closest('.card');if(c)openLb(+c.dataset.i)});
$('#lbX').onclick=closeLb;$('#lbP').onclick=()=>step(-1);$('#lbNx').onclick=()=>step(1);
lbTrack.addEventListener('click',e=>{if(e.target.classList.contains('lb-slide'))closeLb()});
}
addEventListener('keydown',e=>{if(!lb||!lb.classList.contains('is-open'))return;if(e.key==='Escape')closeLb();if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)});


})();
