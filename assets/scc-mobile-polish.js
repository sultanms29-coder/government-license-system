/* v28.23.5 — لمسات الجوال: حاجز شريط الحالة + منع اقتراح كلمات السر في حقول البحث */
(()=>{
 'use strict';
 /* 1) منع اقتراح كلمة السر في الحقول غير الخاصة بتسجيل الدخول */
 const LOGIN=/^(v17SetupPassword|v17LoginPassword|loginPass|sccPw1|sccPw2|sccReauth.*)$/;
 const fixInputs=()=>{try{document.querySelectorAll('input').forEach(i=>{
  if(i.dataset.sccAf)return;i.dataset.sccAf='1';if(/login|setup|user(name)?\b|email/i.test((i.id||'')+' '+(i.name||'')))return;
  const t=(i.getAttribute('type')||'text').toLowerCase();
  if(t==='password'){if(!LOGIN.test(i.id)&&!i.hasAttribute('autocomplete'))i.setAttribute('autocomplete','one-time-code');return}
  if(['hidden','checkbox','radio','file','range','color','date','time','datetime-local','month','week','submit','button'].includes(t))return;
  if(!i.hasAttribute('autocomplete'))i.setAttribute('autocomplete','off');
  if(t==='text'||t==='search'){if(!i.hasAttribute('autocorrect'))i.setAttribute('autocorrect','off')}
 })}catch(_){}};
 let tmr=0;const later=()=>{clearTimeout(tmr);tmr=setTimeout(fixInputs,250)};
 /* 2) حاجز شريط الحالة: يمنع ظهور المحتوى المتحرك خلف الساعة والجزيرة الديناميكية */
 const insetTop=()=>{try{const d=document.createElement('div');d.style.cssText='position:fixed;top:0;left:0;height:env(safe-area-inset-top);width:1px;visibility:hidden';document.body.appendChild(d);const h=d.getBoundingClientRect().height;d.remove();return h}catch(_){return 0}};
 let veil=null;
 const solid=(el)=>{while(el&&el.nodeType===1){const c=getComputedStyle(el).backgroundColor;const m=c.match(/rgba?\(([^)]+)\)/);if(m){const p=m[1].split(',').map(parseFloat);if(p.length<4||p[3]>=.85)return c}el=el.parentElement}return null};
 const paint=()=>{if(!veil)return;let c=null;try{veil.style.display='none';const el=document.elementFromPoint(Math.round(innerWidth/2),Math.min(innerHeight-1,Math.round(insetTop())+3));veil.style.display='';c=solid(el)}catch(_){veil.style.display=''}
  c=c||solid(document.body)||solid(document.documentElement)||'#0b1117';veil.style.background=c};
 const initVeil=()=>{if(!document.body||veil||!insetTop())return;
  veil=document.createElement('div');veil.id='sccStatusVeil';veil.setAttribute('aria-hidden','true');
  veil.style.cssText='position:fixed;top:0;left:0;right:0;height:env(safe-area-inset-top);z-index:2147482000;pointer-events:none';
  document.body.appendChild(veil);paint();
  let t2=0;addEventListener('scroll',()=>{if(t2)return;t2=setTimeout(()=>{t2=0;paint()},120)},{passive:true});
  setInterval(paint,1500);
  try{new MutationObserver(()=>setTimeout(paint,50)).observe(document.documentElement,{attributes:true,attributeFilter:['class','style','data-theme']})}catch(_){}};
 const boot=()=>{fixInputs();initVeil();try{new MutationObserver(later).observe(document.body,{childList:true,subtree:true})}catch(_){}};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
