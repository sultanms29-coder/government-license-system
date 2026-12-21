/* v29 — طبقة التطوير الموحّدة: شريط تنقل سفلي للجوال + بحث سريع (Ctrl/⌘+K) + تنبيه الاتصال.
   لا تقرأ ولا تكتب أي بيانات للأنظمة، وكل نقرة تُمرَّر إلى العنصر الأصلي كما هو. */
(()=>{'use strict';
 if(window.__sccV29)return;window.__sccV29=true;
 const root=document.documentElement;
 const IS_APP=location.pathname.includes('/apps/');
 const BASE=IS_APP?'../../':'./';
 const MQ=matchMedia('(max-width:820px)');
 const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
 const ICON={
  home:'<path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  bell:'<path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  more:'<circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/>',
  sliders:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  dot:'<circle cx="12" cy="12" r="4"/>',
  building:'<path d="M4 21V5l8-2v18M12 9h8v12M4 21h16M8 8h1M8 12h1M8 16h1M16 13h1M16 17h1"/>',
  file:'<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
  chart:'<path d="M4 20V4M4 20h16M8 16v-5M13 16V8M18 16v-8"/>',
  upload:'<path d="M12 16V4m0 0-4 4m4-4 4 4M4 20h16"/>'
 };
 const svg=p=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>';

 /* ---------- المستخدم الحالي (للقراءة فقط، لتصفية الأنظمة حسب الصلاحية) ---------- */
 function me(){try{return JSON.parse(sessionStorage.getItem('scc-v17-current-user')||'null')||JSON.parse(localStorage.getItem('scc-v17-remember')||'null')}catch(_){return null}}
 function allowedSystems(){
  const u=me();if(!u)return null;
  const R=window.SCC_RBAC,du=R&&R.current();if(du)return Object.keys(R.MODULES).filter(m=>R.canView(du,m));
  if(u.role==='hr'||u.username==='الموارد البشرية')return['shomoos'];
  if(u.role==='finance'||u.username==='موظف المالية')return['contracts'];
  return null;
 }

 /* ---------- الأنظمة ---------- */
 const SYSTEMS=[
  ['licenses','التراخيص الحكومية','الفروع والتراخيص والامتثال','system-icons/licenses.png'],
  ['cases','القضايا ومنصة تراضي','القضايا والجلسات والتسويات','system-icons/cases.png'],
  ['contracts','العقود الإيجارية','العقود وطلبات السداد','system-icons/contracts.png'],
  ['correspondence','الصادر والوارد','المراسلات والخطابات الرسمية','system-icons/correspondence.jpeg'],
  ['projects','متابعة المشاريع','المشاريع والمهام والموظفين','system-icons/projects.jpeg'],
  ['shomoos','مستخدمو شموس','متابعة مستخدمي شموس الأمنيين','system-icons/shomoos.jpeg'],
  ['violations','الغرامات والمخالفات','المخالفات الحكومية والمخاطر','system-icons/violations.jpeg'],
  ['opportunities','الفرص والمشروعات الحكومية','فرص واستطلاعات حكومية','🎯'],
  ['daily-work','الأعمال اليومية','متابعة الإنجاز اليومي للفريق','system-icons/daily-work.svg'],
  ['utilities','خدمات المرافق','الكهرباء والمياه والصرف','system-icons/utilities.svg']
 ];
 const currentApp=(location.pathname.match(/\/apps\/([^/]+)/)||[])[1]||'';

 /* ---------- أدوات ---------- */
 function norm(s){return String(s||'').toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim()}
 function shown(el){if(!el)return false;if(el.hidden||el.classList.contains('hidden'))return false;const cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden')return false;const r=el.getBoundingClientRect();return r.width>0&&r.height>0}
 function buzz(){try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}}
 function el(tag,attrs,html){const e=document.createElement(tag);if(attrs)for(const k in attrs){if(k==='class')e.className=attrs[k];else e.setAttribute(k,attrs[k])}if(html!=null)e.innerHTML=html;return e}
 function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}

 /* ---------- هل الشاشة مقفلة (دخول/ترحيب)؟ ---------- */
 const LOCKS=['#roleGate','#v17Auth','#login','#consentGate','#sportsSplash','#introSeal','#biometricLock'];
 function locked(){return LOCKS.some(s=>{const n=$(s);return n&&shown(n)&&getComputedStyle(n).position!=='static'&&n.getBoundingClientRect().height>window.innerHeight*.5})}

 /* ---------- تحديد درجة الصفحة (فاتحة/داكنة) لتنسيق الشريط مع تصميم كل نظام ---------- */
 function parseRGB(c){c=String(c);let m=c.match(/rgba?\(([^)]+)\)/);if(m){const p=m[1].split(/[ ,\/]+/).filter(Boolean).map(parseFloat);return{r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}}
  m=c.match(/color\(srgb\s+([^)]+)\)/);if(m){const p=m[1].split(/[ \/]+/).filter(Boolean).map(parseFloat);return{r:p[0]*255,g:p[1]*255,b:p[2]*255,a:p.length>3?p[3]:1}}
  return null}
 function lum(c){return(.2126*c.r+.7152*c.g+.0722*c.b)/255}
 function solid(n){while(n&&n.nodeType===1){const c=parseRGB(getComputedStyle(n).backgroundColor);if(c&&c.a>.6)return c;n=n.parentElement}return null}
 function tone(){
  let light=0,dark=0;
  for(const f of[.5,.68,.84]){
   let n=document.elementFromPoint(Math.round(innerWidth/2),Math.round(innerHeight*f));
   if(n&&n.closest('#v29Tabbar,#v29Pal'))continue;
   const c=solid(n);if(c){lum(c)>.6?light++:dark++}
  }
  if(light+dark===0){const c=parseRGB(getComputedStyle(document.body).backgroundColor)||parseRGB(getComputedStyle(root).backgroundColor);return c&&c.a>.6&&lum(c)>.6?'light':'dark'}
  return light>dark?'light':'dark';
 }
 /* تباين ترويسة الجوال: بعض الأنظمة تعطي نصاً داكناً فوق خلفية داكنة بعد طبقة الجوال القديمة */
 function fixTopbars(){
  if(!MQ.matches)return;
  $$('.topbar,.page-header').forEach(t=>{
   if(t.closest('#v29Pal')||t.classList.contains('v29-topbar-fix-light')||t.classList.contains('v29-topbar-fix-dark'))return;
   const h=t.querySelector('h1,h2,#topbarTitle,.title');if(!h)return;
   const bg=parseRGB(getComputedStyle(t).backgroundColor),fg=parseRGB(getComputedStyle(h).color);
   if(!bg||!fg)return;
   const under=solid(t.parentElement)||{r:255,g:255,b:255,a:1};
   const a=bg.a??1,mix=v=>bg[v]*a+under[v]*(1-a);
   const L1=(.2126*mix('r')+.7152*mix('g')+.0722*mix('b'))/255,L2=lum(fg);
   const bad=Math.abs(L1-L2)<.35;
   if(bad)t.classList.add(L2<.5?'v29-topbar-fix-light':'v29-topbar-fix-dark');
  });
 }
 function applyTone(){const t=tone();if(root.dataset.v29Tone!==t)root.dataset.v29Tone=t}

 /* ======================================================================
    1) شريط التنقل السفلي
    ====================================================================== */
 let bar=null,lastSig='';
 function appItems(){
  return $$('.sidebar .nav-item[data-view],.sidebar .nav button[data-view]').filter(b=>!b.hasAttribute('data-admin-only')&&!b.closest('[hidden]')&&b.style.display!=='none'&&!b.disabled);
 }
 function labelOf(b){
  const n=b.querySelector('.nav-label,.label,.txt');
  let t=n?n.textContent:[...b.childNodes].filter(x=>x.nodeType===3||(x.nodeType===1&&!x.classList.contains('ic')&&!x.querySelector?.('svg')&&!/badge|count|pill/.test(x.className||''))).map(x=>x.textContent).join(' ');
  t=(t||b.getAttribute('title')||b.textContent||'').replace(/\s+/g,' ').trim();
  return t.length>14?t.slice(0,13)+'…':t;
 }
 function viewIcon(v){v=String(v||'').toLowerCase();if(/dash|home|main/.test(v))return ICON.grid;if(/branch|site|build/.test(v))return ICON.building;if(/report|stat|kpi|chart/.test(v))return ICON.chart;if(/import|export|upload/.test(v))return ICON.upload;return ICON.file}
 function drawerBtn(){return $('#menuToggle')||$('.menu-toggle')}
 function spec(){
  if(!MQ.matches||locked())return null;
  if(!IS_APP){
   if(!$('#approvedSystemsGrid'))return null;
   return{kind:'home',items:[
    {id:'home',label:'الرئيسية',icon:ICON.home,act:()=>window.scrollTo({top:0,behavior:'smooth'})},
    {id:'systems',label:'الأنظمة',icon:ICON.grid,act:()=>$('#approvedSystemsGrid')?.scrollIntoView({behavior:'smooth',block:'start'})},
    {id:'search',label:'بحث',icon:ICON.search,act:()=>setTimeout(()=>{const b=$('#v3SearchBtn');b?b.click():openPal()},30)},
    {id:'notify',label:'الإشعارات',icon:ICON.bell,act:()=>setTimeout(()=>$('#v3NotifyBtn')?.click(),30)},
    {id:'settings',label:'الإعدادات',icon:ICON.sliders,act:()=>setTimeout(()=>$('#v4SettingsBtn')?.click(),30)}
   ]};
  }
  if($('.mobile-nav'))return null;                 // النظام لديه شريطه الخاص (الأعمال اليومية)
  const its=appItems();if(its.length<2)return null;
  const top=its.slice(0,3).map(b=>({id:b.dataset.view,label:labelOf(b),icon:(b.querySelector('.ic svg')?.innerHTML)||viewIcon(b.dataset.view),node:b,act:()=>b.click()}));
  const items=[...top,{id:'search',label:'بحث',icon:ICON.search,act:()=>openPal()}];
  if(drawerBtn())items.push({id:'more',label:'المزيد',icon:ICON.more,act:()=>setTimeout(()=>drawerBtn().click(),30)});
  return{kind:'app',items};
 }
 function activeId(sp){
  if(sp.kind==='home'){const g=$('#approvedSystemsGrid');if(!g)return'home';return g.getBoundingClientRect().top<innerHeight*.55?'systems':'home'}
  const cur=$('.sidebar .nav-item.active[data-view]');
  return sp.items.find(i=>i.node&&i.node===cur)?cur.dataset.view:(cur&&!sp.items.find(i=>i.id===cur.dataset.view)?'more':'');
 }
 function paint(){
  const sp=spec();
  if(!sp){if(bar){bar.hidden=true}root.classList.remove('v29-has-tabbar');return}
  const sig=sp.kind+'|'+sp.items.map(i=>i.id+':'+i.label).join('|');
  if(!bar){bar=el('nav',{id:'v29Tabbar','aria-label':'التنقل السريع'});document.body.appendChild(bar);
   bar.addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(!b||!bar._items)return;const it=bar._items[+b.dataset.i];if(!it)return;buzz();try{it.act()}catch(err){console.warn('v29 tab',err)}setTimeout(update,60);setTimeout(update,350)});
  }
  bar.hidden=false;root.classList.add('v29-has-tabbar');
  if(sig!==lastSig){lastSig=sig;bar._items=sp.items;bar.style.setProperty('--v29-n',sp.items.length);
   bar.innerHTML=sp.items.map((it,i)=>'<button type="button" data-i="'+i+'" aria-label="'+esc(it.label)+'"><span class="i">'+svg(it.icon)+'</span><span class="t">'+esc(it.label)+'</span></button>').join('');
  }
  bar._items=sp.items;
  const a=activeId(sp);
  $$('button[data-i]',bar).forEach((b,i)=>{const on=sp.items[i].id===a;if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 }
 let raf=0;function update(){cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{try{applyTone();fixTopbars();paint()}catch(e){console.warn('v29',e)}})}

 /* ======================================================================
    2) البحث السريع (Command Palette)
    ====================================================================== */
 let pal=null,palItems=[],palSel=0,deferredInstall=null;
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e});
 addEventListener('appinstalled',()=>{deferredInstall=null});
 const THEMES=[['formal','المظهر: داكن ذهبي','🌙'],['ocean','المظهر: بحري','🌊'],['royal','المظهر: ملكي','👑'],['white','المظهر: فاتح','☀️']];
 function setTheme(t){try{localStorage.setItem('scc_theme_v2',t)}catch(_){}try{window.dispatchEvent(new CustomEvent('scc:theme-changed'))}catch(_){}}

 function buildEntries(){
  const out=[],allow=allowedSystems();
  SYSTEMS.forEach(([id,title,desc,icon])=>{
   if(allow&&!allow.includes(id))return;
   out.push({g:'الأنظمة',title,desc:id===currentApp?desc+' — أنت هنا':desc,icon,key:norm(title+' '+desc+' '+id),run:()=>{if(id!==currentApp)location.href=BASE+'apps/'+id+'/index.html?from=palette'}});
  });
  if(IS_APP){
   $$('.sidebar .nav-item[data-view]').filter(b=>!b.closest('[hidden]')&&b.style.display!=='none').forEach(b=>{
    const t=(b.getAttribute('title')||labelOf(b)).replace(/\s+/g,' ').trim();if(!t)return;
    out.push({g:'في هذه الصفحة',title:t,desc:'انتقال داخل النظام',icon:'↳',key:norm(t),run:()=>b.click()});
   });
  }
  const acts=[];
  if(IS_APP)acts.push({title:'الصفحة الرئيسية للمنصة',desc:'العودة إلى بوابة الأنظمة',icon:'🏠',run:()=>{location.href=BASE+'index.html?from=app'}});
  if(deferredInstall)acts.push({title:'تثبيت التطبيق على الجهاز',desc:'يعمل كتطبيق مستقل بملء الشاشة',icon:'📲',run:async()=>{try{deferredInstall.prompt();await deferredInstall.userChoice}catch(_){}deferredInstall=null}});
  THEMES.forEach(([id,t,ic])=>acts.push({title:t,desc:'تغيير مظهر المنصة',icon:ic,run:()=>setTheme(id)}));
  acts.push({title:'إعادة تحميل الصفحة',desc:'تحديث الواجهة (البيانات محفوظة)',icon:'⟳',run:()=>location.reload()});
  acts.forEach(a=>{a.g='إجراءات';a.key=norm(a.title+' '+a.desc);out.push(a)});
  return out;
 }
 function renderPal(q){
  const list=$('.list',pal),all=buildEntries(),n=norm(q);
  const words=n?n.split(' '):[];
  palItems=all.filter(x=>!words.length||words.every(w=>x.key.includes(w)));
  if(!palItems.length){list.innerHTML='<div class="empty">لا توجد نتائج مطابقة لـ «'+esc(q)+'»</div>';return}
  let html='',g='';
  palItems.forEach((x,i)=>{
   if(x.g!==g){g=x.g;html+='<div class="grp">'+esc(g)+'</div>'}
   const ico=/\.(png|jpe?g|svg|webp)$/i.test(x.icon)?'<img alt="" loading="lazy" src="'+BASE+'assets/'+x.icon+'">':esc(x.icon);
   html+='<button type="button" class="it" role="option" data-i="'+i+'" aria-selected="'+(i===palSel)+'"><span class="ico">'+ico+'</span><span class="tx"><b>'+esc(x.title)+'</b><small>'+esc(x.desc||'')+'</small></span></button>';
  });
  list.innerHTML=html;
 }
 function palMove(d){if(!palItems.length)return;palSel=(palSel+d+palItems.length)%palItems.length;$$('.it',pal).forEach(b=>b.setAttribute('aria-selected',String(+b.dataset.i===palSel)));$('.it[aria-selected="true"]',pal)?.scrollIntoView({block:'nearest'})}
 function palRun(i){const x=palItems[i];if(!x)return;closePal();setTimeout(()=>{try{x.run()}catch(e){console.warn('v29 palette',e)}},30)}
 function openPal(){
  if(!pal){
   pal=el('div',{id:'v29Pal',role:'dialog','aria-modal':'true','aria-label':'بحث سريع'},
    '<div class="box"><div class="bar">'+svg(ICON.search).replace('<svg','<svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"')+'<input type="text" id="v29PalInput" placeholder="اكتب اسم النظام أو الصفحة أو الإجراء…" autocomplete="off" enterkeyhint="go" aria-label="بحث"><kbd>Esc</kbd></div><div class="list" role="listbox"></div><div class="foot"><span>↑↓ للتنقل</span><span>Enter للفتح</span><span>Ctrl+K للبحث السريع</span></div></div>');
   document.body.appendChild(pal);
   pal.addEventListener('mousedown',e=>{if(e.target===pal)closePal()});
   pal.addEventListener('click',e=>{const b=e.target.closest('.it');if(b)palRun(+b.dataset.i)});
   const inp=$('#v29PalInput',pal);
   inp.addEventListener('input',()=>{palSel=0;renderPal(inp.value)});
   inp.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'){e.preventDefault();palMove(1)}
    else if(e.key==='ArrowUp'){e.preventDefault();palMove(-1)}
    else if(e.key==='Enter'){e.preventDefault();palRun(palSel)}
   });
  }
  palSel=0;$('#v29PalInput',pal).value='';renderPal('');pal.classList.add('show');
  setTimeout(()=>$('#v29PalInput',pal)?.focus({preventScroll:true}),40);
 }
 function closePal(){if(pal)pal.classList.remove('show')}
 window.sccQuickSearch=openPal;
 addEventListener('keydown',e=>{
  const k=e.key;
  if((e.ctrlKey||e.metaKey)&&k.toLowerCase()==='k'){e.preventDefault();pal?.classList.contains('show')?closePal():openPal();return}
  if(k==='Escape'&&pal?.classList.contains('show')){closePal();return}
  if(k==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){const t=e.target;if(t&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable))return;e.preventDefault();openPal()}
 },true);

 /* ======================================================================
    3) تنبيه الاتصال
    ====================================================================== */
 let net=null,netTimer=0;
 function netMsg(ok){
  if(!net){net=el('div',{id:'v29Net',role:'status','aria-live':'polite'},'<span><i></i><b></b></span>');document.body.appendChild(net)}
  net.classList.toggle('ok',ok);$('b',net).textContent=ok?'عاد الاتصال بالإنترنت':'أنت غير متصل — بياناتك المحفوظة على الجهاز تبقى كما هي';
  net.classList.add('show');clearTimeout(netTimer);if(ok)netTimer=setTimeout(()=>net.classList.remove('show'),2600);
 }
 addEventListener('offline',()=>netMsg(false));
 addEventListener('online',()=>netMsg(true));

 /* ======================================================================
    4) أداء: تحميل الصور بكسل وفك الترميز غير المتزامن
    ====================================================================== */
 function lazyImages(){$$('img:not([loading])').forEach(im=>{const r=im.getBoundingClientRect();if(r.top>innerHeight*1.2||r.bottom<0){im.loading='lazy'}im.decoding='async'})}


 /* زر البحث السريع العائم (الكمبيوتر فقط) */
 function fab(){
  if(document.getElementById('v29Fab'))return;
  const b=el('button',{id:'v29Fab',type:'button',title:'بحث سريع (Ctrl+K)','aria-label':'بحث سريع'},svg(ICON.search)+'<kbd>Ctrl K</kbd>');
  b.addEventListener('click',openPal);document.body.appendChild(b);
 }

 /* ---------- التشغيل ---------- */
 function boot(){
  update();lazyImages();fab();
  new MutationObserver(update).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden','style']});
  MQ.addEventListener?.('change',update);
  addEventListener('resize',update,{passive:true});
  addEventListener('scroll',()=>{if(!IS_APP)update()},{passive:true});
  addEventListener('scc:theme-changed',()=>{$$('.v29-topbar-fix-light,.v29-topbar-fix-dark').forEach(t=>t.classList.remove('v29-topbar-fix-light','v29-topbar-fix-dark'));setTimeout(update,80)});
  addEventListener('scc:user',update);addEventListener('pageshow',update);
  setInterval(update,1500);
  setTimeout(lazyImages,2500);
  if(!navigator.onLine)netMsg(false);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
 // ضمان بقاء ملف التنسيق آخراً ليتغلب على طبقات الجوال السابقة
 function cssLast(){const l=$('link[href*="platform-v29.css"]');if(l&&document.body&&l.parentNode!==document.body)document.body.appendChild(l)}
 if(document.body)setTimeout(cssLast,0);else document.addEventListener('DOMContentLoaded',()=>setTimeout(cssLast,0),{once:true});
 setTimeout(cssLast,600);
})();
