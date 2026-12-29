/* SCC RBAC & Auth core — v29.2
   طبقة الأدوار والصلاحيات والمصادقة لمنصة العلاقات العامة والحكومية.
   تنبيه: هذه الطبقة تعمل داخل المتصفح (دفاع في العمق). الحماية الحقيقية من جهة الخادم
   تتطلب تفعيل supabase/rbac-schema.sql (Supabase Auth + RLS). */
(()=>{'use strict';
 if(window.SCC_RBAC)return;
 const LS=localStorage,SS=sessionStorage;
 const K={USERS:'scc-v17-users',CURRENT:'scc-v17-current-user',REMEMBER:'scc-v17-remember',FAILS:'scc-auth-fails-v1',AUDIT:'scc-audit-v1'};
 const parse=(v,f=null)=>{try{return JSON.parse(v)}catch(_){return f}};

 /* ---------- 1) الأنظمة والأدوار والصلاحيات ---------- */
 const MODULES={licenses:'التراخيص',cases:'القضايا',contracts:'العقود',correspondence:'المراسلات',projects:'المشاريع',agreements:'الاتفاقيات والشروط',shomoos:'شموس',violations:'المخالفات',opportunities:'الفرص والمشروعات','daily-work':'متابعة الأعمال اليومية',utilities:'الخدمات والمرافق',reports:'مركز التقارير الموحّد'};
 const ACTIONS={view:'عرض',create:'إضافة',edit:'تعديل',delete:'حذف',export:'تصدير'};
 const ADMIN_PERMS=['users.manage','audit.view','settings.sync'];
 const ROLES={
  admin:{label:'مدير النظام',rank:100,desc:'كل الصلاحيات وإدارة المستخدمين وسجل العمليات.'},
  manager:{label:'مدير',rank:80,desc:'كل الأنظمة (عرض/إضافة/تعديل/تصدير) وعرض سجل العمليات.'},
  supervisor:{label:'مشرف',rank:60,desc:'كل الأنظمة (عرض/إضافة/تعديل/تصدير).'},
  legal:{label:'أخصائي قانوني',rank:60,desc:'كل الأنظمة (عرض/إضافة/تعديل/تصدير).'},
  employee:{label:'موظف',rank:40,desc:'كل الأنظمة (عرض/إضافة/تعديل/تصدير).'},
  officer:{label:'مسؤول متابعة',rank:40,desc:'كل الأنظمة (عرض/إضافة/تعديل/تصدير).'},
  pr:{label:'علاقات عامة',rank:40,desc:'كل الأنظمة (عرض/إضافة/تعديل/تصدير).'},
  finance:{label:'موظف مالية',rank:30,desc:'نظام العقود فقط.'},
  hr:{label:'موظف موارد بشرية',rank:30,desc:'نظام شموس فقط.'},
  viewer:{label:'مستخدم جديد (بلا صلاحيات)',rank:0,desc:'الصفحة الرئيسية فقط حتى يمنحه المدير دورًا.'}
 };
 const ALL_MODS=Object.keys(MODULES);
 const ADMIN_ONLY_MODS=['reports']; // مركز التقارير الموحّد: لمدير النظام فقط
 const STAFF_MODS=ALL_MODS.filter(m=>!ADMIN_ONLY_MODS.includes(m));
 const grant=(mods,acts)=>{const s=new Set();mods.forEach(m=>acts.forEach(a=>s.add('app.'+m+'.'+a)));return s};
 const STD=['view','create','edit','export'];
 const MATRIX={
  admin:new Set([...grant(ALL_MODS,Object.keys(ACTIONS)),...ADMIN_PERMS]),
  manager:new Set([...grant(STAFF_MODS,STD),'audit.view']),
  supervisor:grant(STAFF_MODS,STD),legal:grant(STAFF_MODS,STD),employee:grant(STAFF_MODS,STD),officer:grant(STAFF_MODS,STD),pr:grant(STAFF_MODS,STD),
  finance:grant(['contracts'],STD),hr:grant(['shomoos'],STD),viewer:new Set()
 };
 const normRole=r=>ROLES[r]?r:'viewer'; // الافتراضي عند أي دور غير معروف: أقل صلاحية
 const isActive=u=>!!u&&u.active!==false&&u.status!=='suspended';
 function can(u,perm){if(!u||!isActive(u))return false;return MATRIX[normRole(u.role)].has(perm)}
 function canView(u,module){return can(u,'app.'+module+'.view')}
 function legacyPermissions(u,module){return{add:can(u,'app.'+module+'.create'),edit:can(u,'app.'+module+'.edit'),delete:can(u,'app.'+module+'.delete'),export:can(u,'app.'+module+'.export'),settings:can(u,'settings.sync')}}

 /* ---------- 2) كلمات المرور: PBKDF2 بملح + ترقية تلقائية للقديم ---------- */
 const ITER=150000,enc=new TextEncoder();
 const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))),unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
 async function pbkdf2(pw,salt,iter){const key=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits']);return crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:iter},key,256)}
 async function hashPassword(pw){const salt=crypto.getRandomValues(new Uint8Array(16));return 'pbkdf2$'+ITER+'$'+b64(salt)+'$'+b64(await pbkdf2(pw,salt,ITER))}
 const eq=(a,b)=>{if(a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0};
 async function verifyPassword(pw,stored){
  if(!stored||typeof stored!=='string')return{ok:false,legacy:false};
  if(stored.startsWith('pbkdf2$')){const[,it,s,h]=stored.split('$');try{const d=b64(await pbkdf2(pw,unb64(s),+it));return{ok:eq(d,h),legacy:false,weakParams:+it<ITER}}catch(_){return{ok:false,legacy:false}}}
  const d=hex(await crypto.subtle.digest('SHA-256',enc.encode(pw)));return{ok:eq(d,stored),legacy:true}
 }
 const COMMON=['12345678','123456789','1234567890','password','password1','qwerty123','11111111','00000000','admin123','admin1234','abcd1234','a1234567','123456a','1q2w3e4r'];
 function checkPolicy(pw,username){
  pw=String(pw||'');const issues=[];
  if(pw.length<8)issues.push('8 أحرف على الأقل');
  if(!/[A-Za-z\u0600-\u06FF]/.test(pw))issues.push('حرف واحد على الأقل');
  if(!/\d/.test(pw))issues.push('رقم واحد على الأقل');
  if(COMMON.includes(pw.toLowerCase()))issues.push('كلمة مرور شائعة جدًا');
  if(username&&pw.toLowerCase().includes(String(username).toLowerCase())&&String(username).length>=3)issues.push('لا تحتوي اسم المستخدم');
  return{ok:!issues.length,issues}
 }
 function generatePassword(len=10){const A='ABCDEFGHJKMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz',D='23456789',all=A+D;const r=n=>{const x=new Uint32Array(1);let v;do{crypto.getRandomValues(x);v=x[0]}while(v>=Math.floor(4294967296/n)*n);return v%n};let p=[A[r(A.length)],D[r(D.length)]];while(p.length<len)p.push(all[r(all.length)]);for(let i=p.length-1;i>0;i--){const j=r(i+1);[p[i],p[j]]=[p[j],p[i]]}return p.join('')}

 /* ---------- 3) قفل المحاولات الفاشلة ---------- */
 const MAX_FAILS=5,LOCK_MS=15*60*1000;
 const fails=()=>parse(LS.getItem(K.FAILS),{})||{};
 const key=u=>String(u||'').trim().toLowerCase();
 function lockState(u){const f=fails()[key(u)];if(f&&f.until&&f.until>Date.now())return{locked:true,minutes:Math.ceil((f.until-Date.now())/60000)};return{locked:false}}
 function recordFail(u){const all=fails(),k=key(u),f=all[k]||{n:0};if(f.until&&f.until<=Date.now()){f.n=0;f.until=0}f.n++;if(f.n>=MAX_FAILS){f.until=Date.now()+LOCK_MS;f.n=0;audit('lockout',{username:k,minutes:LOCK_MS/60000})}all[k]=f;LS.setItem(K.FAILS,JSON.stringify(all));return lockState(u)}
 function clearFails(u){const all=fails();delete all[key(u)];LS.setItem(K.FAILS,JSON.stringify(all))}

 /* ---------- 4) سجل العمليات ---------- */
 const EV={login_ok:'دخول ناجح',login_fail:'محاولة دخول فاشلة',lockout:'قفل مؤقت للحساب',logout:'خروج',session_revoked:'إنهاء جلسة',password_change:'تغيير كلمة المرور',password_change_deferred:'تأجيل تغيير كلمة المرور',password_reset:'إعادة تعيين كلمة المرور',user_create:'إنشاء مستخدم',user_role_change:'تغيير دور',user_suspend:'إيقاف حساب',user_activate:'تفعيل حساب',user_unlock:'فك قفل حساب',access_denied:'محاولة وصول مرفوضة',users_panel_open:'فتح إدارة المستخدمين'};
 function actor(){const u=current();return u?{id:u.id,username:u.username,name:u.name,role:u.role}:null}
 function audit(type,detail){try{const log=parse(LS.getItem(K.AUDIT),[])||[];const a=actor();log.push({t:Date.now(),type,by:a?a.username:(detail&&detail.username)||'',role:a?a.role:'',detail:detail||{},ua:navigator.userAgent.slice(0,60)});while(log.length>1000)log.shift();LS.setItem(K.AUDIT,JSON.stringify(log))}catch(_){}}
 const getAudit=()=>parse(LS.getItem(K.AUDIT),[])||[];

 /* ---------- 5) الجلسة الحالية ---------- */
 const directory=()=>{const d=parse(LS.getItem(K.USERS)||LS.getItem('scc-v17-users-backup-v1')||'[]',[]);return Array.isArray(d)?d:[]};
 function session(){const s=parse(SS.getItem(K.CURRENT),null);if(s&&s.id)return s;const r=parse(LS.getItem(K.REMEMBER),null);if(r&&r.id&&(!r.expiresAt||r.expiresAt>Date.now()))return r;return null}
 function current(){const s=session();if(!s)return null;const u=directory().find(x=>x&&x.id===s.id);return u||null}
 function endSession(reason){try{SS.removeItem(K.CURRENT);LS.removeItem(K.REMEMBER)}catch(_){}window.SCC_CURRENT_USER=null;if(reason)audit('session_revoked',{reason})}

 /* ---------- 6) حارس الصفحات ---------- */
 const home=()=>(location.pathname.includes('/apps/')?'../../':'./')+'index.html';
 function moduleKey(){return(location.pathname.match(/\/apps\/([^/]+)/)||[])[1]||''}
 function guard(){
  const s=session();if(!s)return;const u=current();
  if(!u){return}                                   // حالة المستخدم غير الموجود يعالجها الجسر/صفحة الدخول
  if(!isActive(u)){endSession('suspended');location.replace(home()+'?denied=suspended');return}
  const m=moduleKey();
  if(m&&MODULES[m]&&!canView(u,m)){audit('access_denied',{module:m});try{SS.setItem('scc-access-denied',JSON.stringify({type:'rbac',module:m,at:Date.now()}))}catch(_){}location.replace(home()+'?denied=rbac&m='+m)}
 }
 function applyHome(){
  if(moduleKey())return;const u=current();if(!u)return;
  document.querySelectorAll('#approvedSystemsGrid .system-card[data-app-id]').forEach(c=>{const id=c.dataset.appId;if(MODULES[id]&&!canView(u,id))c.style.setProperty('display','none','important')});
 }
 function toastDenied(){
  const p=new URLSearchParams(location.search),d=p.get('denied');if(!d||!['rbac','suspended'].includes(d))return;
  const t=document.createElement('div');t.setAttribute('role','alert');t.style.cssText='position:fixed;top:16px;inset-inline:16px;margin:auto;max-width:460px;z-index:1000002;background:#2a1a17;color:#ffd9d2;border:1px solid #8a3b2e;border-radius:16px;padding:14px 18px;font:700 14px Cairo,Tajawal,sans-serif;text-align:center;box-shadow:0 18px 50px #000a';
  t.textContent=d==='suspended'?'تم إيقاف حسابك. تواصل مع مدير النظام.':'ليست لديك صلاحية الدخول إلى هذا النظام'+(MODULES[p.get('m')]?' ('+MODULES[p.get('m')]+')':'')+'.';
  document.body.appendChild(t);setTimeout(()=>t.remove(),6000);try{history.replaceState(null,'',location.pathname)}catch(_){}
 }
 const run=()=>{guard();applyHome();toastDenied()};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();
 ['scc:user','scc:unlocked','scc:platform-users-cloud'].forEach(e=>addEventListener(e,()=>setTimeout(run,60)));
 addEventListener('storage',e=>{if(e.key===K.USERS)setTimeout(run,60)});

 window.SCC_RBAC=Object.freeze({MODULES,ACTIONS,ROLES,MATRIX,EV,K,can,canView,isActive,normRole,legacyPermissions,hashPassword,verifyPassword,checkPolicy,generatePassword,lockState,recordFail,clearFails,audit,getAudit,current,session,directory,endSession,MAX_FAILS,LOCK_MS});
})();
