/* SCC Sync Resume v29.4 — يضمن وصول التحديثات للجوال عند العودة من الخلفية */
(()=>{'use strict';
 const isHome=!/\/apps\//.test(location.pathname);
 let hiddenAt=0,last=0;
 const busyUI=()=>!!document.querySelector('.overlay.show,.portal-modal.show,dialog[open],.v17-users-modal.show,.scc-ua-modal.show')||/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||'');
 async function syncNow(reason){
  const now=Date.now();if(now-last<8000)return;last=now;
  try{
   if(isHome){if(window.v50HomePull){await window.v50HomePull();try{window.v50HomeSubscribe?.()}catch(_){}}}
   else if(typeof window.SCC_SYNC_TICK==='function')await window.SCC_SYNC_TICK();
   window.dispatchEvent(new CustomEvent('scc:resume-sync',{detail:{reason,at:Date.now()}}));
  }catch(e){console.warn('resume sync',e)}
 }
 /* إصدار جديد: نُحمِّله عند عودة المستخدم من الخلفية فقط وبلا نوافذ مفتوحة، فلا يضيع عمله */
 let swUpdated=false;
 if('serviceWorker' in navigator){
  const had=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)swUpdated=true});
 }
 function maybeReload(away){
  let pending=false;try{pending=!!localStorage.getItem('scc-pending-version')}catch(_){}
  if(!(swUpdated||pending)||away<15000||busyUI())return false;
  try{const k='scc-resume-reload-at',t=+sessionStorage.getItem(k)||0;if(Date.now()-t<60000)return false;sessionStorage.setItem(k,String(Date.now()))}catch(_){}
  try{localStorage.removeItem('scc-pending-version')}catch(_){}
  location.reload();return true;
 }
 async function onResume(reason){
  const away=hiddenAt?Date.now()-hiddenAt:0;
  if(reason==='visible'&&away>5000){try{const r=await navigator.serviceWorker?.getRegistration();await r?.update()}catch(_){}if(maybeReload(away))return}
  if(reason==='online'||away>5000||reason==='pageshow')syncNow(reason);
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hiddenAt=Date.now();else{onResume('visible');hiddenAt=0}});
 addEventListener('online',()=>onResume('online'));
 addEventListener('pageshow',e=>{if(e.persisted)onResume('pageshow')});
 if(isHome)setInterval(()=>{if(document.visibilityState==='visible'&&navigator.onLine&&!busyUI())syncNow('interval')},5*60*1000);
})();
