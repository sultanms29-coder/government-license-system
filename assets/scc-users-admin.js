/* SCC Users Admin v29.2 — لوحة إدارة المستخدمين والأدوار وسجل العمليات + نوافذ كلمة المرور */
(()=>{'use strict';
 const R=window.SCC_RBAC;if(!R)return;
 const $=(s,r=document)=>r.querySelector(s);
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const fmt=t=>t?new Date(t).toLocaleString('ar-SA-u-nu-latn',{dateStyle:'medium',timeStyle:'short'}):'—';
 const store=()=>window.SCCUserStore;
 const mkModal=(id,html)=>{let m=document.getElementById(id);if(!m){m=document.createElement('div');m.id=id;m.className='scc-ua-modal';document.body.appendChild(m)}m.innerHTML='<div class="scc-ua-card" aria-modal="true">'+html+'</div>';m.classList.add('show');return m};
 const close=m=>m&&m.classList.remove('show');

 /* ---- نافذة تعيين كلمة مرور جديدة (إجبارية عند أول دخول/كلمة ضعيفة) ---- */
 function promptNewPassword({username,reason,allowSkip}){return new Promise(res=>{
  const m=mkModal('sccPwModal',`<h3>تعيين كلمة مرور جديدة</h3><p class="scc-ua-sub">${esc(reason||'')}</p>
   <div class="scc-ua-f"><label>كلمة المرور الجديدة</label><input id="sccPw1" type="password" autocomplete="new-password"></div>
   <div class="scc-ua-f"><label>تأكيد كلمة المرور</label><input id="sccPw2" type="password" autocomplete="new-password"></div>
   <ul class="scc-ua-rules"><li>8 أحرف على الأقل</li><li>تحتوي حرفًا ورقمًا</li><li>ليست شائعة ولا تحتوي اسم المستخدم</li></ul>
   <div class="scc-ua-msg" id="sccPwMsg"></div>
   <div class="scc-ua-row"><button class="scc-ua-btn" id="sccPwOk">حفظ ومتابعة</button><button class="scc-ua-btn ghost" id="sccPwNo">${allowSkip?'لاحقًا':'إلغاء'}</button></div>`);
  const msg=$('#sccPwMsg',m);setTimeout(()=>$('#sccPw1',m).focus(),50);
  $('#sccPwNo',m).onclick=()=>{close(m);res(allowSkip?'__skip__':null)};
  $('#sccPwOk',m).onclick=()=>{const a=$('#sccPw1',m).value,b=$('#sccPw2',m).value;const p=R.checkPolicy(a,username);if(!p.ok){msg.textContent='كلمة المرور غير مقبولة: '+p.issues.join('، ');return}if(a!==b){msg.textContent='كلمتا المرور غير متطابقتين.';return}close(m);res(a)};
  m.addEventListener('keydown',e=>{if(e.key==='Enter')$('#sccPwOk',m).click()});
 })}

 /* ---- إعادة التحقق بكلمة مرور المدير قبل فتح الإدارة ---- */
 function reauth(){return new Promise(res=>{
  const m=mkModal('sccReauth',`<h3>تأكيد الهوية</h3><p class="scc-ua-sub">أدخل كلمة مرور مدير النظام للمتابعة.</p><div class="scc-ua-f"><input id="sccRe" type="password" autocomplete="current-password"></div><div class="scc-ua-msg" id="sccReMsg"></div><div class="scc-ua-row"><button class="scc-ua-btn" id="sccReOk">تأكيد</button><button class="scc-ua-btn ghost" id="sccReNo">إلغاء</button></div>`);
  setTimeout(()=>$('#sccRe',m).focus(),50);
  $('#sccReNo',m).onclick=()=>{close(m);res(false)};
  const go=async()=>{const me=R.current();const r=await R.verifyPassword($('#sccRe',m).value,me&&me.passwordHash);if(r.ok){close(m);res(true)}else{$('#sccReMsg',m).textContent='كلمة المرور غير صحيحة.';R.audit('login_fail',{username:me&&me.username,reason:'reauth'})}};
  $('#sccReOk',m).onclick=go;m.addEventListener('keydown',e=>{if(e.key==='Enter')go()});
 })}

 /* ---- لوحة الإدارة ---- */
 const S={tab:'users',q:'',role:'',status:'',aq:'',at:''};
 const statusOf=u=>R.isActive(u)?(R.lockState(u.username).locked?'locked':(u.mustChange||!u.passwordHash?'pending':'active')):'suspended';
 const SB={active:['نشط','ok'],suspended:['موقوف','bad'],pending:['بانتظار تعيين كلمة مرور','warn'],locked:['مقفل مؤقتًا','warn']};
 const panel=()=>$('#sccUA');
 function users(){return store().normalize()}
 function save(us){store().save(us)}
 function render(){
  const el=panel();if(!el)return;const us=users();
  const cnt={total:us.length,active:us.filter(u=>R.isActive(u)).length,susp:us.filter(u=>!R.isActive(u)).length,pend:us.filter(u=>R.isActive(u)&&(u.mustChange||!u.passwordHash)).length};
  el.innerHTML=`<div class="scc-ua-head"><div><h2>إدارة المستخدمين والصلاحيات</h2><p class="scc-ua-sub">نموذج الأدوار RBAC: الصلاحيات تُمنح للأدوار، والمستخدم يأخذ دورًا واحدًا. الأدنى صلاحية هو الافتراضي.</p></div><button class="scc-ua-x" id="sccUAclose" aria-label="إغلاق">✕</button></div>
  <div class="scc-ua-stats"><div><b>${cnt.total}</b><span>إجمالي</span></div><div><b>${cnt.active}</b><span>نشط</span></div><div><b>${cnt.susp}</b><span>موقوف</span></div><div><b>${cnt.pend}</b><span>بانتظار كلمة مرور</span></div></div>
  <div class="scc-ua-tabs" role="tablist">${[['users','المستخدمون'],['roles','الأدوار والصلاحيات'],['audit','سجل العمليات']].map(([k,t])=>`<button role="tab" class="${S.tab===k?'on':''}" data-tab="${k}">${t}</button>`).join('')}</div>
  <div id="sccUAbody">${S.tab==='users'?usersView(us):S.tab==='roles'?rolesView():auditView()}</div>`;
  $('#sccUAclose',el).onclick=()=>close($('#v17UsersModal'));
  el.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{S.tab=b.dataset.tab;render()});
  if(S.tab==='users')bindUsers(el);else if(S.tab==='audit')bindAudit(el);
 }
 const roleOpts=(sel,skipAdmin=true)=>Object.entries(R.ROLES).filter(([k])=>!(skipAdmin&&k==='admin')).map(([k,v])=>`<option value="${k}"${k===sel?' selected':''}>${v.label}</option>`).join('');
 function usersView(us){
  let list=us.filter(u=>(!S.role||u.role===S.role)&&(!S.status||statusOf(u)===S.status||(S.status==='active'&&statusOf(u)==='active'))&&(!S.q||(u.name+' '+u.username+' '+(u.email||'')).toLowerCase().includes(S.q.toLowerCase())));
  return `<details class="scc-ua-add"><summary>＋ إضافة مستخدم جديد</summary><div class="scc-ua-grid">
   <div class="scc-ua-f"><label>الاسم الكامل</label><input id="uaName"></div><div class="scc-ua-f"><label>اسم المستخدم</label><input id="uaUser" autocomplete="off"></div>
   <div class="scc-ua-f"><label>البريد (اختياري)</label><input id="uaMail" type="email"></div><div class="scc-ua-f"><label>الدور</label><select id="uaRole">${roleOpts('viewer')}</select></div></div>
   <p class="scc-ua-sub">تُولَّد كلمة مرور مؤقتة تظهر مرة واحدة، ويُجبر المستخدم على تغييرها عند أول دخول.</p><button class="scc-ua-btn" id="uaAdd">إنشاء المستخدم</button></details>
  <div class="scc-ua-filters"><input id="uaSearch" placeholder="بحث بالاسم أو المستخدم أو البريد" value="${esc(S.q)}"><select id="uaFRole"><option value="">كل الأدوار</option>${roleOpts(S.role,false)}</select><select id="uaFSt"><option value="">كل الحالات</option>${Object.entries(SB).map(([k,v])=>`<option value="${k}"${S.status===k?' selected':''}>${v[0]}</option>`).join('')}</select></div>
  <div class="scc-ua-list">${list.map(u=>{const st=statusOf(u),isAdm=u.role==='admin';return `<div class="scc-ua-item${st==='suspended'?' off':''}"><div class="scc-ua-av">${esc((u.name||'?').trim()[0])}</div>
   <div class="scc-ua-info"><b>${esc(u.name)}</b><span dir="ltr">${esc(u.username)}${u.email?' · '+esc(u.email):''}</span><span>آخر دخول: ${fmt(u.lastLoginAt)}</span></div>
   <div class="scc-ua-tags"><span class="scc-ua-b ${SB[st][1]}">${SB[st][0]}</span>${isAdm?`<span class="scc-ua-b gold">${R.ROLES.admin.label}</span>`:`<select data-role="${esc(u.id)}" aria-label="الدور">${roleOpts(R.normRole(u.role))}</select>`}</div>
   <div class="scc-ua-acts">${isAdm?'<em>حساب محمي</em>':`<button data-reset="${esc(u.id)}">كلمة مرور مؤقتة</button>${st==='locked'?`<button data-unlock="${esc(u.id)}">فك القفل</button>`:''}<button class="${R.isActive(u)?'danger':''}" data-toggle="${esc(u.id)}">${R.isActive(u)?'إيقاف':'تفعيل'}</button>`}</div></div>`}).join('')||'<p class="scc-ua-sub">لا توجد نتائج.</p>'}</div>`;
 }
 function showTemp(name,username,pw){const m=mkModal('sccTemp',`<h3>كلمة المرور المؤقتة</h3><p class="scc-ua-sub">سلّمها للمستخدم <b>${esc(name)}</b> بطريقة آمنة. لن تظهر مرة أخرى، وسيُطلب منه تغييرها عند أول دخول.</p><div class="scc-ua-temp" dir="ltr">${esc(pw)}</div><div class="scc-ua-row"><button class="scc-ua-btn" id="tCopy">نسخ</button><button class="scc-ua-btn ghost" id="tOk">تم</button></div>`);$('#tCopy',m).onclick=async()=>{try{await navigator.clipboard.writeText(pw);$('#tCopy',m).textContent='تم النسخ ✓'}catch(_){}};$('#tOk',m).onclick=()=>close(m)}
 function bindUsers(el){
  const rerender=()=>{S.q=$('#uaSearch',el).value;render()};
  $('#uaSearch',el).oninput=e=>{S.q=e.target.value;const p=e.target.selectionStart;render();const n=$('#uaSearch',panel());n.focus();n.setSelectionRange(p,p)};
  $('#uaFRole',el).onchange=e=>{S.role=e.target.value;render()};$('#uaFSt',el).onchange=e=>{S.status=e.target.value;render()};
  $('#uaAdd',el).onclick=async()=>{
   const name=$('#uaName',el).value.trim(),username=$('#uaUser',el).value.trim().toLowerCase(),email=$('#uaMail',el).value.trim(),role=$('#uaRole',el).value,us=users();
   if(!name||!username)return alert('أدخل الاسم واسم المستخدم.');if(us.some(x=>x.username===username))return alert('اسم المستخدم موجود مسبقًا.');if(!R.ROLES[role]||role==='admin')return alert('دور غير صالح.');
   const pw=R.generatePassword(10);const u={id:'u-'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),name,email,username,role,status:'active',active:true,mustChange:true,passwordHash:await R.hashPassword(pw),createdAt:Date.now(),credUpdatedAt:Date.now()};
   us.push(u);save(us);R.audit('user_create',{target:username,role});render();showTemp(name,username,pw)};
  el.querySelectorAll('[data-role]').forEach(s=>s.onchange=()=>{const us=users(),u=us.find(x=>x.id===s.dataset.role);if(!u||u.role==='admin')return;const old=u.role;u.role=s.value;u.credUpdatedAt=Date.now();save(us);R.audit('user_role_change',{target:u.username,from:old,to:u.role});render()});
  el.querySelectorAll('[data-toggle]').forEach(b=>b.onclick=()=>{const us=users(),u=us.find(x=>x.id===b.dataset.toggle);if(!u||u.role==='admin')return;const on=R.isActive(u);if(on&&!confirm('إيقاف حساب '+u.name+'؟ سيُنهى دخوله فور مزامنة جهازه، وتبقى بياناته محفوظة.'))return;u.active=!on;u.status=on?'suspended':'active';u.credUpdatedAt=Date.now();save(us);R.audit(on?'user_suspend':'user_activate',{target:u.username});render()});
  el.querySelectorAll('[data-reset]').forEach(b=>b.onclick=async()=>{const us=users(),u=us.find(x=>x.id===b.dataset.reset);if(!u||u.role==='admin')return;if(!confirm('إنشاء كلمة مرور مؤقتة جديدة لـ '+u.name+'؟ ستتوقف كلمة مرورها الحالية.'))return;const pw=R.generatePassword(10);u.passwordHash=await R.hashPassword(pw);u.mustChange=true;u.credUpdatedAt=Date.now();save(us);R.clearFails(u.username);R.audit('password_reset',{target:u.username});render();showTemp(u.name,u.username,pw)});
  el.querySelectorAll('[data-unlock]').forEach(b=>b.onclick=()=>{const u=users().find(x=>x.id===b.dataset.unlock);if(u){R.clearFails(u.username);R.audit('user_unlock',{target:u.username});render()}});
 }
 function rolesView(){
  const roles=Object.keys(R.ROLES);
  const rows=[...Object.entries(R.MODULES).map(([m,l])=>[l,Object.entries(R.ACTIONS).map(([a,al])=>[al,'app.'+m+'.'+a])]),['الإدارة',[['إدارة المستخدمين','users.manage'],['عرض سجل العمليات','audit.view'],['إعدادات المزامنة','settings.sync']]]];
  return `<p class="scc-ua-sub">مصفوفة الصلاحيات ثابتة ومعرّفة في الكود (تُعدَّل بإصدار موثّق وليس من الواجهة)، لضمان عدم تغييرها بالخطأ أو من جهاز غير موثوق. يُمنح كل مستخدم دورًا واحدًا فقط.</p>
  <div class="scc-ua-matrix-wrap"><table class="scc-ua-matrix"><thead><tr><th>الصلاحية</th>${roles.map(r=>`<th>${R.ROLES[r].label}</th>`).join('')}</tr></thead><tbody>${rows.map(([g,ps])=>`<tr class="g"><td colspan="${roles.length+1}">${g}</td></tr>`+ps.map(([l,p])=>`<tr><td>${l}</td>${roles.map(r=>`<td>${R.MATRIX[r].has(p)?'<i class="y">✓</i>':'<i class="n">—</i>'}</td>`).join('')}</tr>`).join('')).join('')}</tbody></table></div>`;
 }
 function auditView(){
  const me=R.current();if(!R.can(me,'audit.view'))return '<p class="scc-ua-sub">لا تملك صلاحية عرض سجل العمليات.</p>';
  const log=R.getAudit().slice().reverse().filter(x=>(!S.at||x.type===S.at)&&(!S.aq||JSON.stringify(x).toLowerCase().includes(S.aq.toLowerCase())));
  return `<div class="scc-ua-filters"><input id="auSearch" placeholder="بحث في السجل" value="${esc(S.aq)}"><select id="auType"><option value="">كل الأحداث</option>${Object.entries(R.EV).map(([k,v])=>`<option value="${k}"${S.at===k?' selected':''}>${v}</option>`).join('')}</select><button class="scc-ua-btn ghost" id="auCsv">تصدير CSV</button></div>
  <p class="scc-ua-sub">يُحفظ السجل على هذا الجهاز (آخر 1000 حدث). السجل المركزي الدائم يتطلب تفعيل قاعدة البيانات (rbac-schema.sql).</p>
  <div class="scc-ua-matrix-wrap"><table class="scc-ua-matrix"><thead><tr><th>الوقت</th><th>الحدث</th><th>المنفِّذ</th><th>التفاصيل</th></tr></thead><tbody>${log.slice(0,200).map(x=>`<tr><td>${fmt(x.t)}</td><td>${R.EV[x.type]||esc(x.type)}</td><td dir="ltr">${esc(x.by||'—')}</td><td dir="ltr">${esc(Object.entries(x.detail||{}).map(([k,v])=>k+'='+v).join(' · '))}</td></tr>`).join('')||'<tr><td colspan="4">لا توجد أحداث.</td></tr>'}</tbody></table></div>`;
 }
 function bindAudit(el){
  const s=$('#auSearch',el);if(!s)return;
  s.oninput=e=>{S.aq=e.target.value;const p=e.target.selectionStart;render();const n=$('#auSearch',panel());n.focus();n.setSelectionRange(p,p)};
  $('#auType',el).onchange=e=>{S.at=e.target.value;render()};
  $('#auCsv',el).onclick=()=>{const q=v=>'"'+String(v??'').replace(/"/g,'""').replace(/^([=+\-@])/,"'$1")+'"';const rows=[['time','event','by','role','detail'],...R.getAudit().map(x=>[new Date(x.t).toISOString(),x.type,x.by,x.role,JSON.stringify(x.detail||{})])];const b=new Blob(['\ufeff'+rows.map(r=>r.map(q).join(',')).join('\n')],{type:'text/csv;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='audit-log.csv';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)};
 }
 async function open(){
  const me=R.current();if(!R.can(me,'users.manage')){alert('إدارة المستخدمين متاحة لمدير النظام فقط.');R.audit('access_denied',{what:'users.manage'});return}
  if(!await reauth())return;
  R.audit('users_panel_open',{});S.tab='users';render();$('#v17UsersModal').classList.add('show');
 }
 window.SCCUsersAdmin={open,promptNewPassword};
})();
