/* v29 — سلوك تطوير الصفحة الرئيسية: عدّاد الأنظمة، شارات التصنيف، شريط التقدّم، رقم الإصدار */
(()=>{'use strict';
 const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
 const CAT={reports:'التقارير',licenses:'الامتثال',projects:'التنفيذ',cases:'القانونية',contracts:'العقارات','daily-work':'الإنتاجية',correspondence:'المراسلات',violations:'المخالفات',shomoos:'الأمن',utilities:'المرافق'};
 const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.classList.contains('reduce-motion');

 function systemsCount(){return $$('#approvedSystemsGrid .system-card').length}
 function countUp(el,to){
  if(reduce||!to){el.textContent=to;return}
  const t0=performance.now(),d=900;
  (function step(t){const k=Math.min(1,(t-t0)/d),e=1-Math.pow(1-k,3);el.textContent=Math.round(to*e);if(k<1)requestAnimationFrame(step)})(t0);
 }
 function liveCounts(){
  const n=systemsCount();if(!n)return;
  const b=$$('.v28-quick-stats .stat').find(s=>/أنظمة تشغيلية/.test(s.textContent))?.querySelector('b');
  if(b&&b.dataset.v29!==String(n)){b.dataset.v29=String(n);countUp(b,n)}
  const a=$$('.home-attention span').find(s=>/أنظمة تشغيلية/.test(s.textContent));
  if(a)a.textContent=n+' أنظمة تشغيلية';
 }
 function chips(){
  $$('#approvedSystemsGrid .system-card').forEach(c=>{
   if(c.querySelector('.v29-chip'))return;
   const t=CAT[c.dataset.appId];if(!t)return;
   const s=document.createElement('span');s.className='v29-chip';s.textContent=t;c.appendChild(s);
  });
 }
 async function version(){
  try{
   const r=await fetch('./version.json',{cache:'no-store'});if(!r.ok)return;
   const v=(await r.json()).version;if(!v)return;
   document.querySelectorAll('[data-v29-version]').forEach(n=>n.textContent='الإصدار '+v);
  }catch(_){}
 }
 /* شريط التقدّم + العودة للأعلى */
 function scrollUI(){
  const bar=document.createElement('div');bar.id='v29Progress';document.body.appendChild(bar);
  const top=document.createElement('button');top.id='v29Top';top.type='button';top.setAttribute('aria-label','العودة للأعلى');
  top.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 14 6-6 6 6"/></svg>';
  top.addEventListener('click',()=>window.scrollTo({top:0,behavior:reduce?'auto':'smooth'}));document.body.appendChild(top);
  let ticking=false;
  function upd(){ticking=false;const h=document.documentElement.scrollHeight-innerHeight,y=scrollY;bar.style.transform='scaleX('+(h>0?Math.min(1,y/h):0)+')';top.classList.toggle('show',y>700)}
  addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(upd)}},{passive:true});upd();
 }
 function boot(){
  scrollUI();liveCounts();chips();version();
  // البطاقات قد تُرسم/تُفلتر لاحقاً بحسب الصلاحية
  const g=$('#approvedSystemsGrid');
  if(g)new MutationObserver(()=>{chips();liveCounts()}).observe(g,{childList:true});
  setTimeout(()=>{chips();liveCounts()},1500);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();

/* ====================== تطوير الأقسام: النبذة، الاختصاصات، العناوين، المعرض ====================== */
(()=>{'use strict';
 const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
 const P={
  cert:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M7 9h10M7 13h4"/><circle cx="16" cy="15" r="2.4"/><path d="m15 17.5-.6 3.2 1.6-1 1.6 1-.6-3.2"/>',
  kanban:'<rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="10" rx="1.5"/><rect x="17" y="4" width="4" height="13" rx="1.5"/>',
  doc:'<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h4"/>',
  scales:'<path d="M12 3v18M5 6h14M6 6 3 12h6L6 6Zm12 0-3 6h6l-3-6ZM4 12c0 2 1 3 2 3s2-1 2-3m8 0c0 2 1 3 2 3s2-1 2-3M8 21h8"/>',
  landmark:'<path d="M4 21h16M6 18V9m4 9V9m4 9V9m4 9V9M3 8l9-5 9 5H3Z"/>',
  chart:'<path d="M4 20V4M4 20h16M8 16v-5M13 16V8M18 16v-8"/>',
  brief:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
  hand:'<path d="M8.5 11.5 6 9a2.8 2.8 0 0 0-4 4l4.5 4.5a2.8 2.8 0 0 0 4 0l1.5-1.5"/><path d="m15.5 11.5 2.5-2.5a2.8 2.8 0 0 1 4 4l-4.5 4.5a2.8 2.8 0 0 1-4 0L9 13a2.8 2.8 0 0 1 4-4l3 3"/>',
  build:'<path d="M4 21V5l8-2v18M12 9h8v12M4 21h16M8 8h1M8 12h1M8 16h1M16 13h1M16 17h1"/>',
  shield:'<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  mega:'<path d="M3 11v2a1 1 0 0 0 1 1h3l8 5V5L7 10H4a1 1 0 0 0-1 1ZM18 9a4 4 0 0 1 0 6"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>',
  office:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-4h4v4"/>'
 };
 const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+P[k]+'</svg>';

 /* عناوين الأقسام */
 const TITLES=[[/الأنظمة المعتمدة/,'grid'],[/الفرص والمشروعات/,'target'],[/نبذة عن أعمال/,'brief'],[/جولة داخل فروعنا/,'build'],[/أخبار الإدارة/,'mega'],[/من قلب أعمالنا/,'image'],[/الهيكل التنظيمي/,'users']];
 function titles(){
  $$('.section-title h2').forEach(h=>{
   if(h.querySelector('.v29-st-ic'))return;
   const t=TITLES.find(([re])=>re.test(h.textContent));if(!t)return;
   const i=document.createElement('i');i.className='v29-st-ic';i.innerHTML=svg(t[1]);h.prepend(i);
  });
 }
 /* مخطط "حلقة الوصل" + بطاقات المهام */
 const DUTY=[[/التراخيص/,'cert'],[/المشاريع/,'kanban'],[/العقود/,'doc'],[/القضايا/,'scales'],[/الجهات الحكومية/,'landmark'],[/التقارير/,'chart']];
 function about(){
  const card=$('.about-card');if(!card||card.dataset.v29)return;card.dataset.v29='1';
  const flow=document.createElement('div');flow.className='v29-flow';flow.setAttribute('aria-label','الإدارة حلقة وصل بين الشركة والجهات الحكومية');
  flow.innerHTML='<div class="v29-node"><i>'+svg('build')+'</i>الشركة<br>وإداراتها وفروعها</div><span class="v29-link"></span><div class="v29-node mid"><i>'+svg('hand')+'</i>العلاقات العامة<br>والحكومية</div><span class="v29-link"></span><div class="v29-node"><i>'+svg('landmark')+'</i>الجهات الحكومية<br>والتنظيمية</div>';
  card.prepend(flow);
  $$('.duty',card).forEach(d=>{
   if(d.querySelector('.v29-duty-ic'))return;
   const b=d.querySelector('b');if(!b)return;
   const title=b.textContent.replace(/[:：]\s*$/,'').trim();
   const rest=d.textContent.replace(b.textContent,'').trim();
   const k=(DUTY.find(([re])=>re.test(title))||[0,'doc'])[1];
   d.innerHTML='<span class="v29-duty-ic">'+svg(k)+'</span><span class="v29-duty-tx"><b></b><span></span></span>';
   d.querySelector('b').textContent=title;d.querySelector('.v29-duty-tx>span').textContent=rest;
  });
 }
 const PIL=[[/التراخيص/,'cert'],[/العقود/,'build'],[/التمثيل|القضايا/,'scales'],[/العلاقات الحكومية/,'hand'],[/الدعم/,'shield']];
 function pillars(){
  const h=$('.admin-profile-card h3');
  if(h&&!h.querySelector('.v29-st-ic')){const i=document.createElement('i');i.className='v29-st-ic';i.innerHTML=svg('shield');h.prepend(i)}
  $$('.admin-pillars>div').forEach(d=>{
   if(d.querySelector('.v29-pil-ic'))return;
   const t=d.textContent,k=(PIL.find(([re])=>re.test(t))||[0,'brief'])[1];
   const i=document.createElement('span');i.className='v29-pil-ic';i.innerHTML=svg(k);d.prepend(i);
  });
 }
 /* معرض "من قلب أعمالنا": خلفية ضبابية من الصورة + عدّاد + شريط تقدّم */
 function gallery(){
  const slider=$('#cinemaSlider'),track=$('#cinemaTrack');if(!slider||!track)return;
  let meta=$('#v29GalMeta');
  if(!meta){meta=document.createElement('div');meta.id='v29GalMeta';meta.innerHTML='<span></span><i></i>';slider.appendChild(meta)}
  let last=-1;
  function sync(){
   const sl=$$('.cinema-slide',track);if(!sl.length){meta.style.display='none';return}
   meta.style.display='';
   sl.forEach(s=>{if(!s.style.getPropertyValue('--v29-bg')){const im=s.querySelector('img');if(im?.src)s.style.setProperty('--v29-bg','url("'+im.src+'")')}});
   const idx=Math.max(0,sl.findIndex(s=>s.classList.contains('active')));
   meta.firstChild.textContent=String(idx+1).padStart(2,'0')+' / '+String(sl.length).padStart(2,'0');
   if(idx!==last){last=idx;const bar=meta.querySelector('i');const c=bar.cloneNode(true);bar.replaceWith(c)} // إعادة تشغيل شريط التقدّم
  }
  new MutationObserver(sync).observe(track,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});sync();
 }
 function run(){titles();about();pillars();gallery()}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();
 setTimeout(run,1200);setTimeout(run,3500);
})();
