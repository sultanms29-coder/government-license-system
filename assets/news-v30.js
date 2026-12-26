/* SCC News Carousel v30 — شريط أخبار احترافي: صورة/بطاقة ملوّنة + شريط عنوان وتاريخ + أسهم وسحب + تفاصيل */
(()=>{'use strict';
 const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const safeUrl=u=>{u=String(u||'').trim();return /^(https:\/\/|data:image\/(png|jpe?g|webp|gif);base64,|\.{1,2}\/|assets\/)/i.test(u)?u:''};
 const IC={
  trophy:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  cert:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M7 9h10M7 13h4"/><circle cx="16" cy="15" r="2.4"/><path d="m15 17.5-.6 3.2 1.6-1 1.6 1-.6-3.2"/>',
  cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18M12 13.2l1 2 2.2.3-1.6 1.5.4 2.2-2-1.1-2 1.1.4-2.2-1.6-1.5 2.2-.3z"/>',
  heart:'<path d="M12 20s-7-4.4-9-9.2C1.8 7.7 3.7 5 6.6 5c1.9 0 3.4 1 4.4 2.5C12 6 13.500 5 15.400 5c2.900 0 4.800 2.700 3.600 5.800-2 4.800-7 9.200-7 9.200z"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.500 20a6.500 6.500 0 0 1 13 0M16 4.500a3.500 3.500 0 0 1 0 7M18 14a6.500 6.500 0 0 1 3.500 6"/>',
  news:'<path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 13h7"/>',
  chev:'<path d="m9 6 6 6-6 6"/>'
 };
 const TYPES={
  'إنجاز':{c1:'#8a6a14',c2:'#d7aa31',ic:'trophy'},'شهادة':{c1:'#0b5d57',c2:'#14958b',ic:'cert'},
  'مناسبة':{c1:'#4b3470',c2:'#8a62b8',ic:'cal'},'مولود':{c1:'#8a2f52',c2:'#d0638d',ic:'heart'},'اجتماع':{c1:'#173f63',c2:'#2f81b6',ic:'users'}
 };
 const T=t=>TYPES[t]||{c1:'#26333f',c2:'#4a6075',ic:'news'};
 const svg=(k,extra='')=>'<svg viewBox="0 0 24 24" aria-hidden="true" '+extra+'>'+IC[k]+'</svg>';
 const MONTHS=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
 function dateParts(d){const x=new Date(d);if(isNaN(x))return{day:'',my:''};return{day:x.getDate()+' '+MONTHS[x.getMonth()],my:String(x.getFullYear()),full:x.getDate()+' '+MONTHS[x.getMonth()]+' '+x.getFullYear()}}
 const S={items:[],i:0,timer:0,sig:'',paused:false,dur:6500};
 let root,stage,track,modal;

 function slideHTML(n,idx){
  const t=T(n.type),img=safeUrl(n.image),dp=dateParts(n.date);
  const style='--c1:'+t.c1+';--c2:'+t.c2;
  const media=img?(n.gallery?'<div class="v30n-bg v30n-blur" style="background-image:url(&quot;'+esc(img)+'&quot;)"></div><img class="v30n-fit" alt="" loading="lazy" src="'+esc(img)+'">':'<div class="v30n-bg" style="background-image:url(&quot;'+esc(img)+'&quot;)"></div>')
   :'<div class="v30n-fallback"><span class="v30n-badge">'+svg(t.ic)+esc(n.type||'خبر')+'</span><h3>'+esc(n.title)+'</h3>'+(n.body?'<p>'+esc(n.body)+'</p>':'')+'<span class="big-ic">'+svg(t.ic)+'</span></div>';
  return '<button type="button" class="v30n-slide'+(idx===S.i?' on':'')+'" style="'+style+'" data-i="'+idx+'" aria-label="'+esc(n.title)+'" '+(idx===S.i?'':'tabindex="-1" aria-hidden="true"')+'>'+media+
   '<div class="v30n-cap"><div class="t">'+(img?'<span class="v30n-badge">'+svg(t.ic)+esc(n.type||'خبر')+'</span><h3>'+esc(n.title)+'</h3>':'')+'</div>'+(dp.day?'<div class="d"><b>'+esc(dp.day)+'</b><span>'+esc(dp.my)+'</span></div>':'')+'</div></button>';
 }
 function build(){
  const host=$('#newsTicker');if(!host)return;
  const items=[...(window.SCC_NEWS||[]).filter(n=>n&&n.title).slice(0,8),...(window.SCC_GALLERY||[]).filter(g=>g&&g.src).map(g=>({id:'g-'+g.id,title:g.title||'من أعمال الإدارة',type:'من أعمالنا',image:g.src,date:g.date||'',body:'',gallery:true}))].slice(0,16);
  const sig=JSON.stringify(items.map(n=>[n.id,n.title,n.type,n.image&&n.image.length,n.date]));
  host.classList.add('v30-hidden');
  if(root&&sig===S.sig)return;
  const keepId=S.items[S.i]&&S.items[S.i].id;S.items=items;S.sig=sig;
  const k=items.findIndex(n=>n.id===keepId);S.i=k>=0?k:0;
  if(!root){root=document.createElement('div');root.id='newsV30';root.className='v30n';host.parentNode.insertBefore(root,host)}
  if(!items.length){root.innerHTML='<div class="v30n-empty">لا توجد أخبار حالياً</div>';stop();return}
  root.innerHTML='<div class="v30n-stage" tabindex="0" role="region" aria-roledescription="carousel" aria-label="أخبار الإدارة"><div class="v30n-prog"><i></i></div><div class="v30n-count"></div>'+
   '<div class="v30n-track">'+items.map(slideHTML).join('')+'</div>'+
   '<button type="button" class="v30n-arrow v30n-prev" aria-label="السابق">'+svg('chev')+'</button><button type="button" class="v30n-arrow v30n-next" aria-label="التالي">'+svg('chev')+'</button>'+
   '<div class="v30n-dots">'+(items.length>9?'':items.map((_,j)=>'<button type="button" data-d="'+j+'" aria-label="الخبر '+(j+1)+'"></button>').join(''))+'</div></div>'+
   '<div class="v30n-list">'+items.map((n,j)=>{if(n.gallery)return '';const t=T(n.type),img=safeUrl(n.image),dp=dateParts(n.date);return '<button type="button" class="v30n-item" data-j="'+j+'" style="--c1:'+t.c1+';--c2:'+t.c2+'"><span class="v30n-th"'+(img?' style="background-image:url(&quot;'+esc(img)+'&quot;)"':'')+'>'+(img?'':svg(t.ic))+'</span><span><b>'+esc(n.title)+'</b><small>'+esc(n.type||'')+' · '+esc(dp.full||'')+'</small></span></button>'}).join('')+'</div>';
  stage=$('.v30n-stage',root);track=$('.v30n-track',root);bind();go(S.i,true);
 }
 function go(i,instant){
  const n=S.items.length;if(!n)return;S.i=(i%n+n)%n;
  track.style.transition=instant?'none':'';
  track.style.transform='translateX('+(-S.i*100)+'%)'; /* الحاوية ltr: الشرائح مرتبة من اليسار */
  $$('.v30n-slide',root).forEach((s,j)=>{const on=j===S.i;s.classList.toggle('on',on);s.tabIndex=on?0:-1;s.setAttribute('aria-hidden',on?'false':'true')});
  $$('.v30n-dots button',root).forEach((d,j)=>d.classList.toggle('on',j===S.i));
  $$('.v30n-item',root).forEach((d,j)=>{d.classList.toggle('on',j===S.i);if(j===S.i&&!instant){const l=$('.v30n-list',root);if(l){if(l.scrollWidth>l.clientWidth+4)l.scrollTo({left:d.offsetLeft-(l.clientWidth-d.clientWidth)/2,behavior:'smooth'});else if(l.scrollHeight>l.clientHeight+4)l.scrollTo({top:d.offsetTop-l.offsetTop-(l.clientHeight-d.clientHeight)/2,behavior:'smooth'})}}});
  $('.v30n-count',root).textContent=String(S.i+1).padStart(2,'0')+' / '+String(n).padStart(2,'0');
  restart();
 }
 function restart(){
  clearTimeout(S.timer);const bar=$('.v30n-prog i',root);if(bar){const c=bar.cloneNode();bar.replaceWith(c);c.style.setProperty('--dur',S.dur+'ms')}
  if(S.items.length<2||S.paused||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  S.timer=setTimeout(()=>go(S.i+1),S.dur);
 }
 function stop(){clearTimeout(S.timer)}
 function pause(v){S.paused=v;root&&root.classList.toggle('paused',v);if(v)stop();else restart()}
 function bind(){
  // الحاوية ltr: السهم الأيسر = السابق بصريًا، لكن في العربية الاتجاه المنطقي معكوس؛ نتبع الشكل البصري كما في المرجع
  $('.v30n-prev',root).onclick=e=>{e.stopPropagation();go(S.i-1)};
  $('.v30n-next',root).onclick=e=>{e.stopPropagation();go(S.i+1)};
  $$('.v30n-dots button',root).forEach(b=>b.onclick=e=>{e.stopPropagation();go(+b.dataset.d)});
  $$('.v30n-item',root).forEach(b=>b.onclick=()=>go(+b.dataset.j));
  $$('.v30n-slide',root).forEach(b=>b.onclick=()=>{if(!S.dragged)openModal(S.items[+b.dataset.i])});
  stage.addEventListener('mouseenter',()=>pause(true));stage.addEventListener('mouseleave',()=>pause(false));
  stage.addEventListener('focusin',()=>pause(true));stage.addEventListener('focusout',()=>pause(false));
  stage.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){go(S.i-1);e.preventDefault()}else if(e.key==='ArrowRight'){go(S.i+1);e.preventDefault()}});
  let x0=null,y0=0,dx=0;
  stage.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY;dx=0;S.dragged=false;pause(true)},{passive:true});
  stage.addEventListener('touchmove',e=>{if(x0==null)return;dx=e.touches[0].clientX-x0;if(Math.abs(dx)>10)S.dragged=true},{passive:true});
  stage.addEventListener('touchend',()=>{if(x0!=null&&Math.abs(dx)>45)go(S.i+(dx>0?-1:1));x0=null;setTimeout(()=>{S.dragged=false},50);pause(false)});
 }
 function openModal(n){
  if(!n)return;const t=T(n.type),img=safeUrl(n.image),dp=dateParts(n.date);
  if(!modal){modal=document.createElement('div');modal.className='v30n-modal';modal.setAttribute('aria-modal','true');document.body.appendChild(modal);
   modal.addEventListener('click',e=>{if(e.target===modal)closeModal()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal.classList.contains('show'))closeModal()})}
  modal.innerHTML='<div class="v30n-card" style="--c1:'+t.c1+';--c2:'+t.c2+'"><div class="hero'+(img?'':' fb')+'"'+(img?' style="background-image:url(&quot;'+esc(img)+'&quot;)"':'')+'><button type="button" class="v30n-x" aria-label="إغلاق">✕</button>'+(img?'':svg(t.ic))+'</div><div class="bd"><div class="meta"><span class="v30n-badge" style="--x:1">'+svg(t.ic)+esc(n.type||'خبر')+'</span><span>'+esc(dp.full||'')+'</span></div><h3>'+esc(n.title)+'</h3>'+(n.body?'<p>'+esc(n.body)+'</p>':'')+'</div></div>';
  $('.v30n-x',modal).onclick=closeModal;modal.classList.add('show');pause(true);setTimeout(()=>$('.v30n-x',modal)?.focus(),30);
 }
 function closeModal(){modal&&modal.classList.remove('show');pause(false)}
 addEventListener('scc:news-rendered',()=>build());
 const init=()=>{if(window.SCC_NEWS)build();setTimeout(()=>window.SCC_NEWS&&build(),1500)};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(!S.paused)restart()});
})();
