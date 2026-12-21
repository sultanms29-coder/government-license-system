const CACHE = 'scc-28.23.1-v67-cheer';
const SHELL=[
 './',
 './index.html',
 './manifest.webmanifest',
 './version.json',
 './assets/core-home-extra.css',
 './assets/core-shared.css',
 './assets/enterprise-themes.css',
 './assets/local-ai-engine.css',
 './assets/mobile-app-v76.css',
 './assets/mobile-enterprise.css',
 './assets/platform-v29.css',
 './assets/home-v29.js',
 './assets/home-v29.css',
 './assets/silent-sync-ui.css',
 './assets/auto-sync-entry.js',
 './assets/core-home-extra.js',
 './assets/core-motivator.js',
 './assets/core-prayer.js',
 './assets/core-updater.js',
 './assets/data-safety-guardian.js',
 './assets/desktop-wheel-scroll-fix.js',
 './assets/enterprise-themes.js',
 './assets/lifecycle-guardian.js',
 './assets/local-ai-engine.js',
 './assets/mobile-app-v76.js',
 './assets/platform-user-bridge.js',
 './assets/platform-v29.js',
 './assets/scc-rbac.js',
 './assets/sync-resume.js',
 './assets/news-v30.js',
 './assets/news-v30.css',
 './assets/cases-v31.js',
 './assets/cases-v31.css',
 './assets/install-guide.js',
 './icons/maskable-192.png',
 './icons/maskable-512.png',
 './assets/scc-users-admin.js',
 './assets/scc-users-admin.css',
 './assets/scc-official-report.js',
 './assets/scc-print-v32.js',
 './assets/scc-shell-v32.js',
  './assets/dw-ui-v33.js',
  './assets/scc-cheer-v33.js',
 './assets/security-hardening.js',
 './assets/shared-cloud-config.js',
 './assets/silent-sync-ui.js',
 './assets/sync-settings-v15.js',
 './assets/utilities-public-config.js',
 './assets/utilities-sync-settings-v18.js',
 './assets/v25-shared.js',
 './icons/apple-touch-icon.png',
 './icons/icon-192.png',
 './icons/icon-512.png',
 './assets/system-icons/cases.png',
 './assets/system-icons/contracts.png',
 './assets/system-icons/correspondence.jpeg',
 './assets/system-icons/daily-work.svg',
 './assets/system-icons/licenses.png',
 './assets/system-icons/projects.jpeg',
 './assets/system-icons/shomoos.jpeg',
 './assets/system-icons/utilities.svg',
 './assets/system-icons/violations.jpeg',
 './assets/logos/balady.jpg',
 './assets/logos/bodymasters-yellow-v25.jpg',
 './assets/logos/bodymotions-pink-v25.jpg',
 './assets/logos/building-compliance.webp',
 './assets/logos/civil-defense.png',
 './assets/logos/commerce.jpg',
 './assets/logos/ejar.jpg',
 './assets/logos/h24.jpg',
 './assets/logos/justice.jpg',
 './assets/logos/nafith.webp',
 './assets/logos/saip.png',
 './assets/logos/sports.png',
 './assets/service-icons/cardio.png',
 './assets/service-icons/cold_jacuzzi.png',
 './assets/service-icons/cycling.png',
 './assets/service-icons/functional.png',
 './assets/service-icons/group.png',
 './assets/service-icons/hot_jacuzzi.png',
 './assets/service-icons/inbody.png',
 './assets/service-icons/pool.png',
 './assets/service-icons/sauna.png',
 './assets/service-icons/steam.png',
 './assets/service-icons/table_tennis.png',
 './assets/service-icons/track.png',
 './assets/service-icons/weights.png',
 './assets/team/fares_alharbi_v24.jpg',
 './assets/team/mishari.jpg',
 './assets/team/mohammed_alanbar.jpg',
 './assets/team/mohammed_alotaibi.jpg',
 './assets/team/muteb_ghazwani.jpg',
 './assets/team/sultan_hazzazi_v28.jpg',
 './apps/cases/index.html',
 './apps/contracts/index.html',
 './apps/correspondence/index.html',
 './apps/daily-work/index.html',
 './apps/licenses/index.html',
 './apps/opportunities/index.html',
 './apps/projects/index.html',
 './apps/shomoos/index.html',
 './apps/utilities/index.html',
 './apps/violations/index.html',
];
// ملفات كبيرة لا تُحمَّل مسبقاً (تُخزَّن عند أول استخدام فقط): الأذان، الفيديو، صور التقارير
const MEDIA='scc-media-v1'; // يبقى بين الإصدارات فلا يُعاد تنزيل الأذان (5MB) مع كل تحديث
const NO_PRECACHE=/\.(mp3|mp4|webm)$|report-(header|footer)\.png$/i;
self.addEventListener('install',event=>event.waitUntil(
 caches.open(CACHE).then(async cache=>{
  // تحميل كل ملف على حدة بدل addAll() الذي يفشل بالكامل إذا تعذّر ملف واحد فقط
  const list=SHELL.filter(u=>!NO_PRECACHE.test(u));
  const results = await Promise.allSettled(list.map(url => cache.add(new Request(url,{cache:'reload'}))));
  results.forEach((r, i) => { if (r.status === 'rejected') console.warn('SW precache failed for', list[i], r.reason); });
  await self.skipWaiting();
 })
));
self.addEventListener('activate',event=>event.waitUntil(
 caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE&&key!==MEDIA&&key!=='scc-cdn-v1').map(key=>caches.delete(key)))).then(()=>self.clients.claim())
));
self.addEventListener('message',event=>{if(event.data&&event.data.type==='SKIP_WAITING')self.skipWaiting()});
async function rangeResponse(req,res){
 const buf=await res.arrayBuffer(),size=buf.byteLength,m=/bytes=(\d*)-(\d*)/.exec(req.headers.get('range')||'');
 let s=m&&m[1]!==''?parseInt(m[1],10):0,e=m&&m[2]!==''?parseInt(m[2],10):size-1;
 if(!(s>=0)||s>=size)s=0;if(!(e>=s)||e>=size)e=size-1;
 return new Response(buf.slice(s,e+1),{status:206,headers:{'Content-Type':res.headers.get('Content-Type')||'audio/mpeg','Content-Range':'bytes '+s+'-'+e+'/'+size,'Content-Length':String(e-s+1),'Accept-Ranges':'bytes'}});
}
async function mediaFetch(req){
 const c=await caches.open(MEDIA),hit=await c.match(req.url);
 if(hit)return req.headers.has('range')?rangeResponse(req,hit):hit;
 // أول استخدام: نمرّر الطلب للشبكة ونخزّن نسخة كاملة بصمت لاستخدامها دون اتصال
 fetch(req.url).then(r=>{if(r&&r.status===200)c.put(req.url,r)}).catch(()=>{});
 return fetch(req);
}
const putSafe=(req,res)=>{try{if(res&&res.status===200&&res.type!=='opaque'){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy)).catch(()=>{})}}catch(_){}return res};

