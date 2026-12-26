/* SCC Install Guide v29.4 — تثبيت المنصة على الشاشة الرئيسية (آيفون/أندرويد) */
(()=>{'use strict';
 const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 const mobile=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 if(standalone||!mobile)return;
 const KEY='scc-install-guide-dismissed';let until=0;try{until=+localStorage.getItem(KEY)||0}catch(_){}
 if(until>Date.now())return;
 const ios=/iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 let deferred=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;render()});
 let el;
 function render(){
  if(!document.body)return;
  if(!el){el=document.createElement('div');el.id='sccInstall';el.setAttribute('role','region');el.setAttribute('aria-label','تثبيت المنصة');
   el.style.cssText='position:fixed;inset-inline:12px;bottom:calc(86px + env(safe-area-inset-bottom,0px));z-index:9990;max-width:460px;margin-inline:auto;background:linear-gradient(150deg,#1a2530,#10171e);color:#f2f4f6;border:1px solid rgba(215,170,49,.5);border-radius:20px;padding:14px 16px;font:700 13px/1.8 Cairo,Tajawal,sans-serif;box-shadow:0 20px 60px #000a;direction:rtl';
   document.body.appendChild(el)}
  const how=ios?'اضغط زر المشاركة <b style="color:#ffe36b">⬆︎</b> في Safari ثم اختر «إضافة إلى الشاشة الرئيسية».':(deferred?'ثبّت المنصة كتطبيق على جوالك لوصول أسرع وعمل أفضل دون اتصال.':'من قائمة المتصفح ⋮ اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».');
  el.innerHTML='<div style="display:flex;gap:10px;align-items:flex-start"><div style="flex:1"><b style="font-size:14px;color:#ffe36b">ثبّت المنصة على جوالك</b><div style="color:#c9d1d8;font-weight:600">'+how+'</div></div><button type="button" id="sccInstX" aria-label="إغلاق" style="background:none;border:1px solid #3a4652;color:#f2f4f6;border-radius:10px;min-width:40px;min-height:40px;font-size:15px">✕</button></div>'+(deferred&&!ios?'<button type="button" id="sccInstGo" style="margin-top:8px;width:100%;border:0;border-radius:12px;padding:11px;font:900 14px Cairo,sans-serif;background:linear-gradient(135deg,#ffe36b,#d7aa31);color:#15130d;min-height:44px">تثبيت الآن</button>':'');
  el.querySelector('#sccInstX').onclick=()=>{try{localStorage.setItem(KEY,String(Date.now()+14*864e5))}catch(_){}el.remove();el=null};
  const go=el.querySelector('#sccInstGo');if(go)go.onclick=async()=>{try{deferred.prompt();await deferred.userChoice}catch(_){}deferred=null;el&&el.remove();el=null};
 }
 addEventListener('appinstalled',()=>{el&&el.remove();el=null});
 const start=()=>setTimeout(()=>{if(!el&&!document.querySelector('#v17Auth:not([hidden])'))render()},9000);
 if(document.readyState==='complete')start();else addEventListener('load',start,{once:true});
})();