// مكتبة المزامنة والخطوط (من نطاقات خارجية): تُخزَّن لتعمل المنصة وتتزامن حتى بدون إنترنت بعد أول تحميل
const CDN='scc-cdn-v1';
const CDN_RE=/^https:\/\/(cdn\.jsdelivr\.net\/npm\/@supabase\/supabase-js|fonts\.googleapis\.com|fonts\.gstatic\.com)/;
self.addEventListener('install',event=>event.waitUntil(
 caches.open(CDN).then(c=>c.match('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2').then(hit=>hit||fetch(new Request('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2',{mode:'no-cors'})).then(r=>c.put('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2',r)))).catch(()=>{})
));
function cdnFetch(event){
 const req=event.request;
 event.respondWith(caches.open(CDN).then(async c=>{
  const hit=await c.match(req.url);
  const net=fetch(req).then(r=>{if(r&&(r.status===200||r.type==='opaque'))c.put(req.url,r.clone());return r}).catch(()=>hit);
  return hit||net;
 }));
}
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(CDN_RE.test(req.url)){cdnFetch(event);return}
 if(url.origin!==self.location.origin||url.hostname.includes('supabase.co')||url.hostname.includes('jsonbin.io'))return;
 if(/\.mp3$/i.test(url.pathname)){event.respondWith(mediaFetch(req));return}
 // بقية طلبات النطاق (Range) للفيديو: تمرّ مباشرة دون تخزين
 if(req.headers.has('range'))return;
 if(url.pathname.endsWith('version.json')){
  event.respondWith(fetch(req,{cache:'no-store'}));return;
 }
 // الصفحات: الشبكة أولاً (لتصلك آخر نسخة) مع مهلة ثم النسخة المخزنة عند ضعف الاتصال
 if(req.mode==='navigate'){
  const network=fetch(req,{cache:'no-cache'}).then(res=>putSafe(req,res));
  const timeout=new Promise((_,reject)=>setTimeout(()=>reject(new Error('navigation timeout')),8000));
  event.respondWith(Promise.race([network,timeout]).catch(()=>caches.match(req,{ignoreSearch:true}).then(hit=>hit||caches.match('./index.html'))));return;
 }
 // الملفات الثابتة: النسخة المخزنة فوراً ثم تحديثها بصمت في الخلفية (أسرع بكثير على الجوال)
 event.respondWith(caches.match(req,{ignoreSearch:true}).then(hit=>{
  const refresh=fetch(req,{cache:'no-cache'}).then(res=>putSafe(req,res)).catch(()=>hit);
  return hit||refresh;
 }));
});
